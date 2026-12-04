import { useEffect, useState } from 'react';
import { fetchProtectedImageBlobUrl } from '../services/api/response-utils';

/**
 * Fetches an authenticated image endpoint via apiClient (with Bearer token)
 * and manages its object URL lifecycle cleanly.
 */
export function useProtectedImage(endpoint, enabled = true) {
  const activeEndpoint = enabled && endpoint ? endpoint : null;
  const [result, setResult] = useState({
    endpoint: null,
    url: null,
    error: null,
  });

  useEffect(() => {
    if (!activeEndpoint) {
      return undefined;
    }

    let active = true;
    let objectUrl = null;

    fetchProtectedImageBlobUrl(activeEndpoint)
      .then((createdUrl) => {
        if (!active) {
          URL.revokeObjectURL(createdUrl);
          return;
        }
        objectUrl = createdUrl;
        setResult({ endpoint: activeEndpoint, url: createdUrl, error: null });
      })
      .catch((err) => {
        if (active) {
          setResult({ endpoint: activeEndpoint, url: null, error: err });
        }
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [activeEndpoint]);

  const isMatched = Boolean(activeEndpoint && result.endpoint === activeEndpoint);
  return {
    url: isMatched ? result.url : null,
    isLoading: Boolean(activeEndpoint && !isMatched),
    error: isMatched ? result.error : null,
  };
}

export default useProtectedImage;
