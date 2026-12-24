// CHANGE: 2026-10-07 — Task 6: read-only verification that the news seed data is
// actually live in the shared `news` collection. Asserts the SP-3 international
// licensing post exists, the collection has >= 19 documents, and (2026-10-07 P1)
// the retitled TSS post carries its new answer-form title + faqs and the companion
// "how to check" post exists. Never writes.
// Run AFTER `node scripts/seed_news.mjs` (MONGODB_URI from .env, dotenv).
// CHANGE: 2026-10-07 — extended for the P1 TSS-cluster work (retitle + companion post).
// CHANGE: 2026-10-13 — extended for the Search Console batch: the 4 new posts
// (lock data in TallyPrime, GST number in Tally ERP 9, what is TallyCapital, document
// management for Tally) plus the tag/FAQ enrichment on tally-tss-expiry-meaning.
// CHANGE: 2026-11-30 — owner asked to verify the WHOLE seed corpus, not just fixed batches.
// Every exported seed slug and every STATIC_NEWS ticker slug is now checked live, including
// today's Server/HRMS posts and the new support article. Still strictly read-only.
// CHANGE: 2026-11-30 — also compares every LIVE title with the seed (and the ticker snapshot),
// and updates the two pinned title assertions for the owner's question-style retitle pass.
import 'dotenv/config';
import { MongoClient } from 'mongodb';
import { readFileSync } from 'node:fs';
import { posts } from './seed_news.mjs';

const uri = process.env.MONGODB_URI;
let passed = 0;
let failed = 0;
const check = (name, cond, extra = '') => {
  if (cond) {
    passed += 1;
    console.log(`PASS  — ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL  — ${name}${extra ? ` (${extra})` : ''}`);
  }
};

if (!uri) {
  console.error('MONGODB_URI not found in environment — is .env present?');
  process.exit(1);
}

const client = new MongoClient(uri, {
  serverSelectionTimeoutMS: 10000,
  connectTimeoutMS: 10000,
});

// CHANGE: 2026-10-13 — the Search Console batch (see seed_news.mjs header note).
const NEW_SLUGS_2026_10_13 = [
  'how-to-lock-data-in-tallyprime',
  'how-to-add-gst-number-in-tally-erp-9',
  'what-is-tally-capital',
  'document-management-system-for-tally',
];

