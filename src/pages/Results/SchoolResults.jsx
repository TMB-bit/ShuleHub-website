import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSchoolSite } from '../../context/SchoolSiteContext'
import { useLanguage } from '../../i18n/LanguageContext'
import './Results.css'

export default function SchoolResults() {
  const { language } = useLanguage()
  const { school, loading: schoolLoading, hostname } = useSchoolSite()
  const navigate = useNavigate()
  const tr = (sw, en) => language === 'en' ? en : sw

  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const currentLevel = school?.education_level || ''
  const urlLevel = currentLevel === 'advanced' ? 'advance' : currentLevel

  useEffect(() => {
    let active = true
    if (schoolLoading) return () => { active = false }
    if (!school?.school_id || !hostname) {
      setGroups([])
      return () => { active = false }
    }
    const loadGroups = async () => {
      setLoading(true)
      setError('')
      try {
        const { data, error: rpcErr } = await supabase.rpc('list_public_result_groups', {
          p_hostname: hostname,
        })
        if (rpcErr) throw rpcErr
        const filtered = (data || []).filter(item => !currentLevel || item.level === currentLevel)
        if (active) setGroups(filtered)
      } catch (err) {
        if (active) setError(err.message || tr('Imeshindikana kupakia orodha ya matokeo.', 'Failed to load results list.'))
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadGroups()
    return () => { active = false }
  }, [school?.school_id, currentLevel, schoolLoading, hostname])

  const openGroup = (group) => {
    navigate(`/${urlLevel}/matokeo/view/${group.result_request_id}`)
  }

  return (
    <main className="results-container">
      <header className="results-header-info" style={{ marginBottom: 20, background: '#002b5e', color: 'white', padding: 20, borderRadius: 14 }}>
        <p className="text-xs font-bold uppercase tracking-widest">{tr('MATOKEO YALIYOTANGAZWA', 'PUBLISHED RESULTS')}</p>
        <h1>{school?.school_name || 'ShuleHub'}</h1>
      </header>

      {schoolLoading || loading ? (
        <p>{tr('Inapakia…', 'Loading…')}</p>
      ) : error ? (
        <p className="error-msg" role="alert">{error}</p>
      ) : groups.length === 0 ? null : (
        <div className="results-groups" style={{ display: 'grid', gap: 14 }}>
          {groups.map(group => (
            <button
              key={group.result_request_id}
              onClick={() => openGroup(group)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '18px 20px', background: 'white', border: '1px solid #cbd5e1',
                borderRadius: 12, cursor: 'pointer', textAlign: 'left', width: '100%',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>{group.title}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#002b5e' }}>{group.class_name}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  {group.exam_type} {group.exam_date ? `· ${group.exam_date}` : ''}
                </div>
              </div>
              <div style={{ fontSize: 24, color: '#002b5e' }}>›</div>
            </button>
          ))}
        </div>
      )}
    </main>
  )
}
