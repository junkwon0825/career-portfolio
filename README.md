# career-portfolio

권준의 개인 홈페이지 겸 기술 블로그. Astro 7 + Tailwind CSS 4 + MDX, 정적 사이트.

## 원칙

- **경력 데이터는 두 층으로 나뉜다.**
  - 비공개 원본 `career.evidence.yaml` (이 저장소 밖): 내부 검증 표시, 근거 수준, 미확인 항목까지 포함한 canonical source
  - 공개 투영 `data/career.public.yaml`: `npm run data`(`scripts/build-public-data.mjs`)가 whitelist로 생성. 내부 메타데이터는 들어가지 않으며, 남으면 스크립트가 실패한다
- 사이트는 공개 파일만 읽는다. 프로젝트 사실관계(기간, 팀, 역할, 수치)는 페이지에 직접 적지 않고 content collection(`projects`, `profile`)으로 읽는다.
- 데이터 수정 순서: 비공개 원본 수정 → `npm run data` → `npm test` → 공개 파일 커밋.
- 카드 표시용 문구(태그, 한 줄 문제, 대표 수치와 그 범위)는 각 프로젝트의 `web:` 블록에 둔다.
- 블로그 글은 `src/content/blog/*.mdx`. `publishedAt`(작성일)과 `projectPeriod`(수행 기간)를 분리한다.
- 이미지는 실제 프로젝트 결과물만 사용한다 (`src/assets/projects/`, 출처는 각 공개 저장소).

## 구조

```text
data/career.public.yaml   공개 경력 데이터 (자동 생성, 직접 수정 금지)
scripts/build-public-data 비공개 원본 → 공개 데이터 투영
docs/                     Phase 1–2 감사·초안 문서
src/content.config.ts     collections: projects, profile (career.public.yaml) / cases, blog (MDX)
src/content/cases/        프로젝트 Case Study 본문 (MDX)
src/lib/career.ts         career 데이터 조회 헬퍼
src/lib/images.ts         web.image 키 → 이미지·alt
src/components/           Header, Footer, ProjectCard, home/*
src/layouts/BaseLayout    SEO·OpenGraph·테마
scripts/check-links.mjs   빌드 결과 내부 링크(+선택적으로 GitHub 링크) 검사
```

## 명령

| 명령 | 내용 |
|---|---|
| `npm run dev` | 개발 서버 (localhost:4321) |
| `npm run data` | 비공개 원본에서 공개 데이터 재생성 |
| `npm test` | 타입 검사 → 빌드 → 내부 링크 검사 |
| `npm run check:links:external` | GitHub 링크 상태까지 확인 |
| `SITE_URL=https://… npm run build` | 배포 도메인 기준 sitemap·canonical 생성 |
