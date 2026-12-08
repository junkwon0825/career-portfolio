// 배포 전 공개 산출물 검사. 사용: SITE_URL=https://... npm run build && npm run check:release
//  1. dist/ 에 localhost, 내부 검증 표시, 로컬 경로, 비공개 메모, secret 패턴이 없는지
//  2. git 추적 파일에 내부 표시·로컬 경로·secret 이 없는지 (의도된 정의 위치는 예외)
//  3. draft 글이 dist·sitemap·RSS 에 없는지, sitemap·RSS 가 절대 URL인지
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIST = join(ROOT, 'dist');
const TEXT = /\.(html|xml|txt|json|js|css|svg|webmanifest)$/;
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

const COMMON = [
  [/user_statement|needs_verification|not_supported|verification_status/, '내부 검증 표시'],
  [/career-private/, '비공개 데이터 경로 (career-private)'],
  [/[A-Za-z]:\\(?:Users|projects)|[A-Za-z]:\/(?:Users|projects)\/|\/Users\/[a-z]/i, '로컬 절대 경로'],
  [/(?:192\.168|10\.\d+\.\d+)\.\d+|0\d{1,2}-\d{3,4}-\d{4}|password\s*[:=]/i, '로컬 IP·전화번호·password'],
  [/\[본인 확인\]|open_questions|interview_story/, '비공개 메모'],
  [/학번/, '학번'],
  [/(?:ghp|gho|github_pat|sk-ant|sk-proj|xox[bp])_?[A-Za-z0-9_-]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY/, 'secret 패턴'],
];
const problems = [];

// 1. dist
if (!existsSync(DIST)) {
  console.error('dist/ 가 없습니다. 먼저 build 하세요.');
  process.exit(1);
}
for (const f of walk(DIST).filter((f) => TEXT.test(f))) {
  const t = readFileSync(f, 'utf8');
  for (const [re, label] of [...COMMON, [/localhost|127\.0\.0\.1/, 'localhost'], [/sourceMappingURL/, 'source map 참조']]) {
    if (re.test(t)) problems.push(`dist/${relative(DIST, f)}: ${label}`);
  }
}
if (walk(DIST).some((f) => f.endsWith('.map'))) problems.push('dist: .map 파일 존재');

// 3. draft / sitemap / rss
const drafts = readdirSync(join(ROOT, 'src/content/blog'))
  .filter((f) => /\.mdx?$/.test(f) && /^draft:\s*true/m.test(readFileSync(join(ROOT, 'src/content/blog', f), 'utf8')))
  .map((f) => f.replace(/\.mdx?$/, ''));
for (const id of drafts) {
  if (existsSync(join(DIST, 'blog', id))) problems.push(`draft 페이지가 빌드됨: ${id}`);
  for (const x of ['sitemap-0.xml', 'rss.xml']) if (readFileSync(join(DIST, x), 'utf8').includes(`/blog/${id}/`)) problems.push(`draft가 ${x}에 있음: ${id}`);
}
for (const x of ['sitemap-0.xml', 'rss.xml']) {
  const locs = [...readFileSync(join(DIST, x), 'utf8').matchAll(/<(?:loc|link)>([^<]+)<\//g)].map((m) => m[1]);
  if (!locs.length || locs.some((u) => !/^https:\/\//.test(u))) problems.push(`${x}: https 절대 URL이 아닌 항목`);
}

// 2. git 추적 파일 (이 검사 스크립트와 내부 표시를 걸러내는 코드 자체는 예외)
// 의도된 위치: 누출 검사 패턴 자체, 공개 투영기의 기본 입력 경로(../career-private), 미확인 값을 숨기는 필터, .gitignore 차단 규칙
const ALLOW = new Set(['scripts/check-release.mjs', 'scripts/content-consistency-check.mjs', 'scripts/build-public-data.mjs', 'src/lib/career.ts', '.gitignore']);
const tracked = execSync('git ls-files', { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((f) => f && (TEXT.test(f) || /\.(ts|mjs|astro|mdx?|ya?ml|md)$/.test(f) || /(^|\/)\.git(ignore|attributes)$/.test(f)));
for (const f of tracked) {
  if (ALLOW.has(f) || !existsSync(join(ROOT, f))) continue;
  const t = readFileSync(join(ROOT, f), 'utf8');
  for (const [re, label] of COMMON) if (re.test(t)) problems.push(`${f}: ${label}`);
}

if (problems.length) {
  console.error('공개 산출물 검사 실패:\n' + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`공개 산출물 검사 통과 (dist 텍스트 파일, git 추적 파일 ${tracked.length}개, draft ${drafts.length}개 미노출 확인)`);
