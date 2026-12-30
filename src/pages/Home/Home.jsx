import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSchoolSite } from '../../context/SchoolSiteContext';
import { supabase } from '../../lib/supabase';
import './Home.css';
import { useLanguage } from '../../i18n/LanguageContext';
import { useLevelLink } from '../../hooks/useLevelLink';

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

const RESULT_LABELS = {
  primary: { sw: 'Matokeo (Darasa la 6)', en: 'Results (Std 6)' },
  secondary: { sw: 'Matokeo (Kidato cha 4)', en: 'Results (Form 4)' },
  advanced: { sw: 'Matokeo (Kidato cha 6)', en: 'Results (Form 6)' },
};

function Home() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const { school, loading: schoolLoading, hostname } = useSchoolSite();
  const levelLink = useLevelLink();

  const currentLevel = school?.education_level || '';
  const resultLabel = RESULT_LABELS[currentLevel] || { sw: 'Matokeo', en: 'Results' };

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
    if (!school?.school_id || !hostname) {
      setAnnouncements([]);
      setEvents([]);
      setLoading(false);
      return () => { active = false; };
    }
    const loadPublicSchoolContent = async () => {
      setLoading(true);
      const [announcementsResult, eventsResult] = await Promise.all([
        supabase.rpc('list_public_school_announcements', {
          p_hostname: hostname, p_school_id: school.school_id,
        }),
        supabase.rpc('list_public_school_events', {
          p_hostname: hostname, p_school_id: school.school_id,
        }),
      ]);
      if (!active) return;
      setAnnouncements(announcementsResult.error ? [] : announcementsResult.data || []);
      setEvents(eventsResult.error ? [] : eventsResult.data || []);
      setLoading(false);
    };
    void loadPublicSchoolContent();
    return () => { active = false; };
  }, [school?.school_id, schoolLoading, hostname]);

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

  const motto = language === 'en' ? (settings?.motto_en || settings?.motto) : settings?.motto;
  const about = language === 'en' ? (settings?.about_short_en || settings?.about_short) : settings?.about_short;
  const locationLine = [school?.physical_address, school?.district, school?.region].filter(Boolean).join(' · ');

  return (
    <main className="home-container home-refresh" data-level={currentLevel}>
      <section className="home-hero">
        <div className="hero-orb hero-orb-one" aria-hidden="true" />
        <div className="hero-orb hero-orb-two" aria-hidden="true" />
        <div className="hero-copy">
          <h1>{settings?.school_name || ''}</h1>
          {motto && <p className="hero-motto">{motto}</p>}
          {about && <p className="hero-description">{about}</p>}
          <div className="hero-actions">
            <Link className="hero-button hero-button-primary" to={levelLink('/kuhusu')}>{tr("Fahamu shule", "Discover the school")} <span aria-hidden="true">↗</span></Link>
            <Link className="hero-button hero-button-ghost" to={levelLink('/mawasiliano')}>{tr("Wasiliana nasi", "Contact us")}</Link>
          </div>
        </div>
        {currentLevel && (
          <div className="hero-emblem" aria-hidden="true">
            <div className="emblem-ring"><span>{settings?.school_name || ''}</span><strong>✦</strong><small>{currentLevel.toUpperCase()}</small></div>
          </div>
        )}
        <div className="hero-bottom-line">
          {currentLevel && <span>{currentLevel.toUpperCase()}</span>}
          {locationLine && <span>{locationLine}</span>}
        </div>
      </section>

      <section className="home-shortcuts" aria-label={tr("Huduma za haraka", "Quick links")}>
        <Link to={levelLink('/matokeo')} className="shortcut-card"><span className="shortcut-icon">▤</span><span><small>{tr("ANGALIA", "EXPLORE")}</small><strong>{tr(resultLabel.sw, resultLabel.en)}</strong></span><b>↗</b></Link>
        <Link to={levelLink('/walimu')} className="shortcut-card"><span className="shortcut-icon">♙</span><span><small>{tr("TUTAMBUE", "MEET US")}</small><strong>{tr("Walimu", "Teachers")}</strong></span><b>↗</b></Link>
        <Link to={levelLink('/mawasiliano')} className="shortcut-card"><span className="shortcut-icon">⌖</span><span><small>{tr("TUPO HAPA", "FIND US")}</small><strong>{tr("Mawasiliano", "Contact")}</strong></span><b>↗</b></Link>
        <Link to={levelLink('/kuhusu')} className="shortcut-card"><span className="shortcut-icon">◎</span><span><small>{tr("FAHAMU", "LEARN")}</small><strong>{tr("Kuhusu", "About")}</strong></span><b>↗</b></Link>
      </section>

      {announcements.length > 0 && (
        <section className="home-section">
          <div className="section-heading">
            <div><span className="section-eyebrow">{tr("TAARIFA ZA SHULE", "SCHOOL NEWS")}</span><h2>{tr("Habari na matangazo", "News and announcements")}</h2><p>{tr("Fuatilia taarifa muhimu kutoka shuleni.", "Stay informed about important school updates.")}</p></div>
            <span className="section-mark">01 / TAARIFA</span>
          </div>
          <div className="home-card-grid">
            {announcements.map((ann) => (
              <article key={ann.id} className="home-info-card">
                <div className="info-card-top"><span className="info-tag">{tr("TANGAZO", "ANNOUNCEMENT")}</span><span className="info-arrow">↗</span></div>
                <h3>{language === 'en' ? (ann.title_en || ann.title) : ann.title}</h3>
                <p>{language === 'en' ? (ann.content_en || ann.content) : ann.content}</p>
                {ann.attachment_url && <MediaPreview url={ann.attachment_url} title={ann.title} tr={tr} />}
                <small className="home-date">{new Date(ann.created_at).toLocaleDateString(language === 'en' ? 'en-TZ' : 'sw-TZ')}</small>
              </article>
            ))}
          </div>
        </section>
      )}

      {events.length > 0 && (
        <section className="home-section events-section">
          <div className="section-heading">
            <div><span className="section-eyebrow">{tr("MAISHA YA SHULE", "SCHOOL LIFE")}</span><h2>{tr("Matukio yanayoendelea", "Upcoming events")}</h2><p>{tr("Matukio na shughuli mbalimbali za shule.", "Discover school events and activities.")}</p></div>
            <span className="section-mark">02 / MATUKIO</span>
          </div>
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
        </section>
      )}

      <section className="home-closing">
        <div><span className="section-eyebrow">{school?.school_name || ''}</span></div>
        <Link to={levelLink('/kuhusu')}>{tr("Jifunze zaidi", "Learn more")} <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  );
}

export default Home;
