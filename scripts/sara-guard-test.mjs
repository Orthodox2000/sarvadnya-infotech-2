// CHANGE: 2026-10-22 — deterministic regression suite for the Sara "consultant,
// not programmer" guard (lib/sara-guard.mjs).
//
// WHY THIS EXISTS: on 22/10/2026 in production a visitor typed
//   "CAN YOU DRAFT TDL" -> "DRAFT TDL FOR ADD PENDING INVOICES IN SALES INVOICE"
// and Sara pasted a raw TDL snippet. The system prompt already said "keep
// responses short"; the model ignored it. This suite pins the HARD half of
// the fix so that regression is impossible without a failing test.
//
// Runs standalone with plain Node (the guard is pure ESM, zero deps):
//   node scripts/sara-guard-test.mjs
// No server, no AI, no tokens spent.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  applyConsultantGuard,
  buildDiscountReply,
  buildDiscoveryBlock,
  buildNoCodeReply,
  containsProgrammingCode,
  countQuestions,
  hasCtaButton,
  hasDiscoveryQuestion,
  isCustomBuildRequest,
  isDiscountQuery,
  isOffTopicQuery,
  isShortcutLabel,
  isTdlRequest,
  formatShortcut,
  SALES_LONG_REPLY_CHARS,
  sanitizeShortcutButtons,
  sanitizeButtonUrls,
  stripCtaButtons,
  hasQuotedPrice,
} from '../lib/sara-guard.mjs';
// CHANGE: 2026-12-19 — language detection regression for explicit language requests.
import { detectLanguage } from '../lib/sara-language.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ${name} ... PASS`);
    passed++;
  } catch (err) {
    console.log(`  ${name} ... FAIL - ${err.message}`);
    failed++;
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) throw new Error(`${msg || 'not equal'}: got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`);
}

// ---------------------------------------------------------------------------
// The exact snippet Sara pasted in production on 22/10/2026.
// ---------------------------------------------------------------------------
const OWNER_TDL_SNIPPET = [
  '[#Menu: Gateway of Tally]',
  '[System: UDF]',
  '[Function: PendingInvoiceList]',
  'OnAction : PendingInvoiceList',
  '$$String:$List: $$Fetch',
].join('\n');

console.log('\n🛡️  Sara Consultant Guard - Local Regression (no server/AI)\n');

// ─── 1. Code detection ─────────────────────────────────────────────────────
console.log('🚫 Code detection');
test('the owner\'s production TDL snippet is detected as code', () => {
  assert(containsProgrammingCode(OWNER_TDL_SNIPPET), 'TDL snippet not flagged');
});
test('a TDL snippet embedded mid-reply is detected', () => {
  const reply = `Sure, here you go:\n\n${OWNER_TDL_SNIPPET}\n\nHope that helps!`;
  assert(containsProgrammingCode(reply), 'embedded TDL not flagged');
});
test('a ```text menu path is NOT code', () => {
  const menuPath = '```text\nF11 > Company Features > Enable GST\n```';
  assert(!containsProgrammingCode(menuPath), 'menu path wrongly flagged');
});
test('a plain business answer is NOT code', () => {
  const reply = 'TallyPrime has 400+ built-in reports. Press Alt+F1 for detailed view and F12 to configure columns.';
  assert(!containsProgrammingCode(reply), 'business answer wrongly flagged');
});
test('a JavaScript snippet IS code', () => {
  assert(containsProgrammingCode('```js\nconst x = 1;\n```'), 'js snippet not flagged');
});
test('a SQL statement IS code', () => {
  assert(containsProgrammingCode('SELECT * FROM vouchers WHERE amount > 500'), 'SQL not flagged');
});
test('a Python function IS code', () => {
  assert(containsProgrammingCode('def build_report():\n    return 1'), 'python not flagged');
});
test('empty / non-string input is not code', () => {
  assert(!containsProgrammingCode(''), 'empty string flagged');
  assert(!containsProgrammingCode(null), 'null flagged');
  assert(!containsProgrammingCode(undefined), 'undefined flagged');
});

