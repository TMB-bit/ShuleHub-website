import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import ResultsTable from './ResultsTable';
import './Results.css';
import { useLanguage } from '../../i18n/LanguageContext';

function ViewResults() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const location = useLocation();
  const navigate = useNavigate();
  const { examInfo } = useParams();
  const [results, setResults] = useState([]);
  const [centreData, setCentreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const PAGE_SIZE = 1000;
  const { searchType, searchQuery, examNumber } = location.state || { searchType: 'list' };

  useEffect(() => {
    setResults([]);
    setCentreData(null);
  }, [examInfo, searchType, searchQuery, examNumber]);

  useEffect(() => {
    if (!examInfo) { navigate('/matokeo'); return; }
    let alive = true;
    const fetchResults = async () => {
      setLoading(true);
      setLoadError('');
      let query;
      try {
      const allYears = examInfo.startsWith('zote-');
      const necta = examInfo.includes('csee') || examInfo.includes('ftna') || allYears;
      let mode = '';
      let customLabel = '';
      if (necta) {
        const type = allYears ? examInfo.split('-')[1].toUpperCase() : examInfo.substring(4).toUpperCase();
        query = supabase.from('results_necta').select('id,exam_number,sex,points,division,subjects,school_number').ilike('exam_type', type).order('year', { ascending: false }).order('exam_number', { ascending: true });
        if (!allYears) {
          const year = examInfo.substring(0, 4);
          query = query.eq('year', year);
          const { data: centre } = await supabase.from('exam_centres').select('school_number,year,region,total_passed,centre_gpa,div_1,div_2,div_3,div_4,div_0,exam_type').eq('school_number', 'S3375').eq('exam_type', type).eq('year', year).maybeSingle();
          if (centre && alive) setCentreData(centre);
        }
        if (examNumber && searchType === 'number') query = query.eq('exam_number', examNumber);
        if (searchQuery && searchType === 'number' && !examNumber) {
          query = query.eq('exam_number', String(searchQuery).trim());
        }
      } else {
        const [yearType, formPart] = examInfo.split('-');
        const year = yearType.substring(0, 4);
        mode = yearType.substring(4);
        const form = formPart.replace('form', 'Form ');
        if (mode.toLowerCase().startsWith('x')) {
          customLabel = decodeURIComponent(mode.substring(1));
          query = supabase.from('results_school').select('id,student_name,student_number,sex,points,division,subjects').ilike('exam_type', customLabel).eq('form', form).eq('year', year);
          query = query.order('student_number', { ascending: true });
        } else {
          const normalizedMode = mode.toLowerCase();
          const terminal = ['march', 'june', 'fullterminal'].includes(normalizedMode);
          query = supabase.from(terminal ? 'student_terminal_results' : 'student_annual_results').select('id,student_name,student_number,sex,points,division,subjects').eq('form', form).eq('year', year);
          if (normalizedMode === 'march') query = query.eq('march_published', true);
          else if (normalizedMode === 'june') query = query.eq('june_published', true);
          else if (normalizedMode === 'fullterminal') query = query.eq('march_published', true).eq('june_published', true);
          else if (normalizedMode === 'october') query = query.eq('october_published', true);
          else if (normalizedMode === 'december') query = query.eq('december_published', true);
          else if (normalizedMode === 'fullannual') query = query.eq('october_published', true).eq('december_published', true);
          else { if (alive) { setResults([]); setLoading(false); } return; }
          query = query.order('student_number', { ascending: true });
        }
        if (searchQuery && searchType === 'number') {
          const term = String(searchQuery).trim().replace(/\\/g, '\\\\').replace(/"/g, '\\"');
          query = query.or(`student_number.eq."${term}",student_name.ilike."%${term}%"`);
        }
      }
      let allRows = [];
      let offset = 0;
      let fetchError = null;
      while (true) {
        const { data, error } = await query.range(offset, offset + PAGE_SIZE - 1);
        if (error) { fetchError = error; break; }
        const batch = data || [];
        allRows = allRows.concat(batch);
        if (batch.length < PAGE_SIZE) break;
        offset += PAGE_SIZE;
      }
      if (fetchError) throw fetchError;
      if (alive) setResults(allRows);
      } catch (error) {
        console.error('ViewResults load error:', error);
        if (alive) {
          setResults([]);
          setLoadError(error?.message || 'Imeshindikana kupakia matokeo. Tafadhali jaribu tena.');
        }
      } finally {
        if (alive) setLoading(false);
      }
    };
    fetchResults();
    return () => { alive = false; };
  }, [examInfo, searchType, searchQuery, examNumber, navigate]);

  const isNecta = examInfo && (examInfo.includes('csee') || examInfo.includes('ftna') || examInfo.startsWith('zote-'));
  const year = examInfo && !examInfo.startsWith('zote-') ? examInfo.substring(0, 4) : 'Zote';
  const rawMode = examInfo && !isNecta ? examInfo.split('-')[0].substring(4) : '';
  const isCustom = rawMode.toLowerCase().startsWith('x');
  const mode = isCustom ? 'custom' : rawMode.toLowerCase();
  const customLabel = isCustom ? decodeURIComponent(rawMode.substring(1)) : '';
  const labels = { march: 'Midterm (Machi)', june: 'Terminal (Juni)', fullterminal: 'Full Terminal', october: 'Midannual (Oktoba)', december: 'Annual (Desemba)', fullannual: 'Full Annual' };

  return <div className="results-container" style={{ paddingTop: '20px' }}>
    <button className="back-btn" onClick={() => navigate('/matokeo')}>{tr("← Rudi kwenye Utafutaji", "← Back to Search")}</button>
    <div className="results-header-info" style={{ marginBottom: '20px', background: '#002b5e', color: 'white', padding: '15px', borderRadius: '8px' }}>
      <h2>{isNecta ? tr("Matokeo ya NECTA", "NECTA Results") : `Matokeo ya Shule — ${isCustom ? customLabel : (labels[mode] || '')}`}</h2>
      <p>{tr("Mwaka:", "Year:")} {year} {(searchQuery || examNumber) ? `| Utafutaji: ${searchQuery || examNumber}` : ''}</p>
    </div>
    {loadError && <div className="error-msg" role="alert">{tr('Imeshindikana kufungua matokeo:', 'Unable to load results:')} {loadError}</div>}
    <ResultsTable results={results} loading={loading} category={isNecta ? 'NECTA' : 'SHULE'} searchType={searchType} centreData={centreData} resultMode={mode} summaryReady={!loading && !loadError} />
  </div>;
}
export default ViewResults;
