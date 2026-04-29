---
name: requesting-code-review
description: task 완료, 주요 기능 구현 완료, 또는 머지 전에 작업이 요구사항을 충족하는지 검증할 때 사용
---

# Requesting Code Review

이슈가 연쇄로 번지기 전에 잡기 위해 superpowers-extended-cc:code-reviewer subagent를 dispatch합니다. 리뷰어는 평가를 위해 정밀하게 구성된 컨텍스트를 받습니다 — 당신 세션의 히스토리는 절대 받지 않습니다. 이는 리뷰어를 사고 과정이 아니라 작업 산출물에 집중시키고, 당신의 컨텍스트를 후속 작업을 위해 보존합니다.

**핵심 원칙:** 일찍 리뷰하고, 자주 리뷰하라.

## 언제 리뷰를 요청하는가

**필수:**
- subagent-driven development의 각 task 후
- 주요 기능 완료 후
- main으로 머지 전

**선택이지만 가치 있음:**
- 막혔을 때 (새로운 관점)
- refactor 전 (baseline 점검)
- 복잡한 버그 수정 후

## 요청하는 방법

**1. git SHA 가져오기:**
```bash
BASE_SHA=$(git rev-parse HEAD~1)  # or origin/main
HEAD_SHA=$(git rev-parse HEAD)
```

**2. code-reviewer subagent dispatch:**

superpowers-extended-cc:code-reviewer 타입으로 Task 도구를 사용하고, `code-reviewer.md`의 템플릿을 채웁니다.

**플레이스홀더:**
- `{WHAT_WAS_IMPLEMENTED}` - 방금 만든 것
- `{PLAN_OR_REQUIREMENTS}` - 무엇을 해야 하는지
- `{BASE_SHA}` - 시작 commit
- `{HEAD_SHA}` - 종료 commit
- `{DESCRIPTION}` - 간단 요약

**3. 피드백에 따라 행동:**
- Critical 이슈는 즉시 수정
- Important 이슈는 진행 전에 수정
- Minor 이슈는 나중을 위해 기록
- 리뷰어가 틀렸다면 (근거와 함께) 밀어내기

## Example

```
[Just completed Task 2: Add verification function]

You: Let me request code review before proceeding.

BASE_SHA=$(git log --oneline | grep "Task 1" | head -1 | awk '{print $1}')
HEAD_SHA=$(git rev-parse HEAD)

[Dispatch superpowers-extended-cc:code-reviewer subagent]
  WHAT_WAS_IMPLEMENTED: Verification and repair functions for conversation index
  PLAN_OR_REQUIREMENTS: Task 2 from docs/superpowers/plans/deployment-plan.md
  BASE_SHA: a7981ec
  HEAD_SHA: 3df7661
  DESCRIPTION: Added verifyIndex() and repairIndex() with 4 issue types

[Subagent returns]:
  Strengths: Clean architecture, real tests
  Issues:
    Important: Missing progress indicators
    Minor: Magic number (100) for reporting interval
  Assessment: Ready to proceed

You: [Fix progress indicators]
[Continue to Task 3]
```

## 워크플로 통합

**Subagent-Driven Development:**
- 매 task 후 리뷰
- 누적되기 전에 이슈 잡기
- 다음 task로 넘어가기 전에 수정

**Executing Plans:**
- 매 배치(3 task) 후 리뷰
- 피드백 받고, 적용하고, 계속

**Ad-Hoc Development:**
- 머지 전 리뷰
- 막혔을 때 리뷰

## Red Flags

**Never:**
- "단순하니까" 리뷰 건너뛰기
- Critical 이슈 무시
- 미수정 Important 이슈를 두고 진행
- 타당한 기술적 피드백에 말다툼

**리뷰어가 틀렸다면:**
- 기술적 근거로 밀어내기
- 동작을 증명하는 코드/테스트를 보여주기
- 명확화 요청

템플릿 위치: requesting-code-review/code-reviewer.md
