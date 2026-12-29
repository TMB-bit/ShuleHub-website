import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../i18n/LanguageContext';

const OPTIONS = {
  TERMINAL: [
    { value: 'june', label: 'Terminal', desc: 'Matokeo ya mwezi Juni', flag: 'june_published' },
    { value: 'fullterminal', label: 'Full Terminal', desc: 'Matokeo kamili yenye wastani wa madaraja', flag: 'both' }
  ],
  ANNUAL: [
    { value: 'december', label: 'Annual', desc: 'Matokeo ya mwezi Desemba', flag: 'december_published' },
    { value: 'fullannual', label: 'Full Annual', desc: 'Matokeo kamili yenye wastani wa madaraja', flag: 'both' }
  ],
  MIDTERM: [{ value: 'march', label: 'Midterm', desc: 'Matokeo ya mwezi Machi', flag: 'march_published' }],
  MIDANNUAL: [{ value: 'october', label: 'Midannual', desc: 'Matokeo ya mwezi Oktoba', flag: 'october_published' }]
};

const KNOWN_TYPES = ['terminal', 'midterm', 'march', 'june', 'fullterminal', 'october', 'december', 'fullannual']; // Annual na Midannual pia zinaweza kuwa uploads za results_school

function SchoolResults() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const navigate = useNavigate();
  const [rows, setRows] = useState({ terminal: [], annual: [], custom: [] });
  const [period, setPeriod] = useState('');
  const [examType, setExamType] = useState('');
  const [customExamType, setCustomExamType] = useState('');
  const [showOtherExam, setShowOtherExam] = useState(false);
  const [form, setForm] = useState('Form 1');
  const [year, setYear] = useState('');
  const [searchType, setSearchType] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([
      supabase.from('student_terminal_results').select('form,year,march_published,june_published'),
      supabase.from('student_annual_results').select('form,year,october_published,december_published'),
      supabase.from('results_school').select('exam_type,form,year')
    ]).then(([t, a, c]) => {
      if (!alive) return;
      if (t.error || a.error || c.error) setErrorMsg(tr("Imeshindikana kupakia matokeo yaliyotangazwa. Tafadhali jaribu tena.", "Unable to load published results. Please try again."));
      else setRows({ terminal: t.data || [], annual: a.data || [], custom: c.data || [] });
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const terminalPeriod = period === 'TERMINAL' || period === 'MIDTERM';
  const source = terminalPeriod ? rows.terminal : rows.annual;
  const options = period ? OPTIONS[period].filter(o => source.some(r => o.flag === 'both'
    ? (terminalPeriod ? r.march_published && r.june_published : r.october_published && r.december_published)
    : r[o.flag])) : [];
  const selected = [...OPTIONS.TERMINAL, ...OPTIONS.ANNUAL].find(o => o.value === examType);
  const customTypes = useMemo(() => [...new Set(rows.custom
    .filter(r => r.exam_type && !KNOWN_TYPES.includes(String(r.exam_type).trim().toLowerCase()))
    .map(r => String(r.exam_type).trim()))].sort((a, b) => a.localeCompare(b)), [rows.custom]);
  const customRows = rows.custom.filter(r => String(r.exam_type || '').trim().toLowerCase() === customExamType.toLowerCase());
  const years = useMemo(() => {
    if (customExamType) return [...new Set(customRows.filter(r => r.form === form).map(r => String(r.year)))].sort().reverse();
    return selected ? [...new Set(source.filter(r => {
      const published = selected.flag === 'both'
        ? (period === 'TERMINAL' ? r.march_published && r.june_published : r.october_published && r.december_published)
        : r[selected.flag];
      return published && r.form === form;
    }).map(r => String(r.year)))].sort().reverse() : [];
  }, [source, selected, period, form, customExamType, customRows]);

  useEffect(() => {
    if (years.length && !years.includes(String(year))) setYear(years[0]);
    else if (!years.length) setYear('');
  }, [examType, customExamType, form, period, years.join('|')]);

  const backToPeriod = () => { setPeriod(''); setExamType(''); setCustomExamType(''); setShowOtherExam(false); setErrorMsg(''); };

  const handleSearch = async e => {
    e.preventDefault();
    if (!year || (!selected && !customExamType)) return;
    if (searchType === 'number' && !searchQuery.trim()) {
      setErrorMsg(tr("Tafadhali weka namba au jina la mwanafunzi.", "Please enter a student number or name."));
      return;
    }
    setSearching(true);
    setErrorMsg('');
    let q;
    if (customExamType) {
      q = supabase.from('results_school').select('id').eq('exam_type', customExamType).eq('form', form).eq('year', year);
    } else {
      const terminal = terminalPeriod;
      q = supabase.from(terminal ? 'student_terminal_results' : 'student_annual_results')
        .select('id').eq('form', form).eq('year', year);
      if (selected.flag === 'both') q = terminal
        ? q.eq('march_published', true).eq('june_published', true)
        : q.eq('october_published', true).eq('december_published', true);
      else q = q.eq(selected.flag, true);
    }
    const { data, error } = await q.limit(1);
    setSearching(false);
    if (error || !data?.length) {
      setErrorMsg(tr("Hakuna matokeo yaliyopatikana kwa chaguo uliloweka.", "No results matched your selection."));
      return;
    }
    const formSlug = form.toLowerCase().replace(/\s+/g, '');
    const typeSlug = customExamType
      ? `x${encodeURIComponent(customExamType).replace(/-/g, '%2D')}`
      : examType;
    navigate(`/matokeo/shule/view/${year}${typeSlug}-${formSlug}`, { state: { searchType, searchQuery: searchQuery.trim() } });
  };

  if (loading) return <div className="result-form-container"><h2>Matokeo ya Shule</h2><p>{tr("Inakagua matokeo yaliyotangazwa...", "Checking published results...")}</p></div>;

  if (!period && !customExamType && !showOtherExam) {
    const hasTerminal = rows.terminal.some(r => r.march_published || r.june_published);
    const hasAnnual = rows.annual.some(r => r.october_published || r.december_published);
    return <div className="result-form-container">
      <h2>Matokeo ya Shule</h2><p className="desc">{tr("Chagua kundi la matokeo unayotaka kuona.", "Choose the category of results you want to view.")}</p>
      <div className="category-grid">
        {rows.terminal.some(r => r.march_published) && <button type="button" className="category-card" onClick={() => { setPeriod('MIDTERM'); setExamType('march'); }}><span className="icon">📄</span><h2>Midterm</h2><p>{tr("Matokeo ya mwezi Machi.", "March examination results.")}</p></button>}
        {hasTerminal && <button type="button" className="category-card" onClick={() => setPeriod('TERMINAL')}><span className="icon">📘</span><h2>Terminal</h2><p>Terminal na Full Terminal.</p></button>}
        {rows.annual.some(r => r.october_published) && <button type="button" className="category-card" onClick={() => { setPeriod('MIDANNUAL'); setExamType('october'); }}><span className="icon">📄</span><h2>Midannual</h2><p>{tr("Matokeo ya mwezi Oktoba.", "October examination results.")}</p></button>}
        {hasAnnual && <button type="button" className="category-card" onClick={() => setPeriod('ANNUAL')}><span className="icon">📗</span><h2>Annual</h2><p>Annual na Full Annual.</p></button>}
        {customTypes.length > 0 && <button type="button" className="category-card" onClick={() => setShowOtherExam(true)}><span className="icon">📚</span><h2>Other Exam</h2><p>{tr("Mitihani mingine iliyotumwa.", "Other uploaded examinations.")}</p></button>}
      </div>
      {!hasTerminal && !hasAnnual && !customTypes.length && <p className="empty-msg">{tr("Kwa sasa hakuna matokeo ya shule yaliyotangazwa.", "No school results have been published yet.")}</p>}
      {errorMsg && <p className="error-msg">{errorMsg}</p>}
    </div>;
  }

  if (period && !examType && !customExamType) return <div className="result-form-container">
    <button type="button" className="back-btn" onClick={backToPeriod}>{tr("← Rudi kwenye makundi", "← Back to categories")}</button>
    <h2>{period === 'TERMINAL' ? tr("Matokeo ya Terminal", "Terminal Results") : period === 'ANNUAL' ? tr("Matokeo ya Annual", "Annual Results") : period === 'MIDTERM' ? tr("Matokeo ya Midterm", "Midterm Results") : tr("Matokeo ya Midannual", "Midannual Results")}</h2>
    <div className="category-grid">{options.map(o => <button type="button" className="category-card" key={o.value} onClick={() => { setExamType(o.value); setErrorMsg(''); }}><span className="icon">{o.flag === 'both' ? '📊' : '📄'}</span><h2>{o.label}</h2><p>{tr(o.desc, o.value === 'march' ? 'March examination results.' : o.value === 'october' ? 'October examination results.' : o.value === 'june' ? 'June examination results.' : o.value === 'december' ? 'December examination results.' : 'Complete results with grade averages.')}</p></button>)}</div>
    {!options.length && <p className="empty-msg">{tr("Hakuna matokeo yaliyotangazwa katika kundi hili.", "No results have been published in this category.")}</p>}
  </div>;

  if (showOtherExam && !customExamType) return <div className="result-form-container"><button type="button" className="back-btn" onClick={backToPeriod}>{tr("← Rudi kwenye makundi", "← Back to categories")}</button><h2>Other Exam</h2><div className="category-grid">{customTypes.map(type => <button type="button" className="category-card" key={type} onClick={() => { setCustomExamType(type); setErrorMsg(''); }}><span className="icon">📄</span><h2>{type}</h2><p>{tr("Matokeo yaliyotumwa.", "Published results.")}</p></button>)}</div></div>;

  const selectedLabel = customExamType || selected?.label || '';
  return <div className="result-form-container">
    <button type="button" className="back-btn" onClick={() => { if (customExamType) { setCustomExamType(''); setShowOtherExam(true); } else if (period === 'MIDTERM' || period === 'MIDANNUAL') { setPeriod(''); setExamType(''); } else { setExamType(''); setCustomExamType(''); } setErrorMsg(''); }}>{tr("← Rudi kwenye aina za matokeo", "← Back to result types")}</button>
    <h2>{selectedLabel} — Matokeo ya Shule</h2>
    <form onSubmit={handleSearch} className="result-form">
      <div className="form-group"><label>{tr("Kidato:", "Form:")}</label><select value={form} onChange={e => setForm(e.target.value)}>{['Form 1','Form 2','Form 3','Form 4'].map(v => <option key={v}>{v}</option>)}</select></div>
      <div className="form-group"><label>{tr("Mwaka:", "Year:")}</label><select value={year} onChange={e => setYear(e.target.value)} required>{years.length ? years.map(y => <option key={y}>{y}</option>) : <option value="">{tr("Hakuna matokeo yaliyotumwa", "No results uploaded")}</option>}</select></div>
      <div className="form-group"><label>{tr("Namna ya Kutafuta:", "Search method:")}</label><div className="radio-group">
        <label><input type="radio" value="list" checked={searchType === 'list'} onChange={() => setSearchType('list')} /> Orodha ya Wote</label>
        <label><input type="radio" value="number" checked={searchType === 'number'} onChange={() => setSearchType('number')} /> Kwa Namba au Jina</label>
      </div></div>
      <div className="form-group"><label>{tr("Namba au Jina (Si lazima kama ni Orodha):", "Number or Name (optional for full list):")}</label><input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={tr("Mfano: S.3375/001 au Jina", "Example: S.3375/001 or Name")} /></div>
      {errorMsg && <p className="error-msg">{errorMsg}</p>}
      <button type="submit" className="search-btn" disabled={searching || !years.length}>{searching ? tr("Inachunguza...", "Searching...") : tr("Tafuta Matokeo", "Search Results")}</button>
    </form>
  </div>;
}
export default SchoolResults;
