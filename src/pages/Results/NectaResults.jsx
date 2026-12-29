import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../i18n/LanguageContext';

function NectaResults() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const navigate = useNavigate();
  const [examType, setExamType] = useState('CSEE');
  const [searchType, setSearchType] = useState('list');
  const [year, setYear] = useState(''); 
  const [examNumber, setExamNumber] = useState('');
  
  const [availableYears, setAvailableYears] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchYears = async () => {
      setYear('');
      
      // Njia ya mwanzo: Kuvuta miaka pekee kwa select
      const { data, error } = await supabase
        .from('results_necta')
        .select('year')
        .ilike('exam_type', examType)
        .order('year', { ascending: false })
        .limit(1000);

      if (error) {
        console.log("Kosa:", error.message);
        return;
      }

      if (data && data.length > 0) {
        const years = [...new Set(data.map(item => item.year))].sort().reverse();
        setAvailableYears(years);
        if (years.length > 0) setYear(years[0]);
      } else {
        setAvailableYears([]);
      }
    };
    fetchYears();
  }, [examType]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!year) return;

    setLoading(true);
    setErrorMsg('');

    let query = supabase.from('results_necta').select('*')
      .eq('year', year)
      .ilike('exam_type', examType);

    if (searchType === 'number') {
      if (!examNumber) {
        setErrorMsg(tr("Tafadhali weka namba ya mtihani.", "Please enter an examination number."));
        setLoading(false);
        return;
      }
      query = query.eq('exam_number', examNumber);
    }

    const { data } = await query;
    setLoading(false);

    if (data && data.length > 0) {
      const examInfo = `${year}${examType.toLowerCase()}`;
      navigate(`/matokeo/necta/view/${examInfo}`, {
        state: { searchType, examNumber }
      });
    } else {
      setErrorMsg('Hakuna matokeo yaliyopatikana kwa taarifa ulizoweka.');
    }
  };

  return (
    <div className="result-form-container">
      <h2>{tr("Matokeo ya NECTA", "NECTA Results")} ({examType})</h2>
      <form onSubmit={handleSearch} className="result-form">
        <div className="form-group">
          <label>Aina ya Mtihani:</label>
          <select value={examType} onChange={(e) => setExamType(e.target.value)}>
            <option value="CSEE">Form 4 (CSEE)</option>
            <option value="FTNA">Form 2 (FTNA)</option>
          </select>
        </div>

        <div className="form-group">
          <label>{tr("Mwaka", "Year")}:</label>
          <select value={year} onChange={(e) => setYear(e.target.value)} required>
            {availableYears.length === 0 ? (
              <option value="">Hakuna Matokeo</option>
            ) : (
              availableYears.map(y => (
                <option key={y} value={y}>{y}</option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label>Namna ya Kutafuta:</label>
          <div className="radio-group">
            <label>
              <input type="radio" value="list" checked={searchType === 'list'} onChange={() => setSearchType('list')} />
              Orodha ya Wote
            </label>
            <label>
              <input type="radio" value="number" checked={searchType === 'number'} onChange={() => setSearchType('number')} />
              Kwa Namba ya Mtihani
            </label>
          </div>
        </div>

        {searchType === 'number' && (
          <div className="form-group">
            <label>Namba ya Mtihani (mfano: namba uliyopewa na shule):</label>
            <input 
              type="text" 
              value={examNumber} 
              onChange={(e) => setExamNumber(e.target.value)} 
              required={searchType === 'number'} 
            />
          </div>
        )}

        {errorMsg && <p className="error-msg">{errorMsg}</p>}

        <button type="submit" className="search-btn" disabled={loading || availableYears.length === 0}>
          {loading ? 'Inachunguza...' : tr("Tafuta Matokeo", "Search Results")}
        </button>
      </form>
    </div>
  );
}

export default NectaResults;
