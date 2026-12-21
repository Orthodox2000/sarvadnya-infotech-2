import { NextResponse } from 'next/server';
import { getCurrentCareersUser } from '@/lib/careers-auth';
import { getCollection } from '@/lib/mongodb-utils';
import type { CareersApplication } from '@/lib/jobs';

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
  // CHANGE: 2026-12-21 — return the editable fields of the candidate's own applications
  // (matched by the signed-in account email) so /careers can pre-fill the "Edit submission"
  // form. One row per job (newest first); legacy duplicate submissions collapse to the newest.
  let applications: CareersApplication[] = [];
  try {
    const email = String(user.email || '').trim().toLowerCase();
    if (email) {
      const col = await getCollection('job_applications');
      const docs = await col
        .find(
          { email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' } },
          {
            projection: {
              _id: 1,
              job_id: 1,
              jobId: 1,
              job_title: 1,
              jobTitle: 1,
              full_name: 1,
              fullName: 1,
              email: 1,
              phone: 1,
              gender: 1,
              age: 1,
              city: 1,
              qualification: 1,
              skills: 1,
              experience: 1,
              experienceDetails: 1,
              message: 1,
              resume_url: 1,
              resumeUrl: 1,
              resume_name: 1,
              resumeName: 1,
              createdAt: 1,
              appliedAt: 1,
            },
          }
        )
        .sort({ createdAt: -1, _id: -1 })
        .limit(100)
        .toArray();

      const seen = new Set<string>();
      applications = docs
        .map((d: any): CareersApplication => {
          const jobId = String(d.job_id || d.jobId || '').trim();
          const jobTitle = String(d.job_title || d.jobTitle || 'Application').trim();
          const when = d.appliedAt || d.createdAt;
          const appliedAt = when ? new Date(when).toISOString() : null;
          return {
            id: String(d._id),
            jobId,
            jobTitle,
            appliedAt,
            fullName: d.full_name || d.fullName || '',
            email: d.email || '',
            phone: d.phone || '',
            gender: d.gender || '',
            age: d.age ?? null,
            city: d.city || '',
            qualification: d.qualification || '',
            skills: d.skills || '',
            experience: d.experience || '',
            experienceDetails: d.experienceDetails || '',
            message: d.message || '',
            resumeUrl: d.resume_url || d.resumeUrl || '',
            resumeName: d.resume_name || d.resumeName || '',
          };
        })
        .filter((a) => {
          // Collapse duplicates per jobId (fallback to title for legacy rows without a jobId).
          const key = (a.jobId || a.jobTitle).toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .slice(0, 50);
    }
  } catch {
    // Non-blocking: account state should still load if application lookup fails.
  }

  return NextResponse.json({ user, applications });
}
