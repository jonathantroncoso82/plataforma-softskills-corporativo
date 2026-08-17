export interface RespostaQuestao {
  id: string;
  resultado_teste_id: string;
  questao_id: string;
  opcao_resposta_id?: string;
  resposta_texto?: string;
  correta: boolean;
  pontos_obtidos: number;
  tempo_resposta_segundos: number;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface ValidacaoRespostaQuestao {
  questao_id: string;
  resposta_texto?: string;
  opcao_resposta_id?: string;
  resultado_teste_id: string;
}

export const validarRespostaQuestao = (resposta: ValidacaoRespostaQuestao): { valido: boolean; erros: string[] } => {
  const erros: string[] = [];
  
  if (!resposta.resultado_teste_id) {
    erros.push('resultado_teste_id eh obrigatorio');
  }
  
  if (!resposta.questao_id) {
    erros.push('questao_id eh obrigatorio');
  }
  
  if (!resposta.opcao_resposta_id && !resposta.resposta_texto) {
    erros.push('Deve fornecer opcao_resposta_id ou resposta_texto');
  }
  
  return {
    valido: erros.length === 0,
    erros
  };
};
