# Visual Companion Guide

mockup, 다이어그램, 옵션을 표시하기 위한 브라우저 기반 시각적 brainstorming 동반자.

## 사용 시점

세션별이 아니라 질문별로 결정. 테스트: **사용자가 읽는 것보다 보는 것이 더 잘 이해할까?**

**브라우저 사용** 콘텐츠 자체가 시각적일 때:

- **UI mockup** — 와이어프레임, 레이아웃, 네비게이션 구조, 컴포넌트 design
- **아키텍처 다이어그램** — 시스템 컴포넌트, 데이터 흐름, 관계 맵
- **나란히 시각적 비교** — 두 레이아웃, 두 색 스킴, 두 design 방향 비교
- **Design 마무리** — 질문이 외형과 느낌, 간격, 시각적 위계에 관한 것
- **공간적 관계** — 다이어그램으로 렌더링된 상태 머신, flowchart, entity 관계

**터미널 사용** 콘텐츠가 텍스트나 표일 때:

- **요구사항과 scope 질문** — "X가 무엇을 의미?", "어떤 기능이 scope?"
- **개념적 A/B/C 선택** — 단어로 설명된 접근 사이 선택
- **Tradeoff 목록** — 장단점, 비교 표
- **기술적 결정** — API design, 데이터 모델링, 아키텍처 접근 선택
- **명확화 질문** — 답이 단어이고 시각적 선호가 아닌 것

UI 주제 *about* 질문은 자동으로 시각적 질문이 아닙니다. "어떤 종류의 wizard를 원하나?"는 개념적 — 터미널 사용. "이 wizard 레이아웃 중 어느 것이 옳다고 느끼나?"는 시각적 — 브라우저 사용.

## 동작 방식

서버가 디렉토리를 watch하고 가장 새 HTML 파일을 브라우저에 서빙. `screen_dir`에 HTML 콘텐츠 작성, 사용자가 브라우저에서 보고 옵션 선택을 위해 클릭 가능. 선택은 다음 턴에 읽는 `state_dir/events`에 기록.

**콘텐츠 fragment vs 전체 문서:** HTML 파일이 `<!DOCTYPE`이나 `<html`로 시작하면, 서버가 그대로 서빙 (헬퍼 스크립트만 주입). 그렇지 않으면, 서버가 자동으로 frame 템플릿에 콘텐츠를 wrap — 헤더, CSS 테마, 선택 indicator, 모든 인터랙티브 인프라 추가. **default로 콘텐츠 fragment 작성.** 페이지에 완전한 통제가 필요할 때만 전체 문서 작성.

## 세션 시작

```bash
# Start server with persistence (mockups saved to project)
scripts/start-server.sh --project-dir /path/to/project

# Returns: {"type":"server-started","port":52341,"url":"http://localhost:52341",
#           "screen_dir":"/path/to/project/.superpowers/brainstorm/12345-1706000000/content",
#           "state_dir":"/path/to/project/.superpowers/brainstorm/12345-1706000000/state"}
```

응답에서 `screen_dir`과 `state_dir` 저장. 사용자에게 URL 열도록 알리기.

**연결 정보 찾기:** 서버가 시작 JSON을 `$STATE_DIR/server-info`에 작성. 백그라운드에서 서버 시작했고 stdout 캡처 안 했다면, URL과 포트 얻기 위해 그 파일 읽기. `--project-dir` 사용 시, 세션 디렉토리 위해 `<project>/.superpowers/brainstorm/` 점검.

**Note:** mockup이 `.superpowers/brainstorm/`에 영속하고 서버 재시작을 살아남도록 프로젝트 루트를 `--project-dir`로 전달. 그것 없이는, 파일이 `/tmp`로 가서 정리됨. 아직 없다면 사용자에게 `.superpowers/`를 `.gitignore`에 추가하도록 상기.

**플랫폼별 서버 실행:**

**Claude Code (macOS / Linux):**
```bash
# Default mode 동작 — 스크립트가 서버를 자체 백그라운드
scripts/start-server.sh --project-dir /path/to/project
```

**Claude Code (Windows):**
```bash
# Windows 자동 감지하고 foreground 모드 사용, tool 호출 차단.
# Bash 도구 호출에 run_in_background: true 사용해 서버가
# 대화 턴에 걸쳐 살아남게 하기.
scripts/start-server.sh --project-dir /path/to/project
```
Bash 도구를 통해 호출 시, `run_in_background: true` 설정. 다음 턴에 URL과 포트 얻기 위해 `$STATE_DIR/server-info` 읽기.

**Codex:**
```bash
# Codex가 백그라운드 프로세스 reap. 스크립트가 CODEX_CI를 자동 감지하고
# foreground 모드로 전환. 정상으로 실행 — 추가 플래그 불필요.
scripts/start-server.sh --project-dir /path/to/project
```

