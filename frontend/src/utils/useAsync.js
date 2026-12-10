import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from './errors';

// Hook para cargar datos de la API con estados de carga y error.
// Uso: const { data, loading, error, reload } = useAsync(() => courtsApi.list(), [dep1, dep2]);
export function useAsync(asyncFn, deps) {
  const [reloadCount, setReloadCount] = useState(0);
  // Cada combinación de dependencias es una "clave" de request distinta
  const key = JSON.stringify([...deps, reloadCount]);
  // Guardamos a qué clave corresponde el resultado: si no coincide con la actual, está cargando
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let active = true; // ignora respuestas viejas si cambian las dependencias o se desmonta
    asyncFn()
      .then((res) => active && setResult({ key, data: res.data, error: null }))
      .catch((err) => active && setResult({ key, data: null, error: getErrorMessage(err) }));
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setReloadCount((n) => n + 1), []);
  const loading = result.key !== key;

  return {
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload,
  };
}
