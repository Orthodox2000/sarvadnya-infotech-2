// CHANGE: 2026-12-19 — deterministic regression for the SEO/schema/CTA/tracking pass.
// Covers the new context-matched CTAs, HowTo/LocalBusiness schema builders, and the
// source wiring for ConversionTracker + markdown image dimensions. No server, no DB,
// no AI, no emails.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SECTIONS } from '../lib/learn-tally-curriculum.ts';
import { getInsightsCta } from '../lib/insights-cta.ts';
import { getNewsCta } from '../lib/news-utils.ts';
import { howToJsonLd, localBusinessJsonLd, orgJsonLd } from '../lib/seo.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ${name} ... PASS`);
    passed += 1;
  } catch (err) {
    console.log(`  ${name} ... FAIL — ${err.message}`);
    failed += 1;
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}
function read(rel) {
  return readFileSync(join(ROOT, rel), 'utf8');
}

console.log('\n🧭 SEO / CTA / Schema regression (deterministic)\n');

console.log('🔗 Tally Insights CTAs');
test('every curriculum section resolves to a specific CTA with valid internal links', () => {
  for (const section of SECTIONS) {
    const cta = getInsightsCta(section.id);
    assert(cta && cta.title && cta.body, `missing CTA copy for ${section.id}`);
    assert(cta.primary && cta.primary.label && cta.primary.href.startsWith('/'), `bad primary link for ${section.id}`);
    if (cta.secondary) {
      assert(cta.secondary.label && cta.secondary.href.startsWith('/'), `bad secondary link for ${section.id}`);
    }
    assert(cta.primary.href !== '/contact', `section ${section.id} still uses generic /contact CTA`);
  }
});
test('TSS and cloud sections point at the commercial pages', () => {
  assert(getInsightsCta('tss-licensing-cloud').primary.href === '/services/tss');
  assert(getInsightsCta('tss-licensing-cloud').secondary.href === '/cloud/tallycloudaccess');
  assert(getInsightsCta('inventory').primary.href === '/modules');
  assert(getInsightsCta('payroll-hrms').primary.href === '/hrms');
});
test('unknown section falls back to the generic contact CTA', () => {
  const cta = getInsightsCta('does-not-exist');
  assert(cta.primary.href === '/contact' && cta.primary.label === 'Talk to our team');
});

console.log('📰 News CTAs');
test('TSS, cloud, backup and module articles map to the right pages', () => {
  assert(getNewsCta({ slug: 'tally-tss-expiry-meaning' }).href === '/services/tss');
  assert(getNewsCta({ slug: 'tally-cloud-access' }).href === '/cloud/tallycloudaccess');
  assert(getNewsCta({ title: 'Cloud backup for Tally data' }).href === '/cloud/backup-for-tally');
  assert(getNewsCta({ title: 'Tally on WhatsApp for invoices' }).href === '/services/tally-on-whatsapp');
  assert(getNewsCta({ title: 'Transport module lorry receipt' }).href === '/modules/logistics-transport');
});
test('generic/unknown articles return null (no forced CTA)', () => {
  assert(getNewsCta({ slug: 'random-company-announcement', title: 'Random company announcement' }) === null);
  assert(getNewsCta({}) === null);
});

console.log('🧩 Structured data builders');
test('howToJsonLd emits HowTo with positioned steps and canonical URL', () => {
  const ld = howToJsonLd({
    name: 'Create a ledger',
    description: 'Steps',
    steps: ['Open Go To', 'Create ledger'],
    path: '/tally-insights/company-masters/masters-ledgers-groups',
  });
  assert(ld['@type'] === 'HowTo');
  assert(ld.url === 'https://sarvadnyainfotech.com/tally-insights/company-masters/masters-ledgers-groups');
  assert(Array.isArray(ld.step) && ld.step.length === 2);
  assert(ld.step[0].position === 1 && ld.step[1].position === 2);
  assert(ld.step[0]['@type'] === 'HowToStep');
});
test('LocalBusiness and Organization JSON-LD stay honest (no rating, sameAs present)', () => {
  const org = orgJsonLd();
  const lb = localBusinessJsonLd();
  assert(org['@type'] === 'Organization' && org.name === 'Sarvadnya Infotech LLP');
  assert(lb['@type'] === 'LocalBusiness' && lb.telephone && lb.address);
  assert(Array.isArray(lb.sameAs) && lb.sameAs.length >= 3);
  assert(!/aggregateRating/.test(JSON.stringify([org, lb])), 'rating must not be emitted');
});

console.log('🔌 Source wiring');
test('root layout mounts LocalBusiness JSON-LD alongside Organization + WebSite', () => {
  const layout = read('app/layout.tsx');
  assert(/localBusinessJsonLd/.test(layout));
  assert(/localBusinessJsonLd\(\)/.test(layout));
});
test('lesson page emits HowTo JSON-LD and renders the section CTA', () => {
  const page = read('app/(site)/tally-insights/[section]/[lesson]/page.tsx');
  assert(/howToJsonLd/.test(page) && /howToJsonLd\(\{/.test(page));
  assert(/getInsightsCta/.test(page) && /nextStep\.primary\.href/.test(page));
});
test('news page renders the context-matched CTA', () => {
  const page = read('app/(site)/news/[slug]/page.tsx');
  assert(/getNewsCta/.test(page) && /newsCta\.href/.test(page));
});
test('ConversionTracker is mounted once and pushes conversion_click events', () => {
  const layout = read('app/(site)/layout.tsx');
  const tracker = read('app/components/ConversionTracker.tsx');
  assert((layout.match(/<ConversionTracker \/>/g) || []).length === 1);
  assert(/conversion_click/.test(tracker));
  assert(/tel:/.test(tracker) && /wa\.me/.test(tracker) && /\.pdf/.test(tracker));
});
// CHANGE: 2026-12-24 — MarkdownBody now uses a per-image dimension map with the original
// 1122x1402 release-note fallback, so wide TallyPrime UI screenshots reserve their real ratio.
test('markdown images carry intrinsic width/height (CLS protection)', () => {
  const md = read('app/components/TallyInsights/MarkdownBody.tsx');
  assert(/DEFAULT_IMAGE_DIMENSIONS\s*=\s*\{\s*width:\s*1122,\s*height:\s*1402\s*\}/.test(md));
  assert(/width=\{dims\.width\}/.test(md) && /height=\{dims\.height\}/.test(md));
  assert(md.includes("'/images/insights/tally-edit-log-screen.webp'") && md.includes('width: 1183, height: 345'));
  assert(md.includes("'/images/insights/tally-edit-log-reports.webp'") && md.includes('width: 982, height: 351'));
});

console.log(`\n${failed === 0 ? '✅' : '❌'} SEO/CTA: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
