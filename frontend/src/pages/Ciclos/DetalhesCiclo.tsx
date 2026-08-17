import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ciclosService } from '../../services/ciclosService';
import { testesService } from '../../services/testesService';
import { CicloAvaliacao, Teste } from '../../types';

export default function DetalhesCiclo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ciclo, setCiclo] = useState<CicloAvaliacao | null>(null);
  const [testesDisponiveis, setTestesDisponiveis] = useState<Teste[]>([]);
  const [testesSelecionados, setTestesSelecionados] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      ciclosService.buscarPorId(id),
      testesService.listar({ status: 'publicado' }),
    ])
      .then(([c, t]) => {
        setCiclo(c);
        setTestesDisponiveis(t);
        const ids = (c.testes || []).map((ct: any) => ct.teste_id || ct.id);
        setTestesSelecionados(ids);
      })
      .catch(() => setErro('Erro ao carregar ciclo'))
      .finally(() => setLoading(false));
  }, [id]);

  function statusVariant(s: string) {
    if (s === 'ativo') return 'success';
    if (s === 'encerrado') return 'danger';
    if (s === 'rascunho') return 'warning';
    return 'default';
  }

  async function handleAtivar() {
    if (!id) return;
    setSalvando(true);
    try {
      await ciclosService.ativar(id);
      setSucesso('Ciclo ativado com sucesso!');
      const c = await ciclosService.buscarPorId(id);
      setCiclo(c);
    } catch {
      setErro('Erro ao ativar ciclo');
    } finally {
      setSalvando(false);
    }
  }

  async function handleEncerrar() {
    if (!id) return;
    setSalvando(true);
    try {
      await ciclosService.encerrar(id);
      setSucesso('Ciclo encerrado!');
      const c = await ciclosService.buscarPorId(id);
      setCiclo(c);
    } catch {
      setErro('Erro ao encerrar ciclo');
    } finally {
      setSalvando(false);
    }
  }

  async function handleAssociarTeste(testeId: string) {
    if (!id) return;
    try {
      await ciclosService.associarTeste(id, testeId);
      setSucesso('Teste associado!');
      setTestesSelecionados(prev => [...prev, testeId]);
    } catch {
      setErro('Erro ao associar teste');
    }
  }

  async function handleRemoverTeste(testeId: string) {
    if (!id) return;
    try {
      await ciclosService.removerTeste(id, testeId);
      setSucesso('Teste removido!');
      setTestesSelecionados(prev => prev.filter(t => t !== testeId));
    } catch {
      setErro('Erro ao remover teste');
    }
  }

  if (loading) return <div className="flex justify-center mt-20 text-gray-500">Carregando...</div>;
  if (!ciclo) return <div className="text-center mt-20 text-red-500">Ciclo não encontrado.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/ciclos" className="text-indigo-600 hover:underline text-sm">← Voltar</Link>
          <h1 className="text-2xl font-bold text-gray-800">{ciclo.nome}</h1>
          <Badge variant={statusVariant(ciclo.status)}>{ciclo.status}</Badge>
        </div>
        <div className="flex gap-2">
          {ciclo.status === 'rascunho' && (
            <>
              <Button variant="outline" onClick={() => navigate(`/ciclos/${id}/editar`)}>Editar</Button>
              <Button onClick={handleAtivar} loading={salvando}>Ativar</Button>
            </>
          )}
          {ciclo.status === 'ativo' && (
            <Button variant="danger" onClick={handleEncerrar} loading={salvando}>Encerrar</Button>
          )}
        </div>
      </div>

      {erro && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{erro}</div>}
      {sucesso && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">{sucesso}</div>}

      <Card title="Informações do Ciclo">
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-xs text-gray-500 uppercase">Descrição</dt>
            <dd className="text-sm text-gray-700 mt-1">{ciclo.descricao || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500 uppercase">Período</dt>
            <dd className="text-sm text-gray-700 mt-1">
              {ciclo.data_inicio ? new Date(ciclo.data_inicio).toLocaleDateString('pt-BR') : '—'}
              {' até '}
              {ciclo.data_fim ? new Date(ciclo.data_fim).toLocaleDateString('pt-BR') : '—'}
            </dd>
          </div>
        </dl>
      </Card>

      <Card title="Testes do Ciclo">
        <div className="space-y-3">
          {testesDisponiveis.length === 0 && (
            <p className="text-gray-500 text-sm">Nenhum teste publicado disponível.</p>
          )}
          {testesDisponiveis.map(t => {
            const associado = testesSelecionados.includes(t.id);
            return (
              <div key={t.id} className="flex items-center justify-between border rounded-lg px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-800">{t.titulo}</p>
                  <p className="text-xs text-gray-500">{t.descricao}</p>
                </div>
                {ciclo.status === 'rascunho' && (
                  associado ? (
                    <Button size="sm" variant="outline" onClick={() => handleRemoverTeste(t.id)}>Remover</Button>
                  ) : (
                    <Button size="sm" onClick={() => handleAssociarTeste(t.id)}>Associar</Button>
                  )
                )}
                {ciclo.status !== 'rascunho' && associado && (
                  <Badge variant="success">Incluído</Badge>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
