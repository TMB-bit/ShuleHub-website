import { useSchoolSite } from '../../context/SchoolSiteContext'
import './Library.css'
import { useLanguage } from '../../i18n/LanguageContext'

export default function Library() {
  const { language } = useLanguage()
  const { school, loading, error } = useSchoolSite()
  const tr = (sw, en) => language === 'en' ? en : sw
  if (loading) return <section className="library-container"><div className="library-loading-grid"><div/><div/><div/></div></section>
  return (
    <section className="library-container">
      <header className="library-hero"><div className="library-hero-copy">
        <span className="library-eyebrow">{tr('KITUO CHA KUJIFUNZIA', 'LEARNING HUB')}</span>
        <h1>{tr('Maktaba ya ', 'Library of ')}{school?.school_name || 'ShuleHub'}</h1>
        <p>{tr('Nyenzo za kujifunzia zitakazowekwa na shule hii zitaonekana hapa.', 'Learning resources published by this school will appear here.')}</p>
        <div className="library-hero-meta"><span>{tr('Nyenzo za shule husika', 'Resources for this school')}</span></div>
      </div><div className="library-hero-art" aria-hidden="true"><span>📖</span><i>✦</i><b>LEARN</b></div></header>
      {error && <p className="library-empty" role="alert">{error}</p>}
      {!school && <p className="library-empty">{tr('Tovuti hii haijaunganishwa na shule.', 'This website is not linked to a school.')}</p>}
      {school && <div className="library-empty"><span>📂</span><h3>{tr('Maktaba inaandaliwa', 'Library is being prepared')}</h3><p>{tr('Kwa sasa shule hii haijaweka nyenzo za maktaba zinazoweza kuchapishwa kwa umma.', 'This school has not yet published public library resources.')}</p></div>}
    </section>
  )
}
