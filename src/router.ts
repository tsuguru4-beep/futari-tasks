import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'review' }
  | { name: 'projects' }
  | { name: 'project'; id: string }
  | { name: 'notes' };

function parse(hash: string): Route {
  const m = hash.match(/^#\/p\/([\w-]+)/);
  if (m) return { name: 'project', id: m[1] };
  if (hash.startsWith('#/projects')) return { name: 'projects' };
  if (hash.startsWith('#/review')) return { name: 'review' };
  if (hash.startsWith('#/notes')) return { name: 'notes' };
  return { name: 'home' };
}

export const href = (r: Route) => (r.name === 'project' ? `#/p/${r.id}` : r.name === 'home' ? '#/' : `#/${r.name}`);

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const h = () => {
      setRoute(parse(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  return route;
}
