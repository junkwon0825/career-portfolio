// 비공개 career.evidence.yaml → 공개용 data/career.public.yaml 투영(projection).
//
// 원칙: whitelist 방식. 여기 나열하지 않은 필드는 공개 파일에 들어가지 않는다.
//   - 내부 검증 표시(user_statement, needs_verification, not_supported)는 값·항목·괄호 메모째 제거
//   - verification_status, open_questions, interview_story, 로컬 경로 evidence 등은 제외
//   - tier: excluded 와 공개 근거 없는 미확인 항목은 프로젝트째 제외
//
// 사용:
//   node scripts/build-public-data.mjs                       # 기본 경로
//   node scripts/build-public-data.mjs --in a.yaml --out b.yaml
//   CAREER_EVIDENCE=path/to/career.evidence.yaml node scripts/build-public-data.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load, dump } from 'js-yaml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const input = resolve(arg('--in') ?? process.env.CAREER_EVIDENCE ?? resolve(root, '../career-private/data/career.evidence.yaml'));
const output = resolve(arg('--out') ?? resolve(root, 'data/career.public.yaml'));

if (!existsSync(input)) {
  console.error(`비공개 원본을 찾을 수 없습니다: ${input}\n공개 파일(${output})은 그대로 둡니다.`);
  process.exit(1);
}

// MANUAL OVERRIDE 가드: 공개 파일이 수동 수정본이면 원본 동기화 전에는 덮어쓰지 않는다.
if (existsSync(output) && readFileSync(output, 'utf8').startsWith('# MANUAL OVERRIDE') && !process.argv.includes('--force')) {
  console.error(`${output} 는 MANUAL OVERRIDE 상태입니다. 변경을 비공개 원본에 옮긴 뒤 --force 로 재생성하세요.`);
  process.exit(1);
}

const INTERNAL = /user_statement|needs_verification|not_supported/;
const isInternal = (v) => typeof v === 'string' && INTERNAL.test(v.trim()) && v.trim().split(/\s+/).length === 1;

/** 문자열에서 내부 메모 괄호를 제거: "… 통합 (user_statement)" → "… 통합" */
const cleanText = (s) => s.replace(/\s*\([^()]*(?:user_statement|needs_verification|not_supported)[^()]*\)/g, '').trim();

/** 값 정리: 내부 토큰 제거, 배열은 항목 필터, 문자열은 괄호 메모 제거 */
const clean = (v) => {
  if (v === null || v === undefined) return undefined;
  if (typeof v === 'string') {
    if (isInternal(v)) return undefined;
    const t = cleanText(v);
    return INTERNAL.test(t) ? undefined : t;
  }
  if (Array.isArray(v)) {
    const out = v.map(clean).filter((x) => x !== undefined && !(typeof x === 'object' && Object.keys(x).length === 0));
    return out.length ? out : undefined;
  }
  if (typeof v === 'object') {
    const out = {};
    for (const [k, x] of Object.entries(v)) {
      if (/verification|^evidence_note$/.test(k)) continue;
      const c = clean(x);
      if (c !== undefined) out[k] = c;
    }
    return Object.keys(out).length ? out : undefined;
  }
  return v;
};

const pick = (obj, keys) => {
  const out = {};
  for (const k of keys) {
    if (!(k in obj)) continue;
    const c = clean(obj[k]);
    if (c !== undefined) out[k] = c;
  }
  return out;
};

const PROJECT_KEYS = [
  'slug', 'tier', 'order', 'title', 'category', 'period', 'project_type', 'competition', 'team_size',
  'leadership_role', 'status', 'summary', 'problem', 'my_role', 'team_scope', 'architecture', 'technologies',
  'implementation', 'experiments', 'metrics', 'metric_scope', 'failures', 'decisions', 'lessons',
  'github', 'report', 'presentation', 'demo', 'related', 'note', 'web',
];
const METRIC_KEYS = ['name', 'value', 'scope', 'compare', 'owner', 'evidence', 'setting'];

const doc = load(readFileSync(input, 'utf8'));

