'use client';

import { useState, useEffect, useRef } from 'react';
import { Job, CareersApplication } from '@/lib/jobs';
import { submitApplication } from '@/app/actions/careers';
import { uploadFileChunked } from '@/lib/uploadClient';

interface QuickApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job | null;
  user?: any;
  // CHANGE: 2026-12-21 — when the candidate already applied for this opening, the modal
  // opens in edit mode pre-filled from this record and updates it instead of inserting again.
  existingApplication?: CareersApplication | null;
}

const FIELD_CLASS =
  'w-full min-h-11 rounded-xl border border-[#D9E8E8] bg-[#F7F8F5] px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 hover:border-[#006569]/40 focus:border-[#006569] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#006569]/20';
const LABEL_CLASS =
  'mb-1.5 block text-[10px] font-black uppercase tracking-widest text-slate-500';

export default function QuickApplyModal({
  isOpen,
  onClose,
  job,
  user,
  existingApplication = null,
}: QuickApplyModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    // CHANGE: 2026-10-17 — candidate profile fields (gender/age/city added; the rest already
    // existed and were never populated because the account had no source for them).
    gender: '',
    age: '',
    city: '',
    qualification: '',
    skills: '',
    experience: '',
    experienceDetails: '',
    message: '',
    agreeTerms: false,
  });
  const [resume, setResume] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  const initKeyRef = useRef<string>('');

  const isEdit = Boolean(existingApplication?.id);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setError(null);
      setIsSuccess(false);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // CHANGE: 2026-12-21 — initialise the form ONCE per open (new vs edit), never on every
  // user/applications refresh, so a background auth refresh cannot wipe what the candidate
  // is typing. Edit mode prefers the stored application values; new mode autofills from the
  // saved candidate profile.
  useEffect(() => {
    if (!isOpen || !job) {
      initKeyRef.current = '';
      return;
    }
    const key = `${job.id}:${existingApplication?.id || 'new'}`;
    if (initKeyRef.current === key) return;
    initKeyRef.current = key;

    const ageOf = (value: unknown) =>
      value === undefined || value === null || String(value).trim() === '' ? '' : String(value);

    if (existingApplication) {
      setFormData({
        name: existingApplication.fullName || user?.fullName || '',
        email: existingApplication.email || user?.email || '',
        phone: existingApplication.phone || user?.phone || '',
        gender: existingApplication.gender || user?.gender || '',
        age: ageOf(existingApplication.age ?? user?.age),
        city: existingApplication.city || user?.city || '',
        qualification: existingApplication.qualification || user?.qualification || '',
        skills: existingApplication.skills || user?.skills || '',
        experience: existingApplication.experience || user?.experience || '',
        experienceDetails: existingApplication.experienceDetails || user?.experienceDetails || '',
        message: existingApplication.message || '',
        // Terms were accepted on the original submission; editing does not ask again.
        agreeTerms: true,
      });
    } else if (user) {
      setFormData({
        name: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        gender: user.gender || '',
        age: ageOf(user.age),
        city: user.city || '',
        qualification: user.qualification || '',
        skills: user.skills || '',
        experience: user.experience || '',
        experienceDetails: user.experienceDetails || '',
        message: '',
        agreeTerms: false,
      });
    }
    setResume(null);
    setError(null);
    setIsSuccess(false);
  }, [isOpen, job, existingApplication, user]);

  if (!isOpen || !job) return null;

  const savedResumeUrl = existingApplication?.resumeUrl || user?.resumeUrl || '';
  const savedResumeName = existingApplication?.resumeName || user?.resumeName || 'resume.pdf';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setError('Please upload resume in PDF format only.');
        setResume(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size should be less than 5MB.');
        setResume(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setResume(file);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agreeTerms) {
      setError('Please agree to the Terms & Conditions.');
      return;
    }
    if (!resume && !savedResumeUrl) {
      setError('Please upload your resume (PDF).');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const data = new FormData();
      data.append('jobId', job.id);
      data.append('jobTitle', job.title);
      data.append('name', formData.name);
      data.append('email', formData.email);
      data.append('phone', formData.phone);
      data.append('gender', formData.gender);
      data.append('age', formData.age);
      data.append('city', formData.city);
      data.append('qualification', formData.qualification);
      data.append('skills', formData.skills);
      data.append('experience', formData.experience);
      data.append('experienceDetails', formData.experienceDetails);
      data.append('message', formData.message);
      data.append('agreeTerms', formData.agreeTerms ? 'true' : 'false');

      if (isEdit && existingApplication?.id) {
        data.append('applicationId', existingApplication.id);
      }

      if (resume) {
        // A new file was chosen (new submission or replacing the saved resume).
        const { url } = await uploadFileChunked({
          file: resume,
          type: 'resume',
          name: 'resume',
          endpoint: '/api/upload/chunk',
        });
        data.append('resumeUrl', url);
        data.append('resumeName', resume.name);
        data.append('resumeChanged', 'true');
      } else {
        // Existing saved resume (edit mode or a saved account resume).
        data.append('resumeUrl', savedResumeUrl);
        data.append('resumeName', savedResumeName);
        data.append('resumeChanged', 'false');
      }

      const result = await submitApplication(data);
      if (result.error) throw new Error(result.error);

      setIsSuccess(true);
      setTimeout(() => onClose(), 2000);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100000] flex items-center justify-center overflow-y-auto bg-[#006569]/40 p-3 backdrop-blur-md sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
        className="my-4 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl sm:my-8 sm:rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#006569] p-5 pr-14 text-white sm:p-6 sm:pr-16">
          <button
            type="button"
            aria-label="Close application form"
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:right-4 sm:top-4"
            onClick={onClose}
          >
            ✕
          </button>
          <h2 id="apply-modal-title" className="text-lg font-black leading-snug sm:text-xl">
            {isEdit ? 'Edit submission' : 'Apply Now'} — {job.title}
          </h2>
          <p className="mt-1 text-xs opacity-90 sm:text-sm">
            {isEdit
              ? 'Update your submitted application and save the changes.'
              : 'Review and confirm your details before submitting.'}
          </p>
        </div>

        <div className="max-h-[78vh] overflow-y-auto p-5 sm:p-6">
          {isSuccess ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-[#E5F4F4] text-[#006569]">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-black text-slate-900">
                {isEdit ? 'Application updated!' : 'Application submitted!'}
              </h3>
              <p className="text-sm text-slate-600">
                {isEdit
                  ? 'Your changes have been saved.'
                  : 'Thank you for your interest. You can edit this submission from the job listing anytime.'}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="apply-name" className={LABEL_CLASS}>
                    Full Name *
                  </label>
                  <input
                    id="apply-name"
                    name="name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={FIELD_CLASS}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="apply-email" className={LABEL_CLASS}>
                    Email *
                  </label>
                  <input
                    id="apply-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`${FIELD_CLASS} ${user?.email ? 'cursor-not-allowed opacity-75' : ''}`}
                    readOnly={Boolean(user?.email)}
                    aria-describedby={user?.email ? 'apply-email-hint' : undefined}
                    required
                  />
                  {user?.email && (
                    <p id="apply-email-hint" className="mt-1 text-[10px] font-semibold text-slate-400">
                      Linked to your candidate account.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="apply-phone" className={LABEL_CLASS}>
                    Phone *
                  </label>
                  <input
                    id="apply-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/[^0-9+]/g, '') })}
                    className={FIELD_CLASS}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="apply-qualification" className={LABEL_CLASS}>
                    Qualification
                  </label>
                  <input
                    id="apply-qualification"
                    name="qualification"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    className={FIELD_CLASS}
                    placeholder="e.g. BCA, BSc, MBA"
                  />
                </div>
              </div>

              {/* CHANGE: 2026-10-17 — gender / age / city, autofilled from the saved profile
                  (PersonalDetailsCard) and stored with the application. Optional fields. */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="apply-gender" className={LABEL_CLASS}>
                    Gender
                  </label>
                  <select
                    id="apply-gender"
                    name="gender"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className={`${FIELD_CLASS} cursor-pointer`}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="apply-age" className={LABEL_CLASS}>
                    Age
                  </label>
                  <input
                    id="apply-age"
                    name="age"
                    type="number"
                    min={14}
                    max={100}
                    inputMode="numeric"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className={FIELD_CLASS}
                    placeholder="e.g. 24"
                  />
                </div>
                <div>
                  <label htmlFor="apply-city" className={LABEL_CLASS}>
                    City / Location
                  </label>
                  <input
                    id="apply-city"
                    name="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className={FIELD_CLASS}
                    placeholder="e.g. Navi Mumbai"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="apply-skills" className={LABEL_CLASS}>
                  Skills
                </label>
                <input
                  id="apply-skills"
                  name="skills"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  className={FIELD_CLASS}
                  placeholder="e.g. Excel, Tally, Digital Marketing"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="apply-experience" className={LABEL_CLASS}>
                    Experience (Years) *
                  </label>
                  <input
                    id="apply-experience"
                    name="experience"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    className={FIELD_CLASS}
                    placeholder="e.g. 0, 2"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="apply-experience-details" className={LABEL_CLASS}>
                    Experience Details
                  </label>
                  <input
                    id="apply-experience-details"
                    name="experienceDetails"
                    value={formData.experienceDetails}
                    onChange={(e) => setFormData({ ...formData, experienceDetails: e.target.value })}
                    className={FIELD_CLASS}
                    placeholder="Previous role / company"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="apply-message" className={LABEL_CLASS}>
                  Cover Note
                </label>
                <textarea
                  id="apply-message"
                  name="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={3}
                  className={`${FIELD_CLASS} resize-y`}
                  placeholder="Anything you would like the hiring team to know"
                />
              </div>

              <div>
                <span className={LABEL_CLASS}>Resume (PDF) *</span>
                {savedResumeUrl && !resume ? (
                  <div className="flex flex-col gap-2 rounded-xl border border-[#D9E8E8] bg-[#F7F8F5] p-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                    <span className="min-w-0 break-words">
                      Using saved resume:{' '}
                      <a
                        href={savedResumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#006569] underline"
                      >
                        {savedResumeName}
                      </a>
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-full border border-[#006569]/25 bg-white px-3 text-[10px] font-black uppercase tracking-widest text-[#006569] transition-colors hover:bg-[#E5F4F4]"
                    >
                      Replace PDF
                    </button>
                    <input ref={fileInputRef} type="file" accept=".pdf,application/pdf" onChange={handleFileChange} className="hidden" />
                  </div>
                ) : (
                  <div>
                    <input
                      ref={fileInputRef}
                      id="apply-resume"
                      name="resume"
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleFileChange}
                      className="block w-full cursor-pointer rounded-xl border border-[#D9E8E8] bg-[#F7F8F5] px-3 py-2.5 text-xs text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-[#E5F4F4] file:px-3 file:py-1.5 file:text-[10px] file:font-black file:uppercase file:tracking-widest file:text-[#006569] hover:border-[#006569]/40 focus:outline-none focus:ring-2 focus:ring-[#006569]/20"
                      required={!savedResumeUrl}
                    />
                    <p className="mt-1 text-[10px] font-semibold text-slate-400">PDF only, up to 5 MB.</p>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#006569]"
                  required
                />
                <label htmlFor="agreeTerms" className="text-xs leading-relaxed text-slate-600">
                  I agree to the Terms &amp; Conditions and Privacy Policy.
                </label>
              </div>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#006569] px-4 text-xs font-black uppercase tracking-widest text-white shadow-lg shadow-[#006569]/15 transition-all hover:bg-[#005559] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? isEdit ? 'Updating...' : 'Submitting...'
                    : isEdit ? 'Update application' : 'Submit application'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="flex min-h-11 items-center justify-center rounded-xl border border-[#D9E8E8] bg-white px-4 text-xs font-black uppercase tracking-widest text-slate-600 transition-colors hover:bg-[#F7F8F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/25 disabled:opacity-60 sm:w-32"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
