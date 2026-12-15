import { useState, useEffect, useCallback } from 'react';
import getErrorMessage from '../utils/getErrorMessage';

// Runs a request function on mount (and when deps change), exposing
// loading/error/data plus a refetch for mutations.
export default function useFetch(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const run = useCallback(() => {
    setLoading(true);
    setError('');
    return fn()
      .then((res) => {
        setData(res.data.data);
        return res.data.data;
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
  }, [run]);

  return { data, loading, error, refetch: run, setData };
}
