---
name: writing-skills
description: 새 스킬 생성, 기존 스킬 편집, 또는 배포 전에 스킬이 동작하는지 검증할 때 사용
---

# Writing Skills

## 개요

**스킬 작성은 프로세스 문서에 적용된 Test-Driven Development.**

**개인 스킬은 에이전트별 디렉토리에 살음 (Claude Code용 `~/.claude/skills`, Codex용 `~/.agents/skills/`)**

테스트 케이스 작성 (subagent와 함께 압박 시나리오), 그것이 실패하는 것을 봄 (baseline 동작), 스킬 작성 (문서), 테스트 통과하는 것 봄 (에이전트가 준수), 그리고 refactor (loophole 닫기).

**핵심 원칙:** 스킬 없이 에이전트가 실패하는 것을 보지 않았다면, 스킬이 옳은 것을 가르치는지 모름.

**REQUIRED 배경:** 이 스킬을 사용하기 전에 superpowers-extended-cc:test-driven-development를 MUST 이해. 그 스킬이 기본 RED-GREEN-REFACTOR 사이클을 정의. 이 스킬이 TDD를 문서화에 적응.

**공식 가이드:** Anthropic의 공식 스킬 작성 베스트 프랙티스는 anthropic-best-practices.md 참조. 이 문서가 이 스킬의 TDD 집중 접근을 보완하는 추가 패턴과 가이드라인 제공.

## 스킬이 무엇인가?

**skill**은 검증된 기법, 패턴, 도구의 참조 가이드. 스킬이 미래 Claude 인스턴스가 효과적 접근을 찾고 적용하도록 도움.

**스킬은:** 재사용 가능 기법, 패턴, 도구, 참조 가이드

**스킬이 NOT인 것:** 한 번 문제 푼 방법에 대한 내러티브

## 스킬용 TDD 매핑

| TDD 컨셉 | 스킬 생성 |
|-------------|----------------|
| **테스트 케이스** | subagent와 함께 압박 시나리오 |
| **프로덕션 코드** | 스킬 문서 (SKILL.md) |
| **테스트 실패 (RED)** | 스킬 없이 에이전트가 규칙 위반 (baseline) |
| **테스트 통과 (GREEN)** | 스킬과 함께 에이전트 준수 |
| **Refactor** | 준수 유지하면서 loophole 닫기 |
| **테스트 먼저 작성** | 스킬 작성 BEFORE baseline 시나리오 실행 |
| **실패 보기** | 에이전트가 사용하는 정확한 합리화 문서화 |
| **최소 코드** | 그 구체적 위반을 다루는 스킬 작성 |
| **통과 보기** | 에이전트가 이제 준수함 검증 |
| **Refactor 사이클** | 새 합리화 발견 → 막기 → 재검증 |

전체 스킬 생성 프로세스가 RED-GREEN-REFACTOR 따름.

## 언제 스킬 생성

**생성 조건:**
- 본인에게 직관적으로 명백하지 않은 기법
- 프로젝트에 걸쳐 다시 참조할 것
- 패턴이 광범위하게 적용 (프로젝트 특화 아님)
- 다른 사람이 혜택

**다음에 생성 안 함:**
- 일회성 해법
- 다른 곳에 잘 문서화된 표준 관행
- 프로젝트 특화 컨벤션 (CLAUDE.md에 넣기)
- 기계적 제약 (regex/검증으로 강제 가능하면, 자동화—문서화는 판단 호출에 저장)

## 스킬 타입

### Technique
따를 단계가 있는 구체적 메서드 (condition-based-waiting, root-cause-tracing)

### Pattern
문제에 대해 사고하는 방식 (flatten-with-flags, test-invariants)

### Reference
API docs, 문법 가이드, 도구 문서 (office docs)

## 디렉토리 구조


```
skills/
  skill-name/
    SKILL.md              # 메인 참조 (필수)
    supporting-file.*     # 필요 시에만
```

