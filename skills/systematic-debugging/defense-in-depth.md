# Defense-in-Depth Validation

## 개요

잘못된 데이터로 인한 버그를 fix할 때, 한 곳에 검증을 추가하면 충분하다고 느껴집니다. 그러나 그 단일 검사는 다른 코드 경로, 리팩터링, 또는 mock에 의해 우회될 수 있습니다.

**핵심 원칙:** 데이터가 통과하는 EVERY 레이어에서 검증하세요. 버그를 구조적으로 불가능하게 만드세요.

## 왜 여러 레이어인가

단일 검증: "We fixed the bug"
여러 레이어: "We made the bug impossible"

다른 레이어는 다른 케이스를 잡습니다:
- 진입 검증은 대부분의 버그를 잡음
- 비즈니스 로직은 edge case를 잡음
- 환경 가드는 컨텍스트별 위험을 막음
- 디버그 로깅은 다른 레이어가 실패할 때 도움이 됨

## 네 개의 레이어

### Layer 1: 진입점 검증
**Purpose:** API 경계에서 명백히 잘못된 입력을 거부

```typescript
function createProject(name: string, workingDirectory: string) {
  if (!workingDirectory || workingDirectory.trim() === '') {
    throw new Error('workingDirectory cannot be empty');
  }
  if (!existsSync(workingDirectory)) {
    throw new Error(`workingDirectory does not exist: ${workingDirectory}`);
  }
  if (!statSync(workingDirectory).isDirectory()) {
    throw new Error(`workingDirectory is not a directory: ${workingDirectory}`);
  }
  // ... proceed
}
```

### Layer 2: 비즈니스 로직 검증
**Purpose:** 데이터가 이 작업에 합당한지 보장

```typescript
function initializeWorkspace(projectDir: string, sessionId: string) {
  if (!projectDir) {
    throw new Error('projectDir required for workspace initialization');
  }
  // ... proceed
}
```

### Layer 3: 환경 가드
**Purpose:** 특정 컨텍스트에서 위험한 작업을 막음

```typescript
async function gitInit(directory: string) {
  // In tests, refuse git init outside temp directories
  if (process.env.NODE_ENV === 'test') {
    const normalized = normalize(resolve(directory));
    const tmpDir = normalize(resolve(tmpdir()));

    if (!normalized.startsWith(tmpDir)) {
      throw new Error(
        `Refusing git init outside temp dir during tests: ${directory}`
      );
    }
  }
  // ... proceed
}
```

### Layer 4: 디버그 계측
**Purpose:** 포렌식을 위한 컨텍스트 캡처

```typescript
async function gitInit(directory: string) {
  const stack = new Error().stack;
  logger.debug('About to git init', {
    directory,
    cwd: process.cwd(),
    stack,
  });
  // ... proceed
}
```

## 패턴 적용

버그를 발견했을 때:

1. **데이터 흐름 추적** - 잘못된 값은 어디서 시작되는가? 어디서 사용되는가?
2. **모든 체크포인트 매핑** - 데이터가 통과하는 모든 지점 나열
3. **각 레이어에 검증 추가** - 진입, 비즈니스, 환경, 디버그
4. **각 레이어 테스트** - 레이어 1을 우회 시도, 레이어 2가 잡는지 검증

## 세션의 예시

버그: 빈 `projectDir`이 소스 코드에서 `git init`을 발생시킴

**데이터 흐름:**
1. 테스트 셋업 → 빈 문자열
2. `Project.create(name, '')`
3. `WorkspaceManager.createWorkspace('')`
4. `git init`이 `process.cwd()`에서 실행

**추가된 네 레이어:**
- Layer 1: `Project.create()`가 빈 값 아님/존재함/쓰기 가능을 검증
- Layer 2: `WorkspaceManager`가 projectDir이 비어 있지 않음을 검증
- Layer 3: `WorktreeManager`가 테스트에서 tmpdir 외부의 git init을 거부
- Layer 4: git init 전에 stack trace 로깅

**결과:** 1847개 테스트 모두 통과, 버그 재현 불가능

## 핵심 통찰

네 레이어 모두 필요했습니다. 테스트 동안, 각 레이어가 다른 레이어가 놓친 버그를 잡았습니다:
- 다른 코드 경로가 진입 검증을 우회
- mock이 비즈니스 로직 검사를 우회
- 다른 플랫폼의 edge case에 환경 가드가 필요
- 디버그 로깅이 구조적 오용을 식별

**한 검증 지점에 멈추지 마세요.** 모든 레이어에 검사를 추가하세요.
