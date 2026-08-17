import { useState, useEffect, useCallback } from 'react';
import { ciclosService } from '../services/ciclosService';
import { CicloAvaliacao } from '../types';

export function useCiclos(params?: { status?: string }) {
  const [ciclos, setCiclos] = useState<CicloAvaliacao[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ciclosService.listar(params);
      setCiclos(data);
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Erro ao carregar ciclos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { ciclos, loading, error, recarregar: carregar };
}
