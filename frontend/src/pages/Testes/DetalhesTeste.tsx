import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { testesService } from '../../services/testesService';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Teste, Questao } from '../../types';

export default function DetalhesTeste() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [teste, setTeste] = useState<Teste | null>(null);
  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      testesService.buscarPorId(id),
      testesService.listarQuestoes(id),
    ]).then(([t, q]) => {
      setTeste(t);
      setQuestoes(q);
    }).finally(() => setLoading(false));
  }, [id]);

  const handlePublicar = async () => {
    if (!id) return;
    try {
      await testesService.publicar(id);
      setTeste(prev => prev ? { ...prev, status: 'publicado' } : prev);
    } catch (e: any) {
      alert(e?.response?.data?.error || 'Erro ao publicar');
    }
  };

  if (loading) return <div className="flex justify-center py-20 text-gray-500">Carregando...</div>;
  if (!teste) return <div className="text-center py-20 text-gray-500">Teste não encontrado.</div>;

  const statusVariant: Record<string, 'warning' | 'success' | 'danger'> = {
    rascunho: 'warning', publicado: 'success', arquivado: 'danger',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{teste.nome}</h1>
          <p className="text-gray-500 text-sm mt-1">{teste.descricao}</p>
        </div>
        <div className="flex gap-2">
          {teste.status === 'rascunho' && (
            <Button onClick={handlePublicar} variant="primary">Publicar</Button>
          )}
          <Button onClick={() => navigate(`/testes/${id}/editar`)} variant="secondary">Editar</Button>
          <Button onClick={() => navigate('/testes')} variant="ghost">Voltar</Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Status</p>
          <Badge variant={statusVariant[teste.status] || 'default'} className="mt-1 capitalize">{teste.status}</Badge>
        </Card>
        <Card>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Tempo Limite</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{teste.tempo_limite_minutos ? `${teste.tempo_limite_minutos} min` : '—'}</p>
        </Card>
        <Card>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Questões</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{questoes.length}</p>
        </Card>
      </div>

      <Card title="Questões" actions={
        <Link to={`/testes/${id}/questoes/novo`}>
          <Button variant="primary" size="sm">+ Adicionar Questão</Button>
        </Link>
      }>
        {questoes.length === 0 ? (
          <p className="text-center text-gray-400 py-8">Nenhuma questão cadastrada ainda.</p>
        ) : (
          <div className="space-y-4">
            {questoes.map((q, i) => (
              <div key={q.id} className="border border-gray-100 rounded-lg p-4">
                <p className="font-medium text-gray-800">{i + 1}. {q.enunciado}</p>
                <p className="text-xs text-gray-400 mt-1 capitalize">{q.tipo_resposta?.replace('_', ' ')}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