**Flat namespace** - 모든 스킬이 한 검색 가능 namespace에

**별도 파일 사용:**
1. **무거운 참조** (100+ 라인) - API docs, 종합 문법
2. **재사용 가능 도구** - 스크립트, 유틸리티, 템플릿

**인라인 유지:**
- 원칙과 컨셉
- 코드 패턴 (< 50 라인)
- 다른 모든 것

## SKILL.md 구조

**Frontmatter (YAML):**
- 두 필수 필드: `name`과 `description` (모든 지원 필드는 [agentskills.io/specification](https://agentskills.io/specification) 참조)
- 총 최대 1024자
- `name`: 글자, 숫자, 하이픈만 사용 (괄호, 특수 문자 안 됨)
- `description`: 3인칭, 사용 시점만 설명 (NOT 무엇을 하는지)
  - 트리거 조건에 집중하기 위해 "Use when..."으로 시작
  - 구체적 증상, 상황, 컨텍스트 포함
  - **스킬의 프로세스나 워크플로 절대 요약 안 함** (CSO 섹션에서 왜인지 봄)
  - 가능하면 500자 이하 유지

```markdown
---
name: Skill-Name-With-Hyphens
description: Use when [specific triggering conditions and symptoms]
---

# Skill Name

## Overview
이게 무엇? 1-2 문장의 핵심 원칙.

## When to Use
[결정이 비명백하면 작은 인라인 flowchart]

증상과 사용 케이스가 있는 글머리 기호 목록
사용 NOT 조건

## Core Pattern (technique/pattern용)
Before/after 코드 비교

## Quick Reference
스캔용 표나 글머리 기호 (흔한 작업)

## Implementation
단순 패턴용 인라인 코드
무거운 참조나 재사용 가능 도구는 파일 링크

## Common Mistakes
무엇이 잘못되는지 + fix

## Real-World Impact (선택)
구체적 결과
```


## Claude 검색 최적화 (CSO)

**디스커버리에 critical:** 미래 Claude가 본인의 스킬을 FIND해야

### 1. 풍부한 description 필드

**Purpose:** Claude가 주어진 task에 어떤 스킬을 로드할지 결정하기 위해 description 읽음. 답하게 만들기: "지금 이 스킬을 읽어야 하나?"

**Format:** 트리거 조건에 집중하기 위해 "Use when..."으로 시작

**CRITICAL: Description = 사용 시점, NOT 스킬이 하는 것**

description은 트리거 조건만 설명해야. description에 스킬의 프로세스나 워크플로 요약 NOT.

**왜 중요:** 테스팅이 description이 스킬 워크플로 요약 시, Claude가 전체 스킬 콘텐츠를 읽지 않고 description을 따를 수 있음을 드러냄. "task 사이의 코드 리뷰" description이 스킬의 flowchart가 명확히 두 리뷰 (spec compliance 그 후 코드 품질) 보여 줘도 Claude가 ONE 리뷰 하게 했음.

description이 "Use when executing implementation plans with independent tasks" (워크플로 요약 없음)으로 변경되었을 때, Claude가 정확히 flowchart 읽고 두 단계 리뷰 프로세스 따름.

**함정:** 워크플로 요약 description이 Claude가 취할 단축 만듦. 스킬 본문이 Claude가 skip하는 문서가 됨.

```yaml
# ❌ BAD: 워크플로 요약 - Claude가 스킬 읽기 대신 이를 따를 수 있음
description: Use when executing plans - dispatches subagent per task with code review between tasks

# ❌ BAD: 너무 많은 프로세스 디테일
description: Use for TDD - write test first, watch it fail, write minimal code, refactor

# ✅ GOOD: 트리거 조건만, 워크플로 요약 없음
description: Use when executing implementation plans with independent tasks in the current session

# ✅ GOOD: 트리거 조건만
description: Use when implementing any feature or bugfix, before writing implementation code
```

**콘텐츠:**
- 이 스킬이 적용됨을 신호하는 구체적 트리거, 증상, 상황 사용
- *문제* (race condition, 일관성 없는 동작) 설명, *언어 특화 증상* (setTimeout, sleep) 아님
- 스킬 자체가 기술 특화가 아닌 한 트리거를 기술 무관 유지
- 스킬이 기술 특화면, 그것을 트리거에서 명시적으로
- 3인칭으로 작성 (시스템 prompt에 주입)
- **스킬의 프로세스나 워크플로 절대 요약 안 함**

```yaml
# ❌ BAD: 너무 추상, 모호, 사용 시점 안 포함
description: For async testing

# ❌ BAD: 1인칭
description: I can help you with async tests when they're flaky

# ❌ BAD: 기술 언급하지만 스킬은 그것에 특화 아님
description: Use when tests use setTimeout/sleep and are flaky

# ✅ GOOD: "Use when"으로 시작, 문제 설명, 워크플로 없음
description: Use when tests have race conditions, timing dependencies, or pass/fail inconsistently

# ✅ GOOD: 명시적 트리거가 있는 기술 특화 스킬
description: Use when using React Router and handling authentication redirects
```

### 2. 키워드 커버리지

Claude가 검색할 단어 사용:
- 에러 메시지: "Hook timed out", "ENOTEMPTY", "race condition"
- 증상: "flaky", "hanging", "zombie", "pollution"
- 동의어: "timeout/hang/freeze", "cleanup/teardown/afterEach"
- 도구: 실제 명령, 라이브러리 이름, 파일 타입

### 3. 설명적 명명

**active voice, verb-first 사용:**
- ✅ `creating-skills`, `skill-creation`이 아니라
- ✅ `condition-based-waiting`, `async-test-helpers`가 아니라

### 4. 토큰 효율 (Critical)

**Problem:** getting-started와 자주 참조되는 스킬이 EVERY 대화에 로드됨. 모든 토큰이 카운트.

**Target 단어 수:**
- getting-started 워크플로: 각 <150 단어
- 자주 로드되는 스킬: 총 <200 단어
- 다른 스킬: <500 단어 (여전히 간결하게)

**기법:**

**디테일을 도구 help로 이동:**
```bash
# ❌ BAD: SKILL.md에 모든 플래그 문서화
search-conversations supports --text, --both, --after DATE, --before DATE, --limit N

# ✅ GOOD: --help 참조
search-conversations supports multiple modes and filters. Run --help for details.
```

**크로스 참조 사용:**
```markdown
# ❌ BAD: 워크플로 디테일 반복
검색 시, 템플릿과 함께 subagent dispatch...
[20 라인의 반복 지시]

# ✅ GOOD: 다른 스킬 참조
항상 subagent 사용 (50-100x 컨텍스트 절약). REQUIRED: 워크플로용 [other-skill-name] 사용.
```

**예제 압축:**
```markdown
# ❌ BAD: 장황한 예제 (42 단어)
your human partner: "How did we handle authentication errors in React Router before?"
You: I'll search past conversations for React Router authentication patterns.
[Dispatch subagent with search query: "React Router authentication error handling 401"]

# ✅ GOOD: 최소 예제 (20 단어)
Partner: "How did we handle auth errors in React Router?"
You: Searching...
[Dispatch subagent → synthesis]
```

**중복 제거:**
- 크로스 참조된 스킬에 있는 것 반복 안 함
- 명령에서 명백한 것 설명 안 함
- 같은 패턴의 여러 예제 포함 안 함

**검증:**
```bash
wc -w skills/path/SKILL.md
# getting-started 워크플로: 각 <150 목표
# 다른 자주 로드: 총 <200 목표
```

**무엇을 하는지나 핵심 통찰로 명명:**
- ✅ `condition-based-waiting` > `async-test-helpers`
- ✅ `using-skills`, `skill-usage`가 아니라
- ✅ `flatten-with-flags` > `data-structure-refactoring`
- ✅ `root-cause-tracing` > `debugging-techniques`

**Gerund (-ing)가 프로세스에 잘 동작:**
- `creating-skills`, `testing-skills`, `debugging-with-logs`
- 능동, 본인이 취하는 action 설명

### 4. 다른 스킬 크로스 참조

**다른 스킬을 참조하는 문서 작성 시:**

명시적 요구사항 마커와 함께 스킬 이름만 사용:
- ✅ Good: `**REQUIRED SUB-SKILL:** Use superpowers-extended-cc:test-driven-development`
- ✅ Good: `**REQUIRED BACKGROUND:** You MUST understand superpowers-extended-cc:systematic-debugging`
- ❌ Bad: `See skills/testing/test-driven-development` (필수인지 불명)
- ❌ Bad: `@skills/testing/test-driven-development/SKILL.md` (force-load, 컨텍스트 burn)

**왜 @ 링크 안 되나:** `@` 문법이 파일을 즉시 force-load, 필요 전에 200k+ 컨텍스트 소비.

## Flowchart 사용

```dot
digraph when_flowchart {
    "Need to show information?" [shape=diamond];
    "Decision where I might go wrong?" [shape=diamond];
    "Use markdown" [shape=box];
    "Small inline flowchart" [shape=box];

    "Need to show information?" -> "Decision where I might go wrong?" [label="yes"];
    "Decision where I might go wrong?" -> "Small inline flowchart" [label="yes"];
    "Decision where I might go wrong?" -> "Use markdown" [label="no"];
}
```

**Flowchart 사용 ONLY:**
- 비명백 결정 지점
- 너무 일찍 멈출 수 있는 프로세스 루프
- "A vs B 사용 시점" 결정

**Flowchart에 절대 사용 안 함:**
- 참조 자료 → 표, 목록
- 코드 예제 → markdown 블록
- 선형 지시 → 번호 목록
- 시맨틱 의미 없는 라벨 (step1, helper2)

graphviz 스타일 규칙은 @graphviz-conventions.dot 참조.

**human partner 시각화:** 스킬의 flowchart를 SVG로 렌더링하기 위해 이 디렉토리의 `render-graphs.js` 사용:
```bash
./render-graphs.js ../some-skill           # 각 다이어그램 별도
./render-graphs.js ../some-skill --combine # 하나의 SVG에 모든 다이어그램
```

## 코드 예제

**하나의 훌륭한 예제가 많은 평범한 것 이김**

가장 관련 있는 언어 선택:
- 테스팅 기법 → TypeScript/JavaScript
- 시스템 디버깅 → Shell/Python
- 데이터 처리 → Python

**좋은 예제:**
- 완전하고 실행 가능
- WHY를 설명하는 잘 주석 처리
- 실제 시나리오에서
- 패턴 명확히 표시
- 적응 준비됨 (generic 템플릿 아님)

**Don't:**
- 5+ 언어로 구현
- 빈칸 채우기 템플릿 생성
- 인위적 예제 작성

본인은 포팅 잘함 - 하나의 훌륭한 예제로 충분.

## 파일 구성

### 자체 포함 스킬
```
defense-in-depth/
  SKILL.md    # 모두 인라인
```
조건: 모든 콘텐츠 fit, 무거운 참조 불필요

### 재사용 가능 도구가 있는 스킬
```
condition-based-waiting/
  SKILL.md    # 개요 + 패턴
  example.ts  # 적응할 동작 헬퍼
```
조건: 도구가 단지 내러티브 아니라 재사용 가능 코드

### 무거운 참조가 있는 스킬
```
pptx/
  SKILL.md       # 개요 + 워크플로
  pptxgenjs.md   # 600 라인 API 참조
  ooxml.md       # 500 라인 XML 구조
  scripts/       # 실행 가능 도구
```
조건: 참조 자료가 인라인에 너무 큼

## 철의 법칙 (TDD와 동일)

```
NO SKILL WITHOUT A FAILING TEST FIRST
```

이는 NEW 스킬 AND 기존 스킬에 EDIT에 적용.

테스트 전에 스킬 작성? 삭제. 다시 시작.
테스트 없이 스킬 편집? 같은 위반.

**예외 없음:**
- "단순 추가"에 안 됨
- "그저 섹션 추가"에 안 됨
- "문서 업데이트"에 안 됨
- 테스트 안 한 변경을 "참조"로 유지 안 함
- 테스트 실행하면서 "적응" 안 함
- 삭제는 삭제

**REQUIRED 배경:** superpowers-extended-cc:test-driven-development 스킬이 왜 중요한지 설명. 같은 원칙이 문서화에 적용.

## 모든 스킬 타입 테스팅

다른 스킬 타입이 다른 테스트 접근 필요:

### 규율 강제 스킬 (규칙/요구사항)

**Examples:** TDD, verification-before-completion, designing-before-coding

**테스트:**
- 학술적 질문: 그들이 규칙을 이해하나?
- 압박 시나리오: 스트레스 하에 준수하나?
- 결합된 여러 압박: 시간 + 매몰 비용 + 탈진
- 합리화 식별하고 명시적 counter 추가

**성공 기준:** 에이전트가 최대 압박 하에 규칙 따름

### 기법 스킬 (how-to 가이드)

**Examples:** condition-based-waiting, root-cause-tracing, defensive-programming

**테스트:**
- 적용 시나리오: 기법을 정확히 적용 가능?
- 변형 시나리오: edge case 처리?
- 누락 정보 테스트: 지시에 갭 있나?

**성공 기준:** 에이전트가 새 시나리오에 기법을 성공적으로 적용

### 패턴 스킬 (정신 모델)

**Examples:** reducing-complexity, information-hiding 컨셉

**테스트:**
- 인식 시나리오: 패턴이 적용될 때 인식?
- 적용 시나리오: 정신 모델 사용 가능?
- counter-example: 적용 NOT 시기 알기?

**성공 기준:** 에이전트가 패턴을 적용할 시점/방법 정확히 식별

### 참조 스킬 (문서/API)

**Examples:** API 문서, 명령 참조, 라이브러리 가이드

**테스트:**
- 검색 시나리오: 옳은 정보 찾기?
- 적용 시나리오: 찾은 것 정확히 사용 가능?
- 갭 테스팅: 흔한 사용 케이스 커버됨?

**성공 기준:** 에이전트가 참조 정보 찾고 정확히 적용

## 테스팅 skip을 위한 흔한 합리화

| Excuse | Reality |
|--------|---------|
| "스킬이 명백히 명확" | 본인에게 명확 ≠ 다른 에이전트에게 명확. 테스트. |
| "그저 참조" | 참조도 갭, 불명확 섹션 가질 수 있음. 검색 테스트. |
| "테스팅이 과함" | 테스트 안 한 스킬은 이슈 있음. 항상. 15분 테스트가 시간 절약. |
| "문제 emerge하면 테스트" | 문제 = 에이전트가 스킬 사용 못 함. 배포 BEFORE 테스트. |
| "테스트가 너무 tedious" | 프로덕션의 나쁜 스킬 디버깅보다 테스팅이 덜 tedious. |
| "좋다고 자신 있음" | 과한 자신감이 이슈 보장. 어쨌든 테스트. |
| "학술적 리뷰가 충분" | 읽기 ≠ 사용. 적용 시나리오 테스트. |
| "테스트할 시간 없음" | 테스트 안 한 스킬 배포가 나중 fix에 더 시간 낭비. |

**모두 의미하는 것: 배포 전에 테스트. 예외 없음.**

## 합리화에 대한 Bulletproofing 스킬

규율 강제 스킬 (TDD 같은)이 합리화에 저항해야. 에이전트가 똑똑하고 압박 하에 loophole 찾음.

**심리 노트:** 설득 기법이 왜 동작하는지 이해가 systematic 적용에 도움. 권위, commitment, 희소성, 사회적 증거, 단합 원칙에 대한 연구 기반은 persuasion-principles.md (Cialdini, 2021; Meincke et al., 2025) 참조.

### 모든 loophole 명시적으로 닫기

규칙만 명시하지 말고 - 구체적 우회를 forbid:

<Bad>
```markdown
Write code before test? Delete it.
```
</Bad>

<Good>
```markdown
Write code before test? Delete it. Start over.

**No exceptions:**
- Don't keep it as "reference"
- Don't "adapt" it while writing tests
- Don't look at it
- Delete means delete
```
</Good>

### "Spirit vs Letter" 논거 다루기

기본 원칙을 일찍 추가:

```markdown
**Violating the letter of the rules is violating the spirit of the rules.**
```

이는 전체 "spirit 따름" 합리화 클래스를 차단.

### 합리화 표 빌드

baseline 테스팅에서 합리화 캡처 (아래 Testing 섹션 참조). 에이전트가 만드는 모든 핑계가 표에 들어감:

```markdown
| Excuse | Reality |
|--------|---------|
| "Too simple to test" | Simple code breaks. Test takes 30 seconds. |
| "I'll test after" | Tests passing immediately prove nothing. |
| "Tests after achieve same goals" | Tests-after = "what does this do?" Tests-first = "what should this do?" |
```

### 적색 신호 목록 생성

에이전트가 합리화 시 자가 점검하기 쉽게:

```markdown
## Red Flags - STOP and Start Over

- Code before test
- "I already manually tested it"
- "Tests after achieve the same purpose"
- "It's about spirit not ritual"
- "This is different because..."

**All of these mean: Delete code. Start over with TDD.**
```

### 위반 증상으로 CSO 업데이트

description에 추가: 규칙을 ABOUT 위반할 시점 증상:

```yaml
description: use when implementing any feature or bugfix, before writing implementation code
```

## 스킬용 RED-GREEN-REFACTOR

TDD 사이클 따름:

### RED: 실패 테스트 작성 (Baseline)

스킬 WITHOUT subagent와 함께 압박 시나리오 실행. 정확한 동작 문서화:
- 어떤 선택을 했는가?
- 어떤 합리화를 사용했는가 (verbatim)?
- 어떤 압박이 위반 트리거?

이는 "테스트 실패 보기" - 스킬 작성 전에 에이전트가 자연스럽게 무엇을 하는지 MUST 봄.

### GREEN: 최소 스킬 작성

그 구체적 합리화를 다루는 스킬 작성. 가설적 케이스용 추가 콘텐츠 추가 안 함.

같은 시나리오를 스킬 WITH 실행. 에이전트가 이제 준수해야.

### REFACTOR: Loophole 닫기

에이전트가 새 합리화 발견? 명시적 counter 추가. bulletproof까지 재테스트.

**테스팅 방법론:** 완전한 테스팅 방법론은 @testing-skills-with-subagents.md 참조:
- 압박 시나리오 작성 방법
- 압박 타입 (시간, 매몰 비용, 권위, 탈진)
- 구멍을 systematic 막기
- 메타-테스팅 기법

## Anti-Pattern

### ❌ 내러티브 예시
"세션 2025-10-03에서, 우리는 빈 projectDir이 야기함을 찾음..."
**왜 나쁜가:** 너무 구체적, 재사용 불가능

### ❌ 다중 언어 희석
example-js.js, example-py.py, example-go.go
**왜 나쁜가:** 평범한 품질, 유지보수 부담

### ❌ Flowchart의 코드
```dot
step1 [label="import fs"];
step2 [label="read file"];
```
**왜 나쁜가:** 복사-붙여넣기 못 함, 읽기 어려움

### ❌ generic 라벨
helper1, helper2, step3, pattern4
**왜 나쁜가:** 라벨이 시맨틱 의미 가져야

## STOP: 다음 스킬로 이동 전에

**ANY 스킬 작성 후, 배포 프로세스를 완료하기 위해 MUST STOP.**

**Do NOT:**
- 각 테스트 없이 batch로 여러 스킬 생성
- 현재 것이 검증되기 전에 다음 스킬로 이동
- "batching이 더 효율적"이기 때문에 테스팅 skip

**아래 배포 체크리스트가 EACH 스킬에 의무.**

테스트 안 한 스킬 배포 = 테스트 안 한 코드 배포. 품질 표준 위반.

## 스킬 생성 체크리스트 (TDD 적응)

**IMPORTANT: 아래 EACH 체크리스트 항목에 task 생성하기 위해 TaskCreate 사용.**

**RED Phase - 실패 테스트 작성:**
- [ ] 압박 시나리오 생성 (규율 스킬에 3+ 결합 압박)
- [ ] 스킬 WITHOUT 시나리오 실행 - baseline 동작 verbatim 문서화
- [ ] 합리화/실패의 패턴 식별

**GREEN Phase - 최소 스킬 작성:**
- [ ] 이름이 글자, 숫자, 하이픈만 사용 (괄호/특수 문자 안 됨)
- [ ] 필수 `name`과 `description` 필드가 있는 YAML frontmatter (최대 1024자; [spec](https://agentskills.io/specification) 참조)
- [ ] description이 "Use when..."으로 시작하고 구체적 트리거/증상 포함
- [ ] description이 3인칭으로 작성됨
- [ ] 검색을 위한 전체 키워드 (에러, 증상, 도구)
- [ ] 핵심 원칙과 함께 명확한 개요
- [ ] RED에서 식별된 구체적 baseline 실패 다룸
- [ ] 인라인 코드 OR 별도 파일 링크
- [ ] 한 훌륭한 예제 (다중 언어 아님)
- [ ] 스킬 WITH 시나리오 실행 - 에이전트가 이제 준수 검증

**REFACTOR Phase - Loophole 닫기:**
- [ ] 테스팅에서 NEW 합리화 식별
- [ ] 명시적 counter 추가 (규율 스킬이라면)
- [ ] 모든 테스트 반복에서 합리화 표 빌드
- [ ] 적색 신호 목록 생성
- [ ] bulletproof까지 재테스트

**품질 점검:**
- [ ] 결정이 비명백하면만 작은 flowchart
- [ ] 빠른 참조 표
- [ ] 흔한 실수 섹션
- [ ] 내러티브 storytelling 없음
- [ ] 도구나 무거운 참조에만 보조 파일

**배포:**
- [ ] git에 스킬 commit하고 본인의 fork에 push (구성된 경우)
- [ ] PR을 통해 다시 기여 고려 (광범위하게 유용한 경우)

## 디스커버리 워크플로

미래 Claude가 본인의 스킬을 어떻게 찾는지:

1. **문제 만남** ("tests are flaky")
3. **SKILL 발견** (description 매치)
4. **개요 스캔** (이게 관련?)
5. **패턴 읽기** (빠른 참조 표)
6. **예제 로드** (구현 시에만)

**이 흐름 최적화** - 검색 가능 용어를 일찍 자주.

## 결론

**스킬 생성이 프로세스 문서를 위한 TDD.**

같은 철의 법칙: 실패 테스트 먼저 없이 스킬 없음.
같은 사이클: RED (baseline) → GREEN (스킬 작성) → REFACTOR (loophole 닫기).
같은 혜택: 더 좋은 품질, 더 적은 놀람, bulletproof 결과.

코드에 TDD 따른다면, 스킬에도 따름. 같은 규율이 문서화에 적용.
