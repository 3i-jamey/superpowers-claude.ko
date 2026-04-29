---
name: systematic-debugging
description: 어떤 버그, 테스트 실패, 또는 예상치 못한 동작을 마주칠 때, fix를 제안하기 전에 사용
---

# Systematic Debugging

## 개요

무작위 fix는 시간을 낭비하고 새 버그를 만듭니다. 빠른 패치는 근본 이슈를 가립니다.

**핵심 원칙:** ALWAYS fix 시도 전에 root cause 찾기. 증상 fix는 실패.

**이 프로세스의 letter를 위반하는 것은 디버깅의 spirit을 위반하는 것입니다.**

## 철의 법칙

```
NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST
```

Phase 1을 완료하지 않았다면, fix를 제안할 수 없습니다.

## 사용 시점

ANY 기술적 이슈에 사용:
- 테스트 실패
- 프로덕션의 버그
- 예상치 못한 동작
- 성능 문제
- 빌드 실패
- 통합 이슈

**ESPECIALLY 사용할 때:**
- 시간 압박 하 (긴급 상황이 추측을 유혹)
- "Just one quick fix"가 명백해 보임
- 이미 여러 fix를 시도했음
- 이전 fix가 동작하지 않음
- 이슈를 완전히 이해하지 못함

**Skip하지 말 때:**
- 이슈가 단순해 보임 (단순한 버그도 root cause가 있음)
- 서두르고 있음 (서두름이 rework를 보장)
- 매니저가 NOW fix를 원함 (systematic이 thrashing보다 빠름)

## 네 phase

각 phase를 완료한 후에야 다음으로 진행할 수 있음.

### Phase 1: Root Cause 조사

**ANY fix 시도 BEFORE:**

1. **에러 메시지를 주의 깊게 읽기**
   - 에러나 경고를 skip하지 말 것
   - 종종 정확한 해법이 들어 있음
   - stack trace 완전히 읽기
   - 라인 번호, 파일 경로, 에러 코드 노트

2. **일관되게 재현**
   - 신뢰성 있게 트리거할 수 있는가?
   - 정확한 단계는?
   - 매번 일어나는가?
   - 재현 불가 → 더 많은 데이터 모으기, 추측하지 말 것

3. **최근 변경 점검**
   - 무엇이 변해 이를 야기할 수 있는가?
   - Git diff, 최근 commit
   - 새 의존성, config 변경
   - 환경 차이

4. **다중 컴포넌트 시스템에서 증거 수집**

   **시스템에 여러 컴포넌트가 있을 때 (CI → 빌드 → signing, API → 서비스 → 데이터베이스):**

   **fix 제안 BEFORE 진단 계측 추가:**
   ```
   각 컴포넌트 경계에 대해:
     - 컴포넌트에 들어가는 데이터 로깅
     - 컴포넌트에서 나오는 데이터 로깅
     - 환경/config 전파 검증
     - 각 레이어의 상태 점검

   증거 수집을 위해 한 번 실행, WHERE 깨지는지 표시
   THEN 증거 분석하여 실패 컴포넌트 식별
   THEN 그 특정 컴포넌트 조사
   ```

   **예시 (다중 레이어 시스템):**
   ```bash
   # Layer 1: Workflow
   echo "=== Secrets available in workflow: ==="
   echo "IDENTITY: ${IDENTITY:+SET}${IDENTITY:-UNSET}"

   # Layer 2: Build script
   echo "=== Env vars in build script: ==="
   env | grep IDENTITY || echo "IDENTITY not in environment"

   # Layer 3: Signing script
   echo "=== Keychain state: ==="
   security list-keychains
   security find-identity -v

   # Layer 4: Actual signing
   codesign --sign "$IDENTITY" --verbose=4 "$APP"
   ```

   **이는 드러냄:** 어느 레이어가 실패하는지 (secret → workflow ✓, workflow → build ✗)

