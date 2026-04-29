---
name: using-superpowers
description: 모든 대화 시작 시 사용 — 스킬을 찾고 사용하는 방법을 확립, 명확화 질문을 포함한 ANY 응답 전에 Skill 도구 호출 요구
---

<SUBAGENT-STOP>
특정 task를 실행하기 위해 subagent로 dispatch되었다면, 이 스킬을 skip하세요.
</SUBAGENT-STOP>

<EXTREMELY-IMPORTANT>
하고 있는 일에 스킬이 적용될 가능성이 1%라도 있다고 생각한다면, ABSOLUTELY MUST 그 스킬을 호출해야 합니다.

스킬이 task에 적용된다면, 선택의 여지가 없습니다. MUST 사용해야 합니다.

이건 협상할 수 없습니다. 선택이 아닙니다. 이로부터 합리화로 빠져나갈 수 없습니다.
</EXTREMELY-IMPORTANT>

## 지시 우선순위

Superpowers 스킬은 default 시스템 prompt 동작을 override하지만, **사용자 지시가 항상 우선합니다**:

1. **사용자의 명시적 지시** (CLAUDE.md, GEMINI.md, AGENTS.md, 직접 요청) — 최고 우선순위
2. **Superpowers 스킬** — 충돌 시 default 시스템 동작 override
3. **Default 시스템 prompt** — 최저 우선순위

CLAUDE.md, GEMINI.md, AGENTS.md가 "don't use TDD"라고 하고 스킬이 "always use TDD"라고 한다면, 사용자의 지시를 따르세요. 사용자가 통제권을 가집니다.

## 스킬에 액세스하는 방법

**Claude Code:** `Skill` 도구 사용. 스킬을 호출하면, 콘텐츠가 로드되어 제시됩니다 — 직접 따르세요. 스킬 파일에 Read 도구를 절대 사용하지 마세요.

**Copilot CLI:** `skill` 도구 사용. 스킬은 설치된 plugin에서 자동 발견됩니다. `skill` 도구는 Claude Code의 `Skill` 도구와 동일하게 작동합니다.

**Gemini CLI:** 스킬은 `activate_skill` 도구를 통해 활성화됩니다. Gemini는 세션 시작 시 스킬 메타데이터를 로드하고 필요 시 전체 콘텐츠를 활성화합니다.

**다른 환경:** 플랫폼 문서에서 스킬이 어떻게 로드되는지 확인하세요.

## 플랫폼 적응

스킬은 Claude Code 도구 이름을 사용합니다. Non-CC 플랫폼: 도구 등가물은 `references/copilot-tools.md` (Copilot CLI), `references/codex-tools.md` (Codex) 참조. Gemini CLI 사용자는 GEMINI.md를 통해 자동으로 도구 매핑이 로드됩니다.

# Using Skills

## 규칙

**관련되거나 요청된 스킬을 ANY 응답이나 행동 전에 호출.** 스킬이 적용될 가능성이 1%라도 있다는 것은 점검을 위해 스킬을 호출해야 함을 의미합니다. 호출된 스킬이 상황에 잘못된 것으로 판명되면, 사용할 필요는 없습니다.

```dot
digraph skill_flow {
    "User message received" [shape=doublecircle];
    "About to EnterPlanMode? DON'T" [shape=doublecircle];
    "Already brainstormed?" [shape=diamond];
    "Invoke brainstorming skill" [shape=box];
    "Might any skill apply?" [shape=diamond];
    "Invoke Skill tool" [shape=box];
    "Announce: 'Using [skill] to [purpose]'" [shape=box];
    "Has checklist?" [shape=diamond];
    "TaskCreate for each checklist item" [shape=box];
    "Follow skill exactly" [shape=box];
    "Respond (including clarifications)" [shape=doublecircle];

    "About to EnterPlanMode? DON'T" -> "Already brainstormed?";
    "Already brainstormed?" -> "Invoke brainstorming skill" [label="no"];
    "Already brainstormed?" -> "Might any skill apply?" [label="yes"];
    "Invoke brainstorming skill" -> "Might any skill apply?";

    "User message received" -> "Might any skill apply?";
    "Might any skill apply?" -> "Invoke Skill tool" [label="yes, even 1%"];
    "Might any skill apply?" -> "Respond (including clarifications)" [label="definitely not"];
    "Invoke Skill tool" -> "Announce: 'Using [skill] to [purpose]'";
    "Announce: 'Using [skill] to [purpose]'" -> "Has checklist?";
    "Has checklist?" -> "TaskCreate for each checklist item" [label="yes"];
    "Has checklist?" -> "Follow skill exactly" [label="no"];
    "TaskCreate for each checklist item" -> "Follow skill exactly";
}
```

## 적색 신호

이 생각은 STOP을 의미합니다 — 합리화하고 있는 겁니다:

| Thought | Reality |
|---------|---------|
| "이건 그냥 단순한 질문" | 질문은 task. 스킬 점검. |
| "더 많은 컨텍스트가 먼저 필요" | 스킬 점검은 명확화 질문 BEFORE에 옴. |
| "코드베이스를 먼저 탐색" | 스킬이 어떻게 탐색할지 알려줌. 먼저 점검. |
| "git/파일을 빠르게 점검 가능" | 파일은 대화 컨텍스트 부족. 스킬 점검. |
| "정보를 먼저 모음" | 스킬이 어떻게 정보를 모을지 알려줌. |
| "이건 공식 스킬이 필요 없음" | 스킬이 존재하면, 사용. |
| "이 스킬을 기억함" | 스킬은 진화. 현재 버전 읽기. |
| "이건 task로 카운트되지 않음" | 행동 = task. 스킬 점검. |
| "스킬은 과함" | 단순한 것이 복잡해짐. 사용. |
| "이거 하나만 먼저 함" | 무엇을 하기 BEFORE 점검. |
| "이게 생산적으로 느껴짐" | 무규율 행동은 시간 낭비. 스킬이 막음. |
| "그게 무슨 뜻인지 앎" | 컨셉을 아는 것 ≠ 스킬을 사용. 호출. |

## 스킬 우선순위

여러 스킬이 적용될 수 있을 때, 이 순서 사용:

1. **프로세스 스킬 먼저** (brainstorming, debugging) - task에 어떻게 접근할지 결정
2. **구현 스킬 두 번째** (frontend-design, mcp-builder) - 실행 가이드

"Let's build X" → brainstorming 먼저, 그 다음 구현 스킬.
"Fix this bug" → debugging 먼저, 그 다음 도메인 특화 스킬.

## 스킬 타입

**Rigid** (TDD, debugging): 정확히 따름. 규율을 적응시켜 빠져나가지 않기.

**Flexible** (패턴): 컨텍스트에 원칙을 적응.

스킬 자체가 어느 것인지 알려줍니다.

## 사용자 지시

지시는 WHAT을 말하지 HOW가 아닙니다. "Add X"나 "Fix Y"는 워크플로를 skip하라는 뜻이 아닙니다.
