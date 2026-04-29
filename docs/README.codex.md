# Codex용 Superpowers

네이티브 스킬 디스커버리를 통해 OpenAI Codex와 함께 Superpowers를 사용하기 위한 가이드.

## Quick Install

Codex에게 다음과 같이 말하세요:

```
Fetch and follow instructions from https://raw.githubusercontent.com/obra/superpowers/refs/heads/main/.codex/INSTALL.md
```

## 수동 설치

### 사전 준비

- OpenAI Codex CLI
- Git

### 단계

1. repo clone:
   ```bash
   git clone https://github.com/obra/superpowers.git ~/.codex/superpowers
   ```

2. skills symlink 생성:
   ```bash
   mkdir -p ~/.agents/skills
   ln -s ~/.codex/superpowers/skills ~/.agents/skills/superpowers
   ```

3. Codex 재시작.

4. **subagent 스킬용** (선택): `dispatching-parallel-agents`와 `subagent-driven-development` 같은 스킬은 Codex의 multi-agent 기능을 필요로 합니다. Codex 설정에 추가:
   ```toml
   [features]
   multi_agent = true
   ```

### Windows

symlink 대신 junction을 사용 (Developer Mode 없이 동작):

```powershell
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.agents\skills"
cmd /c mklink /J "$env:USERPROFILE\.agents\skills\superpowers" "$env:USERPROFILE\.codex\superpowers\skills"
```

## 동작 방식

Codex는 네이티브 스킬 디스커버리를 가지고 있습니다 — 시작 시 `~/.agents/skills/`를 스캔하고, SKILL.md 프론트매터를 파싱하고, 필요할 때 스킬을 로드합니다. Superpowers 스킬은 단일 symlink를 통해 보이게 됩니다:

```
~/.agents/skills/superpowers/ → ~/.codex/superpowers/skills/
```

`using-superpowers` 스킬은 자동으로 발견되며 스킬 사용 규율을 강제합니다 — 추가 설정이 필요 없습니다.

## 사용

스킬은 자동으로 발견됩니다. Codex는 다음과 같을 때 스킬을 활성화합니다:
- 이름으로 스킬을 언급할 때 (예: "use brainstorming")
- 작업이 스킬 description과 매치될 때
- `using-superpowers` 스킬이 Codex에게 사용을 지시할 때

### 개인 스킬

`~/.agents/skills/`에 자신의 스킬을 만드세요:

```bash
mkdir -p ~/.agents/skills/my-skill
```

`~/.agents/skills/my-skill/SKILL.md`를 생성:

```markdown
---
name: my-skill
description: Use when [condition] - [what it does]
---

# My Skill

[Your skill content here]
```

`description` 필드는 Codex가 스킬을 자동으로 활성화할지 결정하는 방식입니다 — 명확한 트리거 조건으로 작성하세요.

## 업데이트

```bash
cd ~/.codex/superpowers && git pull
```

스킬은 symlink를 통해 즉시 업데이트됩니다.

## 제거

```bash
rm ~/.agents/skills/superpowers
```

**Windows (PowerShell):**
```powershell
Remove-Item "$env:USERPROFILE\.agents\skills\superpowers"
```

선택적으로 clone 삭제: `rm -rf ~/.codex/superpowers` (Windows: `Remove-Item -Recurse -Force "$env:USERPROFILE\.codex\superpowers"`).

## 트러블슈팅

### 스킬이 보이지 않음

1. symlink 검증: `ls -la ~/.agents/skills/superpowers`
2. 스킬 존재 확인: `ls ~/.codex/superpowers/skills`
3. Codex 재시작 — 스킬은 시작 시 발견됨

### Windows junction 이슈

Junction은 보통 특별한 권한 없이 동작합니다. 생성이 실패하면 PowerShell을 관리자 권한으로 실행해 보세요.

## 도움 받기

- 이슈 보고: https://github.com/obra/superpowers/issues
- 메인 문서: https://github.com/obra/superpowers
