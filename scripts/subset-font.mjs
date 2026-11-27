// Pretendard Variable 을 사이트에서 실제로 쓰는 글자만 남긴 woff2 하나로 만든다.
// (dynamic-subset CSS는 긴 한국어 페이지에서 woff2 17–18개를 받으며 매번 재배치가 일어나 LCP/TBT가 나빴다)
//
// 사용:
//   npm run fonts          소스에서 글자를 모아 public/fonts/pretendard-subset.woff2 생성
//   npm run fonts -- --check   build된 dist 의 글자가 모두 subset에 있는지만 검사 (없으면 실패)
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import subsetFont from 'subset-font';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SRC_FONT = join(ROOT, 'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2');
const OUT = join(ROOT, 'public/fonts/pretendard-subset.woff2');
const CHARS = join(ROOT, 'scripts/fonts/pretendard-subset.chars.txt');

const walk = (d, re) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p, re) : re.test(p) ? [p] : [];
  });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i)).join('');

if (process.argv.includes('--check')) {
  const have = new Set(readFileSync(CHARS, 'utf8'));
  const missing = new Set();
  for (const f of walk(join(ROOT, 'dist'), /\.html$/)) {
    const text = readFileSync(f, 'utf8')
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
      .replace(/<[^>]+>/g, ' ');
    for (const ch of text) if (/[가-힣ㄱ-ㆎ]/.test(ch) && !have.has(ch)) missing.add(ch);
  }
  if (missing.size) {
    console.error(`폰트 subset에 없는 한글 ${missing.size}자: ${[...missing].join('')}\n→ npm run fonts 로 다시 생성하세요.`);
    process.exit(1);
  }
  console.log('폰트 subset 검사 통과 (dist의 한글이 모두 포함됨)');
  process.exit(0);
}

// 소스 전체(콘텐츠·컴포넌트·공개 데이터)의 글자 + 기본 라틴·기호 범위
const sources = [
  ...walk(join(ROOT, 'src'), /\.(astro|mdx?|ts)$/),
  join(ROOT, 'data/career.public.yaml'),
];
const chars = new Set(
  range(0x20, 0x7e) + range(0xa0, 0xff) + range(0x2010, 0x2044) + range(0x2190, 0x21ff) + range(0x2200, 0x22ff) + '·×°±≈≤≥∼～…※',
);
for (const f of sources) for (const ch of readFileSync(f, 'utf8')) if (ch.codePointAt(0) > 0x7f) chars.add(ch);
const text = [...chars].sort().join('');

const out = await subsetFont(readFileSync(SRC_FONT), text, { targetFormat: 'woff2' });
for (const p of [OUT, CHARS]) if (!existsSync(dirname(p))) mkdirSync(dirname(p), { recursive: true });
writeFileSync(OUT, out);
writeFileSync(CHARS, text);
console.log(`pretendard-subset.woff2: ${chars.size}자, ${Math.round(out.length / 1024)} KB`);
