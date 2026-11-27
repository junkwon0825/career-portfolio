/**
 * JSON-LD 구조화 데이터. 공개 데이터에 있는 값만 쓴다.
 * (employer, award, affiliation, alumniOf 등 확인되지 않은 관계는 만들지 않는다)
 */
import { SITE } from '../data/site';
import type { Post } from './blog';

type Profile = { name_ko: string; name_en: string; identity: string; github: string };

export const personLd = (site: URL, profile: Profile, knowsAbout: string[] = []) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': new URL('/#person', site).href,
  name: profile.name_ko,
  alternateName: profile.name_en,
  jobTitle: profile.identity,
  url: new URL('/', site).href,
  email: `mailto:${SITE.email}`,
  sameAs: [profile.github],
  ...(knowsAbout.length ? { knowsAbout } : {}),
});

export const blogPostingLd = (site: URL, post: Post, profile: Profile) => {
  const url = new URL(`/blog/${post.id}/`, site).href;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.data.title,
    description: post.data.description,
    datePublished: post.data.publishedAt.toISOString(),
    ...(post.data.updatedAt ? { dateModified: post.data.updatedAt.toISOString() } : {}),
    inLanguage: 'ko-KR',
    keywords: post.data.tags.join(', '),
    url,
    mainEntityOfPage: url,
    image: new URL('/og.png', site).href,
    author: { '@type': 'Person', '@id': new URL('/#person', site).href, name: profile.name_ko, url: new URL('/', site).href },
  };
};
