---
name: dispatching-parallel-agents
description: 공유 상태나 순차 의존성 없이 작업할 수 있는 2개 이상의 독립적 task를 마주할 때 사용
---

# Dispatching Parallel Agents

## 개요

격리된 컨텍스트를 가진 specialized 에이전트에게 task를 위임합니다. 그들의 지시와 컨텍스트를 정밀하게 만들어, 그들이 task에 집중하고 성공하도록 보장합니다. 그들은 본인 세션의 컨텍스트나 히스토리를 절대 상속하지 말아야 합니다 — 그들이 필요한 것을 정확히 구성합니다. 이는 또한 조정 작업을 위해 본인의 컨텍스트를 보존합니다.

여러 무관한 실패(다른 테스트 파일, 다른 서브시스템, 다른 버그)가 있을 때, 순차적으로 조사하는 것은 시간 낭비입니다. 각 조사는 독립적이고 병렬로 일어날 수 있습니다.

**핵심 원칙:** 독립적 문제 도메인당 한 에이전트 dispatch. 동시에 작업하게.

## 사용 시점

```dot
digraph when_to_use {
    "Multiple failures?" [shape=diamond];
    "Are they independent?" [shape=diamond];
    "Single agent investigates all" [shape=box];
    "One agent per problem domain" [shape=box];
    "Can they work in parallel?" [shape=diamond];
    "Sequential agents" [shape=box];
    "Parallel dispatch" [shape=box];

    "Multiple failures?" -> "Are they independent?" [label="yes"];
    "Are they independent?" -> "Single agent investigates all" [label="no - related"];
    "Are they independent?" -> "Can they work in parallel?" [label="yes"];
    "Can they work in parallel?" -> "Parallel dispatch" [label="yes"];
    "Can they work in parallel?" -> "Sequential agents" [label="no - shared state"];
}
```

**사용:**
- 다른 root cause로 3+ 테스트 파일 실패
- 여러 서브시스템이 독립적으로 깨짐
- 각 문제가 다른 것의 컨텍스트 없이 이해 가능
- 조사 간 공유 상태 없음

**사용 금지:**
- 실패가 관련됨 (하나 fix가 다른 것을 fix할 수 있음)
- 전체 시스템 상태를 이해해야 함
- 에이전트가 서로 간섭

## 패턴

### 1. 독립적 도메인 식별

깨진 것별로 실패 그룹화:
- 파일 A 테스트: Tool approval 플로우
- 파일 B 테스트: 배치 완료 동작
- 파일 C 테스트: Abort 기능

각 도메인은 독립적 - tool approval fix는 abort 테스트에 영향 없음.

### 2. 집중된 에이전트 task 생성

각 에이전트가 받음:
- **구체적 scope:** 한 테스트 파일 또는 서브시스템
- **명확한 목표:** 이 테스트들을 통과시키기
- **제약:** 다른 코드를 변경하지 않기
- **예상 출력:** 발견하고 fix한 것의 요약

### 3. 병렬로 dispatch

```typescript
// In Claude Code / AI environment
Task("Fix agent-tool-abort.test.ts failures")
Task("Fix batch-completion-behavior.test.ts failures")
Task("Fix tool-approval-race-conditions.test.ts failures")
// All three run concurrently
```

### 4. 리뷰와 통합

에이전트가 반환할 때:
- 각 요약 읽기
- fix가 충돌하지 않는지 검증
- 전체 테스트 스위트 실행
- 모든 변경 통합

## Agent Prompt 구조

좋은 agent prompt는:
1. **집중됨** - 하나의 명확한 문제 도메인
2. **자체 포함** - 문제 이해에 필요한 모든 컨텍스트
3. **출력에 구체적** - 에이전트가 무엇을 반환해야 하나?

```markdown
src/agents/agent-tool-abort.test.ts의 3개 실패 테스트 fix:

1. "should abort tool with partial output capture" - 메시지에 'interrupted at' 기대
2. "should handle mixed completed and aborted tools" - 빠른 tool이 완료 대신 abort됨
3. "should properly track pendingToolCount" - 3 결과 기대지만 0 받음

이는 timing/race condition 이슈. 본인의 task:

1. 테스트 파일 읽기, 각 테스트가 무엇을 검증하는지 이해
2. root cause 식별 - timing 이슈 또는 실제 버그?
3. fix:
   - 임의 timeout을 이벤트 기반 대기로 교체
   - 발견 시 abort 구현의 버그 fix
   - 변경된 동작을 테스트한다면 테스트 기대값 조정

timeout만 늘리지 말 것 - 진짜 이슈 찾기.

반환: 발견한 것과 fix한 것의 요약.
```

