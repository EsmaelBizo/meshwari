import { useEffect, useState } from 'react';
import { fetchProtectedImageBlobUrl } from '../services/api/response-utils';

/**
 * Fetches an authenticated image endpoint via apiClient (with Bearer token)
 * and manages its object URL lifecycle cleanly.
 */
export function useProtectedImage(endpoint, enabled = true) {
  const [url, setUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!endpoint || !enabled) {
      setUrl(null);
      return undefined;
    }

    let active = true;
    let objectUrl = null;
    setIsLoading(true);
    setError(null);

    fetchProtectedImageBlobUrl(endpoint)
      .then((createdUrl) => {
        if (!active) {
          URL.revokeObjectURL(createdUrl);
          return;
        }
        objectUrl = createdUrl;
        setUrl(createdUrl);
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [endpoint, enabled]);

  return { url, isLoading, error };
}

export default useProtectedImage;
