import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCiclos } from '../../hooks/useCiclos';
import { ciclosService } from '../../services/ciclosService';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CicloAvaliacao } from '../../types';

const statusBadge: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  rascunho: 'default',
  ativo: 'success',
  encerrado: 'danger',
};

const statusLabel: Record<string, string> = {
  rascunho: 'Rascunho',
  ativo: 'Ativo',
  encerrado: 'Encerrado',
};

export default function CiclosPage() {
  const { ciclos, loading, error, recarregar } = useCiclos();
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function handleAtivar(id: string) {
    setActionLoading(id);
    try {
      await ciclosService.ativar(id);
      recarregar();
    } catch (e: any) {
      alert(e?.response?.data?.error || 'Erro ao ativar ciclo');
    } finally {
      setActionLoading(null);
    }
  }

  async function handleEncerrar(id: string) {
    if (!confirm('Encerrar este ciclo?')) return;
    setActionLoading(id);
    try {
      await ciclosService.encerrar(id);
      recarregar();
    } catch (e: any) {
      alert(e?.response?.data?.error || 'Erro ao encerrar ciclo');
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ciclos de Avaliação</h1>
          <p className="text-gray-500 text-sm mt-1">Gerencie os ciclos de testes da organização</p>
        </div>
        <Link to="/ciclos/novo">
          <Button variant="primary">+ Novo Ciclo</Button>
        </Link>
      </div>

      {loading && <p className="text-gray-500">Carregando...</p>}
      {error && <p className="text-red-500">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ciclos.map((ciclo: CicloAvaliacao) => (
          <Card key={ciclo.id} className="hover:shadow-md transition">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-gray-800 flex-1">{ciclo.nome}</h3>
                <Badge variant={statusBadge[ciclo.status] || 'default'}>
                  {statusLabel[ciclo.status] || ciclo.status}
                </Badge>
              </div>
              {ciclo.descricao && (
                <p className="text-sm text-gray-500 line-clamp-2">{ciclo.descricao}</p>
              )}
              <div className="text-xs text-gray-400 space-y-1">
                {ciclo.data_inicio && (
                  <p>Início: {new Date(ciclo.data_inicio).toLocaleDateString('pt-BR')}</p>
                )}
                {ciclo.data_fim && (
                  <p>Fim: {new Date(ciclo.data_fim).toLocaleDateString('pt-BR')}</p>
                )}
              </div>
              <div className="flex gap-2 pt-2">
                <Link to={`/ciclos/${ciclo.id}`} className="flex-1">
                  <Button variant="ghost" className="w-full text-xs">Detalhes</Button>
                </Link>
                {ciclo.status === 'rascunho' && (
                  <Button
                    variant="primary"
                    className="flex-1 text-xs"
                    onClick={() => handleAtivar(ciclo.id)}
                    disabled={actionLoading === ciclo.id}
                  >
                    Ativar
                  </Button>
                )}
                {ciclo.status === 'ativo' && (
                  <Button
                    variant="danger"
                    className="flex-1 text-xs"
                    onClick={() => handleEncerrar(ciclo.id)}
                    disabled={actionLoading === ciclo.id}
                  >
                    Encerrar
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
        {!loading && ciclos.length === 0 && (
          <div className="col-span-3 text-center py-12 text-gray-400">
            Nenhum ciclo encontrado. Crie o primeiro ciclo de avaliação.
          </div>
        )}
      </div>
    </div>
  );
}
