import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

const host = window.location.hostname.toLowerCase();
const firstLabel = host.split('.')[0] || '';
const reserved = ['www', 'secretary', 'teacher'];
const isSchoolSite = host.endsWith('.shulehub.us.ci') && host.split('.').length === 4 && !reserved.includes(firstLabel);
const levelNames = { primary: 'Primary', secondary: 'Secondary / O-Level', advanced: 'Advanced / A-Level' };

export default function App() {
  const [school, setSchool] = useState(null);
  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('');
  const [loading, setLoading] = useState(isSchoolSite);
  const [error, setError] = useState('');
  const initialLevel = window.location.pathname.split('/').filter(Boolean)[0] || '';
  const [requestedLevel, setRequestedLevel] = useState(
    ['primary', 'secondary', 'advanced'].includes(initialLevel) ? initialLevel : ''
  );

  useEffect(() => {
    let active = true;
    if (!isSchoolSite) return () => { active = false; };
    if (!supabase) {
      setError('Taarifa za mfumo hazijakamilika. Tafadhali wasiliana na ShuleHub.');
      setLoading(false);
      return () => { active = false; };
    }

    supabase.rpc('resolve_public_school_site', { p_hostname: host })
      .then(({ data, error: requestError }) => {
        if (!active) return;
        if (requestError) {
          setError('Imeshindikana kuthibitisha tovuti hii kwa sasa.');
          return;
        }
        const records = Array.isArray(data) ? data : data ? [data] : [];
        if (!records.length) {
          setError('Tovuti ya shule hii haijapatikana au haijachapishwa.');
          return;
        }
        const first = records[0];
        const available = [...new Set(records.map(item => item.education_level).filter(Boolean))];
        setSchool(first);
        setLevels(available);
        const preferred = ['primary', 'secondary', 'advanced'].includes(requestedLevel)
          ? requestedLevel
          : '';
        setSelectedLevel(preferred && available.includes(preferred) ? preferred : available[0] || '');
      })
      .catch(() => { if (active) setError('Imeshindikana kufungua taarifa za shule.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (isSchoolSite && loading) return <div className="site-state"><b>ShuleHub</b><p>Inafungua tovuti ya shule…</p></div>;
  if (isSchoolSite && error) return <div className="site-state"><b>ShuleHub</b><h1>Tovuti haipatikani</h1><p>{error}</p><a href="https://shulehub.us.ci">Rudi ShuleHub</a></div>;

  const title = school?.school_name || (isSchoolSite ? firstLabel.replaceAll('-', ' ') : 'Karibu ShuleHub');
  const currentLevelName = levelNames[selectedLevel] || selectedLevel;
  return <div className="sh-website-home">
    <nav><b>Shule<span>Hub</span></b><a href="https://shulehub.us.ci">ShuleHub</a></nav>
    <main>
      <small>TOVUTI RASMI YA SHULE</small>
      <h1>{title}</h1>
      {school?.motto && <p className="school-motto">“{school.motto}”</p>}
      {school?.logo_path && <img className="school-logo" src={school.logo_path} alt={'Logo ya '+title}/>} 
      {levels.length > 0 && <div className="school-levels" aria-label="Chagua ngazi ya elimu">
        {levels.map(level => <button key={level} type="button" className={selectedLevel === level ? 'active' : ''} onClick={() => {
          setSelectedLevel(level);
          window.history.replaceState({}, '', '/' + level);
        }}>{levelNames[level] || level}</button>)}
      </div>}
      <p>{currentLevelName ? `Karibu kwenye sehemu ya ${currentLevelName} ya shule.` : 'Mahali pa kupata taarifa za shule, walimu, taaluma, matokeo na matangazo.'}</p>
      <section className="about-grid">
        <article className="about-card"><h2>Kuhusu shule</h2><p>{school?.about || 'Taarifa za historia ya shule zitawekwa hapa.'}</p>{school?.founded_year && <small>Ilianzishwa mwaka {school.founded_year}</small>}{school?.registration_number && <small>Namba ya usajili: {school.registration_number}</small>}{school?.headteacher_name && <small>Mkuu wa shule: {school.headteacher_name}</small>}</article>
        <article className="about-card"><h2>Dira ya shule</h2><p>{school?.vision || 'Dira ya shule itaonekana hapa.'}</p></article>
        <article className="about-card"><h2>Dhamira ya shule</h2><p>{school?.mission || 'Dhamira ya shule itaonekana hapa.'}</p></article>
      </section>
      <section className="school-contact">
        <article><h2>Mawasiliano ya shule</h2>
          {school?.contact_email && <p><b>Email:</b> <a href={'mailto:'+school.contact_email}>{school.contact_email}</a></p>}
          {school?.contact_phone && <p><b>Simu:</b> <a href={'tel:'+school.contact_phone}>{school.contact_phone}</a></p>}
          {school?.whatsapp_phone && <p><b>WhatsApp:</b> <a href={'https://wa.me/'+school.whatsapp_phone.replace(/[^0-9]/g,'')} target="_blank" rel="noreferrer">{school.whatsapp_phone}</a></p>}
          {(school?.physical_address || school?.district || school?.region) && <p><b>Anuani:</b> {[school?.physical_address,school?.district,school?.region].filter(Boolean).join(', ')}</p>}
          {school?.postal_address && <p><b>S.L.P:</b> {school.postal_address}</p>}
        </article>
        <article><h2>Tovuti na mitandao</h2>
          {school?.website_url && <p><a href={school.website_url} target="_blank" rel="noreferrer">Tovuti rasmi</a></p>}
          {school?.facebook_url && <p><a href={school.facebook_url} target="_blank" rel="noreferrer">Facebook</a></p>}
          {school?.instagram_url && <p><a href={school.instagram_url} target="_blank" rel="noreferrer">Instagram</a></p>}
          {school?.youtube_url && <p><a href={school.youtube_url} target="_blank" rel="noreferrer">YouTube</a></p>}
          {!school?.website_url && !school?.facebook_url && !school?.instagram_url && !school?.youtube_url && <p>Mitandao ya kijamii ya shule itaonekana hapa.</p>}
        </article>
      </section>
      <section className="school-more">
        <article><h2>Walimu na taaluma</h2><p>{currentLevelName ? `Taarifa za walimu na masomo ya ${currentLevelName}.` : 'Ngazi ya elimu, masomo na taarifa za walimu.'}</p></article>
        <article><h2>Matokeo na matangazo</h2><p>{currentLevelName ? `Matokeo, ratiba na matangazo ya ${currentLevelName}.` : 'Matokeo, ratiba na taarifa muhimu.'}</p></article>
      </section>
    </main>
    <footer>Imewezeshwa na ShuleHub · Ngazi zote za shule kwenye anwani moja</footer>
  </div>;
}
