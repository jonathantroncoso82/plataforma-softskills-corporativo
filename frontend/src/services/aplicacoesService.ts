import api from '../config/api';
import { AplicacaoTeste, RespostaInput } from '../types';

export const aplicacoesService = {
  async listar(params?: { ciclo_id?: string; usuario_id?: string; status?: string }) {
    const { data } = await api.get('/aplicacoes', { params });
    return data;
  },

  async buscarPorId(id: string): Promise<AplicacaoTeste> {
    const { data } = await api.get(`/aplicacoes/${id}`);
    return data;
  },

  async iniciar(payload: { ciclo_teste_id: string; usuario_id?: string }): Promise<AplicacaoTeste> {
    const { data } = await api.post('/aplicacoes', payload);
    return data;
  },

  async responder(id: string, resposta: RespostaInput): Promise<void> {
    await api.put(`/aplicacoes/${id}/responder`, resposta);
  },

  async finalizar(id: string): Promise<AplicacaoTeste> {
    const { data } = await api.post(`/aplicacoes/${id}/finalizar`);
    return data;
  },

  async resultado(id: string) {
    const { data } = await api.get(`/aplicacoes/${id}/resultado`);
    return data;
  },
};
