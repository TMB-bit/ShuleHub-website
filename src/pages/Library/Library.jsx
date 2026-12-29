import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import './Library.css';
import { useLanguage } from '../../i18n/LanguageContext';

const getVideoEmbedUrl = (url = '') => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) return 'https://www.youtube.com/embed/' + parsed.pathname.slice(1);
    if (parsed.hostname.includes('youtube.com')) {
      const id = parsed.searchParams.get('v') || parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];
      return id ? 'https://www.youtube.com/embed/' + id : null;
    }
    if (parsed.hostname.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      return id ? 'https://player.vimeo.com/video/' + id : null;
    }
  } catch { return null; }
  return null;
};

const isVideoUrl = (url = '') => /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(url) || !!getVideoEmbedUrl(url);
const isImageUrl = (url = '') => {
  if (!url) return false;
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes('.pdf') || lowerUrl.includes('/pdf')) return false;
  return /\.(png|jpe?g|gif|webp|avif|svg|bmp|tiff?)($|\?)/i.test(lowerUrl);
};

const MediaPreview = ({ url, title = 'Media', fileType = '', tr = (sw, en) => sw }) => {
  if (!url) return null;
  if (fileType.toLowerCase() === 'pdf' || url.toLowerCase().includes('.pdf') || url.toLowerCase().includes('/pdf')) {
    return <div className="library-pdf-preview"><iframe src={url} title={title} /></div>;
  }
  const embedUrl = getVideoEmbedUrl(url);
  if (embedUrl) return <div className="library-video-preview"><iframe src={embedUrl} title={title} allowFullScreen /></div>;
  if (isVideoUrl(url)) return <div className="library-video-preview"><video src={url} controls /></div>;
  if (isImageUrl(url)) return <a className="library-image-preview" href={url} target="_blank" rel="noreferrer"><img src={url} alt={title} loading="lazy" /></a>;
  return <a href={url} target="_blank" rel="noopener noreferrer" className="download-btn" download>{tr("Pakua / Fungua", "Download / Open")}</a>;
};

