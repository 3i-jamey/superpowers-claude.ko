---
name: subagent-driven-development
description: 현재 세션에서 독립 task가 있는 구현 plan을 실행할 때 사용
---

# Subagent-Driven Development

각 task당 새 subagent를 dispatch하여 plan 실행, 각 후 두 단계 리뷰: spec compliance 리뷰 먼저, 그 후 코드 품질 리뷰.

**왜 subagent:** 격리된 컨텍스트를 가진 specialized 에이전트에 task 위임. 그들의 지시와 컨텍스트를 정밀하게 만들어, 그들이 task에 집중하고 성공함을 보장. 그들은 본인 세션의 컨텍스트나 히스토리를 절대 상속하지 말아야 — 그들이 필요한 것을 정확히 구성. 이는 또한 조정 작업을 위해 본인의 컨텍스트를 보존.

**핵심 원칙:** task당 새 subagent + 두 단계 리뷰 (spec 그 후 품질) = 높은 품질, 빠른 반복

## 사용 시점

```dot
digraph when_to_use {
    "Have implementation plan?" [shape=diamond];
    "Tasks mostly independent?" [shape=diamond];
    "Stay in this session?" [shape=diamond];
    "subagent-driven-development" [shape=box];
    "executing-plans" [shape=box];
    "Manual execution or brainstorm first" [shape=box];

    "Have implementation plan?" -> "Tasks mostly independent?" [label="yes"];
    "Have implementation plan?" -> "Manual execution or brainstorm first" [label="no"];
    "Tasks mostly independent?" -> "Stay in this session?" [label="yes"];
    "Tasks mostly independent?" -> "Manual execution or brainstorm first" [label="no - tightly coupled"];
    "Stay in this session?" -> "subagent-driven-development" [label="yes"];
    "Stay in this session?" -> "executing-plans" [label="no - parallel session"];
}
```

**vs. Executing Plans (병렬 세션):**
- 같은 세션 (컨텍스트 전환 없음)
- task당 새 subagent (컨텍스트 오염 없음)
- 각 task 후 두 단계 리뷰: spec compliance 먼저, 그 후 코드 품질
- 더 빠른 반복 (task 사이 사람 in-loop 없음)

## 프로세스

```dot
digraph process {
    rankdir=TB;

    subgraph cluster_per_task {
        label="Per Task";
        "Dispatch implementer subagent (skills/subagent-driven-development/implementer-prompt.md)" [shape=box];
        "Implementer subagent asks questions?" [shape=diamond];
        "Answer questions, provide context" [shape=box];
        "Implementer subagent implements, tests, commits, self-reviews" [shape=box];
        "Dispatch spec reviewer subagent (skills/subagent-driven-development/spec-reviewer-prompt.md)" [shape=box];
        "Spec reviewer subagent confirms code matches spec?" [shape=diamond];
        "Implementer subagent fixes spec gaps" [shape=box];
        "Dispatch code quality reviewer subagent (skills/subagent-driven-development/code-quality-reviewer-prompt.md)" [shape=box];
        "Code quality reviewer subagent approves?" [shape=diamond];
        "Implementer subagent fixes quality issues" [shape=box];
        "TaskUpdate: mark task completed" [shape=box];
    }

    "Read plan, extract tasks, TaskCreate for each with full text" [shape=box];
    "More tasks remain?" [shape=diamond];
    "Dispatch final code reviewer subagent for entire implementation" [shape=box];
    "Use superpowers-extended-cc:finishing-a-development-branch" [shape=box style=filled fillcolor=lightgreen];

    "Read plan, extract tasks, TaskCreate for each with full text" -> "Dispatch implementer subagent (skills/subagent-driven-development/implementer-prompt.md)";
    "Dispatch implementer subagent (skills/subagent-driven-development/implementer-prompt.md)" -> "Implementer subagent asks questions?";
    "Implementer subagent asks questions?" -> "Answer questions, provide context" [label="yes"];
    "Answer questions, provide context" -> "Dispatch implementer subagent (skills/subagent-driven-development/implementer-prompt.md)";
    "Implementer subagent asks questions?" -> "Implementer subagent implements, tests, commits, self-reviews" [label="no"];
    "Implementer subagent implements, tests, commits, self-reviews" -> "Dispatch spec reviewer subagent (skills/subagent-driven-development/spec-reviewer-prompt.md)";
    "Dispatch spec reviewer subagent (skills/subagent-driven-development/spec-reviewer-prompt.md)" -> "Spec reviewer subagent confirms code matches spec?";
    "Spec reviewer subagent confirms code matches spec?" -> "Implementer subagent fixes spec gaps" [label="no"];
    "Implementer subagent fixes spec gaps" -> "Dispatch spec reviewer subagent (skills/subagent-driven-development/spec-reviewer-prompt.md)" [label="re-review"];
    "Spec reviewer subagent confirms code matches spec?" -> "Dispatch code quality reviewer subagent (skills/subagent-driven-development/code-quality-reviewer-prompt.md)" [label="yes"];
    "Dispatch code quality reviewer subagent (skills/subagent-driven-development/code-quality-reviewer-prompt.md)" -> "Code quality reviewer subagent approves?";
    "Code quality reviewer subagent approves?" -> "Implementer subagent fixes quality issues" [label="no"];
    "Implementer subagent fixes quality issues" -> "Dispatch code quality reviewer subagent (skills/subagent-driven-development/code-quality-reviewer-prompt.md)" [label="re-review"];
    "Code quality reviewer subagent approves?" -> "TaskUpdate: mark task completed" [label="yes"];
    "TaskUpdate: mark task completed" -> "More tasks remain?";
    "More tasks remain?" -> "Dispatch implementer subagent (skills/subagent-driven-development/implementer-prompt.md)" [label="yes"];
    "More tasks remain?" -> "Dispatch final code reviewer subagent for entire implementation" [label="no"];
    "Dispatch final code reviewer subagent for entire implementation" -> "Use superpowers-extended-cc:finishing-a-development-branch";
}
```

