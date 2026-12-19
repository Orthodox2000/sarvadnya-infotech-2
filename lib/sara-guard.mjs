// CHANGE: 2026-10-22 — Sara is a business consultant, NOT a programmer.
//
// Owner ruling (2026-10-22): Sara must never answer with raw code, and she must
// not monologue. When a visitor asks for something custom (a TDL, a custom
// report, an integration, a script) she must FIRST gather the requirements with
// a few SHORT questions and route the build to the technical team.
//
// The live failure this fixes (owner transcript, 22/10/2026 17:04): a visitor
// asked "CAN YOU DRAFT TDL" -> "DRAFT TDL FOR ADD PENDING INVOICES IN SALES
// INVOICE" -> Sara pasted a raw TDL snippet. The visitor was handed code they
// could not evaluate, with no questions asked, and the conversation died.
//
// This module is the DETERMINISTIC half of the rule; the prompt in
// app/api/chat/route.ts is the soft half. It is pure ESM, zero dependencies and
// isomorphic, so the exact same rules run on the server route, in the
// client-side topic fallback (lib/sara-topics.ts) and in the plain-node
// regression suite (scripts/sara-guard-test.mjs).

// CHANGE: 2026-12-04 — owner: "language support as per asking of question". Every canned
// replacement below (no-code, unknown error, discount, length nudge) now comes from
// lib/sara-language.mjs in the visitor's language. English is the default and the English
// rows are the originals verbatim, so nothing changes for an English visitor.
import { cannedReply } from './sara-language.mjs';

// ---------------------------------------------------------------------------
// 1. Does this text contain programming code?
// ---------------------------------------------------------------------------