// YAML flow mapping 안의 쉼표가 값을 쪼개 모르는 키를 만들면 조용히 버려지지 않게 실패시킨다
// (예: {name: A (B, C)} → name: "A (B", "C)": null)
const KNOWN_METRIC_KEYS = new Set([...['name', 'value', 'scope', 'compare', 'owner', 'evidence', 'setting'], 'setting_verification']);
const badMetrics = (doc.projects ?? []).flatMap((p) =>
  (p.metrics ?? []).filter((m) => Object.keys(m).some((k) => !KNOWN_METRIC_KEYS.has(k))).map((m) => `${p.slug}: ${JSON.stringify(m)}`),
);
if (badMetrics.length) {
  console.error('metrics에 알 수 없는 키가 있습니다 (값 안의 쉼표를 따옴표로 감싸세요):\n' + badMetrics.join('\n'));
  process.exit(1);
}

const projects = (doc.projects ?? [])
  .filter((p) => p.tier !== 'excluded')
  // 공개 근거도 없고 미확인인 항목(예: 정리 자료 위치 미확인)은 제외
  .filter((p) => !(isInternal(p.verification_status) && !p.github && !p.web))
  .map((p) => {
    const out = pick(p, PROJECT_KEYS);
    if (p.metrics) out.metrics = p.metrics.map((m) => pick(m, METRIC_KEYS));
    // 공개 evidence 는 공개 저장소 안의 파일명만 (로컬 경로·설명 문구 제외)
    if (out.metrics) for (const m of out.metrics) if (m.evidence && !/^[\w*.\-/|]+$/.test(m.evidence)) delete m.evidence;
    // 하드웨어는 검증된 항목만 목록으로 공개
    if (p.hardware_evidence) {
      const verified = Object.entries(p.hardware_evidence).filter(([, s]) => s === 'verified').map(([k]) => k);
      if (verified.length) out.hardware = verified;
    }
    return out;
  });

const profile = (() => {
  const p = doc.profile ?? {};
  const out = pick(p, ['name_ko', 'name_en', 'identity', 'tagline', 'philosophy', 'summary', 'github']);
  if (p.education) out.education = pick(p.education, ['school', 'major', 'status', 'resume_label_ko', 'resume_label_en']);
  if (p.training) out.training = p.training.map((t) => pick(t, ['name', 'period', 'hours']));
  return out;
})();

// Core Skills: 기술마다 실제로 쓴 공개 프로젝트가 있어야 한다 (근거 없는 기술 나열 방지)
const publicSlugs = new Set(projects.map((p) => p.slug));
const skills = (doc.skills ?? []).map((g) => ({
  group: g.group,
  items: g.items.map((it) => {
    const missing = (it.projects ?? []).filter((s) => !publicSlugs.has(s));
    if (!it.projects?.length || missing.length) {
      console.error(`skills: "${it.name}" 의 근거 프로젝트가 없거나 공개되지 않았습니다: ${missing.join(', ') || '(없음)'}`);
      process.exit(1);
    }
    return { name: it.name, projects: it.projects };
  }),
}));

const pub = {
  profile,
  projects,
  ...(skills.length ? { skills } : {}),
  ...pick(doc, ['other_experience', 'certifications', 'languages']),
};

// 최종 안전장치: 내부 토큰이 하나라도 남으면 실패
const text = dump(pub, { lineWidth: 120, noRefs: true });
const leaked = text.split('\n').filter((l) => INTERNAL.test(l) || /open_questions|interview_story|C:\\\\|C:\//.test(l));
if (leaked.length) {
  console.error('공개 데이터에 내부 정보가 남았습니다:\n' + leaked.join('\n'));
  process.exit(1);
}

const header =
  '# 자동 생성 파일 — 직접 수정하지 마세요.\n' +
  '# 원본: 비공개 career.evidence.yaml (scripts/build-public-data.mjs 로 투영)\n' +
  '# 내부 검증 메타데이터는 포함되지 않습니다.\n\n';
writeFileSync(output, header + text, 'utf8');
console.log(`공개 데이터 생성: ${output} (프로젝트 ${projects.length}개)`);
