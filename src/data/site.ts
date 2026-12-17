/** 사이트 공통 설정. 경력 사실관계는 data/career.yaml 에만 둔다. */
export const SITE = {
  title: '권준 | Computer Vision · Physical AI Engineer',
  description: '자동차 제어, Computer Vision, AI Systems, Edge/NPU를 잇는 권준의 프로젝트와 기술 기록',
  /** 화면에 표시하는 대표 직무. 경력 사실관계는 career.yaml, 표시용 직무명만 여기서 정한다 */
  identity: 'Computer Vision / Physical AI Engineer',
  email: 'rnjswns08250@gmail.com',
  github: 'https://github.com/junkwon0825',
};

export const NAV = [
  { href: '/', label: '홈' },
  { href: '/work/', label: '프로젝트 · 스터디' },
  { href: '/papers/', label: '논문 공부' },
  { href: '/resume/', label: '이력서' },
  { href: '/blog/', label: '기술 노트' },
  { href: '/about/', label: '소개 · 연락' },
] as const;
