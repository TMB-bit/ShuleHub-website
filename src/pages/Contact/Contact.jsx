import { useSchoolSite } from '../../context/SchoolSiteContext'
import './Contact.css'
import { useLanguage } from '../../i18n/LanguageContext'

export default function Contact() {
  const { language } = useLanguage()
  const { school, loading, error } = useSchoolSite()
  const tr = (sw: string, en: string) => language === 'en' ? en : sw

  if (loading) return <main className="contact-container contact-loading" aria-label={tr('Inapakia mawasiliano','Loading contact information')}><div className="contact-skeleton-hero"/><div className="contact-skeleton-grid"><div/><div/></div></main>
  if (!school) return <main className="contact-container"><h1>{tr('Mawasiliano ya Shule','School Contact')}</h1><p>{error || tr('Tovuti hii haijaunganishwa na shule.','This website is not linked to a school.')}</p></main>

  const phone = school.contact_phone || school.whatsapp_phone
  const address = [school.physical_address, school.district, school.region].filter(Boolean).join(', ')

  return (
    <main className="contact-container">
      <section className="contact-hero">
        <div className="contact-hero-copy">
          <span className="contact-eyebrow">{tr('MAWASILIANO RASMI', 'OFFICIAL CONTACT')}</span>
          <h1>{tr('Wasiliana na ', 'Contact ')}{school.school_name}</h1>
          <p>{tr('Tumia njia rasmi za mawasiliano zilizotolewa na uongozi wa shule.', 'Use the official contact details provided by the school administration.')}</p>
        </div>
        <div className="contact-hero-art" aria-hidden="true"><span>✉</span><i>✦</i><b>CONNECT</b></div>
      </section>
      <section className="contact-grid">
        <div className="contact-info">
          <div className="contact-card-heading"><span className="contact-heading-icon">⌖</span><div><h2>{tr('Taarifa za Mawasiliano', 'Contact Information')}</h2><p>{school.school_name}</p></div></div>
          <div className="contact-info-list">
            {address && <div className="contact-info-item"><span className="contact-info-icon">⌖</span><div><small>{tr('ANUANI','ADDRESS')}</small><p>{address}</p></div></div>}
            {phone && <a className="contact-info-item" href={'tel:'+phone.replace(/[^+\d]/g,'')}><span className="contact-info-icon">☎</span><div><small>{tr('SIMU','PHONE')}</small><p>{phone}</p></div><span className="contact-item-arrow">↗</span></a>}
            {school.contact_email && <a className="contact-info-item" href={'mailto:'+school.contact_email}><span className="contact-info-icon">✉</span><div><small>{tr('BARUA PEPE','EMAIL')}</small><p>{school.contact_email}</p></div><span className="contact-item-arrow">↗</span></a>}
            {!address && !phone && !school.contact_email && <p className="contact-no-details">{tr('Shule bado haijaweka taarifa za mawasiliano.','The school has not added contact details yet.')}</p>}
          </div>
          {school.whatsapp_phone && <a className="contact-info-item" href={'https://wa.me/'+school.whatsapp_phone.replace(/\D/g,'')} target="_blank" rel="noreferrer"><span className="contact-info-icon">✆</span><div><small>WHATSAPP</small><p>{school.whatsapp_phone}</p></div><span className="contact-item-arrow">↗</span></a>}
        </div>
        <div className="contact-form">
          <div className="contact-card-heading"><span className="contact-heading-icon">✉</span><div><h2>{tr('Tuma barua pepe', 'Send an email')}</h2><p>{tr('Wasiliana na shule moja kwa moja.', 'Contact the school directly.')}</p></div></div>
          {school.contact_email ? <a className="download-btn" href={'mailto:'+school.contact_email+'?subject='+encodeURIComponent('Mawasiliano kupitia tovuti ya '+school.school_name)}>{tr('Andika barua pepe', 'Compose email')} →</a>
            : <p className="contact-no-details">{tr('Anwani ya barua pepe haijawekwa na shule kwa sasa.','The school has not provided an email address yet.')}</p>}
        </div>
      </section>
    </main>
  )
}