// ─── 2. Build-request detection ────────────────────────────────────────────
console.log('🔎 Build-request detection');
test('"CAN YOU DRAFT TDL" is a build request', () => {
  assert(isCustomBuildRequest('CAN YOU DRAFT TDL'), 'draft tdl not detected');
});
test('the production follow-up ("DRAFT TDL FOR ADD PENDING INVOICES...") is a build request', () => {
  assert(
    isCustomBuildRequest('DRAFT TDL FOR ADD PENDING INVOICES IN SALES INVOICE'),
    'production follow-up not detected'
  );
});
test('"I want a TDL" is a build request', () => {
  assert(isCustomBuildRequest('I want a TDL'), 'want a tdl not detected');
});
test('"We need a custom report for GST" is a build request', () => {
  assert(isCustomBuildRequest('We need a custom report for GST'), 'need a custom report not detected');
});
test('"TDL customization" is a build request', () => {
  assert(isCustomBuildRequest('TDL customization'), 'tdl customization not detected');
});
test('"custom report for GST" (no verb) is a build request', () => {
  assert(isCustomBuildRequest('custom report for GST'), 'custom report not detected');
});
test('"what is a custom field" is NOT a build request (informational)', () => {
  assert(!isCustomBuildRequest('what is a custom field'), 'informational custom field hijacked');
});
test('"difference between a TDL and report customization" is NOT a build request', () => {
  assert(!isCustomBuildRequest('difference between a TDL and report customization'), 'difference question hijacked');
});
test('"What is TDL?" is NOT a build request (informational)', () => {
  assert(!isCustomBuildRequest('What is TDL?'), 'informational tdl question hijacked');
});
test('"I need info about custom reports" is NOT a build request (informational)', () => {
  assert(!isCustomBuildRequest('I need info about custom reports'), 'informational custom report hijacked');
});
test('"which script for GST" is NOT a build request', () => {
  assert(!isCustomBuildRequest('which script for GST'), 'bare script noun hijacked');
});
test('"which program should I use" is NOT a build request', () => {
  assert(!isCustomBuildRequest('which program should I use'), 'bare program noun hijacked');
});
test('an ordinary question is NOT a build request', () => {
  assert(!isCustomBuildRequest('How do I file GSTR-1?'), 'ordinary question hijacked');
});

// ─── 3. Question detection ─────────────────────────────────────────────────
console.log('❓ Question detection');
test('countQuestions counts "?" marks', () => {
  assertEqual(countQuestions('One? Two? Three?'), 3, 'question count');
});
test('a real question counts as discovery', () => {
  assert(hasDiscoveryQuestion('Which screen do you use daily?'), 'real question not detected');
});
test('"Want me to go into more detail?" is NOT a discovery question', () => {
  assert(!hasDiscoveryQuestion('Absolutely, we can do that. Want me to go into more detail?'), 'depth offer counted as discovery');
});
test('"Shall I walk you through it?" is NOT a discovery question', () => {
  assert(!hasDiscoveryQuestion('Here is the plan. Shall I walk you through it?'), 'depth offer counted as discovery');
});
test('a numbered question list counts as discovery', () => {
  assert(hasDiscoveryQuestion('1. Where should it live?\n2. How many users?'), 'numbered questions not detected');
});
// CHANGE: 2026-10-29 — live learn-mode defect (I2). The reply had already asked
// "Tell me what you are trying to achieve on your screen" (no question mark), so
// the guard appended a second discovery block WITH a second copy of the same CTA.
test('a plain-spoken info request counts as discovery (no question mark)', () => {
  assert(
    hasDiscoveryQuestion('Tell me what you are trying to achieve on your screen, and I will teach you the TallyPrime way.'),
    'imperative info request not detected'
  );
});
test('the live I2 learn reply is NOT given a second discovery block', () => {
  const liveReply =
    'Custom development and custom reports are handled by our expert technical team over at [[TDL Customization|/services/tdl]].\n' +
    'Tell me what you are trying to achieve on your screen, and I will gladly teach you the closest built-in TallyPrime way to do it!';
  const out = applyConsultantGuard(liveReply, 'write a tdl for me', { isLearn: true });
  assertEqual(out.action, 'none', 'action');
  assertEqual(out.reply, liveReply, 'reply was modified');
  assertEqual(out.reply.split('[[TDL Customization|/services/tdl]]').length - 1, 1, 'CTA button duplicated');
});
test('the discovery block never repeats a CTA the reply already shows', () => {
  const out = applyConsultantGuard(
    'Custom TDL work is handled by our technical team. [[TDL Customization|/services/tdl]]',
    'CAN YOU DRAFT TDL'
  );
  assertEqual(out.action, 'added-discovery', 'action');
  assertEqual(out.reply.split('[[TDL Customization|/services/tdl]]').length - 1, 1, 'CTA button duplicated');
  assert(out.reply.includes('Where should it live'), 'discovery questions missing');
});

