import { useSchoolSite } from '../../context/SchoolSiteContext'
import { Link } from 'react-router-dom'
import { useLevelLink } from '../../hooks/useLevelLink'
import './About.css'
import { useLanguage } from '../../i18n/LanguageContext'

export default function About() {
  const { language } = useLanguage()
  const { school, loading, error } = useSchoolSite()
  const levelLink = useLevelLink()
  const tr = (sw, en) => language === 'en' ? en : sw

  if (loading) {
    return (
      <div className="about-container">
        <div className="skeleton skeleton-hero" />
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-card" />
      </div>
    )
  }

  if (!school) {
    return (
      <div className="about-container">
        <h1>{tr('Kuhusu Shule', 'About the School')}</h1>
        <p>{error || tr('Tovuti hii haijaunganishwa na shule.', 'This website is not linked to a school.')}</p>
      </div>
    )
  }

  const level = school.education_level || ''
  const levelLabel = level ? level.toUpperCase() : ''
  const locationLine = [school.physical_address, school.district, school.region].filter(Boolean).join(', ')

  return (
    <main className="about-container about-refresh" data-level={level}>
      <header className="about-header">
        <span className="about-kicker">{tr('KUHUSU SHULE', 'ABOUT THE SCHOOL')}</span>
        <h1>{tr('Kuhusu ', 'About ')}{school.school_name}</h1>
        {school.motto && <p className="about-motto">{school.motto}</p>}
        {levelLabel && (
          <span className="about-level-badge" data-level={level}>{levelLabel}</span>
        )}
      </header>

      {school.about && (
        <section className="about-section">
          <span className="about-section-eyebrow">{tr('HISTORIA', 'HISTORY')}</span>
          <h2>{tr('Historia ya Shule', 'School History')}</h2>
          <p>{school.about}</p>
        </section>
      )}

      {(school.vision || school.mission) && (
        <section className="about-section about-vision-mission">
          {school.vision && (
            <div className="about-card">
              <span className="about-section-eyebrow">{tr('DIRA', 'VISION')}</span>
              <h2>{tr('Dira ya Shule', 'School Vision')}</h2>
              <p>{school.vision}</p>
            </div>
          )}
          {school.mission && (
            <div className="about-card">
              <span className="about-section-eyebrow">{tr('DHAMIRA', 'MISSION')}</span>
              <h2>{tr('Dhamira ya Shule', 'School Mission')}</h2>
              <p>{school.mission}</p>
            </div>
          )}
        </section>
      )}

      {(school.headteacher_name || locationLine) && (
        <section className="about-section headmaster-section">
          <span className="about-section-eyebrow">{tr('UONGOZI', 'LEADERSHIP')}</span>
          <div className="headmaster-message">
            <h2>{tr('Uongozi wa Shule', 'School Leadership')}</h2>
            {school.headteacher_name && (
              <p><strong>{school.headteacher_name}</strong></p>
            )}
            {locationLine && <p>{locationLine}</p>}
          </div>
        </section>
      )}

      {(school.founded_year || school.registration_number || school.postal_address) && (
        <section className="about-section about-facts">
          <span className="about-section-eyebrow">{tr('TAARIFA MUHIMU', 'KEY FACTS')}</span>
          <div className="about-facts-grid">
            {school.founded_year && (
              <div className="about-fact">
                <small>{tr('MWAKA WA KUANZISHWA', 'FOUNDED')}</small>
                <strong>{school.founded_year}</strong>
              </div>
            )}
            {school.registration_number && (
              <div className="about-fact">
                <small>{tr('NAMBA YA USAJILI', 'REGISTRATION NO')}</small>
                <strong>{school.registration_number}</strong>
              </div>
            )}
            {school.postal_address && (
              <div className="about-fact">
                <small>{tr('ANUANI YA POSTA', 'POSTAL ADDRESS')}</small>
                <strong>{school.postal_address}</strong>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="about-cta">
        <Link to={levelLink('/mawasiliano')} className="about-cta-link">
          {tr('Wasiliana nasi', 'Contact us')} <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  )
}