try {
  await client.connect();
  const db = client.db();
  const news = db.collection('news');

  // CHANGE: 2026-11-30 — whole-corpus check. `posts` is the exact array the seed writes,
  // so every headline the owner asked for is covered without maintaining a second list here.
  const seedSlugs = posts.map((p) => p.slug);
  const seedDocs = await news.find({ slug: { $in: seedSlugs } }, { projection: { slug: 1, title: 1 } }).toArray();
  const liveSeedSlugs = new Set(seedDocs.map((d) => d.slug));
  const missingSeedSlugs = seedSlugs.filter((slug) => !liveSeedSlugs.has(slug));
  check('the seed array has unique slugs', new Set(seedSlugs).size === seedSlugs.length, `${seedSlugs.length} entries`);
  check(`all ${seedSlugs.length} seeded article slugs are live`, missingSeedSlugs.length === 0, missingSeedSlugs.join(', '));
  // CHANGE: 2026-11-30 — owner retitled every headline into question form. Compare the LIVE
  // title with the seed so a missed seed cannot leave an old statement headline on the site.
  const seedTitles = new Map(posts.map((p) => [p.slug, p.title]));
  const staleSeedTitles = seedDocs.filter((d) => seedTitles.get(d.slug) !== d.title).map((d) => d.slug);
  check(`all ${seedSlugs.length} live article titles match the seed`, staleSeedTitles.length === 0, staleSeedTitles.join(', '));

  // The ticker snapshot is committed separately; a stale slug there would render a dead link.
  const staticSrc = readFileSync(new URL('../lib/static-site-content.ts', import.meta.url), 'utf8');
  const tickerBlock = staticSrc.split('export const STATIC_NEWS')[1]?.split('];')[0] ?? '';
  const tickerSlugs = [...tickerBlock.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
  const tickerDocs = await news.find({ slug: { $in: tickerSlugs } }, { projection: { slug: 1, title: 1 } }).toArray();
  const liveTickerSlugs = new Set(tickerDocs.map((d) => d.slug));
  const missingTickerSlugs = tickerSlugs.filter((slug) => !liveTickerSlugs.has(slug));
  const unseededTickerSlugs = tickerSlugs.filter((slug) => !seedSlugs.includes(slug));
  check('the ticker snapshot was parsed', tickerSlugs.length > 0, `${tickerSlugs.length} slugs`);
  check('every ticker headline is in the seed array', unseededTickerSlugs.length === 0, unseededTickerSlugs.join(', '));
  check(`all ${tickerSlugs.length} ticker article slugs are live`, missingTickerSlugs.length === 0, missingTickerSlugs.join(', '));
  // Titles are duplicated in the committed snapshot; a stale one renders a different question
  // in the ticker than the article page shows. Keep the two in lockstep.
  const tickerPairs = [...tickerBlock.matchAll(/slug:\s*'([^']+)',\s*\n\s*title:\s*'([^']+)'/g)].map((m) => [m[1], m[2]]);
  const staleTickerTitles = tickerPairs.filter(([slug, title]) => seedTitles.get(slug) !== title).map(([slug]) => slug);
  check('all ticker headlines match the seeded headlines', tickerPairs.length === tickerSlugs.length && staleTickerTitles.length === 0, staleTickerTitles.join(', ') || `parsed ${tickerPairs.length}/${tickerSlugs.length}`);

  // Named check for the recent owner requests so a future silent deletion is visible at a glance.
  const RECENT_OWNER_POSTS = [
    'bank-statement-import-tallyprime',
    'excel-to-tally-import-vouchers-masters',
    'tallyprime-server-for-msme-teams',
    'tally-hrms-software-for-msme',
    'why-our-tally-support-stands-out',
  ];
  const recentDocs = await news
    .find({ slug: { $in: RECENT_OWNER_POSTS } }, { projection: { slug: 1, title: 1 } })
    .toArray();
  const recentLive = new Set(recentDocs.map((d) => d.slug));
  check(
    'recent owner-requested posts are live',
    RECENT_OWNER_POSTS.every((slug) => recentLive.has(slug)),
    RECENT_OWNER_POSTS.filter((slug) => !recentLive.has(slug)).join(', ')
  );

  const total = await news.countDocuments();
  const exists = await news.findOne({ slug: 'tallyprime-international-licenses' }, { projection: { slug: 1, title: 1 } });
  const tss = await news.findOne({ slug: 'tally-tss-expiry-meaning' }, { projection: { slug: 1, title: 1, tags: 1, faqs: 1 } });
  const howTo = await news.findOne({ slug: 'how-to-check-tss-expiry-date-tallyprime' }, { projection: { slug: 1, title: 1 } });
  // CHANGE: 2026-10-23 — the DMS post was rewritten from the owner's brochure copy, so pin
  // the new answer-form title, the 7-FAQ block and the attach/open/email capability tags.
  const dms = await news.findOne(
    { slug: 'document-management-system-for-tally' },
    { projection: { slug: 1, title: 1, tags: 1, faqs: 1, content: 1 } }
  );
  const newDocs = await news
    .find({ slug: { $in: NEW_SLUGS_2026_10_13 } }, { projection: { slug: 1, title: 1, tags: 1, faqs: 1 } })
    .toArray();

  // --- pre-existing assertions (unchanged) ---
  check('news collection has >= 19 documents', total >= 19, `total ${total}`);
  check('tallyprime-international-licenses exists', !!exists, exists ? exists.title : 'missing');
  // CHANGE: 2026-12-21 — title updated in the GSC pass to match the "tss expired in tally means" query.
  check('tally-tss-expiry-meaning carries the question-form title', !!tss && tss.title === 'TSS Expired in Tally: What It Means and How to Renew', tss ? tss.title : 'missing');
  check('tally-tss-expiry-meaning has faqs (>= 4)', !!tss && Array.isArray(tss.faqs) && tss.faqs.length >= 4, tss && tss.faqs ? `${tss.faqs.length} faqs` : 'missing');
  check('how-to-check-tss-expiry-date-tallyprime companion post exists', !!howTo, howTo ? howTo.title : 'missing');

  // CHANGE: 2026-10-13 — the `tss` projection above also pulls `tags`; the post gained a
  // 5th FAQ (licence vs TSS) plus the Search Console question variants as tags.
  check('tally-tss-expiry-meaning now carries >= 5 faqs', !!tss && Array.isArray(tss.faqs) && tss.faqs.length >= 5, tss && tss.faqs ? `${tss.faqs.length} faqs` : 'missing');
  check(
    'tally-tss-expiry-meaning declares "what is tally tss" + "what does tss mean"',
    !!tss &&
      Array.isArray(tss.tags) &&
      tss.tags.includes('what is tally tss') &&
      tss.tags.includes('what does tss mean'),
    tss && tss.tags ? `${tss.tags.length} tags` : 'missing'
  );

  // CHANGE: 2026-10-13 — the 4 new posts must be live, each with title + tags + faqs
  // (the article page renders tags and the FAQ block from exactly these fields).
  check('2026-10-13 batch: all 4 new posts are live', newDocs.length === NEW_SLUGS_2026_10_13.length, `found ${newDocs.length}/4`);
  for (const slug of NEW_SLUGS_2026_10_13) {
    const doc = newDocs.find((d) => d.slug === slug);
    check(
      `  2026-10-13 post "${slug}" has title + tags + faqs`,
      !!doc && !!doc.title && Array.isArray(doc.tags) && doc.tags.length > 0 && Array.isArray(doc.faqs) && doc.faqs.length > 0,
      doc ? doc.title : 'missing'
    );
  }

  // CHANGE: 2026-10-23 — DMS post rewritten from the owner's brochure copy.
  // CHANGE: 2026-12-24 — DMS title gained 2027 framing in the 2027 pass; pin the new title.
  check(
    'DMS post carries the answer-form title',
    !!dms && dms.title === 'How to Find Documents in Seconds in TallyPrime in 2027',
    dms ? dms.title : 'missing'
  );
  check('DMS post has 7 faqs', !!dms && Array.isArray(dms.faqs) && dms.faqs.length === 7, dms && dms.faqs ? `${dms.faqs.length} faqs` : 'missing');
  check(
    'DMS post declares "find documents in seconds" + attach/email tags',
    !!dms &&
      Array.isArray(dms.tags) &&
      dms.tags.includes('find documents in seconds') &&
      dms.tags.includes('attach and email documents in tallyprime'),
    dms && dms.tags ? `${dms.tags.length} tags` : 'missing'
  );
  check(
    'DMS post body carries attach / open / email + audit-readiness copy',
    !!dms &&
      typeof dms.content === 'string' &&
      dms.content.includes('attach once, then open or email it in a click') &&
      dms.content.includes('No more audit panic') &&
      dms.content.includes('Dedicated report'),
    dms && typeof dms.content === 'string' ? `${dms.content.length} chars` : 'missing'
  );

  // CHANGE: 2026-10-26 — three pre-seed admin posts had NO `slug` (so the seed could never
  // manage them, and the one about ERP 9 renewal pricing became wrong after TSS renewal on
  // ERP 9 was discontinued). They were replaced by three factual seeded posts. Assert the
  // replacements are live AND the originals are gone, so a re-import of an old dump cannot
  // silently bring the wrong copy back.
  const NEW_SLUGS_2026_10_26 = [
    'tally-prime-rental-vs-perpetual-licence',
    'tallyprime-silver-gold-server-difference',
    'tally-custom-modules-supply-chain',
  ];
  const rewriteDocs = await news
    .find({ slug: { $in: NEW_SLUGS_2026_10_26 } }, { projection: { slug: 1, title: 1, tags: 1, faqs: 1 } })
    .toArray();
  check('2026-10-26 batch: all 3 replacement posts are live', rewriteDocs.length === 3, `found ${rewriteDocs.length}/3`);
  for (const slug of NEW_SLUGS_2026_10_26) {
    const doc = rewriteDocs.find((d) => d.slug === slug);
    check(
      `  2026-10-26 post "${slug}" has title + tags + faqs (>= 3)`,
      !!doc &&
        !!doc.title &&
        Array.isArray(doc.tags) &&
        doc.tags.length > 0 &&
        Array.isArray(doc.faqs) &&
        doc.faqs.length >= 3,
      doc ? doc.title : 'missing'
    );
  }
  const unsluggedLeft = await news.countDocuments({ slug: { $exists: false } });
  check('no unslugged legacy news docs remain', unsluggedLeft === 0, `${unsluggedLeft} remain`);
  const obsoleteErp9 = await news.countDocuments({ title: /ERP 9 is set to change significantly/i });
  check('the obsolete ERP 9 renewal-price post is gone', obsoleteErp9 === 0, `${obsoleteErp9} still present`);

  // CHANGE: 2026-11-17 — audit cluster for the Document Management System page. The three
  // posts must be live with their tags + FAQ blocks (the article page renders both from these
  // fields), and the storage claims an auditor-facing reader will rely on must be present.
  const NEW_SLUGS_2026_11_17 = [
    'audit-preparation-checklist-small-business',
    'attach-documents-in-tallyprime',
    'audit-document-struggles-and-solutions',
  ];
  const auditDocs = await news
    .find({ slug: { $in: NEW_SLUGS_2026_11_17 } }, { projection: { slug: 1, title: 1, tags: 1, faqs: 1, content: 1, link: 1 } })
    .toArray();
  check('2026-11-17 audit batch: all 3 posts are live', auditDocs.length === 3, `found ${auditDocs.length}/3`);
  for (const slug of NEW_SLUGS_2026_11_17) {
    const doc = auditDocs.find((d) => d.slug === slug);
    check(
      `  2026-11-17 post "${slug}" has title + tags + faqs (>= 5)`,
      !!doc &&
        !!doc.title &&
        Array.isArray(doc.tags) &&
        doc.tags.length > 0 &&
        Array.isArray(doc.faqs) &&
        doc.faqs.length >= 5,
      doc ? doc.title : 'missing'
    );
    check(
      `  2026-11-17 post "${slug}" links to the DMS module page`,
      !!doc && doc.link === '/modules/document-management',
      doc ? String(doc.link) : 'missing'
    );
  }
  const attachDoc = auditDocs.find((d) => d.slug === 'attach-documents-in-tallyprime');
  // CHANGE: 2026-11-28 — the canonical post now lists the formats as separate bullets and
  // says "There is no conversion step"; the old one-sentence wording is no longer in the seed.
  // Assert the current published facts, not a stale exact string.
  check(
    'attach-documents post carries the link-only storage facts',
    !!attachDoc &&
      typeof attachDoc.content === 'string' &&
      attachDoc.content.includes('Tally keeps the link') &&
      attachDoc.content.includes('No dedicated document server') &&
      attachDoc.content.includes('PDF - scanned purchase bills') &&
      attachDoc.content.includes('There is no conversion step'),
    attachDoc && typeof attachDoc.content === 'string' ? `${attachDoc.content.length} chars` : 'missing'
  );
  const checklistDoc = auditDocs.find((d) => d.slug === 'audit-preparation-checklist-small-business');
  check(
    'audit-preparation-checklist post keeps its checklist + preparation framing',
    !!checklistDoc &&
      typeof checklistDoc.content === 'string' &&
      checklistDoc.content.includes('What an auditor actually asks for') &&
      checklistDoc.content.includes('What good preparation looks like through the year'),
    checklistDoc && typeof checklistDoc.content === 'string' ? `${checklistDoc.content.length} chars` : 'missing'
  );

  console.log(`\n${failed === 0 ? 'ALL NEWS-SEED VERIFICATIONS PASSED' : `${failed} VERIFICATIONS FAILED`} (${passed} passed / ${failed} failed)`);
  process.exitCode = failed === 0 ? 0 : 1;
} catch (err) {
  console.error('VERIFY ERROR:', err.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
