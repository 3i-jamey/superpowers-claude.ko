# Testing Anti-Patterns

**다음 때 이 참조 로드:** 테스트 작성/변경, mock 추가, 또는 프로덕션 코드에 테스트 전용 메서드를 추가하고 싶을 때.

## 개요

테스트는 mock 동작이 아니라 실제 동작을 검증해야 합니다. mock은 격리하기 위한 수단이지 테스트되는 것이 아닙니다.

**핵심 원칙:** mock이 무엇을 하는지가 아니라 코드가 무엇을 하는지 테스트.

**엄격한 TDD를 따르면 이런 anti-pattern을 막습니다.**

## 철의 법칙

```
1. NEVER mock 동작을 테스트
2. NEVER 프로덕션 클래스에 테스트 전용 메서드 추가
3. NEVER 의존성 이해 없이 mock
```

## Anti-Pattern 1: Mock 동작 테스트

**위반:**
```typescript
// ❌ BAD: Testing that the mock exists
test('renders sidebar', () => {
  render(<Page />);
  expect(screen.getByTestId('sidebar-mock')).toBeInTheDocument();
});
```

**왜 잘못됐나:**
- mock이 동작함을 검증, 컴포넌트가 동작함이 아니라
- mock이 있을 때 통과, 없을 때 실패
- 실제 동작에 대해 아무것도 알려주지 않음

**your human partner의 정정:** "Are we testing the behavior of a mock?"

**Fix:**
```typescript
// ✅ GOOD: Test real component or don't mock it
test('renders sidebar', () => {
  render(<Page />);  // Don't mock sidebar
  expect(screen.getByRole('navigation')).toBeInTheDocument();
});

// OR if sidebar must be mocked for isolation:
// Don't assert on the mock - test Page's behavior with sidebar present
```

### 게이트 함수

```
BEFORE asserting on any mock element:
  Ask: "Am I testing real component behavior or just mock existence?"

  IF testing mock existence:
    STOP - Delete the assertion or unmock the component

  Test real behavior instead
```

## Anti-Pattern 2: 프로덕션의 테스트 전용 메서드

**위반:**
```typescript
// ❌ BAD: destroy() only used in tests
class Session {
  async destroy() {  // Looks like production API!
    await this._workspaceManager?.destroyWorkspace(this.id);
    // ... cleanup
  }
}

// In tests
afterEach(() => session.destroy());
```

**왜 잘못됐나:**
- 프로덕션 클래스가 테스트 전용 코드로 오염됨
- 프로덕션에서 우연히 호출되면 위험
- YAGNI와 관심사 분리 위반
- 객체 라이프사이클을 엔티티 라이프사이클과 혼동

**Fix:**
```typescript
// ✅ GOOD: Test utilities handle test cleanup
// Session has no destroy() - it's stateless in production

// In test-utils/
export async function cleanupSession(session: Session) {
  const workspace = session.getWorkspaceInfo();
  if (workspace) {
    await workspaceManager.destroyWorkspace(workspace.id);
  }
}

// In tests
afterEach(() => cleanupSession(session));
```

### 게이트 함수

```
BEFORE adding any method to production class:
  Ask: "Is this only used by tests?"

  IF yes:
    STOP - Don't add it
    Put it in test utilities instead

  Ask: "Does this class own this resource's lifecycle?"

  IF no:
    STOP - Wrong class for this method
```

## Anti-Pattern 3: 이해 없이 Mock

**위반:**
```typescript
// ❌ BAD: Mock breaks test logic
test('detects duplicate server', () => {
  // Mock prevents config write that test depends on!
  vi.mock('ToolCatalog', () => ({
    discoverAndCacheTools: vi.fn().mockResolvedValue(undefined)
  }));

  await addServer(config);
  await addServer(config);  // Should throw - but won't!
});
```

**왜 잘못됐나:**
- Mock된 메서드가 테스트가 의존하는 side effect (config 쓰기)를 가졌음
- "안전을 위해" over-mock하면 실제 동작이 깨짐
- 테스트가 잘못된 이유로 통과하거나 신비롭게 실패

**Fix:**
```typescript
// ✅ GOOD: Mock at correct level
test('detects duplicate server', () => {
  // Mock the slow part, preserve behavior test needs
  vi.mock('MCPServerManager'); // Just mock slow server startup

  await addServer(config);  // Config written
  await addServer(config);  // Duplicate detected ✓
});
```

### 게이트 함수

```
BEFORE mocking any method:
  STOP - Don't mock yet

  1. Ask: "What side effects does the real method have?"
  2. Ask: "Does this test depend on any of those side effects?"
  3. Ask: "Do I fully understand what this test needs?"

  IF depends on side effects:
    Mock at lower level (the actual slow/external operation)
    OR use test doubles that preserve necessary behavior
    NOT the high-level method the test depends on

  IF unsure what test depends on:
    Run test with real implementation FIRST
    Observe what actually needs to happen
    THEN add minimal mocking at the right level

  Red flags:
    - "I'll mock this to be safe"
    - "This might be slow, better mock it"
    - Mocking without understanding the dependency chain
```

