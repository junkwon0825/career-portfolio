/** 사이트 공통 설정. 경력 사실관계는 data/career.yaml 에만 둔다. */
export const SITE = {
  title: '권준 | Mobility AI · Physical AI Engineer',
  description: '자동차 시스템, Computer Vision, AI Agent, Edge AI를 연결하는 권준의 프로젝트 및 기술 기록',
  email: 'rnjswns08250@gmail.com',
  github: 'https://github.com/junkwon0825',
};

export const NAV = [
  { href: '/', label: '홈' },
  { href: '/about/', label: '소개' },
  { href: '/projects/', label: '프로젝트' },
  { href: '/resume/', label: '이력서' },
  { href: '/blog/', label: '기술 블로그' },
  { href: '/contact/', label: '연락처' },
] as const;
