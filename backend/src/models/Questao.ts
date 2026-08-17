export interface Questao {
  id: string;
  teste_id: string;
  enunciado: string;
  tipo: 'multipla_escolha' | 'verdadeiro_falso' | 'dissertativa';
  ordem: number;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CriarQuestaoDTO {
  teste_id: string;
  enunciado: string;
  tipo: 'multipla_escolha' | 'verdadeiro_falso' | 'dissertativa';
  ordem: number;
}

export interface AtualizarQuestaoDTO {
  enunciado?: string;
  tipo?: 'multipla_escolha' | 'verdadeiro_falso' | 'dissertativa';
  ordem?: number;
}
