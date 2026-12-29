import { useLanguage } from '../../i18n/LanguageContext';
import { useSchoolSite } from '../../context/SchoolSiteContext';
function ResultsTable({ results, loading, category, searchType, centreData, resultMode, summaryReady = true }) {
  const { language } = useLanguage();
  const { school } = useSchoolSite();
  const tr = (sw, en) => language === 'en' ? en : sw;
  if (loading) return <p className="loading-text">{tr("Inatafuta matokeo...", "Searching results...")}</p>;
  if (!results.length) return <p className="empty-msg">{tr("Hakuna matokeo yaliyopatikana.", "No results were found.")}</p>;
  
  const showSummary = searchType === 'list' && summaryReady;
  const full = resultMode === 'fullterminal' || resultMode === 'fullannual';
  const summary = { F: { I: 0, II: 0, III: 0, IV: 0, '0': 0, ABS: 0 }, M: { I: 0, II: 0, III: 0, IV: 0, '0': 0, ABS: 0 } };
  
  const gpaValues = [];
  results.forEach(r => {
    const sex = r.sex?.toUpperCase() === 'F' ? 'F' : 'M';
    const divStr = String(r.division || '').trim().toUpperCase();
    const division = ['I','II','III','IV','0'].includes(divStr) ? divStr : (divStr === 'ABS' || divStr === 'INC' ? 'ABS' : '0');
    summary[sex][division]++;

    // --- HESABU YA GPA (NECTA SYSTEM) ---
    let subjects = r.subjects;
    if (typeof subjects === 'string') { 
      try { subjects = JSON.parse(subjects); } catch { subjects = {}; } 
    }
    
    if (subjects && typeof subjects === 'object') {
      const pointsArr = [];
      Object.values(subjects).forEach(val => {
        if (typeof val === 'string') {
          const grade = val.split('|')[0].trim().toUpperCase();
          const pointMap = { 'A': 1, 'B': 2, 'C': 3, 'D': 4, 'F': 5 };
          if (pointMap[grade]) pointsArr.push(pointMap[grade]);
        }
      });
      
      if (pointsArr.length > 0) {
        pointsArr.sort((a, b) => a - b); // Panga points ndogo kwanza (bora)
        const best7 = pointsArr.slice(0, 7); // Chukua 7 bora
        const sum = best7.reduce((a, b) => a + b, 0);
        const calcGpa = sum / best7.length; // Wastani wa points (NECTA GPA)
        gpaValues.push(calcGpa);
      }
    }
  });

  const totalGpa = gpaValues.length
    ? (gpaValues.reduce((sum, value) => sum + value, 0) / gpaValues.length).toFixed(2)
    : '—';

  const parseSubjects = value => {
    if (!value) return {};
    if (typeof value === 'string') {
      try { return JSON.parse(value); } catch { return {}; }
    }
    return typeof value === 'object' && !Array.isArray(value) ? value : {};
  };
  const gradePoints = { A: 1, B: 2, C: 3, D: 4, F: 5 };
  const subjectMeta = {
    CIV: { code: '011', name: 'CIVICS' }, HIST: { code: '012', name: 'HISTORY' }, GEO: { code: '013', name: 'GEOGRAPHY' },
    'E/D/KIISLAMU': { code: '015', name: 'ELIMU YA DINI YA KIISLAMU' }, KISW: { code: '021', name: 'KISWAHILI' },
    ENGL: { code: '022', name: 'ENGLISH LANGUAGE' }, 'LIT ENG': { code: '024', name: 'LITERATURE IN ENGLISH' },
    PHY: { code: '031', name: 'PHYSICS' }, CHEM: { code: '032', name: 'CHEMISTRY' }, BIO: { code: '033', name: 'BIOLOGY' },
    'B/MATH': { code: '041', name: 'BASIC MATHEMATICS' }
  };
  const order = ['CIV','HIST','GEO','E/D/KIISLAMU','KISW','ENGL','LIT ENG','PHY','CHEM','BIO','B/MATH'];

  const subjectStats = {};
  results.forEach(student => {
    Object.entries(parseSubjects(student.subjects)).forEach(([name, raw]) => {
      const rawValue = String(raw ?? '').trim();
      if (!rawValue || rawValue === '—' || rawValue.toUpperCase() === 'ABS') return;
      const grade = rawValue.split('|')[0].trim().toUpperCase();
      if (!subjectStats[name]) subjectStats[name] = { reg: 0, sat: 0, clean: 0, pass: 0, points: [] };
      subjectStats[name].reg += 1;
      if (gradePoints[grade]) {
        subjectStats[name].sat += 1;
        subjectStats[name].clean += 1;
        if (grade !== 'F') subjectStats[name].pass += 1;
        subjectStats[name].points.push(gradePoints[grade]);
      }
    });
  });
  const subjectPerformance = Object.entries(subjectStats)
    .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
    .map(([name, stats]) => {
      const gpa = stats.points.length
        ? stats.points.reduce((sum, point) => sum + point, 0) / stats.points.length
        : null;
      const competency = gpa === null ? 'N/A'
        : gpa <= 1.5 ? 'Grade A (Excellent)'
        : gpa <= 2.5 ? 'Grade B (Very Good)'
        : gpa <= 3.5 ? 'Grade C (Good)'
        : gpa <= 4.5 ? 'Grade D (Satisfactory)' : 'Grade F (Fail)';
      return { name, ...stats, gpa: gpa === null ? '—' : gpa.toFixed(4), competency };
    });
  const total = key => summary.F[key] + summary.M[key];
  const registered = results.length;
  const absent = summary.F.ABS + summary.M.ABS;
  const sat = registered - absent;
  const clean = results.filter(r => ['I','II','III','IV','0'].includes(String(r.division || '').trim().toUpperCase())).length;
  const passed = total('I') + total('II') + total('III') + total('IV');
  const centreGpa = centreData?.centre_gpa ?? totalGpa;
  const overallGrade = centreData?.grade || (centreGpa !== '—'
    ? Number(centreGpa) <= 2.0 ? 'GRADE A (EXCELLENT)'
    : Number(centreGpa) <= 3.0 ? 'GRADE B (VERY GOOD)'
    : Number(centreGpa) <= 3.5 ? 'GRADE C (GOOD)'
    : Number(centreGpa) <= 4.0 ? 'GRADE D (SATISFACTORY)' : 'GRADE F (FAIL)'
    : '—');

  
  const subjectNames = Object.fromEntries(Object.entries(subjectMeta).map(([key, value]) => [key, value.name]));

  const subjectText = subjects => {
    if (!subjects) return 'Hakuna';
    if (typeof subjects === 'string') {
      try { subjects = JSON.parse(subjects); } catch { return subjects; }
    }
    if (typeof subjects !== 'object') return 'Hakuna';

    const keys = [...order.filter(k => k in subjects), ...Object.keys(subjects).filter(k => !order.includes(k))];
    
    return keys.map(key => {
      const value = subjects[key];
      const grade = typeof value === 'string' && value.includes('|') ? value.split('|')[0].trim() : String(value ?? '').trim();
      return `${key} - '${grade}'`;
    }).join(' ');
  };

  const candidateName = r => category === 'SHULE' ? r.student_name : (r.student_name || '');
  const candidateNumber = r => r.student_number || r.exam_number || '—';
  const candidatePoints = r => r.points ?? r.total_points ?? '—';

  return <div className="results-table-wrapper necta-results-view">
    <header className="necta-view-heading">
      <h1>{category === 'NECTA' ? 'NATIONAL EXAMINATIONS COUNCIL OF TANZANIA' : tr("SCHOOL EXAMINATION RESULTS", "MATOKEO YA MITIHANI YA SHULE")}</h1>
      <h2>{`${String(centreData?.exam_type || 'CSEE').toUpperCase()} ${centreData?.year || ''} EXAMINATION RESULTS`}</h2>
      <p>{`${centreData?.school_number || school?.registration_number || '—'} ${centreData?.school_name || school?.school_name || 'ShuleHub'}`}</p>
    </header>

    {showSummary && <section className="necta-division-summary">
      <h3>{tr("DIVISION PERFORMANCE SUMMARY", "MUHTASARI WA DIVISION")}</h3>
      <div className="table-scroll"><table className="results-table summary-table">
        <colgroup><col /><col /><col /><col /><col /><col /></colgroup>
        <thead><tr><th>{tr("SEX", "JINSIA")}</th><th>I</th><th>II</th><th>III</th><th>IV</th><th>0</th></tr></thead>
        <tbody>
          <tr><td>F</td><td>{summary.F.I}</td><td>{summary.F.II}</td><td>{summary.F.III}</td><td>{summary.F.IV}</td><td>{summary.F['0']}</td></tr>
          <tr><td>M</td><td>{summary.M.I}</td><td>{summary.M.II}</td><td>{summary.M.III}</td><td>{summary.M.IV}</td><td>{summary.M['0']}</td></tr>
          <tr><td>T</td><td>{total('I')}</td><td>{total('II')}</td><td>{total('III')}</td><td>{total('IV')}</td><td>{total('0')}</td></tr>
        </tbody>
      </table></div>
    </section>}

    <section className="necta-candidates-section">
      <h3>{tr("ORODHA YA MATOKEO (WANAFUNZI)", "CANDIDATE RESULTS")}</h3>
      <div className="table-scroll"><table className="results-table main-table">
        <thead><tr><th>CNO</th><th>{tr("SEX", "JINSIA")}</th><th>AGGT</th><th>DIV</th><th>{tr("DETAILED SUBJECTS", "MASOMO KWA UNDANI")}</th></tr></thead>
        <tbody>{results.map(r => <tr key={r.id || r.student_number || r.exam_number}>
          <td className="candidate-number-name"><strong>{candidateNumber(r)}</strong>{candidateName(r) && <span>{candidateName(r)}</span>}</td>
          <td>{r.sex || '—'}</td>
          <td>{category === 'NECTA' ? candidatePoints(r) : (r.points ?? r.total_points ?? '—')}</td>
          <td>{r.division || '—'}</td>
          <td className="subjects-cell">{subjectText(r.subjects)}</td>
        </tr>)}</tbody>
      </table></div>
    </section>

    {showSummary && <section className="necta-overall-performance">
      <h3>{tr("EXAMINATION CENTRE OVERALL PERFORMANCE", "UTENDAJI WA JUMLA WA KITUO")}</h3>
      <div className="table-scroll"><table className="results-table summary-table"><tbody>
        <tr><th>EXAMINATION CENTRE REGION</th><td>{centreData?.region || '—'}</td></tr>
        <tr><th>{tr("TOTAL REGISTERED CANDIDATES", "JUMLA YA WANAFUNZI WALIOSAJILIWA")}</th><td>{registered}</td></tr>
        <tr><th>{tr("TOTAL PASSED CANDIDATES", "JUMLA YA WALIOFAULU")}</th><td>{passed}</td></tr>
        <tr><th>EXAMINATION CENTRE GPA</th><td>{centreGpa} &nbsp; {overallGrade}</td></tr>
      </tbody></table></div>

      <h3>{tr("EXAMINATION CENTRE DIVISION PERFORMANCE", "UTENDAJI WA DIVISION WA KITUO")}</h3>
      <div className="table-scroll"><table className="results-table summary-table performance-wide-table">
        <thead><tr><th>REGIST</th><th>ABSENT</th><th>SAT</th><th>WITHHELD</th><th>NO-CA</th><th>CLEAN</th><th>DIV I</th><th>DIV II</th><th>DIV III</th><th>DIV IV</th><th>DIV 0</th></tr></thead>
        <tbody><tr><td>{registered}</td><td>{absent}</td><td>{sat}</td><td>—</td><td>—</td><td>{clean}</td><td>{total('I')}</td><td>{total('II')}</td><td>{total('III')}</td><td>{total('IV')}</td><td>{total('0')}</td></tr></tbody>
      </table></div>

      <h3>{tr("EXAMINATION CENTRE SUBJECTS PERFORMANCE", "UTENDAJI WA MASOMO WA KITUO")}</h3>
      <div className="table-scroll"><table className="results-table summary-table subjects-performance-table">
        <thead><tr><th>CODE</th><th>{tr("SUBJECT NAME", "JINA LA SOMO")}</th><th>REG</th><th>SAT</th><th>NO-CA</th><th>W/HD</th><th>CLEAN</th><th>PASS</th><th>GPA</th><th>{tr("COMPETENCY LEVEL", "KIWANGO CHA UMAHIRI")}</th></tr></thead>
        <tbody>{subjectPerformance.map(subject => <tr key={subject.name}>
          <td>{subjectMeta[subject.name]?.code || '—'}</td><td>{subjectMeta[subject.name]?.name || subject.name}</td><td>{subject.reg}</td><td>{subject.sat}</td><td>—</td><td>—</td><td>{subject.clean}</td><td>{subject.pass}</td><td>{subject.gpa}</td><td>{subject.competency}</td>
        </tr>)}</tbody>
      </table></div>
    </section>}
  </div>;
}
export default ResultsTable;
