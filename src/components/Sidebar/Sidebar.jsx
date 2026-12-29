import { NavLink } from 'react-router-dom';
import './Sidebar.css';
import { useLanguage } from '../../i18n/LanguageContext';

const links = [
  { to: '/', key: 'home', icon: '⌂', end: true },
  { to: '/kuhusu', key: 'about', icon: '◎' },
  { to: '/walimu', key: 'teachers', icon: '♙' },
  { to: '/matokeo', key: 'results', icon: '▤' },
  { to: '/maktaba', key: 'library', icon: '▣' },
  { to: '/mawasiliano', key: 'contact', icon: '✉' },
];

export default function Sidebar({ isOpen, toggleSidebar }) {
  const { t } = useLanguage();
  return (
    <>
      {isOpen && <button className="sidebar-backdrop" aria-label={t("closeMenu")} onClick={toggleSidebar} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Menyu kuu">
        <div className="sidebar-header">
          <button className="close-btn" onClick={toggleSidebar} aria-label="Funga menyu">✕</button>
          <img src="/logo.png" alt="Nembo ya shule" className="sidebar-logo" />
          <span className="sidebar-school-kicker">{t("officialSite")}</span>
          <h2>Mwisho wa Shamba</h2>
          <p>Secondary School</p>
        </div>

        <div className="sidebar-menu-label">{t("mainMenu")}</div>
        <nav>
          <ul className="sidebar-menu">
            {links.map(link => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} onClick={() => { if (isOpen) toggleSidebar(); }}>
                  <span className="sidebar-link-icon" aria-hidden="true">{link.icon}</span>
                  <span>{t(link.key)}</span>
                  <span className="sidebar-link-arrow" aria-hidden="true">›</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <span className="sidebar-footer-mark">✦</span>
          <p>{t("motto")}</p>
          <small>Mwisho wa Shamba Secondary School</small>
        </div>
      </aside>
    </>
  );
}
