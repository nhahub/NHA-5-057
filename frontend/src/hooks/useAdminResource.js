import { useCallback, useEffect, useRef, useState } from 'react';

export function getAdminErrorMessage(error) {
  return error?.message || 'The request could not be completed. Please try again.';
}

export default function useAdminResource(request) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const reload = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const result = await request();
      if (currentRequest === requestId.current) setData(result);
      return result;
    } catch (requestError) {
      if (currentRequest === requestId.current) setError(getAdminErrorMessage(requestError));
      return null;
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => { if (active) reload(); });
    return () => { active = false; requestId.current += 1; };
  }, [reload]);

  return { data, setData, loading, error, reload };
}
