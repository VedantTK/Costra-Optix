import { useState, useEffect } from 'react';
import api from '../api/axios';

const useFetch = (url, initialData = null, dependencies = []) => {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get(url);
        if (isMounted) setData(response.data);
      } catch (err) {
        if (isMounted) setError(err.response?.data?.error || err.message || 'Fetch failed');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    if (url) fetchData();
    
    return () => { isMounted = false; };
  }, [url, ...dependencies]);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(url);
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Fetch failed');
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, refetch };
};

export default useFetch;
