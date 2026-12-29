import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import './Teachers.css';
import { useLanguage } from '../../i18n/LanguageContext';

function Teachers() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeachers = async () => {
      const { data } = await supabase.from('profiles').select('*');
      if (data) setTeachers(data);
      setLoading(false);
    };
    fetchTeachers();
  }, []);

  if (loading) {
    return (
      <div className="teachers-container">
        <h1>{tr("Walimu Wetu", "Our Teachers")}</h1>
        <div className="skeleton skeleton-list"></div>
        <div className="skeleton skeleton-list"></div>
        <div className="skeleton skeleton-list"></div>
      </div>
    );
  }

  return (
    <div className="teachers-container">
      <h1>{tr("Walimu Wetu", "Our Teachers")}</h1>
      <h2>{tr("Tafuta mwalimu kwa jina", "Find a teacher by name")}</h2>
      {teachers.length === 0 ? (
        <p className="empty-msg">{tr("Hakuna walimu waliowekwa kwa sasa.", "No teachers have been added yet.")}</p>
      ) : (
        <div className="teachers-list">
          {teachers.map((teacher) => (
            <Link to={`/walimu/${teacher.id}`} key={teacher.id} className="teacher-item">
              <div className="teacher-image">
                {teacher.image_url ? (
                  <img src={teacher.image_url} alt={teacher.full_name} onError={(e) => e.currentTarget.style.display = "none"} />
                ) : (
                  <div className="placeholder-img">{tr("Picha", "Photo")}</div>
                )}
              </div>
              <div className="teacher-info">
                <h3>{teacher.full_name}</h3>
                <p className="teacher-role">{language === 'en' ? (teacher.role_en || teacher.role) : teacher.role} | {language === 'en' ? (teacher.subject_en || teacher.subject) : teacher.subject}</p>
                <p className="teacher-bio">{language === 'en' ? (teacher.bio_en ? teacher.bio_en.substring(0, 100) + '...' : teacher.bio ? teacher.bio.substring(0, 100) + '...' : tr("Maelezo hayapo.", "No biography available.")) : (teacher.bio ? teacher.bio.substring(0, 100) + '...' : tr("Maelezo hayapo.", "No biography available."))}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Teachers;
