import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './About.css';
import { useLanguage } from '../../i18n/LanguageContext';

function About() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('settings').select('*').limit(1).single();
      if (data) setSettings(data);
      setLoading(false);
    };
    fetchSettings();
  }, []);

  if (loading) {
    return (
      <div className="about-container">
        <div className="skeleton skeleton-hero"></div>
        <div className="skeleton skeleton-title"></div>
        <div className="skeleton skeleton-card"></div>
      </div>
    );
  }

  return (
    <div className="about-container">
      <div className="about-header">
        <h1>{tr("Kuhusu Tovuti Yetu", "About Our School")}</h1>
      </div>
      <div className="about-section">
        <p>{language === 'en' ? (settings?.about_short_en || settings?.about_short) : settings?.about_short}</p>
      </div>
      <div className="about-section headmaster-section">
        <div className="headmaster-image">
          {settings?.headmaster_image ? (
            <img src={settings.headmaster_image} alt={tr("Mkuu wa Shule", "Headteacher")} />
          ) : (
            <div className="placeholder-img">{tr("Picha", "Photo")}</div>
          )}
        </div>
        <div className="headmaster-message">
          <h2>{tr("Ujumbe wa Mkuu wa Shule", "Headteacher's Message")}</h2>
          <p><strong>{settings?.headmaster_name}</strong></p>
          <p className="message-text">
            {(language === 'en' ? (settings?.headmaster_message_en || settings?.headmaster_message) : settings?.headmaster_message) || tr("Ujumbe wa Mkuu wa shule utawekwa hapa hivi karibuni.", "The headteacher's message will be published here soon.")}
          </p>
        </div>
      </div>
    </div>
  );
}

export default About;
