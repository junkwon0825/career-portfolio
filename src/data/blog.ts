/** 블로그 카테고리: slug(URL) → 표시 이름. 순서가 index 표시 순서 */
export const BLOG_CATEGORIES = {
  'autonomous-driving': 'Autonomous Driving',
  'computer-vision': 'Computer Vision',
  'ai-agent': 'AI Agent',
  'edge-ai': 'Edge AI / NPU',
  'automotive-software': 'Automotive Software',
  'paper-study': 'Paper Study',
  retrospective: 'Project Retrospective',
} as const;
export type BlogCategory = keyof typeof BLOG_CATEGORIES;
