import { useSchoolSite } from '../../context/SchoolSiteContext'
import './About.css'
import { useLanguage } from '../../i18n/LanguageContext'

export default function About() {
  const { language } = useLanguage()
  const { school, loading, error } = useSchoolSite()
  const tr = (sw: string, en: string) => language === 'en' ? en : sw

  if (loading) return <div className="about-container"><div className="skeleton skeleton-hero"/><div className="skeleton skeleton-title"/><div className="skeleton skeleton-card"/></div>
  if (!school) return <div className="about-container"><h1>{tr('Kuhusu Shule', 'About the School')}</h1><p>{error || tr('Tovuti hii haijaunganishwa na shule.', 'This website is not linked to a school.')}</p></div>

  return (
    <main className="about-container">
      <header className="about-header">
        <h1>{tr('Kuhusu ', 'About ')}{school.school_name}</h1>
        {school.motto && <p>{school.motto}</p>}
      </header>
      {school.about && <section className="about-section"><p>{school.about}</p></section>}
      {(school.vision || school.mission) && <section className="about-section">
        {school.vision && <div><h2>{tr('Dira ya Shule', 'School Vision')}</h2><p>{school.vision}</p></div>}
        {school.mission && <div><h2>{tr('Dhamira ya Shule', 'School Mission')}</h2><p>{school.mission}</p></div>}
      </section>}
      <section className="about-section headmaster-section">
        <div className="headmaster-message">
          <h2>{tr('Uongozi wa Shule', 'School Leadership')}</h2>
          <p><strong>{school.headteacher_name || tr('Uongozi wa shule', 'School leadership')}</strong></p>
          <p>{school.physical_address || ''}{school.district ? ', '+school.district : ''}{school.region ? ', '+school.region : ''}</p>
        </div>
      </section>
    </main>
  )
}