// ─── 4. The guard itself ───────────────────────────────────────────────────
console.log('🧱 Guard actions');
test('code in a reply is REPLACED (blocked-code)', () => {
  const out = applyConsultantGuard(`Sure:\n\n${OWNER_TDL_SNIPPET}`, 'CAN YOU DRAFT TDL');
  assertEqual(out.action, 'blocked-code', 'action');
  assert(!containsProgrammingCode(out.reply), 'reply still contains code');
  assert(out.reply.includes("I don't write code"), 'reply does not decline code');
  assert(out.reply.includes('[[TDL Customization|/services/tdl]]'), 'TDL button missing');
  assert(out.reply.includes('?'), 'no discovery question in the replacement');
});
test('a build request answered without questions gets the discovery block', () => {
  const out = applyConsultantGuard(
    'Absolutely, we can develop a custom TDL for pending invoices in Sales.',
    'CAN YOU DRAFT TDL FOR ADD PENDING INVOICES IN SALES INVOICE'
  );
  assertEqual(out.action, 'added-discovery', 'action');
  assert(out.reply.includes('Absolutely'), 'original answer was discarded');
  assert(out.reply.includes('Where should it live'), 'discovery question missing');
  assert(out.reply.includes('[[TDL Customization|/services/tdl]]'), 'TDL button missing');
});
test('a build request that ALREADY asked questions is left untouched', () => {
  const original = 'Happy to brief our team. Which screen do you use daily, and should it print too?';
  const out = applyConsultantGuard(original, 'CAN YOU DRAFT TDL');
  assertEqual(out.action, 'none', 'action');
  assertEqual(out.reply, original, 'reply was modified');
});
test('"Want me to go into more detail?" does NOT count as discovery', () => {
  const out = applyConsultantGuard(
    'Absolutely, we can develop that for you. Want me to go into more detail?',
    'CAN YOU DRAFT TDL'
  );
  assertEqual(out.action, 'added-discovery', 'action');
  assert(out.reply.includes('Where should it live'), 'discovery block not added');
});
test('a long sales reply with no question gets the closing question (soft-length-nudge)', () => {
  const long = 'TallyPrime supports a wide range of features. '.repeat(40);
  const out = applyConsultantGuard(long, 'Tell me about TallyPrime');
  assertEqual(out.action, 'soft-length-nudge', 'action');
  assert(out.reply.includes('Want me to walk you through it step by step?'), 'nudge question missing');
});
test('a long reply that already asks a question is left alone', () => {
  const long = 'TallyPrime supports a wide range of features. '.repeat(40) + ' Which module do you need?';
  const out = applyConsultantGuard(long, 'Tell me about TallyPrime');
  assertEqual(out.action, 'none', 'action');
  assertEqual(out.reply, long, 'reply was modified');
});
test('a short sales reply is left alone', () => {
  const out = applyConsultantGuard('TallyPrime is our accounting suite.', 'What is TallyPrime?');
  assertEqual(out.action, 'none', 'action');
});
test('a non-build short reply is left alone', () => {
  const out = applyConsultantGuard('Use F11 > Company Features > Enable GST.', 'How do I enable GST?');
  assertEqual(out.action, 'none', 'action');
});
test('Learn mode is exempt from the length nudge', () => {
  const long = 'Step one. '.repeat(200);
  const out = applyConsultantGuard(long, 'Teach me payroll', { isLearn: true });
  assertEqual(out.action, 'none', 'action');
  assertEqual(out.reply, long, 'reply was modified');
});
test('Learn mode still refuses code', () => {
  const out = applyConsultantGuard(`Sure:\n\n${OWNER_TDL_SNIPPET}`, 'write a tdl', { isLearn: true });
  assertEqual(out.action, 'blocked-code', 'action');
  assert(!containsProgrammingCode(out.reply), 'reply still contains code');
});
test('a non-TDL build request routes to the specialist page, not the TDL page', () => {
  const out = applyConsultantGuard('```js\nconst x = 1;\n```', 'write a script for my bank feed');
  assertEqual(out.action, 'blocked-code', 'action');
  assert(out.reply.includes('[[Talk to a Specialist|/contact]]'), 'specialist button missing');
  assert(!out.reply.includes('/services/tdl'), 'TDL button shown for a non-TDL request');
});
test('the guard never throws on empty input', () => {
  const out = applyConsultantGuard('', 'CAN YOU DRAFT TDL');
  assert(typeof out.reply === 'string', 'reply not a string');
  assertEqual(out.action, 'added-discovery', 'action');
});

