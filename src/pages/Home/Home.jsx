import { useState, useEffect } from 'react';
import { useSchoolSite } from '../../context/SchoolSiteContext';
import { supabase } from '../../lib/supabase';
import './Home.css';
import { useLanguage } from '../../i18n/LanguageContext';

const getVideoEmbedUrl = (url = '') => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) return 'https://www.youtube.com/embed/' + parsed.pathname.slice(1);
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v') || parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];
      return id ? 'https://www.youtube.com/embed/' + id : null;
    }
    if (parsed.hostname.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      return id ? 'https://player.vimeo.com/video/' + id : null;
    }
  } catch { return null; }
  return null;
};
const isVideoUrl = (url = '') => /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(url) || !!getVideoEmbedUrl(url);
const isImageUrl = (url = '') => {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.toLowerCase();
    const host = parsed.hostname.toLowerCase();
    return /\.(png|jpe?g|gif|webp|avif|svg|bmp|tiff?)$/i.test(path)
      || /(^|\.)(images?|img|cdn|media|assets|ucarecdn|cloudinary|imgix|imagekit)(\.|$)/i.test(host)
      || /\/(images?|image|uploads?)(\/|$)/i.test(path)
      || ['format','fm','fit','w','width','h','height'].some(key => parsed.searchParams.has(key));
  } catch { return false; }
};
const MediaPreview = ({ url, title = 'Media', tr = (sw, en) => sw }) => {
  if (!url) return null;
  const embedUrl = getVideoEmbedUrl(url);
  if (embedUrl) return <div className="media-frame" style={{ width: "100%", aspectRatio: "16 / 9", marginTop: "12px" }}><iframe style={{ width: "100%", height: "100%", border: 0, borderRadius: "12px" }} src={embedUrl} title={title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /></div>;
  if (isVideoUrl(url)) return <div className="media-frame" style={{ width: "100%", aspectRatio: "16 / 9", marginTop: "12px" }}><video style={{ width: "100%", maxHeight: "420px", borderRadius: "12px", background: "#000" }} src={url} controls playsInline preload="metadata">{tr("Browser yako haiwezi kucheza video hii.", "Your browser cannot play this video.")}</video></div>;
  if (isImageUrl(url)) return <a href={url} target="_blank" rel="noreferrer"><img className="media-image" style={{ display: "block", width: "100%", height: "auto", maxHeight: "none", objectFit: "contain", objectPosition: "center", borderRadius: "12px", background: "#f1f5f9" }} src={url} alt={title} loading="lazy" /></a>;
  return <a href={url} target="_blank" rel="noreferrer">{tr("Fungua kiambatisho", "Open attachment")}</a>;
};


function Home() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const { school, loading: schoolLoading } = useSchoolSite();
  const settings = school ? {
    school_name: school.school_name,
    motto: school.motto,
    about_short: school.about,
    contact_phone: school.contact_phone,
    contact_email: school.contact_email,
    contact_address: school.physical_address,
    logo_path: school.logo_path,
  } : null;
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (schoolLoading) return () => { active = false; };
    if (!school?.school_id) {
      setAnnouncements([]);
      setEvents([]);
      setLoading(false);
      return () => { active = false; };
    }
    const loadPublicSchoolContent = async () => {
      setLoading(true);
      const [announcementsResult, eventsResult] = await Promise.all([
        supabase.from('announcements').select('id,title,title_en,content,content_en,attachment_url,created_at')
          .eq('school_id', school.school_id).eq('is_published', true)
          .order('created_at', { ascending: false }).limit(3),
        supabase.from('events').select('id,title,title_en,description,description_en,event_date,image_url')
          .eq('school_id', school.school_id).eq('is_published', true)
          .gte('event_date', new Date().toISOString().slice(0,10))
          .order('event_date', { ascending: true }).limit(3),
      ]);
      if (!active) return;
      setAnnouncements(announcementsResult.error ? [] : announcementsResult.data || []);
      setEvents(eventsResult.error ? [] : eventsResult.data || []);
      setLoading(false);
    };
    void loadPublicSchoolContent();
    return () => { active = false; };
  }, [school?.school_id, schoolLoading]);

  if (loading) {
    return (
      <div className="home-container">
        <div className="skeleton skeleton-hero"></div>
        <div className="quick-links">
          <div className="skeleton skeleton-quick"></div>
          <div className="skeleton skeleton-quick"></div>
          <div className="skeleton skeleton-quick"></div>
          <div className="skeleton skeleton-quick"></div>
        </div>
        <div className="section">
          <div className="skeleton skeleton-title"></div>
          <div className="grid">
            <div className="skeleton skeleton-card"></div>
            <div className="skeleton skeleton-card"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="home-container home-refresh">
      <section className="home-hero">
        <div className="hero-orb hero-orb-one" aria-hidden="true" />
        <div className="hero-orb hero-orb-two" aria-hidden="true" />
        <div className="hero-copy">
          <span className="hero-kicker"><span className="kicker-dot" /> KARIBU SHULENI</span>
          <h1>{settings?.school_name || 'ShuleHub'}</h1>
          <p className="hero-motto">{language === 'en' ? (settings?.motto_en || settings?.motto || 'Strive For Excellence') : (settings?.motto || 'Strive For Excellence')}</p>
          <p className="hero-description">{language === 'en' ? (settings?.about_short_en || settings?.about_short || 'We build knowledge, discipline and skills for a better future.') : (settings?.about_short || 'Tunajenga maarifa, nidhamu na ujuzi kwa ajili ya maisha bora ya baadaye.')}</p>
          <div className="hero-actions">
            <a className="hero-button hero-button-primary" href="/kuhusu">{tr("Fahamu shule", "Discover the school")} <span aria-hidden="true">↗</span></a>
            <a className="hero-button hero-button-ghost" href="/mawasiliano">{tr("Wasiliana nasi", "Contact us")}</a>
          </div>
        </div>
        <div className="hero-emblem" aria-hidden="true">
          <div className="emblem-ring"><span>{settings?.school_name || 'ShuleHub'}</span><strong>✦</strong><small>{school?.education_level || tr('SHULE', 'SCHOOL')}</small></div>
          <span className="emblem-caption">{tr("ELIMU • NIDHAMU • UBORA", "EDUCATION • DISCIPLINE • EXCELLENCE")}</span>
        </div>
        <div className="hero-bottom-line"><span>{school?.education_level || tr("SHULE", "SCHOOL")}</span><span>{[school?.physical_address,school?.district,school?.region].filter(Boolean).join(' · ')}</span></div>
      </section>

      <section className="home-shortcuts" aria-label={tr("Huduma za haraka", "Quick links")}>
        <a href="/matokeo" className="shortcut-card"><span className="shortcut-icon">▤</span><span><small>{tr("ANGALIA", "EXPLORE")}</small><strong>Matokeo</strong></span><b>↗</b></a>
        <a href="/maktaba" className="shortcut-card"><span className="shortcut-icon">▣</span><span><small>{tr("JIFUNZE", "LEARN")}</small><strong>Maktaba</strong></span><b>↗</b></a>
        <a href="/walimu" className="shortcut-card"><span className="shortcut-icon">♙</span><span><small>{tr("TUTAMBUE", "MEET US")}</small><strong>Walimu</strong></span><b>↗</b></a>
        <a href="/mawasiliano" className="shortcut-card"><span className="shortcut-icon">⌖</span><span><small>{tr("TUPO HAPA", "FIND US")}</small><strong>Mawasiliano</strong></span><b>↗</b></a>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <div><span className="section-eyebrow">{tr("TAARIFA ZA SHULE", "SCHOOL NEWS")}</span><h2>{tr("Habari na matangazo", "News and announcements")}</h2><p>{tr("Fuatilia taarifa muhimu kutoka shuleni.", "Stay informed about important school updates.")}</p></div>
          <span className="section-mark">01 / TAARIFA</span>
        </div>
        {announcements.length === 0 ? (
          <p className="home-empty">{tr("Hakuna matangazo mapya kwa sasa.", "There are no new announcements at the moment.")}</p>
        ) : (
          <div className="home-card-grid">
            {announcements.map((ann) => (
              <article key={ann.id} className="home-info-card">
                <div className="info-card-top"><span className="info-tag">{tr("TANGAZO", "ANNOUNCEMENT")}</span><span className="info-arrow">↗</span></div>
                <h3>{language === 'en' ? (ann.title_en || ann.title) : ann.title}</h3>
                <p>{language === 'en' ? (ann.content_en || ann.content) : ann.content}</p>
                {ann.attachment_url && <MediaPreview url={ann.attachment_url} title={ann.title} />}
                <small className="home-date">{new Date(ann.created_at).toLocaleDateString(language === 'en' ? 'en-TZ' : 'sw-TZ')}</small>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="home-section events-section">
        <div className="section-heading">
          <div><span className="section-eyebrow">{tr("MAISHA YA SHULE", "SCHOOL LIFE")}</span><h2>{tr("Matukio yanayoendelea", "Upcoming events")}</h2><p>{tr("Matukio na shughuli mbalimbali za shule.", "Discover school events and activities.")}</p></div>
          <span className="section-mark">02 / MATUKIO</span>
        </div>
        {events.length === 0 ? (
          <p className="home-empty">{tr("Hakuna matukio mapya kwa sasa.", "There are no upcoming events at the moment.")}</p>
        ) : (
          <div className="home-card-grid">
            {events.map((evt) => (
              <article key={evt.id} className="home-info-card event-card">
                <div className="info-card-top"><span className="info-tag event-tag">{tr("TUKIO LA SHULE", "SCHOOL EVENT")}</span><span className="info-arrow">↗</span></div>
                <h3>{language === 'en' ? (evt.title_en || evt.title) : evt.title}</h3>
                <p>{language === 'en' ? (evt.description_en || evt.description) : evt.description}</p>
                {evt.image_url && <MediaPreview url={evt.image_url} title={evt.title} tr={tr} />}
                <small className="home-date">{tr("Tarehe: ", "Date: ")}{evt.event_date}</small>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="home-closing">
        <div><span className="section-eyebrow">{school?.school_name || 'ShuleHub'}</span><h2>{tr("Maarifa yanayofungua milango ya kesho.", "Knowledge that opens the doors to tomorrow.")}</h2></div>
        <a href="/kuhusu">{tr("Jifunze zaidi", "Learn more")} <span aria-hidden="true">→</span></a>
      </section>
    </main>
  );
}

export default Home;
