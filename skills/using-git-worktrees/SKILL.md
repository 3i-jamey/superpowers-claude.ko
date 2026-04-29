---
name: using-git-worktrees
description: 현재 워크스페이스로부터 격리가 필요한 기능 작업을 시작하거나 구현 plan을 실행하기 전에 사용 — 똑똑한 디렉토리 선택과 안전 검증으로 격리된 git worktree 생성
---

# Using Git Worktrees

## 개요

git worktree는 같은 저장소를 공유하는 격리된 워크스페이스를 만들어, 전환 없이 여러 브랜치에서 동시에 작업할 수 있게 합니다.

**핵심 원칙:** 체계적인 디렉토리 선택 + 안전 검증 = 신뢰할 수 있는 격리.

**시작 시 안내:** "I'm using the using-git-worktrees skill to set up an isolated workspace."

## 디렉토리 선택 프로세스

이 우선순위 순서를 따르세요:

### 1. 기존 디렉토리 확인

```bash
# Check in priority order
ls -d .worktrees 2>/dev/null     # Preferred (hidden)
ls -d worktrees 2>/dev/null      # Alternative
```

**발견 시:** 그 디렉토리 사용. 둘 다 존재하면, `.worktrees` 우선.

### 2. CLAUDE.md 확인

```bash
grep -i "worktree.*director" CLAUDE.md 2>/dev/null
```

**선호도가 명시되었다면:** 묻지 말고 사용.

### 3. 사용자에게 묻기

디렉토리도 없고 CLAUDE.md 선호도도 없다면:

```
No worktree directory found. Where should I create worktrees?

1. .worktrees/ (project-local, hidden)
2. ~/.config/superpowers/worktrees/<project-name>/ (global location)

Which would you prefer?
```

## 안전 검증

### 프로젝트 로컬 디렉토리 (.worktrees 또는 worktrees)

**worktree 생성 전에 디렉토리가 무시되는지 MUST 검증:**

```bash
# Check if directory is ignored (respects local, global, and system gitignore)
git check-ignore -q .worktrees 2>/dev/null || git check-ignore -q worktrees 2>/dev/null
```

**무시되지 NOT 않는다면:**

Jesse의 규칙 "Fix broken things immediately"에 따라:
1. 적절한 라인을 .gitignore에 추가
2. 변경 commit
3. worktree 생성으로 진행

**왜 critical인가:** 우연히 worktree 콘텐츠를 저장소에 commit하는 것을 막음.

### 전역 디렉토리 (~/.config/superpowers/worktrees)

.gitignore 검증 불필요 - 프로젝트 외부 완전.

## 생성 단계

### 1. 프로젝트 이름 감지

```bash
project=$(basename "$(git rev-parse --show-toplevel)")
```

### 2. Worktree 생성

```bash
# Determine full path
case $LOCATION in
  .worktrees|worktrees)
    path="$LOCATION/$BRANCH_NAME"
    ;;
  ~/.config/superpowers/worktrees/*)
    path="~/.config/superpowers/worktrees/$project/$BRANCH_NAME"
    ;;
esac

# Create worktree with new branch
git worktree add "$path" -b "$BRANCH_NAME"
cd "$path"
```

### 3. 프로젝트 셋업 실행

자동 감지하고 적절한 셋업 실행:

```bash
# Node.js
if [ -f package.json ]; then npm install; fi

# Rust
if [ -f Cargo.toml ]; then cargo build; fi

# Python
if [ -f requirements.txt ]; then pip install -r requirements.txt; fi
if [ -f pyproject.toml ]; then poetry install; fi

# Go
if [ -f go.mod ]; then go mod download; fi
```

### 4. 깨끗한 baseline 검증

worktree가 깨끗하게 시작하는지 보장하기 위해 테스트 실행:

```bash
# Examples - use project-appropriate command
npm test
cargo test
pytest
go test ./...
```

**테스트 실패 시:** 실패 보고, 진행할지 조사할지 묻기.

**테스트 통과 시:** 준비됨 보고.

### 5. 위치 보고

```
Worktree ready at <full-path>
Tests passing (<N> tests, 0 failures)
Ready to implement <feature-name>
```

## 빠른 참조

| Situation | Action |
|-----------|--------|
| `.worktrees/` 존재 | 사용 (무시되는지 검증) |
| `worktrees/` 존재 | 사용 (무시되는지 검증) |
| 둘 다 존재 | `.worktrees/` 사용 |
| 둘 다 없음 | CLAUDE.md 확인 → 사용자에게 묻기 |
| 디렉토리가 무시되지 않음 | .gitignore에 추가 + commit |
| baseline 동안 테스트 실패 | 실패 보고 + 묻기 |
| package.json/Cargo.toml 없음 | 의존성 설치 skip |

## 흔한 실수

### ignore 검증 skip

- **Problem:** Worktree 콘텐츠가 추적되어 git status를 오염
- **Fix:** 프로젝트 로컬 worktree 생성 전에 항상 `git check-ignore` 사용

### 디렉토리 위치 가정

- **Problem:** 일관성 없음, 프로젝트 컨벤션 위반
- **Fix:** 우선순위 따르기: 기존 > CLAUDE.md > 묻기

### 실패하는 테스트와 함께 진행

- **Problem:** 새 버그와 사전 이슈를 구분할 수 없음
- **Fix:** 실패 보고, 진행할 명시적 권한 받기

### 셋업 명령 하드코딩

- **Problem:** 다른 도구를 사용하는 프로젝트에서 깨짐
- **Fix:** 프로젝트 파일에서 자동 감지 (package.json 등)

## 예제 워크플로

```
You: I'm using the using-git-worktrees skill to set up an isolated workspace.

[Check .worktrees/ - exists]
[Verify ignored - git check-ignore confirms .worktrees/ is ignored]
[Create worktree: git worktree add .worktrees/auth -b feature/auth]
[Run npm install]
[Run npm test - 47 passing]

Worktree ready at /Users/jesse/myproject/.worktrees/auth
Tests passing (47 tests, 0 failures)
Ready to implement auth feature
```

## 적색 신호

**Never:**
- 무시되는지 검증하지 않고 worktree 생성 (프로젝트 로컬)
- baseline 테스트 검증 skip
- 묻지 않고 실패하는 테스트로 진행
- 모호할 때 디렉토리 위치 가정
- CLAUDE.md 점검 skip

**Always:**
- 디렉토리 우선순위 따르기: 기존 > CLAUDE.md > 묻기
- 프로젝트 로컬에 대해 디렉토리가 무시되는지 검증
- 자동 감지하고 프로젝트 셋업 실행
- 깨끗한 테스트 baseline 검증

## 통합

**호출자:**
- **brainstorming** (Phase 4) - design 승인 시 REQUIRED, 그 후 구현
- **subagent-driven-development** - task 실행 전 REQUIRED
- **executing-plans** - task 실행 전 REQUIRED
- 격리된 워크스페이스가 필요한 모든 스킬

**짝:**
- **finishing-a-development-branch** - 작업 완료 후 정리에 REQUIRED
