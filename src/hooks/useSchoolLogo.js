import { useEffect, useState } from 'react';
import { schoolLogoUrl } from '../lib/supabase';

const CACHE_KEY = 'shulehub-school-logo';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // siku 7
const DEFAULT_LOGO = '/shulehub-logo.png';

export function useSchoolLogo(logoPath) {
  const [logoUrl, setLogoUrl] = useState(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          Date.now() - parsed.ts < CACHE_TTL_MS &&
          parsed.path === (logoPath || '') &&
          parsed.url
        ) {
          return parsed.url;
        }
      }
    } catch {}
    return logoPath ? schoolLogoUrl(logoPath) : DEFAULT_LOGO;
  });

  useEffect(() => {
    const url = logoPath ? schoolLogoUrl(logoPath) : DEFAULT_LOGO;
    setLogoUrl(url);
    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ path: logoPath || '', url, ts: Date.now() })
      );
    } catch {}
  }, [logoPath]);

  return logoUrl;
}
