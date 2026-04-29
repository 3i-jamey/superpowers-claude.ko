---
name: test-driven-development
description: 어떤 기능이나 버그 fix를 구현할 때, 구현 코드를 작성하기 전에 사용
---

# Test-Driven Development (TDD)

## 개요

테스트를 먼저 작성. 실패하는 것 봄. 통과하기 위한 최소 코드 작성.

**핵심 원칙:** 테스트가 실패하는 것을 보지 않았다면, 올바른 것을 테스트하는지 모릅니다.

**규칙의 letter를 위반하는 것은 규칙의 spirit을 위반하는 것입니다.**

## 사용 시점

**Always:**
- 신규 기능
- 버그 fix
- Refactor
- 동작 변경

**Exceptions (your human partner에게 묻기):**
- 일회성 prototype
- 생성된 코드
- 설정 파일

"이번만 TDD skip"이라고 생각? 멈춰. 그건 합리화.

## 철의 법칙

```
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

테스트 전에 코드 작성? 삭제. 다시 시작.

**예외 없음:**
- "참조"로 보관하지 마세요
- 테스트 작성 동안 "적응"하지 마세요
- 보지 마세요
- 삭제는 삭제를 의미

테스트에서 새로 구현. 끝.

## Red-Green-Refactor

```dot
digraph tdd_cycle {
    rankdir=LR;
    red [label="RED\nWrite failing test", shape=box, style=filled, fillcolor="#ffcccc"];
    verify_red [label="Verify fails\ncorrectly", shape=diamond];
    green [label="GREEN\nMinimal code", shape=box, style=filled, fillcolor="#ccffcc"];
    verify_green [label="Verify passes\nAll green", shape=diamond];
    refactor [label="REFACTOR\nClean up", shape=box, style=filled, fillcolor="#ccccff"];
    next [label="Next", shape=ellipse];

    red -> verify_red;
    verify_red -> green [label="yes"];
    verify_red -> red [label="wrong\nfailure"];
    green -> verify_green;
    verify_green -> refactor [label="yes"];
    verify_green -> green [label="no"];
    refactor -> verify_green [label="stay\ngreen"];
    verify_green -> next;
    next -> red;
}
```

### RED - 실패 테스트 작성

무엇이 일어나야 하는지 보여주는 한 minimal 테스트 작성.

<Good>
```typescript
test('retries failed operations 3 times', async () => {
  let attempts = 0;
  const operation = () => {
    attempts++;
    if (attempts < 3) throw new Error('fail');
    return 'success';
  };

  const result = await retryOperation(operation);

  expect(result).toBe('success');
  expect(attempts).toBe(3);
});
```
명확한 이름, 실제 동작 테스트, 한 가지
</Good>

<Bad>
```typescript
test('retry works', async () => {
  const mock = jest.fn()
    .mockRejectedValueOnce(new Error())
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce('success');
  await retryOperation(mock);
  expect(mock).toHaveBeenCalledTimes(3);
});
```
모호한 이름, 코드가 아닌 mock 테스트
</Bad>

**요구사항:**
- 한 동작
- 명확한 이름
- 실제 코드 (피할 수 없을 때만 mock)

### Verify RED - 실패하는 것 보기

**필수. 절대 skip 안 됨.**

```bash
npm test path/to/test.test.ts
```

확인:
- 테스트 실패 (에러 아님)
- 실패 메시지가 예상됨
- 기능이 누락되었기 때문에 실패 (오타가 아님)

**테스트 통과?** 기존 동작을 테스트하고 있음. 테스트 fix.

**테스트 에러?** 에러 fix, 정확히 실패할 때까지 다시 실행.

### GREEN - 최소 코드

테스트를 통과시키는 가장 단순한 코드 작성.

<Good>
```typescript
async function retryOperation<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; i < 3; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i === 2) throw e;
    }
  }
  throw new Error('unreachable');
}
```
통과시킬 만큼만
</Good>

<Bad>
```typescript
async function retryOperation<T>(
  fn: () => Promise<T>,
  options?: {
    maxRetries?: number;
    backoff?: 'linear' | 'exponential';
    onRetry?: (attempt: number) => void;
  }
): Promise<T> {
  // YAGNI
}
```
과한 엔지니어링
</Bad>

기능 추가, 다른 코드 refactor, 또는 테스트 너머 "개선" 안 함.

### Verify GREEN - 통과하는 것 보기

**필수.**

```bash
npm test path/to/test.test.ts
```

확인:
- 테스트 통과
- 다른 테스트 여전히 통과
- 출력 깨끗 (에러, 경고 없음)

**테스트 실패?** 테스트가 아니라 코드 fix.

**다른 테스트 실패?** 지금 fix.

### REFACTOR - 정리

green 후에만:
- 중복 제거
- 이름 향상
- 헬퍼 추출

테스트 green 유지. 동작 추가 안 함.

### 반복

다음 기능을 위한 다음 실패 테스트.

## 좋은 테스트

| Quality | Good | Bad |
|---------|------|-----|
| **Minimal** | 한 가지. 이름에 "and"? 분리. | `test('validates email and domain and whitespace')` |
| **Clear** | 이름이 동작 설명 | `test('test1')` |
| **Shows intent** | 원하는 API 시연 | 코드가 무엇을 해야 하는지 모호 |

## 왜 순서가 중요한가

**"이게 동작하는지 검증하기 위해 후에 테스트 작성"**

코드 후에 작성된 테스트는 즉시 통과. 즉시 통과는 아무것도 증명 안 함:
- 잘못된 것을 테스트할 수 있음
- 동작이 아니라 구현을 테스트할 수 있음
- 잊은 edge case를 놓칠 수 있음
- 버그를 잡는 것을 본 적 없음

Test-first가 테스트가 실패하는 것을 보게 강제, 실제로 무언가를 테스트함을 증명.

**"이미 모든 edge case를 수동으로 테스트했음"**

수동 테스트는 ad-hoc. 모든 것을 테스트했다고 생각하지만:
- 무엇을 테스트했는지 기록 없음
- 코드 변경 시 다시 실행 불가
- 압박 하에 케이스를 잊기 쉬움
- "내가 시도했을 때 동작" ≠ 종합

자동화된 테스트는 systematic. 매번 같은 방식으로 실행.

**"X 시간 작업 삭제는 낭비"**

매몰 비용 오류. 시간은 이미 갔음. 지금 본인의 선택:
- 삭제하고 TDD로 재작성 (X 시간 더, 높은 자신감)
- 유지하고 후에 테스트 추가 (30분, 낮은 자신감, 버그 가능성)

"낭비"는 신뢰할 수 없는 코드를 유지하는 것. 실제 테스트 없는 동작 코드는 기술 부채.

**"TDD는 교조적, 실용적이라는 건 적응한다는 의미"**

TDD가 실용적:
- commit 전에 버그 발견 (후에 디버깅보다 빠름)
- regression 방지 (테스트가 즉시 break 잡음)
- 동작 문서화 (테스트가 코드 사용법 보여줌)
- refactor 가능 (자유롭게 변경, 테스트가 break 잡음)

"실용적" 지름길 = 프로덕션에서 디버깅 = 더 느림.

**"After 테스트가 같은 목표 달성 - 의식이 아니라 spirit"**

아니. After 테스트가 답하는 것: "이게 무엇을 하나?" First 테스트가 답하는 것: "이게 무엇을 해야 하나?"

After 테스트는 본인의 구현에 편향됨. 본인이 빌드한 것을 테스트, 요구된 것이 아니라. 기억된 edge case를 검증, 발견된 것이 아니라.

First 테스트가 구현 전에 edge case 발견을 강제. After 테스트는 모든 것을 기억했는지 검증 (못 함).

After 30분 테스트 ≠ TDD. 커버리지 얻고, 테스트가 동작한다는 증명을 잃음.

## 흔한 합리화

| Excuse | Reality |
|--------|---------|
| "테스트하기 너무 단순" | 단순한 코드도 깨짐. 테스트 30초. |
| "후에 테스트할 거" | 즉시 통과는 아무것도 증명 안 함. |
| "After 테스트가 같은 목표 달성" | After = "이게 무엇을 하나?" First = "이게 무엇을 해야 하나?" |
| "이미 수동 테스트" | Ad-hoc ≠ systematic. 기록 없음, 다시 실행 불가. |
| "X 시간 삭제는 낭비" | 매몰 비용 오류. 미검증 코드 유지가 기술 부채. |
| "참조로 유지, 테스트 먼저 작성" | 적응할 거. 그게 after 테스트. 삭제는 삭제. |
| "먼저 탐색해야 함" | 좋음. 탐색 버리고, TDD로 시작. |
| "테스트 어려움 = design 불명확" | 테스트 듣기. 테스트 어려움 = 사용 어려움. |
| "TDD가 느리게 할 거" | TDD가 디버깅보다 빠름. 실용적 = test-first. |
| "수동 테스트 빠름" | 수동은 edge case 증명 안 함. 모든 변경마다 재테스트할 거. |
| "기존 코드에 테스트 없음" | 본인이 향상하고 있음. 기존 코드에 테스트 추가. |

## 적색 신호 - STOP하고 다시 시작

- 테스트 전에 코드
- 구현 후 테스트
- 테스트가 즉시 통과
- 왜 테스트가 실패했는지 설명 못 함
- 테스트가 "later" 추가됨
- "이번만"이라 합리화
- "이미 수동 테스트했음"
- "After 테스트가 같은 목적 달성"
- "의식이 아니라 spirit"
- "참조로 유지" 또는 "기존 코드 적응"
- "이미 X 시간 썼음, 삭제는 낭비"
- "TDD는 교조적, 나는 실용적"
- "이건 다른 이유..."

**이 모두가 의미하는 것: 코드 삭제. TDD로 다시 시작.**

## 예시: 버그 fix

**Bug:** 빈 이메일 받아들임

**RED**
```typescript
test('rejects empty email', async () => {
  const result = await submitForm({ email: '' });
  expect(result.error).toBe('Email required');
});
```

**Verify RED**
```bash
$ npm test
FAIL: expected 'Email required', got undefined
```

**GREEN**
```typescript
function submitForm(data: FormData) {
  if (!data.email?.trim()) {
    return { error: 'Email required' };
  }
  // ...
}
```

**Verify GREEN**
```bash
$ npm test
PASS
```

**REFACTOR**
필요하다면 여러 필드를 위한 검증 추출.

## 검증 체크리스트

작업을 완료로 표시하기 전:

- [ ] 모든 신규 함수/메서드에 테스트 있음
- [ ] 구현 전에 각 테스트가 실패하는 것 봄
- [ ] 각 테스트가 예상 이유로 실패 (기능 누락, 오타 아님)
- [ ] 각 테스트를 통과하기 위해 최소 코드 작성
- [ ] 모든 테스트 통과
- [ ] 출력 깨끗 (에러, 경고 없음)
- [ ] 테스트가 실제 코드 사용 (피할 수 없을 때만 mock)
- [ ] Edge case와 에러 커버됨

모든 박스 체크 못 함? TDD를 skip한 것. 다시 시작.

## 막혔을 때

| Problem | Solution |
|---------|----------|
| 테스트 방법 모름 | 원하는 API 작성. 단언 먼저 작성. your human partner에게 묻기. |
| 테스트 너무 복잡 | Design 너무 복잡. 인터페이스 단순화. |
| 모든 것 mock해야 함 | 코드 너무 결합. 의존성 주입 사용. |
| 테스트 셋업 거대 | 헬퍼 추출. 여전히 복잡? Design 단순화. |

## 디버깅 통합

버그 발견? 재현하는 실패 테스트 작성. TDD 사이클 따름. 테스트가 fix 증명하고 regression 방지.

테스트 없이 절대 버그 fix 안 함.

## Testing Anti-Pattern

mock이나 테스트 유틸리티를 추가할 때, 흔한 함정을 피하기 위해 @testing-anti-patterns.md 읽기:
- 실제 동작 대신 mock 동작 테스트
- 프로덕션 클래스에 테스트 전용 메서드 추가
- 의존성 이해 없이 mock

## 최종 규칙

```
프로덕션 코드 → 테스트 존재하고 먼저 실패함
그렇지 않으면 → TDD 아님
```

your human partner의 허락 없이 예외 없음.
