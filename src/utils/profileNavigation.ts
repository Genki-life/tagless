import { createContext, useEffect, useState } from 'react';

export type ProfilePageRoute = { kind: 'person' | 'post' | 'chat' | 'party'; id: string };
export const OpenProfile = createContext<((name: string) => void) | null>(null);

function readPages(): ProfilePageRoute[] {
  const entry = history.state?.taglessProfilePages;
  if (Array.isArray(entry)) return entry;
  const hash = new URLSearchParams(location.hash.slice(1));
  for (const kind of ['person', 'post', 'chat', 'party'] as const) {
    const id = hash.get(kind);
    if (id) return [{ kind, id }];
  }
  return [];
}

// Keep the source screen mounted. Only pages opened above it participate in this stack.
export function useProfileNavigation() {
  const [pages, setPages] = useState(readPages);
  useEffect(() => {
    const restore = () => setPages(readPages());
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  function push(page: ProfilePageRoute) {
    const current = readPages();
    const last = current[current.length - 1];
    if (last?.kind === page.kind && last.id === page.id) return;
    const next = [...current, page];
    const depth = (history.state?.taglessProfileDepth ?? 0) + 1;
    history.pushState({ ...history.state, taglessProfilePages: next, taglessProfileDepth: depth }, '',
      '#' + new URLSearchParams({ [page.kind]: page.id }));
    setPages(next);
  }

  function back() {
    if (history.state?.taglessProfileDepth) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      setPages([]);
    }
  }

  return { pages, push, back };
}
