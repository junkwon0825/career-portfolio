// dist/ 의 모든 HTML에서 내부 링크(/...)가 실제 빌드 결과에 존재하는지 검사한다.
// 사용: npm run build && node scripts/check-links.mjs [--external]
//   --external : github.com 링크도 HTTP 상태를 확인 (네트워크 필요)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const checkExternal = process.argv.includes('--external');

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
  });

const exists = (urlPath) => {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  const base = join(DIST, clean);
  return existsSync(base) && statSync(base).isFile() ? true : existsSync(join(base, 'index.html'));
};

const broken = [];
const external = new Set();
for (const file of walk(DIST)) {
  const html = readFileSync(file, 'utf8');
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('/') && !url.startsWith('//')) {
      if (!exists(url)) broken.push(`${relative(DIST, file)} → ${url}`);
    } else if (url.startsWith('https://github.com/')) {
      external.add(url);
    }
  }
}

if (checkExternal) {
  for (const url of external) {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow' }).catch(() => null);
    if (!res || res.status >= 400) broken.push(`(external) ${url} → ${res ? res.status : 'network error'}`);
  }
}

const unique = [...new Set(broken)];
if (unique.length) {
  console.error(`깨진 링크 ${unique.length}건:`);
  for (const b of unique) console.error('  ' + b);
  process.exit(1);
}
console.log(`링크 검사 통과 (내부 HTML ${walk(DIST).length}개${checkExternal ? `, GitHub ${external.size}개` : ''})`);
