"""
13-71 결정 노트 AI 초안 (D-065): 고정 질문의 답 → AI 한 번 호출 → 노트 세 칸(내 가설·판단을 바꿀 조건·다음 행동) 초안.

원칙(docs/DECISIONS.md D-065, Codex 교차 검토):
- "확인한 근거" 칸은 만들지 않는다 — 사용자가 직접 확인한 것은 앱이 사용자의 답·센 기록을 그대로 옮긴다.
- 점수·분석 자료는 넣지 않는다(업종 이름·구 이름만). 상태(검토 중 등)·좋다/나쁘다 판단·추천·매출 예측을 쓰지 않는다.
- 숫자는 입력에 있는 것만 — 입력에 없는 두 자리 이상 숫자가 든 줄은 지운다(number_guard).
- 답의 원문은 로그에 남기지 않는다(호출자 책임: 예산·사용량만).
"""
from __future__ import annotations

import re
from typing import Optional

NOTE_PER_DAY = 5                   # IP 하루 초안 횟수 (/ask 10회와 별도)
MAX_ANSWER_CHARS = 300
MAX_FLOW_LINES = 5
MAX_FIELD_CHARS = 400

# 고정 질문 — 화면(frontend/src/content/noteInterview.ts)과 같은 id. "checked"(직접 확인한 것)는 AI 로 보내지 않는다(앱이 근거 칸에 그대로 옮김)
QUESTION_IDS = ("customer", "why", "worry", "stop", "next")
QUESTION_TEXT = {
    "customer": "주 손님은 누구이고, 언제 올 것 같나요?",
    "why": "왜 이 자리인가요?",
    "worry": "가장 걱정되는 점은?",
    "stop": "어떤 결과가 나오면 접거나 미룰 건가요?",
    "next": "다음에 하려는 일은?",
}

NOTE_SYSTEM = """당신은 예비 창업자가 후보 가게 자리의 '결정 노트'를 정리하도록 돕는 도우미다. 사용자의 답을 다듬어 세 칸의 초안을 만든다.

지켜야 할 것:
- 사용자의 답과 함께 준 숫자(손익분기 하루 손님 수, 직접 센 유동 기록)만 쓴다. 다른 숫자·통계·사실을 만들거나 추정하지 않는다.
- 직접 센 유동은 센 시간 그대로 말한다. 30분 기록을 하루 인원·손님 수·매출로 늘려 계산하지 않는다.
- 이 자리가 좋다·나쁘다, 계약하라·말라, 성공 가능성, 매출·수익 예측을 쓰지 않는다. 판단은 사용자가 한다.
- 사용자가 답하지 않은 내용을 지어내지 않는다. 답이 비어 있는 칸은 무엇을 정해야 하는지 묻는 짧은 문장으로 둔다.
- hypothesis: 사용자의 생각을 확인할 수 있는 가설 1~2문장으로.
- change_if: 판단을 바꿀 조건을 '- '로 시작하는 1~3줄로. 가능하면 손익분기 하루 손님 수나 직접 센 기록처럼 잴 수 있는 기준을 쓰되,
  그 숫자가 입력에 없으면 숫자 없이 "○○을 세어 보고 정하기"처럼 쓴다.
- next: 다음 행동을 '- '로 시작하는 1~3줄로. 언제·어디서·무엇을 할지 구체적으로. 걱정되는 점을 확인하는 행동을 우선한다.
- 짧은 존댓말 없는 메모체(예: "평일 점심 직장인 테이크아웃이 주 손님일 것")로 쓴다."""

NOTE_SCHEMA = {
    "type": "object",
    "properties": {"hypothesis": {"type": "string"}, "change_if": {"type": "string"}, "next": {"type": "string"}},
    "required": ["hypothesis", "change_if", "next"],
    "additionalProperties": False,
}

_NUM = re.compile(r"\d[\d,.]*")


def _nums(text: str) -> set[str]:
    return {m.group(0).replace(",", "").rstrip(".") for m in _NUM.finditer(text or "")}


def build_message(biz_name: str, gu: Optional[str], answers: dict[str, str], break_even_per_day: Optional[int],
                  flow_lines: list[str]) -> str:
    """모델 입력. 업종·구 이름, 답(빈 답은 '(답 없음)'), 앱이 계산한 손익분기 하루 손님 수, 센 기록 줄(시간·인원 그대로)."""
    lines = [f"업종: {biz_name}", f"위치: 인천 {gu}" if gu else "위치: 인천", "", "사용자의 답:"]
    for qid in QUESTION_IDS:
        a = (answers.get(qid) or "").strip()
        lines.append(f"- {QUESTION_TEXT[qid]} → {a if a else '(답 없음)'}")
    lines.append("")
    lines.append(f"손익분기 하루 손님 수(사용자가 넣은 값으로 앱이 계산): {f'{break_even_per_day}명' if break_even_per_day else '(계산 안 함)'}")
    if flow_lines:
        lines.append("직접 센 유동 기록(센 시간 그대로):")
        lines += [f"- {f}" for f in flow_lines]
    else:
        lines.append("직접 센 유동 기록: (없음)")
    lines += ["", "위 내용으로 결정 노트의 hypothesis·change_if·next 초안을 만드세요."]
    return "\n".join(lines)


def number_guard(text: str, allowed: set[str]) -> tuple[str, int]:
    """입력에 없는 두 자리 이상 숫자가 든 줄은 지운다. 한 자리 숫자(1~3줄, 2번 등)는 둔다. (남은 글, 지운 줄 수)"""
    kept, dropped = [], 0
    for line in (text or "").splitlines():
        bad = [n for n in _nums(line) if len(n.replace(".", "")) >= 2 and n not in allowed]
        if bad:
            dropped += 1
        else:
            kept.append(line)
    return "\n".join(kept).strip(), dropped


def allowed_numbers(message: str) -> set[str]:
    return _nums(message)


def clean_field(v: object) -> str:
    return str(v or "").strip()[:MAX_FIELD_CHARS]
