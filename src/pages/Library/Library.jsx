import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useSchoolSite } from '../../context/SchoolSiteContext'
import './Library.css'
import { useLanguage } from '../../i18n/LanguageContext'

export default function Library() {
  const { language } = useLanguage()
  const { school, loading: schoolLoading, error } = useSchoolSite()
  const tr = (sw, en) => language === 'en' ? en : sw
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    if (schoolLoading) return () => { active = false }
    if (!school?.school_id) {
      setResources([])
      setLoading(false)
      return () => { active = false }
    }
    const load = async () => {
      setLoading(true)
      setLoadError('')
      const { data, error: requestError } = await supabase.from('library')
        .select('id,title,title_en,form,subject,subject_en,file_type,file_url,created_at')
        .eq('school_id', school.school_id).eq('is_published', true)
        .order('created_at', { ascending: false }).limit(200)
      if (!active) return
      if (requestError) setLoadError(requestError.message)
      else setResources(data || [])
      setLoading(false)
    }
    void load()
    return () => { active = false }
  }, [school?.school_id, schoolLoading])

  return (
    <section className="library-container">
      <header className="library-hero">
        <div className="library-hero-copy">
          <span className="library-eyebrow">{tr('KITUO CHA KUJIFUNZIA', 'LEARNING HUB')}</span>
          <h1>{tr('Maktaba ya ', 'Library of ')}{school?.school_name || 'ShuleHub'}</h1>
          <p>{tr('Nyenzo za kujifunzia zilizochapishwa na shule hii.', 'Learning resources published by this school.')}</p>
          <div className="library-hero-meta"><span>{resources.length} {tr('nyenzo za shule', 'school resources')}</span></div>
        </div>
        <div className="library-hero-art" aria-hidden="true"><span>📖</span><i>✦</i><b>LEARN</b></div>
      </header>
      {(error || loadError) && <p className="library-empty" role="alert">{error || loadError}</p>}
      {schoolLoading || loading
        ? <div className="library-loading-grid"><div/><div/><div/></div>
        : resources.length === 0
          ? <div className="library-empty"><span>📂</span><h3>{tr('Maktaba bado haina nyenzo', 'The library has no published resources yet')}</h3><p>{tr('Nyenzo zitaonekana hapa baada ya uongozi wa shule kuzichapisha.', 'Resources will appear here after the school administration publishes them.')}</p></div>
          : <div className="library-grid">{resources.map(item => (
            <article key={item.id} className="library-card">
              <div className="library-card-content">
                <span className="library-file-type">{item.file_type || 'FILE'}</span>
                <h2>{language === 'en' ? (item.title_en || item.title) : item.title}</h2>
                <p>{language === 'en' ? (item.subject_en || item.subject || '') : (item.subject || '')}</p>
                <small>{item.form || ''}</small>
                <a href={item.file_url} target="_blank" rel="noreferrer" className="download-btn">{tr('Fungua / Pakua', 'Open / Download')} ↗</a>
              </div>
            </article>
          ))}</div>}
    </section>
  )
}
