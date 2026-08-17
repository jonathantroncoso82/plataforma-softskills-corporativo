import { useState, useEffect, useCallback } from 'react';
import { aplicacoesService } from '../services/aplicacoesService';
import { AplicacaoTeste } from '../types';

export function useAplicacoes(params?: { ciclo_id?: string; status?: string }) {
  const [aplicacoes, setAplicacoes] = useState<AplicacaoTeste[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await aplicacoesService.listar(params);
      setAplicacoes(data);
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Erro ao carregar aplicações');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { aplicacoes, loading, error, recarregar: carregar };
}
