import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSchoolSite } from '../../context/SchoolSiteContext'
import { useLanguage } from '../../i18n/LanguageContext'
import './Results.css'

function primaryGradeLabel(avg) {
  if (avg >= 80) return 'Daraja A (Bora Sana)'
  if (avg >= 60) return 'Daraja B (Nzuri Sana)'
  if (avg >= 40) return 'Daraja C (Nzuri)'
  if (avg >= 20) return 'Daraja D (Inaridhisha)'
  return 'Daraja E (Hafifu)'
}

export default function ViewResults() {
  const { resultRequestId } = useParams()
  const { language } = useLanguage()
  const { school, hostname } = useSchoolSite()
  const tr = (sw, en) => language === 'en' ? en : sw

  const [students, setStudents] = useState([])
  const [summaryRows, setSummaryRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)

  const currentLevel = school?.education_level || ''
  const urlLevel = currentLevel === 'advanced' ? 'advance' : currentLevel
  const isPrimary = currentLevel === 'primary'
  const isAdvanced = currentLevel === 'advanced'

  useEffect(() => {
    let active = true
    const load = async () => {
      if (!hostname) return
      setLoading(true)
      setError('')
      try {
        const [studentsRes, summaryRes] = await Promise.all([
          supabase.rpc('list_public_result_students_full', {
            p_hostname: hostname,
            p_result_request_id: resultRequestId,
            p_level: currentLevel || 'secondary',
          }),
          supabase.rpc('get_public_result_summary', {
            p_hostname: hostname,
            p_result_request_id: resultRequestId,
            p_level: currentLevel || 'secondary',
          }),
        ])
        if (studentsRes.error) throw studentsRes.error
        if (summaryRes.error) throw summaryRes.error
        if (active) {
          setStudents(studentsRes.data || [])
          setSummaryRows(summaryRes.data || [])
        }
      } catch (err) {
        if (active) setError(err.message || tr('Imeshindikana kupakia matokeo.', 'Failed to load results.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    if (resultRequestId) void load()
    return () => { active = false }
  }, [resultRequestId, currentLevel, hostname])

  const schoolAverage = summaryRows[0]?.school_average ?? null
  const analyzedCount = summaryRows[0]?.analyzed_count ?? 0

  const summaryMap = {}
  summaryRows.forEach(row => {
    if (!summaryMap[row.sex]) summaryMap[row.sex] = {}
    summaryMap[row.sex][row.category] = Number(row.student_count || 0)
  })

  const primaryCategories = ['A', 'B', 'C', 'D', 'E']
  const secCategories = ['I', 'II', 'III', 'IV', '0']

  if (loading) return <main className="results-container"><p>{tr('Inapakia…', 'Loading…')}</p></main>
  if (error) return <main className="results-container"><p className="error-msg" role="alert">{error}</p></main>

  return (
    <main className="results-container">
      <Link to={`/${urlLevel}/matokeo`} className="back-btn" style={{ display: 'inline-block', marginBottom: 16 }}>
        ← {tr('Rudi kwenye orodha ya matokeo', 'Back to results list')}
      </Link>

      <header className="results-header-info" style={{ marginBottom: 16, background: '#002b5e', color: 'white', padding: 16, borderRadius: 12 }}>
        <p style={{ fontSize: 11, letterSpacing: 1.5, fontWeight: 800, opacity: 0.85 }}>
          {tr('MATOKEO YALIYOTANGAZWA', 'PUBLISHED RESULTS')}
        </p>
        <h2 style={{ fontSize: 20, fontWeight: 800 }}>{school?.school_name}</h2>
      </header>

      {isPrimary ? (
        <>
          <section style={{ marginBottom: 16, background: '#e8f5e9', padding: 14, borderRadius: 10, border: '1px solid #a5d6a7' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1b5e20' }}>
              WALIOFANYA MTIHANI: {analyzedCount} · WASTANI WA SHULE: {schoolAverage ?? 0}% · {primaryGradeLabel(schoolAverage ?? 0)}
            </div>
          </section>

          <section style={{ marginBottom: 18, overflowX: 'auto' }}>
            <h3 style={{ fontSize: 13, fontWeight: 800, textTransform: 'uppercase', marginBottom: 8, color: '#002b5e' }}>
              MADARAJA YA UFAULU WA JUMLA
            </h3>
            <table style={{ borderCollapse: 'collapse', fontSize: 12, background: '#fff', border: '1px solid #94a3b8', minWidth: 360 }}>
              <thead>
                <tr style={{ background: '#f1f5f9' }}>
                  <th style={{ padding: '4px 10px', border: '1px solid #94a3b8' }}>JINSI</th>
                  {primaryCategories.map(g => <th key={g} style={{ padding: '4px 10px', border: '1px solid #94a3b8' }}>{g}</th>)}
                </tr>
              </thead>
              <tbody>
                {['F', 'M', 'T'].map(sex => (
                  <tr key={sex}>
                    <td style={{ padding: '4px 10px', border: '1px solid #94a3b8', fontWeight: 700 }}>
                      {sex === 'F' ? 'WAS' : sex === 'M' ? 'WAV' : 'JUMLA'}
                    </td>
                    {primaryCategories.map(k => (
                      <td key={k} style={{ padding: '4px 10px', border: '1px solid #94a3b8', textAlign: 'center' }}>
                        {summaryMap[sex]?.[k] || 0}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      ) : (
        <section style={{ marginBottom: 18, overflowX: 'auto' }}>
          <h3 style={{ fontSize: 13, fontWeight: 800, textTransform: 'uppercase', marginBottom: 8, color: '#002b5e' }}>
            DIVISION PERFORMANCE SUMMARY
          </h3>
          <table style={{ borderCollapse: 'collapse', fontSize: 12, background: '#fff', border: '1px solid #94a3b8', minWidth: 360 }}>
            <thead>
              <tr style={{ background: '#f1f5f9' }}>
                <th style={{ padding: '4px 10px', border: '1px solid #94a3b8' }}>SEX</th>
                {secCategories.map(d => <th key={d} style={{ padding: '4px 10px', border: '1px solid #94a3b8' }}>{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {['F', 'M', 'T'].map(sex => (
                <tr key={sex}>
                  <td style={{ padding: '4px 10px', border: '1px solid #94a3b8', fontWeight: 700 }}>{sex}</td>
                  {secCategories.map(k => (
                    <td key={k} style={{ padding: '4px 10px', border: '1px solid #94a3b8', textAlign: 'center' }}>
                      {summaryMap[sex]?.[k] || 0}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {isAdvanced && (
            <p style={{ marginTop: 8, fontSize: 11, color: '#64748b' }}>
              * Masomo yenye alama ya nyota hayajahesabiwa kwenye Division (Subsidiary / Nyongeza).
            </p>
          )}
        </section>
      )}

      {students.length === 0 ? null : (
        <div style={{ overflowX: 'auto', border: '1px solid #94a3b8' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, background: '#fff' }}>
            <thead>
              <tr style={{ background: '#e2e8f0', fontWeight: 800, color: '#002b5e' }}>
                <th style={{ padding: '6px 8px', border: '1px solid #94a3b8', textAlign: 'left' }}>CNO</th>
                <th style={{ padding: '6px 8px', border: '1px solid #94a3b8' }}>SEX</th>
                {isPrimary ? (
                  <>
                    <th style={{ padding: '6px 8px', border: '1px solid #94a3b8', textAlign: 'left' }}>SUBJECTS</th>
                    <th style={{ padding: '6px 8px', border: '1px solid #94a3b8' }}>GRADE</th>
                  </>
                ) : (
                  <>
                    <th style={{ padding: '6px 8px', border: '1px solid #94a3b8' }}>AGGT</th>
                    <th style={{ padding: '6px 8px', border: '1px solid #94a3b8' }}>DIV</th>
                    <th style={{ padding: '6px 8px', border: '1px solid #94a3b8', textAlign: 'left' }}>DETAILED SUBJECTS</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {students.map((st) => (
                <tr key={st.student_id} onClick={() => setSelectedStudent(st)} style={{ borderTop: '1px solid #cbd5e1', cursor: 'pointer' }}>
                  <td style={{ padding: '4px 8px', border: '1px solid #cbd5e1', fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {st.student_number}
                  </td>
                  <td style={{ padding: '4px 8px', border: '1px solid #cbd5e1', textAlign: 'center' }}>{st.sex}</td>
                  {isPrimary ? (
                    <>
                      <td style={{ padding: '4px 8px', border: '1px solid #cbd5e1', fontFamily: 'monospace', fontSize: 10 }}>
                        {st.is_absent ? 'ABSENT' : st.subjects_detail}
                      </td>
                      <td style={{ padding: '4px 8px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 700 }}>
                        {st.is_absent ? 'ABS' : st.grade}
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '4px 8px', border: '1px solid #cbd5e1', textAlign: 'center', width: 50 }}>
                        {st.is_absent ? '-' : st.points}
                      </td>
                      <td style={{ padding: '4px 8px', border: '1px solid #cbd5e1', textAlign: 'center', fontWeight: 700 }}>
                        {st.is_absent ? 'ABS' : st.division}
                      </td>
                      <td style={{ padding: '4px 8px', border: '1px solid #cbd5e1', fontFamily: 'monospace', fontSize: 10 }}>
                        {st.subjects_detail}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedStudent && (
        <div onClick={() => setSelectedStudent(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'grid', placeItems: 'center', zIndex: 2000, padding: 16 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 14, padding: 20, maxWidth: 480, width: '100%', fontFamily: 'Georgia, serif' }}>
            <div style={{ borderBottom: '2px solid #002b5e', paddingBottom: 10, marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }}>TAARIFA ZA MWANAFUNZI</div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: '#002b5e', margin: '4px 0' }}>{selectedStudent.student_name}</h3>
              <p style={{ fontSize: 13, color: '#64748b' }}>CNO: <strong>{selectedStudent.student_number}</strong> · SEX: <strong>{selectedStudent.sex}</strong></p>
            </div>
            <p style={{ fontSize: 14, marginBottom: 6 }}><strong>Jumla ya Alama:</strong> {selectedStudent.total_marks} / {selectedStudent.max_marks} ({selectedStudent.average_percent}%)</p>
            {!isPrimary && (
              <p style={{ fontSize: 14, marginBottom: 6 }}><strong>Pointi (Best):</strong> {selectedStudent.points}</p>
            )}
            <p style={{ fontSize: 14, marginBottom: 12 }}>
              <strong>{isPrimary ? 'Daraja (Grade):' : 'Daraja (Division):'}</strong> {selectedStudent.is_absent ? 'ABS' : (isPrimary ? selectedStudent.grade : selectedStudent.division)}
            </p>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 10, fontFamily: 'monospace', fontSize: 13 }}>
              {selectedStudent.subjects_detail}
            </div>
            <button onClick={() => setSelectedStudent(null)} style={{ marginTop: 16, width: '100%', padding: 10, border: 0, borderRadius: 8, background: '#002b5e', color: 'white', fontWeight: 700 }}>Funga</button>
          </div>
        </div>
      )}
    </main>
  )
}
