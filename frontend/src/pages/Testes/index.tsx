import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTestes } from '../../hooks/useTestes';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Teste } from '../../types';

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'danger'> = {
  rascunho: 'warning',
  publicado: 'success',
  arquivado: 'default',
};

export default function TestesPage() {
  const { testes, loading, error, recarregar } = useTestes();
  const [busca, setBusca] = useState('');

  const filtrados = testes.filter(
    (t: Teste) =>
      t.nome.toLowerCase().includes(busca.toLowerCase()) ||
      (t.descricao || '').toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Biblioteca de Testes</h1>
          <p className="text-gray-500 text-sm mt-1">Gerencie os testes de soft skills disponíveis</p>
        </div>
        <Link to="/testes/novo">
          <Button>+ Novo Teste</Button>
        </Link>
      </div>

      <Card>
        <div className="mb-4">
          <input
            type="text"
            placeholder="Buscar testes..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {loading && <p className="text-center text-gray-500 py-8">Carregando...</p>}
        {error && <p className="text-center text-red-500 py-8">{error}</p>}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtrados.length === 0 && (
              <p className="text-gray-400 col-span-3 text-center py-8">Nenhum teste encontrado.</p>
            )}
            {filtrados.map((teste: Teste) => (
              <Link key={teste.id} to={`/testes/${teste.id}`} className="block">
                <div className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition bg-white">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-gray-800 text-base line-clamp-2">{teste.nome}</h3>
                    <Badge variant={statusVariant[teste.status] || 'default'}>
                      {teste.status}
                    </Badge>
                  </div>
                  {teste.descricao && (
                    <p className="text-sm text-gray-500 line-clamp-2 mb-3">{teste.descricao}</p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    {teste.tempo_limite_minutos && (
                      <span>⏱ {teste.tempo_limite_minutos} min</span>
                    )}
                    <span>• {teste.tipo || 'Geral'}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
