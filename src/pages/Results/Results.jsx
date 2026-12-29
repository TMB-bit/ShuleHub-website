import { useState } from 'react';
import NectaResults from './NectaResults';
import SchoolResults from './SchoolResults';
import PerformanceChart from './PerformanceChart'; // Ongeza hii
import './Results.css';
import { useLanguage } from '../../i18n/LanguageContext';

function Results() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const [category, setCategory] = useState(null);

  if (!category) {
    return (
      <div className="results-container">
        <h1>{tr("Matokeo ya Mitihani", "Examination Results")}</h1>
        <p className="desc">{tr("Chagua aina ya matokeo unayotaka kuangalia.", "Choose the type of results you want to view.")}</p>
        
        <div className="category-grid">
          <button className="category-card" onClick={() => setCategory('NECTA')}>
            <span className="icon">🏛️</span>
            <h2>{tr("Matokeo ya NECTA", "NECTA Results")}</h2>
            <p>Form 2 (FTNA) na Form 4 (CSEE)</p>
          </button>
          
          <button className="category-card" onClick={() => setCategory('SHULE')}>
            <span className="icon">🏫</span>
            <h2>{tr("Matokeo ya Shule", "School Results")}</h2>
            <p>Midterm, Terminal, Annual, Joint n.k.</p>
          </button>
        </div>

        {/* WEKA GRAFU HAPA CHINI YA VITUFE */}
        <PerformanceChart />
      </div>
    );
  }

  return (
    <div className="results-container">
      <button className="back-btn" onClick={() => setCategory(null)}>← Rudi Nyuma</button>
      {category === 'NECTA' ? <NectaResults /> : <SchoolResults />}
    </div>
  );
}

export default Results;
