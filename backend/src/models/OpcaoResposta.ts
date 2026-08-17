export interface OpcaoResposta {
  id: string;
  questao_id: string;
  texto: string;
  correta: boolean;
  ordem: number;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CriarOpcaoRespostaDTO {
  questao_id: string;
  texto: string;
  correta: boolean;
  ordem: number;
}

export interface AtualizarOpcaoRespostaDTO {
  texto?: string;
  correta?: boolean;
  ordem?: number;
}
