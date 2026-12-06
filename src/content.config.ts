import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { load as loadYaml } from 'js-yaml';
import { BLOG_CATEGORIES, type BlogCategory } from './data/blog';

/**
 * data/career.public.yaml (비공개 원본에서 투영된 공개 데이터)이 사이트의 Single Source of Truth.
 * 프로젝트 사실관계는 여기서만 읽고, 페이지·컴포넌트에 숫자를 직접 적지 않는다.
 */
const CAREER_YAML = 'data/career.public.yaml';

type CareerDoc = { profile: Record<string, unknown>; projects: Array<Record<string, unknown> & { slug: string }> };
const parseCareer = (text: string) => loadYaml(text) as CareerDoc;

const metric = z.object({
  name: z.string(),
  value: z.string(),
  scope: z.string().optional(),
  compare: z.string().optional(),
  owner: z.string().optional(),
  evidence: z.string().optional(),
  setting: z.string().optional(),
});

const projects = defineCollection({
  loader: file(CAREER_YAML, {
    parser: (text) => parseCareer(text).projects.map((p) => ({ id: p.slug, ...p })),
  }),
  schema: z
    .object({
      slug: z.string(),
      tier: z.enum(['flagship', 'strong', 'ongoing', 'supporting', 'excluded']),
      order: z.number().optional(),
      title: z.string(),
      category: z.array(z.string()).optional(),
      period: z.string().optional(),
      project_type: z.string().optional(),
      competition: z.string().optional(),
      team_size: z.union([z.number(), z.string()]).optional(),
      leadership_role: z.string().nullable().optional(),
      status: z.string().optional(),
      summary: z.string().optional(),
      problem: z.string().optional(),
      my_role: z.array(z.string()).optional(),
      team_scope: z.array(z.string()).nullable().optional(),
      architecture: z.string().optional(),
      technologies: z.array(z.string()).optional(),
      metrics: z.array(metric).optional(),
      metric_scope: z.string().nullable().optional(),
      failures: z.array(z.string()).optional(),
      decisions: z.array(z.string()).optional(),
      lessons: z.array(z.string()).optional(),
      github: z.string().nullable().optional(),
      report: z.string().nullable().optional(),
      presentation: z.string().nullable().optional(),
      web: z
        .object({
          featured: z.number().optional(),
          group: z.enum(['flagship', 'automotive', 'vision', 'ml', 'ongoing']),
          tags: z.array(z.string()).min(1).max(5),
          problem: z.string(),
          role_label: z.string(),
          /** 좁은 자리(이력서 근거 목록, 블로그 관련 프로젝트)용 짧은 이름 */
          short_title: z.string(),
          /** 대표 수치 1개. scope(측정 범위)는 필수 */
          highlight: z.object({ value: z.string(), label: z.string(), scope: z.string() }).strict().optional(),
          /** 정량 수치가 맞지 않는 프로젝트의 핵심 결과 */
          outcome: z.object({ title: z.string(), detail: z.string() }).strict().optional(),
          /** 진행 중 프로젝트: 결과 수치 없이 현재 상태만 */
          ongoing: z
            .object({ goal: z.string(), current_role: z.string(), stage: z.string(), planned_tech: z.array(z.string()) })
            .strict()
            .optional(),
          image: z.string().optional(),
          /** Web Resume 요약 (문제 / 역할 / 결과) */
          resume: z
            .object({ order: z.number(), problem: z.string(), role: z.string(), result: z.string() })
            .strict()
            .optional(),
        })
        .strict()
        .refine((w) => !(w.highlight && w.outcome), { message: 'highlight와 outcome 중 하나만 사용' })
        .optional(),
    })
    .loose(),
});

