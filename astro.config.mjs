// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

/**
 * 사이트 절대 URL. canonical, OpenGraph, JSON-LD, RSS, sitemap, robots.txt 가 모두 여기(Astro `site`)만 쓴다.
 *
 * 우선순위
 *   1. SITE_URL                         — 명시적으로 지정한 공개 주소 (custom domain 생기면 여기)
 *   2. Vercel production                — VERCEL_PROJECT_PRODUCTION_URL (Vercel이 자동 주입)
 *   3. Vercel preview                   — VERCEL_BRANCH_URL / VERCEL_URL, 검색 색인 차단(noindex)
 *   4. 로컬 dev / 로컬 build            — http://localhost:4321 (배포하지 않는 결과물)
 *
 * Vercel 위에서 주소를 정하지 못하면 build를 실패시킨다 → localhost canonical이 배포되지 않는다.
 * 로컬 build 결과를 배포하기 전에는 `npm run check:release` 가 localhost 잔존을 막는다.
 */
const env = process.env;
/** @param {string | undefined} host */
const https = (host) => (host ? `https://${host.replace(/^https?:\/\//, '')}` : undefined);
const onVercel = env.VERCEL === '1';
const isPreview = onVercel && env.VERCEL_ENV !== 'production';

let site = env.SITE_URL;
if (!site && onVercel) {
  site = isPreview ? https(env.VERCEL_BRANCH_URL ?? env.VERCEL_URL) : https(env.VERCEL_PROJECT_PRODUCTION_URL);
  if (!site) throw new Error('[site] Vercel 환경에서 SITE_URL 을 결정할 수 없습니다. SITE_URL 을 지정하세요.');
}
if (!site) {
  site = 'http://localhost:4321';
  if (process.argv.includes('build')) {
    console.warn('[site] SITE_URL 없이 로컬 build — canonical/RSS가 localhost 입니다. 이 dist 는 배포하지 마세요.');
  }
}
site = site.replace(/\/+$/, '');
// 명시적 noindex: Vercel preview 또는 SITE_NOINDEX=1
const noindex = isPreview || env.SITE_NOINDEX === '1';

// https://astro.build/config
export default defineConfig({
  site,
  trailingSlash: 'ignore',
  // 연락처는 소개 페이지로 합침. 예전 주소는 이동만 시킨다 (sitemap 제외)
  redirects: { '/contact': '/about/#contact', '/projects': '/work/' },
  vite: {
    plugins: [tailwindcss()],
    define: { __SITE_NOINDEX__: JSON.stringify(noindex) },
    build: { sourcemap: false },
  },
  markdown: {
    // 라이트·다크 두 테마를 CSS 변수로 출력하고 global.css 에서 data-theme 에 맞춰 고른다 (client JS 없음)
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
      wrap: false,
    },
  },
  // draft 글은 production build에서 페이지 자체가 생성되지 않으므로 sitemap에도 들어가지 않는다
  integrations: [mdx(), sitemap({ filter: (page) => !/\/(404|contact)\/?$/.test(new URL(page).pathname) })],
});
