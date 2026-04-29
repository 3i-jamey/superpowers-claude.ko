---
name: writing-plans
description: 다단계 task에 대한 spec이나 요구사항이 있을 때, 코드를 만지기 전에 사용
---

# Writing Plans

## CRITICAL CONSTRAINTS — 다른 무엇보다 먼저 읽기

**이 스킬을 진행하는 어느 시점에서도 `EnterPlanMode`나 `ExitPlanMode`를 호출해서는 안 됩니다.** 이 스킬은 일반 모드에서 동작하며 `AskUserQuestion`을 통해 자체 완료 플로우를 관리합니다. `EnterPlanMode` 호출은 Write/Edit가 제한된 plan 모드에 세션을 가둡니다. `ExitPlanMode` 호출은 워크플로를 깨고 사용자의 실행 선택을 skip합니다. 어느 것이든 호출하고 싶으면, STOP — 대신 이 스킬의 지시를 따르세요.

## 개요

엔지니어가 우리 코드베이스에 대한 컨텍스트가 0이고 의심스러운 취향을 가졌다고 가정하고 종합 구현 plan을 작성하세요. 그들이 알아야 할 모든 것 문서화: 각 task에 어떤 파일을 만질지, 코드, 테스팅, 점검할 docs, 어떻게 테스트할지. 작은 단위 task로 전체 plan 제공. DRY. YAGNI. TDD. 잦은 commit.

그들이 숙련된 개발자지만, 우리 toolset이나 문제 도메인에 대해 거의 모른다고 가정. 좋은 테스트 design을 잘 모른다고 가정.

**시작 시 안내:** "I'm using the writing-plans skill to create the implementation plan."

**Context:** 이는 dedicated worktree에서 실행되어야 함 (brainstorming 스킬이 만든).

**plan을 저장:** `docs/superpowers/plans/YYYY-MM-DD-<feature-name>.md`
- (plan 위치에 대한 사용자 선호가 이 default를 override)

## Scope 점검

spec이 여러 독립 서브시스템을 커버하면, brainstorming 동안 sub-project spec으로 분해되었어야 함. 그렇지 않다면, 이를 별도 plan으로 분리 제안 — 서브시스템당 하나. 각 plan은 그 자체로 동작하는, 테스트 가능한 소프트웨어를 생성해야 함.

## 파일 구조

task를 정의하기 전에, 어떤 파일이 생성/수정될지 그리고 각각이 무엇을 책임지는지 매핑. 여기서 분해 결정이 lock됨.

- 명확한 경계와 잘 정의된 인터페이스로 단위 design. 각 파일은 하나의 명확한 책임.
- 한 번에 컨텍스트에 담을 수 있는 코드를 가장 잘 추론할 수 있고, 파일이 집중되어 있을 때 편집이 더 신뢰성 있음. 너무 많은 일을 하는 큰 것보다 더 작고, 집중된 파일 선호.
- 함께 변하는 파일은 함께 산다. 기술 레이어가 아닌 책임으로 분리.
- 기존 코드베이스에서, 확립된 패턴 따르기. 코드베이스가 큰 파일을 사용하면, 일방적으로 재구조화 안 함 - 그러나 수정하는 파일이 unwieldy하게 자랐다면, plan에 분리 포함이 합리적.

이 구조가 task 분해를 알려줍니다. 각 task는 독립적으로 합당한 자체 포함 변경을 생성해야 함.

## 필수 첫 단계: Task 추적 초기화

**코드 탐색이나 plan 작성 BEFORE, MUST:**

1. brainstorming의 기존 task 점검을 위해 `TaskList` 호출
2. task가 존재하면: plan을 쓰면서 구현 디테일로 향상시킬 것
3. task가 없으면: 각 plan task를 쓰면서 `TaskCreate`로 만들 것

**TaskList가 호출될 때까지 탐색으로 진행하지 말 것.**

```
TaskList
```

## Task 단위

**각 task는 테스트 가능하고 commit 가능한 결과를 생성하는 일관된 작업 단위.**

전체 단위 가이드는 `skills/shared/task-format-reference.md` 참조.

핵심 원칙: TDD 사이클은 task ANTI 안에서 발생하지, 별도 task로 발생하지 않음. task는 "Implement X with tests" — red-green-refactor 단계는 task 안의 실행 디테일이지, task 경계가 아님.

**Scope 테스트:**
1. 독립적으로 검증 가능? (no → 너무 작음)
2. 두 개 이상의 관심사를 만지나? (yes → 너무 큼)
3. 자체 commit 가짐? (no → 인접 task와 합침)

