import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './App.css';
import Home from './pages/Home/Home';
import About from './pages/About/About';
import Teachers from './pages/Teachers/Teachers';
import TeacherProfile from './pages/Teachers/TeacherProfile';
import Library from './pages/Library/Library';
import Contact from './pages/Contact/Contact';
import Results from './pages/Results/Results';
import ViewResults from './pages/Results/ViewResults';
import Sidebar from './components/Sidebar/Sidebar';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import { useLanguage } from './i18n/LanguageContext';
import { useSchoolSite } from './context/SchoolSiteContext.jsx';

const SITE_URL = typeof window !== 'undefined' ? window.location.origin : '';
const DEFAULT_TITLE = 'ShuleHub | Tovuti rasmi ya shule';
const DEFAULT_DESCRIPTION = 'Tovuti rasmi ya shule inayotumia ShuleHub. Taarifa za shule, walimu, maktaba na matokeo.';

const PAGE_SEO = {
  '/': {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    robots: 'index, follow, max-image-preview:large',
  },
  '/kuhusu': {
    title: 'Kuhusu Shule | Mwisho wa Shamba Secondary School',
    description: 'Fahamu historia, uongozi, dira na taarifa muhimu kuhusu Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga.',
  },
  '/walimu': {
    title: 'Majina na Wasifu wa Walimu | Mwisho wa Shamba Secondary School',
    description: 'Tafuta majina ya walimu wa Mwisho wa Shamba Secondary School, Mombo, Korogwe. Soma wasifu, nafasi na masomo wanayofundisha.',
  },
  '/maktaba': {
    title: 'Maktaba ya Masomo na Mitihani | Mwisho wa Shamba Secondary School',
    description: 'Pata notes, past papers, video na nyenzo za kujifunzia kutoka maktaba ya Mwisho wa Shamba Secondary School.',
  },
  '/mawasiliano': {
    title: 'Mawasiliano | Mwisho wa Shamba Secondary School',
    description: 'Wasiliana na Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga kwa maulizo na taarifa za shule.',
  },
  '/matokeo': {
    title: 'Matokeo ya Kidato cha Pili na Nne | NECTA na Shule - Mwisho wa Shamba',
    description: 'Tafuta matokeo ya Kidato cha Pili (FTNA), Kidato cha Nne (CSEE), na mitihani ya ndani ya Mwisho wa Shamba Secondary School, Mombo, Korogwe.',
  },
};


const PAGE_SEO_EN = {
  '/': {
    title: 'Mwisho wa Shamba Secondary School | Official School Website',
    description: 'Official website of Mwisho wa Shamba Secondary School in Mombo, Korogwe, Tanga, Tanzania. NECTA Centre Number S3375.',
    robots: 'index, follow, max-image-preview:large',
  },
  '/kuhusu': {
    title: 'About the School | Mwisho wa Shamba Secondary School',
    description: 'Learn about the history, leadership, vision and key information of Mwisho wa Shamba Secondary School in Mombo, Korogwe, Tanga.',
  },
  '/walimu': {
    title: 'Teachers and Staff | Mwisho wa Shamba Secondary School',
    description: 'Meet the teachers of Mwisho wa Shamba Secondary School in Mombo, Korogwe, Tanga.',
  },
  '/maktaba': {
    title: 'Learning Resources and Past Papers | Mwisho wa Shamba Secondary School',
    description: 'Access notes, past papers, videos and learning resources from Mwisho wa Shamba Secondary School.',
  },
  '/mawasiliano': {
    title: 'Contact the School | Mwisho wa Shamba Secondary School',
    description: 'Contact Mwisho wa Shamba Secondary School in Mombo, Korogwe, Tanga, Tanzania.',
  },
  '/matokeo': {
    title: 'Examination Results | NECTA and School Results | Mwisho wa Shamba',
    description: 'Find Form Two (FTNA), Form Four (CSEE) and internal school examination results from Mwisho wa Shamba Secondary School.',
  },
};

