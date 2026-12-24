import { NextResponse } from 'next/server';
import { getCelebrations } from '@/lib/mongodb-utils';
import { PUBLIC_CELEBRATIONS_API_CACHE } from '@/lib/api-cache';

// CHANGE: 2026-12-24 — public read-only Celebration Zone + Social Zone feed.
// Backed by the single 24h-cached getCelebrations() list and CDN-cached for 24h at the edge
// (long TTL only, no revalidation webhook — see lib/api-cache.ts).
export async function GET() {
  try {
    const celebrations = await getCelebrations();
    return NextResponse.json(celebrations, {
      headers: { 'Cache-Control': PUBLIC_CELEBRATIONS_API_CACHE },
    });
  } catch (error) {
    console.error('Error fetching celebrations:', error);
    return NextResponse.json({ error: 'Failed to fetch celebrations' }, { status: 500 });
  }
}
