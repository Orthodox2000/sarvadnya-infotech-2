// CHANGE: 2026-12-04 — seed the contact blocklist with the numbers from the owner's
// marketing-spam report (03–30 Dec 2026 form submissions). A matching submission is still
// accepted and saved for audit, but it never triggers the team lead email; the submitter
// gets one generic "could not be submitted" reply.
//
// Safe to re-run: upserts by the normalized (last-10-digit) contact and never deletes.
//
// Usage:
//   node scripts/seed_submission_blocklist.mjs            # dry run (reports only)
//   node scripts/seed_submission_blocklist.mjs --apply     # write the numbers
//
// ⚠️ MONGODB_URI points at the production cluster — there is no dev database here.
// Add more numbers later from Admin → Blocklist (no deploy needed).

import { config as loadEnv } from 'dotenv';
import { MongoClient } from 'mongodb';

loadEnv();

const APPLY = process.argv.includes('--apply');

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is not set (missing .env or environment variable).');
  process.exit(1);
}

// Reported marketing-spam contacts (formatting/country codes are ignored by the normalizer).
const SEED_CONTACTS = [
  { contact: '+1 323 861 3390', reason: 'Marketing spam — heylending.com submissions', source: 'owner-report-2026-12-04' },
  { contact: '+1 631 296 9962', reason: 'Marketing spam — amberstead/mossdrift submissions', source: 'owner-report-2026-12-04' },
];

function normalizeContact(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.length > 10 ? digits.slice(-10) : digits;
}

async function main() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
  await client.connect();
  const col = client.db().collection('submission_blocklist');

  console.log(APPLY ? 'Applying blocklist seed…' : 'Dry run — pass --apply to write.');
  console.log(`Target database: ${client.db().databaseName}`);

  const existing = await col.find({}, { projection: { contact: 1 } }).toArray();
  const existingSet = new Set(existing.map((row) => normalizeContact(row.contact)));
  console.log(`Existing blocked numbers: ${existing.length}`);

  let inserted = 0;
  let skipped = 0;
  for (const entry of SEED_CONTACTS) {
    const contact = normalizeContact(entry.contact);
    if (!contact) continue;
    if (existingSet.has(contact)) {
      skipped += 1;
      console.log(`  = ${contact} already blocked`);
      continue;
    }
    console.log(`  + ${contact}  (${entry.reason})`);
    if (APPLY) {
      const now = new Date();
      await col.updateOne(
        { contact },
        {
          $setOnInsert: {
            contact,
            reason: entry.reason,
            source: entry.source,
            createdAt: now,
          },
          $set: { updatedAt: now },
        },
        { upsert: true }
      );
    }
    inserted += 1;
  }

  console.log(`\n${APPLY ? 'Inserted' : 'Would insert'}: ${inserted} · already present: ${skipped}`);
  if (!APPLY) console.log('Re-run with --apply to write these numbers.');
  await client.close();
}

main().catch((error) => {
  console.error('Blocklist seed failed:', error);
  process.exit(1);
});
