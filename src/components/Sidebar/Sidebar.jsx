import { NavLink, useNavigate } from 'react-router-dom';
import './Sidebar.css';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSchoolSite } from '../../context/SchoolSiteContext';
import { useSchoolLogo } from '../../hooks/useSchoolLogo';

const Icons = {
  home: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  about: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
  teachers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  results: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  contact: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
};

const baseLinks = [
  { to: '', key: 'home', icon: Icons.home, end: true },
  { to: '/kuhusu', key: 'about', icon: Icons.about },
  { to: '/walimu', key: 'teachers', icon: Icons.teachers },
  { to: '/matokeo', key: 'results', icon: Icons.results },
  { to: '/mawasiliano', key: 'contact', icon: Icons.contact },
];

const LEVEL_LABELS = {
  primary: 'PRIMARY',
  secondary: 'SECONDARY',
  advanced: 'ADVANCE',
};

const LEVEL_TO_URL = {
  primary: 'primary',
  secondary: 'secondary',
  advanced: 'advance',
};

export default function Sidebar({ isOpen, toggleSidebar }) {
  const { t } = useLanguage();
  const { school, schools } = useSchoolSite();
  const navigate = useNavigate();

  const schoolName = school?.school_name || 'ShuleHub';
  const logoUrl = useSchoolLogo(school?.logo_path);
  const currentLevel = school?.education_level || '';
  const levelLabel = LEVEL_LABELS[currentLevel] || currentLevel.toUpperCase();

  const showSwitcher = schools.length > 1;
  const urlLevel = LEVEL_TO_URL[currentLevel] || '';
  const levelPrefix = urlLevel ? `/${urlLevel}` : '';

  const switchLevel = (level) => {
    if (level === currentLevel) return;
    if (isOpen) toggleSidebar();
    const targetUrl = LEVEL_TO_URL[level] || level;
    navigate(`/${targetUrl}`);
  };

  return (
    <>
      {isOpen && <button className="sidebar-backdrop" aria-label={t("closeMenu")} onClick={toggleSidebar} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Menyu kuu">
        <div className="sidebar-header">
          <button className="close-btn" onClick={toggleSidebar} aria-label="Funga menyu">✕</button>
          <img src={logoUrl} alt={'Nembo ya ' + schoolName} className="sidebar-logo" />
          <span className="sidebar-school-kicker">{t("officialSite")}</span>
          <h2>{schoolName}</h2>
          {levelLabel && (
            <span className="sidebar-level-badge" data-level={currentLevel}>
              {levelLabel}
            </span>
          )}
        </div>

        {showSwitcher && (
          <div className="sidebar-level-switcher" role="tablist" aria-label="Levels">
            {schools.map((item) => {
              const level = item.education_level;
              const label = LEVEL_LABELS[level] || level.toUpperCase();
              const isActive = level === currentLevel;
              return (
                <button
                  key={level}
                  role="tab"
                  aria-selected={isActive}
                  className={`sidebar-level-tab ${isActive ? 'active' : ''}`}
                  onClick={() => switchLevel(level)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        <div className="sidebar-menu-label">{t("mainMenu")}</div>
        <nav>
          <ul className="sidebar-menu">
            {baseLinks.map(link => {
              const to = link.end && link.to === '' ? levelPrefix || '/' : `${levelPrefix}${link.to}`;
              return (
                <li key={link.key}>
                  <NavLink
                    to={to}
                    end={link.end}
                    onClick={() => { if (isOpen) toggleSidebar(); }}
                  >
                    <span className="sidebar-link-icon" aria-hidden="true">{link.icon}</span>
                    <span>{t(link.key)}</span>
                    <span className="sidebar-link-arrow" aria-hidden="true">›</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <span className="sidebar-footer-mark">✦</span>
          <p>{t("motto")}</p>
          <small>{schoolName}</small>
        </div>
      </aside>
    </>
  );
}
