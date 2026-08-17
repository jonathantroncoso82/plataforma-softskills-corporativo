export interface Usuario {
  id: string;
  email: string;
  senha_hash: string;
  nome_completo: string;
  departamento?: string;
  cargo?: string;
  ativo: boolean;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CriarUsuarioDTO {
  email: string;
  senha: string;
  nome_completo: string;
  departamento?: string;
  cargo?: string;
}

export interface AtualizarUsuarioDTO {
  nome_completo?: string;
  departamento?: string;
  cargo?: string;
  ativo?: boolean;
}
