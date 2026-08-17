import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aplicacoesService } from '../../services/aplicacoesService';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { AplicacaoTeste } from '../../types';

const statusLabel: Record<string, string> = {
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
  nao_iniciada: 'Não iniciada',
};

const statusVariant: Record<string, 'warning' | 'success' | 'default'> = {
  em_andamento: 'warning',
  concluida: 'success',
  nao_iniciada: 'default',
};

export default function AplicacoesPage() {
  const [aplicacoes, setAplicacoes] = useState<AplicacaoTeste[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroStatus, setFiltroStatus] = useState('');

  useEffect(() => {
    setLoading(true);
    aplicacoesService
      .listar({ status: filtroStatus || undefined })
      .then(setAplicacoes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filtroStatus]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Minhas Avaliações</h1>
          <p className="text-gray-500 mt-1">Testes disponíveis para responder</p>
        </div>
        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Todos</option>
          <option value="nao_iniciada">Não iniciados</option>
          <option value="em_andamento">Em andamento</option>
          <option value="concluida">Concluídos</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Carregando...</div>
      ) : aplicacoes.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Nenhuma avaliação encontrada.</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {aplicacoes.map((ap) => (
            <Card key={ap.id} className="hover:shadow-md transition-shadow">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-gray-800 text-sm leading-snug">
                    {(ap as any).teste_titulo || 'Teste'}
                  </h3>
                  <Badge variant={statusVariant[ap.status] ?? 'default'}>
                    {statusLabel[ap.status] ?? ap.status}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500">
                  Ciclo: {(ap as any).ciclo_nome || '—'}
                </p>
                <div className="flex items-center justify-between mt-2">
                  {ap.status === 'concluida' ? (
                    <Link
                      to={`/aplicacoes/${ap.id}/resultado`}
                      className="text-sm text-indigo-600 font-medium hover:underline"
                    >
                      Ver resultado
                    </Link>
                  ) : (
                    <Link
                      to={`/aplicacoes/${ap.id}/responder`}
                      className="inline-flex items-center px-4 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition"
                    >
                      {ap.status === 'em_andamento' ? 'Continuar' : 'Iniciar'}
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
