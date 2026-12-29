import { useState, useEffect } from 'react';
import './Navbar.css';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSchoolSite } from '../../context/SchoolSiteContext';
import { schoolLogoUrl } from '../../lib/supabase';

export default function Navbar({ toggleSidebar, showMenu = true }) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { language, setLanguage, t } = useLanguage();
  const { school } = useSchoolSite();
  const schoolName = school?.school_name || 'ShuleHub';
  const logoUrl = schoolLogoUrl(school?.logo_path);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dateString = currentTime.toLocaleDateString(language === 'sw' ? 'sw-TZ' : 'en-TZ', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeString = currentTime.toLocaleTimeString(language === 'sw' ? 'sw-TZ' : 'en-TZ', { hour: '2-digit', minute: '2-digit' });

  return (
    <nav className={'navbar ' + (!showMenu ? 'navbar-results-view' : '')} aria-label={t("mainNav")}>
      <div className="navbar-left">
        {showMenu && <button className="menu-btn" type="button" onClick={toggleSidebar} aria-label={t("openMenu")}><span /><span /><span /></button>}
        <a className="navbar-brand" href="/" aria-label={schoolName + ' - ' + t('home')}>
          <img src={logoUrl} alt="" className="navbar-logo" />
          <span className="navbar-title">{schoolName}</span>
        </a>
      </div>
      <div className="navbar-right">
        <button className="language-switch" type="button" onClick={() => setLanguage(language === "sw" ? "en" : "sw")} aria-label={language === "sw" ? t("switchToEnglish") : t("switchToSwahili")} title={t("language")}>{language === "sw" ? "EN" : "SW"}</button>
        <span className="navbar-live-dot" aria-hidden="true" />
        <div className="navbar-clock"><span className="navbar-date">{dateString}</span><span className="navbar-clock-divider">·</span><time className="date-time">{timeString}</time></div>
      </div>
    </nav>
  );
}
