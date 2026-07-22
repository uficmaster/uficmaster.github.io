# UFIC 웹사이트

대학생 연합투자동아리 UFIC의 공식 웹사이트입니다. 빌드 도구 없이 동작하는 정적 사이트입니다.

## 로컬에서 보기

**주의:** `index.html`을 파일 탐색기에서 더블클릭해 열면 보고서 목록이 뜨지 않습니다.
브라우저 보안 정책상 `file://` 에서는 `data/reports.json`을 읽을 수 없기 때문입니다.
아래처럼 간단한 로컬 서버를 띄워서 보세요.

```powershell
cd C:\Users\yko36\Documents\ufic-website
python -m http.server 5500
```

그다음 브라우저에서 <http://localhost:5500> 에 접속합니다.

## 새 보고서 올리기 (2단계)

### 1. PDF 파일을 넣습니다

PDF를 `reports/` 폴더에 복사합니다. 파일명은 `연도-월-종목영문명.pdf` 형식을 권장합니다.

```
reports/2026-06-hd-hyundai-heavy.pdf
```

### 2. `data/reports.json`에 한 항목을 추가합니다

`reports` 배열의 **맨 앞**에 아래 형식으로 붙여 넣고 값만 바꾸면 됩니다.
(날짜순으로 자동 정렬되므로 위치가 정확하지 않아도 괜찮습니다.)

```json
{
  "id": "2026-09-samsung-electronics",
  "company": "삼성전자",
  "ticker": "005930",
  "title": "보고서 제목",
  "summary": "카드와 검색에 쓰이는 두세 줄 요약입니다.",
  "sector": "반도체",
  "opinion": "BUY",
  "targetPrice": "120,000원",
  "currentPrice": "98,000원",
  "upside": "+22.45%",
  "date": "2026-09-01",
  "cohort": "24기",
  "authors": ["홍길동", "김철수"],
  "file": "reports/2026-09-samsung-electronics.pdf"
}
```

| 필드 | 설명 |
|------|------|
| `id` | 사이트 내부에서 쓰는 고유값. 겹치지 않게만 하면 됩니다 |
| `sector` | 리서치 페이지의 필터 버튼이 이 값에서 **자동으로 생성**됩니다 |
| `opinion` | `BUY` / `HOLD` / `SELL` — 카드 색이 자동으로 바뀝니다 |
| `upside` | `+`로 시작하면 초록, `-`로 시작하면 빨강으로 표시됩니다 |
| `date` | 반드시 `YYYY-MM-DD` 형식 |
| `file` | 프로젝트 폴더 기준 경로 |

JSON은 쉼표 하나만 틀려도 목록 전체가 뜨지 않습니다. 수정 후에는
<https://jsonlint.com> 같은 곳에 붙여 넣어 검사해 보면 안전합니다.

## CAREER 섹션 (선배 재직 기업) 채우기

메인 페이지 하단의 흐르는 회사명 띠는 `data/careers.json` 에서 읽어옵니다.

**현재는 디자인 확인용 예시 목록이 들어 있고, 사이트에 노란색 경고 배너가 표시됩니다.**
실제로 확인된 회사만 남기고 아래처럼 바꾸면 배너가 사라집니다.

```json
{
  "unverified": false,
  "firms": [
    { "name": "회사명", "type": "증권" }
  ]
}
```

확인되지 않은 회사를 올려두면 사실과 다른 정보를 공개하는 것이 되므로,
`unverified` 는 명단을 실제로 검증한 뒤에만 `false` 로 바꾸세요.

## 폴더 구조

```
ufic-website/
├─ index.html          메인 페이지
├─ reports.html        리서치 아카이브 (필터 + 검색 + PDF 뷰어)
├─ css/ufic.css        디자인 토큰 및 전체 스타일
├─ js/main.js          헤더 · 히어로 슬라이더 · 스크롤 애니메이션
├─ js/reports.js       보고서 로딩 · 카드 렌더링 · PDF 뷰어
├─ js/careers.js       CAREER 섹션 렌더링
├─ data/reports.json   보고서 목록  ← 보고서 추가는 여기
├─ data/careers.json   선배 재직 기업 목록  ← 명단 확인 후 수정 필요
├─ reports/            PDF 파일 보관 폴더
└─ assets/             로고 SVG
```

## 디자인 시스템

리포트 표지에서 추출한 값입니다.

| 토큰 | 값 | 용도 |
|------|-----|------|
| `--ufic-800` | `#103D2E` | 리포트 표지 딥 포레스트. 헤더·버튼·다크 섹션 |
| `--ufic-600` | `#0F7A4A` | 흰 배경 위 초록 **텍스트** (대비 4.6:1 확보) |
| `--ufic-500` | `#00A550` | 리포트 `BUY` 바 색. 강조 그래픽·CTA 전용 |
| `--ufic-50` | `#F4FAF6` | 아주 옅은 초록 배경 |

`#00A550`은 흰 배경에서 텍스트 대비가 부족합니다(2.6:1).
**초록 글씨가 필요할 때는 반드시 `--ufic-600`을 쓰세요.**

서체는 IBM Plex 계열입니다. 리포트 표지의 문법을 그대로 따라
한글 본문은 산세리프(IBM Plex Sans KR), 영문 제목은 세리프(IBM Plex Serif)를 씁니다.

## 배포

정적 파일이라 GitHub Pages, Netlify, Vercel 어디에나 폴더째 올리면 바로 동작합니다.
GitHub Pages 기준:

1. GitHub에 저장소를 만들고 이 폴더 전체를 푸시
2. 저장소 Settings → Pages → Source를 `main` 브랜치 루트로 지정
3. 몇 분 뒤 `https://<계정명>.github.io/<저장소명>` 에서 공개됩니다

## 아직 채워야 하는 것

- **실제 보고서 PDF** — `reports/` 안의 파일은 뷰어 동작 확인용 자리표시 PDF입니다
- **CAREER 명단** — `data/careers.json` 의 예시 목록을 실제 확인된 회사로 교체

