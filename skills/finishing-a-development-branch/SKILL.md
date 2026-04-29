---
name: finishing-a-development-branch
description: 구현이 완료되고, 모든 테스트가 통과하며, 작업 통합 방법을 결정해야 할 때 사용 — 머지, PR, 또는 정리를 위한 구조화된 옵션을 제시하여 개발 작업의 마무리를 안내
---

# Finishing a Development Branch

## 개요

명확한 옵션을 제시하고 선택된 워크플로를 처리하여 개발 작업의 마무리를 안내합니다.

**핵심 원칙:** 테스트 검증 → 옵션 제시 → 선택 실행 → 정리.

**시작 시 안내:** "I'm using the finishing-a-development-branch skill to complete this work."

## 프로세스

### Step 1: 테스트 검증

**옵션을 제시하기 전에 테스트가 통과하는지 검증:**

```bash
# Run project's test suite
npm test / cargo test / pytest / go test ./...
```

**테스트 실패 시:**
```
Tests failing (<N> failures). Must fix before completing:

[Show failures]

Cannot proceed with merge/PR until tests pass.
```

멈추세요. Step 2로 진행하지 마세요.

**테스트 통과 시:** Step 2로 계속.

### Step 2: Base Branch 결정

```bash
# Try common base branches
git merge-base HEAD main 2>/dev/null || git merge-base HEAD master 2>/dev/null
```

또는 물어보세요: "This branch split from main - is that correct?"

### Step 3: 옵션 제시

정확히 다음 4가지 옵션을 제시:

```
Implementation complete. What would you like to do?

1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)
4. Discard this work

Which option?
```

**설명을 추가하지 마세요** - 옵션은 간결하게 유지.

### Step 4: 선택 실행

#### Option 1: 로컬 머지

```bash
# Switch to base branch
git checkout <base-branch>

# Pull latest
git pull

# Merge feature branch
git merge <feature-branch>

# Verify tests on merged result
<test command>

# If tests pass
git branch -d <feature-branch>
```

그 후: worktree 정리 (Step 5)

#### Option 2: Push 후 PR 생성

```bash
# Push branch
git push -u origin <feature-branch>

# Create PR
gh pr create --title "<title>" --body "$(cat <<'EOF'
## Summary
<2-3 bullets of what changed>

## Test Plan
- [ ] <verification steps>
EOF
)"
```

그 후: worktree 정리 (Step 5)

#### Option 3: 그대로 유지

보고: "Keeping branch <name>. Worktree preserved at <path>."

**worktree를 정리하지 마세요.**

#### Option 4: 폐기

**먼저 확인:**
```
This will permanently delete:
- Branch <name>
- All commits: <commit-list>
- Worktree at <path>

Type 'discard' to confirm.
```

정확한 확인을 기다리세요.

확인되면:
```bash
git checkout <base-branch>
git branch -D <feature-branch>
```

그 후: worktree 정리 (Step 5)

### Step 5: Worktree 정리

**Options 1, 2, 4에 대해:**

worktree에 있는지 확인:
```bash
git worktree list | grep $(git branch --show-current)
```

그렇다면:
```bash
git worktree remove <worktree-path>
```

**Option 3에 대해:** worktree를 유지.

## 빠른 참조

| Option | Merge | Push | Keep Worktree | Cleanup Branch |
|--------|-------|------|---------------|----------------|
| 1. Merge locally | ✓ | - | - | ✓ |
| 2. Create PR | - | ✓ | ✓ | - |
| 3. Keep as-is | - | - | ✓ | - |
| 4. Discard | - | - | - | ✓ (force) |

## 흔한 실수

**테스트 검증 건너뛰기**
- **Problem:** 깨진 코드를 머지, 실패하는 PR 생성
- **Fix:** 옵션 제시 전에 항상 테스트 검증

**열린 질문**
- **Problem:** "What should I do next?" → 모호함
- **Fix:** 정확히 4개의 구조화된 옵션 제시

**자동 worktree 정리**
- **Problem:** 필요할 수 있는 worktree 제거 (Option 2, 3)
- **Fix:** Options 1과 4에 대해서만 정리

**폐기 확인 없음**
- **Problem:** 우연히 작업 삭제
- **Fix:** 입력된 "discard" 확인 요구

## 적색 신호

**Never:**
- 실패하는 테스트로 진행
- 결과에 대한 테스트 검증 없이 머지
- 확인 없이 작업 삭제
- 명시적 요청 없이 force-push

**Always:**
- 옵션 제시 전에 테스트 검증
- 정확히 4개의 옵션 제시
- Option 4에 대해 입력된 확인을 받기
- Options 1 & 4에 대해서만 worktree 정리

## 통합

**호출자:**
- **subagent-driven-development** (Step 7) - 모든 task 완료 후
- **executing-plans** (Step 5) - 모든 배치 완료 후

**짝:**
- **using-git-worktrees** - 그 스킬이 만든 worktree를 정리
