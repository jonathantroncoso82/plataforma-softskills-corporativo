export interface Teste {
  id: string;
  titulo: string;
  descricao: string;
  categoria_id: string;
  tempo_limite_minutos?: number;
  ativo: boolean;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CriarTesteDTO {
  titulo: string;
  descricao: string;
  categoria_id: string;
  tempo_limite_minutos?: number;
}

export interface AtualizarTesteDTO {
  titulo?: string;
  descricao?: string;
  categoria_id?: string;
  tempo_limite_minutos?: number;
  ativo?: boolean;
}
