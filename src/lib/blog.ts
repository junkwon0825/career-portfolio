import { getCollection, type CollectionEntry } from 'astro:content';
import { BLOG_CATEGORIES, type BlogCategory } from '../data/blog';

export type Post = CollectionEntry<'blog'>;
export { BLOG_CATEGORIES, type BlogCategory };

/** draft 는 개발 서버에서만 보인다 (production build의 페이지·목록·RSS·sitemap에서 제외) */
export const SHOW_DRAFTS = import.meta.env.DEV;

export async function getPosts() {
  const posts = await getCollection('blog', (p) => SHOW_DRAFTS || !p.data.draft);
  // 같은 날짜는 id 역순으로 고정 (빌드마다 순서가 바뀌지 않게)
  return posts.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime() || b.id.localeCompare(a.id));
}

export const postHref = (p: Post) => `/blog/${p.id}/`;
export const categoryHref = (c: BlogCategory) => `/blog/category/${c}/`;
export const categoryLabel = (c: BlogCategory) => BLOG_CATEGORIES[c];

/**
 * 연재 정의. 실제 공개 글이 1개 이상 있는 연재만 화면에 나온다.
 * planned 는 계획 목록이며 사이트에 노출하지 않는다.
 */
export const SERIES: Record<string, { title: string; planned: string[] }> = {
  'cv-foundations': { title: 'Computer Vision Foundations', planned: ['R-CNN', 'Fast R-CNN', 'Faster R-CNN', 'Mask R-CNN', 'YOLO'] },
  'transformer-agent': { title: 'Transformer & Agent', planned: ['Transformer', 'CoT', 'ReAct', 'Reflexion'] },
  'physical-ai': { title: 'Physical AI', planned: ['ViT', 'Swin', 'SAM', 'VLA', 'Robotics / Autonomous Driving'] },
};

/** 날짜는 KST 기준 YYYY.MM.DD (빌드 서버 시간대와 무관) */
export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(d)
    .replace(/\.\s?/g, '.')
    .replace(/\.$/, '');
export const isoDate = (d: Date) => d.toISOString();

/**
 * 읽는 시간(분). 코드 블록·import·JSX 태그를 빼고 글자 수로 계산한다.
 * 한국어 기술 글 기준 분당 약 500자.
 */
export function readingMinutes(body = '') {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^(import|export) .*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`|\-[\]()]/g, ' ')
    .replace(/\s+/g, '');
  return Math.max(1, Math.round(text.length / 500));
}

/** 특정 프로젝트(career slug)와 연결된 글 */
export async function getPostsForProject(slug: string) {
  return (await getPosts()).filter((p) => p.data.relatedProjects.includes(slug));
}

/** 관련 글: 같은 프로젝트 > 같은 연재 > 같은 카테고리 > 겹치는 태그 순으로 점수 */
export async function getRelatedPosts(post: Post, limit = 3) {
  const d = post.data;
  return (await getPosts())
    .filter((p) => p.id !== post.id)
    .map((p) => {
      const o = p.data;
      const score =
        o.relatedProjects.filter((s) => d.relatedProjects.includes(s)).length * 4 +
        (d.series && o.series === d.series ? 3 : 0) +
        (o.category === d.category ? 2 : 0) +
        o.tags.filter((t) => d.tags.includes(t)).length;
      return { p, score };
    })
    // 겹치는 것이 없으면 최신 글로 채운다 (점수 0은 날짜순 유지)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}
