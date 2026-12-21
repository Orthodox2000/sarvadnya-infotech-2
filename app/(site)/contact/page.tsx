'use client';

import { useState, useEffect } from "react";
import { Phone, Mail, Clock, MapPin, ArrowRight, ChevronDown, BadgeCheck, CheckCircle2 } from "lucide-react";
import Footer from "../../components/Footer";
// CHANGE: 2026-11-25 — CONTACT CONTENT IS STATIC. The page used to fetch /api/settings on
// mount (edge request + DB read). The live public contact fields are committed here instead.
import { STATIC_SITE_SETTINGS } from "@/lib/static-site-content";

export type SiteSettings = {
  support_phone: string;
  whatsapp_phone: string;
  support_email: string;
  office_address: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  youtube_url: string;
  facebook_handle: string;
  instagram_handle: string;
  linkedin_handle: string;
  youtube_handle: string;
  map_iframe_url: string;
};

const serviceSectors = [
  "TallyPrime",
  "Tally Certified Partner",
  "HRMS / Payroll",
  "Cloud / Hosting",
  "AWS / Windows Server",
  "Custom Module",
  "Annual Maintenance",
  "Other",
];

// CHANGE: 2026-12-21 — contact page UI pass (owner: "better ui and cleaner presentation on all
// width"). Shared field styles keep every input a 44px touch target with a clear focus ring;
// the contact band now stacks/wraps cleanly at 360px instead of forcing two nowrap phone
// numbers onto one line, and submit errors render inline instead of a browser alert().
const FIELD_CLASS =
  "min-h-11 w-full rounded-xl border border-[#D9E8E8] bg-[#F7F8F5] px-3.5 py-2.5 text-sm text-[#033B38] placeholder:text-[#033B38]/35 transition-colors hover:border-[#006569]/40 focus:border-[#006569] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#006569]/20";
const LABEL_CLASS =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#033B38]/55";

