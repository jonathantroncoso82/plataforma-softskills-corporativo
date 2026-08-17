export interface CategoriaTeste {
  id: string;
  nome: string;
  descricao?: string;
  ativa: boolean;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CriarCategoriatesteDTO {
  nome: string;
  descricao?: string;
}

export interface AtualizarCategoriaTesteDTO {
  nome?: string;
  descricao?: string;
  ativa?: boolean;
}
