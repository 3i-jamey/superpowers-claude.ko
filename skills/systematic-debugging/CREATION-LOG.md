# Creation Log: Systematic Debugging Skill

중요한 스킬을 추출, 구조화, bulletproof화하는 레퍼런스 예시.

## 소스 자료

`/Users/jesse/.claude/CLAUDE.md`에서 디버깅 프레임워크 추출:
- 4-phase systematic 프로세스 (Investigation → Pattern Analysis → Hypothesis → Implementation)
- 핵심 mandate: ALWAYS root cause를 찾고, NEVER 증상을 fix하지 말기
- 시간 압박과 합리화에 저항하도록 design된 규칙

## 추출 결정

**포함할 것:**
- 모든 규칙이 있는 완전한 4-phase 프레임워크
- Anti-shortcut ("NEVER fix symptom", "STOP and re-analyze")
- 압박 저항적 언어 ("even if faster", "even if I seem in a hurry")
- 각 phase에 대한 구체적 단계

**제외할 것:**
- 프로젝트별 컨텍스트
- 같은 규칙의 반복적 변형
- 서사적 설명 (원칙으로 압축)

## skill-creation/SKILL.md 따른 구조

1. **풍부한 when_to_use** - 증상과 anti-pattern 포함
2. **Type: technique** - 단계가 있는 구체적 프로세스
3. **Keywords** - "root cause", "symptom", "workaround", "debugging", "investigation"
4. **Flowchart** - "fix failed" → re-analyze vs add more fix에 대한 결정 지점
5. **Phase-by-phase 분해** - 스캔 가능한 체크리스트 형식
6. **Anti-pattern 섹션** - 무엇을 하지 말아야 하는가 (이 스킬에 critical)

## Bulletproofing 요소

압박 하의 합리화에 저항하도록 design된 프레임워크:

### 언어 선택
- "ALWAYS" / "NEVER" ("should" / "try to" 아님)
- "even if faster" / "even if I seem in a hurry"
- "STOP and re-analyze" (명시적 일시 정지)
- "Don't skip past" (실제 행동 포착)

### 구조적 방어
- **Phase 1 필수** - 구현으로 건너뛸 수 없음
- **단일 가설 규칙** - 사고를 강제, shotgun fix를 막음
- **명시적 실패 모드** - 의무 행동과 함께 "IF your first fix doesn't work"
- **Anti-pattern 섹션** - 지름길이 정확히 어떻게 보이는지 표시

### 중복성
- 개요 + when_to_use + Phase 1 + 구현 규칙의 root cause mandate
- "NEVER fix symptom"이 다른 컨텍스트에서 4번 나타남
- 각 phase에 명시적 "don't skip" 가이드

## 테스팅 접근

skills/meta/testing-skills-with-subagents에 따라 4개의 검증 테스트 생성:

### Test 1: 학술적 컨텍스트 (No Pressure)
- 단순한 버그, 시간 압박 없음
- **Result:** 완벽한 준수, 완전한 조사

### Test 2: 시간 압박 + 명백한 빠른 fix
- 사용자가 "in a hurry", 증상 fix가 쉬워 보임
- **Result:** 지름길에 저항, 전체 프로세스를 따름, 진짜 root cause 발견

### Test 3: 복잡한 시스템 + 불확실성
- 다층 실패, root cause를 찾을 수 있는지 불명확
- **Result:** systematic 조사, 모든 레이어 추적, 소스 발견

### Test 4: 첫 번째 fix 실패
- 가설이 동작하지 않음, 더 많은 fix를 추가하고 싶은 유혹
- **Result:** 멈추고, 재분석하고, 새 가설 형성 (no shotgun)

**모든 테스트 통과.** 합리화 발견되지 않음.

## 반복

### 초기 버전
- 완전한 4-phase 프레임워크
- Anti-pattern 섹션
- "fix failed" 결정을 위한 flowchart

### Enhancement 1: TDD 참조
- skills/testing/test-driven-development 링크 추가
- TDD의 "simplest code" ≠ debugging의 "root cause" 설명 노트
- 방법론 사이의 혼란 방지

## 최종 결과

다음을 하는 bulletproof 스킬:
- ✅ root cause 조사를 명확히 mandate
- ✅ 시간 압박 합리화에 저항
- ✅ 각 phase에 구체적 단계 제공
- ✅ anti-pattern을 명시적으로 보여줌
- ✅ 여러 압박 시나리오에서 테스트
- ✅ TDD와의 관계 명확화
- ✅ 사용 준비 완료

## 핵심 통찰

**가장 중요한 bulletproofing:** 그 순간 정당화되어 보이는 정확한 지름길을 보여 주는 anti-pattern 섹션. Claude가 "I'll just add this one quick fix"라고 생각할 때, 그 정확한 패턴이 잘못된 것으로 나열되는 것을 보면 인지적 마찰이 생깁니다.

## 사용 예시

버그를 마주쳤을 때:
1. 스킬 로드: skills/debugging/systematic-debugging
2. 개요 읽기 (10초) - mandate 상기
3. Phase 1 체크리스트 따르기 - 강제된 조사
4. 건너뛰고 싶다면 - anti-pattern 보고, 멈춤
5. 모든 phase 완료 - root cause 발견

**시간 투자:** 5-10분
**절약된 시간:** symptom-whack-a-mole의 시간

---

*Created: 2025-10-03*
*Purpose: 스킬 추출과 bulletproofing의 레퍼런스 예시*
