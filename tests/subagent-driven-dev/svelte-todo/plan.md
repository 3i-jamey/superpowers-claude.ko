# Svelte Todo List - Implementation Plan

`superpowers-extended-cc:subagent-driven-development` 스킬을 사용해 이 plan을 실행하세요.

## Context

Svelte로 todo list 앱을 빌드. 전체 spec은 `design.md` 참조.

## Tasks

### Task 1: 프로젝트 셋업

Vite로 Svelte 프로젝트 생성.

**Do:**
- `npm create vite@latest . -- --template svelte-ts` 실행
- `npm install`로 의존성 설치
- dev 서버 동작 검증
- App.svelte에서 default Vite 템플릿 콘텐츠 정리

**Verify:**
- `npm run dev`가 서버 시작
- 앱이 최소한의 "Svelte Todos" 헤딩을 보여줌
- `npm run build` 성공

---

### Task 2: Todo Store

todo 상태 관리를 위한 Svelte store 생성.

**Do:**
- `src/lib/store.ts` 생성
- id, text, completed가 있는 `Todo` 인터페이스 정의
- 초기 빈 배열로 writable store 생성
- 함수 export: `addTodo(text)`, `toggleTodo(id)`, `deleteTodo(id)`, `clearCompleted()`
- 각 함수에 대한 테스트가 있는 `src/lib/store.test.ts` 생성

**Verify:**
- 테스트 통과: `npm run test` (필요 시 vitest 설치)

---

### Task 3: localStorage 영속화

todo의 영속화 레이어 추가.

**Do:**
- `src/lib/storage.ts` 생성
- `loadTodos(): Todo[]`와 `saveTodos(todos: Todo[])` 구현
- JSON 파싱 에러를 graceful하게 처리 (빈 배열 반환)
- store와 통합: 초기화 시 로드, 변경 시 저장
- 로드/저장/에러 처리 테스트 추가

**Verify:**
- 테스트 통과
- 수동 테스트: todo 추가, 페이지 새로고침, todo 유지

---

### Task 4: TodoInput 컴포넌트

todo 추가를 위한 입력 컴포넌트 생성.

**Do:**
- `src/lib/TodoInput.svelte` 생성
- 로컬 상태에 바인딩된 텍스트 입력
- Add 버튼이 `addTodo()`를 호출하고 입력 클리어
- Enter 키도 submit
- 입력이 비었을 때 Add 버튼 비활성화
- 컴포넌트 테스트 추가

**Verify:**
- 테스트 통과
- 컴포넌트가 입력과 버튼 렌더링

---

### Task 5: TodoItem 컴포넌트

단일 todo 항목 컴포넌트 생성.

**Do:**
- `src/lib/TodoItem.svelte` 생성
- Props: `todo: Todo`
- 체크박스가 완료를 토글 (`toggleTodo` 호출)
- 완료 시 strikethrough가 있는 텍스트
- 삭제 버튼 (X)이 `deleteTodo` 호출
- 컴포넌트 테스트 추가

**Verify:**
- 테스트 통과
- 컴포넌트가 체크박스, 텍스트, 삭제 버튼 렌더링

---

### Task 6: TodoList 컴포넌트

리스트 컨테이너 컴포넌트 생성.

**Do:**
- `src/lib/TodoList.svelte` 생성
- Props: `todos: Todo[]`
- 각 todo에 대해 TodoItem 렌더링
- 비었을 때 "No todos yet" 표시
- 컴포넌트 테스트 추가

**Verify:**
- 테스트 통과
- 컴포넌트가 TodoItem 리스트 렌더링

---

### Task 7: FilterBar 컴포넌트

필터와 상태 바 컴포넌트 생성.

**Do:**
- `src/lib/FilterBar.svelte` 생성
- Props: `todos: Todo[]`, `filter: Filter`, `onFilterChange: (f: Filter) => void`
- 카운트 표시: "X items left" (미완료 카운트)
- 세 개의 필터 버튼: All, Active, Completed
- 활성 필터는 시각적으로 강조
- "Clear completed" 버튼 (완료된 todo가 없으면 숨김)
- 컴포넌트 테스트 추가

**Verify:**
- 테스트 통과
- 컴포넌트가 카운트, 필터, 클리어 버튼 렌더링

---

### Task 8: App 통합

App.svelte에서 모든 컴포넌트 연결.

**Do:**
- 모든 컴포넌트와 store import
- 필터 상태 추가 (default: 'all')
- 필터 상태에 기반해 필터링된 todo 계산
- 렌더링: 헤딩, TodoInput, TodoList, FilterBar
- 각 컴포넌트에 적절한 props 전달

**Verify:**
- 앱이 모든 컴포넌트 렌더링
- todo 추가 동작
- 토글 동작
- 삭제 동작

---

### Task 9: 필터 기능

필터링이 end-to-end 동작하는지 보장.

**Do:**
- 필터 버튼이 표시되는 todo를 변경하는지 검증
- 'all'은 모든 todo 표시
- 'active'는 미완료 todo만 표시
- 'completed'는 완료된 todo만 표시
- Clear completed가 완료된 todo를 제거하고 필요 시 필터 리셋
- 통합 테스트 추가

**Verify:**
- 필터 테스트 통과
- 모든 필터 상태에 대한 수동 검증

---

### Task 10: 스타일링과 마감

사용성을 위한 CSS 스타일링 추가.

**Do:**
- design 목업에 맞춰 앱 스타일링
- 완료된 todo는 strikethrough와 muted 색상
- 활성 필터 버튼이 강조됨
- 입력에 focus 스타일
- 삭제 버튼이 hover 시 나타남 (또는 모바일에서는 항상)
- 반응형 레이아웃

**Verify:**
- 앱이 시각적으로 사용 가능
- 스타일이 기능을 깨뜨리지 않음

---

### Task 11: End-to-End 테스트

전체 사용자 플로우를 위한 Playwright 테스트 추가.

**Do:**
- Playwright 설치: `npm init playwright@latest`
- `tests/todo.spec.ts` 생성
- 플로우 테스트:
  - todo 추가
  - todo 완료
  - todo 삭제
  - todo 필터링
  - 완료 클리어
  - 영속화 (추가, 새로고침, 검증)

**Verify:**
- `npx playwright test` 통과

---

### Task 12: README

프로젝트 문서화.

**Do:**
- `README.md` 생성:
  - 프로젝트 설명
  - 셋업: `npm install`
  - 개발: `npm run dev`
  - 테스트: `npm test`와 `npx playwright test`
  - 빌드: `npm run build`

**Verify:**
- README가 프로젝트를 정확하게 설명
- 지시가 동작
