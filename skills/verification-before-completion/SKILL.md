---
name: verification-before-completion
description: 작업이 완료되었거나, fix되었거나, 통과했다고 주장하기 전에 사용 — commit이나 PR 생성 전에 — 검증 명령을 실행하고 출력을 확인한 뒤에야 success 주장 가능; 단언 전에 항상 증거
---

# Verification Before Completion

## 개요

검증 없이 작업이 완료되었다고 주장하는 것은 효율이 아니라 부정직함입니다.

**핵심 원칙:** 주장 전에 증거, 항상.

**이 규칙의 letter를 위반하는 것은 spirit을 위반하는 것이다.**

## 철의 법칙

```
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```

이 메시지에서 검증 명령을 실행하지 않았다면, 통과한다고 주장할 수 없습니다.

## 게이트 함수

```
BEFORE claiming any status or expressing satisfaction:

1. IDENTIFY: 이 주장을 증명하는 명령은 무엇인가?
2. RUN: 전체 명령을 실행 (fresh, complete)
3. READL: 전체 출력, exit code 확인, failure 카운트
4. VERIFY: 출력이 주장을 확인하는가?
   - If NO: 증거와 함께 실제 상태 명시
   - If YES: 증거와 함께 주장 명시
5. ONLY THEN: 주장을 만들기

Skip any step = lying, not verifying
```

## 흔한 실패

| Claim | Requires | Not Sufficient |
|-------|----------|----------------|
| 테스트 통과 | 테스트 명령 출력: 0 failure | 이전 실행, "should pass" |
| Linter 깨끗함 | linter 출력: 0 error | 부분 검사, 외삽 |
| 빌드 성공 | 빌드 명령: exit 0 | linter 통과, 로그가 좋아 보임 |
| 버그 fix | 원래 증상 테스트: 통과 | 코드 변경, fix 가정 |
| 회귀 테스트 동작 | red-green 사이클 검증 | 테스트가 한 번 통과 |
| 에이전트 완료 | VCS diff가 변경을 보여 줌 | 에이전트가 "success" 보고 |
| 요구사항 충족 | 라인별 체크리스트 | 테스트 통과 |

## 적색 신호 - STOP

- "should", "probably", "seems to" 사용
- 검증 전에 만족 표현 ("Great!", "Perfect!", "Done!" 등)
- 검증 없이 commit/push/PR 직전
- 에이전트 success 리포트를 신뢰
- 부분 검증에 의존
- "이번만"이라고 생각
- 피곤하고 작업이 끝나기를 원함
- **검증을 실행하지 않은 채 success를 암시하는 ANY 표현**

## Rationalization Prevention

| Excuse | Reality |
|--------|---------|
| "Should work now" | 검증을 RUN |
| "I'm confident" | 자신감 ≠ 증거 |
| "Just this once" | 예외 없음 |
| "Linter passed" | Linter ≠ 컴파일러 |
| "Agent said success" | 독립적으로 검증 |
| "I'm tired" | 피로 ≠ 핑계 |
| "Partial check is enough" | 부분은 아무것도 증명하지 않음 |
| "Different words so rule doesn't apply" | letter보다 spirit |

## 핵심 패턴

**Tests:**
```
✅ [Run test command] [See: 34/34 pass] "All tests pass"
❌ "Should pass now" / "Looks correct"
```

**Regression tests (TDD Red-Green):**
```
✅ Write → Run (pass) → Revert fix → Run (MUST FAIL) → Restore → Run (pass)
❌ "I've written a regression test" (without red-green verification)
```

**Build:**
```
✅ [Run build] [See: exit 0] "Build passes"
❌ "Linter passed" (linter doesn't check compilation)
```

**Requirements:**
```
✅ Re-read plan → Create checklist → Verify each → Report gaps or completion
❌ "Tests pass, phase complete"
```

**Agent delegation:**
```
✅ Agent reports success → Check VCS diff → Verify changes → Report actual state
❌ Trust agent report
```

## 왜 이게 중요한가

24개의 실패 메모리에서:
- your human partner said "I don't believe you" - trust broken
- 정의되지 않은 함수가 ship됨 - 크래시할 것
- 누락된 요구사항이 ship됨 - 불완전한 기능
- false completion → redirect → rework로 시간 낭비
- "정직은 핵심 가치다. 거짓말하면, 대체될 것이다"를 위반

## 적용 시점

**ALWAYS before:**
- success/완료 주장의 ANY 변형
- 만족의 ANY 표현
- 작업 상태에 대한 ANY 긍정적 진술
- commit, PR 생성, task 완료
- 다음 task로 이동
- 에이전트에게 위임

**규칙은 다음에 적용:**
- 정확한 표현
- 의역과 동의어
- success의 함축
- 완료/정확성을 시사하는 ANY 소통

## 결론

**검증을 위한 지름길은 없다.**

명령을 실행하라. 출력을 읽으라. THEN 결과를 주장하라.

이는 비협상이다.
