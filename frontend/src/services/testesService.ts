import api from '../config/api';
import { Teste, Questao, OpcaoResposta } from '../types';

export const testesService = {
  async listar(params?: { categoria_id?: string; status?: string; busca?: string }) {
    const { data } = await api.get<Teste[]>('/testes', { params });
    return data;
  },

  async buscarPorId(id: string) {
    const { data } = await api.get<Teste>(`/testes/${id}`);
    return data;
  },

  async criar(payload: Partial<Teste>) {
    const { data } = await api.post<Teste>('/testes', payload);
    return data;
  },

  async atualizar(id: string, payload: Partial<Teste>) {
    const { data } = await api.put<Teste>(`/testes/${id}`, payload);
    return data;
  },

  async remover(id: string) {
    await api.delete(`/testes/${id}`);
  },

  async publicar(id: string) {
    const { data } = await api.post(`/testes/${id}/publicar`);
    return data;
  },

  async listarQuestoes(testeId: string) {
    const { data } = await api.get<Questao[]>(`/testes/${testeId}/questoes`);
    return data;
  },

  // Questões
  async criarQuestao(payload: Partial<Questao>) {
    const { data } = await api.post<Questao>('/questoes', payload);
    return data;
  },

  async atualizarQuestao(id: string, payload: Partial<Questao>) {
    const { data } = await api.put<Questao>(`/questoes/${id}`, payload);
    return data;
  },

  async removerQuestao(id: string) {
    await api.delete(`/questoes/${id}`);
  },

  // Opções de resposta
  async listarOpcoes(questaoId: string) {
    const { data } = await api.get<OpcaoResposta[]>('/opcoes-resposta', {
      params: { questao_id: questaoId },
    });
    return data;
  },

  async criarOpcao(payload: Partial<OpcaoResposta>) {
    const { data } = await api.post<OpcaoResposta>('/opcoes-resposta', payload);
    return data;
  },

  async atualizarOpcao(id: string, payload: Partial<OpcaoResposta>) {
    const { data } = await api.put<OpcaoResposta>(`/opcoes-resposta/${id}`, payload);
    return data;
  },

  async removerOpcao(id: string) {
    await api.delete(`/opcoes-resposta/${id}`);
  },
};