// Tally TDL markers — unambiguous, no false positives on business English.
const TDL_SIGNALS = [
  /\[#Menu:/i,
  /\[System:/i,
  /\[Function:/i,
  /\[Form:/i,
  /\[Field:/i,
  /\[Report:/i,
  /\[Line:/i,
  /\bOnAction\s*:/i,
  /\$\$/, // TDL variables: $$Fetch, $$String, $$List
  /^\s*\d{2}\s*:\s*[A-Z]{3,}\b/m, // TDL statements: "01 : CALL   : Fetch"
];

// Generic programming code. NOTE: a ```text fence is NOT flagged — the site
// uses ```text for Tally MENU PATHS (e.g. "F11 > Company Features > GST").
const CODE_SIGNALS = [
  /```(?:javascript|js|jsx|typescript|ts|tsx|python|py|java|c|cpp|csharp|cs|php|ruby|go|rust|sql|json|xml|yaml|html|css|bash|sh|shell|vb|vbs|aspnet|node|perl|swift|kotlin|dart|scala|lua)\b/i,
  /\bfunction\s+[A-Za-z_$][\w$]*\s*\(/,
  /\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=/,
  /\bclass\s+[A-Za-z_$][\w$]*\s*\{/,
  /\bdef\s+[A-Za-z_]\w*\s*\(/,
  /<\/?(?:script|html|body|head|form|table|iframe)\b[^>]*>/i,
  /\bSELECT\b[\s\S]{0,120}\bFROM\b/i,
  /=>\s*[{([]/,
  /\bpublic\s+(?:static\s+)?(?:void|int|String|class)\b/,
];

/**
 * True when the text contains programming code (TDL or any other language).
 * Menu paths, shortcuts and config values are NOT code and never match.
 */
export function containsProgrammingCode(text) {
  if (!text || typeof text !== 'string') return false;
  for (const re of [...TDL_SIGNALS, ...CODE_SIGNALS]) {
    if (re.test(text)) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// 2. Is the visitor asking for something to be BUILT?
// ---------------------------------------------------------------------------

// ACTION verbs - an action always means "build it for me".
const BUILD_VERB_RE =
  /\b(?:draft|write|create|make|build|develope?d?|develop|generate|code|implement|design|automate|setup|set\s+up)\b/i;

// NOUN-form verbs ("customisation", "customization"). These are also the name
// of the thing being asked about, so they only mean "build" when the question
// is not clearly informational ("difference between a TDL and report
// customization" is a question, not a commission).
const CUSTOMISATION_RE = /customi[sz](?:e|ed|es|ing|ation|ations)\b/i;

// "I want a TDL" / "need a custom report" — a COMMISSION. The object has to
// come straight after the verb (optionally with a determiner), so an
// informational line like "I need info about custom reports" is NOT a build.
const REQUEST_VERB_RE = /\b(?:need|want|require)\s+(?:an?|the|my|some)?\s*/i;

// STRONG custom objects: unambiguous. A request involving one of these is a
// build request on its own ("tdl", "plugin", "custom report", "webhook" ...).
const CUSTOM_OBJECT_RE =
  /\b(?:tdl|plugin|macro|webhook|bot)\b|\bcustom\s+(?:report|voucher|field|screen|invoice|form|workflow|print|menu|feature|button|template|statement)\b|\bapi\s+(?:integration|hook|connector)\b/i;

// WEAK custom objects: "script" and "program" are also everyday nouns
// ("which script for GST?"), so they only count next to a build verb.
const WEAK_OBJECT_RE = /\b(?:script|program)\b/i;

// A clearly INFORMATIONAL question ("what is a TDL?", "difference between ...")
// is NOT a build request, even when it names a custom object. Checked only
// when NO build verb was found, so "how do I create a custom field" (a real
// build) is still treated as a build.
const INFORMATIONAL_RE =
  /\b(?:what(?:'s|\s+is|\s+are)|meaning\s+of|difference\s+between|info(?:rmation)?\s+(?:about|on)|details\s+(?:about|on)|help\s+with|explain|tell\s+me\s+about|how\s+does\s+\w+\s+work)\b/i;

// The object list, anchored, so it can be matched at a position.
const CUSTOM_OBJECT_HEAD_RE =
  /^(?:tdl|plugin|macro|webhook|bot|script|program)\b|^custom\s+(?:report|voucher|field|screen|invoice|form|workflow|print|menu|feature|button|template|statement)\b|^api\s+(?:integration|hook|connector)\b/i;

// True when a "need / want / require" verb is immediately followed by the
// custom object (optionally with a determiner in between).
function requestObjectFollows(text) {
  const m = REQUEST_VERB_RE.exec(text);
  if (!m) return false;
  const after = text.slice(m.index + m[0].length);
  return CUSTOM_OBJECT_HEAD_RE.test(after);
}

/**
 * True when the visitor is asking Sara/our team to BUILD something.
 * "Can you draft a TDL?" -> true. "What is TDL?" -> false.
 * "I need info about custom reports" -> false (informational).
 */
export function isCustomBuildRequest(text) {
  if (!text || typeof text !== 'string') return false;

  const strong = CUSTOM_OBJECT_RE.test(text);
  const weak = WEAK_OBJECT_RE.test(text);
  if (!strong && !weak) return false;

  // An action verb always means a build request.
  if (BUILD_VERB_RE.test(text)) return true;

  // Weak verbs: the object must follow the verb directly.
  if (requestObjectFollows(text)) return true;

  // A clearly informational question is never a build request.
  if (INFORMATIONAL_RE.test(text)) return false;

  // No action verb: a STRONG custom object ("custom report for GST") or the
  // noun-form verb ("TDL customization") is still a build request.
  return strong || CUSTOMISATION_RE.test(text);
}

// ---------------------------------------------------------------------------
// 3. Question detection
// ---------------------------------------------------------------------------

// "Want me to go into more detail?" is NOT a discovery question — it only
// offers depth, it gathers nothing. It is stripped before counting.
const DEEPEN_OFFER_RE =
  /\b(?:want\s+me\s+to\s+go\s+into\s+(?:more\s+detail|depth)|want\s+(?:a|more|the)\s+(?:detailed|full|step[-\s]by[-\s]step)|shall\s+i\s+(?:go\s+into|explain|walk\s+you\s+through|elaborate)|would\s+you\s+like\s+me\s+to\s+(?:explain|go\s+into|walk\s+you\s+through|show))\b[^?.!]{0,40}\??/gi;

/** Number of '?' in the text. */
export function countQuestions(text) {
  if (!text) return 0;
  return (text.match(/\?/g) || []).length;
}

// CHANGE: 2026-10-29 — a reply can gather information WITHOUT a question mark
// ("Tell me what you are trying to achieve on screen, and I will teach you the
// TallyPrime way"). Counting only '?' treated those as "asked nothing", so the
// guard appended a SECOND discovery block on top of a reply that had already
// asked — the live I2 defect: the same question and the same CTA button twice.
const INFO_REQUEST_RE =
  /\b(?:tell\s+me|let\s+me\s+know|share\s+(?:with\s+me|a\s+bit|more)|describe|help\s+me\s+understand|which\s+(?:screen|version|edition|module|one|part|product)|what\s+(?:are|is)\s+you(?:r)?\s+(?:trying|looking|using|seeing|hoping)|how\s+many\s+(?:users|people|companies|godowns|locations|branches))\b/i;

/**
 * True when the reply asks the visitor something that actually gathers
 * information (a real question or a plain-spoken request for details — not
 * just an offer to expand).
 */
export function hasDiscoveryQuestion(text) {
  if (!text) return false;
  const stripped = text.replace(DEEPEN_OFFER_RE, '');
  return countQuestions(stripped) > 0 || INFO_REQUEST_RE.test(stripped);
}

/**
 * True when the reply already carries a REAL [[Label|/url]] button.
 * CHANGE: 2026-10-29 — used so the guard never appends a second copy of a
 * CTA the reply has already rendered (the duplicate-button half of I2).
 * CHANGE: 2026-10-30 — a button must now carry a pipe + url. A bare [[Alt + P]]
 * is a keyboard badge, not a call to action, so it no longer counts (otherwise
 * a shortcut accidentally suppressed the real CTA).
 */
export function hasCtaButton(text) {
  return !!text && /\[\[[^\]]+\|[^\]]+\]\]/.test(text);
}

// ---------------------------------------------------------------------------
// 3b. Keyboard shortcuts vs. page links
// ---------------------------------------------------------------------------
// WHY THIS EXISTS (2026-10-30, live defect): asked "how do i print an invoice in
// tallyprime", Sara answered "…press [[Ctrl + P|/tutorials]]". The model wrapped
// a KEYBOARD SHORTCUT in the [[Label|/url]] button syntax and invented a URL for
// it, because the prompt only ever defines [[Label|/url]] and never says what to
// do with a key name. A shortcut has no page. Two things went wrong at once:
//   1. the visitor saw a button that pretends a page exists for "Ctrl + P";
//   2. the same text also appeared as RAW MARKUP ([[Alt + P]]) when the model
//      omitted the pipe, because the renderer had no branch for a pipe-less tag.
// The renderer now draws such a tag as a keyboard badge; this module makes sure
// the model's output never carries the fabricated link in the first place, and
// that a badge is never mistaken for a CTA.

// Every token that can legally appear inside a keyboard combination.
const KEY_TOKEN_RE =
  /^(?:ctrl|control|alt|shift|cmd|command|win|windows|meta|fn|esc|escape|enter|return|tab|space|spacebar|backspace|delete|del|insert|ins|home|end|pgup|pgdn|pageup|pagedown|up|down|left|right|arrowup|arrowdown|arrowleft|arrowright|prtsc|printscreen|f(?:[1-9]|1[0-2])|[a-z]|\d|[,./;'[\]\\`=-])$/i;

// Display casing for the tokens people actually type. Anything not listed is
// left exactly as the model wrote it — we reformat, we never invent a key.
const KEY_DISPLAY = {
  ctrl: 'Ctrl',
  control: 'Ctrl',
  alt: 'Alt',
  shift: 'Shift',
  cmd: 'Cmd',
  command: 'Cmd',
  win: 'Win',
  windows: 'Win',
  meta: 'Meta',
  esc: 'Esc',
  escape: 'Esc',
  enter: 'Enter',
  return: 'Enter',
  tab: 'Tab',
  space: 'Space',
  spacebar: 'Space',
  backspace: 'Backspace',
  delete: 'Delete',
  del: 'Del',
  insert: 'Insert',
  ins: 'Ins',
  home: 'Home',
  end: 'End',
  pgup: 'PgUp',
  pgdn: 'PgDn',
  pageup: 'PgUp',
  pagedown: 'PgDn',
  prtsc: 'PrtSc',
  printscreen: 'Print Screen',
};

/**
 * True when the label is a keyboard shortcut ("Ctrl + P", "Alt+F5", "F11", "Esc")
 * rather than the name of a page or product.
 *
 * Deliberately strict: a label only qualifies when EVERY '+' separated token is a
 * real key name. That keeps "Pay", "Silver", "Tally Insights" and menu paths like
 * "F11 > Company Features" out, so a genuine link can never be downgraded.
 */
export function isShortcutLabel(label) {
  if (!label || typeof label !== 'string') return false;
  const raw = label.trim();
  if (!raw || raw.length > 40) return false;
  // A menu path or a sentence is not a shortcut.
  if (/[>|]/.test(raw)) return false;
  const tokens = raw.split('+').map((t) => t.trim());
  if (tokens.some((t) => !t || !KEY_TOKEN_RE.test(t))) return false;
  // A single bare word of 2+ letters ("Ctrl", "Esc") is a key; a bare word that
  // is not a known key name ("Pay", "Price") is a label.
  if (tokens.length === 1) {
    const only = tokens[0].toLowerCase();
    return only.length === 1 || /^\d$/.test(only) || /^f(?:[1-9]|1[0-2])$/.test(only) || only in KEY_DISPLAY;
  }
  return true;
}

/** Render a shortcut the way it is printed on a keyboard ("ctrl+p" -> "Ctrl + P"). */
export function formatShortcut(label) {
  return String(label)
    .split('+')
    .map((t) => {
      const token = t.trim();
      if (!token) return token;
      const mapped = KEY_DISPLAY[token.toLowerCase()];
      if (mapped) return mapped;
      if (/^f(?:[1-9]|1[0-2])$/i.test(token)) return token.toUpperCase();
      if (/^[a-z]$/i.test(token)) return token.toUpperCase();
      return token;
    })
    .join(' + ');
}

/**
 * Remove the fabricated page link from a shortcut tag.
 *
 * `[[Ctrl + P|/tutorials]]` -> `[[Ctrl + P]]`   (the URL is dropped; the markup
 *                                                survives so the UI can draw a
 *                                                keyboard badge)
 * A pipe-less tag that is NOT a shortcut (`[[Something]]`) loses its brackets so
 * a visitor never reads raw markup.
 *
 * @returns {{ text: string, changed: boolean }}
 */
export function sanitizeShortcutButtons(text = '') {
  let changed = false;
  const out = String(text).replace(/\[\[([^\][|]+)(?:\|([^\]]*))?\]\]/g, (match, rawLabel, url) => {
    const label = String(rawLabel).trim();
    if (isShortcutLabel(label)) {
      changed = true;
      // Keep ONE canonical form regardless of what the model produced, and drop
      // the invented URL entirely — a key name is never a page.
      return `[[${formatShortcut(label)}]]`;
    }
    if (url === undefined) {
      // Pipe-less and not a key: raw markup with no destination. Show the label.
      changed = true;
      return label;
    }
    return match;
  });
  return { text: out, changed };
}

// ---------------------------------------------------------------------------
// 3c. Button URL validation (2026-12-19)
// ---------------------------------------------------------------------------
// WHY: the prompt gives Sara the complete site map and says never invent a page,
// but a model can still fabricate a path (e.g. /services/crm). A button that
// points at a 404 is wrong information. Only known site routes, or a deep link
// under a known dynamic family, survive; anything else becomes plain text.
const KNOWN_STATIC_PATHS = new Set([
  '/', '/about', '/products', '/products/silver', '/products/gold', '/products/server',
  '/hrms', '/products/crm', '/products/tallycapital', '/products/tallydrive',
  '/cloud', '/cloud/aws', '/cloud/windows', '/cloud/tallycloudaccess', '/cloud/backup-for-tally',
  '/services', '/services/amc', '/services/expert-advice', '/services/corporate-training',
  '/services/tdl', '/services/tss', '/services/mobile-app-biz', '/services/tally-on-whatsapp',
  '/modules', '/modules/document-management', '/tutorials', '/contact', '/find-solution',
  '/news', '/team', '/careers', '/ask-sara', '/learn-sara', '/search', '/do-more',
  '/capabilities', '/tally-insights', '/addons', '/shop', '/tools', '/tools/tss-expiry-checker',
  '/report-problem', '/checkout', '/privacy', '/terms', '/eula', '/theme-settings',
]);

const KNOWN_DYNAMIC_PREFIXES = ['/news/', '/modules/', '/learn-sara/', '/tally-insights/'];

function isKnownSitePath(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url.startsWith('/')) return false;
  const base = url.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (KNOWN_STATIC_PATHS.has(base)) return true;
  return KNOWN_DYNAMIC_PREFIXES.some((prefix) => base.startsWith(prefix) && base.length > prefix.length);
}

/**
 * Remove the destination from a [[Label|/url]] button whose URL is not a real
 * page on this site, keeping the readable label.
 * @returns {{ text: string, changed: boolean }}
 */
export function sanitizeButtonUrls(text = '') {
  let changed = false;
  const out = String(text).replace(/\[\[([^\][|]+)\|([^\]]+)\]\]/g, (match, rawLabel, rawUrl) => {
    const label = String(rawLabel).trim();
    if (isShortcutLabel(label)) return match;
    if (isKnownSitePath(rawUrl)) return match;
    changed = true;
    return label;
  });
  return { text: out, changed };
}

// ---------------------------------------------------------------------------
// 4. The canned replies
// ---------------------------------------------------------------------------

// CHANGE: 2026-12-04 — reads the canned reply in the visitor's language. `options.language`
// is optional everywhere, so every existing caller keeps the English behaviour.
function canned(key, options = {}, params = {}) {
  return cannedReply(key, options?.language, params);
}

function cannedButton(options, tdl) {
  const label = canned(tdl ? 'btnTdl' : 'btnSpecialist', options);
  return `[[${label}|${tdl ? '/services/tdl' : '/contact'}]]`;
}

/** True when the request is TDL-specific (gets the TDL page button). */
export function isTdlRequest(text) {
  return !!text && /\btdl\b/i.test(text);
}

/**
 * The "I am not a programmer" reply used when the model produced code.
 * It replaces the reply entirely — the visitor gets questions, not a snippet.
 */
export function buildNoCodeReply(userQuery = '', options = {}) {
  const isLearn = !!options.isLearn;
  const button = cannedButton(options, isTdlRequest(userQuery));

  if (isLearn) {
    return canned('noCodeLearn', options, { button });
  }

  return canned('noCodeGeneral', options, {
    questions: canned('discoveryQuestions', options),
    button,
  });
}

/**
 * The discovery block appended to a reply that answered a build request
 * without asking anything. Keeps the model's own (correct) content and adds
 * the requirement questions the owner asked for.
 */
export function buildDiscoveryBlock(userQuery = '', options = {}) {
  const isLearn = !!options.isLearn;
  // CHANGE: 2026-10-29 — the caller can suppress the button when the reply
  // already shows one, so a visitor never sees the same CTA twice.
  const withButton = options.includeButton !== false;
  const button = cannedButton(options, isTdlRequest(userQuery));

  if (isLearn) {
    const line = canned('discoveryLearn', options);
    return withButton ? `${line} ${button}` : line;
  }

  const block = canned('discoveryGeneral', options, {
    questions: canned('discoveryQuestions', options),
  });
  return withButton ? `${block}\n\n${button}` : block;
}

// ---------------------------------------------------------------------------
// 4b. Off-topic pitching + discount neutrality
// ---------------------------------------------------------------------------
// WHY THIS IS CODE AND NOT A PROMPT RULE (2026-10-29): the 22-case chat battery
// produced "That would be Narendra Modi. [[Explore TallyInsights|/tally-insights]]"
// and "We do not offer a flat 10% multi-year discount" — even though the prompt
// already forbade pitching on off-topic answers and already said neither to
// promise NOR deny a multi-year discount (our own /services/tss table shows
// "10% OFF" on the 2-year TSS rows). The prompt is a request; this is the gate.
//
// Keep this list narrow. A false negative costs one unwanted button; a false
// positive would strip a real product answer, so only clearly non-business
// subjects are listed.
const OFF_TOPIC_RE = new RegExp(
  [
    // politics / current affairs
    'prime\\s+minister',
    '\\bpresident\\b',
    '\\belection',
    '\\bpolitic',
    '\\bmodi\\b',
    '\\bparliament\\b',
    '\\bcongress\\b',
    '\\bbjp\\b',
    // creative writing
    '\\bpoem\\b',
    '\\bpoetry\\b',
    '\\bwrite\\s+me\\s+a\\s+story\\b',
    '\\bjoke\\b',
    '\\blyrics?\\b',
    '\\brhyme\\b',
    // weather / nature
    '\\bweather\\b',
    '\\brain(?:ing|y)?\\b',
    '\\btemperature\\b',
    '\\bclimate\\b',
    // sports / entertainment
    '\\bcricket\\b',
    '\\bfootball\\b',
    '\\bolympic',
    '\\bworld\\s+cup\\b',
    '\\bipl\\b',
    '\\bmovie\\b',
    '\\bfilm\\b',
    '\\bbollywood\\b',
    '\\bnetflix\\b',
    // general knowledge
    'capital\\s+of',
    '\\btallest\\b',
    '\\bpopulation\\s+of\\b',
  ].join('|'),
  'i'
);

// A genuine business question can incidentally contain an off-topic keyword
// ("how do i show the capital of the firm in the balance sheet"). When the query
// is plainly about Tally, accounts or a licence, keep the normal answer and its
// button — the cost of a wrong strip is a lost call to action on a real lead.
const BUSINESS_CONTEXT_RE =
  /\b(?:tally|tallyprime|erp|gst|tds|tcs|hsn|e-?way|invoice|voucher|ledger|entry|entries|account|accounts|accounting|balance\s+sheet|stock|inventory|godown|payroll|salary|attendance|licen[cs]e|tss|subscription|renewal|module|add-?on|reconcil\w*|company|firm|business|software|report|export)\b/i;

// CHANGE: 2026-12-19 — "keep it interesting" must not be mistaken for a casual
// off-topic chat. A real site/tally question (e.g. "how to file gstr1 in tally,
// keep it interesting") must keep its CTA.
const KEEP_INTERESTING_RE = /\b(?:keep\s+it\s+interesting|make\s+it\s+interesting|make\s+it\s+fun|in\s+an?\s+interesting\s+way)\b/i;

/** True when the visitor is clearly chatting about something that is not business software. */
export function isOffTopicQuery(query = '') {
  if (!query || !OFF_TOPIC_RE.test(query)) return false;
  // Tone/style instruction on a real question is not an off-topic chat.
  if (KEEP_INTERESTING_RE.test(query) && BUSINESS_CONTEXT_RE.test(query)) return false;
  return !BUSINESS_CONTEXT_RE.test(query);
}

/**
 * Remove every [[Label|/url]] button from a reply.
 * CHANGE: 2026-10-29 — used on off-topic answers, where a product button reads
 * as a pitch (a poem followed by "Explore TallyDrive" kills the conversation).
 * CHANGE: 2026-10-30 — only real buttons (pipe + url) are removed; a keyboard
 * badge like [[Ctrl + P]] is not a pitch and must survive.
 */
export function stripCtaButtons(text = '') {
  return String(text)
    .replace(/[ \t]*\[\[[^\]]+\|[^\]]+\]\][ \t]*/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Multi-year / discount questions. "scheme" is deliberately NOT included: in
// Tally it usually means the GST composition scheme, which is a real business
// question and must keep its normal answer.
const DISCOUNT_RE = /\b(?:discount|discounted|concession|cheaper|any\s+offer|special\s+price)\b|\bmulti[\s-]*year\b/i;

/** True when the visitor is asking about a discount or a multi-year price. */
export function isDiscountQuery(query = '') {
  return !!query && DISCOUNT_RE.test(query);
}

/**
 * The only correct answer to a discount question: send the visitor to the live
 * price table. It never promises and never denies, because the 2-year TSS rows
 * genuinely carry a saving while other products have no duration options.
 */
export function buildDiscountReply(query = '', options = {}) {
  // A 1-year / 2-year term only exists for TSS on our price list, so a question
  // about paying for "2 years" is a TSS question even when the word TSS is absent
  // (the live G2 case was exactly "is there a 10% discount if i pay for 2 years").
  const tss = /\btss\b|software\s+services|renew|licen[cs]e|subscription|\b(?:2|two|multi)[\s-]*years?\b/i.test(query);
  return canned(tss ? 'discountTss' : 'discountGeneral', options);
}

// ---------------------------------------------------------------------------
// 4a-2. Price-claim safety (2026-12-19)
// ---------------------------------------------------------------------------
// WHY: the prompt forbids quoting exact rupee prices, but a model can still do
// it. The live pricing pages are the only authoritative source, so a reply that
// states a product price is replaced with the neutral pricing redirect. Statutory
// thresholds (e-way bill ₹50,000, e-invoicing ₹5 crore) are NOT product prices
// and must pass through untouched.
const PRICE_AMOUNT_RE = /(?:₹|\brs\.?\s?|\binr\s?)\d[\d,]*(?:\.\d+)?(?:\s*(?:lakh|lac|lacs|crore|cr|k|thousand))?/i;
const PRICE_WORD_RE = /\b(?:price|pricing|cost|costs|rate|rates|mrp|fee|fees|charge|charges|amount|budget)\b/i;
const STATUTORY_AMOUNT_CONTEXT_RE = /\b(?:e-?way|e-?invoic\w*|threshold|turnover|limit|exemption|gst\s+rate)\b/i;

/** True when a reply states a product price in rupees (not a statutory threshold). */
export function hasQuotedPrice(reply = '', query = '') {
  const text = String(reply || '');
  if (!PRICE_AMOUNT_RE.test(text)) return false;
  if (STATUTORY_AMOUNT_CONTEXT_RE.test(text) || STATUTORY_AMOUNT_CONTEXT_RE.test(String(query || ''))) return false;
  return PRICE_WORD_RE.test(text) || PRICE_WORD_RE.test(String(query || ''));
}

// ---------------------------------------------------------------------------
// 4c. Unknown-error factual safety (2026-11-30)
// ---------------------------------------------------------------------------
// CHANGE: 2026-11-30 — owner ruling: "never push our wrong information". Live transcript
// 30/11/2026 10:51: "it shows mav error on compay load, hwo to fix" produced an invented
// expansion ("MAV = Maximum Allowed Value"), invented menu paths ("File > Open > Choose
// backup file") and TSS renewal steps for a company-load error. The soft prompt rule
// already forbade all three and the model ignored it. Sara cannot see the visitor's
// screen, so the only truthful answer is to ask for the exact message and offer the team.
// Word-boundary matching throughout, per the house rule for this module.

const ERROR_REPORT_RE =
  /\b(?:error|bug|crash\w*|freez\w*|hang\w*|corrupt\w*|issue|problem|fix|not\s+working|won'?t\s+open|can'?t\s+open|fails?\s+to\s+open)\b/i;

// A TSS / licence question is allowed to talk about TSS. Every other error is not.
const LICENCE_QUERY_RE = /\b(?:tss|licen[cs]e|licen[cs]es|renew\w*|subscription|serial\s+number)\b/i;

const INVENTED_ERROR_FACT_RE = new RegExp(
  [
    'maximum\\s+allowed\\s+value',
    '\\bmav\\b[^.?!\\n]{0,30}\\b(?:means|stands\\s+for|is)\\b',
    '\\b(?:usually|typically|generally|most\\s+likely|most\\s+commonly)\\s+(?:means|because|caused|happens)\\b',
    '\\bthe\\s+(?:cause|reason)\\s+(?:is|was)\\b',
  ].join('|'),
  'i'
);

const TSS_IN_ERROR_RE = /\b(?:tss|alt\s*\+\s*r|manage\s+licen[cs]e|f9\s*\(?\s*renew)\b/i;

// CHANGE: 2026-12-19 — a real multi-step fix (not a guessed cause) is allowed for a
// specific error, but only when the visitor already gave the on-screen context. A
// one-line "mav error how to fix" with no context must still get the safe reply.
const ERROR_CONTEXT_RE =
  /\b(?:while|when|after|before|during|opening|open(?:ing|ed)?\s+(?:the\s+)?company|company\s+open|loading|startup|start\s*up|screen\s+shows|message\s+says|it\s+says|it\s+shows|exact\s+words|on\s+screen)\b/i;

// A numbered/structured fix counts as "steps" so we can allow it only with context.
const REPAIR_STEPS_RE =
  /(?:^|\n)\s*(?:\d+[\.\)]|[-*])\s+\S|(?:\n|^)\s*(?:step\s*\d+|what\s+to\s+do|next\s+step)\b/i;

// CHANGE: 2026-11-30 — owner replaced AMC support references in both Sara modes with the
// Expert Advice service on /services. Still no invented cause; warmer wording so a caught
// reply does not read like a scripted refusal ("can answer some casually and give some help").
// CHANGE: 2026-12-04 — the copy now resolves per language (English row unchanged) so a Hindi
// or Marathi visitor is not answered in English by the deterministic gate.
// (The text lives in lib/sara-language.mjs under the `unknownError` key.)

function isInventedErrorDiagnosis(query, reply) {
  if (!ERROR_REPORT_RE.test(query) || LICENCE_QUERY_RE.test(query)) return false;
  // Invented cause/expansion is always blocked.
  if (INVENTED_ERROR_FACT_RE.test(reply)) return true;
  // TSS/menu-path detours are blocked for non-TSS errors.
  if (TSS_IN_ERROR_RE.test(reply)) return true;
  // For a bare error report with no on-screen context, block long step lists that
  // guess a fix. (A short clarification question is the safe outcome.)
  if (!ERROR_CONTEXT_RE.test(query) && REPAIR_STEPS_RE.test(reply) && String(reply).length > 320) {
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// 5. The guard itself
// ---------------------------------------------------------------------------

// A sales reply longer than this is a wall of text, not a chat turn. Learn
// Sara is exempt: teaching step-by-step is her job.
export const SALES_LONG_REPLY_CHARS = 1200;

/**
 * Apply the "consultant, not programmer" rules to a model reply.
 *
 * @param {string} reply        the model's reply (already cleaned)
 * @param {string} userQuery    the visitor's last message
 * @param {{ isLearn?: boolean, allowDepth?: boolean, language?: string }} options
 *        `language` is the code from lib/sara-language.mjs; every canned replacement is
 *        rendered in it (English when omitted).
 * @returns {{ reply: string, action: 'none'|'blocked-code'|'factual-safety'|'added-discovery'|'soft-length-nudge'|'pricing-redirect'|'stripped-offtopic-cta'|'fixed-shortcut-markup' }}
 */
export function applyConsultantGuard(reply, userQuery = '', options = {}) {
  const isLearn = !!options.isLearn;
  // CHANGE: 2026-12-04 — the visitor's language, detected by the chat route. Every canned
  // replacement below is rendered in it; omitted/`en` keeps the original English copy.
  const language = options.language || 'en';
  const cannedOptions = { isLearn, language };
  // CHANGE: 2026-11-28 — opt-in flag from the chat route. Ask Sara now answers in depth, so a
  // long reply is not a monologue to be nudged back into "want me to go deeper?". Left OFF by
  // default so the offline topic fallback and the guard regression suite keep their contract.
  const allowDepth = !!options.allowDepth;
  const original = typeof reply === 'string' ? reply : '';
  const buildRequest = isCustomBuildRequest(userQuery);

  // HARD RULE — never hand a visitor code.
  if (containsProgrammingCode(original)) {
    return { reply: buildNoCodeReply(userQuery, cannedOptions), action: 'blocked-code' };
  }

  // HARD RULE — never publish an invented cause, error-code expansion or menu path
  // for an error message we cannot see (2026-11-30, the live "mav error" defect).
  if (isInventedErrorDiagnosis(userQuery, original)) {
    return { reply: canned('unknownError', cannedOptions), action: 'factual-safety' };
  }

  // HARD RULE — a keyboard shortcut is never a page link. The model invented
  // `[[Ctrl + P|/tutorials]]` live on 2026-10-30; strip the fabricated URL and
  // keep a badge the UI can draw. Runs before every other text rule so they all
  // operate on the corrected markup.
  const shortcutFix = sanitizeShortcutButtons(original);
  const urlFix = sanitizeButtonUrls(shortcutFix.text);
  const text = urlFix.text;

  // HARD RULE — a discount is never improvised, promised or denied. The live
  // price table is the answer. Skipped for custom-build requests, where
  // "discount on my TDL project" belongs in the brief, not a price list.
  if (!buildRequest && isDiscountQuery(userQuery)) {
    return { reply: buildDiscountReply(userQuery, cannedOptions), action: 'pricing-redirect' };
  }

  // HARD RULE — never publish an exact product price; send the visitor to the
  // live pricing page instead. Statutory thresholds are excluded (see hasQuotedPrice).
  if (!buildRequest && hasQuotedPrice(text, userQuery)) {
    return { reply: buildDiscountReply(userQuery, cannedOptions), action: 'pricing-redirect' };
  }

  // A build request that produced no question must become a conversation.
  if (buildRequest && !hasDiscoveryQuestion(text)) {
    const block = buildDiscoveryBlock(userQuery, {
      ...cannedOptions,
      includeButton: !hasCtaButton(text),
    });
    return {
      reply: `${text.replace(/\s+$/, '')}\n\n${block}`.trim(),
      action: 'added-discovery',
    };
  }

  // HARD RULE — an off-topic answer keeps its words but loses the pitch.
  if (isOffTopicQuery(userQuery) && hasCtaButton(text)) {
    const stripped = stripCtaButtons(text);
    if (stripped) return { reply: stripped, action: 'stripped-offtopic-cta' };
  }

  // SOFT RULE — a long monologue becomes a short offer to go deeper. Skipped when the caller
  // has explicitly asked for depth (Ask Sara, 2026-11-28).
  if (!allowDepth && !isLearn && text.length > SALES_LONG_REPLY_CHARS && !hasDiscoveryQuestion(text)) {
    return {
      reply: `${text.replace(/\s+$/, '')}\n\n${canned('lengthNudge', cannedOptions)}`,
      action: 'soft-length-nudge',
    };
  }

  return {
    reply: text,
    action: urlFix.changed
      ? 'fixed-button-markup'
      : shortcutFix.changed
        ? 'fixed-shortcut-markup'
        : 'none',
  };
}
