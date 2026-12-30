import { useSchoolSite } from '../context/SchoolSiteContext';

export function useLevelLink() {
  const { urlLevel } = useSchoolSite();
  return (path) => {
    if (!urlLevel) return path;
    if (path === '/' || path === '') return `/${urlLevel}`;
    return `/${urlLevel}${path}`;
  };
}
