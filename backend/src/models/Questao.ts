export interface Questao {
  id: string;
  categoria_id: string;
  enunciado: string;
  tipo: 'multipla_escolha' | 'verdadeiro_falso' | 'aberta' | 'dissertativa';
  dificuldade: 'facil' | 'media' | 'dificil';
  ativa: boolean;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CategoriaTeste {
  id: string;
  nome: string;
  descricao: string;
  ativa: boolean;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface OpcaoResposta {
  id: string;
  questao_id: string;
  texto: string;
  correta: boolean;
  peso_pontuacao: number;
  ordem: number;
  data_criacao: Date;
}
