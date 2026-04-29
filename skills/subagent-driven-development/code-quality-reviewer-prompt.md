# Code Quality Reviewer Prompt Template

code quality reviewer subagent를 dispatch할 때 이 템플릿을 사용하세요.

**Purpose:** 구현이 잘 만들어졌는지(깔끔하고, 테스트되고, 유지보수 가능한지) 검증

**spec compliance review가 통과한 후에만 dispatch하세요.**

```
Task tool (superpowers-extended-cc:code-reviewer):
  Use template at requesting-code-review/code-reviewer.md

  WHAT_WAS_IMPLEMENTED: [from implementer's report]
  PLAN_OR_REQUIREMENTS: Task N from [plan-file]
  BASE_SHA: [commit before task]
  HEAD_SHA: [current commit]
  DESCRIPTION: [task summary]
```

**표준 코드 품질 관심사에 더해, 리뷰어는 다음을 점검해야 합니다:**
- 각 파일이 명확히 정의된 인터페이스와 함께 하나의 분명한 책임을 가지는가?
- 각 단위가 독립적으로 이해되고 테스트될 수 있도록 분해되어 있는가?
- 구현이 plan의 파일 구조를 따르는가?
- 이 구현이 이미 큰 신규 파일을 만들었거나 기존 파일을 크게 키웠는가? (사전부터 컸던 파일 크기를 지적하지 말고 — 이번 변경이 기여한 부분에 집중.)

**Code reviewer가 반환하는 것:** Strengths, Issues (Critical/Important/Minor), Assessment
