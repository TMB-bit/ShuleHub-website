import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import './App.css';
import './styles/themes.css';
import Home from './pages/Home/Home';
import About from './pages/About/About';
import Teachers from './pages/Teachers/Teachers';
import TeacherProfile from './pages/Teachers/TeacherProfile';
import Contact from './pages/Contact/Contact';
import Results from './pages/Results/Results';
import ViewResults from './pages/Results/ViewResults';
import Sidebar from './components/Sidebar/Sidebar';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import { useLanguage } from './i18n/LanguageContext';
import { SchoolSiteProvider, useSchoolSite } from './context/SchoolSiteContext.jsx';
import { useSchoolLogo } from './hooks/useSchoolLogo';

const SITE_URL = typeof window !== 'undefined' ? window.location.origin : '';
const DEFAULT_TITLE = 'ShuleHub | Tovuti rasmi ya shule';
const DEFAULT_DESCRIPTION = 'Tovuti rasmi ya shule inayotumia ShuleHub. Taarifa za shule, walimu, maktaba na matokeo.';

const VALID_LEVELS = ['primary', 'secondary', 'advance'];

function stripLevel(path) {
  const parts = path.split('/').filter(Boolean);
  if (parts.length && VALID_LEVELS.includes(parts[0].toLowerCase())) {
    const rest = parts.slice(1);
    return rest.length ? '/' + rest.join('/') : '/';
  }
  return path;
}

const PAGE_SEO = {
  '/': { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, robots: 'index, follow, max-image-preview:large' },
  '/kuhusu': { title: 'Kuhusu Shule', description: 'Fahamu historia, uongozi, dira na taarifa muhimu kuhusu shule hii.' },
  '/walimu': { title: 'Majina na Wasifu wa Walimu', description: 'Tafuta majina ya walimu wa shule hii na masomo wanayofundisha.' },
  '/mawasiliano': { title: 'Mawasiliano', description: 'Wasiliana na uongozi wa shule kupitia taarifa rasmi za mawasiliano.' },
  '/matokeo': { title: 'Matokeo Yaliyotangazwa', description: 'Tafuta matokeo yaliyothibitishwa na kuchapishwa na shule hii.' },
};

