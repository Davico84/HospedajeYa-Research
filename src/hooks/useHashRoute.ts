import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'establishments' }
  | { name: 'interviews' }
  | { name: 'results' }
  | { name: 'backup' }
  | { name: 'notFound' };

export const paths = {
  home: '/',
  establishments: '/establecimientos',
  interviews: '/entrevistas',
  results: '/resultados',
  backup: '/respaldo',
};

function parse(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/';
  if (path === paths.home) return { name: 'home' };
  if (path === paths.establishments) return { name: 'establishments' };
  if (path === paths.interviews) return { name: 'interviews' };
  if (path === paths.results) return { name: 'results' };
  if (path === paths.backup) return { name: 'backup' };
  return { name: 'notFound' };
}

/** Enrutador mínimo basado en el hash: funciona offline y en cualquier hosting estático. */
export function useHashRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parse(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(path: string, { replace = false } = {}): void {
  if (replace) {
    history.replaceState(null, '', `#${path}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    location.hash = path;
  }
}
