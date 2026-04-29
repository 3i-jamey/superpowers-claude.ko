# Go Fractals CLI - Implementation Plan

`superpowers-extended-cc:subagent-driven-development` 스킬을 사용해 이 plan을 실행하세요.

## Context

ASCII fractal을 생성하는 CLI 도구를 빌드. 전체 spec은 `design.md` 참조.

## Tasks

### Task 1: 프로젝트 셋업

Go module과 디렉토리 구조 생성.

**Do:**
- 모듈 이름 `github.com/superpowers-test/fractals`로 `go.mod` 초기화
- 디렉토리 구조 생성: `cmd/fractals/`, `internal/sierpinski/`, `internal/mandelbrot/`, `internal/cli/`
- "fractals cli"를 출력하는 최소 `cmd/fractals/main.go` 생성
- `github.com/spf13/cobra` 의존성 추가

**Verify:**
- `go build ./cmd/fractals` 성공
- `./fractals`가 "fractals cli" 출력

---

### Task 2: 도움말이 있는 CLI 프레임워크

도움말 출력이 있는 Cobra root command 셋업.

**Do:**
- root command가 있는 `internal/cli/root.go` 생성
- 사용 가능한 subcommand를 보여주는 도움말 텍스트 구성
- root command를 `main.go`에 연결

**Verify:**
- `./fractals --help`가 사용 가능한 명령으로 "sierpinski"와 "mandelbrot"이 나열된 사용법을 보여줌
- `./fractals` (인자 없음)가 도움말을 보여줌

---

### Task 3: Sierpinski 알고리즘

Sierpinski triangle 생성 알고리즘 구현.

**Do:**
- `internal/sierpinski/sierpinski.go` 생성
- triangle의 라인을 반환하는 `Generate(size, depth int, char rune) []string` 구현
- 재귀적 midpoint subdivision 알고리즘 사용
- 테스트가 있는 `internal/sierpinski/sierpinski_test.go` 생성:
  - 작은 triangle (size=4, depth=2)이 예상 출력과 일치
  - Size=1이 단일 문자 반환
  - Depth=0이 채워진 triangle 반환

**Verify:**
- `go test ./internal/sierpinski/...` 통과

---

### Task 4: Sierpinski CLI 통합

Sierpinski 알고리즘을 CLI subcommand에 연결.

**Do:**
- `sierpinski` subcommand가 있는 `internal/cli/sierpinski.go` 생성
- 플래그 추가: `--size` (default 32), `--depth` (default 5), `--char` (default '*')
- `sierpinski.Generate()`를 호출하고 결과를 stdout에 출력

**Verify:**
- `./fractals sierpinski`가 triangle 출력
- `./fractals sierpinski --size 16 --depth 3`이 더 작은 triangle 출력
- `./fractals sierpinski --help`가 플래그 문서 표시

---

### Task 5: Mandelbrot 알고리즘

Mandelbrot set ASCII 렌더러 구현.

**Do:**
- `internal/mandelbrot/mandelbrot.go` 생성
- `Render(width, height, maxIter int, char string) []string` 구현
- 복소 평면 영역(-2.5 ~ 1.0 real, -1.0 ~ 1.0 imaginary)을 출력 차원에 매핑
- 반복 카운트를 문자 그라디언트 " .:-=+*#%@"에 매핑 (또는 제공된 경우 단일 문자)
- 테스트가 있는 `internal/mandelbrot/mandelbrot_test.go` 생성:
  - 출력 차원이 요청된 width/height와 일치
  - set 안의 알려진 점 (0,0)이 max-iteration 문자에 매핑
  - set 밖의 알려진 점 (2,0)이 low-iteration 문자에 매핑

**Verify:**
- `go test ./internal/mandelbrot/...` 통과

---

### Task 6: Mandelbrot CLI 통합

Mandelbrot 알고리즘을 CLI subcommand에 연결.

**Do:**
- `mandelbrot` subcommand가 있는 `internal/cli/mandelbrot.go` 생성
- 플래그 추가: `--width` (default 80), `--height` (default 24), `--iterations` (default 100), `--char` (default "")
- `mandelbrot.Render()`를 호출하고 결과를 stdout에 출력

**Verify:**
- `./fractals mandelbrot`가 식별 가능한 Mandelbrot set 출력
- `./fractals mandelbrot --width 40 --height 12`가 더 작은 버전 출력
- `./fractals mandelbrot --help`가 플래그 문서 표시

---

### Task 7: 문자 셋 구성

`--char` 플래그가 두 명령에서 일관되게 동작하는지 보장.

**Do:**
- Sierpinski의 `--char` 플래그가 알고리즘에 문자를 전달하는지 검증
- Mandelbrot에서 `--char`는 그라디언트 대신 단일 문자를 사용해야 함
- 커스텀 문자 출력에 대한 테스트 추가

**Verify:**
- `./fractals sierpinski --char '#'`이 '#' 문자 사용
- `./fractals mandelbrot --char '.'`가 모든 채워진 점에 '.' 사용
- 테스트 통과

---

### Task 8: 입력 검증과 에러 처리

잘못된 입력에 대한 검증 추가.

**Do:**
- Sierpinski: size > 0, depth >= 0이어야 함
- Mandelbrot: width/height > 0, iterations > 0이어야 함
- 잘못된 입력에 대해 명확한 에러 메시지 반환
- 에러 케이스에 대한 테스트 추가

**Verify:**
- `./fractals sierpinski --size 0`이 에러를 출력하고 0이 아닌 코드로 종료
- `./fractals mandelbrot --width -1`이 에러를 출력하고 0이 아닌 코드로 종료
- 에러 메시지가 명확하고 도움이 됨

---

### Task 9: 통합 테스트

CLI를 호출하는 통합 테스트 추가.

**Do:**
- `cmd/fractals/main_test.go` 또는 `test/integration_test.go` 생성
- 두 명령 모두에 대한 전체 CLI 호출 테스트
- 출력 형식과 종료 코드 검증
- 에러 케이스가 0이 아닌 종료를 반환하는지 테스트

**Verify:**
- 통합 테스트를 포함한 모든 테스트가 `go test ./...`로 통과

---

### Task 10: README

사용법과 예제 문서화.

**Do:**
- `README.md` 생성:
  - 프로젝트 설명
  - 설치: `go install ./cmd/fractals`
  - 두 명령 모두에 대한 사용 예제
  - 예제 출력 (작은 샘플)

**Verify:**
- README가 도구를 정확히 설명
- README의 예제가 실제로 동작
