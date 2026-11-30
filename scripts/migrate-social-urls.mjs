// CHANGE: 2026-11-30 — Owner: "update our social everywhere" with the official
// Instagram (https://www.instagram.com/sarvadnyainfotech) and Facebook
// (https://www.facebook.com/people/Sarvadnya-Infotech-LLP/61597197892990/) profiles.
//
// WHY A SCRIPT: every live reader is `settingsMap[key] || process.env[key] || fallback`,
// so the DB value WINS over .env and the committed snapshot. Editing code alone would
// leave the live site, /api/settings and /api/social-links serving the old profiles.
//
// Safety: touches ONLY the three keys below, only rewrites KNOWN legacy values (or
// inserts a missing/empty key), prints old -> new, and is a no-op when already canonical.
// Any unexpected current value aborts that key without writing to it.
//
// Run:  node scripts/migrate-social-urls.mjs                       (public cluster)
//       MIGRATION_ENV_PATH=<abs path> node scripts/migrate-social-urls.mjs   (nested admin cluster)
// The nested fork's .env points at a DIFFERENT Atlas cluster; pass its path so no
// second cluster is silently left on the old profiles.
import { createRequire } from 'module';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { MongoClient } = require('mongodb');
const dotenv = require('../node_modules/dotenv/lib/main.js');
// decodeURIComponent: the repo path contains a space ("TESGTING 1/…") and
// `new URL().pathname` percent-encodes it, so dotenv would silently skip .env.
const envPath = process.env.MIGRATION_ENV_PATH
  ? path.resolve(process.env.MIGRATION_ENV_PATH)
  : decodeURIComponent(new URL('../.env', import.meta.url).pathname);
dotenv.config({ path: envPath, override: true });
console.log(`Using env file: ${envPath}`);

const TARGETS = {
  NEXT_PUBLIC_INSTAGRAM_URL: {
    next: 'https://www.instagram.com/sarvadnyainfotech',
    legacy: [
      'https://www.instagram.com/sarvadnya_infotech/',
      'https://www.instagram.com/sarvadnya.infotech/',
      'https://instagram.com/sarvadnyainfotech',
    ],
  },
  NEXT_PUBLIC_INSTAGRAM_HANDLE: {
    next: '@sarvadnyainfotech',
    legacy: ['@sarvadnya_infotech', '@sarvadnya.infotech'],
  },
  NEXT_PUBLIC_FACEBOOK_URL: {
    next: 'https://www.facebook.com/people/Sarvadnya-Infotech-LLP/61597197892990/',
    legacy: [
      'https://www.facebook.com/people/Suman-Sawant/pfbid02fQZB9QyH59fPFffaWDfHKWhpp9mZjBSKN5x3T2zYUbgcpWW49LDAAy8Eiutqfs97l/',
      'https://www.facebook.com/sarvadnyainfotech',
      'https://facebook.com/sarvadnyainfotech',
    ],
  },
};

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is not set — aborting.');
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI, {
  connectTimeoutMS: 10000,
  serverSelectionTimeoutMS: 10000,
});
try {
  await client.connect();
  const settings = client.db().collection('settings');
  let changed = 0;

  for (const [key, { next, legacy }] of Object.entries(TARGETS)) {
    const doc = await settings.findOne({ key });
    if (!doc) {
      await settings.updateOne({ key }, { $set: { value: next, updatedAt: new Date() } }, { upsert: true });
      console.log(`INSERTED ${key} = ${next}`);
      changed += 1;
      continue;
    }
    const current = String(doc.value ?? '').trim();
    if (current === next) {
      console.log(`${key} already canonical — no write.`);
      continue;
    }
    // An empty value is "not configured", not an unexpected third profile.
    if (!current || legacy.includes(current)) {
      const result = await settings.updateOne({ key }, { $set: { value: next, updatedAt: new Date() } });
      console.log(`UPDATED ${key}: ${current || '(empty)'} -> ${next} (matched=${result.matchedCount} modified=${result.modifiedCount})`);
      changed += 1;
      continue;
    }
    console.error(`UNEXPECTED current value for ${key} — aborting without writes:\n  ${current}`);
    process.exitCode = 1;
    break;
  }

  if (!process.exitCode) {
    const readback = await settings
      .find({ key: { $in: Object.keys(TARGETS) } })
      .project({ key: 1, value: 1, _id: 0 })
      .toArray();
    console.log('READBACK:', JSON.stringify(readback));
    const ok = Object.entries(TARGETS).every(([key, { next }]) =>
      readback.some((d) => d.key === key && String(d.value ?? '').trim() === next)
    );
    if (!ok) {
      console.error('Readback did not match — aborting.');
      process.exitCode = 1;
    } else {
      console.log(`Done. ${changed} key(s) changed; all three values verified canonical.`);
    }
  }
} finally {
  await client.close();
}
