import { useState, useEffect } from 'react';
import './Navbar.css';
import { useLanguage } from '../../i18n/LanguageContext';

export default function Navbar({ toggleSidebar, showMenu = true }) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { language, setLanguage, t } = useLanguage();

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
        <a className="navbar-brand" href="/" aria-label="Mwisho wa Shamba Secondary School - Nyumbani">
          <img src="/logo.png" alt="" className="navbar-logo" />
          <span className="navbar-title">Mwisho wa Shamba sec school</span>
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
