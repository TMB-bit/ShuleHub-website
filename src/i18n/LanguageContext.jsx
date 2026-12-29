import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const LanguageContext = createContext(null);
const LANGUAGE_KEY = 'shulehub-public-site-language';
const LEGACY_LANGUAGE_KEY = 'mwisho-school-language';

const messages = {
  sw: {
    mainNav: 'Upau mkuu wa tovuti', openMenu: 'Fungua menyu', closeMenu: 'Funga menyu',
    home: 'Nyumbani', about: 'Kuhusu shule', teachers: 'Walimu', results: 'Matokeo',
    library: 'Maktaba', contact: 'Mawasiliano', officialSite: 'TOVUTI RASMI',
    mainMenu: 'MENYU KUU', motto: 'Maarifa ni msingi wa maendeleo.',
    quickLinks: 'VIUNGO VYA HARAKA', contactUs: 'WASILIANA NASI',
    contactPending: 'Taarifa za mawasiliano zitapatikana hapa.',
    officialDescription: 'Tovuti rasmi ya shule. Pata taarifa, rasilimali za masomo na huduma za shule sehemu moja.',
    rights: 'Haki zote zimehifadhiwa.', language: 'Lugha', switchToEnglish: 'Switch to English',
    switchToSwahili: 'Badili kwenda Kiswahili',
  },
  en: {
    mainNav: 'Main website navigation', openMenu: 'Open menu', closeMenu: 'Close menu',
    home: 'Home', about: 'About the school', teachers: 'Teachers', results: 'Results',
    library: 'Library', contact: 'Contact', officialSite: 'OFFICIAL WEBSITE',
    mainMenu: 'MAIN MENU', motto: 'Knowledge is the foundation of progress.',
    quickLinks: 'QUICK LINKS', contactUs: 'CONTACT US',
    contactPending: 'Contact information will appear here.',
    officialDescription: 'The official school website. Find school news, learning resources and services in one place.',
    rights: 'All rights reserved.', language: 'Language', switchToEnglish: 'Switch to English',
    switchToSwahili: 'Switch to Kiswahili',
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_KEY)
        || window.localStorage.getItem(LEGACY_LANGUAGE_KEY);
      if (saved) window.localStorage.setItem(LANGUAGE_KEY, saved);
      return saved === 'en' ? 'en' : 'sw';
    } catch {
      return 'sw';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANGUAGE_KEY, language);
      window.localStorage.removeItem(LEGACY_LANGUAGE_KEY);
    } catch {
      // The site remains usable when browser storage is unavailable.
    }
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (key) => messages[language][key] || messages.sw[key] || key,
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
