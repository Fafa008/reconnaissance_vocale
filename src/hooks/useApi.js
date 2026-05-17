import { useState, useCallback } from 'react';

/**
 * Hook personnalisé pour gérer les appels API
 * Gère les états de chargement, erreur et succès
 */
export const useApi = (apiFunction) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const execute = useCallback(
    async (...args) => {
      setIsLoading(true);
      setError(null);
      setSuccess(false);

      try {
        const result = await apiFunction(...args);
        setData(result);
        setSuccess(true);
        return result;
      } catch (err) {
        const errorMessage = typeof err === 'string' ? err : err.message || 'Une erreur est survenue';
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [apiFunction]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setSuccess(false);
    setIsLoading(false);
  }, []);

  return {
    data,
    isLoading,
    error,
    success,
    execute,
    reset,
  };
};

export default useApi;
