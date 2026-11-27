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
  return (await getProjects())
    .filter((p) => p.web?.featured !== undefined)
    .sort((a, b) => (a.web!.featured ?? 99) - (b.web!.featured ?? 99));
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

export const teamLabel = (p: Project) => {
  const n = known(p.team_size);
  if (n === 1 || p.project_type === 'personal') return '개인';
  return typeof n === 'number' ? `${n}인 팀` : undefined;
};