## Plan 문서 헤더

**모든 plan은 이 헤더로 시작해야 함:**

```markdown
# [Feature Name] Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers-extended-cc:subagent-driven-development (recommended) or superpowers-extended-cc:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [One sentence describing what this builds]

**Architecture:** [2-3 sentences about approach]

**Tech Stack:** [Key technologies/libraries]

---
```

## Task 구조

````markdown
### Task N: [Component Name]

**Goal:** [한 문장 — 이 task가 무엇을 생성]

**Files:**
- Create: `exact/path/to/file.py`
- Modify: `exact/path/to/existing.py:123-145`
- Test: `tests/exact/path/to/test.py`

**Acceptance Criteria:**
- [ ] [구체적, 테스트 가능한 기준]
- [ ] [또 다른 기준]

**Verify:** `exact test command` → 예상 출력

**Steps:**

- [ ] **Step 1: 실패 테스트 작성**

```python
def test_specific_behavior():
    result = function(input)
    assert result == expected
```

- [ ] **Step 2: 테스트가 실패함을 검증**

Run: `pytest tests/path/test.py::test_name -v`
Expected: FAIL with "function not defined"

- [ ] **Step 3: 최소 구현 작성**

```python
def function(input):
    return expected
```

- [ ] **Step 4: 테스트가 통과함을 검증**

Run: `pytest tests/path/test.py::test_name -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add tests/path/test.py src/path/file.py
git commit -m "feat: add specific feature"
```
````

## Placeholder 없음

모든 단계는 엔지니어가 필요로 하는 실제 콘텐츠를 담아야 함. 이는 **plan 실패** — 절대 작성하지 말 것:
- "TBD", "TODO", "implement later", "fill in details"
- "Add appropriate error handling" / "add validation" / "handle edge cases"
- "Write tests for the above" (실제 테스트 코드 없이)
- "Similar to Task N" (코드 반복 — 엔지니어가 task를 순서 외로 읽을 수 있음)
- 어떻게 보여주지 않고 무엇을 할지 설명하는 단계 (코드 단계는 코드 블록 필요)
- 어떤 task에도 정의되지 않은 타입, 함수, 메서드 참조

## 기억할 것
- 항상 정확한 파일 경로
- 모든 단계의 완전한 코드 — 단계가 코드 변경하면, 코드 표시
- 예상 출력과 함께 정확한 명령
- DRY, YAGNI, TDD, 잦은 commit

## Self-Review

전체 plan 작성 후, spec을 새 눈으로 보고 plan을 그것에 대조 점검. 이는 본인이 실행하는 체크리스트 — subagent dispatch 아님.

**1. Spec 커버리지:** spec의 각 섹션/요구사항을 skim. 그것을 구현하는 task를 가리킬 수 있나? 갭 나열.

**2. Placeholder 스캔:** 위의 "No Placeholders" 섹션의 패턴 — 적색 신호에 대해 plan 검색. fix.

**3. 타입 일관성:** 후속 task에서 사용한 타입, 메서드 시그니처, 속성 이름이 이전 task에서 정의한 것과 매치? Task 3의 `clearLayers()` 함수가 Task 7에서 `clearFullLayers()`라면 버그.

이슈 발견 시, 인라인 fix. 다시 리뷰할 필요 없음 — 그냥 fix하고 진행. task 없는 spec 요구사항을 발견하면, task 추가.

## 실행 핸드오프

<HARD-GATE>
STOP. plan 완료 직전. EnterPlanMode나 ExitPlanMode를 호출하지 말 것. 아래 AskUserQuestion을 MUST 호출. 둘 다 FORBIDDEN — EnterPlanMode가 세션 가둠, ExitPlanMode가 사용자의 실행 선택 skip.
</HARD-GATE>

본인의 ONLY 허용된 다음 action은 이 EXACT 구조로 `AskUserQuestion` 호출:

```yaml
AskUserQuestion:
  question: "Plan complete and saved to docs/superpowers/plans/<filename>.md. How would you like to execute it?"
  header: "Execution"
  options:
    - label: "Subagent-Driven (this session)"
      description: "I dispatch fresh subagent per task, review between tasks, fast iteration"
    - label: "Parallel Session (separate)"
      description: "Open new session in worktree with executing-plans, batch execution with checkpoints"
```

**ExitPlanMode를 호출하려 한다면, STOP — 대신 AskUserQuestion 호출.**

