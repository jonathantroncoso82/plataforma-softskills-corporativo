export interface PerfilFuncionario {
  id: string;
  usuario_id: string;
  teste_id: string;
  escore_geral: number;
  competencias_fortes: string[];
  competencias_fracas: string[];
  recomendacoes?: string;
  data_geracao: Date;
  data_atualizacao: Date;
}

export interface MapeamentoCompetencia {
  id: string;
  questao_id: string;
  competencia: string;
  nivel_esperado?: string;
  peso: number;
  data_criacao: Date;
}
