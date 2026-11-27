import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { load as loadYaml } from 'js-yaml';

/**
 * data/career.yaml 이 Single Source of Truth.
 * 프로젝트 사실관계는 여기서만 읽고, 페이지·컴포넌트에 숫자를 직접 적지 않는다.
 */
const CAREER_YAML = 'data/career.yaml';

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
      verification_status: z.string().optional(),
      hardware_evidence: z.record(z.string(), z.string()).optional(),
      web: z
        .object({
          featured: z.number().optional(),
          tags: z.array(z.string()),
          problem: z.string(),
          role_label: z.string(),
          highlight: z.object({ value: z.string(), label: z.string(), scope: z.string() }).strict().optional(),
          image: z.string().optional(),
        })
        .optional(),
    })
    .passthrough(),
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
      github: z.string().url(),
    })
    .passthrough(),
});

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    projectPeriod: z.string().optional(),
    category: z.enum([
      'Autonomous Driving',
      'Computer Vision',
      'AI Agent',
      'Edge AI / NPU',
      'Automotive Software',
      'Paper Study',
      'Project Retrospective',
    ]),
    tags: z.array(z.string()).default([]),
    relatedProjects: z.array(z.string()).default([]),
    status: z.enum(['published', 'draft']).default('draft'),
  }),
});

export const collections = { projects, profile, blog };
