# Claude Code를 위한 크로스 플랫폼 Polyglot Hook

Claude Code plugin은 Windows, macOS, Linux에서 동작하는 hook이 필요합니다. 이 문서는 이를 가능하게 하는 polyglot wrapper 기법을 설명합니다.

## 문제

Claude Code는 시스템의 default 셸을 통해 hook 명령을 실행합니다:
- **Windows**: CMD.exe
- **macOS/Linux**: bash 또는 sh

이는 여러 도전을 만듭니다:

1. **스크립트 실행**: Windows CMD는 `.sh` 파일을 직접 실행할 수 없음 - 텍스트 에디터에서 열려고 함
2. **경로 형식**: Windows는 백슬래시 사용 (`C:\path`), Unix는 슬래시 (`/path`)
3. **환경 변수**: `$VAR` 문법은 CMD에서 동작 안 함
4. **PATH에 `bash` 없음**: Git Bash가 설치되어 있어도, CMD가 실행될 때 `bash`는 PATH에 없음

## 해법: Polyglot `.cmd` Wrapper

polyglot 스크립트는 여러 언어에서 동시에 유효한 문법입니다. 우리의 wrapper는 CMD와 bash 둘 다에서 유효:

```cmd
: << 'CMDBLOCK'
@echo off
"C:\Program Files\Git\bin\bash.exe" -l -c "\"$(cygpath -u \"$CLAUDE_PLUGIN_ROOT\")/hooks/session-start.sh\""
exit /b
CMDBLOCK

# Unix shell runs from here
"${CLAUDE_PLUGIN_ROOT}/hooks/session-start.sh"
```

### 동작 방식

#### Windows (CMD.exe)에서

1. `: << 'CMDBLOCK'` - CMD가 `:`를 라벨로 봄 (`:label` 처럼) 그리고 `<< 'CMDBLOCK'` 무시
2. `@echo off` - 명령 echoing 억제
3. bash.exe 명령이 다음과 함께 실행:
   - `-l` (login shell) - Unix 유틸리티가 있는 적절한 PATH를 얻기 위해
   - `cygpath -u`가 Windows 경로를 Unix 형식으로 변환 (`C:\foo` → `/c/foo`)
4. `exit /b` - 배치 스크립트 종료, CMD를 여기서 멈춤
5. `CMDBLOCK` 이후의 모든 것은 CMD에 도달하지 않음

#### Unix (bash/sh)에서

1. `: << 'CMDBLOCK'` - `:`은 no-op, `<< 'CMDBLOCK'`이 heredoc 시작
2. `CMDBLOCK`까지의 모든 것은 heredoc에 의해 소비됨 (무시)
3. `# Unix shell runs from here` - 주석
4. 스크립트가 Unix 경로로 직접 실행됨

## 파일 구조

```
hooks/
├── hooks.json           # Points to the .cmd wrapper
├── session-start.cmd    # Polyglot wrapper (cross-platform entry point)
└── session-start.sh     # Actual hook logic (bash script)
```

