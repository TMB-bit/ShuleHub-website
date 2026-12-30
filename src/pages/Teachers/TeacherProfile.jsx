import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSchoolSite } from '../../context/SchoolSiteContext'
import { useLevelLink } from '../../hooks/useLevelLink'
import { useLanguage } from '../../i18n/LanguageContext'
import './Teachers.css'

function setMeta(name, value) {
  let element = document.head.querySelector(`meta[name="${name}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute('name', name)
    document.head.appendChild(element)
  }
  element.setAttribute('content', value)
}

function setProperty(property, value) {
  let element = document.head.querySelector(`meta[property="${property}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute('property', property)
    document.head.appendChild(element)
  }
  element.setAttribute('content', value)
}

export default function TeacherProfile() {
  const { language } = useLanguage()
  const { school, loading: schoolLoading, hostname } = useSchoolSite()
  const levelLink = useLevelLink()
  const { id } = useParams()
  const [teacher, setTeacher] = useState(null)
  const [loading, setLoading] = useState(true)
  const tr = (sw, en) => language === 'en' ? en : sw

  useEffect(() => {
    let active = true
    if (!school || schoolLoading || !id || !hostname) {
      setLoading(!schoolLoading)
      return () => { active = false }
    }
    const load = async () => {
      const { data, error } = await supabase.rpc('list_public_school_teachers', {
        p_hostname: hostname,
      })
      if (!active) return
      const rows = Array.isArray(data) ? data : []
      setTeacher(
        error
          ? null
          : rows.find(item => item.school_id === school.school_id && item.teacher_id === id) || null
      )
      setLoading(false)
    }
    void load()
    return () => { active = false }
  }, [school?.school_id, schoolLoading, id, hostname])

  useEffect(() => {
    if (loading) return
    const schoolName = school?.school_name || 'ShuleHub'
    const name = teacher?.full_name || tr('Mwalimu hakupatikana', 'Teacher not found')
    const title = `${name} | ${schoolName}`
    document.title = title
    setMeta('description', teacher
      ? tr(`Wasifu wa ${name}, mwalimu wa ${schoolName}.`, `Teacher profile for ${name} at ${schoolName}.`)
      : tr('Wasifu wa mwalimu haukupatikana.', 'Teacher profile was not found.'))
    setMeta('robots', teacher ? 'index, follow' : 'noindex, nofollow')
    setProperty('og:site_name', schoolName)
    setProperty('og:title', title)
    setProperty('og:url', window.location.href)
  }, [teacher, loading, school?.school_name, language])

  if (loading) {
    return (
      <div className="teachers-container">
        <p>{tr('Inapakia…', 'Loading…')}</p>
      </div>
    )
  }

  if (!teacher) {
    return (
      <div className="teachers-container">
        <p>{tr('Mwalimu hakupatikana.', 'Teacher not found.')}</p>
        <Link to={levelLink('/walimu')}>{tr('Rudi kwa walimu', 'Back to teachers')}</Link>
      </div>
    )
  }

  return (
    <div className="teacher-profile-container">
      <Link to={levelLink('/walimu')} className="back-btn">
        {tr('← Rudi kwa Walimu', '← Back to Teachers')}
      </Link>
      <div className="profile-card">
        <div className="profile-header">
          <div className="placeholder-img profile-img">
            {teacher.full_name.trim().split(/\s+/).slice(0, 2).map(name => name[0]).join('').toUpperCase()}
          </div>
          <h1>{teacher.full_name}</h1>
          <p className="profile-role">
            {teacher.subjects.length ? teacher.subjects.join(' | ') : tr('Mwalimu', 'Teacher')}
          </p>
        </div>
        <div className="profile-body">
          <h3>{tr('Taarifa za mwalimu', 'Teacher information')}</h3>
          <p>
            {tr(
              'Mwalimu huyu anahusishwa na shule hii kupitia mgawanyo wa masomo na madarasa.',
              'This teacher is associated with this school through subject and class assignments.'
            )}
          </p>
          <p>{school?.school_name}</p>
        </div>
      </div>
    </div>
  )
}
