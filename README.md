# Kwon Jun Career Portfolio

Mobility AI · Physical AI Engineer 권준의 포트폴리오 사이트 겸 기술 블로그입니다.
프로젝트 Case Study, 웹 이력서, 기술 블로그를 하나의 공개 경력 데이터에서 만듭니다.

## Stack

Astro 7 (static) · Tailwind CSS 4 · MDX · Shiki · Vercel

## Features

- **Project Case Studies** — 문제, 역할, 구조, 실험, 실패 분석, 근거 링크를 갖춘 프로젝트별 상세 페이지
- **Evidence-driven Career Data** — 기간·팀·역할·수치는 하나의 공개 데이터 파일에서만 읽고, 수치마다 측정 조건을 함께 적음
- **Technical Blog** — 카테고리, 연재, draft, RSS, 프로젝트 ↔ 글 양방향 연결
- **Web Resume** — A4 인쇄 지원
- **Responsive / Accessible** — 390–1440px, 다크/라이트 테마, 키보드 탐색, WCAG AA 대비, client JS 최소화

## Development

```bash
npm install
npm run data   # 비공개 원본이 있는 환경에서만. 없으면 커밋된 공개 데이터를 그대로 사용
npm test       # 타입 검사 → build → 내부 링크 → 폰트 subset 검사
npm run dev    # http://localhost:4321
```

| 명령 | 내용 |
|---|---|
| `npm run data` | 비공개 원본에서 `data/career.public.yaml` 재생성 |
| `npm test` | 타입 검사, build, 내부 링크 검사, 폰트 subset 검사 |
| `npm run check:links:external` | GitHub 링크의 실제 HTTP 상태 확인 |
| `npm run fonts` | 사이트에 쓰인 글자로 Pretendard subset 재생성 |
| `npm run check:release` | 배포용 build의 누출·localhost·draft·절대 URL 검사 |

## Deployment

Vercel (정적 출력, `vercel.json`).

- 사이트 절대 URL은 `astro.config.mjs` 한 곳에서 정합니다: `SITE_URL` → Vercel production 주소 → Vercel preview 주소 → 로컬.
- Vercel preview 배포는 `noindex` 메타와 robots.txt 전체 차단이 적용됩니다.
- 배포 전 확인: `SITE_URL=https://<production> npm run build && npm run check:release`

## Maintenance

### 경력 데이터 (Source of Truth)

```text
비공개 evidence 원본 (이 저장소 밖, 근거 수준·미확인 표시 포함)
        ↓  npm run data  (allowlist 투영 + 누출 검사)
data/career.public.yaml  (자동 생성, 직접 수정 금지)
        ↓
Astro content collections → 페이지
```

1. 경력 사실(기간, 팀, 역할, 수치)이 바뀌면 비공개 원본을 고칩니다.
2. `npm run data`로 공개 데이터를 다시 만듭니다. 새 필드는 공개 필요성을 판단한 뒤 `scripts/build-public-data.mjs`의 allowlist에 명시적으로 추가해야 나옵니다.
3. `npm test`로 schema, 링크, 폰트를 검증합니다.
4. 공개 데이터와 함께 커밋하고 다시 배포합니다.

페이지나 컴포넌트에 프로젝트 수치를 직접 적지 않습니다. Case Study 본문의 세부 측정값은 근거 링크와 함께 둡니다.

### 블로그 글 추가

1. `src/content/blog/<slug>.mdx`를 만듭니다. 처음에는 `draft: true`로 둡니다 (production build의 페이지·목록·RSS·sitemap에서 제외).
2. frontmatter: `title`, `description`, `publishedAt`(실제 작성일), `category`, `tags`, `draft`는 필수입니다. 선택: `updatedAt`, `projectPeriod`(다룬 프로젝트 기간, 작성일과 분리), `series`, `featured`, `relatedProjects`.
3. 검토가 끝나면 `draft: false`로 바꿉니다.
4. 새 글에 처음 쓰인 한글이 있으면 `npm test`가 폰트 검사에서 실패합니다. 다음을 실행합니다.

```bash
npm run fonts
npm test
```

카테고리는 `src/data/blog.ts`, 연재는 `src/lib/blog.ts`의 `SERIES`에 있습니다. 공개 글이 없는 카테고리·연재는 화면에 나오지 않습니다.

### 프로젝트 추가 (예: 진행 중인 프로젝트가 끝났을 때)

1. **Evidence** — 비공개 원본에 프로젝트, 근거, 검증 수준을 기록합니다.
2. **Public projection** — `web` 블록(분류, 태그, 한 줄 문제, 대표 수치와 측정 범위)을 채우고 `npm run data`를 실행합니다. 진행 중이던 프로젝트는 `web.ongoing`을 `highlight` 또는 `outcome`으로 바꿉니다.
3. **Case Study** — `src/content/cases/<slug>.mdx`를 추가하면 상세 페이지와 카드의 상세 링크가 자동으로 생깁니다.
4. **Related blog** — 관련 글의 `relatedProjects`에 slug를 넣습니다.
5. **Assets** — 실제 결과 이미지만 `src/assets/projects/`에 두고 `src/lib/images.ts`에 보이는 내용 그대로의 alt를 적습니다.
6. 이력서에 넣으려면 `web.resume`(문제/역할/결과)을 채웁니다.

## Structure

```text
data/career.public.yaml   공개 경력 데이터 (자동 생성)
scripts/                  공개 데이터 투영, 링크·누출·폰트 검사, OG 이미지 원본
src/content/cases/        프로젝트 Case Study (MDX)
src/content/blog/         블로그 글 (MDX)
src/content.config.ts     collections와 strict schema
src/lib/                  career·blog·seo 헬퍼
src/pages/                라우트 (projects, resume, blog, about, rss.xml, robots.txt)
public/                   og.png, favicon, 폰트 subset
```
