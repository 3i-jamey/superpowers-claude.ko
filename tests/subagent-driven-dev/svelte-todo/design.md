# Svelte Todo List - Design

## 개요

Svelte로 만든 단순한 todo list 애플리케이션. localStorage 영속화와 함께 todo 생성, 완료, 삭제를 지원합니다.

## 기능

- 신규 todo 추가
- todo 완료/미완료 토글
- todo 삭제
- 필터링: All / Active / Completed
- 완료된 todo 모두 지우기
- localStorage에 영속화
- 남은 항목 수 표시

## User Interface

```
┌─────────────────────────────────────────┐
│  Svelte Todos                           │
├─────────────────────────────────────────┤
│  [________________________] [Add]       │
├─────────────────────────────────────────┤
│  [ ] Buy groceries                  [x] │
│  [✓] Walk the dog                   [x] │
│  [ ] Write code                     [x] │
├─────────────────────────────────────────┤
│  2 items left                           │
│  [All] [Active] [Completed]  [Clear ✓]  │
└─────────────────────────────────────────┘
```

## Components

```
src/
  App.svelte           # Main app, state management
  lib/
    TodoInput.svelte   # Text input + Add button
    TodoList.svelte    # List container
    TodoItem.svelte    # Single todo with checkbox, text, delete
    FilterBar.svelte   # Filter buttons + clear completed
    store.ts           # Svelte store for todos
    storage.ts         # localStorage persistence
```

## Data Model

```typescript
interface Todo {
  id: string;        // UUID
  text: string;      // Todo text
  completed: boolean;
}

type Filter = 'all' | 'active' | 'completed';
```

## 수락 기준

1. 입력 후 Enter나 Add 클릭으로 todo를 추가할 수 있다
2. checkbox 클릭으로 todo 완료를 토글할 수 있다
3. X 버튼 클릭으로 todo를 삭제할 수 있다
4. 필터 버튼이 올바른 todo 부분집합을 보여준다
5. "X items left"가 미완료 todo 수를 보여준다
6. "Clear completed"가 완료된 todo 전부를 제거한다
7. todo가 페이지 새로고침 후에도 유지된다 (localStorage)
8. 빈 상태에서 도움이 되는 메시지를 보여준다
9. 모든 테스트 통과
