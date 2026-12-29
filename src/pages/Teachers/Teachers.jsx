import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSchoolSite } from '../../context/SchoolSiteContext'
import { useLanguage } from '../../i18n/LanguageContext'
import './Teachers.css'

type PublicTeacher = { school_id: string; teacher_id: string; full_name: string; subjects: string[] }

export default function Teachers() {
  const { language } = useLanguage()
  const { school, loading: schoolLoading, error: schoolError } = useSchoolSite()
  const tr = (sw: string, en: string) => language === 'en' ? en : sw
  const [teachers, setTeachers] = useState<PublicTeacher[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!school || schoolLoading) {
      setLoading(!schoolError)
      return () => { active = false }
    }
    const load = async () => {
      setLoading(true)
      setError('')
      const { data, error: requestError } = await supabase.rpc('list_public_school_teachers', {
        p_hostname: window.location.hostname,
      })
      if (!active) return
      if (requestError) setError(requestError.message)
      else setTeachers(((Array.isArray(data) ? data : []) as PublicTeacher[]).filter(item => item.school_id === school.school_id))
      setLoading(false)
    }
    void load()
    return () => { active = false }
  }, [school?.school_id, schoolLoading, schoolError])

  if (schoolLoading || loading) return <div className="teachers-container"><h1>{tr('Walimu wa shule', 'School teachers')}</h1><div className="skeleton skeleton-list"/><div className="skeleton skeleton-list"/></div>

  return (
    <div className="teachers-container">
      <h1>{tr('Walimu wa ', 'Teachers of ')}{school?.school_name || 'ShuleHub'}</h1>
      <h2>{tr('Orodha ya walimu', 'Teacher directory')}</h2>
      {error && <p className="empty-msg" role="alert">{error}</p>}
      {!school && <p className="empty-msg">{schoolError || tr('Tovuti hii haijaunganishwa na shule.', 'This website is not linked to a school.')}</p>}
      {school && !error && teachers.length === 0 && <p className="empty-msg">{tr('Hakuna walimu waliowekwa kwa sasa.', 'No teachers have been added yet.')}</p>}
      {teachers.length > 0 && <div className="teachers-list">
        {teachers.map(teacher => (
          <Link to={`/walimu/${teacher.teacher_id}`} key={teacher.teacher_id} className="teacher-item">
            <div className="teacher-image"><div className="placeholder-img">{teacher.full_name.trim().split(/\s+/).slice(0,2).map(name=>name[0]).join('').toUpperCase()}</div></div>
            <div className="teacher-info"><h3>{teacher.full_name}</h3><p className="teacher-role">{teacher.subjects.length ? teacher.subjects.join(' · ') : tr('Mwalimu', 'Teacher')}</p><p className="teacher-bio">{tr('Angalia taarifa za mwalimu huyu.', 'View this teacher profile.')}</p></div>
          </Link>
        ))}
      </div>}
    </div>
  )
}