### hooks.json

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|resume|clear|compact",
        "hooks": [
          {
            "type": "command",
            "command": "\"${CLAUDE_PLUGIN_ROOT}/hooks/session-start.cmd\""
          }
        ]
      }
    ]
  }
}
```

Note: `${CLAUDE_PLUGIN_ROOT}`가 Windows에서 공백을 포함할 수 있으므로(예: `C:\Program Files\...`) 경로는 따옴표로 감싸야 합니다.

## 요구사항

### Windows
- **Git for Windows**가 설치되어야 함 (`bash.exe`와 `cygpath` 제공)
- Default 설치 경로: `C:\Program Files\Git\bin\bash.exe`
- Git이 다른 곳에 설치되어 있다면, wrapper 수정 필요

### Unix (macOS/Linux)
- 표준 bash 또는 sh 셸
- `.cmd` 파일은 실행 권한이 있어야 함 (`chmod +x`)

## 크로스 플랫폼 Hook 스크립트 작성

실제 hook 로직은 `.sh` 파일에 들어갑니다. Windows에서 (Git Bash를 통해) 동작하도록 보장하려면:

### Do:
- 가능할 때 순수 bash 빌트인 사용
- 백틱 대신 `$(command)` 사용
- 모든 변수 확장을 따옴표로 감싸기: `"$VAR"`
- 출력에 `printf` 또는 here-doc 사용

### Avoid:
- PATH에 없을 수 있는 외부 명령 (sed, awk, grep)
- 사용해야 한다면, Git Bash에서 사용 가능하지만 PATH가 셋업되어 있는지 보장 (`bash -l` 사용)

### 예시: sed/awk 없이 JSON 이스케이핑

이 대신:
```bash
escaped=$(echo "$content" | sed 's/\\/\\\\/g' | sed 's/"/\\"/g' | awk '{printf "%s\\n", $0}')
```

순수 bash 사용:
```bash
escape_for_json() {
    local input="$1"
    local output=""
    local i char
    for (( i=0; i<${#input}; i++ )); do
        char="${input:$i:1}"
        case "$char" in
            $'\\') output+='\\' ;;
            '"') output+='\"' ;;
            $'\n') output+='\n' ;;
            $'\r') output+='\r' ;;
            $'\t') output+='\t' ;;
            *) output+="$char" ;;
        esac
    done
    printf '%s' "$output"
}
```

## 재사용 가능한 Wrapper 패턴

여러 hook이 있는 plugin에 대해, 스크립트 이름을 인자로 받는 generic wrapper를 만들 수 있습니다:

### run-hook.cmd
```cmd
: << 'CMDBLOCK'
@echo off
set "SCRIPT_DIR=%~dp0"
set "SCRIPT_NAME=%~1"
"C:\Program Files\Git\bin\bash.exe" -l -c "cd \"$(cygpath -u \"%SCRIPT_DIR%\")\" && \"./%SCRIPT_NAME%\""
exit /b
CMDBLOCK

# Unix shell runs from here
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SCRIPT_NAME="$1"
shift
"${SCRIPT_DIR}/${SCRIPT_NAME}" "$@"
```

### 재사용 가능한 wrapper를 사용하는 hooks.json
```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup",
        "hooks": [
          {
            "type": "command",
            "command": "\"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd\" session-start.sh"
          }
        ]
      }
    ],
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "\"${CLAUDE_PLUGIN_ROOT}/hooks/run-hook.cmd\" validate-bash.sh"
          }
        ]
      }
    ]
  }
}
```

## 트러블슈팅

### "bash is not recognized"
CMD가 bash를 찾을 수 없음. wrapper는 전체 경로 `C:\Program Files\Git\bin\bash.exe` 사용. Git이 다른 곳에 설치되어 있다면, 경로 업데이트.

### "cygpath: command not found" 또는 "dirname: command not found"
Bash가 login shell로 실행되지 않음. `-l` 플래그가 사용되는지 보장.

### 경로에 이상한 `\/`이 있음
`${CLAUDE_PLUGIN_ROOT}`가 백슬래시로 끝나는 Windows 경로로 확장된 후, `/hooks/...`가 추가됨. 전체 경로를 변환하기 위해 `cygpath` 사용.

### 스크립트가 실행되지 않고 텍스트 에디터에서 열림
hooks.json이 `.sh` 파일을 직접 가리킴. 대신 `.cmd` wrapper를 가리키게.

### 터미널에서는 동작하지만 hook으로는 안 됨
Claude Code가 hook을 다르게 실행할 수 있음. hook 환경을 시뮬레이션해 테스트:
```powershell
$env:CLAUDE_PLUGIN_ROOT = "C:\path\to\plugin"
cmd /c "C:\path\to\plugin\hooks\session-start.cmd"
```

## 관련 이슈

- [anthropics/claude-code#9758](https://github.com/anthropics/claude-code/issues/9758) - Windows에서 .sh 스크립트가 에디터에서 열림
- [anthropics/claude-code#3417](https://github.com/anthropics/claude-code/issues/3417) - Windows에서 hook이 동작 안 함
- [anthropics/claude-code#6023](https://github.com/anthropics/claude-code/issues/6023) - CLAUDE_PROJECT_DIR을 찾을 수 없음
