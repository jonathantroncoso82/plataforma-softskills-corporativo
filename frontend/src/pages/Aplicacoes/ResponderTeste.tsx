import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { aplicacoesService } from '../../services/aplicacoesService';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

interface Questao {
  id: string;
  enunciado: string;
  tipo: string;
  ordem: number;
  opcoes: Array<{ id: string; texto: string; valor: number }>;
}

interface AplicacaoDetalhe {
  id: string;
  status: string;
  teste: { titulo: string; descricao: string };
  questoes: Questao[];
  respostas: Array<{ questao_id: string; opcao_resposta_id?: string; resposta_texto?: string }>;
}

export default function ResponderTeste() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [aplicacao, setAplicacao] = useState<AplicacaoDetalhe | null>(null);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [questaoAtual, setQuestaoAtual] = useState(0);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (!id) return;
    aplicacoesService.buscarPorId(id).then((data: any) => {
      setAplicacao(data);
      const respostasExistentes: Record<string, string> = {};
      (data.respostas || []).forEach((r: any) => {
        respostasExistentes[r.questao_id] = r.opcao_resposta_id || r.resposta_texto || '';
      });
      setRespostas(respostasExistentes);
      setLoading(false);
    }).catch(() => { setErro('Erro ao carregar aplicação'); setLoading(false); });
  }, [id]);

  const questoes: Questao[] = aplicacao?.questoes || [];
  const total = questoes.length;
  const questao = questoes[questaoAtual];
  const progresso = total > 0 ? Math.round(((questaoAtual + 1) / total) * 100) : 0;

  async function salvarResposta(questaoId: string, valor: string) {
    if (!id) return;
    setRespostas(prev => ({ ...prev, [questaoId]: valor }));
    try {
      await aplicacoesService.responder(id, { questao_id: questaoId, opcao_resposta_id: valor });
    } catch {
      setErro('Erro ao salvar resposta');
    }
  }

  async function finalizar() {
    if (!id) return;
    setSalvando(true);
    try {
      await aplicacoesService.finalizar(id);
      navigate(`/aplicacoes/${id}/resultado`);
    } catch {
      setErro('Erro ao finalizar teste');
      setSalvando(false);
    }
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Carregando...</div>;
  if (erro) return <div className="p-6 text-red-600">{erro}</div>;
  if (!aplicacao || total === 0) return <div className="p-6 text-gray-500">Nenhuma questão encontrada.</div>;

  const respondidas = Object.keys(respostas).length;
  const todasRespondidas = respondidas >= total;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <h1 className="text-xl font-bold text-gray-800">{aplicacao.teste?.titulo}</h1>
        <p className="text-sm text-gray-500 mt-1">{aplicacao.teste?.descricao}</p>
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Questão {questaoAtual + 1} de {total}</span>
            <span>{respondidas} respondidas</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-indigo-500 h-2 rounded-full transition-all" style={{ width: `${progresso}%` }} />
          </div>
        </div>
      </Card>

      {questao && (
        <Card>
          <p className="text-base font-medium text-gray-800 mb-4">
            {questaoAtual + 1}. {questao.enunciado}
          </p>
          <div className="space-y-2">
            {(questao.opcoes || []).sort((a, b) => a.valor - b.valor).map(opcao => (
              <label
                key={opcao.id}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition
                  ${respostas[questao.id] === opcao.id
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 hover:bg-gray-50'}`}
              >
                <input
                  type="radio"
                  name={`questao-${questao.id}`}
                  value={opcao.id}
                  checked={respostas[questao.id] === opcao.id}
                  onChange={() => salvarResposta(questao.id, opcao.id)}
                  className="text-indigo-600"
                />
                <span className="text-sm text-gray-700">{opcao.texto}</span>
              </label>
            ))}
          </div>
        </Card>
      )}

      <div className="flex justify-between gap-3">
        <Button variant="outline" onClick={() => setQuestaoAtual(q => Math.max(0, q - 1))} disabled={questaoAtual === 0}>
          Anterior
        </Button>
        <div className="flex gap-2">
          {questaoAtual < total - 1 ? (
            <Button onClick={() => setQuestaoAtual(q => q + 1)}>Próxima</Button>
          ) : (
            <Button
              variant="success"
              onClick={finalizar}
              disabled={!todasRespondidas || salvando}
              loading={salvando}
            >
              {todasRespondidas ? 'Finalizar Teste' : `Responda todas (${respondidas}/${total})`}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