**Gemini CLI:**
```bash
# --foreground 사용하고 셸 도구 호출에 is_background: true 설정
# 프로세스가 턴에 걸쳐 살아남도록
scripts/start-server.sh --project-dir /path/to/project --foreground
```

**다른 환경:** 서버는 대화 턴에 걸쳐 백그라운드에서 계속 실행되어야 함. 환경이 detached 프로세스를 reap하면, `--foreground` 사용하고 플랫폼의 백그라운드 실행 메커니즘으로 명령 실행.

브라우저에서 URL이 도달 불가하면 (원격/컨테이너화된 셋업에서 흔함), 비-loopback 호스트 바인드:

```bash
scripts/start-server.sh \
  --project-dir /path/to/project \
  --host 0.0.0.0 \
  --url-host localhost
```

반환된 URL JSON에 어떤 호스트명이 출력될지 통제하려면 `--url-host` 사용.

## 루프

1. **서버가 살아 있는지 점검**, 그 후 `screen_dir`의 새 파일에 **HTML 작성**:
   - 각 쓰기 전에, `$STATE_DIR/server-info`가 존재하는지 점검. 없으면 (또는 `$STATE_DIR/server-stopped`가 존재하면), 서버가 종료됨 — 계속하기 전에 `start-server.sh`로 재시작. 서버는 30분 비활성화 후 자동 종료.
   - 시맨틱 파일명 사용: `platform.html`, `visual-style.html`, `layout.html`
   - **파일명 절대 재사용 안 함** — 각 화면이 새 파일 받음
   - Write 도구 사용 — **cat/heredoc 절대 사용 안 함** (터미널에 노이즈 dump)
   - 서버가 자동으로 가장 새 파일 서빙

2. **사용자에게 무엇을 기대할지 알리고 본인의 턴 종료:**
   - 매 단계마다 URL 상기 (첫 번째만 아님)
   - 화면에 무엇이 있는지 간단한 텍스트 요약 제공 (예: "Showing 3 layout options for the homepage")
   - 터미널에서 응답 요청: "Take a look and let me know what you think. Click to select an option if you'd like."

3. **다음 턴에** — 사용자가 터미널에서 응답한 후:
   - 존재한다면 `$STATE_DIR/events` 읽기 — 사용자의 브라우저 인터랙션 (클릭, 선택)을 JSON 라인으로 담음
   - 사용자의 터미널 텍스트와 머지하여 전체 그림 얻기
   - 터미널 메시지가 주요 피드백; `state_dir/events`가 구조화된 인터랙션 데이터 제공

4. **반복 또는 진행** — 피드백이 현재 화면을 변경하면, 새 파일 작성 (예: `layout-v2.html`). 현재 단계가 검증될 때만 다음 질문으로 이동.

5. **터미널로 돌아갈 때 unload** — 다음 단계가 브라우저 불필요할 때 (예: 명확화 질문, tradeoff 논의), stale 콘텐츠 클리어를 위해 대기 화면 push:

   ```html
   <!-- filename: waiting.html (or waiting-2.html, etc.) -->
   <div style="display:flex;align-items:center;justify-content:center;min-height:60vh">
     <p class="subtitle">Continuing in terminal...</p>
   </div>
   ```

   대화가 진행됐는데 사용자가 해결된 선택을 멍하니 보는 것을 막음. 다음 시각적 질문이 나오면, 평소처럼 새 콘텐츠 파일 push.

6. 완료까지 반복.

## 콘텐츠 Fragment 작성

페이지 안에 들어가는 콘텐츠만 작성. 서버가 자동으로 frame 템플릿에 wrap (헤더, 테마 CSS, 선택 indicator, 모든 인터랙티브 인프라).

**최소 예시:**

```html
<h2>Which layout works better?</h2>
<p class="subtitle">Consider readability and visual hierarchy</p>

<div class="options">
  <div class="option" data-choice="a" onclick="toggleSelect(this)">
    <div class="letter">A</div>
    <div class="content">
      <h3>Single Column</h3>
      <p>Clean, focused reading experience</p>
    </div>
  </div>
  <div class="option" data-choice="b" onclick="toggleSelect(this)">
    <div class="letter">B</div>
    <div class="content">
      <h3>Two Column</h3>
      <p>Sidebar navigation with main content</p>
    </div>
  </div>
</div>
```

그게 다입니다. `<html>` 없음, CSS 없음, `<script>` 태그 불필요. 서버가 모두 제공.

## 사용 가능한 CSS 클래스

frame 템플릿이 콘텐츠를 위해 이 CSS 클래스 제공:

### Options (A/B/C 선택)