## 흔한 실수

**❌ 너무 광범위:** "Fix all the tests" - 에이전트가 길을 잃음
**✅ 구체적:** "Fix agent-tool-abort.test.ts" - 집중된 scope

**❌ 컨텍스트 없음:** "Fix the race condition" - 에이전트가 어디인지 모름
**✅ 컨텍스트:** 에러 메시지와 테스트 이름 붙여넣기

**❌ 제약 없음:** 에이전트가 모든 것을 refactor할 수 있음
**✅ 제약:** "프로덕션 코드 변경 안 함" 또는 "테스트만 fix"

**❌ 모호한 출력:** "Fix it" - 무엇이 변했는지 모름
**✅ 구체적:** "root cause와 변경의 요약 반환"

## 사용하지 말 때

**관련 실패:** 하나를 fix하면 다른 것을 fix할 수 있음 - 함께 먼저 조사
**전체 컨텍스트 필요:** 이해에 전체 시스템을 봐야 함
**탐색적 디버깅:** 무엇이 깨졌는지 아직 모름
**공유 상태:** 에이전트가 간섭 (같은 파일 편집, 같은 리소스 사용)

## 세션의 실제 예시

**시나리오:** 주요 refactoring 후 3 파일에 걸친 6 테스트 실패

**실패:**
- agent-tool-abort.test.ts: 3 실패 (timing 이슈)
- batch-completion-behavior.test.ts: 2 실패 (tool이 실행되지 않음)
- tool-approval-race-conditions.test.ts: 1 실패 (실행 카운트 = 0)

**결정:** 독립적 도메인 - abort 로직이 batch 완료와 분리, race condition과 분리

**Dispatch:**
```
Agent 1 → Fix agent-tool-abort.test.ts
Agent 2 → Fix batch-completion-behavior.test.ts
Agent 3 → Fix tool-approval-race-conditions.test.ts
```

**결과:**
- Agent 1: timeout을 이벤트 기반 대기로 교체
- Agent 2: 이벤트 구조 버그 fix (잘못된 위치의 threadId)
- Agent 3: async tool 실행 완료 대기 추가

**통합:** 모든 fix가 독립적, 충돌 없음, 전체 스위트 green

**시간 절약:** 순차 vs 병렬로 3 문제 해결

## 핵심 혜택

1. **병렬화** - 여러 조사가 동시에 일어남
2. **집중** - 각 에이전트가 좁은 scope, 추적할 컨텍스트 적음
3. **독립성** - 에이전트가 서로 간섭 안 함
4. **속도** - 1의 시간에 3 문제 해결

## 검증

에이전트가 반환한 후:
1. **각 요약 리뷰** - 무엇이 변했는지 이해
2. **충돌 점검** - 에이전트가 같은 코드를 편집했나?
3. **전체 스위트 실행** - 모든 fix가 함께 동작 검증
4. **Spot check** - 에이전트가 systematic 에러를 만들 수 있음

## 실제 영향

디버깅 세션 (2025-10-03):
- 3 파일에 걸친 6 실패
- 3 에이전트가 병렬로 dispatch
- 모든 조사가 동시에 완료
- 모든 fix가 성공적으로 통합
- 에이전트 변경 간 충돌 0

---

## 네이티브 Task 통합

구조화된 네이티브 task로 병렬 에이전트 작업 추적.

### Dispatch 전

구조화된 description으로 에이전트당 task 생성:

```yaml
TaskCreate:
  subject: "[Agent assignment — concrete deliverable]"
  description: |
    **Goal:** [What this agent should produce]

    **Files:**
    - [Expected files to touch]

    **Acceptance Criteria:**
    - [ ] [Concrete criterion]

    **Verify:** [Command to verify agent's work]

    ```json:metadata
    {"files": ["expected/files"], "verifyCommand": "test command", "acceptanceCriteria": ["criterion"]}
    ```
```

전체 task 형식 참조는 `skills/shared/task-format-reference.md` 참조.

### 진행 모니터

```
TaskList
```

### 완료 후

`TaskUpdate`를 통해 task를 완료 표시할 때, `.tasks.json`도 sync:

1. `<plan-path>.tasks.json` 읽기
2. task의 `"status"`를 `"completed"`로 설정
3. `"lastUpdated"`를 현재 ISO 타임스탬프로 설정
4. 다시 쓰기

### 노트

- blockedBy 없음 (병렬 = 독립적)
- 컨트롤러가 `.tasks.json` sync에 책임 (dispatch된 에이전트 아님)