5. **데이터 흐름 추적**

   **에러가 호출 스택 깊은 곳에 있을 때:**

   완전한 backward 추적 기법은 이 디렉토리의 `root-cause-tracing.md` 참조.

   **빠른 버전:**
   - 잘못된 값이 어디서 시작되는가?
   - 잘못된 값으로 무엇이 이를 호출했는가?
   - 출처를 찾을 때까지 위로 추적
   - 증상이 아니라 출처에서 fix

### Phase 2: 패턴 분석

**fix 전에 패턴 찾기:**

1. **동작하는 예시 찾기**
   - 같은 코드베이스의 유사한 동작 코드 찾기
   - 깨진 것과 유사한 무엇이 동작하는가?

2. **레퍼런스와 비교**
   - 패턴 구현이라면, 레퍼런스 구현을 COMPLETELY 읽기
   - skim하지 말 것 - 모든 줄 읽기
   - 적용 전에 패턴을 완전히 이해

3. **차이 식별**
   - 동작과 깨진 것의 차이는 무엇인가?
   - 모든 차이 나열, 아무리 작아도
   - "그건 중요할 수 없어" 가정 안 함

4. **의존성 이해**
   - 이게 어떤 다른 컴포넌트가 필요한가?
   - 어떤 설정, config, 환경?
   - 어떤 가정을 하는가?

### Phase 3: 가설과 테스팅

**과학적 방법:**

1. **단일 가설 형성**
   - 명확히 명시: "I think X is the root cause because Y"
   - 적기
   - 모호하지 말고 구체적

2. **최소로 테스트**
   - 가설을 테스트하기 위해 가능한 가장 작은 변경
   - 한 번에 한 변수
   - 여러 가지를 한 번에 fix하지 말 것

3. **계속하기 전에 검증**
   - 동작했나? Yes → Phase 4
   - 동작 안 했나? 새 가설 형성
   - 위에 더 많은 fix 추가하지 말 것

4. **모를 때**
   - "I don't understand X"라고 말하기
   - 아는 척하지 말 것
   - 도움 요청
   - 더 연구

### Phase 4: 구현

**증상이 아니라 root cause fix:**

1. **실패 테스트 케이스 생성**
   - 가능한 가장 단순한 재현
   - 가능하다면 자동화 테스트
   - 프레임워크 없으면 일회성 테스트 스크립트
   - fix 전에 MUST 가짐
   - 적절한 실패 테스트 작성에 `superpowers-extended-cc:test-driven-development` 스킬 사용

2. **단일 fix 구현**
   - 식별된 root cause 다루기
   - 한 번에 ONE 변경
   - "while I'm here" 향상 안 함
   - 묶인 refactoring 안 함

3. **fix 검증**
   - 테스트가 이제 통과?
   - 다른 테스트가 깨지지 않음?
   - 이슈가 실제로 해결됨?

4. **fix가 동작하지 않으면**
   - STOP
   - 카운트: 시도한 fix가 몇 개?
   - 3 미만이면: Phase 1로 돌아가, 새 정보로 재분석
   - **3 이상이면: STOP하고 아키텍처에 의문 던지기 (아래 step 5)**
   - 아키텍처 논의 없이 Fix #4 시도하지 말 것

5. **3+ fix 실패 시: 아키텍처에 의문**

   **아키텍처 문제를 가리키는 패턴:**
   - 각 fix가 다른 곳에서 새 공유 상태/coupling/문제를 드러냄
   - fix가 "거대한 refactoring"을 구현해야 함
   - 각 fix가 다른 곳에서 새 증상을 만듦

   **STOP하고 기본에 의문:**
   - 이 패턴이 근본적으로 sound한가?
   - "단순 관성으로 고수"하고 있는가?
   - 증상을 계속 fix하는 대신 아키텍처를 refactor해야 하는가?

   **더 많은 fix 시도 전에 your human partner와 논의**

   이는 실패한 가설이 아닙니다 - 잘못된 아키텍처입니다.

## 적색 신호 - STOP하고 프로세스 따름

