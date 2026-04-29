# Condition-Based Waiting

## 개요

flaky 테스트는 임의의 지연으로 타이밍을 추측하는 경우가 많습니다. 이는 빠른 머신에서는 통과하지만 부하 상태나 CI에서는 실패하는 race condition을 만듭니다.

**핵심 원칙:** 얼마나 걸릴지에 대한 추측이 아니라, 실제로 신경 쓰는 조건을 기다리세요.

## 사용 시점

```dot
digraph when_to_use {
    "Test uses setTimeout/sleep?" [shape=diamond];
    "Testing timing behavior?" [shape=diamond];
    "Document WHY timeout needed" [shape=box];
    "Use condition-based waiting" [shape=box];

    "Test uses setTimeout/sleep?" -> "Testing timing behavior?" [label="yes"];
    "Testing timing behavior?" -> "Document WHY timeout needed" [label="yes"];
    "Testing timing behavior?" -> "Use condition-based waiting" [label="no"];
}
```

**사용:**
- 테스트에 임의의 지연이 있을 때 (`setTimeout`, `sleep`, `time.sleep()`)
- 테스트가 flaky할 때 (가끔 통과, 부하에서 실패)
- 병렬 실행 시 테스트가 timeout
- async 작업 완료 대기

**사용 금지:**
- 실제 타이밍 동작(debounce, throttle interval)을 테스트할 때
- 임의의 timeout을 사용한다면 항상 WHY를 문서화

## 핵심 패턴

```typescript
// ❌ BEFORE: Guessing at timing
await new Promise(r => setTimeout(r, 50));
const result = getResult();
expect(result).toBeDefined();

// ✅ AFTER: Waiting for condition
await waitFor(() => getResult() !== undefined);
const result = getResult();
expect(result).toBeDefined();
```

## 빠른 패턴

| 시나리오 | 패턴 |
|----------|---------|
| 이벤트 대기 | `waitFor(() => events.find(e => e.type === 'DONE'))` |
| 상태 대기 | `waitFor(() => machine.state === 'ready')` |
| 카운트 대기 | `waitFor(() => items.length >= 5)` |
| 파일 대기 | `waitFor(() => fs.existsSync(path))` |
| 복잡한 조건 | `waitFor(() => obj.ready && obj.value > 10)` |

## 구현

제너릭 폴링 함수:
```typescript
async function waitFor<T>(
  condition: () => T | undefined | null | false,
  description: string,
  timeoutMs = 5000
): Promise<T> {
  const startTime = Date.now();

  while (true) {
    const result = condition();
    if (result) return result;

    if (Date.now() - startTime > timeoutMs) {
      throw new Error(`Timeout waiting for ${description} after ${timeoutMs}ms`);
    }

    await new Promise(r => setTimeout(r, 10)); // Poll every 10ms
  }
}
```

실제 디버깅 세션의 도메인별 헬퍼(`waitForEvent`, `waitForEventCount`, `waitForEventMatch`)와 함께 한 완전한 구현은 이 디렉토리의 `condition-based-waiting-example.ts`를 참고하세요.

## 흔한 실수

**❌ 폴링이 너무 빠름:** `setTimeout(check, 1)` - CPU 낭비
**✅ Fix:** 10ms마다 폴링

**❌ timeout 없음:** 조건이 충족되지 않으면 영원히 루프
**✅ Fix:** 항상 명확한 에러와 함께 timeout 포함

**❌ 오래된 데이터:** 루프 전에 상태를 캐시
**✅ Fix:** 새 데이터를 위해 루프 안에서 getter 호출

## 임의의 timeout이 올바른 경우

```typescript
// Tool ticks every 100ms - need 2 ticks to verify partial output
await waitForEvent(manager, 'TOOL_STARTED'); // First: wait for condition
await new Promise(r => setTimeout(r, 200));   // Then: wait for timed behavior
// 200ms = 2 ticks at 100ms intervals - documented and justified
```

**요구사항:**
1. 트리거링 조건을 먼저 대기
2. 알려진 타이밍에 기반 (추측 아님)
3. WHY를 설명하는 주석

## 실제 영향

디버깅 세션 (2025-10-03):
- 3개 파일에 걸쳐 15개의 flaky 테스트 fix
- 통과율: 60% → 100%
- 실행 시간: 40% 빠름
- race condition 사라짐
