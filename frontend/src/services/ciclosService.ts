import api from '../config/api';
import { CicloAvaliacao, Usuario, Teste } from '../types';

export const ciclosService = {
  async listar(params?: Record<string, string>): Promise<CicloAvaliacao[]> {
    const { data } = await api.get('/ciclos', { params });
    return data;
  },

  async buscarPorId(id: string): Promise<CicloAvaliacao> {
    const { data } = await api.get(`/ciclos/${id}`);
    return data;
  },

  async criar(payload: Partial<CicloAvaliacao>): Promise<CicloAvaliacao> {
    const { data } = await api.post('/ciclos', payload);
    return data;
  },

  async atualizar(id: string, payload: Partial<CicloAvaliacao>): Promise<CicloAvaliacao> {
    const { data } = await api.put(`/ciclos/${id}`, payload);
    return data;
  },

  async remover(id: string): Promise<void> {
    await api.delete(`/ciclos/${id}`);
  },

  async ativar(id: string): Promise<CicloAvaliacao> {
    const { data } = await api.post(`/ciclos/${id}/ativar`);
    return data;
  },

  async encerrar(id: string): Promise<CicloAvaliacao> {
    const { data } = await api.post(`/ciclos/${id}/encerrar`);
    return data;
  },

  async listarParticipantes(id: string): Promise<Usuario[]> {
    const { data } = await api.get(`/ciclos/${id}/participantes`);
    return data;
  },

  async adicionarParticipante(id: string, usuarioId: string): Promise<void> {
    await api.post(`/ciclos/${id}/participantes`, { usuarioId });
  },

  async removerParticipante(id: string, usuarioId: string): Promise<void> {
    await api.delete(`/ciclos/${id}/participantes/${usuarioId}`);
  },

  async listarTestes(id: string): Promise<Teste[]> {
    const { data } = await api.get(`/ciclos/${id}/testes`);
    return data;
  },

  async associarTeste(id: string, testeId: string): Promise<void> {
    await api.post(`/ciclos/${id}/testes`, { testeId });
  },

  async desassociarTeste(id: string, testeId: string): Promise<void> {
    await api.delete(`/ciclos/${id}/testes/${testeId}`);
  },
};