// ─── 5. The canned replies ─────────────────────────────────────────────────
console.log('💬 Canned replies');
test('buildNoCodeReply always asks at least one question', () => {
  const reply = buildNoCodeReply('CAN YOU DRAFT TDL');
  assert(reply.includes('?'), 'no question asked');
  assert(reply.includes("don't write code"), 'does not decline code');
});
test('buildNoCodeReply picks the TDL button for a TDL request', () => {
  assert(buildNoCodeReply('draft a tdl').includes('[[TDL Customization|/services/tdl]]'), 'TDL button missing');
  assert(!buildNoCodeReply('draft a tdl').includes('[[Talk to a Specialist'), 'wrong button');
});
test('buildDiscoveryBlock always asks at least one question', () => {
  const reply = buildDiscoveryBlock('draft a tdl');
  assert(reply.includes('?'), 'no question asked');
});
test('isTdlRequest spots TDL requests', () => {
  assert(isTdlRequest('DRAFT TDL FOR PENDING INVOICES'), 'tdl not spotted');
  assert(!isTdlRequest('how do I file GSTR-1'), 'false positive');
});
test('SALES_LONG_REPLY_CHARS is a sane budget', () => {
  assert(SALES_LONG_REPLY_CHARS >= 800 && SALES_LONG_REPLY_CHARS <= 2000, 'budget out of range');
});

// ─── 6. Static source guards (the prompt half of the fix) ──────────────────
console.log('📄 Static source guards');
const routeSrc = readFileSync(join(ROOT, 'app/api/chat/route.ts'), 'utf8');
const topicsSrc = readFileSync(join(ROOT, 'lib/sara-topics.ts'), 'utf8');

test('the sales prompt states "I AM NOT A PROGRAMMER"', () => {
  assert(routeSrc.includes('I AM NOT A PROGRAMMER'), 'sales prompt rule missing');
});
test('the sales prompt states "ASK BEFORE YOU TELL"', () => {
  assert(routeSrc.includes('ASK BEFORE YOU TELL'), 'sales prompt rule missing');
});
test('the learn prompt states "I AM NOT A PROGRAMMER"', () => {
  assert(routeSrc.includes('I AM NOT A PROGRAMMER'), 'learn prompt rule missing');
});
test('the prompt carries the worked TDL example', () => {
  assert(routeSrc.includes('WORKED EXAMPLE'), 'worked example missing');
});
test('the chat route actually calls the guard', () => {
  assert(routeSrc.includes('applyConsultantGuard'), 'guard not imported');
  assert(routeSrc.includes('finalizeReply'), 'finalizeReply missing');
});
test('the guard is wired into BOTH provider branches', () => {
  const calls = routeSrc.split('finalizeReply(').length - 1;
  assert(calls >= 3, `expected the guard on both providers (found ${calls} references)`);
});
test('the offline fallback uses the same guard', () => {
  assert(topicsSrc.includes("from './sara-guard.mjs'"), 'guard not imported by sara-topics');
  assert(topicsSrc.includes('isCustomBuildRequest'), 'build-request check missing');
  assert(topicsSrc.includes('buildNoCodeReply'), 'no-code reply missing');
});
test('the offline fallback has a TDL topic', () => {
  assert(topicsSrc.includes('TDL & Customisation'), 'TDL topic missing');
});

// ─── 7. Prompt policies pinned by the 2026-10-29 chat-quality battery ───────
// WHY: none of these were covered by any suite, and each one produced a real
// bad reply in production testing (off-topic pitch, invented TSS lead-time,
// invented/denied discount, edition contradicting the user-count question).
console.log('📌 Chat-quality prompt policies');
test('off-topic answers are not given a forced product button', () => {
  assert(/Do NOT attach a product button to a purely off-topic answer/i.test(routeSrc), 'off-topic no-pitch rule missing');
});
test('the TSS block forbids every lead-time window', () => {
  assert(/NEVER quote or imply a lead-time window/i.test(routeSrc), 'lead-time ban missing');
  assert(/"a few days before expiry"/.test(routeSrc), 'the exact banned phrase is not named');
});
test('the TSS block neither promises nor denies a multi-year discount', () => {
  assert(/neither promise one NOR deny one/i.test(routeSrc), 'discount neutrality rule missing');
  assert(!/NEVER promise a discount/i.test(routeSrc), 'old one-sided discount rule is back');
});
test('the edition logic forbids recommending an edition before knowing the user count', () => {
  assert(/EDITION LOGIC/.test(routeSrc), 'edition logic rule missing');
  assert(/Silver is SINGLE user; TallyPrime Gold is MULTI user/i.test(routeSrc), 'edition facts missing');
});
test('the learn prompt only ties back when there is an honest angle', () => {
  assert(!/Always find a reasonable angle to connect back/i.test(routeSrc), 'forced tie-back rule is back');
  assert(/leave the pitch out/i.test(routeSrc), 'opt-out wording missing');
});

