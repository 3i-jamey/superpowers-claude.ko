# Gemini CLI Tool Mapping

스킬은 Claude Code 도구 이름을 사용합니다. 스킬에서 다음 항목을 만나면 플랫폼별 등가물을 사용하세요:

| 스킬 표기 | Gemini CLI 등가물 |
|-----------------|----------------------|
| `Read` (파일 읽기) | `read_file` |
| `Write` (파일 생성) | `write_file` |
| `Edit` (파일 편집) | `replace` |
| `Bash` (명령 실행) | `run_shell_command` |
| `Grep` (파일 내용 검색) | `grep_search` |
| `Glob` (이름으로 파일 검색) | `glob` |
| `TodoWrite` (task 추적) | `write_todos` |
| `Skill` 도구 (스킬 호출) | `activate_skill` |
| `WebSearch` | `google_web_search` |
| `WebFetch` | `web_fetch` |
| `Task` 도구 (subagent dispatch) | 등가물 없음 — Gemini CLI는 subagent를 지원하지 않음 |

## subagent 미지원

Gemini CLI에는 Claude Code의 `Task` 도구에 대응하는 것이 없습니다. subagent dispatch에 의존하는 스킬(`subagent-driven-development`, `dispatching-parallel-agents`)은 `executing-plans`를 통한 단일 세션 실행으로 폴백합니다.

## 추가 Gemini CLI 도구

다음 도구는 Gemini CLI에서 사용할 수 있지만 Claude Code 등가물이 없습니다:

| Tool | Purpose |
|------|---------|
| `list_directory` | 파일과 하위 디렉토리 나열 |
| `save_memory` | GEMINI.md에 사실을 영속화하여 세션 간 유지 |
| `ask_user` | 사용자에게 구조화된 입력 요청 |
| `tracker_create_task` | 풍부한 task 관리 (생성, 업데이트, 나열, 시각화) |
| `enter_plan_mode` / `exit_plan_mode` | 변경 전에 read-only 리서치 모드로 전환 |
