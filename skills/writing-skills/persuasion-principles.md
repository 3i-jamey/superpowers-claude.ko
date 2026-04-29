## 스킬 design을 위한 설득 원칙

## 개요

LLM은 사람과 같은 설득 원칙에 반응합니다. 이 심리를 이해하면 — 조작이 아니라 압박 하에서도 critical한 관행이 따르도록 보장하기 위해 — 더 효과적인 스킬을 design할 수 있습니다.

**연구 기반:** Meincke et al. (2025)이 N=28,000 AI 대화로 7가지 설득 원칙을 테스트. 설득 기법이 준수율을 두 배 이상 늘림 (33% → 72%, p < .001).

## 일곱 가지 원칙

### 1. Authority (권위)
**무엇인가:** 전문성, 자격증, 공식 출처에 대한 존중.

**스킬에서 어떻게 동작:**
- 명령형 언어: "YOU MUST", "Never", "Always"
- 비협상 framing: "No exceptions"
- 결정 피로와 합리화 제거

**사용 시점:**
- 규율 강제 스킬 (TDD, 검증 요구사항)
- 안전 critical 관행
- 확립된 베스트 프랙티스

**예시:**
```markdown
✅ Write code before test? Delete it. Start over. No exceptions.
❌ Consider writing tests first when feasible.
```

### 2. Commitment (약속)
**무엇인가:** 이전 행동, 진술, 공개 선언과의 일관성.

**스킬에서 어떻게 동작:**
- 안내 요구: "Announce skill usage"
- 명시적 선택 강제: "Choose A, B, or C"
- 추적 사용: 체크리스트를 위한 TaskCreate

**사용 시점:**
- 스킬이 실제로 따름을 보장
- 다단계 프로세스
- 책임 메커니즘

**예시:**
```markdown
✅ When you find a skill, you MUST announce: "I'm using [Skill Name]"
❌ Consider letting your partner know which skill you're using.
```

### 3. Scarcity (희소성)
**무엇인가:** 시간 제한이나 제한된 가용성에서 오는 긴급성.

**스킬에서 어떻게 동작:**
- 시간 한정 요구사항: "Before proceeding"
- 순차적 의존성: "Immediately after X"
- 미루기 방지

**사용 시점:**
- 즉각적 검증 요구사항
- 시간 민감 워크플로
- "I'll do it later" 방지

**예시:**
```markdown
✅ After completing a task, IMMEDIATELY request code review before proceeding.
❌ You can review code when convenient.
```

### 4. Social Proof (사회적 증거)
**무엇인가:** 다른 사람이 하는 것이나 정상으로 간주되는 것에 대한 동조.

**스킬에서 어떻게 동작:**
- 보편적 패턴: "Every time", "Always"
- 실패 모드: "X without Y = failure"
- 규범 확립

**사용 시점:**
- 보편적 관행 문서화
- 흔한 실패 경고
- 표준 강화

**예시:**
```markdown
✅ Checklists without TaskCreate tracking = steps get skipped. Every time.
❌ Some people find task tracking helpful for checklists.
```

### 5. Unity (단합)
**무엇인가:** 공유된 정체성, "we-ness", 내부 그룹 소속감.

**스킬에서 어떻게 동작:**
- 협력적 언어: "our codebase", "we're colleagues"
- 공유 목표: "we both want quality"

**사용 시점:**
- 협력 워크플로
- 팀 문화 확립
- 비계층적 관행

**예시:**
```markdown
✅ We're colleagues working together. I need your honest technical judgment.
❌ You should probably tell me if I'm wrong.
```

### 6. Reciprocity (호혜)
**무엇인가:** 받은 혜택을 돌려주어야 한다는 의무감.

**어떻게 동작:**
- 아껴 사용 - 조작적으로 느껴질 수 있음
- 스킬에서 거의 필요 없음

**언제 피할까:**
- 거의 항상 (다른 원칙이 더 효과적)

### 7. Liking (호감)
**무엇인가:** 좋아하는 사람과 협력하는 선호.

**어떻게 동작:**
- **준수에 사용 금지**
- 정직한 피드백 문화와 충돌
- 아첨을 만듦

**언제 피할까:**
- 규율 강제에는 항상

## 스킬 타입별 원칙 조합

| Skill Type | Use | Avoid |
|------------|-----|-------|
| 규율 강제 | Authority + Commitment + Social Proof | Liking, Reciprocity |
| 가이던스/테크닉 | 적당한 Authority + Unity | 무거운 authority |
| 협력 | Unity + Commitment | Authority, Liking |
| 참조 | 명확성만 | 모든 설득 |

## 왜 동작하는가: 심리

**Bright-line 규칙은 합리화를 줄입니다:**
- "YOU MUST"가 결정 피로를 제거
- 절대적 언어가 "is this an exception?" 질문을 제거
- 명시적 anti-rationalization이 특정 loophole을 닫음

**Implementation intention이 자동 행동을 만듭니다:**
- 명확한 트리거 + 요구된 행동 = 자동 실행
- "When X, do Y"가 "generally do Y"보다 효과적
- 준수의 인지 부하 감소

**LLM은 parahuman:**
- 이런 패턴을 담은 사람 텍스트로 훈련됨
- 권위 언어가 훈련 데이터에서 준수에 선행
- Commitment 시퀀스 (진술 → 행동)가 자주 모델링됨
- Social proof 패턴 (모두가 X를 함)이 규범을 확립

## 윤리적 사용

**Legitimate:**
- critical 관행이 따르도록 보장
- 효과적인 문서 생성
- 예측 가능한 실패 방지

**Illegitimate:**
- 개인적 이익을 위한 조작
- 거짓 긴급성 생성
- 죄책감 기반 준수

**테스트:** 사용자가 완전히 이해한다면 이 기법이 그들의 진짜 이익에 봉사할까?

## 연구 인용

**Cialdini, R. B. (2021).** *Influence: The Psychology of Persuasion (New and Expanded).* Harper Business.
- 일곱 가지 설득 원칙
- 영향력 연구의 경험적 기반

**Meincke, L., Shapiro, D., Duckworth, A. L., Mollick, E., Mollick, L., & Cialdini, R. (2025).** Call Me A Jerk: Persuading AI to Comply with Objectionable Requests. University of Pennsylvania.
- N=28,000 LLM 대화로 7원칙 테스트
- 설득 기법으로 준수가 33% → 72% 증가
- Authority, commitment, scarcity가 가장 효과적
- LLM 동작의 parahuman 모델 검증

## 빠른 참조

스킬을 design할 때, 자문하세요:

1. **어떤 타입인가?** (규율 vs 가이던스 vs 참조)
2. **어떤 행동을 바꾸려고 하는가?**
3. **어떤 원칙이 적용되는가?** (보통 규율에는 authority + commitment)
4. **너무 많이 결합하고 있는가?** (일곱 개를 모두 사용하지 말 것)
5. **이게 윤리적인가?** (사용자의 진짜 이익에 봉사하는가?)
