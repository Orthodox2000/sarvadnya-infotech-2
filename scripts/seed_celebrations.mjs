// CHANGE: 2026-12-24 — Seed the first Celebration Zone entry into the shared `celebrations`
// collection: the owner-supplied Tally award artwork `public/sarvadnya award.jpg`.
//
// Idempotent and NON-destructive: inserts by slug with $setOnInsert only, so running it again
// never overwrites edits made from the admin panel. The default entry lives in
// lib/celebrations-defaults.ts (single source of truth, also the empty-collection fallback).
//
// Run: node scripts/seed_celebrations.mjs   (MONGODB_URI from .env)

import { MongoClient } from 'mongodb';
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { DEFAULT_CELEBRATIONS } from '../lib/celebrations-defaults.ts';
// CHANGE: 2026-12-24 — owner-supplied Instagram posts for the About Social Zone.
import { INSTAGRAM_POSTS } from '../lib/celebrations-instagram.ts';

const SEED_ITEMS = [...DEFAULT_CELEBRATIONS, ...INSTAGRAM_POSTS];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found in environment');
    process.exit(1);
  }

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const col = client.db().collection('celebrations');
    let inserted = 0;
    let skipped = 0;

    for (const item of SEED_ITEMS) {
      const existing = await col.findOne({ slug: item.slug });
      if (existing) {
        skipped++;
        console.log(`Skipped existing celebration: ${item.slug}`);
        continue;
      }
      await col.insertOne({
        ...item,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      inserted++;
      console.log(`Inserted celebration: ${item.slug}`);
    }

    const total = await col.countDocuments({});
    console.log(`Seeded celebrations -> inserted: ${inserted}, skipped(existing): ${skipped}`);
    console.log(`Total celebration documents now: ${total}`);
  } catch (error) {
    console.error('Error seeding celebrations:', error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed();
}
