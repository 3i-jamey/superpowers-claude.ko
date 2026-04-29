# Root Cause Tracing

## 개요

버그는 종종 호출 스택 깊은 곳에서 드러납니다 (잘못된 디렉토리의 git init, 잘못된 위치에 생성된 파일, 잘못된 경로로 열린 데이터베이스). 본능은 에러가 나타나는 곳을 fix하는 것이지만, 그것은 증상을 다루는 것입니다.

**핵심 원칙:** 호출 체인을 따라 거꾸로 추적하여 원래 트리거를 찾고, 소스에서 fix하세요.

## 사용 시점

```dot
digraph when_to_use {
    "Bug appears deep in stack?" [shape=diamond];
    "Can trace backwards?" [shape=diamond];
    "Fix at symptom point" [shape=box];
    "Trace to original trigger" [shape=box];
    "BETTER: Also add defense-in-depth" [shape=box];

    "Bug appears deep in stack?" -> "Can trace backwards?" [label="yes"];
    "Can trace backwards?" -> "Trace to original trigger" [label="yes"];
    "Can trace backwards?" -> "Fix at symptom point" [label="no - dead end"];
    "Trace to original trigger" -> "BETTER: Also add defense-in-depth";
}
```

**사용:**
- 에러가 실행 깊은 곳에서 발생 (entry point가 아님)
- stack trace가 긴 호출 체인을 보여줌
- 잘못된 데이터가 어디서 시작됐는지 불명
- 어떤 테스트/코드가 문제를 트리거하는지 찾아야 함

## 추적 프로세스

### 1. 증상 관찰
```
Error: git init failed in /Users/jesse/project/packages/core
```

### 2. 즉각 원인 찾기
**어떤 코드가 직접 이를 야기하는가?**
```typescript
await execFileAsync('git', ['init'], { cwd: projectDir });
```

### 3. 묻기: 무엇이 이를 호출했나?
```typescript
WorktreeManager.createSessionWorktree(projectDir, sessionId)
  → called by Session.initializeWorkspace()
  → called by Session.create()
  → called by test at Project.create()
```

### 4. 위로 계속 추적
**무슨 값이 전달되었나?**
- `projectDir = ''` (빈 문자열!)
- `cwd`로서 빈 문자열은 `process.cwd()`로 해석됨
- 그건 소스 코드 디렉토리!

### 5. 원래 트리거 찾기
**빈 문자열은 어디서 왔나?**
```typescript
const context = setupCoreTest(); // Returns { tempDir: '' }
Project.create('name', context.tempDir); // Accessed before beforeEach!
```

## Stack Trace 추가

수동으로 추적할 수 없을 때, 계측을 추가:

```typescript
// Before the problematic operation
async function gitInit(directory: string) {
  const stack = new Error().stack;
  console.error('DEBUG git init:', {
    directory,
    cwd: process.cwd(),
    nodeEnv: process.env.NODE_ENV,
    stack,
  });

  await execFileAsync('git', ['init'], { cwd: directory });
}
```

**Critical:** 테스트에서 `console.error()` 사용 (logger 아님 - 보이지 않을 수 있음)

**실행하고 캡처:**
```bash
npm test 2>&1 | grep 'DEBUG git init'
```

**stack trace 분석:**
- 테스트 파일 이름 찾기
- 호출을 트리거하는 라인 번호 찾기
- 패턴 식별 (같은 테스트? 같은 파라미터?)

## 어떤 테스트가 오염을 야기하는지 찾기

테스트 동안 무언가가 나타나는데 어느 테스트인지 모를 때:

이 디렉토리의 bisection 스크립트 `find-polluter.sh`를 사용:

```bash
./find-polluter.sh '.git' 'src/**/*.test.ts'
```

테스트를 하나씩 실행, 첫 번째 polluter에서 멈춤. 사용법은 스크립트 참조.

## 실제 예시: 빈 projectDir

**증상:** `.git`이 `packages/core/` (소스 코드)에 생성됨

**추적 체인:**
1. `git init`이 `process.cwd()`에서 실행 ← 빈 cwd 파라미터
2. WorktreeManager가 빈 projectDir로 호출됨
3. Session.create()가 빈 문자열 전달
4. 테스트가 beforeEach 전에 `context.tempDir` 액세스
5. setupCoreTest()가 초기에 `{ tempDir: '' }` 반환

**Root cause:** 빈 값에 액세스하는 top-level 변수 초기화

**Fix:** tempDir을 beforeEach 전에 액세스되면 throw하는 getter로 만듦

**또한 defense-in-depth 추가:**
- Layer 1: Project.create()가 디렉토리 검증
- Layer 2: WorkspaceManager가 비어 있지 않음 검증
- Layer 3: NODE_ENV 가드가 tmpdir 외부의 git init 거부
- Layer 4: git init 전에 stack trace 로깅

## 핵심 원칙

```dot
digraph principle {
    "Found immediate cause" [shape=ellipse];
    "Can trace one level up?" [shape=diamond];
    "Trace backwards" [shape=box];
    "Is this the source?" [shape=diamond];
    "Fix at source" [shape=box];
    "Add validation at each layer" [shape=box];
    "Bug impossible" [shape=doublecircle];
    "NEVER fix just the symptom" [shape=octagon, style=filled, fillcolor=red, fontcolor=white];

    "Found immediate cause" -> "Can trace one level up?";
    "Can trace one level up?" -> "Trace backwards" [label="yes"];
    "Can trace one level up?" -> "NEVER fix just the symptom" [label="no"];
    "Trace backwards" -> "Is this the source?";
    "Is this the source?" -> "Trace backwards" [label="no - keeps going"];
    "Is this the source?" -> "Fix at source" [label="yes"];
    "Fix at source" -> "Add validation at each layer";
    "Add validation at each layer" -> "Bug impossible";
}
```

**에러가 나타나는 곳만 절대 fix하지 마세요.** 원래 트리거를 찾기 위해 거꾸로 추적하세요.

## Stack Trace 팁

**테스트에서:** logger가 아닌 `console.error()` 사용 - logger는 억제될 수 있음
**작업 전에:** 위험한 작업 전에 로그, 실패 후가 아님
**컨텍스트 포함:** 디렉토리, cwd, 환경 변수, 타임스탬프
**stack 캡처:** `new Error().stack`이 완전한 호출 체인 표시

## 실제 영향

디버깅 세션 (2025-10-03):
- 5단계 추적을 통해 root cause 발견
- 소스에서 fix (getter 검증)
- 4 레이어의 방어 추가
- 1847 테스트 통과, 오염 없음
