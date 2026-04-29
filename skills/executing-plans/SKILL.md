---
name: executing-plans
description: 별도 세션에서 review 체크포인트와 함께 실행할 작성된 구현 plan이 있을 때 사용
---

## CRITICAL CONSTRAINTS

**이 스킬을 진행하는 동안 `EnterPlanMode`나 `ExitPlanMode`를 호출해서는 안 됩니다.** 이 스킬은 일반 모드에서 동작하며, 디스크에 이미 존재하는 plan을 실행합니다. plan 모드는 여기서 불필요하고 위험합니다 — 구현에 필요한 Write/Edit 도구를 제한합니다.

# Executing Plans

## 개요

plan을 로드, 비판적으로 리뷰, 모든 task 실행, 완료 시 보고.

**시작 시 안내:** "I'm using the executing-plans skill to implement this plan."

**Note:** Superpowers는 subagent에 액세스할 수 있을 때 훨씬 더 잘 동작한다는 것을 human partner에게 알려 주세요. subagent 지원이 있는 플랫폼(Claude Code나 Codex 같은)에서 실행하면 작업의 품질이 크게 향상됩니다. subagent를 사용할 수 있다면, 이 스킬 대신 superpowers-extended-cc:subagent-driven-development를 사용하세요.

## 프로세스

### Step 0: 영속화된 task 로드

1. 기존 native task를 확인하기 위해 `TaskList` 호출
2. **CRITICAL - tasks 파일 위치 찾기:** `<plan-path>.tasks.json`을 시도, 없으면 매칭되는 `.tasks.json`에 대해 glob
3. tasks 파일이 존재하고 native task가 비어 있다면: TaskCreate를 사용해 JSON에서 재생성:
   - .tasks.json의 전체 `description` 포함 (subject만이 아님)
   - 있다면 `metadata` 필드 포함 (files, verifyCommand, acceptanceCriteria)
   - TaskUpdate로 `blockedBy` 복원
4. native task가 존재한다면: plan과 일치하는지 검증, 첫 `pending`/`in_progress`에서 재개
5. 둘 다 없다면: plan에서 bootstrap하기 위해 Step 1b로 진행

매 task 상태 변경 후 `.tasks.json` 업데이트.

### Step 0.5: 워크스페이스 검증 (Worktree 검사)

`using-git-worktrees` 호출 전에, worktree가 이미 존재하는지 확인:

1. `git worktree list`를 실행해 모든 기존 worktree 보기
2. plan의 브랜치에 대한 worktree가 이미 존재한다면: **거기로 cd — 새로 만들지 말 것**
3. worktree 없이 main/master에 있다면: **REQUIRED SUB-SKILL:** `superpowers-extended-cc:using-git-worktrees`를 사용해 만들기

### Step 1: Plan 로드와 리뷰
1. plan 파일 읽기
2. 비판적으로 리뷰 - plan에 대한 질문이나 우려 식별
3. 우려가 있다면: 시작 전에 human partner에게 제기
4. 우려가 없다면: task 셋업으로 진행

### Step 1b: Plan에서 task bootstrap (필요 시)

TaskList가 task를 반환하지 않았거나 task가 plan과 일치하지 않는다면:

1. plan 문서에서 `## Task N:` 또는 `### Task N:` 헤더 파싱
2. 발견된 각 task에 대해 TaskCreate 사용:
   - subject: plan의 task 제목
   - description: 끝에 files, verifyCommand, acceptanceCriteria를 담은 `json:metadata` code fence가 있는 전체 구조화 콘텐츠 (Goal, Files, Acceptance Criteria, Verify, Steps)
   - activeForm: 현재 진행형 동작 (예: "Implementing X")
3. **CRITICAL - 의존성:** plan이나 .tasks.json에 blockedBy가 있는 EACH task에 대해:
   - `taskId`와 `addBlockedBy: [list-of-blocking-task-ids]`로 `TaskUpdate` 호출
   - 이 단계를 skip하지 마세요 - 의존성은 올바른 실행 순서에 필수입니다
4. `TaskList`를 호출해 blockedBy 관계가 올바르게 표시되는지 검증 (예: "blocked by #1, #2")


### Step 2: Task 실행

각 task에 대해:
1. in_progress로 표시
2. 각 단계를 정확히 따름 (plan에 작은 단위 단계가 있음)
3. **검증을 위해 metadata 사용:** task description에서 `json:metadata` code fence 파싱. 완료로 표시하기 전에 `verifyCommand`를 실행하고 각 `acceptanceCriteria`를 점검.
4. completed로 표시
5. **`.tasks.json` 동기화:** tasks 파일을 읽고, task의 `"status"`를 `"completed"`로 (또는 step 1에서 `"in_progress"`로) 업데이트하고, `"lastUpdated"`를 현재 ISO 타임스탬프로 설정하고, 다시 쓰기. 이는 영속화 파일을 native task와 동기화 상태로 유지해 cross-session resume이 가능하게 합니다.

### Step 3: 개발 마무리

모든 task가 완료되고 검증된 후:
- 안내: "I'm using the finishing-a-development-branch skill to complete this work."
- **REQUIRED SUB-SKILL:** superpowers-extended-cc:finishing-a-development-branch 사용
- 그 스킬에 따라 테스트 검증, 옵션 제시, 선택 실행

## 멈추고 도움을 요청할 때

**즉시 실행을 멈추세요:**
- blocker 발생 (누락된 의존성, 테스트 실패, 지시 불명)
- plan에 시작을 막는 critical 갭
- 지시를 이해할 수 없음
- 검증이 반복적으로 실패

**추측 대신 명확화 요청.**

## 이전 단계로 돌아갈 때

**Review (Step 1)로 돌아가세요:**
- partner가 피드백에 기반해 plan을 업데이트
- 근본적인 접근의 재고가 필요

**blocker를 강제로 통과하지 마세요** - 멈추고 물어보세요.

## 기억할 것
- plan을 먼저 비판적으로 리뷰
- plan 단계를 정확히 따르기
- 검증을 skip하지 않기
- plan이 말할 때 스킬 참조
- 막혔을 때 멈추기, 추측하지 않기
- 명시적 사용자 동의 없이 절대 main/master 브랜치에서 구현 시작하지 않기

## 통합

**필수 워크플로 스킬:**
- **superpowers-extended-cc:using-git-worktrees** - REQUIRED: 시작 전 격리된 워크스페이스 셋업
- **superpowers-extended-cc:writing-plans** - 이 스킬이 실행하는 plan 생성
- **superpowers-extended-cc:finishing-a-development-branch** - 모든 task 후 개발 마무리