## Anti-Pattern 4: 불완전한 Mock

**위반:**
```typescript
// ❌ BAD: Partial mock - only fields you think you need
const mockResponse = {
  status: 'success',
  data: { userId: '123', name: 'Alice' }
  // Missing: metadata that downstream code uses
};

// Later: breaks when code accesses response.metadata.requestId
```

**왜 잘못됐나:**
- **부분 mock은 구조적 가정을 숨김** - 본인이 아는 필드만 mock
- **다운스트림 코드가 포함하지 않은 필드에 의존할 수 있음** - 침묵 실패
- **테스트는 통과하지만 통합은 실패** - mock 불완전, 실제 API 완전
- **거짓 자신감** - 테스트가 실제 동작에 대해 아무것도 증명 안 함

**철의 규칙:** 즉각 테스트가 사용하는 필드만이 아니라 현실에 존재하는 그대로 COMPLETE 데이터 구조를 mock.

**Fix:**
```typescript
// ✅ GOOD: Mirror real API completeness
const mockResponse = {
  status: 'success',
  data: { userId: '123', name: 'Alice' },
  metadata: { requestId: 'req-789', timestamp: 1234567890 }
  // All fields real API returns
};
```

### 게이트 함수

```
BEFORE creating mock responses:
  Check: "What fields does the real API response contain?"

  Actions:
    1. Examine actual API response from docs/examples
    2. Include ALL fields system might consume downstream
    3. Verify mock matches real response schema completely

  Critical:
    If you're creating a mock, you must understand the ENTIRE structure
    Partial mocks fail silently when code depends on omitted fields

  If uncertain: Include all documented fields
```

## Anti-Pattern 5: 사후 통합 테스트

**위반:**
```
✅ 구현 완료
❌ 테스트 작성 안 됨
"테스트 준비됨"
```

**왜 잘못됐나:**
- 테스팅은 구현의 일부, 옵션 follow-up 아님
- TDD가 이를 잡았을 것
- 테스트 없이 완료라고 주장 불가

**Fix:**
```
TDD 사이클:
1. 실패 테스트 작성
2. 통과하도록 구현
3. Refactor
4. THEN 완료 주장
```

## Mock이 너무 복잡해질 때

**경고 신호:**
- mock 셋업이 테스트 로직보다 김
- 테스트를 통과시키기 위해 모든 것을 mock
- 실제 컴포넌트가 가진 메서드가 mock에 누락
- mock이 변하면 테스트가 깨짐

**your human partner의 질문:** "Do we need to be using a mock here?"

**고려:** 실제 컴포넌트가 있는 통합 테스트가 복잡한 mock보다 종종 더 단순

## TDD가 이런 Anti-Pattern을 막음

**왜 TDD가 도움이 되는가:**
1. **테스트 먼저 작성** → 실제로 무엇을 테스트하고 있는지 생각하게 강제
2. **실패하는 것 봄** → 테스트가 mock이 아니라 실제 동작을 테스트함을 확인
3. **최소 구현** → 테스트 전용 메서드가 끼어들지 않음
4. **실제 의존성** → mock 전에 테스트가 실제 무엇이 필요한지 봄

**mock 동작을 테스트하고 있다면, TDD를 위반한 것** - 실제 코드에 대해 테스트가 실패하는 것을 보지 않고 mock을 추가.

## 빠른 참조

| Anti-Pattern | Fix |
|--------------|-----|
| Mock 요소에 단언 | 실제 컴포넌트 테스트 또는 unmock |
| 프로덕션의 테스트 전용 메서드 | 테스트 유틸리티로 이동 |
| 이해 없이 mock | 의존성 먼저 이해, 최소 mock |
| 불완전한 mock | 실제 API 완전히 미러링 |
| 사후 테스트 | TDD - 테스트 먼저 |
| 과한 복잡 mock | 통합 테스트 고려 |

## 적색 신호

- `*-mock` 테스트 ID에 대한 단언 점검
- 테스트 파일에서만 호출되는 메서드
- Mock 셋업이 테스트의 50% 이상
- mock을 제거하면 테스트 실패
- 왜 mock이 필요한지 설명 못 함
- "안전을 위해" mock

## 결론

**Mock은 격리를 위한 도구지 테스트할 것이 아니다.**

TDD가 mock 동작을 테스트하고 있음을 드러낸다면, 잘못된 것.

Fix: 실제 동작 테스트 또는 왜 mock하는지 의문 던지기.
