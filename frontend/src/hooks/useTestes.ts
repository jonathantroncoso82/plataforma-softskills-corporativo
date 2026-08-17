import { useState, useEffect, useCallback } from 'react';
import { testesService } from '../services/testesService';
import { Teste } from '../types';

export function useTestes(params?: { categoria_id?: string; status?: string }) {
  const [testes, setTestes] = useState<Teste[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await testesService.listar(params);
      setTestes(data);
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Erro ao carregar testes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { testes, loading, error, recarregar: carregar };
}