## 메타데이터와 함께 dispatch

implementer subagent를 dispatch할 때:
1. TaskGet을 통해 task의 description 읽기 — 메타데이터가 끝에 `json:metadata` code fence로 임베드됨
2. 메타데이터 JSON을 파싱하고 필드 (files, acceptanceCriteria, verifyCommand)를 implementer prompt 섹션에 매핑
3. implementer는 ALL 구조화된 데이터를 받아야 — 산문에서 파싱하게 만들지 말 것

## Model 선택

비용을 절약하고 속도를 늘리기 위해 각 역할을 처리할 수 있는 가장 덜 강력한 model 사용.

**기계적 구현 task** (격리된 함수, 명확한 spec, 1-2 파일): 빠르고 저렴한 model 사용. plan이 잘 명시되었을 때 대부분의 구현 task가 기계적.

**통합과 판단 task** (다중 파일 조정, 패턴 매칭, 디버깅): 표준 model 사용.

**아키텍처, design, 리뷰 task**: 가장 능력 있는 사용 가능 model 사용.

**Task 복잡도 신호:**
- 완전한 spec과 함께 1-2 파일 만짐 → 저렴한 model
- 통합 우려가 있는 여러 파일 만짐 → 표준 model
- design 판단 또는 광범위한 코드베이스 이해 필요 → 가장 능력 있는 model

## Implementer 상태 처리

implementer subagent는 네 상태 중 하나 보고. 각각 적절히 처리:

**DONE:** spec compliance 리뷰로 진행.

**DONE_WITH_CONCERNS:** implementer가 작업 완료했지만 의심 표시. 진행 전에 우려 읽기. 우려가 정확성이나 scope에 관한 것이면, 리뷰 전에 다루기. 관찰이라면 (예: "이 파일이 커지고 있음"), 노트하고 리뷰로 진행.

**NEEDS_CONTEXT:** implementer가 제공되지 않은 정보 필요. 누락 컨텍스트 제공하고 다시 dispatch.

**BLOCKED:** implementer가 task를 완료할 수 없음. blocker 평가:
1. 컨텍스트 문제면, 더 많은 컨텍스트 제공하고 같은 model로 다시 dispatch
2. task가 더 많은 추론 필요면, 더 능력 있는 model로 다시 dispatch
3. task가 너무 크면, 더 작은 조각으로 분리
4. plan 자체가 잘못되면, 사람에게 escalate

**Never** escalation 무시 또는 변경 없이 같은 model 재시도 강제. implementer가 막혔다고 했으면, 무언가 변해야.

## Prompt 템플릿

- `skills/subagent-driven-development/implementer-prompt.md` - implementer subagent dispatch
- `skills/subagent-driven-development/spec-reviewer-prompt.md` - spec compliance 리뷰어 subagent dispatch
- `skills/subagent-driven-development/code-quality-reviewer-prompt.md` - 코드 품질 리뷰어 subagent dispatch

## 예시 워크플로

```
You: I'm using Subagent-Driven Development to execute this plan.

[Read plan file once: docs/superpowers/plans/feature-plan.md]
[Extract all 5 tasks with full text and context]
[TaskCreate for each task with full description]

Task 1: Hook installation script

[Get Task 1 text and context (already extracted)]
[Dispatch implementation subagent with full task text + context]

Implementer: "Before I begin - should the hook be installed at user or system level?"

You: "User level (~/.config/superpowers/hooks/)"

Implementer: "Got it. Implementing now..."
[Later] Implementer:
  - Implemented install-hook command
  - Added tests, 5/5 passing
  - Self-review: Found I missed --force flag, added it
  - Committed

[Dispatch spec compliance reviewer]
Spec reviewer: ✅ Spec compliant - all requirements met, nothing extra

[Get git SHAs, dispatch code quality reviewer]
Code reviewer: Strengths: Good test coverage, clean. Issues: None. Approved.

[Mark Task 1 complete]

Task 2: Recovery modes

[Get Task 2 text and context (already extracted)]
[Dispatch implementation subagent with full task text + context]

Implementer: [No questions, proceeds]
Implementer:
  - Added verify/repair modes
  - 8/8 tests passing
  - Self-review: All good
  - Committed

[Dispatch spec compliance reviewer]
Spec reviewer: ❌ Issues:
  - Missing: Progress reporting (spec says "report every 100 items")
  - Extra: Added --json flag (not requested)

[Implementer fixes issues]
Implementer: Removed --json flag, added progress reporting

[Spec reviewer reviews again]
Spec reviewer: ✅ Spec compliant now

[Dispatch code quality reviewer]
Code reviewer: Strengths: Solid. Issues (Important): Magic number (100)

[Implementer fixes]
Implementer: Extracted PROGRESS_INTERVAL constant

[Code reviewer reviews again]
Code reviewer: ✅ Approved

[Mark Task 2 complete]

...

[After all tasks]
[Dispatch final code-reviewer]
Final reviewer: All requirements met, ready to merge

Done!
```

