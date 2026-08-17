import { api } from './api';

interface IRelatorio {
  id: string;
  funcionario_id: string;
  ciclo_id: string;
  perfil_id?: string;
  titulo: string;
  descricao: string;
  tipo_relatorio: 'desempenho' | 'desenvolvimento' | 'potencial' | 'customizado';
  status: 'rascunho' | 'finalizado' | 'aprovado' | 'entregue';
  data_geracao: string;
  criado_em: string;
  atualizado_em: string;
}

export const relatorioService = {
  async listarRelatorios(skip: number = 0, take: number = 10) {
    const response = await api.get(`/api/relatorios?skip=${skip}&take=${take}`);
    return response.data;
  },

  async obterRelatorio(id: string) {
    const response = await api.get(`/api/relatorios/${id}`);
    return response.data;
  },

  async criarRelatorio(dados: Partial<IRelatorio>) {
    const response = await api.post('/api/relatorios', dados);
    return response.data;
  },

  async atualizarRelatorio(id: string, dados: Partial<IRelatorio>) {
    const response = await api.put(`/api/relatorios/${id}`, dados);
    return response.data;
  },

  async deletarRelatorio(id: string) {
    const response = await api.delete(`/api/relatorios/${id}`);
    return response.data;
  },

  async gerarRelatorio(funcionarioId: string, cicloId: string) {
    const response = await api.post(`/api/relatorios/gerar/${funcionarioId}/${cicloId}`);
    return response.data;
  },
};
