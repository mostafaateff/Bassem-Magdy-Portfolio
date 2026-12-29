import { useEffect } from 'react';
import { fullName, profile } from '../data/profile';

/** Browser tab title. Without a page name it is the site's own title. */
export function useTitle(page?: string) {
  useEffect(() => {
    document.title = page ? `${page}, ${fullName}` : `${fullName}, ${profile.title}`;
  }, [page]);
}
