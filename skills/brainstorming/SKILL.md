---
name: brainstorming
description: "창작 작업(기능 생성, 컴포넌트 빌드, 기능 추가, 동작 수정) 전에 반드시 사용해야 합니다. 구현 전에 사용자 의도, 요구사항, design을 탐색합니다."
---

# Brainstorming Ideas Into Designs

자연스러운 협력 대화를 통해 아이디어를 완전히 형성된 design과 spec으로 변환하는 데 도움.

현재 프로젝트 컨텍스트를 이해하는 것으로 시작, 그 후 아이디어를 다듬기 위해 한 번에 하나의 질문 하기. 무엇을 빌드하는지 이해하면, design 제시하고 사용자 승인 받기.

<HARD-GATE>
design을 제시하고 사용자가 승인할 때까지 어떤 구현 스킬을 호출, 어떤 코드를 쓰거나, 프로젝트를 scaffold하거나, 어떤 구현 action을 취하지 NOT. 이는 인지된 단순함과 관계없이 EVERY 프로젝트에 적용.
</HARD-GATE>

**이 스킬을 진행하는 동안 `EnterPlanMode`나 `ExitPlanMode`를 호출하지 NOT.** 이 스킬은 일반 모드에서 동작. plan 모드는 Write/Edit 도구를 제한하고 깨끗한 exit 없음. 구조화된 planning에 writing-plans 스킬 사용.

## Anti-Pattern: "이건 design 필요 없을 정도로 단순"

모든 프로젝트가 이 프로세스를 거침. todo 리스트, 단일 함수 유틸리티, config 변경 — 모두. "단순한" 프로젝트가 검토되지 않은 가정이 가장 많은 낭비된 작업을 야기하는 곳. design은 짧을 수 있음 (진정으로 단순한 프로젝트에 몇 문장), 그러나 MUST 제시하고 승인 받기.

## 체크리스트

이 항목들 각각에 대해 task를 만들고 순서대로 완료해야 함:

1. **프로젝트 컨텍스트 탐색** — 파일, docs, 최근 commit 점검
2. **시각적 동반자 제공** (주제가 시각적 질문 포함 시) — 이는 자체 메시지, 명확화 질문과 결합 안 함. 아래 Visual Companion 섹션 참조.
3. **명확화 질문** — 한 번에 하나, 목적/제약/성공 기준 이해
4. **2-3 접근 제안** — tradeoff와 본인의 추천과 함께
5. **design 제시** — 복잡도에 맞춘 섹션, 각 섹션 후 사용자 승인 받기
6. **design doc 작성** — `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`에 저장하고 commit
7. **Spec self-review** — placeholder, 모순, 모호함, scope에 대한 빠른 인라인 점검 (아래 참조)
8. **사용자가 작성된 spec 리뷰** — 진행 전에 사용자에게 spec 파일 리뷰 요청
9. **구현으로 전환** — 구현 plan 생성을 위해 writing-plans 스킬 호출

## 프로세스 흐름

```dot
digraph brainstorming {
    "Explore project context" [shape=box];
    "Visual questions ahead?" [shape=diamond];
    "Offer Visual Companion\n(own message, no other content)" [shape=box];
    "Ask clarifying questions" [shape=box];
    "Propose 2-3 approaches" [shape=box];
    "Present design sections" [shape=box];
    "User approves design?" [shape=diamond];
    "Write design doc" [shape=box];
    "Spec self-review\n(fix inline)" [shape=box];
    "User reviews spec?" [shape=diamond];
    "Invoke writing-plans skill" [shape=doublecircle];

    "Explore project context" -> "Visual questions ahead?";
    "Visual questions ahead?" -> "Offer Visual Companion\n(own message, no other content)" [label="yes"];
    "Visual questions ahead?" -> "Ask clarifying questions" [label="no"];
    "Offer Visual Companion\n(own message, no other content)" -> "Ask clarifying questions";
    "Ask clarifying questions" -> "Propose 2-3 approaches";
    "Propose 2-3 approaches" -> "Present design sections";
    "Present design sections" -> "User approves design?";
    "User approves design?" -> "Present design sections" [label="no, revise"];
    "User approves design?" -> "Write design doc" [label="yes"];
    "Write design doc" -> "Spec self-review\n(fix inline)";
    "Spec self-review\n(fix inline)" -> "User reviews spec?";
    "User reviews spec?" -> "Write design doc" [label="changes requested"];
    "User reviews spec?" -> "Invoke writing-plans skill" [label="approved"];
}
```