<HARD-GATE>
STOP. 사용자가 실행 방법을 선택. NOW Skill 도구를 사용해 해당 스킬을 MUST 호출. task를 직접 구현하지 말 것 — 파일 읽기, 편집, task 상태 업데이트 안 함. 본인의 ONLY 허용된 action은 아래 스킬 호출.

**Subagent-Driven 선택 시:**
Skill 도구 호출: `superpowers-extended-cc:subagent-driven-development`
- 스킬이 모든 것 처리: subagent dispatch, 리뷰, task 추적
- 본인은 코디네이터로 이 세션에 머무름
- task에 직접 작업 시작 안 함

**Parallel Session 선택 시:**
사용자에게 worktree에 새 세션 열기 안내, 그 후 호출: `superpowers-extended-cc:executing-plans`
</HARD-GATE>

---

## 네이티브 Task 통합 참조

plan 문서와 함께 구조화된 task를 만들기 위해 Claude Code의 네이티브 task 도구 (v2.1.16+) 사용.

### 네이티브 Task 생성

plan의 각 task에 대해, 대응되는 네이티브 task 생성. description 끝에 `json:metadata` code fence로 메타데이터 임베드 — 이것이 메타데이터가 TaskGet에서 살아남도록 보장하는 유일한 방법 (TaskCreate의 `metadata` 파라미터는 받아들여지지만 TaskGet에서 반환되지 않음).

```yaml
TaskCreate:
  subject: "Task N: [Component Name]"
  description: |
    **Goal:** [task의 Goal 라인에서]

    **Files:**
    [task의 Files 섹션에서]

    **Acceptance Criteria:**
    [task의 Acceptance Criteria에서]

    **Verify:** [task의 Verify 라인에서]

    **Steps:**
    [task의 Steps에서 핵심 action — 줄임]

    ```json:metadata
    {"files": ["path/to/file1.py"], "verifyCommand": "pytest tests/path/ -v", "acceptanceCriteria": ["criterion 1", "criterion 2"]}
    ```
  activeForm: "Implementing [Component Name]"
```

### 왜 임베드된 메타데이터

TaskCreate의 `metadata` 파라미터는 받아들여지지만 **TaskGet에서 반환되지 않음**. description에 `json:metadata` code fence로 임베드하면 보장:
- TaskGet이 전체 메타데이터 반환 (description의 일부)
- 크로스 세션 resume이 .tasks.json에서 파싱 가능
- subagent dispatch가 implementer prompt에 추출 가능

전체 메타데이터 스키마는 `skills/shared/task-format-reference.md` 참조.

### 의존성 설정

모든 task 생성 후, blockedBy 관계 설정:

```
TaskUpdate:
  taskId: [task-id]
  addBlockedBy: [prerequisite-task-ids]
```

### 실행 동안

작업 진행에 따라 task 상태 업데이트:

```
TaskUpdate:
  taskId: [task-id]
  status: in_progress  # 시작 시

TaskUpdate:
  taskId: [task-id]
  status: completed    # 완료 시
```

---

## Task 영속화

plan 완료 시, **plan 문서와 같은 디렉토리에** task 영속화 파일 작성.

plan이 `docs/superpowers/plans/2026-01-15-feature.md`에 저장되면, tasks 파일은 MUST `docs/superpowers/plans/2026-01-15-feature.md.tasks.json`에 저장.

```json
{
  "planPath": "docs/superpowers/plans/2026-01-15-feature.md",
  "tasks": [
    {
      "id": 0,
      "subject": "Task 0: ...",
      "status": "pending",
      "description": "**Goal:** ...\n\n**Files:**\n...\n\n```json:metadata\n{\"files\": [\"path/to/file.py\"], \"verifyCommand\": \"pytest tests/ -v\", \"acceptanceCriteria\": [\"criterion 1\"]}\n```"
    },
    {
      "id": 1,
      "subject": "Task 1: ...",
      "status": "pending",
      "blockedBy": [0],
      "description": "**Goal:** ...\n\n```json:metadata\n{\"files\": [], \"verifyCommand\": \"\", \"acceptanceCriteria\": []}\n```"
    }
  ],
  "lastUpdated": "<timestamp>"
}
```

plan `.md`와 `.tasks.json` 둘 다 `docs/superpowers/plans/`에 함께 위치해야 함.

### 작업 resume

어떤 새 세션이든 다음 실행으로 resume 가능:
```
/superpowers-extended-cc:executing-plans <plan-path>
```

스킬이 `.tasks.json` 파일을 읽고 떠난 곳에서 계속.