function Library() {
  const { language } = useLanguage();
  const tr = (sw, en) => language === 'en' ? en : sw;
  const [files, setFiles] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [allForms, setAllForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedForm, setSelectedForm] = useState('Zote');
  const [selectedSubject, setSelectedSubject] = useState('Zote');
  const [fileType, setFileType] = useState('Zote');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const [filesRes, subjectsRes, formsRes] = await Promise.all([
        supabase.from('library').select('*').order('created_at', { ascending: false }),
        supabase.from('subjects').select('*').order('name'),
        supabase.from('forms').select('*').order('name')
      ]);
      if (filesRes.data) setFiles(filesRes.data);
      if (subjectsRes.data) setAllSubjects(subjectsRes.data);
      if (formsRes.data) setAllForms(formsRes.data);
      setLoading(false);
    };
    fetchData();
  }, []);

  const availableSubjects = allSubjects.filter(subject => {
    if (selectedForm === 'Zote') return true;
    return files.some(file => file.form === selectedForm && file.subject === subject.name);
  });

  useEffect(() => {
    if (selectedSubject !== 'Zote' && !availableSubjects.some(sub => sub.name === selectedSubject)) {
      setSelectedSubject('Zote');
    }
  }, [selectedForm, availableSubjects, selectedSubject]);

  const filteredFiles = files.filter(file => {
    const matchForm = selectedForm === 'Zote' || file.form === selectedForm;
    const matchSubject = selectedSubject === 'Zote' || file.subject === selectedSubject;
    const matchType = fileType === 'Zote' || file.file_type === fileType;
    const query = searchTerm.trim().toLocaleLowerCase();
    const matchSearch = !query || [file.title, file.title_en, file.subject, file.subject_en, file.form, file.file_type]
      .some(value => String(value || '').toLocaleLowerCase().includes(query));
    return matchForm && matchSubject && matchType && matchSearch;
  });

  const resetFilters = () => {
    setSelectedForm('Zote');
    setSelectedSubject('Zote');
    setFileType('Zote');
    setSearchTerm('');
  };

  return (
    <section className="library-container">
      <header className="library-hero">
        <div className="library-hero-copy">
          <span className="library-eyebrow">{tr("KITUO CHA KUJIFUNZIA", "LEARNING HUB")}</span>
          <h1>{tr("Maktaba ya Shule", "School Library")}</h1>
          <p>{tr("Maarifa yako, safari yako. Pata notes, mitihani ya zamani, video na nyenzo nyingine za kujifunzia sehemu moja.", "Your knowledge journey starts here. Find notes, past papers, videos and other learning resources in one place.")}</p>
          <div className="library-hero-meta"><span>{tr("📚 Rasilimali za masomo", "📚 Learning resources")}</span><span>{tr("✦ Jifunze wakati wowote", "✦ Learn anytime")}</span></div>
        </div>
        <div className="library-hero-art" aria-hidden="true"><span>📖</span><i>✦</i><b>LEARN</b></div>
      </header>

      <div className="library-section-heading">
        <div><span className="library-eyebrow">{tr("CHAGUA UNACHOHITAJI", "FIND WHAT YOU NEED")}</span><h2>{tr("Rasilimali za kujifunzia", "Learning resources")}</h2></div>
        <span className="library-count">{loading ? tr("Inapakia...", "Loading...") : files.length + tr(" jumla", " total")}</span>
      </div>

      <div className="library-toolbar">
        <label className="library-search">
          <span aria-hidden="true">⌕</span>
          <input type="search" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder={tr("Tafuta somo, kidato au jina la faili...", "Search by subject, form or file name...")} />
        </label>
        <div className="filters">
          <select aria-label={tr("Chagua kidato", "Select a form")} value={selectedForm} onChange={e => setSelectedForm(e.target.value)}>
            <option value="Zote">{tr("Kidato: Vyote", "Form: All")}</option>
            {allForms.map(f => <option key={f.id} value={f.name}>{f.name}</option>)}
          </select>
          <select aria-label={tr("Chagua somo", "Select a subject")} value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
            <option value="Zote">{tr("Somo: Yote", "Subject: All")}</option>
            {availableSubjects.map(s => <option key={s.id} value={s.name}>{language === 'en' ? s.name_en || s.name : s.name}</option>)}
          </select>
          <select aria-label={tr("Chagua aina ya nyenzo", "Select resource type")} value={fileType} onChange={e => setFileType(e.target.value)}>
            <option value="Zote">{tr("Aina: Zote", "Type: All")}</option>
            <option value="Notes">Notes</option>
            <option value="Past Paper">Past Paper</option>
            <option value="VIDEO">Video</option>
            <option value="IMAGE">Picha</option>
          </select>
        </div>
        <button className="library-reset" type="button" onClick={resetFilters}>{tr("Futa vichujio", "Clear filters")}</button>
      </div>

      <div className="library-results-line">
        <span>{loading ? tr("Tafadhali subiri...", "Please wait...") : tr("Inaonyesha ", "Showing ") + filteredFiles.length + tr(" kati ya ", " of ") + files.length + tr(" nyenzo", " resources")}</span>
      </div>

      {loading ? (
        <div className="library-loading-grid"><div /><div /><div /></div>
      ) : filteredFiles.length === 0 ? (
        <div className="library-empty"><span>📂</span><h3>{tr("Hakuna nyenzo zilizopatikana", "No resources found")}</h3><p>{tr("Jaribu kubadilisha maneno ya utafutaji au vichujio ulivyochagua.", "Try changing your search terms or selected filters.")}</p><button type="button" onClick={resetFilters}>{tr("Onyesha nyenzo zote", "Show all resources")}</button></div>
      ) : (
        <div className="file-list">
          {filteredFiles.map(file => (
            <article key={file.id} className="file-card">
              <div className="file-card-top">
                <span className="file-icon">{file.file_type === 'VIDEO' ? '▶' : file.file_type === 'IMAGE' ? '▧' : '▤'}</span>
                <span className="file-type-label">{file.file_type || tr("Nyenzo", "Resource")}</span>
              </div>
              <div className="file-info">
                <h3>{language === 'en' ? file.title_en || file.title : file.title}</h3>
                <div className="file-tags"><span>{file.form || tr("Kidato", "Form")}</span><span>{language === 'en' ? (file.subject_en || file.subject || tr("Somo", "Subject")) : (file.subject || tr("Somo", "Subject"))}</span></div>
              </div>
              {file.file_type === 'VIDEO' || file.file_type === 'IMAGE' || isVideoUrl(file.file_url) || isImageUrl(file.file_url)
                ? <MediaPreview url={file.file_url} title={language === 'en' ? file.title_en || file.title : file.title} fileType={file.file_type} tr={tr} />
                : <a href={file.file_url} target="_blank" rel="noopener noreferrer" className="download-btn" download><span>↓</span> Pakua nyenzo</a>}
            </article>
          ))}
        </div>
      )}
      <footer className="library-note"><span>💡</span><p>{tr("Chagua kidato", "Select a form")} na somo ili kupata nyenzo zinazohusiana na mada unayosoma.</p></footer>
    </section>
  );
}

export default Library;