export default function ContactPage() {
  const settings: SiteSettings = STATIC_SITE_SETTINGS;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    email: '',
    phone: '',
    serviceSector: '',
    message: '',
    companyWebsite: '' // CHANGE: 2026-12-02 — honeypot, hidden by CSS; bots fill it.
  });

  // CHANGE: 2026-11-25 — removed the mount-time /api/settings fetch (see import note).

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const service = params.get('service') || params.get('reason') || '';
    const message = params.get('message') || params.get('details') || '';

    if (!service && !message) return;

    setFormData(prev => ({
      ...prev,
      serviceSector: prev.serviceSector || service,
      message: prev.message || message
    }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.firstName,
          email: formData.email,
          contact: formData.phone,
          service: formData.serviceSector,
          formType: 'general',
          description: formData.message,
          // CHANGE: 2026-12-02 — honeypot field; server silently rejects when filled.
          companyWebsite: formData.companyWebsite,
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || 'Failed to send request. Please try again.');

      setIsSuccess(true);
      setFormData({ firstName: '', email: '', phone: '', serviceSector: '', message: '', companyWebsite: '' });
    } catch (err) {
      console.error('Submission error:', err);
      setSubmitError(err instanceof Error ? err.message : 'Failed to send request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // CHANGE: 2026-11-25 — fetchSettings() removed. The form POST is unchanged.

  const formatPhoneDisplay = (phone: string) => {
      const cleaned = phone.trim();
      if (cleaned.startsWith('+')) return cleaned;
      if (cleaned.startsWith('91') && cleaned.length === 12) return `+${cleaned}`;
      if (cleaned.length === 10) return `+91${cleaned}`;
      return cleaned;
  };

  const supportPhone = settings?.support_phone || process.env.NEXT_PUBLIC_SUPPORT_PHONE || "9821309060";
  // CHANGE: 2026-11-30 — official WhatsApp number is independent of the support
  // mobile: 9321028664. Never fall back to supportPhone here.
  const whatsappPhone = settings?.whatsapp_phone || '9321028664';
  // CHANGE: 2026-11-30 — wa.me needs the country code; the stored value is 10 digits.
  const whatsappDigits = whatsappPhone.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits.length === 10 ? `91${whatsappDigits}` : whatsappDigits}`;
  const supportEmail = settings?.support_email || process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "info@sarvadnyainfotech.com";

  const getMapSrc = (input: string) => {
    if (!input || typeof input !== 'string') return "";
    const trimmed = input.trim();
    if (trimmed.includes('<iframe')) {
        const match = trimmed.match(/src=["']([^"']+)["']/i);
        return match ? match[1] : "";
    }
    return trimmed;
  };

  // CHANGE: 2026-10-07 — canonical office address (owner: "final and only address
  // everywhere"); fallback + map pin moved from Kuberje/Pune placeholders to the
  // Vindhya Commercial Premises location.
  const mapSrc = getMapSrc(settings?.map_iframe_url || process.env.NEXT_PUBLIC_MAP_IFRAME_URL || "") || "https://maps.google.com/maps?q=73%2C%20Vindhya%20Commercial%20Premises%2C%20Sector%2011%2C%20CBD%20Belapur%2C%20Mumbai%2C%20MH&t=&z=15&ie=UTF8&iwloc=&output=embed";

  const socialMedia = [
    { name: 'WhatsApp', handle: whatsappPhone, url: whatsappUrl, iconColor: 'text-[#25D366]', bgColor: 'bg-[#25D366]/10' },
    { name: 'Facebook', handle: settings?.facebook_handle || 'Sarvadnya Infotech', url: settings?.facebook_url || process.env.NEXT_PUBLIC_FACEBOOK_URL || '#', iconColor: 'text-[#1877F2]', bgColor: 'bg-[#1877F2]/10' },
    { name: 'Instagram', handle: settings?.instagram_handle || '@sarvadnyainfotech', url: settings?.instagram_url || process.env.NEXT_PUBLIC_INSTAGRAM_URL || '#', iconColor: 'text-[#E4405F]', bgColor: 'bg-[#E4405F]/10' },
    { name: 'LinkedIn', handle: settings?.linkedin_handle || 'Sarvadnya Infotech LLP', url: settings?.linkedin_url || process.env.NEXT_PUBLIC_LINKEDIN_URL || '#', iconColor: 'text-[#0077B5]', bgColor: 'bg-[#0077B5]/10' },
    { name: 'YouTube', handle: settings?.youtube_handle || '@sarvadnyainfotechtally', url: settings?.youtube_url || process.env.NEXT_PUBLIC_YOUTUBE_URL || 'https://www.youtube.com/@sarvadnyainfotechtally', iconColor: 'text-[#FF0000]', bgColor: 'bg-[#FF0000]/10' },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FAFAF7] font-inter text-[#033B38]">
      {/* Header */}
      <section className="px-4 pb-8 pt-12 text-center sm:px-6 md:pb-10 md:pt-20">
        <div className="mx-auto max-w-3xl">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#033B38]/10 bg-[#033B38]/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#033B38]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#006569]" />
            Contact Us
          </span>
          <h1 className="font-playfair text-3xl font-semibold leading-tight tracking-tight text-[#033B38] sm:text-4xl md:text-5xl">
            Let&apos;s talk about <span className="italic text-[#006569]">your business</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-[#5A5F5A] md:text-base">
            Questions about Tally pricing, TSS renewal or a custom module? Call, WhatsApp or send the form and our team will help.
          </p>
        </div>
      </section>

      {/* Contact Band */}
      <section className="bg-[#045A57] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 py-6 sm:px-6 md:grid-cols-3 md:gap-6 md:py-8">
          {/* CHANGE: 2026-08-26 — Call Us now shows the office landline (022-49742200 / 49647959) plus the 9821309060
              support mobile below it. WhatsApp number (whatsappPhone) left unchanged. */}
          {/* CHANGE: 2026-12-16 — display landline with India country code (+91) per contact-page copy update. */}
          {/* CHANGE: 2026-12-21 — numbers stack on narrow screens so the band never overflows at 360px. */}
          <a href="tel:+912249742200" className="group flex min-w-0 items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-[#006569]">
              <Phone className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Call Us</span>
              <span className="mt-0.5 block text-sm font-bold leading-snug md:text-base">
                <span className="block whitespace-nowrap">+91 22-49742200</span>
                <span className="block whitespace-nowrap">+91 22-49647959</span>
              </span>
              <span className="mt-1 block text-xs font-semibold text-white/80">
                Mobile: {formatPhoneDisplay(supportPhone.split(',')[0].trim())}
              </span>
            </span>
          </a>
          <a href={`mailto:${supportEmail}`} className="group flex min-w-0 items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-[#006569]">
              <Mail className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              {/* CHANGE: 2026-12-16 — label copy update (Email Support -> Email). */}
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Email</span>
              <span className="mt-0.5 block break-words text-sm font-bold leading-snug md:text-base">{supportEmail}</span>
            </span>
          </a>
          <div className="flex min-w-0 items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10">
              <Clock className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              {/* CHANGE: 2026-12-16 — label copy update (Support Hours -> Working Hours). */}
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Working Hours</span>
              <span className="mt-0.5 block text-sm font-bold leading-snug md:text-base">Mon–Sat: 10AM – 7PM</span>
              <span className="mt-1 block text-xs font-semibold text-white/80">Replies within 15 minutes during working hours</span>
            </span>
          </div>
        </div>
      </section>

      {/* Social Media Grid — Connect with Us (moved above the contact form) */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#006569] md:text-xl">Connect with Us</h2>
            <p className="mt-1 text-xs font-medium text-[#5A5F5A]">Follow updates, tips and product news on your preferred channel.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {socialMedia.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target={social.url.startsWith('http') ? '_blank' : undefined}
              rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
              className={`group flex min-w-0 items-center gap-3 rounded-2xl border border-transparent p-4 shadow-sm transition-all duration-300 hover:border-slate-200 hover:shadow-md ${social.bgColor}`}
            >
              <div className={`shrink-0 ${social.iconColor} transition-transform duration-300 group-hover:scale-110`}>
                {social.name === 'WhatsApp' && <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .004 5.411.002 12.048c0 2.12.54 4.19 1.563 6.024L0 24l6.135-1.608a11.81 11.81 0 005.908 1.567h.005c6.635 0 12.045-5.411 12.047-12.047 0-3.217-1.252-6.242-3.525-8.514z"/></svg>}
                {social.name === 'Facebook' && <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>}
                {social.name === 'Instagram' && <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zM17.5 6.5h.01"/></svg>}
                {social.name === 'LinkedIn' && <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>}
                {social.name === 'YouTube' && <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-sm font-bold leading-none text-[#006569]">{social.name}</p>
                <p className="truncate text-xs font-medium opacity-65">{social.handle}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* CHANGE: 2026-10-07 — Tally Solutions partner verification (owner request: "mention it in
          contact"). Public proof of the Certified Partnership, linking to the live profile on
          tallysolutions.com — an external, noopener link (no follow flag on purpose: it is Tally's
          own verification page, and the site's link equity is a positive signal). */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <a
          href="https://tallysolutions.com/partners/sarvadnya-infotech-llp/"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-[#006569]/20 bg-[#E5F4F4]/60 px-4 py-4 transition-all hover:border-[#006569]/40 hover:bg-[#E5F4F4] sm:px-5"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#006569] text-white transition-transform group-hover:scale-110">
              <BadgeCheck className="w-5 h-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-[#033B38]">Verified Tally Solutions Partner</span>
              <span className="block truncate text-xs font-medium text-[#5A5F5A]">
                View our official partner profile on tallysolutions.com
              </span>
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#006569]">
            Verify <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </a>
      </section>

      {/* Form + Location */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-16">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
          {/* Form Column */}
          <div className="rounded-2xl border border-[#033B38]/10 bg-white p-5 shadow-[0_20px_60px_rgba(3,59,56,0.06)] sm:p-8 md:rounded-[2rem] md:p-10">
            <h2 className="font-playfair text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
              Send us a <span className="italic text-[#006569]">request</span>
            </h2>
            <p className="mt-2 text-sm font-medium text-[#5A5F5A]">
              Fill out the form and our team will get back to you within 15 minutes during working hours.
            </p>

            {isSuccess ? (
              <div className="mt-8 rounded-2xl border border-[#B8DEDE] bg-[#E5F4F4]/60 px-5 py-10 text-center" role="status">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#006569] text-white">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="mb-1 text-xl font-bold text-[#033B38]">Request received!</h3>
                <p className="text-sm font-medium text-[#5A5F5A]">
                  Our team will call you back within 15 minutes during working hours.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSuccess(false)}
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-[#006569]/25 bg-white px-5 text-xs font-bold uppercase tracking-[0.16em] text-[#006569] transition-colors hover:bg-[#E5F4F4]"
                >
                  Send another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className={LABEL_CLASS}>Full Name *</label>
                    <input
                      id="contact-name"
                      name="name"
                      autoComplete="name"
                      required
                      type="text"
                      value={formData.firstName}
                      onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                      placeholder="e.g. John Doe"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={LABEL_CLASS}>Email Address *</label>
                    <input
                      id="contact-email"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      required
                      type="email"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="john@example.com"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className={LABEL_CLASS}>Phone Number *</label>
                    <input
                      id="contact-phone"
                      name="phone"
                      autoComplete="tel"
                      inputMode="tel"
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/[^0-9+]/g, '') })}
                      placeholder="+91 00000 00000"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-service" className={LABEL_CLASS}>Service Sector</label>
                    <div className="relative">
                      <select
                        id="contact-service"
                        name="service"
                        value={formData.serviceSector}
                        onChange={e => setFormData({ ...formData, serviceSector: e.target.value })}
                        className={`${FIELD_CLASS} cursor-pointer appearance-none pr-10`}
                      >
                        <option value="">Select a service</option>
                        {serviceSectors.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#033B38]/40" />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className={LABEL_CLASS}>Message *</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    placeholder="How can we help you today?"
                    rows={4}
                    className={`${FIELD_CLASS} resize-y`}
                  />
                </div>

                {/* CHANGE: 2026-12-02 — honeypot: hidden from humans, bots fill it; server silently rejects. */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="companyWebsite">Website</label>
                  <input
                    type="text"
                    id="companyWebsite"
                    name="companyWebsite"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.companyWebsite}
                    onChange={e => setFormData({ ...formData, companyWebsite: e.target.value })}
                  />
                </div>

                {submitError && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group relative flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#033B38] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-white shadow-[0_16px_32px_rgba(3,59,56,0.22)] transition-all hover:bg-[#006569] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006569]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-label="Sending" />
                  ) : (
                    <>
                      Send Request Now
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Location Column */}
          <div className="relative overflow-hidden rounded-2xl bg-[#033B38] p-5 text-white sm:p-8 md:rounded-[2rem]">
            <div className="absolute right-0 top-0 -mr-16 -mt-16 h-40 w-40 rounded-full bg-[#006569]/20 blur-[100px]" />
            <div className="relative z-10">
              <div className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
                <MapPin className="w-4 h-4" />
                Our Location
              </div>
              <h2 className="mb-2 font-playfair text-2xl font-semibold">Visit our office</h2>
              <p className="break-words text-sm font-medium leading-relaxed text-white/75">
                {settings?.office_address || "73, Vindhya Commercial Premises, Sector - 11, Plot No - 1, CBD Belapur, Mumbai, Maharashtra"}
              </p>
              <div className="mt-5 grid gap-2 text-sm">
                <a href="tel:+912249742200" className="inline-flex min-h-9 items-center gap-2 font-semibold text-white/90 transition-colors hover:text-white">
                  <Phone className="h-4 w-4 shrink-0 text-white/60" />
                  <span>+91 22-49742200 / +91 22-49647959</span>
                </a>
                <a href={`mailto:${supportEmail}`} className="inline-flex min-h-9 items-center gap-2 break-all font-semibold text-white/90 transition-colors hover:text-white">
                  <Mail className="h-4 w-4 shrink-0 text-white/60" />
                  <span>{supportEmail}</span>
                </a>
              </div>
              <div className="relative mt-5 h-52 overflow-hidden rounded-2xl border border-white/10 bg-slate-100 sm:h-64">
                <iframe
                  src={mapSrc}
                  title="Sarvadnya Infotech office location on Google Maps"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