function setMetaTag(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { language } = useLanguage();
  const { school: resolvedSchool } = useSchoolSite();
  const schoolName = resolvedSchool?.school_name || 'ShuleHub';
  const location = useLocation();
  const isStudentResultView = /^\/matokeo\/(necta|shule)\/view\//.test(location.pathname);

  useEffect(() => {
    const path = location.pathname.replace(/\/$/, '') || '/';
    const page = (language === 'en' ? PAGE_SEO_EN[path] : PAGE_SEO[path]) || (
      /^\/walimu\/[^/]+$/.test(path)
        ? {
            title: language === 'en' ? 'Teacher Profile | Mwisho wa Shamba Secondary School' : 'Wasifu wa Mwalimu | Mwisho wa Shamba Secondary School',
            description: language === 'en' ? 'Teacher information from Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga.' : 'Taarifa za mwalimu wa Mwisho wa Shamba Secondary School, Mombo, Korogwe, Tanga.',
          }
        : null
    );

    // Matokeo ya mwanafunzi ni taarifa binafsi; yasiorodheshwe kwenye injini za utafutaji.
    const pageLabel = page?.title?.split('|')[0]?.trim() || (language === 'en' ? 'Official School Website' : 'Tovuti rasmi ya shule');
    const title = isStudentResultView
      ? (language === 'en' ? `Student Results | ${schoolName}` : `Matokeo ya Mwanafunzi | ${schoolName}`)
      : `${pageLabel.replace(/Mwisho wa Shamba Secondary School/gi, schoolName)} | ${schoolName}`;
    const description = isStudentResultView
      ? (language === 'en' ? `Student results are available through ${schoolName}'s results page.` : `Taarifa za matokeo zinafunguliwa kupitia ukurasa wa matokeo wa ${schoolName}.`)
      : (page?.description || DEFAULT_DESCRIPTION).replace(/Mwisho wa Shamba Secondary School/gi, schoolName);
    const robots = isStudentResultView
      ? 'noindex, nofollow'
      : (page?.robots || 'index, follow, max-image-preview:large');
    const canonical = `${SITE_URL}${path === '/' ? '/' : path}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', robots);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', 'Mwisho wa Shamba Secondary School');
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonical);
    setMetaTag('property', 'og:locale', language === 'en' ? 'en_GB' : 'sw_TZ');
    setMetaTag('property', 'og:image', `${SITE_URL}/logo.png`);
    setMetaTag('name', 'twitter:card', 'summary');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', `${SITE_URL}/logo.png`);

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonical);

    let structuredData = document.head.querySelector('script[data-page-seo="true"]');
    if (isStudentResultView) {
      structuredData?.remove();
    } else {
      if (!structuredData) {
        structuredData = document.createElement('script');
        structuredData.type = 'application/ld+json';
        structuredData.setAttribute('data-page-seo', 'true');
        document.head.appendChild(structuredData);
      }
      structuredData.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: canonical,
        inLanguage: language === 'en' ? 'en' : 'sw',
        isPartOf: { '@type': 'WebSite', name: 'Mwisho wa Shamba Secondary School', url: `${SITE_URL}/` },
      });
    }
  }, [location.pathname, isStudentResultView, language]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <>
      <a className="skip-link" href="#main-content">{language === 'en' ? 'Skip to main content' : 'Ruka kwenye maudhui makuu'}</a>
      <Navbar toggleSidebar={toggleSidebar} showMenu={!isStudentResultView} />
      {!isStudentResultView && <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />}
      <div className={`page-wrapper ${isStudentResultView ? 'results-view-mode' : ''}`}>
        <div className="main-content" id="main-content" tabIndex="-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/kuhusu" element={<About />} />
            <Route path="/walimu" element={<Teachers />} />
            <Route path="/walimu/:id" element={<TeacherProfile />} />
            <Route path="/maktaba" element={<Library />} />
            <Route path="/mawasiliano" element={<Contact />} />
            <Route path="/matokeo" element={<Results />} />
            <Route path="/matokeo/necta/view/:examInfo" element={<ViewResults />} />
            <Route path="/matokeo/shule/view/:examInfo" element={<ViewResults />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </>
  );
}

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setLoading(false), prefersReducedMotion ? 0 : 650);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="intro-screen">
        <img src="/logo.png" alt="Logo" className="logo-loading" />
        <div className="loading-bar-container">
          <div className="loading-bar"></div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
