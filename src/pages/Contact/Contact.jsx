import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './Contact.css';
import { useLanguage } from '../../i18n/LanguageContext';

function Contact() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('settings').select('*').limit(1).single();
      if (data) setSettings(data);
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(tr("Ujumbe unatuma...", "Sending your message..."));
    const { error } = await supabase.from('messages').insert([
      { name, contact_info: contactInfo, message }
    ]);

    if (error) {
      setStatus(tr("Kuna tatizo limetokea. Tafadhali jaribu tena baadaye.", "Something went wrong. Please try again later."));
    } else {
      setStatus(tr("Ujumbe wako umetumwa kwa mafanikio. Asante kwa kuwasiliana nasi!", "Your message was sent successfully. Thank you for contacting us!"));
      setName('');
      setContactInfo('');
      setMessage('');
    }
    setIsSubmitting(false);
  };

  if (loading) {
    return <main className="contact-container contact-loading" aria-label={tr("Inapakia mawasiliano", "Loading contact information")}><div className="contact-skeleton-hero" /><div className="contact-skeleton-grid"><div /><div /></div></main>;
  }

  return (
    <main className="contact-container">
      <section className="contact-hero">
        <div className="contact-hero-copy">
          <span className="contact-eyebrow">{tr("TUKO TAYARI KUKUSAIDIA", "WE ARE HERE TO HELP")}</span>
          <h1>{tr("Wasiliana na Shule", "Contact the School")}</h1>
          <p>{tr("Una swali, maoni au unahitaji taarifa zaidi? Tuma ujumbe au tumia mawasiliano yetu hapa chini. Tutafurahi kusikia kutoka kwako.", "Have a question, feedback, or need more information? Send us a message or use the contact details below. We would be glad to hear from you.")}</p>
          <div className="contact-hero-points"><span>{tr("● Majibu kwa wakati", "● Timely responses")}</span><span>{tr("● Mawasiliano rasmi ya shule", "● Official school contacts")}</span></div>
        </div>
        <div className="contact-hero-art" aria-hidden="true"><span>✉</span><i>✦</i><b>CONNECT</b></div>
      </section>

      <div className="contact-section-heading"><span className="contact-eyebrow">{tr("MAWASILIANO RASMI", "OFFICIAL CONTACT")}</span><h2>{tr("Tunapatikana kwa ajili yako", "We are here for you")}</h2><p>{tr("Chagua njia rahisi ya kuwasiliana nasi.", "Choose the most convenient way to reach us.")}</p></div>

      <section className="contact-grid">
        <div className="contact-info">
          <div className="contact-card-heading"><span className="contact-heading-icon">⌖</span><div><h2>{tr("Taarifa za Mawasiliano", "Contact Information")}</h2><p>{tr("Wasiliana nasi kupitia taarifa hizi.", "Reach us using the details below.")}</p></div></div>
          <div className="contact-info-list">
            {settings?.contact_address && <div className="contact-info-item"><span className="contact-info-icon">⌖</span><div><small>{tr("ANUANI", "ADDRESS")}</small><p>{settings.contact_address}</p></div></div>}
            {settings?.contact_phone && <a className="contact-info-item" href={'tel:' + settings.contact_phone.replace(/[^+\d]/g, '')}><span className="contact-info-icon">☎</span><div><small>{tr("SIMU", "PHONE")}</small><p>{settings.contact_phone}</p></div><span className="contact-item-arrow">↗</span></a>}
            {settings?.contact_email && <a className="contact-info-item" href={'mailto:' + settings.contact_email}><span className="contact-info-icon">✉</span><div><small>{tr("BARUA PEPE", "EMAIL")}</small><p>{settings.contact_email}</p></div><span className="contact-item-arrow">↗</span></a>}
            {!settings?.contact_address && !settings?.contact_phone && !settings?.contact_email && <p className="contact-no-details">{tr("Taarifa za mawasiliano zitaonekana hapa pindi zitakapowekwa na uongozi wa shule.", "Contact details will appear here once they have been provided by the school administration.")}</p>}
          </div>
          <div className="contact-info-note"><span>✦</span><p>Mwisho wa Shamba Secondary School<br /><small>Mombo, Korogwe, Tanga</small></p></div>
        </div>

        <div className="contact-form">
          <div className="contact-card-heading"><span className="contact-heading-icon">✎</span><div><h2>{tr("Tutumie Ujumbe", "Send Us a Message")}</h2><p>{tr("Jaza sehemu zilizo hapa chini.", "Complete the fields below.")}</p></div></div>
          <form onSubmit={handleSubmit}>
            <label htmlFor="contact-name">{tr("Jina lako", "Your name")}</label>
            <input id="contact-name" type="text" placeholder={tr("Andika jina lako", "Enter your name")} value={name} onChange={e => setName(e.target.value)} required disabled={isSubmitting} />
            <label htmlFor="contact-details">{tr("Namba ya simu au barua pepe", "Phone number or email address")}</label>
            <input id="contact-details" type="text" placeholder="Mf. 07XX XXX XXX" value={contactInfo} onChange={e => setContactInfo(e.target.value)} required disabled={isSubmitting} />
            <label htmlFor="contact-message">{tr("Ujumbe wako", "Your message")}</label>
            <textarea id="contact-message" placeholder={tr("Andika ujumbe wako hapa...", "Write your message here...")} rows="5" value={message} onChange={e => setMessage(e.target.value)} required disabled={isSubmitting} />
            <button type="submit" disabled={isSubmitting}><span>{isSubmitting ? tr("Inatuma...", "Sending...") : tr("Tuma ujumbe", "Send message")}</span><b aria-hidden="true">→</b></button>
          </form>
          {status && <p className={'status-msg ' + (status.startsWith('Kuna') ? 'status-error' : 'status-success')} role="status">{status}</p>}
          <p className="contact-privacy-note">{tr("Taarifa utakazotuma zitatumika kujibu ujumbe wako pekee.", "The information you submit will only be used to respond to your message.")}</p>
        </div>
      </section>
    </main>
  );
}

export default Contact;
