import type { APIContext } from 'astro';

/** sitemap 주소는 Astro `site` 기준 절대 URL. preview(noindex)는 전체 차단 */
export function GET({ site }: APIContext) {
  const body = __SITE_NOINDEX__
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site)}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
