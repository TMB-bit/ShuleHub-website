import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useSchoolSite } from '../../context/SchoolSiteContext'
import { useLanguage } from '../../i18n/LanguageContext'
import './Results.css'

type ResultRow = {
  school_id: string
  school_name: string
  student_name: string
  exam_title: string
  exam_type: string
  exam_date: string | null
  subject_name: string
  marks: number
  max_marks: number
  grade: string | null
}

export default function SchoolResults() {
  const { language } = useLanguage()
  const { school, loading: schoolLoading, error: schoolError } = useSchoolSite()
  const tr = (sw: string, en: string) => language === 'en' ? en : sw
  const [studentNumber, setStudentNumber] = useState('')
  const [rows, setRows] = useState<ResultRow[]>([])
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function search(event: React.FormEvent) {
    event.preventDefault()
    const number = studentNumber.trim()
    if (!number) {
      setError(tr('Weka namba ya mwanafunzi.', 'Enter the student number.'))
      return
    }
    if (!school) {
      setError(schoolError || tr('Tovuti hii haijaunganishwa na shule.', 'This website is not linked to a school.'))
      return
    }
    setLoading(true)
    setError('')
    setSearched(false)
    setRows([])
    try {
      const { data, error: requestError } = await supabase.rpc('lookup_public_school_result', {
        p_hostname: window.location.hostname,
        p_student_number: number,
      })
      if (requestError) throw requestError
      const result = (Array.isArray(data) ? data : []) as ResultRow[]
      const tenantRows = result.filter(item => item.school_id === school.school_id)
      setRows(tenantRows)
      setSearched(true)
      if (!tenantRows.length) setError(tr('Hakuna matokeo yaliyotangazwa yaliyopatikana kwa namba hii.', 'No published results were found for this student number.'))
    } catch (err) {
      setError(err instanceof Error ? err.message : tr('Imeshindikana kutafuta matokeo.', 'Unable to search results.'))
    } finally {
      setLoading(false)
    }
  }

  const grouped = rows.reduce<Record<string, ResultRow[]>>((result, row) => {
    const key = row.exam_title + '|' + (row.exam_date || '')
    if (!result[key]) result[key] = []
    result[key].push(row)
    return result
  }, {})

  return (
    <main className="results-container">
      <header className="results-header-info" style={{ marginBottom: 20, background: '#002b5e', color: 'white', padding: 20, borderRadius: 14 }}>
        <p className="text-xs font-bold uppercase tracking-widest">{tr('MATOKEO YALIYOTANGAZWA', 'PUBLISHED RESULTS')}</p>
        <h1>{school?.school_name || 'ShuleHub'}</h1>
        <p>{tr('Tafuta matokeo yaliyothibitishwa na kuchapishwa na shule.', 'Search results verified and published by the school.')}</p>
      </header>
      {schoolLoading ? <p>{tr('Inapakia taarifa za shule…', 'Loading school information…')}</p>
        : !school ? <div className="error-msg" role="alert">{schoolError || tr('Tovuti hii haijaunganishwa na shule.', 'This website is not linked to a school.')}</div>
        : <>
          <form onSubmit={search} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end' }}>
            <label style={{ flex: '1 1 260px' }}>
              {tr('Namba ya mwanafunzi', 'Student number')}
              <input value={studentNumber} onChange={event => setStudentNumber(event.target.value)} autoComplete="off" required
                placeholder={tr('Weka namba uliyopewa na shule', 'Enter the student number provided by the school')}
                style={{ display: 'block', width: '100%', marginTop: 8, padding: 12, border: '1px solid #cbd5e1', borderRadius: 10 }}/>
            </label>
            <button type="submit" disabled={loading} style={{ padding: '13px 22px', border: 0, borderRadius: 10, background: '#075bb5', color: 'white', fontWeight: 700, opacity: loading ? .6 : 1 }}>
              {loading ? tr('Inatafuta…', 'Searching…') : tr('Tafuta matokeo', 'Search results')}
            </button>
          </form>
          {error && <p className="error-msg" role="alert" style={{ marginTop: 16 }}>{error}</p>}
          {searched && rows.length > 0 && <section style={{ marginTop: 24 }}>
            <div style={{ marginBottom: 14 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>{rows[0].student_name}</h2>
              <p style={{ color: '#64748b' }}>{rows.length} {tr('masomo yaliyotangazwa', 'published subjects')}</p>
            </div>
            <div style={{ display: 'grid', gap: 18 }}>
              {Object.entries(grouped).map(([key, items]) => {
                const [examTitle, examDate] = key.split('|')
                const total = items.reduce((sum, item) => sum + Number(item.marks || 0), 0)
                const max = items.reduce((sum, item) => sum + Number(item.max_marks || 0), 0)
                return <article key={key} style={{ overflow: 'hidden', border: '1px solid #e2e8f0', borderRadius: 14, background: 'white' }}>
                  <header style={{ padding: 16, background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontWeight: 800 }}>{examTitle}</h3>
                    <p style={{ color: '#64748b', fontSize: 13 }}>{examDate || tr('Tarehe haijawekwa', 'Date not specified')} · {items[0].exam_type}</p>
                  </header>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', minWidth: 460, textAlign: 'left', borderCollapse: 'collapse' }}>
                      <thead><tr style={{ color: '#64748b', fontSize: 12, background: '#fff' }}><th style={{ padding: 12 }}>{tr('Somo', 'Subject')}</th><th style={{ padding: 12 }}>{tr('Alama', 'Marks')}</th><th style={{ padding: 12 }}>{tr('Daraja', 'Grade')}</th></tr></thead>
                      <tbody>{items.map((item,index)=><tr key={index} style={{ borderTop: '1px solid #f1f5f9' }}><td style={{ padding: 12 }}>{item.subject_name}</td><td style={{ padding: 12 }}>{item.marks} / {item.max_marks}</td><td style={{ padding: 12, fontWeight: 800 }}>{item.grade || '—'}</td></tr>)}</tbody>
                    </table>
                  </div>
                  <footer style={{ display: 'flex', justifyContent: 'space-between', padding: 14, background: '#f8fafc', fontWeight: 700 }}>
                    <span>{tr('Jumla ya alama', 'Total marks')}</span><span>{total} / {max}</span>
                  </footer>
                </article>
              })}
            </div>
          </section>}
        </>}
    </main>
  )
}