```html
<div class="options">
  <div class="option" data-choice="a" onclick="toggleSelect(this)">
    <div class="letter">A</div>
    <div class="content">
      <h3>Title</h3>
      <p>Description</p>
    </div>
  </div>
</div>
```

**Multi-select:** 컨테이너에 `data-multiselect` 추가하여 사용자가 여러 옵션 선택 가능. 각 클릭이 항목 토글. indicator 바가 카운트 표시.

```html
<div class="options" data-multiselect>
  <!-- same option markup — users can select/deselect multiple -->
</div>
```

### Cards (시각적 design)

```html
<div class="cards">
  <div class="card" data-choice="design1" onclick="toggleSelect(this)">
    <div class="card-image"><!-- mockup content --></div>
    <div class="card-body">
      <h3>Name</h3>
      <p>Description</p>
    </div>
  </div>
</div>
```

### Mockup 컨테이너

```html
<div class="mockup">
  <div class="mockup-header">Preview: Dashboard Layout</div>
  <div class="mockup-body"><!-- your mockup HTML --></div>
</div>
```

### Split view (나란히)

```html
<div class="split">
  <div class="mockup"><!-- left --></div>
  <div class="mockup"><!-- right --></div>
</div>
```

### Pros/Cons

```html
<div class="pros-cons">
  <div class="pros"><h4>Pros</h4><ul><li>Benefit</li></ul></div>
  <div class="cons"><h4>Cons</h4><ul><li>Drawback</li></ul></div>
</div>
```

### Mock 요소 (와이어프레임 빌딩 블록)

```html
<div class="mock-nav">Logo | Home | About | Contact</div>
<div style="display: flex;">
  <div class="mock-sidebar">Navigation</div>
  <div class="mock-content">Main content area</div>
</div>
<button class="mock-button">Action Button</button>
<input class="mock-input" placeholder="Input field">
<div class="placeholder">Placeholder area</div>
```

### 타이포그래피와 섹션

- `h2` — 페이지 제목
- `h3` — 섹션 헤딩
- `.subtitle` — 제목 아래 secondary 텍스트
- `.section` — 아래 마진이 있는 콘텐츠 블록
- `.label` — 작은 대문자 라벨 텍스트

## 브라우저 이벤트 형식

사용자가 브라우저에서 옵션 클릭 시, 인터랙션이 `$STATE_DIR/events`에 기록됨 (라인당 한 JSON 객체). 새 화면 push 시 파일 자동 클리어.

```jsonl
{"type":"click","choice":"a","text":"Option A - Simple Layout","timestamp":1706000101}
{"type":"click","choice":"c","text":"Option C - Complex Grid","timestamp":1706000108}
{"type":"click","choice":"b","text":"Option B - Hybrid","timestamp":1706000115}
```

전체 이벤트 스트림이 사용자의 탐색 경로 표시 — 결정 전에 여러 옵션 클릭 가능. 마지막 `choice` 이벤트가 일반적으로 최종 선택지만, 클릭 패턴이 묻을 가치 있는 망설임이나 선호 드러낼 수 있음.

`$STATE_DIR/events`가 존재하지 않으면, 사용자가 브라우저와 인터랙트 안 함 — 그들의 터미널 텍스트만 사용.

## Design 팁

- **질문에 fidelity 맞추기** — 레이아웃 질문에는 와이어프레임, 마무리 질문에는 마무리
- **각 페이지에 질문 설명** — "Pick one"이 아니라 "Which layout feels more professional?"
- **진행 전에 반복** — 피드백이 현재 화면 변경하면, 새 버전 작성
- **화면당 2-4 옵션 max**
- **중요할 때 실제 콘텐츠 사용** — 사진 포트폴리오에 실제 이미지 (Unsplash) 사용. Placeholder 콘텐츠가 design 이슈 가림.
- **Mockup 단순하게 유지** — 픽셀 완벽 design이 아니라 레이아웃과 구조에 집중

## 파일 명명

- 시맨틱 이름 사용: `platform.html`, `visual-style.html`, `layout.html`
- 파일명 재사용 안 함 — 각 화면은 새 파일이어야 함
- 반복용: `layout-v2.html`, `layout-v3.html` 같은 버전 suffix 추가
- 서버가 수정 시간으로 가장 새 파일 서빙

## 정리

```bash
scripts/stop-server.sh $SESSION_DIR
```

세션이 `--project-dir` 사용했다면, mockup 파일이 나중 참조를 위해 `.superpowers/brainstorm/`에 영속. `/tmp` 세션만 stop 시 삭제.

## 참조

- Frame 템플릿 (CSS 참조): `scripts/frame-template.html`
- 헬퍼 스크립트 (클라이언트 측): `scripts/helper.js`
