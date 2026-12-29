import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './Footer.css';
import { useLanguage } from '../../i18n/LanguageContext';

const footerLinks = [
  { href: '/', key: 'home' },
  { href: '/kuhusu', key: 'about' },
  { href: '/walimu', key: 'teachers' },
  { href: '/maktaba', key: 'library' },
  { href: '/matokeo', key: 'results' },
  { href: '/mawasiliano', key: 'contact' },
];

export default function Footer() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('settings').select('*').limit(1).single();
      if (data) setSettings(data);
    };
    fetchSettings();
  }, []);

  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-container">
          <div className="footer-brand">
            <img src="/logo.png" alt="Nembo ya Mwisho wa Shamba Secondary School" className="footer-logo" />
            <div><h2>{settings?.school_name || 'Mwisho wa Shamba Secondary School'}</h2><p className="footer-motto">{settings?.motto || 'Strive For Excel'}</p></div>
            <p className="footer-description">{t("officialDescription")}</p>
          </div>

          <div className="footer-links">
            <h3>{t("quickLinks")}</h3>
            <ul>{footerLinks.map(link => <li key={link.href}><a href={link.href}><span>›</span>{t(link.key)}</a></li>)}</ul>
          </div>

          <div className="footer-contact">
            <h3>{t("contactUs")}</h3>
            {settings?.contact_address && <p><span>⌖</span>{settings.contact_address}</p>}
            {settings?.contact_phone && <a href={'tel:' + settings.contact_phone.replace(/[^+\d]/g, '')}><span>☎</span>{settings.contact_phone}</a>}
            {settings?.contact_email && <a href={'mailto:' + settings.contact_email}><span>✉</span>{settings.contact_email}</a>}
            {!settings?.contact_address && !settings?.contact_phone && !settings?.contact_email && <p className="footer-contact-empty">{t("contactPending")}</p>}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {settings?.school_name || 'Mwisho wa Shamba Secondary School'}. {t("rights")}</p>
        <span className="footer-credit">Volunteer Web Developer: <strong>Martin Isaya Peramiho</strong></span>
      </div>
    </footer>
  );
}
