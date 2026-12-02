import { NextResponse } from 'next/server';
import { getCurrentCareersUser } from '@/lib/careers-auth';
import { getCollection } from '@/lib/mongodb-utils';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET() {
  const user = await getCurrentCareersUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  // CHANGE: 2026-12-02 — surface application status with the account so the
  // careers UI can tell a user they have not applied for any positions or list
  // the positions they applied for. People were creating accounts but never
  // submitting the application form.
  let applications: Array<{ jobId: string; jobTitle: string; appliedAt: string | null }> = [];
  try {
    const email = String(user.email || '').trim().toLowerCase();
    if (email) {
      const col = await getCollection('job_applications');
      const docs = await col
        .find(
          { email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' } },
          { projection: { job_id: 1, jobId: 1, job_title: 1, jobTitle: 1, createdAt: 1, appliedAt: 1 } }
        )
        .sort({ createdAt: -1, _id: -1 })
        .limit(50)
        .toArray();

      const seen = new Set<string>();
      applications = docs
        .map((d: any) => {
          const jobId = String(d.job_id || d.jobId || '').trim();
          const jobTitle = String(d.job_title || d.jobTitle || 'Application').trim();
          const when = d.appliedAt || d.createdAt;
          const appliedAt = when ? new Date(when).toISOString() : null;
          return { jobId, jobTitle, appliedAt };
        })
        .filter((a) => {
          const key = `${a.jobId}::${a.jobTitle}`.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
    }
  } catch {
    // Non-blocking: account state should still load if application lookup fails.
  }

  return NextResponse.json({ user, applications });
}