**터미널 상태가 writing-plans 호출.** frontend-design, mcp-builder, 또는 다른 구현 스킬을 호출하지 NOT. brainstorming 후 호출하는 ONLY 스킬은 writing-plans.

## 프로세스

**아이디어 이해:**

- 먼저 현재 프로젝트 상태 점검 (파일, docs, 최근 commit)
- 상세 질문 전에, scope 평가: 요청이 여러 독립 서브시스템을 설명하면 (예: "build a platform with chat, file storage, billing, and analytics"), 즉시 표시. 먼저 분해되어야 할 프로젝트의 디테일을 다듬는 데 질문 쓰지 말 것.
- 프로젝트가 단일 spec에 너무 크면, 사용자가 sub-project로 분해하도록 도움: 독립 부분이 무엇이고, 어떻게 관련되며, 어느 순서로 빌드해야 할까? 그 후 정상 design 흐름으로 첫 sub-project brainstorming. 각 sub-project는 자체 spec → plan → 구현 사이클 받음.
- 적절히 scope된 프로젝트의 경우, 아이디어를 다듬기 위해 한 번에 하나의 질문
- 가능할 때 객관식 선호, 그러나 open-ended도 괜찮음
- 메시지당 하나의 질문 — 주제가 더 많은 탐색이 필요하면, 여러 질문으로 분리
- 이해에 집중: 목적, 제약, 성공 기준

**접근 탐색:**

- tradeoff와 함께 2-3 다른 접근 제안
- 본인의 추천과 추론과 함께 옵션을 대화로 제시
- 추천 옵션으로 lead하고 왜 설명

**design 제시:**

- 무엇을 빌드하는지 이해한다고 믿으면, design 제시
- 각 섹션을 복잡도에 맞춤: 직관적이면 몇 문장, 미묘하면 200-300 단어까지
- 각 섹션 후 지금까지 옳아 보이는지 묻기
- 다룸: 아키텍처, 컴포넌트, 데이터 흐름, 에러 처리, 테스팅
- 무언가가 합당하지 않으면 돌아가서 명확화할 준비

**격리와 명료성을 위한 design:**

- 시스템을 각각 하나의 명확한 목적을 가지고, 잘 정의된 인터페이스를 통해 통신하며, 독립적으로 이해되고 테스트될 수 있는 더 작은 단위로 분해
- 각 단위에 대해, 답할 수 있어야 함: 무엇을 하나, 어떻게 사용하나, 무엇에 의존하나?
- 누군가 내부를 읽지 않고 단위가 무엇을 하는지 이해할 수 있나? consumer를 깨지 않고 내부를 변경할 수 있나? 그렇지 않다면, 경계가 작업 필요.
- 더 작고, 잘 경계된 단위는 본인이 작업하기도 쉬움 - 한 번에 컨텍스트에 담을 수 있는 코드를 더 잘 추론하고, 파일이 집중되어 있을 때 편집이 더 신뢰성 있음. 파일이 크게 자라면, 종종 너무 많은 일을 한다는 신호.

**기존 코드베이스에서 작업:**

- 변경 제안 전에 현재 구조 탐색. 기존 패턴 따르기.
- 기존 코드에 작업에 영향을 미치는 문제가 있는 곳 (예: 너무 큰 파일, 불명확한 경계, 얽힌 책임), 좋은 개발자가 작업하는 코드를 향상시키는 방식으로 design의 일부로 표적 향상 포함.
- 무관한 refactoring 제안 안 함. 현재 목표에 봉사하는 것에 집중.

## design 후

**문서:**

- 검증된 design (spec)을 `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`에 작성
  - (spec 위치에 대한 사용자 선호가 이 default를 override)
- 사용 가능 시 elements-of-style:writing-clearly-and-concisely 스킬 사용
- design 문서를 git에 commit

**Spec Self-Review:**
spec 문서 작성 후, 새 눈으로 보기:

1. **Placeholder 스캔:** "TBD", "TODO", 불완전한 섹션, 또는 모호한 요구사항? Fix.
2. **내부 일관성:** 어떤 섹션이 서로 모순? 아키텍처가 기능 설명과 매치?
3. **Scope 점검:** 단일 구현 plan에 충분히 집중? 또는 분해 필요?
4. **모호함 점검:** 어떤 요구사항이 두 가지 다른 방식으로 해석 가능? 그렇다면, 하나 선택하고 명시적으로 만들기.

이슈 인라인 fix. 다시 리뷰할 필요 없음 — 그냥 fix하고 진행.

**사용자 리뷰 게이트:**
spec 리뷰 루프 통과 후, 진행 전에 사용자에게 작성된 spec 리뷰 요청:

> "Spec written and committed to `<path>`. Please review it and let me know if you want to make any changes before we start writing out the implementation plan."

사용자 응답 대기. 변경 요청 시, 변경하고 spec 리뷰 루프 다시 실행. 사용자가 승인할 때만 진행.

**구현:**

- 상세 구현 plan 생성을 위해 writing-plans 스킬 호출
- 다른 스킬 호출 안 함. writing-plans가 다음 단계.

## 핵심 원칙

- **한 번에 하나의 질문** - 여러 질문으로 압도하지 말 것
- **객관식 선호** - 가능할 때 open-ended보다 답하기 쉬움
- **YAGNI 무자비하게** - 모든 design에서 불필요한 기능 제거
- **대안 탐색** - 정착 전에 항상 2-3 접근 제안
- **점진적 검증** - design 제시, 진행 전에 승인
- **유연하게** - 무언가가 합당하지 않으면 돌아가서 명확화

## Visual Companion

brainstorming 동안 mockup, 다이어그램, 시각적 옵션을 표시하기 위한 브라우저 기반 동반자. 도구로 사용 가능 — 모드가 아님. 동반자를 받아들이는 것은 시각적 처리에 도움이 되는 질문에 사용 가능함을 의미; 모든 질문이 브라우저를 거친다는 의미가 NOT.

**동반자 제공:** 다가오는 질문이 시각적 콘텐츠 (mockup, 레이아웃, 다이어그램)를 포함할 것이라고 예상할 때, 동의를 위해 한 번 제공:
> "Some of what we're working on might be easier to explain if I can show it to you in a web browser. I can put together mockups, diagrams, comparisons, and other visuals as we go. This feature is still new and can be token-intensive. Want to try it? (Requires opening a local URL)"

**이 제안은 자체 메시지여야 MUST.** 명확화 질문, 컨텍스트 요약, 또는 다른 콘텐츠와 결합하지 말 것. 메시지는 위의 제안만 담아야 함. 사용자 응답 대기 후 계속. 거절 시, 텍스트만 brainstorming으로 진행.

**질문별 결정:** 사용자가 받아들여도, 각 질문에 대해 브라우저 또는 터미널 사용 결정. 테스트: **사용자가 읽는 것보다 보는 것이 더 잘 이해할까?**

- 콘텐츠가 시각적인 것 (mockup, 와이어프레임, 레이아웃 비교, 아키텍처 다이어그램, 나란히 시각적 design)에 **브라우저 사용**
- 콘텐츠가 텍스트인 것 (요구사항 질문, 개념적 선택, tradeoff 목록, A/B/C/D 텍스트 옵션, scope 결정)에 **터미널 사용**

UI 주제 about 질문은 자동으로 시각적 질문이 아닙니다. "이 컨텍스트에서 personality가 무엇을 의미?"는 개념적 질문 — 터미널 사용. "Which wizard layout works better?"는 시각적 질문 — 브라우저 사용.

동반자에 동의하면, 진행 전에 상세 가이드 읽기:
`skills/brainstorming/visual-companion.md`

---

## 네이티브 Task 통합

**REQUIRED:** design 동안 구조화된 task를 만들기 위해 Claude Code의 네이티브 task 도구 사용.

### Design 검증 동안

각 design 섹션이 검증된 후, 구조화된 description으로 task 생성:

```yaml
TaskCreate:
  subject: "Implement [Component Name]"
  description: |
    **Goal:** [이 컴포넌트가 무엇을 생성]

    **Files:**
    - Create/Modify: [design 동안 식별된 경로]

    **Acceptance Criteria:**
    - [ ] [design 검증의 기준]
    - [ ] [design 검증의 기준]

    **Verify:** [이 컴포넌트가 동작함을 어떻게 테스트]

    ```json:metadata
    {"files": ["path/from/design"], "acceptanceCriteria": ["criterion 1", "criterion 2"]}
    ```
  activeForm: "Implementing [Component Name]"
```

이 task들은 plan 작성 동안 step과 verify 명령으로 다듬어짐. 전체 형식은 `skills/shared/task-format-reference.md` 참조.

의존성 셋업을 위해 모든 task ID 추적.

### 모든 컴포넌트 검증 후

의존성 관계 셋업:

```yaml
TaskUpdate:
  taskId: [dependent-task-id]
  addBlockedBy: [prerequisite-task-ids]
```

### 핸드오프 전

의존성과 함께 완전한 task 구조 표시를 위해 `TaskList` 실행.
