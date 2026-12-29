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
import { schoolLogoUrl } from './lib/supabase';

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
    title: 'Kuhusu Shule',
    description: 'Fahamu historia, uongozi, dira na taarifa muhimu kuhusu shule hii.',
  },
  '/walimu': {
    title: 'Majina na Wasifu wa Walimu',
    description: 'Tafuta majina ya walimu wa shule hii na masomo wanayofundisha.',
  },
  '/maktaba': {
    title: 'Maktaba ya Masomo na Mitihani',
    description: 'Pata nyenzo za kujifunzia zilizochapishwa na shule hii.',
  },
  '/mawasiliano': {
    title: 'Mawasiliano',
    description: 'Wasiliana na uongozi wa shule kupitia taarifa rasmi za mawasiliano.',
  },
  '/matokeo': {
    title: 'Matokeo Yaliyotangazwa',
    description: 'Tafuta matokeo yaliyothibitishwa na kuchapishwa na shule hii.',
  },
};


const PAGE_SEO_EN = {
  '/': {
    title: 'Official School Website',
    description: 'Official school website powered by ShuleHub. Find school information, teachers, resources, contacts and published results.',
    robots: 'index, follow, max-image-preview:large',
  },
  '/kuhusu': {
    title: 'About the School',
    description: 'Learn about this school, its leadership, vision and mission.',
  },
  '/walimu': {
    title: 'Teachers and Staff',
    description: 'Meet the teachers of this school and the subjects they teach.',
  },
  '/maktaba': {
    title: 'Learning Resources',
    description: 'Access learning resources published by this school.',
  },
  '/mawasiliano': {
    title: 'Contact the School',
    description: 'Contact the school using its official contact details.',
  },
  '/matokeo': {
    title: 'Published Examination Results',
    description: 'Search for examination results verified and published by this school.',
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
  const schoolLogo = schoolLogoUrl(resolvedSchool?.logo_path);
  const location = useLocation();
  const isStudentResultView = /^\/matokeo\/(necta|shule)\/view\//.test(location.pathname);

  useEffect(() => {
    const path = location.pathname.replace(/\/$/, '') || '/';
    const page = (language === 'en' ? PAGE_SEO_EN[path] : PAGE_SEO[path]) || (
      /^\/walimu\/[^/]+$/.test(path)
        ? {
            title: language === 'en' ? 'Teacher Profile' : 'Wasifu wa Mwalimu',
            description: language === 'en' ? 'Teacher information from this school.' : 'Taarifa za mwalimu wa shule hii.',
          }
        : null
    );

    // Matokeo ya mwanafunzi ni taarifa binafsi; yasiorodheshwe kwenye injini za utafutaji.
    const pageLabel = page?.title?.split('|')[0]?.trim() || (language === 'en' ? 'Official School Website' : 'Tovuti rasmi ya shule');
    const title = isStudentResultView
      ? (language === 'en' ? `Student Results | ${schoolName}` : `Matokeo ya Mwanafunzi | ${schoolName}`)
      : `${pageLabel} | ${schoolName}`;
    const description = isStudentResultView
      ? (language === 'en' ? `Student results are available through ${schoolName}'s results page.` : `Taarifa za matokeo zinafunguliwa kupitia ukurasa wa matokeo wa ${schoolName}.`)
      : (page?.description || DEFAULT_DESCRIPTION);
    const robots = isStudentResultView
      ? 'noindex, nofollow'
      : (page?.robots || 'index, follow, max-image-preview:large');
    const canonical = `${SITE_URL}${path === '/' ? '/' : path}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', robots);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', schoolName);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonical);
    setMetaTag('property', 'og:locale', language === 'en' ? 'en_GB' : 'sw_TZ');
    setMetaTag('property', 'og:image', new URL(schoolLogo, SITE_URL).toString());
    setMetaTag('name', 'twitter:card', 'summary');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', new URL(schoolLogo, SITE_URL).toString());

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
        isPartOf: { '@type': 'WebSite', name: schoolName, url: `${SITE_URL}/` },
      });
    }
    const iconLinks = document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]');
    iconLinks.forEach(link => { link.href = schoolLogo; });
  }, [location.pathname, isStudentResultView, language, schoolName, schoolLogo]);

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
        <img src="/shulehub-logo.jpg" alt="ShuleHub" className="logo-loading" />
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
