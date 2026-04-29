# Claude Code Skills Tests

Claude Code CLI를 사용한 superpowers 스킬의 자동화 테스트.

## 개요

이 테스트 스위트는 스킬이 올바르게 로드되고 Claude가 예상대로 따르는지를 검증합니다. 테스트는 헤드리스 모드(`claude -p`)에서 Claude Code를 호출하고 동작을 검증합니다.

## 요구사항

- Claude Code CLI 설치 및 PATH에 있음 (`claude --version`이 동작해야 함)
- 로컬 superpowers plugin 설치 (설치는 메인 README 참조)

## 테스트 실행

### 모든 빠른 테스트 실행 (권장):
```bash
./run-skill-tests.sh
```

### 통합 테스트 실행 (느림, 10-30분):
```bash
./run-skill-tests.sh --integration
```

### 특정 테스트 실행:
```bash
./run-skill-tests.sh --test test-subagent-driven-development.sh
```

### Verbose 출력으로 실행:
```bash
./run-skill-tests.sh --verbose
```

### 커스텀 timeout 설정:
```bash
./run-skill-tests.sh --timeout 1800  # 30 minutes for integration tests
```

## 테스트 구조

### test-helpers.sh
스킬 테스팅을 위한 공통 함수:
- `run_claude "prompt" [timeout]` - prompt와 함께 Claude 실행
- `assert_contains output pattern name` - 패턴이 존재하는지 검증
- `assert_not_contains output pattern name` - 패턴이 없는지 검증
- `assert_count output pattern count name` - 정확한 카운트 검증
- `assert_order output pattern_a pattern_b name` - 순서 검증
- `create_test_project` - 임시 테스트 디렉토리 생성
- `create_test_plan project_dir` - 샘플 plan 파일 생성

### 테스트 파일

각 테스트 파일:
1. `test-helpers.sh`를 source
2. 특정 prompt와 함께 Claude Code 실행
3. assertion을 사용해 예상 동작 검증
4. 성공 시 0 반환, 실패 시 0이 아닌 값 반환

## 예제 테스트

```bash
#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh"

echo "=== Test: My Skill ==="

# Ask Claude about the skill
output=$(run_claude "What does the my-skill skill do?" 30)

# Verify response
assert_contains "$output" "expected behavior" "Skill describes behavior"

echo "=== All tests passed ==="
```

## 현재 테스트

### 빠른 테스트 (default)

#### test-subagent-driven-development.sh
스킬 콘텐츠와 요구사항을 테스트 (~2분):
- 스킬 로딩과 접근성
- 워크플로 순서 (코드 품질 전 spec compliance)
- self-review 요구사항 문서화됨
- plan 읽기 효율 문서화됨
- spec compliance reviewer 회의주의 문서화됨
- review 루프 문서화됨
- task 컨텍스트 제공 문서화됨

### 통합 테스트 (--integration 플래그)

#### test-subagent-driven-development-integration.sh
전체 워크플로 실행 테스트 (~10-30분):
- Node.js 셋업으로 실제 테스트 프로젝트 생성
- 2개 task가 있는 구현 plan 생성
- subagent-driven-development를 사용해 plan 실행
- 실제 동작 검증:
  - plan을 시작 시 한 번 읽음 (task별 아님)
  - subagent prompt에 전체 task 텍스트 제공
  - subagent가 보고 전에 self-review 수행
  - 코드 품질 전에 spec compliance review 발생
  - spec reviewer가 코드를 독립적으로 읽음
  - 동작하는 구현이 생성됨
  - 테스트 통과
  - 적절한 git commit 생성됨

**무엇을 테스트하는가:**
- 워크플로가 실제로 end-to-end 동작
- 우리의 개선이 실제로 적용됨
- subagent가 스킬을 올바르게 따름
- 최종 코드가 기능적이고 테스트됨

## 새 테스트 추가

1. 새 테스트 파일 생성: `test-<skill-name>.sh`
2. test-helpers.sh를 source
3. `run_claude`와 assertion을 사용해 테스트 작성
4. `run-skill-tests.sh`의 테스트 목록에 추가
5. 실행 가능하게 만들기: `chmod +x test-<skill-name>.sh`

## Timeout 고려사항

- 기본 timeout: 테스트당 5분
- Claude Code가 응답하는 데 시간이 걸릴 수 있음
- 필요 시 `--timeout`으로 조정
- 긴 실행을 피하기 위해 테스트는 집중되어야 함

## 실패한 테스트 디버깅

`--verbose`와 함께, 전체 Claude 출력을 볼 수 있습니다:
```bash
./run-skill-tests.sh --verbose --test test-subagent-driven-development.sh
```

verbose 없이는 실패만 출력을 보여줍니다.

## CI/CD 통합

CI에서 실행:
```bash
# Run with explicit timeout for CI environments
./run-skill-tests.sh --timeout 900

# Exit code 0 = success, non-zero = failure
```

## 노트

- 테스트는 스킬 *지시*를 검증, 전체 실행이 아님
- 전체 워크플로 테스트는 매우 느릴 것임
- 핵심 스킬 요구사항 검증에 집중
- 테스트는 결정적이어야 함
- 구현 디테일 테스트 회피