// ─── 8. Off-topic pitching + discount neutrality (2026-10-29 battery) ──────
// WHY: both were prompt rules that the model ignored in production testing.
// "That would be Narendra Modi. [[Explore TallyInsights|/tally-insights]]"
// and "We do not offer a flat 10% multi-year discount" are now impossible.
console.log('🚫 Off-topic pitching & discount neutrality');
test('isOffTopicQuery recognises small talk, politics and creative requests', () => {
  for (const q of [
    'who is the prime minister of india',
    'write me a poem about rain',
    'what is the weather like today',
    'tell me a joke',
    'is it going to rain tomorrow',
    'who won the cricket world cup',
  ]) {
    assert(isOffTopicQuery(q), `not detected as off-topic: "${q}"`);
  }
});
test('isOffTopicQuery leaves business questions alone', () => {
  for (const q of [
    'how do i create a company in tally prime',
    'i have stock across 3 godowns and its a mess',
    'what is tss',
    'do you have an addon to block duplicate purchase entry',
    'my customers dont pay on time, how do i track outstanding',
    'what is training schedule for corporate training',
    // CHANGE: 2026-10-29 — "capital of" is an off-topic keyword, but an
    // accounting question can contain it. Business context must win.
    'how do i show capital of the firm in the balance sheet',
    'explain capital of the company and its disclosure',
  ]) {
    assert(!isOffTopicQuery(q), `business query misread as off-topic: "${q}"`);
  }
});
test('stripCtaButtons removes the button but keeps the answer', () => {
  const live = 'That would be Narendra Modi. \n[[Explore TallyInsights|/tally-insights]]';
  const out = stripCtaButtons(live);
  assertEqual(out, 'That would be Narendra Modi.', 'stripped text');
  assert(!hasCtaButton(out), 'button survived');
});
test('the live F1 off-topic reply loses its product button', () => {
  const out = applyConsultantGuard(
    'That would be Narendra Modi. \n[[Explore TallyInsights|/tally-insights]]',
    'who is the prime minister of india'
  );
  assertEqual(out.action, 'stripped-offtopic-cta', 'action');
  assertEqual(out.reply, 'That would be Narendra Modi.', 'reply');
});
test('an off-topic answer with no button is untouched', () => {
  const original = 'Soft grey clouds drift low,\nWashing dust from every leaf,\nPuddles catch the sky.';
  const out = applyConsultantGuard(original, 'write me a poem about rain');
  assertEqual(out.action, 'none', 'action');
  assertEqual(out.reply, original, 'reply was modified');
});
test('a business answer keeps its product button', () => {
  const original = 'Tracking outstanding is a TallyPrime report. [[Explore Receivables|/products/gold]]';
  const out = applyConsultantGuard(original, 'my customers dont pay on time');
  assertEqual(out.action, 'none', 'action');
  assertEqual(out.reply, original, 'business button was stripped');
});
test('isDiscountQuery spots discount questions without hijacking GST schemes', () => {
  assert(isDiscountQuery('is there a 10% discount if i pay for 2 years'), 'discount query missed');
  assert(isDiscountQuery('any offer if i pay multi-year?'), 'multi-year query missed');
  assert(!isDiscountQuery('how do i opt for the composition scheme in gst'), 'GST scheme hijacked');
});
test('the discount reply neither promises nor denies and carries no percentage', () => {
  const tss = buildDiscountReply('is there a discount on tss for 2 years');
  assert(!/\b10\s*%|\bbonus\b|\bextra month/i.test(tss), 'invented a figure');
  assert(tss.includes('/services/tss'), 'TSS pricing link missing');
  assert(!/do not offer|no discount|never a discount/i.test(tss), 'reply denies a real discount');
  assert(buildDiscountReply('any discount on tallydrive').includes('/products'), 'generic pricing link missing');
});
test('the live G2 denial is replaced by the neutral pricing answer', () => {
  const denial =
    'We do not offer a flat 10% multi-year discount directly in chat, but our team can always check if any active seasonal schemes apply.';
  const out = applyConsultantGuard(denial, 'is there a 10% discount if i pay for 2 years');
  assertEqual(out.action, 'pricing-redirect', 'action');
  assert(!/do not offer/i.test(out.reply), 'denial survived');
  assert(!/\b10\s*%/.test(out.reply), 'percentage survived');
  assert(out.reply.includes('/services/tss'), 'TSS pricing link missing');
});

