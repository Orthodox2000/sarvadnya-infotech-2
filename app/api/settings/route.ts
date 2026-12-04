import { NextResponse } from 'next/server';
import { getSettings } from '@/lib/mongodb-utils';
import { PUBLIC_API_CACHE } from '@/lib/api-cache';

// CHANGE: 2026-11-20 — public contact/social config, no user-specific data; Edge-cached.
export async function GET() {
  try {
    const settingsMap = await getSettings();
    const settings = {
      support_phone: settingsMap['NEXT_PUBLIC_SUPPORT_PHONE'] || process.env.NEXT_PUBLIC_SUPPORT_PHONE || '9821309060',
      // CHANGE: 2026-11-30 — official WhatsApp number is 9321028664, not the support
      // mobile. Keep the support fallbacks below only for legacy installs; the last
      // resort is now the WhatsApp number itself.
      whatsapp_phone: settingsMap['NEXT_PUBLIC_WHATSAPP_PHONE'] || process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '9321028664',
      support_email: settingsMap['NEXT_PUBLIC_SUPPORT_EMAIL'] || process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'info@sarvadnyainfotech.com',
      office_address: settingsMap['NEXT_PUBLIC_OFFICE_ADDRESS'] || process.env.NEXT_PUBLIC_OFFICE_ADDRESS || '',
      facebook_url: settingsMap['NEXT_PUBLIC_FACEBOOK_URL'] || process.env.NEXT_PUBLIC_FACEBOOK_URL || '',
      instagram_url: settingsMap['NEXT_PUBLIC_INSTAGRAM_URL'] || process.env.NEXT_PUBLIC_INSTAGRAM_URL || '',
      linkedin_url: settingsMap['NEXT_PUBLIC_LINKEDIN_URL'] || process.env.NEXT_PUBLIC_LINKEDIN_URL || '',
      youtube_url: settingsMap['NEXT_PUBLIC_YOUTUBE_URL'] || process.env.NEXT_PUBLIC_YOUTUBE_URL || 'https://www.youtube.com/@sarvadnyainfotechtally',
      facebook_handle: settingsMap['NEXT_PUBLIC_FACEBOOK_HANDLE'] || 'Sarvadnya Infotech',
      instagram_handle: settingsMap['NEXT_PUBLIC_INSTAGRAM_HANDLE'] || '@sarvadnyainfotech',
      linkedin_handle: settingsMap['NEXT_PUBLIC_LINKEDIN_HANDLE'] || 'Sarvadnya Infotech LLP',
      youtube_handle: settingsMap['NEXT_PUBLIC_YOUTUBE_HANDLE'] || '@sarvadnyainfotechtally',
      map_iframe_url: settingsMap['NEXT_PUBLIC_MAP_IFRAME_URL'] || process.env.NEXT_PUBLIC_MAP_IFRAME_URL || '',
    };
    return NextResponse.json(settings, { headers: { 'Cache-Control': PUBLIC_API_CACHE } });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}
