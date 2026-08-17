export interface PerfilFuncionario {
  id: string;
  usuario_id: string;
  cargo: string;
  nivel_experiencia: 'junior' | 'pleno' | 'senior' | 'especialista';
  area_atuacao: string;
  data_admissao?: Date;
  ativo: boolean;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CriarPerfilFuncionarioDTO {
  usuario_id: string;
  cargo: string;
  nivel_experiencia: 'junior' | 'pleno' | 'senior' | 'especialista';
  area_atuacao: string;
  data_admissao?: Date;
}

export interface AtualizarPerfilFuncionarioDTO {
  cargo?: string;
  nivel_experiencia?: 'junior' | 'pleno' | 'senior' | 'especialista';
  area_atuacao?: string;
  ativo?: boolean;
}
