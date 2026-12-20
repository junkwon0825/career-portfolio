// dist 텍스트를 2026-12-06 Final 이력서·포트폴리오 수치와 대조하고 금지어를 검사한다.
// 사용: npm run build 후  node scripts/content-consistency-check.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const strip = (h) =>
  h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x([0-9a-f]+);/gi, (_, x) => String.fromCodePoint(parseInt(x, 16))).replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const pages = Object.fromEntries(htmlFiles.map((f) => [f.slice(dist.length).replaceAll('\\', '/'), readFileSync(f, 'utf8')]));
const text = Object.values(pages).map(strip).join(' \n ');
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };

// 1. Final 세트와 글자 단위로 일치해야 하는 수치/문구 (페이지 지정)
const MUST = {
  '/projects/carla-npu-autonomous-driving/index.html': ['13.7', '2.1', '121', '126', '0.991', '2.000', '2.352', '0.972', '0.992'],
  '/projects/council-minutes-ai/index.html': ['0.8969', '0.8657', '0.8814'],
  '/projects/port-vessel-matching/index.html': ['0.9951', '0.8870', '0.6811', 'Local Holdout'],
  '/projects/lane-segmentation/index.html': ['0.69166', '0.75676'],
  '/projects/lka-control/index.html': ['+10.67', '13.64', '+5.53', '4.64', '졸업프로젝트', 'Raspberry Pi 5'],
  '/projects/smart-factory-npu/index.html': ['CURRENT', 'IN PROGRESS', 'FINAL TARGET', '채택 모델 0개', 'RSW', '12'],
  '/resume/index.html': ['Furiosa RNGD NPU Inference / Serving Path', 'Furiosa NPU Serving Study (학습 기록)', 'Technical Paper Study', 'Computer Vision', 'Models', 'Evaluation', 'Edge AI / Inference', 'Programming / Frameworks', 'Development', '2027.02 졸업예정', 'Computer Vision / Physical AI Engineer', 'Physical AI Smart Factory'],
  '/index.html': ['Computer Vision / Physical AI Engineer', 'About me', 'Selected', 'Index', 'Smart Factory', '시뮬레이션'],
  // Work 허브 (v4): 발표자료 기준 수치와 재검증된 CARLA 헤드라인
  '/work/carla-npu-autonomous-driving/index.html': ['7/10 → 0/10', '4.47', '121–126', 'N=10', '실차 미검증', 'ROS 2'],
  '/work/council-minutes-ai/index.html': ['0.8969', '0.8814', 'Qwen3:8b', '6인 팀'],
  '/work/port-vessel-matching/index.html': ['0.9951', '0.8870', '0.6811', '리더보드 기록 아님'],
  '/work/smart-factory/index.html': ['IN PROGRESS', '채택 모델 0개'],
};
for (const [page, needles] of Object.entries(MUST)) {
  const t = pages[page] ? strip(pages[page]) : '';
  check(Boolean(pages[page]), `페이지 없음: ${page}`);
  for (const n of needles) check(t.includes(n), `${page}: "${n}" 없음`);
}

// 2. 직무명 일치: <title>, description, JSON-LD jobTitle, og:image:alt
const ROLE = 'Computer Vision / Physical AI Engineer';
const home = pages['/index.html'] ?? '';
check(/<title>[^<]*Computer Vision[^<]*Physical AI Engineer/.test(home), 'Home <title> 직무명');
check(home.includes(`"jobTitle":"${ROLE}"`), 'JSON-LD jobTitle');
check(home.includes(`KWON JUN · ${ROLE}`), 'og:image:alt');

// 2b. Skills = Final CV 이력서 6그룹 그대로 (Kalman Filter / CUDA Graph / Docker Compose / SSH 는 Skills에 없음)
{
  const t = pages['/resume/index.html'] ? strip(pages['/resume/index.html']) : '';
  const sk = t.slice(t.indexOf('Core Skills'), t.indexOf('Selected Projects'));
  for (const bad of ['Kalman', 'CUDA Graph', 'Docker Compose', 'SSH', 'Autonomous Driving / Control', 'AI / ML']) check(!sk.includes(bad), `Skills에 "${bad}" 포함`);
  for (const good of ['Object Detection', 'Semantic Segmentation', 'YOLO26n', 'LightGBM', 'Remote Inference', 'Regression Testing']) check(sk.includes(good), `Skills에 "${good}" 없음`);
}

// 2c. Home v4: 계측 수치는 측정 범위와 함께, 프로필 사진 포함, 상투 표현 금지
{
  const raw = pages['/index.html'] ?? '';
  check(/<img[^>]*프로필 사진/.test(raw), 'Home 프로필 사진 없음');
  const body = strip(raw.slice(raw.indexOf('<main')));
  check(body.includes('CARLA 시뮬레이션 결과'), 'Home 계측값 출처(시뮬레이션) 표기 없음');
  check(!/13\.7\s?m\s?→\s?2\.1/.test(body), 'Home에 재검증 전 CARLA 헤드라인');
  for (const w of ['열정적', '끊임없이', '융합형', '뛰어난', '꿈꾸는', '신입', '지망생']) check(!body.includes(w), `Home 상투/낮춤 표현 "${w}"`);
}

// 3. 금지어 (901,358 · 90만은 최종 의정이슈레이더 발표자료의 검색 깔때기 값이라 2026-12-09 제외)
const FORBIDDEN = [
  'Production NPU Serving', 'Production Deployment', 'Large-scale Serving', 'Real-world Serving Infrastructure', 'High-availability Serving',
  'Research Experience', 'Unity 6', 'URP', 'TOEIC', '토익', 'Arduino', 'Hailo', '010-', '학번', '4학년', 'Mobility AI · Physical AI Engineer',
  '열화상', 'thermal', 'leak', '누수 센서', '1280×720', '0.69043', '0.75864', '438,708', '586 ms', '원인 확정', '진짜 원인', '약 90 ms',
];
for (const w of FORBIDDEN) check(!text.includes(w), `금지어 "${w}" 발견`);
// 개인 기여 % 표기 (예: "기여도 60%")
check(!/기여도?\s*\d+\s*%/.test(text), '개인 기여 % 표기 발견');
// 팀 프로젝트를 개인 성과로: Smart Factory 페이지에서 "단독" 금지
check(!/Smart Factory[^.]{0,40}(단독|혼자)/.test(text), 'Smart Factory 단독 성과 표현');
// NPU 성능 저하로 단정하는 표현 금지
check(!/NPU\s*(성능|연산)\s*(저하|이\s*느려)/.test(text), 'CARLA를 NPU 성능 저하로 서술');
check(!/W8[^.]{0,30}(더 빠르|빠릅니다)/.test(text), 'W8이 빠르다는 표현');

console.log(`pages=${htmlFiles.length} failures=${failures.length}`);
for (const f of failures) console.log('FAIL', f);
process.exit(failures.length ? 1 : 0);
