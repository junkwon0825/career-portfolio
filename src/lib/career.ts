import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>['data'];

/** career.yaml 의 미확인 값은 사이트에 노출하지 않는다 */
const UNKNOWN = new Set(['needs_verification', 'user_statement', 'not_supported']);
export const known = <T>(v: T | null | undefined): T | undefined =>
  v === null || v === undefined || (typeof v === 'string' && UNKNOWN.has(v)) ? undefined : v;

export async function getProfile() {
  const entry = await getEntry('profile', 'profile');
  if (!entry) throw new Error('career.yaml: profile 누락');
  return entry.data;
}

export async function getProjects() {
  return (await getCollection('projects')).map((e) => e.data);
}

export async function getFeaturedProjects() {
  const priority = [
    'carla-npu-autonomous-driving',
    'council-minutes-ai',
    'port-vessel-matching',
    'lane-segmentation',
    'lka-control',
    'smart-factory-npu',
  ];
  const bySlug = new Map((await getProjects()).map((p) => [p.slug, p]));
  return priority.map((slug) => bySlug.get(slug)).filter((p): p is Project => Boolean(p));
}

export async function getProject(slug: string) {
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) throw new Error(`career.yaml: 프로젝트 ${slug} 없음`);
  return p;
}

/** 공개 GitHub 링크만 반환 (비공개·미확인은 undefined) */
export const githubUrl = (p: Project) => {
  const g = known(p.github);
  return g && g.startsWith('https://github.com/') ? g : undefined;
};

export const periodLabel = (p: Project) => known(p.period);

/** Case Study 가 있는 프로젝트 slug 집합 */
export async function getCaseSlugs() {
  return new Set((await getCollection('cases')).map((c) => c.data.project));
}

const GROUP_ANCHOR: Record<string, string> = {
  flagship: 'flagship',
  automotive: 'automotive',
  vision: 'vision',
  ml: 'ml',
  ongoing: 'ongoing',
};

/**
 * 프로젝트로 가는 링크. 상세 페이지가 있으면 상세로, 없으면 목록의 해당 분류로 보낸다.
 * (상세 페이지가 생기기 전에도 깨진 링크가 생기지 않게 한다)
 */
export async function projectHref(slug: string) {
  if ((await getCaseSlugs()).has(slug)) return `/projects/${slug}/`;
  const p = await getProject(slug);
  return `/projects/#${GROUP_ANCHOR[p.web?.group ?? 'flagship']}`;
}

export const teamLabel = (p: Project) => {
  const n = known(p.team_size);
  if (n === 1 || p.project_type === 'personal') return '개인';
  return typeof n === 'number' ? `${n}인 팀` : undefined;
};
