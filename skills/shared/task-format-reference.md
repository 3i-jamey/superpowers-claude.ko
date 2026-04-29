# Native Task Format Reference

네이티브 task(TaskCreate)를 만드는 스킬은 반드시 이 형식을 따라야 합니다.

## Task Description Template

모든 TaskCreate description은 반드시 이 구조를 따라야 합니다:

### 필수 섹션

**Goal:** 한 문장 — 이 task가 무엇을 생성하는가 (어떻게가 아님).

**Files:**
- Create/Modify/Delete: `exact/path/to/file.py` (수정의 경우 라인 범위와 함께)

**Acceptance Criteria:**
- [ ] 구체적이고 테스트 가능한 기준
- [ ] 또 다른 기준

**Verify:** `exact command to run` → 예상 출력 요약

### 선택 섹션 (관련 시 포함)

**Context:** 이 task가 왜 존재하는지, 무엇이 의존하는지, 아키텍처 노트.
Goal + Files만으로 task를 이해할 수 없을 때만 필요.

**Steps:** 순서가 있는 구현 단계 (순서가 중요한 멀티 스텝 task에만).
TDD 사이클은 단계 안에서 발생, 별도 단계가 아님.

## Metadata Schema

TaskCreate description 끝에 `json:metadata` code fence로 메타데이터를 임베드합니다. TaskCreate의 `metadata` 파라미터는 받아들여지지만 **TaskGet에서 반환되지 않음** — description에 임베드하는 것이 유일하게 신뢰할 수 있는 방법입니다.

| Key | Type | Required | Purpose |
|-----|------|----------|---------|
| `files` | string[] | yes | 생성/수정/삭제할 경로 |
| `verifyCommand` | string | yes | task 완료를 검증할 명령 |
| `acceptanceCriteria` | string[] | yes | 테스트 가능한 기준 목록 |
| `estimatedScope` | "small" \| "medium" \| "large" | no | 상대적 노력 지표 |

### Example

```yaml
TaskCreate:
  subject: "Add JIT selection prompt to /hame Pre-flight"
  description: |
    **Goal:** Replace auto-latest JIT selection with interactive 3-option prompt.

    **Files:**
    - Modify: `.claude/commands/hame-optimal-cycle-inspection.md:45-60`

    **Acceptance Criteria:**
    - [ ] AskUserQuestion presents 3 most recent JIT messages
    - [ ] Selected JIT's SOC and schedule are parsed into variables
    - [ ] --jit override bypasses the prompt (backwards compat)

    **Verify:** Read the Pre-flight Step 2 section and confirm AskUserQuestion block with 3 JIT options

    ```json:metadata
    {"files": [".claude/commands/hame-optimal-cycle-inspection.md"], "verifyCommand": "grep -A 20 'Step 2' .claude/commands/hame-optimal-cycle-inspection.md", "acceptanceCriteria": ["AskUserQuestion with 3 JIT options", "SOC + schedule parsed from selection", "--jit override bypasses prompt"]}
    ```
```

## Task 단위(Granularity)

### 적절한 범위

task는 **테스트 가능하고 commit 가능한 결과를 생성하는 일관된 작업 단위**입니다.

**범위 테스트 — 다음을 물어보세요:**
1. 이 task가 독립적으로 검증할 수 있는 무언가를 생성하는가? (no → 너무 작음)
2. 두 개 이상의 관심사를 다루는가? (yes → 너무 큼)
3. 자신의 commit을 가지게 될 것인가? (no → 너무 작음; commit 메시지에 글머리 기호가 필요하다면 → 너무 큼)

### 예시

| Scope | Example | Why |
|-------|---------|-----|
| Too small | "Write failing test for X" | 독립적으로 검증 불가 — 구현이 필요 |
| Too small | "Run pytest" | 검증 단계, task가 아님 |
| Too small | "Add import statement" | 더 큰 변경의 일부 |
| **Right** | "Implement WebSocket protocol layer with tests" | 일관된 단위, 테스트 가능, 한 commit |
| **Right** | "Add JIT selection prompt to Pre-flight" | 단일 관심사, 검증 가능, 한 commit |
| **Right** | "Create optimizer test class for SOC 73% case" | 한 시나리오에 대한 완전한 test suite |
| Too big | "Implement entire auth system" | 여러 관심사, 여러 commit |
| Too big | "Fix all /hame output issues" | 여러 독립적 변경 |

### Task 안의 TDD (Task 사이가 아니라)

TDD 사이클(실패 테스트 작성 → 실패 확인 → 구현 → 통과 확인)은 단일 task 안에서 발생하지, 별도 task로 발생하지 않습니다. task는 "Implement X with tests"입니다 — TDD 단계는 실행 디테일이지 task 경계가 아닙니다.

### Commit 경계 = Task 경계

각 task는 정확히 하나의 commit을 생성해야 합니다. task에 여러 commit이 필요하면, 분리하세요. 별도 task가 commit을 공유하면, 합치세요.
