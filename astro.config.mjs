// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// 배포 도메인이 정해지면 SITE_URL 환경 변수로 지정한다 (sitemap, canonical, OpenGraph에 사용)
const site = process.env.SITE_URL ?? 'http://localhost:4321';

// https://astro.build/config
export default defineConfig({
  site,
  vite: {
    plugins: [tailwindcss()],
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
  integrations: [mdx(), sitemap()],
});
