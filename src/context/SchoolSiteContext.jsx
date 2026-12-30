import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase, supabaseConfigured } from '../lib/supabase';

const SchoolSiteContext = createContext({
  school: null,
  schools: [],
  loading: true,
  error: '',
  currentLevel: '',
  urlLevel: '',
  hostname: '',
  theme: 'default',
});

const URL_TO_DB_LEVEL = {
  primary: 'primary',
  secondary: 'secondary',
  advance: 'advanced',
};
const VALID_URL_LEVELS = Object.keys(URL_TO_DB_LEVEL);

export function SchoolSiteProvider({ children }) {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resolvedHostname, setResolvedHostname] = useState('');
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const urlParams = new URLSearchParams(window.location.search);
    let testHostname = urlParams.get('test_hostname');
    if (testHostname) {
      try { sessionStorage.setItem('test_hostname', testHostname); } catch {}
    } else {
      try { testHostname = sessionStorage.getItem('test_hostname'); } catch {}
    }

    const hostname = (testHostname || window.location.hostname).toLowerCase().replace(/\.$/, '');
    setResolvedHostname(hostname);

    const isPlatformHost = hostname === 'shulehub.us.ci'
      || hostname === 'www.shulehub.us.ci'
      || (!testHostname && (hostname === 'localhost' || hostname === '127.0.0.1'))
      || hostname.endsWith('.pages.dev');

    if (!supabaseConfigured || isPlatformHost) {
      setLoading(false);
      return () => { active = false; };
    }

    const resolve = async () => {
      try {
        const { data, error: resolveError } = await supabase.rpc('resolve_public_school_site', {
          p_hostname: hostname,
        });
        if (resolveError) throw resolveError;
        const rows = Array.isArray(data) ? data : [];
        if (!rows.length) throw new Error('Tovuti hii haijaunganishwa na shule inayotumika.');
        if (active) {
          setSchools(rows);
          setError('');
        }
      } catch (err) {
        if (active) {
          setSchools([]);
          setError(err instanceof Error ? err.message : 'Imeshindikana kutambua shule ya tovuti hii.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void resolve();
    return () => { active = false; };
  }, []);

  const urlLevel = useMemo(() => {
    const first = location.pathname.split('/').filter(Boolean)[0]?.toLowerCase();
    return VALID_URL_LEVELS.includes(first) ? first : '';
  }, [location.pathname]);

  const dbLevel = urlLevel ? URL_TO_DB_LEVEL[urlLevel] : '';

  const school = useMemo(() => {
    if (!schools.length) return null;
    if (dbLevel) {
      const match = schools.find((item) => item.education_level === dbLevel);
      if (match) return match;
    }
    return schools[0];
  }, [schools, dbLevel]);

  const currentLevel = school?.education_level || '';
  const theme = school?.theme_name || 'default';

  const value = useMemo(
    () => ({ school, schools, loading, error, currentLevel, urlLevel, hostname: resolvedHostname, theme }),
    [school, schools, loading, error, currentLevel, urlLevel, resolvedHostname, theme]
  );

  return <SchoolSiteContext.Provider value={value}>{children}</SchoolSiteContext.Provider>;
}

export function useSchoolSite() {
  return useContext(SchoolSiteContext);
}
