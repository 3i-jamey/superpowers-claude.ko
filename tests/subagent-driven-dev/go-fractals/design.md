# Go Fractals CLI - Design

## 개요

ASCII 아트 fractal을 생성하는 커맨드라인 도구. 두 종류의 fractal을 지원하며 출력을 구성할 수 있습니다.

## 사용법

```bash
# Sierpinski triangle
fractals sierpinski --size 32 --depth 5

# Mandelbrot set
fractals mandelbrot --width 80 --height 24 --iterations 100

# Custom character
fractals sierpinski --size 16 --char '#'

# Help
fractals --help
fractals sierpinski --help
```

## Commands

### `sierpinski`

재귀 분할로 Sierpinski triangle을 생성합니다.

Flags:
- `--size` (default: 32) - 문자 단위 삼각형 밑변 너비
- `--depth` (default: 5) - 재귀 깊이
- `--char` (default: '*') - 채워진 점에 사용할 문자

Output: 한 행씩 stdout에 출력되는 삼각형.

### `mandelbrot`

Mandelbrot set을 ASCII 아트로 렌더링합니다. 반복 횟수를 문자에 매핑합니다.

Flags:
- `--width` (default: 80) - 출력 너비 (문자)
- `--height` (default: 24) - 출력 높이 (문자)
- `--iterations` (default: 100) - 탈출 계산을 위한 최대 반복 수
- `--char` (default: gradient) - 단일 문자, 또는 그라디언트 " .:-=+*#%@"를 위해 생략

Output: stdout에 출력되는 직사각형.

## Architecture

```
cmd/
  fractals/
    main.go           # Entry point, CLI setup
internal/
  sierpinski/
    sierpinski.go     # Algorithm
    sierpinski_test.go
  mandelbrot/
    mandelbrot.go     # Algorithm
    mandelbrot_test.go
  cli/
    root.go           # Root command, help
    sierpinski.go     # Sierpinski subcommand
    mandelbrot.go     # Mandelbrot subcommand
```

## Dependencies

- Go 1.21+
- CLI에는 `github.com/spf13/cobra`

## 수락 기준

1. `fractals --help`가 사용법을 보여 줌
2. `fractals sierpinski`가 식별 가능한 삼각형을 출력
3. `fractals mandelbrot`가 식별 가능한 Mandelbrot set을 출력
4. `--size`, `--width`, `--height`, `--depth`, `--iterations` flag가 동작
5. `--char`가 출력 문자를 커스터마이즈
6. 잘못된 입력이 명확한 에러 메시지를 생성
7. 모든 테스트 통과