const profile = defineCollection({
  loader: file(CAREER_YAML, {
    parser: (text) => [{ id: 'profile', ...parseCareer(text).profile }],
  }),
  schema: z
    .object({
      name_ko: z.string(),
      name_en: z.string(),
      identity: z.string(),
      tagline: z.string(),
      philosophy: z.string(),
      summary: z.string(),
      github: z.url(),
      education: z.object({ school: z.string(), major: z.string(), status: z.string() }).loose(),
      training: z.array(z.object({ name: z.string(), period: z.string(), hours: z.number().optional(), detail: z.string().optional() })).default([]),
    })
    .loose(),
});

/** Web Resume Core Skills. 기술마다 근거 프로젝트(career slug)가 있다 */
const skills = defineCollection({
  loader: file(CAREER_YAML, {
    parser: (text) =>
      ((loadYaml(text) as { skills?: Array<{ group: string; items: unknown[] }> }).skills ?? []).map((g, i) => ({
        id: String(i).padStart(2, '0'),
        ...g,
      })),
  }),
  schema: z.object({
    group: z.string(),
    items: z.array(z.object({ name: z.string(), projects: z.array(z.string()).default([]) }).strict()).min(1),
  }),
});

/** 이력서 하단 경험 · 자격 */
const extras = defineCollection({
  loader: file(CAREER_YAML, {
    parser: (text) => {
      const d = loadYaml(text) as Record<string, unknown>;
      return [{ id: 'extras', other_experience: d.other_experience ?? [], certifications: d.certifications ?? [], languages: d.languages ?? [] }];
    },
  }),
  schema: z.object({
    other_experience: z.array(z.object({ title: z.string(), period: z.string().optional(), section: z.string() }).strict()),
    certifications: z.array(z.string()),
    languages: z.array(z.string()),
  }),
});

/**
 * 프로젝트 Case Study 본문 (MDX). 프로젝트 요약 수치는 career.yaml 에서 읽고,
 * 여기에는 버전별 세부 측정값과 서술만 둔다. 세부 수치는 evidence 링크를 함께 단다.
 */
const cases = defineCollection({
  loader: glob({ base: './src/content/cases', pattern: '**/*.mdx' }),
  schema: z.object({
    project: z.string(), // career.yaml slug
    subtitle: z.string(),
    status: z.string(),
    question: z.string(),
    disclaimer: z.string().optional(),
    /** 하단 관련 프로젝트 (career slug) */
    related: z.array(z.string()).default([]),
    /** 소스 비공개 등 상단 알림 */
    notice: z.string().optional(),
  }),
});

/**
 * 기술 블로그. publishedAt(글 작성일)과 projectPeriod(다룬 프로젝트 기간)는 분리한다.
 * draft: true 는 production build에서 페이지·목록·RSS·sitemap 모두 제외.
 */
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z
    .object({
      title: z.string(),
      description: z.string().max(200),
      publishedAt: z.coerce.date(),
      updatedAt: z.coerce.date().optional(),
      projectPeriod: z.string().optional(),
      category: z.enum(Object.keys(BLOG_CATEGORIES) as [BlogCategory, ...BlogCategory[]]),
      tags: z.array(z.string()).min(1).max(6),
      series: z.string().optional(),
      draft: z.boolean(),
      featured: z.boolean().default(false),
      relatedProjects: z.array(z.string()).default([]),
    })
    .strict()
    .refine((d) => !d.updatedAt || d.updatedAt >= d.publishedAt, { message: 'updatedAt은 publishedAt 이후여야 함' }),
});

/** Furiosa RNGD NPU Inference / Serving Path, Technical Paper Study (Final 이력서 문구 기준) */
const technicalExperience = defineCollection({
  loader: file(CAREER_YAML, {
    parser: (text) => ((loadYaml(text) as { technical_experience?: Array<Record<string, unknown> & { id: string }> }).technical_experience ?? []).map((t) => ({ ...t })),
  }),
  schema: z.object({
    title: z.string(),
    scope: z.string(),
    lines: z.array(z.string()).min(1),
    study_note: z.string().optional(),
    weeks: z.array(z.object({ week: z.number(), topic: z.string(), note: z.string(), slides: z.number() })).optional(),
  }),
});

export const collections = { projects, profile, skills, extras, cases, blog, technicalExperience };
