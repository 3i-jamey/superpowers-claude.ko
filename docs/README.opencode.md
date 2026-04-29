# OpenCode용 Superpowers

[OpenCode.ai](https://opencode.ai)와 함께 Superpowers를 사용하기 위한 완전한 가이드.

## 설치

`opencode.json`(전역 또는 프로젝트 레벨)의 `plugin` 배열에 superpowers를 추가합니다:

```json
{
  "plugin": ["superpowers@git+https://github.com/obra/superpowers.git"]
}
```

OpenCode를 재시작하세요. plugin이 Bun을 통해 자동 설치되고 모든 스킬이 자동으로 등록됩니다.

검증: "Tell me about your superpowers"라고 물어보세요.

### 구버전 symlink 기반 설치에서 마이그레이션

이전에 `git clone`과 symlink로 superpowers를 설치했다면, 구버전 설정을 제거하세요:

```bash
# Remove old symlinks
rm -f ~/.config/opencode/plugins/superpowers.js
rm -rf ~/.config/opencode/skills/superpowers

# Optionally remove the cloned repo
rm -rf ~/.config/opencode/superpowers

# Remove skills.paths from opencode.json if you added one for superpowers
```

그런 다음 위의 설치 단계를 따르세요.

## 사용

### 스킬 찾기

OpenCode의 네이티브 `skill` 도구를 사용해 사용 가능한 모든 스킬을 나열합니다:

```
use skill tool to list skills
```

### 스킬 로딩

```
use skill tool to load superpowers/brainstorming
```

### 개인 스킬

`~/.config/opencode/skills/`에 자신의 스킬을 만드세요:

```bash
mkdir -p ~/.config/opencode/skills/my-skill
```

`~/.config/opencode/skills/my-skill/SKILL.md`를 생성:

```markdown
---
name: my-skill
description: Use when [condition] - [what it does]
---

# My Skill

[Your skill content here]
```

### 프로젝트 스킬

프로젝트 내 `.opencode/skills/`에 프로젝트 전용 스킬을 만드세요.

**스킬 우선순위:** 프로젝트 스킬 > 개인 스킬 > Superpowers 스킬

## 업데이트

OpenCode를 재시작하면 Superpowers가 자동으로 업데이트됩니다. plugin은 매 실행 시 git 저장소에서 재설치됩니다.

특정 버전에 핀을 고정하려면 브랜치나 태그를 사용:

```json
{
  "plugin": ["superpowers@git+https://github.com/obra/superpowers.git#v5.0.3"]
}
```

## 동작 방식

plugin은 두 가지 일을 합니다:

1. **bootstrap 컨텍스트 주입** — `experimental.chat.system.transform` hook을 통해, 모든 대화에 superpowers 인식을 추가합니다.
2. **skills 디렉토리 등록** — `config` hook을 통해, OpenCode가 symlink나 수동 설정 없이 모든 superpowers 스킬을 발견합니다.

### Tool 매핑

Claude Code용으로 작성된 스킬은 OpenCode에 맞게 자동 적응됩니다:

- `TodoWrite` → `todowrite`
- subagent와 함께 사용하는 `Task` → OpenCode의 `@mention` 시스템
- `Skill` 도구 → OpenCode의 네이티브 `skill` 도구
- 파일 작업 → 네이티브 OpenCode 도구

## 트러블슈팅

### Plugin이 로드되지 않음

1. OpenCode 로그 확인: `opencode run --print-logs "hello" 2>&1 | grep -i superpowers`
2. `opencode.json`의 plugin 라인이 올바른지 검증
3. 최신 버전의 OpenCode를 실행 중인지 확인

### 스킬을 찾을 수 없음

1. OpenCode의 `skill` 도구로 사용 가능한 스킬 나열
2. plugin이 로드되는지 확인 (위 참조)
3. 각 스킬은 유효한 YAML 프론트매터가 있는 `SKILL.md` 파일이 있어야 함

### Bootstrap이 나타나지 않음

1. OpenCode 버전이 `experimental.chat.system.transform` hook을 지원하는지 확인
2. config 변경 후 OpenCode 재시작

## 도움 받기

- 이슈 보고: https://github.com/obra/superpowers/issues
- 메인 문서: https://github.com/obra/superpowers
- OpenCode docs: https://opencode.ai/docs/
