import { useSchoolSite } from '../../context/SchoolSiteContext';
import { schoolLogoUrl } from '../../lib/supabase';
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
  const { school } = useSchoolSite();
  const schoolName = school?.school_name || 'ShuleHub';
  const logoUrl = schoolLogoUrl(school?.logo_path);
  const motto = school?.motto || '';

  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-container">
          <div className="footer-brand">
            <img src={logoUrl} alt={'Nembo ya '+schoolName} className="footer-logo" />
            <div><h2>{schoolName}</h2><p className="footer-motto">{motto}</p></div>
            <p className="footer-description">{t("officialDescription")}</p>
          </div>

          <div className="footer-links">
            <h3>{t("quickLinks")}</h3>
            <ul>{footerLinks.map(link => <li key={link.href}><a href={link.href}><span>›</span>{t(link.key)}</a></li>)}</ul>
          </div>

          <div className="footer-contact">
            <h3>{t("contactUs")}</h3>
            {school?.physical_address && <p><span>⌖</span>{school.physical_address}</p>}
            {school?.contact_phone && <a href={'tel:' + school.contact_phone.replace(/[^+\d]/g, '')}><span>☎</span>{school.contact_phone}</a>}
            {school?.contact_email && <a href={'mailto:' + school.contact_email}><span>✉</span>{school.contact_email}</a>}
            {!school?.physical_address && !school?.contact_phone && !school?.contact_email && <p className="footer-contact-empty">{t("contactPending")}</p>}
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {schoolName}. {t("rights")}</p>
        <span className="footer-credit">Volunteer Web Developer: <strong>Martin Isaya Peramiho</strong></span>
      </div>
    </footer>
  );
}