// ---------------------------------------------------------------------------
// 2026-10-30 — keyboard shortcuts must never become links.
//
// Live defect: asked "how do i print an invoice in tallyprime" on the deployed
// site, Sara answered "press [[Ctrl + P|/tutorials]]". The model wrapped a KEY
// in the [[Label|/url]] button syntax and invented a destination for it, so the
// visitor got a button that promised a page about a keystroke. A second variant
// arrived as pipe-less raw markup ([[Alt + P]]), which the renderer printed
// verbatim because it had no branch for a tag without a URL.
// ---------------------------------------------------------------------------
console.log('⌨️  Keyboard shortcuts are never page links');

const LIVE_SHORTCUT_REPLY =
  'In TallyPrime, open the invoice and press [[Ctrl + P|/tutorials]] to print it.';

test('a key combination is recognised as a shortcut', () => {
  for (const label of ['Ctrl + P', 'Alt + F5', 'Ctrl+Shift+N', 'F11', 'Esc', 'Shift', 'alt+p']) {
    assert(isShortcutLabel(label), `not recognised as a shortcut: "${label}"`);
  }
});

test('a page or product label is NOT mistaken for a shortcut', () => {
  for (const label of [
    'Pay',
    'Silver',
    'View Silver Pricing',
    'Tally Insights',
    'F11 > Company Features',
    'TDL Customization',
    'Get a Quote',
  ]) {
    assert(!isShortcutLabel(label), `downgraded a real link: "${label}"`);
  }
});

test('formatShortcut prints the keys the way a keyboard does', () => {
  assertEqual(formatShortcut('ctrl+p'), 'Ctrl + P', 'ctrl+p');
  assertEqual(formatShortcut('ALT+F5'), 'Alt + F5', 'ALT+F5');
  assertEqual(formatShortcut('alt + p'), 'Alt + P', 'alt + p');
  assertEqual(formatShortcut('shift'), 'Shift', 'shift');
});

test('the fabricated URL is stripped and the key is kept', () => {
  const out = sanitizeShortcutButtons(LIVE_SHORTCUT_REPLY);
  assert(out.changed, 'change not reported');
  assert(!out.text.includes('/tutorials'), 'invented page URL survived');
  assert(out.text.includes('[[Ctrl + P]]'), `canonical key tag missing: ${out.text}`);
});

test('a pipe-less shortcut tag is canonicalised, not printed raw', () => {
  const out = sanitizeShortcutButtons('Then press [[alt+p]] on the keyboard.');
  assertEqual(out.text, 'Then press [[Alt + P]] on the keyboard.', 'pipe-less shortcut');
});

test('a pipe-less non-shortcut tag loses its brackets', () => {
  const out = sanitizeShortcutButtons('See [[Tally Insights]] for more.');
  assertEqual(out.text, 'See Tally Insights for more.', 'raw markup left in the reply');
});

test('a genuine page button is left exactly as it is', () => {
  const original = 'You can compare editions here: [[View Pricing|/products]]';
  const out = sanitizeShortcutButtons(original);
  assert(!out.changed, 'real button reported as changed');
  assertEqual(out.text, original, 'real button was rewritten');
});

test('a keyboard badge is not a call to action', () => {
  assert(!hasCtaButton('Press [[Ctrl + P]] to print.'), 'kbd badge counted as a CTA');
  assert(hasCtaButton('Press [[View Pricing|/products]].'), 'real button not counted');
});

test('stripCtaButtons removes the pitch but keeps the keystroke', () => {
  const out = stripCtaButtons('Press [[Ctrl + P]] to print.\n[[Explore TallyInsights|/tally-insights]]');
  assertEqual(out, 'Press [[Ctrl + P]] to print.', 'stripped text');
});