## 장점

**vs. 수동 실행:**
- subagent가 자연스럽게 TDD 따름
- task당 새 컨텍스트 (혼란 없음)
- 병렬 안전 (subagent가 간섭 안 함)
- subagent가 질문 가능 (작업 BEFORE와 동안)

**vs. Executing Plans:**
- 같은 세션 (handoff 없음)
- 연속 진행 (대기 없음)
- 자동 리뷰 체크포인트

**효율 이득:**
- 파일 읽기 오버헤드 없음 (컨트롤러가 전체 텍스트 제공)
- 컨트롤러가 정확히 어떤 컨텍스트가 필요한지 큐레이트
- subagent가 사전에 완전한 정보 받음
- 작업 시작 전 질문 표면화 (후가 아니라)

**품질 게이트:**
- self-review가 handoff 전에 이슈 잡음
- 두 단계 리뷰: spec compliance, 그 후 코드 품질
- 리뷰 루프가 fix가 실제 동작 보장
- spec compliance가 over/under-build 막음
- 코드 품질이 구현이 잘 빌드됨 보장

**비용:**
- 더 많은 subagent 호출 (task당 implementer + 2 리뷰어)
- 컨트롤러가 더 많은 prep 작업 (사전에 모든 task 추출)
- 리뷰 루프가 반복 추가
- 그러나 일찍 이슈 잡음 (나중 디버깅보다 저렴)

## 적색 신호

**Never:**
- 명시적 사용자 동의 없이 main/master 브랜치에서 구현 시작
- 리뷰 skip (spec compliance OR 코드 품질)
- 미수정 이슈로 진행
- 병렬로 여러 구현 subagent dispatch (충돌)
- subagent가 plan 파일 읽게 (대신 전체 텍스트 제공)
- scene-setting 컨텍스트 skip (subagent가 task가 어디 fit하는지 이해해야)
- subagent 질문 무시 (진행 전에 답변)
- spec compliance에 "close enough" 받아들임 (spec 리뷰어가 이슈 발견 = 완료 안 됨)
- 리뷰 루프 skip (리뷰어가 이슈 발견 = implementer fix = 다시 리뷰)
- implementer self-review가 실제 리뷰를 교체 (둘 다 필요)
- **spec compliance가 ✅이기 전에 코드 품질 리뷰 시작** (잘못된 순서)
- 어느 리뷰든 미해결 이슈가 있는 동안 다음 task로 이동

**subagent가 질문하면:**
- 명확하고 완전하게 답변
- 필요하다면 추가 컨텍스트 제공
- 구현으로 서두르지 말 것

**리뷰어가 이슈 발견하면:**
- implementer (같은 subagent)가 fix
- 리뷰어가 다시 리뷰
- 승인까지 반복
- 재리뷰 skip 안 함

**subagent가 task 실패하면:**
- 구체적 지시와 함께 fix subagent dispatch
- 수동으로 fix 시도 안 함 (컨텍스트 오염)

## Task 영속화 sync

각 task를 `TaskUpdate`를 통해 완료 표시한 후, sync 유지를 위해 `.tasks.json` 파일 업데이트:

1. `<plan-path>.tasks.json` 읽기
2. task의 `"status"`를 `"completed"`로 설정
3. `"lastUpdated"`를 현재 ISO 타임스탬프로 설정
4. 파일 다시 쓰기

이는 크로스 세션 resume이 정확히 동작 보장. 이 없이는, `.tasks.json` 로딩하는 새 세션이 완료 task를 `"pending"`으로 봄.

## 통합

**필수 워크플로 스킬:**
- **superpowers-extended-cc:using-git-worktrees** - REQUIRED: 시작 전 격리된 워크스페이스 셋업
- **superpowers-extended-cc:writing-plans** - 이 스킬이 실행하는 plan 생성
- **superpowers-extended-cc:requesting-code-review** - 리뷰어 subagent용 코드 리뷰 템플릿
- **superpowers-extended-cc:finishing-a-development-branch** - 모든 task 후 개발 마무리

**Subagent가 사용해야 할 것:**
- **superpowers-extended-cc:test-driven-development** - subagent가 각 task에 TDD 따름

**대체 워크플로:**
- **superpowers-extended-cc:executing-plans** - 같은 세션 실행 대신 병렬 세션에 사용
