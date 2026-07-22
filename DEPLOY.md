# 인터넷에 공개하기

UFIC 사이트를 GitHub Pages에 무료로 올리고, 네이버·구글 검색에 나오게 하는 방법입니다.
순서대로 따라 하시면 됩니다. **처음 한 번만** 하면 되고, 이후에는 마지막의 "보고서 추가하기"만 반복합니다.

---

## 전체 그림

```
    내 PC                                      인터넷
 ┌──────────────────────┐                ┌──────────────────────┐
 │ 관리자 도구           │                │  GitHub Pages        │
 │ admin.html           │   git push     │  누구나 볼 수 있음     │
 │ (나만 접속 가능)   ───┼───────────────>│  검색에도 노출됨       │
 │                      │                │                      │
 │ 보고서 등록·수정      │                │  index.html          │
 └──────────────────────┘                │  reports.html        │
                                         └──────────────────────┘
```

**관리자 도구는 인터넷에 올라가지 않습니다.** `.gitignore`가 막고 있습니다.
보고서는 내 PC에서 등록하고, 그 결과만 인터넷으로 밀어 올리는 방식입니다.

---

## 1단계 · GitHub 계정 만들기

<https://github.com/signup> 에서 가입합니다. 무료입니다.

- 사용자 이름(username)은 **주소에 그대로 들어갑니다.** `ufic`으로 만들면 주소가 `ufic.github.io`가 됩니다.
- 동아리 공용 이메일로 만드시는 걸 권합니다. 나중에 회장이 바뀌어도 계정을 넘길 수 있습니다.

## 2단계 · Git에 내 이름 알려주기

PowerShell을 열고 아래를 실행합니다. 커밋 기록에 남는 이름입니다.

```powershell
git config --global user.name "본인 이름 또는 UFIC"
git config --global user.email "가입할 때 쓴 이메일"
```

## 3단계 · 저장소 만들기

GitHub에서 <https://github.com/new> 로 갑니다.

| 항목 | 값 |
|---|---|
| Repository name | `ufic-website` |
| 공개 범위 | **Public** (Private이면 GitHub Pages가 무료로 안 됩니다) |
| Add a README file | **체크 해제** (이미 있습니다) |

"Create repository"를 누르면 나오는 주소를 복사해 둡니다.
`https://github.com/내계정/ufic-website.git` 형태입니다.

## 4단계 · 올리기

PowerShell에서 프로젝트 폴더로 이동한 뒤 실행합니다.

```powershell
cd C:\Users\yko36\Documents\ufic-website

git remote add origin https://github.com/내계정/ufic-website.git
git push -u origin main
```

처음 실행하면 브라우저가 열리며 GitHub 로그인을 요구합니다. 로그인하면 자동으로 진행됩니다.

## 5단계 · GitHub Pages 켜기

저장소 페이지에서 **Settings** → 왼쪽 메뉴 **Pages** 로 들어갑니다.

- **Source**: `Deploy from a branch`
- **Branch**: `main` / `/ (root)` 선택 후 **Save**

1~2분 뒤 그 화면 위쪽에 주소가 나타납니다.

```
https://내계정.github.io/ufic-website/
```

이제 전 세계 누구나 접속할 수 있습니다.

## 6단계 · 사이트에 주소 알려주기

검색엔진용 주소가 아직 예시값(`EXAMPLE`)으로 되어 있습니다. 실제 주소로 바꿉니다.

```powershell
python set_site_url.py https://내계정.github.io/ufic-website

git add -A
git commit -m "사이트 주소 설정"
git push
```

---

## 7단계 · 검색에 나오게 하기

올렸다고 바로 검색되지는 않습니다. **검색엔진에 "여기 사이트가 있다"고 알려줘야** 합니다.
등록해도 실제로 검색 결과에 나오기까지 보통 **며칠에서 2주** 걸립니다.

### 구글

1. <https://search.google.com/search-console> 접속 → 구글 계정으로 로그인
2. 왼쪽 위 속성 추가 → **URL 접두어** 선택 → 사이트 주소 입력
3. 소유권 확인: **HTML 태그** 방식을 고르면 `<meta name="google-site-verification" ...>` 한 줄을 줍니다
4. 그 줄을 `index.html` 의 `<head>` 안에 붙여넣고 `git push`
5. 다시 "확인" 클릭
6. 확인되면 왼쪽 **Sitemaps** 메뉴에서 `sitemap.xml` 제출

### 네이버

1. <https://searchadvisor.naver.com> 접속 → 네이버 계정으로 로그인
2. 웹마스터도구 → 사이트 등록 → 주소 입력
3. 소유권 확인: **HTML 태그** 방식 (구글과 같은 방법)
4. 확인되면 **요청 → 사이트맵 제출** 에서 `sitemap.xml` 등록

> 메타 태그를 붙여넣을 때는 `<head>` 와 `</head>` 사이 아무 곳에나 넣으면 됩니다.
> 어디에 넣을지 헷갈리면 `<link rel="icon"` 줄 바로 위에 넣으세요.

### 검색이 잘 되게 하려면

검색 순위는 링크가 얼마나 걸려 있는지에 크게 좌우됩니다. 등록만으로는 부족합니다.

- 네이버 카페·인스타그램·유튜브 프로필에 **사이트 주소를 걸어두세요.** 가장 효과가 큽니다.
- 보고서가 쌓일수록 검색되는 문서가 늘어납니다.

---

## 보고서 추가하기 (이후 반복 작업)

### 1. 관리자 도구로 등록

```powershell
cd C:\Users\yko36\Documents\ufic-website
python admin_server.py
```

<http://127.0.0.1:8800/admin.html> 에서 로그인하고 PDF를 올립니다.
다 끝나면 PowerShell 창에서 `Ctrl+C` 로 서버를 끕니다.

### 2. 인터넷에 반영

```powershell
git add -A
git commit -m "세아베스틸지주 보고서 추가"
git push
```

1~2분 뒤 공개 사이트에 반영됩니다.

---

## 주의사항

### 비밀번호를 바꾸세요

지금 비밀번호는 대화 기록에 평문으로 남아 있습니다. 아래로 바꾸시길 권합니다.

```powershell
python set_admin_password.py
```

입력한 비밀번호는 화면에 표시되지 않고, 해시로만 저장됩니다.

### 올라가면 안 되는 파일

`.gitignore`가 아래 파일들을 막고 있습니다. **이 목록을 지우지 마세요.**

| 파일 | 이유 |
|---|---|
| `admin_config.json` | 비밀번호 해시 |
| `admin.html`, `js/admin.js`, `css/admin.css` | 관리자 화면 |
| `admin_server.py`, `set_admin_password.py` | 관리자 서버 |

올라갈 파일 목록은 언제든 확인할 수 있습니다.

```powershell
git ls-files
```

### 한 번 올린 것은 지워도 남습니다

GitHub는 모든 기록을 보관합니다. 실수로 올린 파일은 나중에 지워도 **과거 기록에 남아 있습니다.**
개인정보가 든 PDF는 올리기 전에 반드시 내용을 확인하세요.

### 보고서에는 실명이 공개됩니다

작성자 이름이 검색엔진에 수집됩니다. 새 보고서를 올릴 때마다 작성자 동의를 확인해 주세요.
빼고 싶으면 관리자 도구에서 작성자 칸을 비우면 됩니다.