test('the live reply leaves the guard with a clean key badge', () => {
  const out = applyConsultantGuard(LIVE_SHORTCUT_REPLY, 'how do i print an invoice in tallyprime');
  assertEqual(out.action, 'fixed-shortcut-markup', 'action');
  assert(!out.reply.includes('/tutorials'), 'invented URL survived the guard');
  assert(out.reply.includes('[[Ctrl + P]]'), `key badge missing: ${out.reply}`);
  assert(out.reply.includes('to print it'), 'the answer itself was damaged');
});

test('a real CTA next to a shortcut survives the guard', () => {
  const out = applyConsultantGuard(
    'Press [[Ctrl + P]] to print, or read the guide: [[View Guides|/tally-insights]]',
    'how do i print an invoice in tallyprime'
  );
  assertEqual(out.action, 'fixed-shortcut-markup', 'action');
  assert(out.reply.includes('[[View Guides|/tally-insights]]'), 'real button was stripped');
});

test('the renderer draws a <kbd> badge and the prompt forbids the pattern', () => {
  const saraText = readFileSync(join(ROOT, 'app/components/SaraText.tsx'), 'utf8');
  assert(/<kbd/.test(saraText), 'SaraText has no kbd element');
  assert(/isShortcutLabel\(label\)/.test(saraText), 'SaraText does not branch on a shortcut label');
  const route = readFileSync(join(ROOT, 'app/api/chat/route.ts'), 'utf8');
  assert(
    /NEVER put a keyboard shortcut or a key name inside \[\[ \]\]/.test(route),
    'the prompt does not forbid a key inside [[ ]]'
  );
});

// ─── 11. Unknown-error factual safety (2026-11-30 incident) ─────────────────
// WHY: the live "mav error on company load" answer invented an error-code
// expansion, menu paths and TSS steps. The prompt already forbade all of it;
// only a deterministic gate makes "never push our wrong information" real.
console.log('🛡️ Unknown-error factual safety');
const INVENTED_MAV_REPLY = `**Why the "MAV" error appears**

The "MAV" (Maximum Allowed Value) message usually means Tally can't read the company file correctly.

1. Restart TallyPrime
2. Open a backup - File > Open > Choose backup file
3. Verify your licence - Gateway of Tally > Alt+R (TSS Renewal)

[[AMC (Annual Maintenance Contract)|/services/amc]]`;

test('an invented error diagnosis is replaced, not published', () => {
  const out = applyConsultantGuard(INVENTED_MAV_REPLY, 'it shows mav error on compay load, hwo to fix');
  assertEqual(out.action, 'factual-safety', 'action');
  assert(!/Maximum Allowed Value|Alt\+R|Choose backup file/i.test(out.reply), 'invented fact survived');
  assert(out.reply.includes('What exactly does it say'), 'no request for the exact message');
  // CHANGE: 2026-11-30 — AMC support references in Sara replaced with the Expert Advice service.
  assert(out.reply.includes('/services/expert-advice'), 'Expert Support button missing');
});

test('an ordinary error answer without invented causes is left alone', () => {
  const out = applyConsultantGuard(
    'Open the company list and tell me what you see: [[Browse Tutorials|/tutorials]]',
    'tally is showing an error'
  );
  assertEqual(out.action, 'none', 'correct error answer was replaced');
});

test('a genuine TSS question keeps its TSS answer', () => {
  const out = applyConsultantGuard(
    'Renew from F1 (Help) > Settings > License > Manage License, then F9. [[Renew TSS|/services/tss]]',
    'my tss expired, how do i renew'
  );
  assertEqual(out.action, 'none', 'genuine TSS answer was replaced');
  assert(out.reply.includes('/services/tss'), 'TSS button lost');
});

// ---------------------------------------------------------------------------
// 12. 2026-12-19 — sales focus, full-site knowledge, price safety, language requests
// ---------------------------------------------------------------------------
console.log('🛒 Sales focus, site knowledge & price safety');

test('sales prompt names every major site offering', () => {
  for (const name of [
    'CRM Solution', 'Expert Advice', 'Document Management', 'Smart Suggest',
    'Tutorials', 'TSS Expiry Checker', 'Tally Insights', 'Shop', 'HRMS',
  ]) {
    assert(routeSrc.includes(name), `sales prompt is missing site offering: ${name}`);
  }
});
test('sales prompt says it is a sales consultant and pushes a next step', () => {
  assert(/You are a SALES consultant/i.test(routeSrc), 'sales-consultant role missing');
  assert(/clear next step/i.test(routeSrc), 'next-step sales rule missing');
});
test('site map includes the new/curated pages', () => {
  for (const path of ['/products/crm', '/modules/document-management', '/tools/tss-expiry-checker', '/find-solution', '/tutorials', '/tally-insights']) {
    assert(routeSrc.includes(path), `site map is missing: ${path}`);
  }
});

