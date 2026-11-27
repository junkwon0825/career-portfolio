# career-portfolio

권준의 개인 홈페이지 겸 기술 블로그. Astro 7 + Tailwind CSS 4 + MDX, 정적 사이트.

## 원칙

- **`data/career.yaml`이 Single Source of Truth.** 프로젝트 사실관계(기간, 팀, 역할, 수치)는 이 파일에만 적고, 페이지와 컴포넌트는 content collection(`projects`, `profile`)으로 읽는다.
- `needs_verification`, `user_statement` 값은 사이트에 노출하지 않는다 (`src/lib/career.ts`의 `known()`).
- 카드 표시용 문구(태그, 한 줄 문제, 대표 수치와 그 범위)는 각 프로젝트의 `web:` 블록에 둔다.
- 블로그 글은 `src/content/blog/*.mdx`. `publishedAt`(작성일)과 `projectPeriod`(수행 기간)를 분리한다.
- 이미지는 실제 프로젝트 결과물만 사용한다 (`src/assets/projects/`, 출처는 각 공개 저장소).

## 구조

```text
data/career.yaml          경력 데이터 (SSOT)
docs/                     Phase 1–2 감사·초안 문서
src/content.config.ts     collections: projects, profile (career.yaml) / blog (MDX)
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
| `npm test` | 타입 검사 → 빌드 → 내부 링크 검사 |
| `npm run check:links:external` | GitHub 링크 상태까지 확인 |
| `SITE_URL=https://… npm run build` | 배포 도메인 기준 sitemap·canonical 생성 |
