# Superpowers Extended for Claude Code

Claude Code 사용자를 위해 [obra/superpowers](https://github.com/obra/superpowers)의 커뮤니티 유지 fork.

## 이 fork가 존재하는 이유

원래 Superpowers는 여러 AI CLI 도구(Claude Code, Codex, OpenCode, Gemini CLI)에서 동작하는 크로스 플랫폼 toolkit으로 design되었습니다. Claude Code 고유 기능은 [크로스 플랫폼 성격](https://github.com/obra/superpowers/pull/344#issuecomment-3795515617) 때문에 upstream 프로젝트의 scope를 벗어납니다.

이 fork는 Claude Code 네이티브 기능을 Superpowers 워크플로에 통합합니다.

### 우리가 다르게 하는 것

- 출시되는 대로 Claude Code 네이티브 기능 활용
- 커뮤니티 주도 - 모든 CC 특화 향상에 대한 기여 환영
- upstream 추적 - obra/superpowers core 워크플로와 호환성 유지

### 현재 향상

| Feature | Claude Code Version | Description |
|---------|---------------------|-------------|
| Native Task Management | v2.1.16+ | 의존성 추적, 실시간 진행 가시성 |
| Structured Task Metadata | v2.1.16+ | 임베드된 `json:metadata`로 Goal/Files/AC/Verify 구조 |
| Pre-commit Task Gate | v2.1.16+ | task가 미완료일 때 plugin hook이 `git commit` 차단 |

## 시각적 비교

<table>
<tr>
<th>Superpowers (Vanilla)</th>
<th>Superpowers Extended CC</th>
</tr>
<tr>
<td valign="top">

![Vanilla](docs/screenshots/vanilla-session.png)

- task가 markdown plan에만 존재
- 런타임 task 가시성 없음
- 에이전트가 앞서 가거나 task를 skip할 수 있음
- 출력을 읽어 진행을 수동으로 추적

</td>
<td valign="top">

![Extended CC](docs/screenshots/extended-cc-session.png)

- **의존성 강제** - Task 1이 완료될 때까지 Task 2 차단 (front-running 없음)
- **레일 위 실행** - 네이티브 task 매니저가 에이전트가 plan을 따르게 유지
- **실시간 가시성** - 사용자가 pending/in_progress/completed 상태로 실제 진행을 봄
- **세션 인식** - TaskList가 무엇이 완료, 차단, 다음인지 표시

</td>
</tr>
</table>

## 설치

### Option 1: Marketplace를 통해 (권장)

```bash
# Register marketplace
/plugin marketplace add pcvelz/superpowers

# Install plugin
/plugin install superpowers-extended-cc@superpowers-extended-cc-marketplace
```

### Option 2: 직접 URL

```bash
/plugin install --source url https://github.com/pcvelz/superpowers.git
```

### 설치 검증

명령이 나타나는지 확인:

```bash
/help
```

```
# Should see:
# /superpowers-extended-cc:brainstorming - Interactive design refinement
# /superpowers-extended-cc:writing-plans - Create implementation plan
# /superpowers-extended-cc:executing-plans - Execute plan in batches
```

## 기본 워크플로

1. **brainstorming** - 코드 작성 전 활성화. 질문을 통해 거친 아이디어를 다듬고, 대안을 탐색하고, 검증을 위해 design을 섹션으로 제시. design 문서 저장.

2. **using-git-worktrees** - design 승인 후 활성화. 새 브랜치에 격리된 워크스페이스 생성, 프로젝트 셋업 실행, 깨끗한 테스트 baseline 검증.

3. **writing-plans** - 승인된 design과 함께 활성화. 작업을 작은 단위 task(각 2-5분)로 분해. 모든 task에 정확한 파일 경로, 완전한 코드, 검증 단계가 있음. *의존성이 있는 네이티브 task 생성.*

4. **subagent-driven-development** 또는 **executing-plans** - plan과 함께 활성화. task당 새 subagent를 두 단계 리뷰(spec compliance, 그 후 코드 품질)와 함께 dispatch, 또는 사람 체크포인트로 배치 단위 실행.

5. **test-driven-development** - 구현 동안 활성화. RED-GREEN-REFACTOR 강제: 실패 테스트 작성, 실패하는 것 보기, 최소 코드 작성, 통과하는 것 보기, commit. 테스트 전에 작성된 코드 삭제.

6. **requesting-code-review** - task 사이에 활성화. plan에 대해 리뷰, 심각도별로 이슈 보고. Critical 이슈가 진행 차단.

7. **finishing-a-development-branch** - task 완료 시 활성화. 테스트 검증, 옵션 제시 (merge/PR/keep/discard), worktree 정리.

**에이전트가 어떤 task 전에 관련 스킬을 점검합니다.** 의무 워크플로, 제안이 아닙니다.

## 네이티브 Task가 어떻게 동작하나

`writing-plans`가 task를 만들 때, 각 task는 세션과 subagent dispatch에 걸쳐 살아남는 구조화된 메타데이터를 가짐:

```yaml
TaskCreate:
  subject: "Task 1: Add price validation to optimizer"
  description: |
    **Goal:** Validate input prices before optimization runs.

    **Files:**
    - Modify: `src/optimizer.py:45-60`
    - Create: `tests/test_price_validation.py`

    **Acceptance Criteria:**
    - [ ] Negative prices raise ValueError
    - [ ] Empty price list raises ValueError
    - [ ] Valid prices pass through unchanged

    **Verify:** `pytest tests/test_price_validation.py -v`

    ```json:metadata
    {"files": ["src/optimizer.py", "tests/test_price_validation.py"],
     "verifyCommand": "pytest tests/test_price_validation.py -v",
     "acceptanceCriteria": ["Negative prices raise ValueError",
       "Empty price list raises ValueError",
       "Valid prices pass through unchanged"]}
    ```
```

`json:metadata` 블록은 description에 임베드됨, `TaskGet`이 description은 반환하지만 `metadata` 파라미터는 반환하지 않기 때문. 이는 메타데이터가 항상 사용 가능함을 보장 — `executing-plans` 검증, `subagent-driven-development` dispatch, `.tasks.json` 크로스 세션 resume를 위해.

## 안에 무엇이 있나

### Skills Library

**Testing**
- **test-driven-development** - RED-GREEN-REFACTOR 사이클 (testing anti-pattern 참조 포함)

**Debugging**
- **systematic-debugging** - 4-phase root cause 프로세스 (root-cause-tracing, defense-in-depth, condition-based-waiting 기법 포함)
- **verification-before-completion** - 실제로 fix되었는지 보장

**Collaboration**
- **brainstorming** - Socratic design 다듬기 + *네이티브 task 생성*
- **writing-plans** - 상세 구현 plan + *네이티브 task 의존성*
- **executing-plans** - 체크포인트가 있는 배치 실행
- **dispatching-parallel-agents** - 동시 subagent 워크플로
- **requesting-code-review** - pre-review 체크리스트
- **receiving-code-review** - 피드백 응답
- **using-git-worktrees** - 병렬 개발 브랜치
- **finishing-a-development-branch** - merge/PR 결정 워크플로
- **subagent-driven-development** - 두 단계 리뷰(spec compliance, 그 후 코드 품질)로 빠른 반복

**Meta**
- **writing-skills** - 베스트 프랙티스를 따라 새 스킬 생성 (테스팅 방법론 포함)
- **using-superpowers** - 스킬 시스템 소개

## 철학

- **Test-Driven Development** - 항상 테스트 먼저 작성
- **Systematic over ad-hoc** - 추측보다 프로세스
- **Complexity reduction** - 주요 목표로서 단순함
- **Evidence over claims** - 성공 선언 전 검증

더 읽기: [Superpowers for Claude Code](https://blog.fsck.com/2025/10/09/superpowers/)

## 기여

Claude Code 특화 향상에 대한 기여 환영!

1. 이 저장소를 fork
2. 향상을 위한 브랜치 생성
3. 새 스킬 생성과 테스팅을 위해 `writing-skills` 스킬 따르기
4. PR 제출

전체 가이드는 `skills/writing-skills/SKILL.md` 참조.

## 권장 설정

### 자동 Plan 모드 비활성화

Claude Code는 planning task 동안 자동으로 Plan 모드에 진입할 수 있는데, 이는 이 plugin의 구조화된 스킬 워크플로와 충돌합니다. 이를 막기 위해, `EnterPlanMode`를 권한 거부 목록에 추가하세요.

**프로젝트의 `.claude/settings.json`에서:**

```json
{
  "permissions": {
    "deny": ["EnterPlanMode"]
  }
}
```

이는 모델이 `EnterPlanMode`를 호출하는 것을 차단해, brainstorming과 writing-plans 스킬이 일반 모드에서 정확히 동작하도록 보장합니다. 컨텍스트는 [upstream 논의](https://github.com/anthropics/claude-code/issues/23384) 참조.

### 미완료 task로 commit 차단

네이티브 task가 `in_progress`인 동안 `git commit`을 차단하는 옵션 `PreToolUse` hook. pending task는 통과하므로, task별 commit 플로우가 의도한 대로 동작.

`.claude/settings.local.json`을 통해 opt-in:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "bash ~/.claude/plugins/marketplaces/superpowers-extended-cc-marketplace/hooks/examples/pre-commit-check-tasks.sh"
          }
        ]
      }
    ]
  }
}
```

세션 transcript를 어떻게 파싱하고 어떤 task 상태가 열린 것으로 카운트되는지는 `hooks/examples/pre-commit-check-tasks.sh`의 헤더 참조.

### 저-컨텍스트 Stop 핑계 차단

실제 컨텍스트 사용이 50% 미만일 때 "fresh session later" / "context is full" 회피를 차단하는 옵션 `Stop`-event hook.

`.claude/settings.local.json`을 통해 opt-in:

```json
{
  "hooks": {
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "bash ~/.claude/plugins/marketplaces/superpowers-extended-cc-marketplace/hooks/examples/stop-deflection-guard.sh"
          }
        ]
      }
    ]
  }
}
```

차단된 문구의 전체 목록, 설정 환경 변수, fail-open 동작은 `hooks/examples/stop-deflection-guard.sh`의 헤더 참조.

## 업데이트

plugin을 업데이트하면 스킬이 자동으로 업데이트:

```bash
/plugin update superpowers-extended-cc@superpowers-extended-cc-marketplace
```

## Upstream 호환성

이 fork는 `obra/superpowers` main 브랜치를 추적합니다. Claude Code 특화 변경은 가산적 - 핵심 워크플로는 호환성을 유지합니다.

## 라이선스

MIT 라이선스 - 자세한 내용은 LICENSE 파일 참조

## 지원

- **Issues**: https://github.com/pcvelz/superpowers/issues
- **Upstream**: https://github.com/obra/superpowers