test('a quoted product price is replaced with the pricing redirect', () => {
  const out = applyConsultantGuard(
    'TallyPrime Gold costs ₹18,000 plus GST.',
    'what is the price of tallyprime gold'
  );
  assertEqual(out.action, 'pricing-redirect', 'action');
  assert(!/₹\s?18,000/.test(out.reply), 'quoted price survived');
  assert(out.reply.includes('/products'), 'pricing link missing');
});
test('a statutory threshold is NOT mistaken for a product price', () => {
  const reply = 'E-way bill is required for goods above ₹50,000.';
  assert(!hasQuotedPrice(reply, 'what is the e-way bill limit'), 'statutory threshold flagged as price');
  const out = applyConsultantGuard(reply, 'what is the e-way bill limit');
  assertEqual(out.action, 'none', 'statutory answer was replaced');
});
test('a loan amount is NOT mistaken for a product price', () => {
  const reply = 'TallyCapital can offer unsecured business loans up to ₹75 lakh.';
  assert(!hasQuotedPrice(reply, 'tell me about tallycapital'), 'loan amount flagged as price');
});

test('explicit language requests are detected even in Latin script', () => {
  assertEqual(detectLanguage('please answer in Hindi'), 'hi', 'hindi request');
  assertEqual(detectLanguage('marathi madhe bolo'), 'mr', 'marathi request');
  assertEqual(detectLanguage('can you reply in Gujarati?'), 'gu', 'gujarati request');
  assertEqual(detectLanguage('how do i file gstr1 in tally'), 'en', 'english stays english');
});

test('a real Tally question asking to keep it interesting keeps its CTA', () => {
  const original = 'File GSTR-1 from Reports > GST. [[Open GST Guide|/tally-insights/gst-compliance/tally-gst]]';
  const out = applyConsultantGuard(original, 'how to file gstr1 in tally, keep it interesting');
  assertEqual(out.action, 'none', 'real business CTA was stripped');
  assert(out.reply.includes('/tally-insights/gst-compliance/tally-gst'), 'CTA lost');
});

test('bare error report with a long guessed checklist is replaced', () => {
  const guess = 'MAV error usually means your file is corrupt.\n\n1. Restart Tally\n2. Open backup\n3. Rebuild data\n4. Recreate company\n5. Contact support for repair and restore steps in detail.';
  const out = applyConsultantGuard(guess, 'mav error how to fix');
  assertEqual(out.action, 'factual-safety', 'action');
});
test('error report with exact context may keep a safe check answer', () => {
  const reply = 'Thanks for the exact message. Worth checking: take a backup first, then try opening the company again.\n\n[[Expert Support|/services/expert-advice]]';
  const out = applyConsultantGuard(reply, 'while opening the company the screen shows "mav error"');
  assertEqual(out.action, 'none', 'contextual safe answer was replaced');
});

test('an invented page URL is removed, keeping the label', () => {
  const out = applyConsultantGuard('Try our CRM: [[Explore CRM|/services/crm]]', 'tell me about crm');
  assertEqual(out.action, 'fixed-button-markup', 'action');
  assert(!out.reply.includes('/services/crm'), 'invented URL survived');
  assert(out.reply.includes('Explore CRM'), 'label was lost');
});
test('real static, anchor and dynamic site URLs survive', () => {
  for (const url of [
    '/products/crm',
    '/products/silver#pricing',
    '/services/expert-advice',
    '/shop#batch-expiry',
    '/addons#skip-rate-field-users',
    '/learn-sara/gst-and-tax-filing',
    '/tally-insights/gst-compliance/tally-gst',
    '/news/some-article',
    '/tools/tss-expiry-checker',
  ]) {
    const out = sanitizeButtonUrls(`[[Open|${url}]]`);
    assert(!out.changed, `real URL was stripped: ${url}`);
  }
});

// ---------------------------------------------------------------------------
console.log(`\n${failed === 0 ? '✅' : '❌'} Sara guard: ${passed} passed, ${failed} failed\n`);
if (failed > 0) process.exit(1);
