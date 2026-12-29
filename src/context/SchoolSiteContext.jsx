import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, supabaseConfigured } from '../lib/supabase';

const SchoolSiteContext = createContext({
  school: null,
  schools: [],
  loading: true,
  error: '',
});

export function SchoolSiteProvider({ children }) {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const hostname = window.location.hostname.toLowerCase().replace(/\.$/, '');
    const isPlatformHost = hostname === 'shulehub.us.ci'
      || hostname === 'www.shulehub.us.ci'
      || hostname === 'localhost'
      || hostname === '127.0.0.1'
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

  const school = useMemo(() => {
    if (!schools.length) return null;
    const levelFromPath = window.location.pathname.split('/').filter(Boolean)[0]?.toLowerCase();
    return schools.find((item) => item.education_level === levelFromPath) || schools[0];
  }, [schools]);

  const value = useMemo(() => ({ school, schools, loading, error }), [school, schools, loading, error]);
  return <SchoolSiteContext.Provider value={value}>{children}</SchoolSiteContext.Provider>;
}

export function useSchoolSite() {
  return useContext(SchoolSiteContext);
}