다음을 생각하는 자신을 잡으면:
- "Quick fix for now, investigate later"
- "Just try changing X and see if it works"
- "Add multiple changes, run tests"
- "Skip the test, I'll manually verify"
- "It's probably X, let me fix that"
- "I don't fully understand but this might work"
- "Pattern says X but I'll adapt it differently"
- "Here are the main problems: [조사 없이 fix 나열]"
- 데이터 흐름 추적 전에 해법 제안
- **"One more fix attempt" (이미 2+ 시도했을 때)**
- **각 fix가 다른 곳에서 새 문제 드러냄**

**이 모두가 의미하는 것: STOP. Phase 1로 돌아감.**

**3+ fix 실패라면:** 아키텍처에 의문 (Phase 4.5 참조)

## your human partner의 신호: 잘못 하고 있음

**이런 redirect 주시:**
- "Is that not happening?" - 검증 없이 가정함
- "Will it show us...?" - 증거 수집을 추가했어야 함
- "Stop guessing" - 이해 없이 fix 제안 중
- "Ultrathink this" - 증상이 아니라 기본에 의문
- "We're stuck?" (좌절) - 본인의 접근이 동작 안 함

**이것을 보면:** STOP. Phase 1로 돌아감.

## 흔한 합리화

| Excuse | Reality |
|--------|---------|
| "이슈 단순, 프로세스 불필요" | 단순한 이슈도 root cause가 있음. 단순 버그에 프로세스 빠름. |
| "긴급, 프로세스 시간 없음" | systematic 디버깅이 추측-점검 thrashing보다 빠름. |
| "이거 먼저 시도, 그 후 조사" | 첫 fix가 패턴을 설정. 처음부터 제대로 하기. |
| "fix 동작 확인 후 테스트 작성" | 미테스트 fix는 stick 안 함. 테스트 먼저가 증명. |
| "한 번에 여러 fix가 시간 절약" | 무엇이 동작했는지 격리 불가. 새 버그 야기. |
| "레퍼런스 너무 길어, 패턴 적응" | 부분 이해가 버그를 보장. 완전히 읽기. |
| "문제 보임, fix하자" | 증상 보기 ≠ root cause 이해. |
| "One more fix" (2+ 실패 후) | 3+ 실패 = 아키텍처 문제. 다시 fix하지 말고 패턴에 의문. |

## 빠른 참조

| Phase | 핵심 활동 | 성공 기준 |
|-------|---------------|------------------|
| **1. Root Cause** | 에러 읽기, 재현, 변경 점검, 증거 수집 | WHAT과 WHY 이해 |
| **2. Pattern** | 동작 예시 찾기, 비교 | 차이 식별 |
| **3. Hypothesis** | 이론 형성, 최소 테스트 | 확인됨 또는 새 가설 |
| **4. Implementation** | 테스트 생성, fix, 검증 | 버그 해결됨, 테스트 통과 |

## 프로세스가 "Root Cause 없음"을 드러낼 때

systematic 조사가 이슈가 진정으로 환경적, 타이밍 의존적, 또는 외부적임을 드러내면:

1. 프로세스 완료
2. 조사한 것 문서화
3. 적절한 처리 구현 (retry, timeout, 에러 메시지)
4. 미래 조사를 위한 모니터링/로깅 추가

**그러나:** "no root cause" 케이스의 95%가 불완전한 조사.

## 보조 기법

이 기법들은 systematic 디버깅의 일부이고 이 디렉토리에서 사용 가능:

- **`root-cause-tracing.md`** - 원래 트리거를 찾기 위해 호출 스택을 거꾸로 추적
- **`defense-in-depth.md`** - root cause 발견 후 여러 레이어에 검증 추가
- **`condition-based-waiting.md`** - 임의 timeout을 condition polling으로 교체

**관련 스킬:**
- **superpowers-extended-cc:test-driven-development** - 실패 테스트 케이스 생성용 (Phase 4, Step 1)
- **superpowers-extended-cc:verification-before-completion** - 성공 주장 전 fix 동작 검증

## 실제 영향

디버깅 세션에서:
- Systematic 접근: fix에 15-30분
- 무작위 fix 접근: 2-3시간 thrashing
- 첫 시도 fix율: 95% vs 40%
- 도입된 새 버그: 거의 0 vs 흔함
