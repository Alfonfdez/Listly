import { useCallback, useState } from 'react';

export interface ScreenSearch {
  searchActive: boolean;
  query: string;
  setQuery: (query: string) => void;
  openSearch: () => void;
  closeSearch: () => void;
}

export function useScreenSearch(): ScreenSearch {
  const [searchActive, setSearchActive] = useState(false);
  const [query, setQuery] = useState('');

  const openSearch = useCallback(() => setSearchActive(true), []);
  const closeSearch = useCallback(() => {
    setQuery('');
    setSearchActive(false);
  }, []);

  return { searchActive, query, setQuery, openSearch, closeSearch };
}
