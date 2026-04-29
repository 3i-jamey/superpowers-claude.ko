# Superpowers 스킬 테스팅

이 문서는 Superpowers 스킬, 특히 `subagent-driven-development` 같은 복잡한 스킬의 통합 테스트를 어떻게 테스트하는지 설명합니다.

## 개요

subagent, 워크플로, 복잡한 인터랙션을 포함하는 스킬을 테스트하려면 헤드리스 모드에서 실제 Claude Code 세션을 실행하고 세션 transcript를 통해 동작을 검증해야 합니다.

## 테스트 구조

```
tests/
├── claude-code/
│   ├── test-helpers.sh                    # 공유 테스트 유틸리티
│   ├── test-subagent-driven-development-integration.sh
│   ├── analyze-token-usage.py             # 토큰 분석 도구
│   └── run-skill-tests.sh                 # 테스트 러너 (있다면)
```

## 테스트 실행

### 통합 테스트

통합 테스트는 실제 스킬과 함께 실제 Claude Code 세션을 실행:

```bash
# Run the subagent-driven-development integration test
cd tests/claude-code
./test-subagent-driven-development-integration.sh
```

**Note:** 통합 테스트는 여러 subagent로 실제 구현 plan을 실행하므로 10-30분 걸릴 수 있음.

### 요구사항

- **superpowers plugin 디렉토리**에서 실행해야 함 (임시 디렉토리에서 아님)
- Claude Code가 설치되고 `claude` 명령으로 사용 가능해야 함
- 로컬 dev marketplace 활성화: `~/.claude/settings.json`의 `"superpowers@superpowers-dev": true`

## 통합 테스트: subagent-driven-development

### 무엇을 테스트하나

통합 테스트가 `subagent-driven-development` 스킬이 정확히 다음을 함을 검증:

1. **Plan 로딩**: 시작 시 plan을 한 번 읽음
2. **전체 Task 텍스트**: subagent에 완전한 task description 제공 (파일 읽게 안 함)
3. **Self-Review**: subagent가 보고 전에 self-review 수행 보장
4. **리뷰 순서**: 코드 품질 리뷰 전에 spec compliance 리뷰 실행
5. **리뷰 루프**: 이슈 발견 시 리뷰 루프 사용
6. **독립적 검증**: spec 리뷰어가 코드를 독립적으로 읽고, implementer 보고를 신뢰하지 않음

### 동작 방식

1. **Setup**: 최소 구현 plan과 함께 임시 Node.js 프로젝트 생성
2. **Execution**: 스킬과 함께 헤드리스 모드에서 Claude Code 실행
3. **Verification**: 세션 transcript (`.jsonl` 파일) 파싱하여 검증:
   - Skill 도구 호출됨
   - Subagent dispatch됨 (Task 도구)
   - 추적용 TodoWrite 사용됨
   - 구현 파일 생성됨
   - 테스트 통과
   - Git commit이 적절한 워크플로 표시
4. **Token Analysis**: subagent별 토큰 사용 분해 표시

### 테스트 출력

```
========================================
 Integration Test: subagent-driven-development
========================================

Test project: /tmp/tmp.xyz123

=== Verification Tests ===

Test 1: Skill tool invoked...
  [PASS] subagent-driven-development skill was invoked

Test 2: Subagents dispatched...
  [PASS] 7 subagents dispatched

Test 3: Task tracking...
  [PASS] TodoWrite used 5 time(s)

Test 6: Implementation verification...
  [PASS] src/math.js created
  [PASS] add function exists
  [PASS] multiply function exists
  [PASS] test/math.test.js created
  [PASS] Tests pass

Test 7: Git commit history...
  [PASS] Multiple commits created (3 total)

Test 8: No extra features added...
  [PASS] No extra features added

=========================================
 Token Usage Analysis
=========================================

Usage Breakdown:
----------------------------------------------------------------------------------------------------
Agent           Description                          Msgs      Input     Output      Cache     Cost
----------------------------------------------------------------------------------------------------
main            Main session (coordinator)             34         27      3,996  1,213,703 $   4.09
3380c209        implementing Task 1: Create Add Function     1          2        787     24,989 $   0.09
34b00fde        implementing Task 2: Create Multiply Function     1          4        644     25,114 $   0.09
3801a732        reviewing whether an implementation matches...   1          5        703     25,742 $   0.09
4c142934        doing a final code review...                    1          6        854     25,319 $   0.09
5f017a42        a code reviewer. Review Task 2...               1          6        504     22,949 $   0.08
a6b7fbe4        a code reviewer. Review Task 1...               1          6        515     22,534 $   0.08
f15837c0        reviewing whether an implementation matches...   1          6        416     22,485 $   0.07
----------------------------------------------------------------------------------------------------

TOTALS:
  Total messages:         41
  Input tokens:           62
  Output tokens:          8,419
  Cache creation tokens:  132,742
  Cache read tokens:      1,382,835

  Total input (incl cache): 1,515,639
  Total tokens:             1,524,058

  Estimated cost: $4.67
  (at $3/$15 per M tokens for input/output)

========================================
 Test Summary
========================================

STATUS: PASSED
```

## 토큰 분석 도구

### 사용

어떤 Claude Code 세션의 토큰 사용도 분석:

```bash
python3 tests/claude-code/analyze-token-usage.py ~/.claude/projects/<project-dir>/<session-id>.jsonl
```

### 세션 파일 찾기

세션 transcript는 작업 디렉토리 경로가 인코딩된 채 `~/.claude/projects/`에 저장:

```bash
# Example for /Users/jesse/Documents/GitHub/superpowers/superpowers
SESSION_DIR="$HOME/.claude/projects/-Users-jesse-Documents-GitHub-superpowers-superpowers"

# Find recent sessions
ls -lt "$SESSION_DIR"/*.jsonl | head -5
```

### 무엇을 표시하나

- **메인 세션 사용**: 코디네이터(본인 또는 메인 Claude 인스턴스)의 토큰 사용
- **Subagent별 분해**: 각 Task 호출:
  - Agent ID
  - Description (prompt에서 추출)
  - 메시지 카운트
  - Input/output 토큰
  - 캐시 사용
  - 추정 비용
- **Total**: 전체 토큰 사용과 비용 추정

### 출력 이해

- **높은 캐시 read**: 좋음 - prompt 캐싱이 동작 중임을 의미
- **메인의 높은 input 토큰**: 예상됨 - 코디네이터가 전체 컨텍스트
- **subagent당 비슷한 비용**: 예상됨 - 각각 비슷한 task 복잡도
- **Task당 비용**: 일반 범위는 task에 따라 subagent당 $0.05-$0.15

## 트러블슈팅

### 스킬이 로드되지 않음

**Problem**: 헤드리스 테스트 실행 시 스킬을 찾을 수 없음

**Solutions**:
1. superpowers 디렉토리에서 실행하는지 확인: `cd /path/to/superpowers && tests/...`
2. `~/.claude/settings.json`에서 `enabledPlugins`에 `"superpowers@superpowers-dev": true` 확인
3. `skills/` 디렉토리에 스킬이 존재하는지 검증

### 권한 에러

**Problem**: Claude가 파일 쓰기나 디렉토리 액세스 차단됨

**Solutions**:
1. `--permission-mode bypassPermissions` 플래그 사용
2. 테스트 디렉토리에 액세스를 부여하기 위해 `--add-dir /path/to/temp/dir` 사용
3. 테스트 디렉토리의 파일 권한 점검

### 테스트 timeout

**Problem**: 테스트가 너무 오래 걸리고 timeout

**Solutions**:
1. timeout 증가: `timeout 1800 claude ...` (30분)
2. 스킬 로직의 무한 루프 점검
3. subagent task 복잡도 리뷰

### 세션 파일을 찾을 수 없음

**Problem**: 테스트 실행 후 세션 transcript를 찾을 수 없음

**Solutions**:
1. `~/.claude/projects/`의 정확한 프로젝트 디렉토리 점검
2. 최근 세션 찾기: `find ~/.claude/projects -name "*.jsonl" -mmin -60`
3. 테스트가 실제로 실행되었는지 검증 (테스트 출력의 에러 점검)

## 새 통합 테스트 작성

### 템플릿

```bash
#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh"

# Create test project
TEST_PROJECT=$(create_test_project)
trap "cleanup_test_project $TEST_PROJECT" EXIT

# Set up test files...
cd "$TEST_PROJECT"

# Run Claude with skill
PROMPT="Your test prompt here"
cd "$SCRIPT_DIR/../.." && timeout 1800 claude -p "$PROMPT" \
  --allowed-tools=all \
  --add-dir "$TEST_PROJECT" \
  --permission-mode bypassPermissions \
  2>&1 | tee output.txt

# Find and analyze session
WORKING_DIR_ESCAPED=$(echo "$SCRIPT_DIR/../.." | sed 's/\\//-/g' | sed 's/^-//')
SESSION_DIR="$HOME/.claude/projects/$WORKING_DIR_ESCAPED"
SESSION_FILE=$(find "$SESSION_DIR" -name "*.jsonl" -type f -mmin -60 | sort -r | head -1)

# Verify behavior by parsing session transcript
if grep -q '"name":"Skill".*"skill":"your-skill-name"' "$SESSION_FILE"; then
    echo "[PASS] Skill was invoked"
fi

# Show token analysis
python3 "$SCRIPT_DIR/analyze-token-usage.py" "$SESSION_FILE"
```

### 베스트 프랙티스

1. **항상 정리**: 임시 디렉토리 정리에 trap 사용
2. **Transcript 파싱**: 사용자 대면 출력을 grep하지 말고 - `.jsonl` 세션 파일 파싱
3. **권한 부여**: `--permission-mode bypassPermissions`와 `--add-dir` 사용
4. **plugin dir에서 실행**: superpowers 디렉토리에서 실행할 때만 스킬 로드됨
5. **토큰 사용 표시**: 비용 가시성을 위해 항상 토큰 분석 포함
6. **실제 동작 테스트**: 실제 파일 생성, 테스트 통과, commit 만들기 검증

## 세션 Transcript 형식

세션 transcript는 JSONL (JSON Lines) 파일, 각 줄은 메시지나 tool 결과를 나타내는 JSON 객체.

### 핵심 필드

```json
{
  "type": "assistant",
  "message": {
    "content": [...],
    "usage": {
      "input_tokens": 27,
      "output_tokens": 3996,
      "cache_read_input_tokens": 1213703
    }
  }
}
```

### Tool 결과

```json
{
  "type": "user",
  "toolUseResult": {
    "agentId": "3380c209",
    "usage": {
      "input_tokens": 2,
      "output_tokens": 787,
      "cache_read_input_tokens": 24989
    },
    "prompt": "You are implementing Task 1...",
    "content": [{"type": "text", "text": "..."}]
  }
}
```

`agentId` 필드가 subagent 세션에 링크되고, `usage` 필드가 그 특정 subagent 호출의 토큰 사용을 담음.
