import { useState } from 'react'
import { useSchoolSite } from '../../context/SchoolSiteContext'
import { supabase } from '../../lib/supabase'
import { useLanguage } from '../../i18n/LanguageContext'
import './Contact.css'

export default function Contact() {
  const { language } = useLanguage()
  const { school, loading, error, hostname } = useSchoolSite()
  const tr = (sw, en) => language === 'en' ? en : sw

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [sendError, setSendError] = useState('')

  if (loading) return <main className="contact-container contact-loading" aria-label={tr('Inapakia mawasiliano','Loading contact information')}><div className="contact-skeleton-hero"/><div className="contact-skeleton-grid"><div/><div/></div></main>
  if (!school) return <main className="contact-container"><h1>{tr('Mawasiliano ya Shule','School Contact')}</h1><p>{error || tr('Tovuti hii haijaunganishwa na shule.','This website is not linked to a school.')}</p></main>

  const phoneDisplay = school.contact_phone || school.whatsapp_phone
  const address = [school.physical_address, school.district, school.region].filter(Boolean).join(', ')

  async function handleSubmit(e) {
    e.preventDefault()
    setSending(true)
    setSendError('')
    setSent(false)
    try {
      if (!hostname) throw new Error(tr('Hostname haijulikani.','Hostname not resolved.'))

      // 1. Hifadhi ujumbe kwenye Supabase (staff_conversations / staff_messages / notification)
      const { data, error: rpcErr } = await supabase.rpc('submit_public_contact_message', {
        p_hostname: hostname,
        p_sender_name: name.trim(),
        p_sender_email: email.trim(),
        p_sender_phone: phone.trim(),
        p_subject: subject.trim() || 'Ujumbe kutoka tovuti',
        p_message: message.trim(),
      })
      if (rpcErr) throw rpcErr
      const row = Array.isArray(data) ? data[0] : data
      if (!row?.success) throw new Error(row?.error || tr('Imeshindikana kutuma ujumbe.','Failed to send message.'))

      // 2. Tuma barua pepe kwa shule na ShuleHub kupitia Edge Function
      if (school.contact_email) {
        try {
          await supabase.functions.invoke('send-contact-email', {
            body: {
              school_name: school.school_name,
              school_email: school.contact_email,
              sender_name: name.trim(),
              sender_email: email.trim(),
              sender_phone: phone.trim(),
              subject: subject.trim() || 'Ujumbe kutoka tovuti',
              message: message.trim(),
            },
          })
        } catch (mailErr) {
          console.warn('Email send failed:', mailErr)
        }
      }

      setSent(true)
      setName(''); setEmail(''); setPhone(''); setSubject(''); setMessage('')
    } catch (err) {
      setSendError(err.message || tr('Imeshindikana kutuma ujumbe.','Failed to send message.'))
    } finally {
      setSending(false)
    }
  }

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
          <div className="contact-card-heading">
            <span className="contact-heading-icon">⌖</span>
            <div><h2>{tr('Taarifa za Mawasiliano', 'Contact Information')}</h2><p>{school.school_name}</p></div>
          </div>
          <div className="contact-info-list">
            {address && <div className="contact-info-item"><span className="contact-info-icon">⌖</span><div><small>{tr('ANUANI','ADDRESS')}</small><p>{address}</p></div></div>}
            {phoneDisplay && <a className="contact-info-item" href={'tel:'+phoneDisplay.replace(/[^+\d]/g,'')}><span className="contact-info-icon">☎</span><div><small>{tr('SIMU','PHONE')}</small><p>{phoneDisplay}</p></div><span className="contact-item-arrow">↗</span></a>}
            {school.contact_email && <a className="contact-info-item" href={'mailto:'+school.contact_email}><span className="contact-info-icon">✉</span><div><small>{tr('BARUA PEPE','EMAIL')}</small><p>{school.contact_email}</p></div><span className="contact-item-arrow">↗</span></a>}
            {!address && !phoneDisplay && !school.contact_email && <p className="contact-no-details">{tr('Shule bado haijaweka taarifa za mawasiliano.','The school has not added contact details yet.')}</p>}
          </div>
          {school.whatsapp_phone && <a className="contact-info-item" href={'https://wa.me/'+school.whatsapp_phone.replace(/\D/g,'')} target="_blank" rel="noreferrer"><span className="contact-info-icon">✆</span><div><small>WHATSAPP</small><p>{school.whatsapp_phone}</p></div><span className="contact-item-arrow">↗</span></a>}
        </div>

        <div className="contact-form">
          <div className="contact-card-heading">
            <span className="contact-heading-icon">✉</span>
            <div><h2>{tr('Tuma ujumbe', 'Send a message')}</h2><p>{tr('Ujumbe utatumwa kwa Katibu wa shule na kuhifadhiwa.', 'Message will be sent to the school Secretary and stored.')}</p></div>
          </div>

          {sent ? (
            <div className="download-btn" style={{ textAlign: 'center', background: '#e8f5e9', color: '#1b5e20', border: '1px solid #a5d6a7' }}>
              {tr('Ujumbe wako umetumwa kwa shule. Asante!', 'Your message has been sent to the school. Thank you!')}
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input value={name} onChange={e => setName(e.target.value)} placeholder={tr('Jina lako','Your name')} required style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={tr('Barua pepe','Email')} required style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder={tr('Namba ya simu (hiari)','Phone (optional)')} style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />
              <input value={subject} onChange={e => setSubject(e.target.value)} placeholder={tr('Kichwa cha ujumbe','Subject')} style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8 }} />
              <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder={tr('Andika ujumbe wako...','Write your message...')} rows={5} required style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 8, resize: 'vertical' }} />
              {sendError && <p className="error-msg" role="alert">{sendError}</p>}
              <button type="submit" disabled={sending} style={{ padding: '12px 18px', border: 0, borderRadius: 10, background: '#075bb5', color: 'white', fontWeight: 700, opacity: sending ? 0.6 : 1 }}>
                {sending ? tr('Inatuma…','Sending…') : tr('Tuma ujumbe','Send message')}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  )
}
