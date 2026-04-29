# Codex Tool Mapping

스킬은 Claude Code 도구 이름을 사용합니다. 스킬에서 다음 항목을 만나면 플랫폼별 등가물을 사용하세요:

| 스킬 표기 | Codex 등가물 |
|-----------------|------------------|
| `Task` 도구 (subagent dispatch) | `spawn_agent` ([Named agent dispatch](#named-agent-dispatch) 참조) |
| 여러 `Task` 호출 (병렬) | 여러 `spawn_agent` 호출 |
| Task가 결과 반환 | `wait` |
| Task가 자동으로 완료 | 슬롯을 비우려면 `close_agent` |
| `TodoWrite` (task 추적) | `update_plan` |
| `Skill` 도구 (스킬 호출) | 스킬은 네이티브로 로드됨 — 그냥 지시를 따르면 됨 |
| `Read`, `Write`, `Edit` (파일) | 네이티브 파일 도구 사용 |
| `Bash` (명령 실행) | 네이티브 셸 도구 사용 |

## Subagent dispatch는 multi-agent 지원이 필요

Codex 설정(`~/.codex/config.toml`)에 추가:

```toml
[features]
multi_agent = true
```

이는 `dispatching-parallel-agents`와 `subagent-driven-development` 같은 스킬을 위해 `spawn_agent`, `wait`, `close_agent`를 활성화합니다.

## Named agent dispatch

Claude Code 스킬은 `superpowers-extended-cc:code-reviewer`와 같은 named agent 타입을 참조합니다.
Codex에는 named agent registry가 없습니다 — `spawn_agent`는 빌트인 역할(`default`, `explorer`, `worker`)에서 generic agent를 만듭니다.

스킬이 named agent 타입을 dispatch하라고 할 때:

1. agent의 prompt 파일을 찾으세요 (예: `agents/code-reviewer.md` 또는 스킬의
   로컬 prompt 템플릿 같은 `code-quality-reviewer-prompt.md`)
2. prompt 콘텐츠를 읽으세요
3. 템플릿 placeholder(`{BASE_SHA}`, `{WHAT_WAS_IMPLEMENTED}` 등)를 채우세요
4. 채워진 콘텐츠를 `message`로 가지는 `worker` agent를 spawn

| 스킬 지시 | Codex 등가물 |
|-------------------|------------------|
| `Task tool (superpowers-extended-cc:code-reviewer)` | `code-reviewer.md` 콘텐츠와 함께 `spawn_agent(agent_type="worker", message=...)` |
| 인라인 prompt와 함께 `Task tool (general-purpose)` | 같은 prompt와 함께 `spawn_agent(message=...)` |

### 메시지 framing

`message` 파라미터는 시스템 prompt가 아니라 사용자 수준 입력입니다. 최대 지시 준수를 위해 구조화하세요:

```
Your task is to perform the following. Follow the instructions below exactly.

<agent-instructions>
[filled prompt content from the agent's .md file]
</agent-instructions>

Execute this now. Output ONLY the structured response following the format
specified in the instructions above.
```

- 페르소나 framing("You are...")이 아닌 task delegation framing("Your task is...") 사용
- 지시를 XML 태그로 감싸세요 — 모델이 태그된 블록을 권위적으로 다룹니다
- 지시의 요약을 막기 위해 명시적 실행 지시문으로 끝맺으세요

### 이 우회책을 제거할 수 있는 시기

이 접근은 Codex의 plugin 시스템이 아직 `plugin.json`의 `agents` 필드를 지원하지 않는 것을 보완합니다. `RawPluginManifest`가 `agents` 필드를 가지면, plugin은 `agents/`로 symlink할 수 있고(기존 `skills/` symlink를 미러링) 스킬은 named agent 타입을 직접 dispatch할 수 있습니다.

## 환경 감지

worktree를 만들거나 브랜치를 마무리하는 스킬은 진행 전에 read-only git 명령으로 환경을 감지해야 합니다:

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" 2>/dev/null && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" 2>/dev/null && pwd -P)
BRANCH=$(git branch --show-current)
```

- `GIT_DIR != GIT_COMMON` → 이미 linked worktree에 있음 (생성 skip)
- `BRANCH` 비어 있음 → detached HEAD (sandbox에서 branch/push/PR 불가)

각 스킬이 이 신호를 어떻게 사용하는지는 `using-git-worktrees` Step 0과 `finishing-a-development-branch` Step 1 참조.

## Codex App 마무리

sandbox가 branch/push 작업을 차단할 때(외부에서 관리되는 worktree의 detached HEAD), 에이전트는 모든 작업을 commit하고 사용자에게 App의 네이티브 컨트롤을 사용하도록 알립니다:

- **"Create branch"** — 브랜치 이름을 짓고, App UI를 통해 commit/push/PR
- **"Hand off to local"** — 작업을 사용자의 로컬 checkout으로 전송

에이전트는 여전히 테스트를 실행하고, 파일을 stage하고, 사용자가 복사할 수 있도록 제안하는 브랜치 이름, commit 메시지, PR description을 출력할 수 있습니다.
