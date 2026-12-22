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
        setSelectedLevel(available[0] || '');
      })
      .catch(() => { if (active) setError('Imeshindikana kufungua taarifa za shule.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (isSchoolSite && loading) return <div className="site-state"><b>ShuleHub</b><p>Inafungua tovuti ya shule…</p></div>;
  if (isSchoolSite && error) return <div className="site-state"><b>ShuleHub</b><h1>Tovuti haipatikani</h1><p>{error}</p><a href="https://shulehub.us.ci">Rudi ShuleHub</a></div>;

  const title = school?.school_name || (isSchoolSite ? firstLabel.replaceAll('-', ' ') : 'Karibu ShuleHub');
  const currentLevelName = levelNames[selectedLevel] || selectedLevel;
  return <>
    <nav><b>Shule<span>Hub</span></b><a href="https://shulehub.us.ci">ShuleHub</a></nav>
    <main>
      <small>TOVUTI RASMI YA SHULE</small>
      <h1>{title}</h1>
      {levels.length > 0 && <div className="school-levels" aria-label="Chagua ngazi ya elimu">
        {levels.map(level => <button key={level} type="button" className={selectedLevel === level ? 'active' : ''} onClick={() => setSelectedLevel(level)}>{levelNames[level] || level}</button>)}
      </div>}
      <p>{currentLevelName ? `Karibu kwenye sehemu ya ${currentLevelName} ya shule.` : 'Mahali pa kupata taarifa za shule, walimu, taaluma, matokeo na matangazo.'}</p>
      <section>
        <article><h2>Kuhusu shule</h2><p>Historia, dira, dhamira na uongozi wa shule.</p></article>
        <article><h2>Walimu na taaluma</h2><p>{currentLevelName ? `Taarifa za walimu na masomo ya ${currentLevelName}.` : 'Ngazi ya elimu, masomo na taarifa za walimu.'}</p></article>
        <article><h2>Matokeo na matangazo</h2><p>{currentLevelName ? `Matokeo, ratiba na matangazo ya ${currentLevelName}.` : 'Matokeo, ratiba na taarifa muhimu.'}</p></article>
      </section>
    </main>
    <footer>Imewezeshwa na ShuleHub · Ngazi zote za shule kwenye anwani moja</footer>
  </>;
}
