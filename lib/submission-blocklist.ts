import { getCollection } from '@/lib/mongodb-utils';

export type BlockedContact = {
  contact: string;
  reason?: string;
  createdAt: Date;
  source?: string;
};

type Cache = { at: number; contacts: Set<string> };
let cache: Cache | null = null;
const CACHE_MS = 60_000;

export function normalizeSubmissionContact(value: unknown): string {
  const digits = String(value || '').replace(/\D/g, '');
  if (!digits) return '';
  // Keep last 10 digits for NANP/IN-style matching; retain shorter numbers as-is.
  return digits.length > 10 ? digits.slice(-10) : digits;
}

async function loadBlockedContacts(): Promise<Set<string>> {
  const now = Date.now();
  if (cache && now - cache.at < CACHE_MS) return cache.contacts;
  const col = await getCollection('submission_blocklist');
  const rows = await col.find({}, { projection: { contact: 1 } }).toArray();
  const contacts = new Set(
    rows
      .map((r: any) => normalizeSubmissionContact(r.contact))
      .filter(Boolean)
  );
  cache = { at: now, contacts };
  return contacts;
}

export function clearBlockedSubmissionContactsCache() {
  cache = null;
}

export async function isBlockedSubmissionContact(value: unknown): Promise<boolean> {
  const normalized = normalizeSubmissionContact(value);
  if (!normalized) return false;
  const contacts = await loadBlockedContacts();
  return contacts.has(normalized);
}

export async function blockSubmissionContact(
  value: unknown,
  options?: { reason?: string; source?: string }
): Promise<{ ok: boolean; contact: string; created: boolean }> {
  const contact = normalizeSubmissionContact(value);
  if (!contact) return { ok: false, contact: '', created: false };
  const col = await getCollection('submission_blocklist');
  const now = new Date();
  const res = await col.updateOne(
    { contact },
    {
      $setOnInsert: {
        contact,
        reason: String(options?.reason || '').slice(0, 500) || 'Blocked submission contact',
        source: String(options?.source || 'manual').slice(0, 80),
        createdAt: now,
      },
      $set: { updatedAt: now },
    },
    { upsert: true }
  );
  clearBlockedSubmissionContactsCache();
  return { ok: true, contact, created: res.upsertedCount > 0 };
}
