# Copilot CLI Tool Mapping

스킬은 Claude Code 도구 이름을 사용합니다. 스킬에서 다음 항목을 만나면 플랫폼별 등가물을 사용하세요:

| 스킬 표기 | Copilot CLI 등가물 |
|-----------------|----------------------|
| `Read` (파일 읽기) | `view` |
| `Write` (파일 생성) | `create` |
| `Edit` (파일 편집) | `edit` |
| `Bash` (명령 실행) | `bash` |
| `Grep` (파일 내용 검색) | `grep` |
| `Glob` (이름으로 파일 검색) | `glob` |
| `Skill` 도구 (스킬 호출) | `skill` |
| `WebFetch` | `web_fetch` |
| `Task` 도구 (subagent dispatch) | `task` ([Agent types](#agent-types) 참조) |
| 여러 `Task` 호출 (병렬) | 여러 `task` 호출 |
| Task 상태/출력 | `read_agent`, `list_agents` |
| `TodoWrite` (task 추적) | 빌트인 `todos` 테이블이 있는 `sql` |
| `WebSearch` | 등가물 없음 — 검색 엔진 URL과 함께 `web_fetch` 사용 |
| `EnterPlanMode` / `ExitPlanMode` | 등가물 없음 — 메인 세션에 머무름 |

## Agent types

Copilot CLI의 `task` 도구는 `agent_type` 파라미터를 받습니다:

| Claude Code agent | Copilot CLI 등가물 |
|-------------------|----------------------|
| `general-purpose` | `"general-purpose"` |
| `Explore` | `"explore"` |
| 명명된 plugin agent (예: `superpowers-extended-cc:code-reviewer`) | 설치된 plugin에서 자동 발견 |

## Async shell sessions

Copilot CLI는 영속 async shell 세션을 지원하며, Claude Code에는 직접적인 등가물이 없습니다:

| Tool | Purpose |
|------|---------|
| `bash` with `async: true` | 백그라운드에서 long-running 명령 시작 |
| `write_bash` | 실행 중인 async 세션에 입력 전송 |
| `read_bash` | async 세션에서 출력 읽기 |
| `stop_bash` | async 세션 종료 |
| `list_bash` | 모든 활성 shell 세션 나열 |

## 추가 Copilot CLI 도구

| Tool | Purpose |
|------|---------|
| `store_memory` | 향후 세션을 위해 코드베이스에 대한 사실 영속화 |
| `report_intent` | 현재 의도로 UI 상태 표시줄 업데이트 |
| `sql` | 세션의 SQLite 데이터베이스 쿼리 (todos, 메타데이터) |
| `fetch_copilot_cli_documentation` | Copilot CLI 문서 조회 |
| GitHub MCP 도구 (`github-mcp-server-*`) | 네이티브 GitHub API 액세스 (issues, PRs, code search) |
