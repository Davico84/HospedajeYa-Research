import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'establishments' }
  | { name: 'establishmentNew' }
  | { name: 'establishmentDetail'; id: string }
  | { name: 'establishmentEdit'; id: string }
  | { name: 'interviews' }
  | { name: 'interviewNew'; establishmentId?: string }
  | { name: 'interviewDetail'; id: string }
  | { name: 'interviewEdit'; id: string }
  | { name: 'observationNew'; establishmentId: string }
  | { name: 'observationEdit'; id: string }
  | { name: 'visitNew'; establishmentId: string }
  | { name: 'visitEdit'; id: string }
  | { name: 'results' }
  | { name: 'backup' }
  | { name: 'notFound' };

export const paths = {
  home: '/',
  establishments: '/establecimientos',
  establishmentNew: '/establecimiento/nuevo',
  establishmentDetail: (id: string) => `/establecimiento/${id}`,
  establishmentEdit: (id: string) => `/establecimiento/${id}/editar`,
  interviews: '/entrevistas',
  interviewNew: (establishmentId?: string) => (establishmentId ? `/entrevista/nueva/${establishmentId}` : '/entrevista/nueva'),
  interviewDetail: (id: string) => `/entrevista/${id}`,
  interviewEdit: (id: string) => `/entrevista/${id}/editar`,
  observationNew: (establishmentId: string) => `/observacion/nueva/${establishmentId}`,
  observationEdit: (id: string) => `/observacion/${id}`,
  visitNew: (establishmentId: string) => `/visita/nueva/${establishmentId}`,
  visitEdit: (id: string) => `/visita/${id}`,
  results: '/resultados',
  backup: '/respaldo',
};

function parse(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/';
  if (path === paths.home) return { name: 'home' };
  if (path === paths.establishments) return { name: 'establishments' };
  if (path === paths.establishmentNew) return { name: 'establishmentNew' };
  if (path === paths.interviews) return { name: 'interviews' };
  if (path === paths.results) return { name: 'results' };
  if (path === paths.backup) return { name: 'backup' };
  const n = /^\/entrevista\/nueva(?:\/([\w-]+))?$/.exec(path);
  if (n) return { name: 'interviewNew', establishmentId: n[1] };
  const on = /^\/observacion\/nueva\/([\w-]+)$/.exec(path);
  if (on?.[1]) return { name: 'observationNew', establishmentId: on[1] };
  const ob = /^\/observacion\/([\w-]+)$/.exec(path);
  if (ob?.[1]) return { name: 'observationEdit', id: ob[1] };
  const vn = /^\/visita\/nueva\/([\w-]+)$/.exec(path);
  if (vn?.[1]) return { name: 'visitNew', establishmentId: vn[1] };
  const vi = /^\/visita\/([\w-]+)$/.exec(path);
  if (vi?.[1]) return { name: 'visitEdit', id: vi[1] };
  const iv = /^\/entrevista\/([\w-]+)(\/editar)?$/.exec(path);
  if (iv?.[1]) return iv[2] ? { name: 'interviewEdit', id: iv[1] } : { name: 'interviewDetail', id: iv[1] };
  const m = /^\/establecimiento\/([\w-]+)(\/editar)?$/.exec(path);
  if (m?.[1]) return m[2] ? { name: 'establishmentEdit', id: m[1] } : { name: 'establishmentDetail', id: m[1] };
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
