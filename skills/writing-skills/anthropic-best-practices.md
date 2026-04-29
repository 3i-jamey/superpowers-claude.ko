# Skill 작성 모범 사례

> Claude가 발견하고 성공적으로 사용할 수 있는 효과적인 Skill을 작성하는 방법을 배우세요.

좋은 Skill은 간결하고, 잘 구조화되어 있으며, 실제 사용으로 테스트되어 있습니다. 이 가이드는 Claude가 효과적으로 발견하고 사용할 수 있는 Skill을 작성하는 데 도움이 되는 실용적 작성 결정을 제공합니다.

Skill이 어떻게 작동하는지에 대한 개념적 배경은 [Skills 개요](/en/docs/agents-and-tools/agent-skills/overview)를 참조하세요.

## 핵심 원칙

### 간결함이 핵심

[컨텍스트 윈도우](https://platform.claude.com/docs/en/build-with-claude/context-windows)는 공공재입니다. Skill은 다음을 포함하여 Claude가 알아야 할 모든 것과 컨텍스트 윈도우를 공유합니다:

* 시스템 프롬프트
* 대화 히스토리
* 다른 Skill의 메타데이터
* 실제 요청

Skill의 모든 토큰이 즉각적인 비용을 가지는 것은 아닙니다. 시작 시, 모든 Skill의 메타데이터(name과 description)만 사전 로드됩니다. Claude는 Skill이 관련이 있게 될 때만 SKILL.md를 읽고, 필요할 때만 추가 파일을 읽습니다. 그러나, SKILL.md에서 간결함은 여전히 중요합니다: Claude가 그것을 로드하면, 모든 토큰이 대화 히스토리와 다른 컨텍스트와 경쟁합니다.

**기본 가정**: Claude는 이미 매우 똑똑합니다

Claude가 이미 가지고 있지 않은 컨텍스트만 추가하세요. 각 정보 조각에 도전:

* "Claude가 정말 이 설명이 필요한가?"
* "Claude가 이것을 안다고 가정할 수 있는가?"
* "이 단락이 토큰 비용을 정당화하는가?"

**좋은 예: 간결** (대략 50토큰):

````markdown  theme={null}
## PDF 텍스트 추출

텍스트 추출에 pdfplumber 사용:

```python
import pdfplumber

with pdfplumber.open("file.pdf") as pdf:
    text = pdf.pages[0].extract_text()
```
````

**나쁜 예: 너무 장황** (대략 150토큰):

```markdown  theme={null}
## PDF 텍스트 추출

PDF (Portable Document Format) 파일은 텍스트, 이미지, 다른 콘텐츠를 포함하는
일반적인 파일 형식입니다. PDF에서 텍스트를 추출하려면, 라이브러리를
사용해야 합니다. PDF 처리에 사용 가능한 많은 라이브러리가 있지만,
사용하기 쉽고 대부분의 경우를 잘 처리하기 때문에 pdfplumber를 권장합니다.
먼저, pip을 사용해 설치해야 합니다. 그 다음 아래 코드를 사용할 수 있습니다...
```

간결한 버전은 Claude가 PDF가 무엇이고 라이브러리가 어떻게 작동하는지 안다고 가정합니다.

### 적절한 자유도 설정

작업의 fragility와 변동성에 specificity의 수준을 맞추세요.

**높은 자유도** (텍스트 기반 지시):

언제 사용:

* 여러 접근법이 유효
* 결정이 컨텍스트에 의존
* heuristic이 접근법을 안내

예시:

```markdown  theme={null}
## 코드 리뷰 프로세스

1. 코드 구조와 조직 분석
2. 잠재적 버그 또는 엣지 케이스 체크
3. 가독성과 유지보수성 개선 제안
4. 프로젝트 컨벤션 준수 검증
```

**중간 자유도** (parameter가 있는 의사 코드 또는 스크립트):

언제 사용:

* 선호되는 패턴이 존재
* 일부 변동이 허용 가능
* 설정이 동작에 영향

예시:

````markdown  theme={null}
## 보고서 생성

이 템플릿을 사용하고 필요에 따라 커스터마이즈:

```python
def generate_report(data, format="markdown", include_charts=True):
    # 데이터 처리
    # 지정된 형식으로 출력 생성
    # 선택적으로 시각화 포함
```
````

**낮은 자유도** (특정 스크립트, parameter가 적거나 없음):

언제 사용:

* 작업이 fragile하고 오류가 발생하기 쉬움
* 일관성이 중요
* 특정 시퀀스가 따라야 함

예시:

````markdown  theme={null}
## 데이터베이스 마이그레이션

정확히 이 스크립트 실행:

```bash
python scripts/migrate.py --verify --backup
```

명령을 수정하거나 추가 플래그를 추가하지 마세요.
````

**비유**: Claude를 경로를 탐색하는 로봇이라고 생각:

* **양쪽에 절벽이 있는 좁은 다리**: 앞으로 가는 안전한 길이 하나뿐. 특정 가드레일과 정확한 지시 제공 (낮은 자유도). 예시: 정확한 시퀀스로 실행해야 하는 데이터베이스 마이그레이션.
* **위험이 없는 열린 들판**: 많은 경로가 성공으로 이어짐. 일반 방향을 주고 Claude가 최선의 경로를 찾도록 신뢰 (높은 자유도). 예시: 컨텍스트가 최선의 접근법을 결정하는 코드 리뷰.

### 사용할 모든 모델로 테스트

Skill은 모델에 추가로 작용하므로, 효과는 기본 모델에 의존합니다. 사용할 계획인 모든 모델로 Skill을 테스트하세요.

**모델별 테스트 고려사항**:

* **Claude Haiku** (빠르고 경제적): Skill이 충분한 가이드를 제공하는가?
* **Claude Sonnet** (균형): Skill이 명확하고 효율적인가?
* **Claude Opus** (강력한 추론): Skill이 과도한 설명을 피하는가?

Opus에 완벽하게 작동하는 것이 Haiku에 더 자세한 내용이 필요할 수 있습니다. 여러 모델에서 Skill을 사용할 계획이라면, 그들 모두에 잘 작동하는 지시를 목표로 하세요.

## Skill 구조

<Note>
  **YAML Frontmatter**: SKILL.md frontmatter는 두 필드가 필요합니다:

  * `name` - Skill의 사람이 읽을 수 있는 이름 (최대 64자)
  * `description` - Skill이 무엇을 하고 언제 사용할지의 한 줄 설명 (최대 1024자)

  완전한 Skill 구조 세부사항은 [Skills 개요](/en/docs/agents-and-tools/agent-skills/overview#skill-structure) 참조.
</Note>

### 명명 규칙

일관된 명명 패턴을 사용해 Skill을 참조하고 논의하기 쉽게 만드세요. Skill이 제공하는 활동 또는 능력을 명확하게 설명하므로 Skill 이름에 **gerund 형식** (verb + -ing)을 사용하길 권장합니다.

**좋은 명명 예시 (gerund 형식)**:

* "Processing PDFs"
* "Analyzing spreadsheets"
* "Managing databases"
* "Testing code"
* "Writing documentation"

**받아들일 수 있는 대안**:

* 명사구: "PDF Processing", "Spreadsheet Analysis"
* 액션 지향: "Process PDFs", "Analyze Spreadsheets"

**피하라**:

* 모호한 이름: "Helper", "Utils", "Tools"
* 너무 일반적: "Documents", "Data", "Files"
* skill 컬렉션 내의 일관되지 않은 패턴

일관된 명명은:

* 문서와 대화에서 Skill을 참조
* 한눈에 Skill이 무엇을 하는지 이해
* 여러 Skill을 조직하고 검색
* 전문적이고 일관된 skill 라이브러리 유지

### 효과적인 description 작성

`description` 필드는 Skill 발견을 가능하게 하며 Skill이 무엇을 하고 언제 사용할지 둘 다 포함해야 합니다.

<Warning>
  **항상 3인칭으로 작성**. description은 시스템 프롬프트에 주입되며, 일관되지 않은 시점은 발견 문제를 일으킬 수 있습니다.

  * **Good:** "Processes Excel files and generates reports"
  * **Avoid:** "I can help you process Excel files"
  * **Avoid:** "You can use this to process Excel files"
</Warning>

**구체적이고 핵심 용어를 포함**. Skill이 무엇을 하는지와 언제 사용할 특정 트리거/컨텍스트 둘 다 포함.

각 Skill은 정확히 하나의 description 필드를 가집니다. description은 skill 선택에 중요합니다: Claude는 잠재적으로 100개 이상의 사용 가능한 Skill에서 올바른 Skill을 선택하기 위해 그것을 사용합니다. description은 Claude가 이 Skill을 언제 선택할지 알 수 있도록 충분한 세부사항을 제공해야 하며, 나머지 SKILL.md는 구현 세부사항을 제공합니다.

효과적인 예시:

**PDF Processing skill:**

```yaml  theme={null}
description: Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
```

**Excel Analysis skill:**

```yaml  theme={null}
description: Analyze Excel spreadsheets, create pivot tables, generate charts. Use when analyzing Excel files, spreadsheets, tabular data, or .xlsx files.
```

**Git Commit Helper skill:**

```yaml  theme={null}
description: Generate descriptive commit messages by analyzing git diffs. Use when the user asks for help writing commit messages or reviewing staged changes.
```

다음과 같은 모호한 description은 피하라:

```yaml  theme={null}
description: Helps with documents
```

```yaml  theme={null}
description: Processes data
```

```yaml  theme={null}
description: Does stuff with files
```

### 점진적 공개 패턴

SKILL.md는 onboarding 가이드의 목차처럼 필요할 때 자세한 자료로 Claude를 가리키는 개요로 작용합니다. 점진적 공개가 어떻게 작동하는지 설명은 개요의 [How Skills work](/en/docs/agents-and-tools/agent-skills/overview#how-skills-work)를 참조.

**실용적 가이드:**

* 최적의 성능을 위해 SKILL.md 본문을 500줄 미만으로 유지
* 이 한도에 접근할 때 콘텐츠를 별도 파일로 분할
* 지시, 코드, 리소스를 효과적으로 조직하기 위해 아래 패턴을 사용

#### 시각적 개요: 단순에서 복잡으로

기본 Skill은 메타데이터와 지시를 포함하는 SKILL.md 파일만으로 시작합니다:

<img src="https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-simple-file.png?fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=87782ff239b297d9a9e8e1b72ed72db9" alt="Simple SKILL.md file showing YAML frontmatter and markdown body" data-og-width="2048" width="2048" data-og-height="1153" height="1153" data-path="images/agent-skills-simple-file.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-simple-file.png?w=280&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=c61cc33b6f5855809907f7fda94cd80e 280w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-simple-file.png?w=560&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=90d2c0c1c76b36e8d485f49e0810dbfd 560w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-simple-file.png?w=840&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=ad17d231ac7b0bea7e5b4d58fb4aeabb 840w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-simple-file.png?w=1100&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=f5d0a7a3c668435bb0aee9a3a8f8c329 1100w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-simple-file.png?w=1650&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=0e927c1af9de5799cfe557d12249f6e6 1650w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-simple-file.png?w=2500&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=46bbb1a51dd4c8202a470ac8c80a893d 2500w" />

Skill이 성장함에 따라, Claude가 필요할 때만 로드하는 추가 콘텐츠를 번들할 수 있습니다:

<img src="https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-bundling-content.png?fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=a5e0aa41e3d53985a7e3e43668a33ea3" alt="Bundling additional reference files like reference.md and forms.md." data-og-width="2048" width="2048" data-og-height="1327" height="1327" data-path="images/agent-skills-bundling-content.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-bundling-content.png?w=280&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=f8a0e73783e99b4a643d79eac86b70a2 280w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-bundling-content.png?w=560&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=dc510a2a9d3f14359416b706f067904a 560w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-bundling-content.png?w=840&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=82cd6286c966303f7dd914c28170e385 840w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-bundling-content.png?w=1100&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=56f3be36c77e4fe4b523df209a6824c6 1100w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-bundling-content.png?w=1650&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=d22b5161b2075656417d56f41a74f3dd 1650w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-bundling-content.png?w=2500&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=3dd4bdd6850ffcc96c6c45fcb0acd6eb 2500w" />

완전한 Skill 디렉토리 구조는 다음과 같이 보일 수 있습니다:

```
pdf/
├── SKILL.md              # 주 지시 (트리거될 때 로드)
├── FORMS.md              # 폼 채우기 가이드 (필요할 때 로드)
├── reference.md          # API 참조 (필요할 때 로드)
├── examples.md           # 사용 예시 (필요할 때 로드)
└── scripts/
    ├── analyze_form.py   # 유틸리티 스크립트 (실행, 로드 아님)
    ├── fill_form.py      # 폼 채우기 스크립트
    └── validate.py       # 검증 스크립트
```

#### 패턴 1: 참조가 있는 고수준 가이드

````markdown  theme={null}
---
name: PDF Processing
description: Extracts text and tables from PDF files, fills forms, and merges documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
---

# PDF Processing

## Quick start

pdfplumber로 텍스트 추출:
```python
import pdfplumber
with pdfplumber.open("file.pdf") as pdf:
    text = pdf.pages[0].extract_text()
```

## 고급 기능

**Form filling**: 완전한 가이드는 [FORMS.md](FORMS.md) 참조
**API 참조**: 모든 메서드는 [REFERENCE.md](REFERENCE.md) 참조
**Examples**: 일반 패턴은 [EXAMPLES.md](EXAMPLES.md) 참조
````

Claude는 필요할 때만 FORMS.md, REFERENCE.md, 또는 EXAMPLES.md를 로드합니다.

#### 패턴 2: 도메인별 조직

여러 도메인이 있는 Skill의 경우, 관련 없는 컨텍스트를 로드하는 것을 피하기 위해 도메인별로 콘텐츠를 조직하세요. 사용자가 sales 메트릭에 대해 물을 때, Claude는 finance 또는 marketing 데이터가 아닌 sales 관련 스키마만 읽으면 됩니다. 이는 토큰 사용을 낮게 유지하고 컨텍스트를 집중시킵니다.

```
bigquery-skill/
├── SKILL.md (개요와 탐색)
└── reference/
    ├── finance.md (revenue, billing 메트릭)
    ├── sales.md (opportunities, pipeline)
    ├── product.md (API 사용, 기능)
    └── marketing.md (campaigns, attribution)
```

````markdown SKILL.md theme={null}
# BigQuery 데이터 분석

## 사용 가능한 데이터셋

**Finance**: Revenue, ARR, billing → [reference/finance.md](reference/finance.md) 참조
**Sales**: Opportunities, pipeline, accounts → [reference/sales.md](reference/sales.md) 참조
**Product**: API usage, features, adoption → [reference/product.md](reference/product.md) 참조
**Marketing**: Campaigns, attribution, email → [reference/marketing.md](reference/marketing.md) 참조

## 빠른 검색

grep으로 특정 메트릭 찾기:

```bash
grep -i "revenue" reference/finance.md
grep -i "pipeline" reference/sales.md
grep -i "api usage" reference/product.md
```
````

#### 패턴 3: 조건부 세부사항

기본 콘텐츠 표시, 고급 콘텐츠로 링크:

```markdown  theme={null}
# DOCX Processing

## 문서 생성

새 문서에 docx-js 사용. [DOCX-JS.md](DOCX-JS.md) 참조.

## 문서 편집

간단한 편집의 경우, XML을 직접 수정.

**추적 변경의 경우**: [REDLINING.md](REDLINING.md) 참조
**OOXML 세부사항의 경우**: [OOXML.md](OOXML.md) 참조
```

Claude는 사용자가 그 기능을 필요로 할 때만 REDLINING.md 또는 OOXML.md를 읽습니다.

### 깊게 중첩된 참조 피하기

Claude는 참조된 다른 파일에서 참조될 때 파일을 부분적으로 읽을 수 있습니다. 중첩된 참조를 만날 때, Claude는 전체 파일을 읽는 대신 콘텐츠를 미리보기 위해 `head -100` 같은 명령을 사용할 수 있어, 불완전한 정보를 초래합니다.

**SKILL.md에서 한 레벨 깊이로 참조 유지**. 모든 참조 파일은 SKILL.md에서 직접 링크해야 Claude가 필요할 때 완전한 파일을 읽도록 보장됩니다.

**나쁜 예: 너무 깊음**:

```markdown  theme={null}
# SKILL.md
[advanced.md](advanced.md) 참조...

# advanced.md
[details.md](details.md) 참조...

# details.md
여기 실제 정보가 있습니다...
```

**좋은 예: 한 레벨 깊이**:

```markdown  theme={null}
# SKILL.md

**기본 사용**: [SKILL.md의 지시]
**고급 기능**: [advanced.md](advanced.md) 참조
**API 참조**: [reference.md](reference.md) 참조
**Examples**: [examples.md](examples.md) 참조
```

### 더 긴 참조 파일을 목차로 구조화

100줄보다 긴 참조 파일의 경우, 상단에 목차를 포함하세요. 이는 부분 읽기로 미리보기할 때도 Claude가 사용 가능한 정보의 전체 범위를 볼 수 있도록 보장합니다.

**예시**:

```markdown  theme={null}
# API Reference

## Contents
- 인증과 설정
- 핵심 메서드 (create, read, update, delete)
- 고급 기능 (배치 작업, webhook)
- 오류 처리 패턴
- 코드 예시

## 인증과 설정
...

## 핵심 메서드
...
```

Claude는 그 다음 완전한 파일을 읽거나 필요에 따라 특정 섹션으로 점프할 수 있습니다.

이 파일시스템 기반 아키텍처가 점진적 공개를 어떻게 가능하게 하는지에 대한 세부사항은 아래의 Advanced 섹션의 [Runtime environment](#runtime-environment) 섹션을 참조.

## 워크플로우와 피드백 루프

### 복잡한 작업에 워크플로우 사용

복잡한 작업을 명확한 순차적 단계로 분할. 특히 복잡한 워크플로우의 경우, Claude가 응답에 복사하고 진행하면서 체크할 수 있는 체크리스트를 제공.

**예시 1: 연구 종합 워크플로우** (코드가 없는 Skill용):

````markdown  theme={null}
## 연구 종합 워크플로우

이 체크리스트를 복사하고 진행 상황을 추적:

```
연구 진행:
- [ ] Step 1: 모든 소스 문서 읽기
- [ ] Step 2: 핵심 주제 식별
- [ ] Step 3: 주장 교차 참조
- [ ] Step 4: 구조화된 요약 생성
- [ ] Step 5: 인용 검증
```

**Step 1: 모든 소스 문서 읽기**

`sources/` 디렉토리의 각 문서 검토. 주요 주장과 지원 증거를 메모.

**Step 2: 핵심 주제 식별**

소스 전반에 걸친 패턴을 찾기. 어떤 주제가 반복적으로 나타나는가? 소스가 어디서 동의하거나 동의하지 않는가?

**Step 3: 주장 교차 참조**

각 주요 주장에 대해, 소스 자료에 나타나는지 검증. 어떤 소스가 각 포인트를 지원하는지 메모.

**Step 4: 구조화된 요약 생성**

발견을 주제별로 조직. 포함:
- 주요 주장
- 소스에서의 지원 증거
- 충돌하는 관점 (있다면)

**Step 5: 인용 검증**

모든 주장이 올바른 소스 문서를 참조하는지 체크. 인용이 불완전하면, Step 3로 돌아가기.
````

이 예시는 워크플로우가 코드를 필요로 하지 않는 분석 작업에 어떻게 적용되는지 보여줍니다. 체크리스트 패턴은 어떤 복잡하고 다단계 프로세스에든 작동합니다.

**예시 2: PDF 폼 채우기 워크플로우** (코드가 있는 Skill용):

````markdown  theme={null}
## PDF 폼 채우기 워크플로우

이 체크리스트를 복사하고 완료할 때 항목 체크:

```
작업 진행:
- [ ] Step 1: 폼 분석 (analyze_form.py 실행)
- [ ] Step 2: 필드 매핑 생성 (fields.json 편집)
- [ ] Step 3: 매핑 검증 (validate_fields.py 실행)
- [ ] Step 4: 폼 채우기 (fill_form.py 실행)
- [ ] Step 5: 출력 검증 (verify_output.py 실행)
```

**Step 1: 폼 분석**

실행: `python scripts/analyze_form.py input.pdf`

이는 폼 필드와 그 위치를 추출, `fields.json`에 저장.

**Step 2: 필드 매핑 생성**

각 필드의 값을 추가하기 위해 `fields.json` 편집.

**Step 3: 매핑 검증**

실행: `python scripts/validate_fields.py fields.json`

계속하기 전에 검증 오류 수정.

**Step 4: 폼 채우기**

실행: `python scripts/fill_form.py input.pdf fields.json output.pdf`

**Step 5: 출력 검증**

실행: `python scripts/verify_output.py output.pdf`

검증이 실패하면, Step 2로 돌아가기.
````

명확한 단계는 Claude가 중요한 검증을 건너뛰는 것을 방지합니다. 체크리스트는 Claude와 당신 둘 다 다단계 워크플로우를 통한 진행을 추적하는 데 도움이 됩니다.

### 피드백 루프 구현

**일반 패턴**: 검증기 실행 → 오류 수정 → 반복

이 패턴은 출력 품질을 크게 개선합니다.

**예시 1: 스타일 가이드 준수** (코드가 없는 Skill용):

```markdown  theme={null}
## 콘텐츠 리뷰 프로세스

1. STYLE_GUIDE.md의 가이드를 따라 콘텐츠 초안 작성
2. 체크리스트에 대해 리뷰:
   - 용어 일관성 체크
   - 예시가 표준 형식을 따르는지 검증
   - 모든 필수 섹션이 존재하는지 확인
3. 이슈가 발견되면:
   - 특정 섹션 참조와 함께 각 이슈 메모
   - 콘텐츠 수정
   - 체크리스트 다시 리뷰
4. 모든 요구사항이 충족될 때만 진행
5. 마무리하고 문서 저장
```

이는 스크립트 대신 참조 문서를 사용한 검증 루프 패턴을 보여줍니다. "검증기"는 STYLE_GUIDE.md이고, Claude는 읽고 비교하여 체크를 수행합니다.

**예시 2: 문서 편집 프로세스** (코드가 있는 Skill용):

```markdown  theme={null}
## 문서 편집 프로세스

1. `word/document.xml`에 편집을 만들기
2. **즉시 검증**: `python ooxml/scripts/validate.py unpacked_dir/`
3. 검증이 실패하면:
   - 오류 메시지를 신중히 리뷰
   - XML의 이슈 수정
   - 검증 다시 실행
4. **검증이 통과할 때만 진행**
5. 재빌드: `python ooxml/scripts/pack.py unpacked_dir/ output.docx`
6. 출력 문서 테스트
```

검증 루프는 오류를 일찍 잡습니다.

## 콘텐츠 가이드라인

### 시간 민감 정보 피하기

오래될 정보를 포함하지 마세요:

**나쁜 예: 시간 민감** (틀려질 것):

```markdown  theme={null}
2025년 8월 전에 이것을 한다면, 이전 API를 사용하세요.
2025년 8월 후에는, 새 API를 사용하세요.
```

**좋은 예** ("old patterns" 섹션 사용):

```markdown  theme={null}
## 현재 메서드

v2 API 엔드포인트 사용: `api.example.com/v2/messages`

## Old patterns

<details>
<summary>Legacy v1 API (deprecated 2025-08)</summary>

v1 API는 사용: `api.example.com/v1/messages`

이 엔드포인트는 더 이상 지원되지 않습니다.
</details>
```

old patterns 섹션은 주 콘텐츠를 어수선하게 하지 않고 역사적 컨텍스트를 제공합니다.

### 일관된 용어 사용

Skill 전반에 걸쳐 한 용어를 선택하고 사용:

**좋음 - 일관**:

* 항상 "API endpoint"
* 항상 "field"
* 항상 "extract"

**나쁨 - 일관되지 않음**:

* "API endpoint", "URL", "API route", "path" 혼합
* "field", "box", "element", "control" 혼합
* "extract", "pull", "get", "retrieve" 혼합

일관성은 Claude가 지시를 이해하고 따르는 데 도움이 됩니다.

## 일반 패턴

### 템플릿 패턴

출력 형식을 위한 템플릿 제공. 엄격성 수준을 필요에 맞춤.

**엄격한 요구사항** (API 응답 또는 데이터 형식 같은):

````markdown  theme={null}
## 보고서 구조

항상 이 정확한 템플릿 구조를 사용:

```markdown
# [Analysis Title]

## Executive summary
[핵심 발견의 한 단락 개요]

## Key findings
- 지원 데이터가 있는 발견 1
- 지원 데이터가 있는 발견 2
- 지원 데이터가 있는 발견 3

## Recommendations
1. 구체적 실행 가능한 권장
2. 구체적 실행 가능한 권장
```
````

**유연한 가이드** (적응이 유용할 때):

````markdown  theme={null}
## 보고서 구조

여기 합리적인 기본 형식이 있지만, 분석에 기반해 최선의 판단을 사용:

```markdown
# [Analysis Title]

## Executive summary
[Overview]

## Key findings
[발견하는 것에 기반해 섹션 적응]

## Recommendations
[특정 컨텍스트에 맞춤]
```

특정 분석 유형에 필요에 따라 섹션 조정.
````

### 예시 패턴

출력 품질이 예시를 보는 것에 의존하는 Skill의 경우, 일반 프롬프팅처럼 입력/출력 쌍을 제공:

````markdown  theme={null}
## 커밋 메시지 형식

이 예시를 따라 커밋 메시지 생성:

**Example 1:**
Input: JWT 토큰으로 사용자 인증 추가
Output:
```
feat(auth): implement JWT-based authentication

Add login endpoint and token validation middleware
```

**Example 2:**
Input: 보고서에서 날짜가 잘못 표시되는 버그 수정
Output:
```
fix(reports): correct date formatting in timezone conversion

Use UTC timestamps consistently across report generation
```

**Example 3:**
Input: 의존성 업데이트와 오류 처리 리팩토링
Output:
```
chore: update dependencies and refactor error handling

- Upgrade lodash to 4.17.21
- Standardize error response format across endpoints
```

이 스타일을 따르세요: type(scope): brief description, 그 다음 자세한 설명.
````

예시는 Claude가 설명만으로보다 원하는 스타일과 세부사항 수준을 더 명확하게 이해하는 데 도움이 됩니다.

### 조건부 워크플로우 패턴

결정 지점을 통해 Claude를 안내:

```markdown  theme={null}
## 문서 수정 워크플로우

1. 수정 유형 결정:

   **새 콘텐츠 생성?** → 아래의 "Creation workflow"를 따르기
   **기존 콘텐츠 편집?** → 아래의 "Editing workflow"를 따르기

2. Creation workflow:
   - docx-js 라이브러리 사용
   - 처음부터 문서 빌드
   - .docx 형식으로 export

3. Editing workflow:
   - 기존 문서 unpack
   - XML 직접 수정
   - 각 변경 후 검증
   - 완료되면 repack
```

<Tip>
  워크플로우가 많은 단계로 크거나 복잡해지면, 별도 파일로 푸시하고 Claude에게 작업에 따라 적절한 파일을 읽도록 말하는 것을 고려하세요.
</Tip>

## 평가와 반복

### 평가를 먼저 빌드

**광범위한 문서를 작성하기 전에 평가를 만드세요.** 이는 Skill이 상상한 것이 아닌 실제 문제를 해결하도록 보장합니다.

**평가 주도 개발:**

1. **갭 식별**: Skill 없이 대표 작업에 Claude 실행. 특정 실패 또는 누락된 컨텍스트 문서화
2. **평가 생성**: 이 갭을 테스트하는 세 시나리오 빌드
3. **baseline 설정**: Skill 없이 Claude 성능 측정
4. **최소 지시 작성**: 갭을 해결하고 평가를 통과하기에 충분한 콘텐츠만 만들기
5. **반복**: 평가 실행, baseline에 대해 비교, 정제

이 접근은 결코 실현되지 않을 수 있는 요구사항을 예상하기보다 실제 문제를 해결하도록 보장합니다.

**평가 구조**:

```json  theme={null}
{
  "skills": ["pdf-processing"],
  "query": "Extract all text from this PDF file and save it to output.txt",
  "files": ["test-files/document.pdf"],
  "expected_behavior": [
    "Successfully reads the PDF file using an appropriate PDF processing library or command-line tool",
    "Extracts text content from all pages in the document without missing any pages",
    "Saves the extracted text to a file named output.txt in a clear, readable format"
  ]
}
```

<Note>
  이 예시는 단순한 테스트 rubric이 있는 데이터 주도 평가를 보여줍니다. 우리는 현재 이 평가를 실행할 내장 방법을 제공하지 않습니다. 사용자는 자체 평가 시스템을 만들 수 있습니다. 평가는 Skill 효과를 측정하는 source of truth입니다.
</Note>

### Claude와 함께 반복적으로 Skill 개발

가장 효과적인 Skill 개발 프로세스는 Claude 자체를 포함합니다. Claude의 한 인스턴스 ("Claude A")와 작업하여 다른 인스턴스 ("Claude B")가 사용할 Skill을 만듭니다. Claude A는 지시를 디자인하고 정제하는 데 도움을 주고, Claude B는 실제 작업에서 그것을 테스트합니다. 이는 Claude 모델이 효과적인 에이전트 지시를 작성하는 방법과 에이전트가 어떤 정보를 필요로 하는지 둘 다 이해하기 때문에 작동합니다.

**새 Skill 생성:**

1. **Skill 없이 작업 완료**: 일반 프롬프팅을 사용해 Claude A와 문제를 통과. 작업하면서 자연스럽게 컨텍스트를 제공하고, 선호도를 설명하고, 절차적 지식을 공유. 반복적으로 제공하는 정보를 알아채라.

2. **재사용 가능한 패턴 식별**: 작업을 완료한 후, 비슷한 미래 작업에 유용할 어떤 컨텍스트를 제공했는지 식별.

   **예시**: BigQuery 분석을 통과했다면, 테이블 이름, 필드 정의, 필터링 규칙 ("항상 테스트 계정 제외" 같은), 일반 쿼리 패턴을 제공했을 수 있습니다.

3. **Claude A에게 Skill 생성 요청**: "방금 사용한 이 BigQuery 분석 패턴을 캡처하는 Skill 생성. 테이블 스키마, 명명 규칙, 테스트 계정 필터링에 대한 규칙을 포함."

   <Tip>
     Claude 모델은 Skill 형식과 구조를 네이티브로 이해합니다. Claude가 Skill을 생성하는 데 도움이 되도록 특별한 시스템 프롬프트나 "writing skills" skill이 필요하지 않습니다. 그저 Claude에게 Skill을 만들도록 요청하면 적절한 frontmatter와 본문 콘텐츠가 있는 properly 구조화된 SKILL.md 콘텐츠를 생성할 것입니다.
   </Tip>

4. **간결성을 위한 리뷰**: Claude A가 불필요한 설명을 추가하지 않았는지 체크. 묻기: "win rate가 무엇을 의미하는지 설명 제거 - Claude는 이미 그것을 알고 있어."

5. **정보 아키텍처 개선**: Claude A에게 콘텐츠를 더 효과적으로 조직하도록 요청. 예시: "테이블 스키마가 별도 참조 파일에 있도록 이것을 조직. 나중에 더 많은 테이블을 추가할 수 있어."

6. **비슷한 작업으로 테스트**: Skill을 Claude B (Skill이 로드된 새 인스턴스)와 관련 사용 사례에서 사용. Claude B가 올바른 정보를 찾는지, 규칙을 올바르게 적용하는지, 작업을 성공적으로 처리하는지 관찰.

7. **관찰에 기반해 반복**: Claude B가 어려움을 겪거나 무언가를 놓치면, 구체적으로 Claude A로 돌아가기: "Claude가 이 Skill을 사용했을 때, Q4 날짜로 필터링하는 것을 잊었어. 날짜 필터링 패턴에 대한 섹션을 추가해야 할까?"

**기존 Skill에서 반복:**

같은 계층적 패턴은 Skill을 개선할 때 계속됩니다. 다음 사이를 번갈아갑니다:

* **Claude A와 작업** (Skill을 정제하는 데 도움이 되는 전문가)
* **Claude B로 테스트** (실제 작업을 수행하기 위해 Skill을 사용하는 에이전트)
* **Claude B의 동작 관찰** 및 통찰을 Claude A로 다시 가져오기

1. **실제 워크플로우에서 Skill 사용**: Claude B (Skill이 로드된)에게 테스트 시나리오가 아닌 실제 작업 주기

2. **Claude B의 동작 관찰**: 어디서 어려움을 겪는지, 성공하는지, 또는 예상치 못한 선택을 하는지 메모

   **관찰 예시**: "지역 sales 보고서를 Claude B에게 요청했을 때, 쿼리를 작성했지만 Skill이 이 규칙을 언급함에도 테스트 계정을 필터링하는 것을 잊었어."

3. **개선을 위해 Claude A로 돌아가기**: 현재 SKILL.md를 공유하고 관찰한 것을 설명. 묻기: "지역 보고서를 요청했을 때 Claude B가 테스트 계정을 필터링하는 것을 잊었어. Skill이 필터링을 언급하지만, 어쩌면 충분히 두드러지지 않을까?"

4. **Claude A의 제안 리뷰**: Claude A는 규칙을 더 두드러지게 만들기 위해 재조직, "always filter" 대신 "MUST filter" 같은 더 강한 언어 사용, 또는 워크플로우 섹션 재구조화를 제안할 수 있습니다.

5. **변경 적용 및 테스트**: Claude A의 정제로 Skill 업데이트, 그 다음 비슷한 요청에 Claude B로 다시 테스트

6. **사용에 기반해 반복**: 새 시나리오를 만남에 따라 이 관찰-정제-테스트 사이클을 계속. 각 반복은 가정이 아닌 실제 에이전트 동작에 기반해 Skill을 개선.

**팀 피드백 수집:**

1. 팀원과 Skill 공유하고 사용 관찰
2. 묻기: Skill이 예상될 때 활성화되는가? 지시가 명확한가? 무엇이 누락되었는가?
3. 자체 사용 패턴의 사각지대를 해결하기 위해 피드백 통합

**왜 이 접근이 작동하는가**: Claude A는 에이전트 요구를 이해하고, 당신은 도메인 전문성을 제공하고, Claude B는 실제 사용을 통해 갭을 드러내고, 반복적 정제는 가정이 아닌 관찰된 동작에 기반해 Skill을 개선합니다.

### Claude가 Skill을 어떻게 탐색하는지 관찰

Skill에서 반복함에 따라, Claude가 실제로 그들을 어떻게 사용하는지에 주의. 다음을 살피라:

* **예상치 못한 탐색 경로**: Claude가 예상하지 못한 순서로 파일을 읽는가? 이는 구조가 생각만큼 직관적이지 않다는 것을 나타낼 수 있습니다
* **놓친 연결**: Claude가 중요한 파일에 대한 참조를 따르는 데 실패하는가? 링크가 더 명시적이거나 두드러져야 할 수 있습니다
* **특정 섹션에 대한 과도한 의존**: Claude가 같은 파일을 반복적으로 읽으면, 그 콘텐츠가 대신 주 SKILL.md에 있어야 하는지 고려
* **무시된 콘텐츠**: Claude가 번들된 파일에 결코 접근하지 않으면, 불필요하거나 주 지시에서 잘못 신호되었을 수 있습니다

가정이 아닌 이 관찰에 기반해 반복. Skill의 메타데이터의 'name'과 'description'은 특히 중요합니다. Claude는 현재 작업에 응답하여 Skill을 트리거할지 결정할 때 이들을 사용합니다. 그들이 Skill이 무엇을 하고 언제 사용되어야 하는지 명확하게 설명하는지 확인.

## 피해야 할 안티패턴

### Windows 스타일 경로 피하기

Windows에서도 항상 forward slash를 파일 경로에 사용:

* ✓ **Good**: `scripts/helper.py`, `reference/guide.md`
* ✗ **Avoid**: `scripts\helper.py`, `reference\guide.md`

Unix 스타일 경로는 모든 플랫폼에서 작동하며, Windows 스타일 경로는 Unix 시스템에서 오류를 일으킵니다.

### 너무 많은 옵션 제공 피하기

필요하지 않으면 여러 접근법을 제시하지 마세요:

````markdown  theme={null}
**나쁜 예: 너무 많은 선택** (혼란):
"You can use pypdf, or pdfplumber, or PyMuPDF, or pdf2image, or..."

**좋은 예: 기본 제공** (escape hatch와 함께):
"텍스트 추출에 pdfplumber 사용:
```python
import pdfplumber
```

OCR이 필요한 스캔된 PDF의 경우, pdf2image와 pytesseract를 대신 사용."
````

## 고급: 실행 가능한 코드가 있는 Skill

아래 섹션은 실행 가능한 스크립트를 포함하는 Skill에 집중합니다. Skill이 markdown 지시만 사용한다면, [Checklist for effective Skills](#checklist-for-effective-skills)로 건너뛰세요.

### 해결, punt하지 마라

Skill용 스크립트를 작성할 때, Claude에게 punt하지 말고 오류 조건을 처리.

**좋은 예: 명시적으로 오류 처리**:

```python  theme={null}
def process_file(path):
    """파일 처리, 존재하지 않으면 생성."""
    try:
        with open(path) as f:
            return f.read()
    except FileNotFoundError:
        # 실패하는 대신 기본 콘텐츠로 파일 생성
        print(f"File {path} not found, creating default")
        with open(path, 'w') as f:
            f.write('')
        return ''
    except PermissionError:
        # 실패하는 대신 대안 제공
        print(f"Cannot access {path}, using default")
        return ''
```

**나쁜 예: Claude에게 punt**:

```python  theme={null}
def process_file(path):
    # 그저 실패하고 Claude가 알아내게 둠
    return open(path).read()
```

설정 parameter도 "voodoo constants" (Ousterhout의 법칙)를 피하기 위해 정당화되고 문서화되어야 합니다. 올바른 값을 모른다면, Claude는 어떻게 결정할 것인가?

**좋은 예: 자체 문서화**:

```python  theme={null}
# HTTP 요청은 일반적으로 30초 내에 완료
# 더 긴 timeout은 느린 연결을 고려
REQUEST_TIMEOUT = 30

# 세 번의 재시도는 신뢰성 vs 속도를 균형
# 대부분의 간헐적 실패는 두 번째 재시도에서 해결됨
MAX_RETRIES = 3
```

**나쁜 예: Magic numbers**:

```python  theme={null}
TIMEOUT = 47  # 왜 47?
RETRIES = 5   # 왜 5?
```

### 유틸리티 스크립트 제공

Claude가 스크립트를 작성할 수 있더라도, 사전 만들어진 스크립트는 이점을 제공:

**유틸리티 스크립트의 이점**:

* 생성된 코드보다 더 신뢰할 수 있음
* 토큰 절약 (컨텍스트에 코드를 포함할 필요 없음)
* 시간 절약 (코드 생성 필요 없음)
* 사용 간 일관성 보장

<img src="https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-executable-scripts.png?fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=4bbc45f2c2e0bee9f2f0d5da669bad00" alt="Bundling executable scripts alongside instruction files" data-og-width="2048" width="2048" data-og-height="1154" height="1154" data-path="images/agent-skills-executable-scripts.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-executable-scripts.png?w=280&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=9a04e6535a8467bfeea492e517de389f 280w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-executable-scripts.png?w=560&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=e49333ad90141af17c0d7651cca7216b 560w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-executable-scripts.png?w=840&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=954265a5df52223d6572b6214168c428 840w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-executable-scripts.png?w=1100&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=2ff7a2d8f2a83ee8af132b29f10150fd 1100w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-executable-scripts.png?w=1650&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=48ab96245e04077f4d15e9170e081cfb 1650w, https://mintcdn.com/anthropic-claude-docs/4Bny2bjzuGBK7o00/images/agent-skills-executable-scripts.png?w=2500&fit=max&auto=format&n=4Bny2bjzuGBK7o00&q=85&s=0301a6c8b3ee879497cc5b5483177c90 2500w" />

위의 다이어그램은 실행 가능한 스크립트가 지시 파일과 함께 어떻게 작동하는지 보여줍니다. 지시 파일 (forms.md)이 스크립트를 참조하고, Claude는 콘텐츠를 컨텍스트에 로드하지 않고 그것을 실행할 수 있습니다.

**중요한 구분**: 지시에서 Claude가 다음을 해야 하는지 명확히 하세요:

* **스크립트 실행** (가장 일반): "Run `analyze_form.py` to extract fields"
* **참조로 읽기** (복잡한 로직의 경우): "See `analyze_form.py` for the field extraction algorithm"

대부분의 유틸리티 스크립트의 경우, 더 신뢰할 수 있고 효율적이기 때문에 실행이 선호됩니다. 스크립트 실행이 어떻게 작동하는지에 대한 세부사항은 아래의 [Runtime environment](#runtime-environment) 섹션을 참조.

**예시**:

````markdown  theme={null}
## 유틸리티 스크립트

**analyze_form.py**: PDF에서 모든 폼 필드 추출

```bash
python scripts/analyze_form.py input.pdf > fields.json
```

출력 형식:
```json
{
  "field_name": {"type": "text", "x": 100, "y": 200},
  "signature": {"type": "sig", "x": 150, "y": 500}
}
```

**validate_boxes.py**: 겹치는 bounding box 체크

```bash
python scripts/validate_boxes.py fields.json
# 반환: "OK" 또는 충돌 목록
```

**fill_form.py**: PDF에 필드 값 적용

```bash
python scripts/fill_form.py input.pdf fields.json output.pdf
```
````

### 시각 분석 사용

입력이 이미지로 렌더링될 수 있을 때, Claude가 그들을 분석하게:

````markdown  theme={null}
## 폼 레이아웃 분석

1. PDF를 이미지로 변환:
   ```bash
   python scripts/pdf_to_images.py form.pdf
   ```

2. 폼 필드를 식별하기 위해 각 페이지 이미지 분석
3. Claude는 시각적으로 필드 위치와 유형을 볼 수 있음
````

<Note>
  이 예시에서, `pdf_to_images.py` 스크립트를 작성해야 할 것입니다.
</Note>

Claude의 비전 능력은 레이아웃과 구조를 이해하는 데 도움이 됩니다.

### 검증 가능한 중간 출력 생성

Claude가 복잡하고 열린 작업을 수행할 때, 실수를 만들 수 있습니다. "plan-validate-execute" 패턴은 Claude가 먼저 구조화된 형식으로 plan을 만들고, 실행 전에 스크립트로 그 plan을 검증함으로써 오류를 일찍 잡습니다.

**예시**: 스프레드시트에 기반해 PDF의 50개 폼 필드를 업데이트하도록 Claude에게 요청한다고 상상하세요. 검증 없이, Claude는 존재하지 않는 필드를 참조하거나, 충돌하는 값을 만들거나, 필수 필드를 놓치거나, 업데이트를 잘못 적용할 수 있습니다.

**해결책**: 위에 표시된 워크플로우 패턴 (PDF 폼 채우기) 사용, 그러나 변경을 적용하기 전에 검증되는 중간 `changes.json` 파일을 추가. 워크플로우는: 분석 → **plan 파일 생성** → **plan 검증** → 실행 → 검증.

**왜 이 패턴이 작동하는가:**

* **오류를 일찍 잡음**: 검증은 변경이 적용되기 전에 문제를 찾음
* **머신 검증 가능**: 스크립트는 객관적 검증 제공
* **되돌릴 수 있는 plan**: Claude는 원본을 건드리지 않고 plan에서 반복 가능
* **명확한 디버깅**: 오류 메시지가 특정 문제를 가리킴

**언제 사용**: 배치 작업, 파괴적 변경, 복잡한 검증 규칙, 고위험 작업.

**구현 팁**: "Field 'signature_date' not found. Available fields: customer_name, order_total, signature_date_signed" 같은 특정 오류 메시지로 검증 스크립트를 verbose하게 만들어 Claude가 이슈를 수정하는 데 도움이 되도록.

### 패키지 의존성

Skill은 플랫폼별 제한이 있는 코드 실행 환경에서 실행됩니다:

* **claude.ai**: npm과 PyPI에서 패키지 설치 및 GitHub 저장소에서 pull 가능
* **Anthropic API**: 네트워크 액세스 없음, 런타임 패키지 설치 없음

SKILL.md에 필요한 패키지를 나열하고 [code execution tool documentation](/en/docs/agents-and-tools/tool-use/code-execution-tool)에서 사용 가능한지 확인.

### Runtime environment

Skill은 파일시스템 액세스, bash 명령, 코드 실행 능력이 있는 코드 실행 환경에서 실행됩니다. 이 아키텍처의 개념적 설명은 개요의 [The Skills architecture](/en/docs/agents-and-tools/agent-skills/overview#the-skills-architecture) 참조.

**이것이 작성에 어떻게 영향을 미치는가:**

**Claude가 Skill에 접근하는 방법:**

1. **메타데이터 사전 로드**: 시작 시, 모든 Skill의 YAML frontmatter의 name과 description이 시스템 프롬프트에 로드됨
2. **파일은 요청 시 읽기**: Claude는 필요할 때 bash Read 도구를 사용해 파일시스템에서 SKILL.md와 다른 파일에 접근
3. **스크립트는 효율적으로 실행**: 유틸리티 스크립트는 전체 콘텐츠를 컨텍스트에 로드하지 않고 bash를 통해 실행 가능. 스크립트의 출력만 토큰을 소비
4. **큰 파일에 컨텍스트 페널티 없음**: 참조 파일, 데이터, 또는 문서는 실제로 읽힐 때까지 컨텍스트 토큰을 소비하지 않음

* **파일 경로가 중요**: Claude는 skill 디렉토리를 파일시스템처럼 탐색. forward slash (`reference/guide.md`)를 사용, backslash 아님
* **파일을 설명적으로 명명**: `doc2.md`가 아닌 `form_validation_rules.md` 같이 콘텐츠를 나타내는 이름 사용
* **발견을 위해 조직**: 도메인 또는 기능별로 디렉토리 구조화
  * 좋음: `reference/finance.md`, `reference/sales.md`
  * 나쁨: `docs/file1.md`, `docs/file2.md`
* **포괄적 리소스 번들**: 완전한 API 문서, 광범위한 예시, 큰 데이터셋 포함; 액세스될 때까지 컨텍스트 페널티 없음
* **결정론적 작업에 스크립트 선호**: Claude에게 검증 코드를 생성하도록 요청하기보다 `validate_form.py` 작성
* **실행 의도를 명확히**:
  * "Run `analyze_form.py` to extract fields" (실행)
  * "See `analyze_form.py` for the extraction algorithm" (참조로 읽기)
* **파일 액세스 패턴 테스트**: 실제 요청으로 테스트하여 Claude가 디렉토리 구조를 탐색할 수 있는지 검증

**예시:**

```
bigquery-skill/
├── SKILL.md (개요, 참조 파일을 가리킴)
└── reference/
    ├── finance.md (revenue 메트릭)
    ├── sales.md (pipeline 데이터)
    └── product.md (사용 분석)
```

사용자가 revenue에 대해 물을 때, Claude는 SKILL.md를 읽고, `reference/finance.md`에 대한 참조를 보고, 그 파일만 읽기 위해 bash를 호출합니다. sales.md와 product.md 파일은 필요할 때까지 0 컨텍스트 토큰을 소비하며 파일시스템에 남습니다. 이 파일시스템 기반 모델이 점진적 공개를 가능하게 하는 것입니다. Claude는 각 작업이 정확히 필요로 하는 것을 탐색하고 선택적으로 로드할 수 있습니다.

기술 아키텍처에 대한 완전한 세부사항은 Skills 개요의 [How Skills work](/en/docs/agents-and-tools/agent-skills/overview#how-skills-work) 참조.

### MCP tool 참조

Skill이 MCP (Model Context Protocol) 도구를 사용한다면, "tool not found" 오류를 피하기 위해 항상 완전 자격 도구 이름을 사용.

**형식**: `ServerName:tool_name`

**예시**:

```markdown  theme={null}
Use the BigQuery:bigquery_schema tool to retrieve table schemas.
Use the GitHub:create_issue tool to create issues.
```

여기서:

* `BigQuery`와 `GitHub`은 MCP 서버 이름
* `bigquery_schema`와 `create_issue`는 그 서버 안의 도구 이름

서버 접두사 없이는, Claude가 도구를 찾는 데 실패할 수 있으며, 특히 여러 MCP 서버가 사용 가능할 때 그렇습니다.

### 도구가 설치되어 있다고 가정하지 말기

패키지가 사용 가능하다고 가정하지 마세요:

````markdown  theme={null}
**나쁜 예: 설치 가정**:
"Use the pdf library to process the file."

**좋은 예: 의존성에 명시적**:
"필수 패키지 설치: `pip install pypdf`

그 다음 사용:
```python
from pypdf import PdfReader
reader = PdfReader("file.pdf")
```"
````

## 기술 노트

### YAML frontmatter 요구사항

SKILL.md frontmatter는 `name` (최대 64자)과 `description` (최대 1024자) 필드를 필요로 합니다. 완전한 구조 세부사항은 [Skills 개요](/en/docs/agents-and-tools/agent-skills/overview#skill-structure) 참조.

### 토큰 예산

최적의 성능을 위해 SKILL.md 본문을 500줄 미만으로 유지. 콘텐츠가 이를 초과하면, 앞서 설명된 점진적 공개 패턴을 사용해 별도 파일로 분할. 아키텍처 세부사항은 [Skills 개요](/en/docs/agents-and-tools/agent-skills/overview#how-skills-work) 참조.

## 효과적인 Skill을 위한 체크리스트

Skill을 공유하기 전에 검증:

### 핵심 품질

* [ ] description이 구체적이고 핵심 용어 포함
* [ ] description이 Skill이 무엇을 하고 언제 사용할지 둘 다 포함
* [ ] SKILL.md 본문이 500줄 미만
* [ ] 추가 세부사항이 별도 파일에 (필요한 경우)
* [ ] 시간 민감 정보 없음 (또는 "old patterns" 섹션에)
* [ ] 전반에 걸쳐 일관된 용어
* [ ] 예시가 추상적이지 않고 구체적
* [ ] 파일 참조가 한 레벨 깊이
* [ ] 점진적 공개가 적절히 사용됨
* [ ] 워크플로우가 명확한 단계를 가짐

### 코드와 스크립트

* [ ] 스크립트가 Claude에게 punt하기보다 문제를 해결
* [ ] 오류 처리가 명시적이고 도움이 됨
* [ ] "voodoo constants" 없음 (모든 값이 정당화됨)
* [ ] 필수 패키지가 지시에 나열되고 사용 가능한지 검증됨
* [ ] 스크립트가 명확한 문서를 가짐
* [ ] Windows 스타일 경로 없음 (모두 forward slash)
* [ ] 중요 작업에 대한 검증/검증 단계
* [ ] 품질 중요 작업에 피드백 루프 포함

### 테스트

* [ ] 적어도 세 가지 평가 생성됨
* [ ] Haiku, Sonnet, Opus로 테스트됨
* [ ] 실제 사용 시나리오로 테스트됨
* [ ] 팀 피드백 통합됨 (해당하는 경우)

## 다음 단계

<CardGroup cols={2}>
  <Card title="Get started with Agent Skills" icon="rocket" href="/en/docs/agents-and-tools/agent-skills/quickstart">
    첫 Skill 생성
  </Card>

  <Card title="Use Skills in Claude Code" icon="terminal" href="/en/docs/claude-code/skills">
    Claude Code에서 Skill 생성 및 관리
  </Card>

  <Card title="Use Skills with the API" icon="code" href="/en/api/skills-guide">
    프로그래밍 방식으로 Skill 업로드 및 사용
  </Card>
</CardGroup>
