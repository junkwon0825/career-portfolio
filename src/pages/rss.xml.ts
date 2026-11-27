import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { categoryLabel, getPosts, postHref } from '../lib/blog';

/** draft 는 getPosts() 에서 production build 시 제외된다 */
export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: '권준 기술 블로그',
    description: '프로젝트에서 사용한 기술을 어떻게 이해하고 검증했는지 남기는 기술 기록',
    site: context.site!,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.publishedAt,
      link: postHref(p),
      categories: [categoryLabel(p.data.category), ...p.data.tags],
    })),
    customData: '<language>ko-kr</language>',
  });
}