const PAGE_SEO_EN = {
  '/': { title: 'Official School Website', description: 'Official school website powered by ShuleHub. Find school information, teachers, resources, contacts and published results.', robots: 'index, follow, max-image-preview:large' },
  '/kuhusu': { title: 'About the School', description: 'Learn about this school, its leadership, vision and mission.' },
  '/walimu': { title: 'Teachers and Staff', description: 'Meet the teachers of this school and the subjects they teach.' },
  '/mawasiliano': { title: 'Contact the School', description: 'Contact the school using its official contact details.' },
  '/matokeo': { title: 'Published Examination Results', description: 'Search for examination results verified and published by this school.' },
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
  const [introLoading, setIntroLoading] = useState(true);
  const { language } = useLanguage();
  const { school: resolvedSchool, schools, loading, error, hostname, theme } = useSchoolSite();
  const schoolName = resolvedSchool?.school_name || 'ShuleHub';
  const schoolLogo = useSchoolLogo(resolvedSchool?.logo_path);
  const location = useLocation();
  const pathWithoutLevel = stripLevel(location.pathname);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setIntroLoading(false), prefersReducedMotion ? 0 : 650);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (theme) {
      document.body.setAttribute('data-theme', theme);
    }
  }, [theme]);

  useEffect(() => {
    const path = pathWithoutLevel.replace(/\/$/, '') || '/';
    const page = (language === 'en' ? PAGE_SEO_EN[path] : PAGE_SEO[path]) || (
      /^\/walimu\/[^/]+$/.test(path)
        ? {
            title: language === 'en' ? 'Teacher Profile' : 'Wasifu wa Mwalimu',
            description: language === 'en' ? 'Teacher information from this school.' : 'Taarifa za mwalimu wa shule hii.',
          }
        : null
    );
    const pageLabel = page?.title?.split('|')[0]?.trim() || (language === 'en' ? 'Official School Website' : 'Tovuti rasmi ya shule');
    const title = `${pageLabel} | ${schoolName}`;
    const description = page?.description || DEFAULT_DESCRIPTION;
    const robots = page?.robots || 'index, follow, max-image-preview:large';
    const canonical = `${SITE_URL}${location.pathname === '/' ? '/' : location.pathname}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', robots);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', schoolName);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonical);
    setMetaTag('property', 'og:locale', language === 'en' ? 'en_GB' : 'sw_TZ');
    setMetaTag('property', 'og:image', schoolLogo);
    setMetaTag('name', 'twitter:card', 'summary');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', schoolLogo);

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonical);

    let structuredData = document.head.querySelector('script[data-page-seo="true"]');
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
    const iconLinks = document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]');
    iconLinks.forEach(link => { link.href = schoolLogo; });
  }, [location.pathname, language, schoolName, schoolLogo, pathWithoutLevel]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const firstLevel = schools.length > 0
    ? (schools[0].education_level === 'advanced' ? 'advance' : schools[0].education_level)
    : '';

  const levelRoutes = (level) => (
    <>
      <Route path={`/${level}`} element={<Home />} />
      <Route path={`/${level}/kuhusu`} element={<About />} />
      <Route path={`/${level}/walimu`} element={<Teachers />} />
      <Route path={`/${level}/walimu/:id`} element={<TeacherProfile />} />
      <Route path={`/${level}/mawasiliano`} element={<Contact />} />
      <Route path={`/${level}/matokeo`} element={<Results />} />
      <Route path={`/${level}/matokeo/view/:resultRequestId`} element={<ViewResults />} />
    </>
  );

  if (introLoading || loading) {
    return (
      <div className="intro-screen">
        <img src={schoolLogo} alt="ShuleHub" className="logo-loading" />
        <div className="loading-bar-container">
          <div className="loading-bar"></div>
        </div>
      </div>
    );
  }

  if (!resolvedSchool && error && hostname) {
    return (
      <main
        role="alert"
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: '24px',
          background: '#f8fafc',
          color: '#1f2937',
          textAlign: 'center',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <section style={{ maxWidth: '560px' }}>
          <h1>{language === 'en' ? 'This school website is not connected' : 'Tovuti hii bado haijaunganishwa na shule'}</h1>
          <p>
            {language === 'en'
              ? 'The domain below is not linked to an active school website. Please contact the ShuleHub administrator.'
              : 'Domain hii haijaunganishwa na shule inayotumika. Tafadhali wasiliana na msimamizi wa ShuleHub.'}
          </p>
          <p><code>{hostname}</code></p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ marginTop: '12px', padding: '10px 18px', cursor: 'pointer' }}
          >
            {language === 'en' ? 'Try again' : 'Jaribu tena'}
          </button>
        </section>
      </main>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main-content">{language === 'en' ? 'Skip to main content' : 'Ruka kwenye maudhui makuu'}</a>
      <Navbar toggleSidebar={toggleSidebar} showMenu={true} />
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      <div className="page-wrapper">
        <div className="main-content" id="main-content" tabIndex="-1">
          <Routes>
            <Route path="/" element={firstLevel ? <Navigate to={`/${firstLevel}`} replace /> : <Home />} />
            {VALID_LEVELS.map(level => (
              <Route key={level}>
                {levelRoutes(level)}
              </Route>
            ))}
            <Route path="*" element={firstLevel ? <Navigate to={`/${firstLevel}`} replace /> : <Home />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </>
  );
}

function App() {
  return (
    <Router>
      <SchoolSiteProvider>
        <AppContent />
      </SchoolSiteProvider>
    </Router>
  );
}

export default App;
