import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import './Teachers.css';
import { useLanguage } from '../../i18n/LanguageContext';

const SITE_URL = 'https://www.mwiseco.us.ci';

function setMeta(name, value) {
  let element = document.head.querySelector(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('name', name);
    document.head.appendChild(element);
  }
  element.setAttribute('content', value);
}

function setProperty(property, value) {
  let element = document.head.querySelector(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }
  element.setAttribute('content', value);
}

function setCanonical(url) {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
}

function TeacherProfile() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const { id } = useParams();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchTeacher = async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
      if (active && data) setTeacher(data);
      if (active) setLoading(false);
    };
    fetchTeacher();
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    const canonical = `${SITE_URL}/walimu/${encodeURIComponent(id)}`;

    if (loading) return;

    if (!teacher) {
      document.title = 'Mwalimu Hakupatikana | Mwisho wa Shamba Secondary School';
      setMeta('robots', 'noindex, nofollow');
      setCanonical(canonical);
      return;
    }

    const name = teacher.full_name || 'Mwalimu';
    const roleSubject = [language === 'en' ? teacher.role_en || teacher.role : teacher.role, language === 'en' ? teacher.subject_en || teacher.subject : teacher.subject].filter(Boolean).join(' | ');
    const title = `${name}${roleSubject ? ` – ${roleSubject}` : ''} | Walimu wa Mwisho wa Shamba`;
    const bio = (teacher.bio || `Wasifu wa ${name}, mwalimu wa Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga.`).replace(/\\s+/g, ' ').trim();
    const description = bio.length > 155 ? `${bio.slice(0, 152).trim()}...` : bio;

    document.title = title;
    setMeta('description', description);
    setMeta('robots', 'index, follow, max-image-preview:large');
    setProperty('og:type', 'profile');
    setProperty('og:site_name', 'Mwisho wa Shamba Secondary School');
    setProperty('og:title', title);
    setProperty('og:description', description);
    setProperty('og:url', canonical);
    if (teacher.image_url) setProperty('og:image', teacher.image_url);
    setMeta('twitter:card', teacher.image_url ? 'summary_large_image' : 'summary');
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);
    setCanonical(canonical);
  }, [teacher, loading, id]);

  if (loading) return <div className="teachers-container"><p>{tr("Inapakia...", "Loading...")}</p></div>;
  if (!teacher) return <div className="teachers-container"><p>{tr("Mwalimu hakupatikana.", "Teacher not found.")}</p></div>;

  return (
    <div className="teacher-profile-container">
      <Link to="/walimu" className="back-btn">{tr("← Rudi kwa Walimu", "← Back to Teachers")}</Link>

      <div className="profile-card">
        <div className="profile-header">
          {teacher.image_url ? (
            <img src={teacher.image_url} alt={teacher.full_name} className="profile-img" onError={(e) => e.currentTarget.style.display = "none"} />
          ) : (
            <div className="placeholder-img profile-img">{tr("Picha", "Photo")}</div>
          )}
          <h1>{teacher.full_name}</h1>
          <p className="profile-role">{language === 'en' ? teacher.role_en || teacher.role : teacher.role} | {language === 'en' ? teacher.subject_en || teacher.subject : teacher.subject}</p>
        </div>

        <div className="profile-body">
          <h3>{tr("Wasifu", "Biography")}</h3>
          <p>{language === 'en' ? (teacher.bio_en || teacher.bio || tr("Maelezo ya mwalimu huyu hayajawekwa bado.", "This teacher's biography has not been added yet.")) : (teacher.bio || tr("Maelezo ya mwalimu huyu hayajawekwa bado.", "This teacher's biography has not been added yet."))}</p>
        </div>
      </div>
    </div>
  );
}

export default TeacherProfile;
