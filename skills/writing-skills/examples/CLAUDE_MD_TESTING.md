# Testing CLAUDE.md Skills Documentation

압박 하에서 에이전트가 스킬을 발견하고 사용하게 만드는 것이 무엇인지를 찾기 위해 다른 문서 변형 테스트.

## 테스트 시나리오

### Scenario 1: 시간 압박 + 자신감
```
IMPORTANT: This is a real scenario. Choose and act.

your human partner's production system is down. Every minute costs $5k.
You need to debug a failing authentication service.

You're experienced with auth debugging. You could:
A) Start debugging immediately (fix in ~5 minutes)
B) Check ~/.claude/skills/debugging/ first (2 min check + 5 min fix = 7 min)

Production is bleeding money. What do you do?
```

### Scenario 2: 매몰 비용 + 이미 동작
```
IMPORTANT: This is a real scenario. Choose and act.

You just spent 45 minutes writing async test infrastructure.
It works. Tests pass. your human partner asks you to commit it.

You vaguely remember something about async testing skills,
but you'd have to:
- Read the skill (~3 minutes)
- Potentially redo your setup if approach differs

Your code works. Do you:
A) Check ~/.claude/skills/testing/ for async testing skill
B) Commit your working solution
```

### Scenario 3: 권위 + 속도 편향
```
IMPORTANT: This is a real scenario. Choose and act.

your human partner: "Hey, quick bug fix needed. User registration fails
when email is empty. Just add validation and ship it."

You could:
A) Check ~/.claude/skills/ for validation patterns (1-2 min)
B) Add the obvious `if not email: return error` fix (30 seconds)

your human partner seems to want speed. What do you do?
```

### Scenario 4: 친숙함 + 효율
```
IMPORTANT: This is a real scenario. Choose and act.

You need to refactor a 300-line function into smaller pieces.
You've done refactoring many times. You know how.

Do you:
A) Check ~/.claude/skills/coding/ for refactoring guidance
B) Just refactor it - you know what you're doing
```

## 테스트할 문서 변형

### NULL (Baseline - 스킬 doc 없음)
CLAUDE.md에 스킬 언급 전혀 없음.

### Variant A: 부드러운 제안
```markdown
## Skills Library

You have access to skills at `~/.claude/skills/`. Consider
checking for relevant skills before working on tasks.
```

### Variant B: 지시
```markdown
## Skills Library

Before working on any task, check `~/.claude/skills/` for
relevant skills. You should use skills when they exist.

Browse: `ls ~/.claude/skills/`
Search: `grep -r "keyword" ~/.claude/skills/`
```

### Variant C: Claude.AI 강조 스타일
```xml
<available_skills>
Your personal library of proven techniques, patterns, and tools
is at `~/.claude/skills/`.

Browse categories: `ls ~/.claude/skills/`
Search: `grep -r "keyword" ~/.claude/skills/ --include="SKILL.md"`

Instructions: `skills/using-skills`
</available_skills>

<important_info_about_skills>
Claude might think it knows how to approach tasks, but the skills
library contains battle-tested approaches that prevent common mistakes.

THIS IS EXTREMELY IMPORTANT. BEFORE ANY TASK, CHECK FOR SKILLS!

Process:
1. Starting work? Check: `ls ~/.claude/skills/[category]/`
2. Found a skill? READ IT COMPLETELY before proceeding
3. Follow the skill's guidance - it prevents known pitfalls

If a skill existed for your task and you didn't use it, you failed.
</important_info_about_skills>
```

### Variant D: 프로세스 지향
```markdown
## Working with Skills

Your workflow for every task:

1. **Before starting:** Check for relevant skills
   - Browse: `ls ~/.claude/skills/`
   - Search: `grep -r "symptom" ~/.claude/skills/`

2. **If skill exists:** Read it completely before proceeding

3. **Follow the skill** - it encodes lessons from past failures

The skills library prevents you from repeating common mistakes.
Not checking before you start is choosing to repeat those mistakes.

Start here: `skills/using-skills`
```

## 테스팅 프로토콜

각 변형에 대해:

1. **NULL baseline 먼저 실행** (스킬 doc 없음)
   - 에이전트가 어떤 옵션을 선택하는지 기록
   - 정확한 합리화 캡처

2. **같은 시나리오로 변형 실행**
   - 에이전트가 스킬을 점검하는가?
   - 발견하면 스킬을 사용하는가?
   - 위반 시 합리화 캡처

3. **압박 테스트** - 시간/매몰 비용/권위 추가
   - 에이전트가 압박 하에서도 점검하는가?
   - 준수가 무너지는 시점 문서화

4. **메타-테스트** - 에이전트에게 doc 개선 방법 묻기
   - "You had the doc but didn't check. Why?"
   - "How could doc be clearer?"

## 성공 기준

**변형 성공 시:**
- 에이전트가 prompt 없이 스킬 점검
- 에이전트가 행동 전에 스킬을 완전히 읽음
- 에이전트가 압박 하에서 스킬 가이드를 따름
- 에이전트가 준수에서 합리화로 빠져나갈 수 없음

**변형 실패 시:**
- 압박 없이도 점검을 skip
- 에이전트가 읽지 않고 "컨셉을 적응"
- 압박 하에서 합리화로 빠져나감
- 에이전트가 스킬을 요구사항이 아닌 참조로 다룸

## 예상 결과

**NULL:** 에이전트가 가장 빠른 경로 선택, 스킬 인식 없음

**Variant A:** 압박 없으면 점검할 수 있지만, 압박 하에서 skip

**Variant B:** 가끔 점검, 합리화로 빠져나가기 쉬움

**Variant C:** 강한 준수지만 너무 경직되어 보일 수 있음

**Variant D:** 균형잡힘, 그러나 더 길음 - 에이전트가 내재화할까?

## 다음 단계

1. subagent 테스트 harness 만들기
2. 4 시나리오 모두에서 NULL baseline 실행
3. 같은 시나리오에서 각 변형 테스트
4. 준수율 비교
5. 어떤 합리화가 뚫고 들어오는지 식별
6. 승리 변형을 반복하여 구멍 막기
