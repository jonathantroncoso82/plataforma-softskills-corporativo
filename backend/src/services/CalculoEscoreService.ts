import { pool } from '../database';
import { RespostaQuestao } from '../models/RespostaQuestao';
import { ResultadoTeste } from '../models/ResultadoTeste';

export class CalculoEscoreService {
  static async calcularEscoreTeste(resultadoTesteId: string): Promise<{ escore_total: number; escore_percentual: number }> {
    const client = await pool.connect();
    try {
      const respostasQuery = `
        SELECT 
          rq.pontos_obtidos,
          COUNT(*) OVER () as total_questoes
        FROM resposta_questao rq
        WHERE rq.resultado_teste_id = $1
      `;
      
      const respostasResult = await client.query(respostasQuery, [resultadoTesteId]);
      
      if (respostasResult.rows.length === 0) {
        return { escore_total: 0, escore_percentual: 0 };
      }
      
      const escore_total = respostasResult.rows.reduce((sum, row) => sum + (row.pontos_obtidos || 0), 0);
      const total_questoes = respostasResult.rows[0].total_questoes;
      const escore_percentual = total_questoes > 0 ? (escore_total / total_questoes) * 100 : 0;
      
      return {
        escore_total: Math.round(escore_total * 100) / 100,
        escore_percentual: Math.round(escore_percentual * 100) / 100
      };
    } finally {
      client.release();
    }
  }

  static async calcularPontuacaoResposta(
    questaoId: string,
    opcaoRespostaId?: string,
    respostaTexto?: string
  ): Promise<{ pontos: number; correta: boolean }> {
    const client = await pool.connect();
    try {
      if (opcaoRespostaId) {
        const query = `
          SELECT correta, peso_pontuacao
          FROM opcao_resposta
          WHERE id = $1
        `;
        const result = await client.query(query, [opcaoRespostaId]);
        
        if (result.rows.length === 0) {
          return { pontos: 0, correta: false };
        }
        
        const { correta, peso_pontuacao } = result.rows[0];
        return {
          pontos: correta ? peso_pontuacao : 0,
          correta
        };
      }
      
      return { pontos: 0, correta: false };
    } finally {
      client.release();
    }
  }

  static async obterEstatisticasCategoria(usuarioId: string, testeId: string): Promise<any[]> {
    const client = await pool.connect();
    try {
      const query = `
        SELECT 
          ct.id,
          ct.nome,
          COUNT(rq.id) as total_questoes,
          SUM(CASE WHEN rq.correta THEN 1 ELSE 0 END) as acertos,
          AVG(rq.pontos_obtidos) as media_pontos
        FROM categoria_teste ct
        LEFT JOIN questao q ON q.categoria_id = ct.id
        LEFT JOIN resposta_questao rq ON rq.questao_id = q.id
        LEFT JOIN resultado_teste rt ON rt.id = rq.resultado_teste_id
        WHERE rt.usuario_id = $1 AND rt.teste_id = $2 AND ct.ativa = true
        GROUP BY ct.id, ct.nome
        ORDER BY ct.nome
      `;
      
      const result = await client.query(query, [usuarioId, testeId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  static async calcularDesempenhoPorCompetencia(resultadoTesteId: string): Promise<any[]> {
    const client = await pool.connect();
    try {
      const query = `
        SELECT 
          mc.competencia,
          COUNT(rq.id) as total_questoes,
          SUM(CASE WHEN rq.correta THEN 1 ELSE 0 END) as acertos,
          ROUND(AVG(rq.pontos_obtidos)::numeric, 2) as media_pontos,
          ROUND((SUM(CASE WHEN rq.correta THEN 1 ELSE 0 END)::numeric / COUNT(rq.id) * 100), 2) as percentual_acerto
        FROM mapeamento_competencia mc
        LEFT JOIN resposta_questao rq ON rq.questao_id = mc.questao_id
        WHERE rq.resultado_teste_id = $1
        GROUP BY mc.competencia
        ORDER BY percentual_acerto DESC
      `;
      
      const result = await client.query(query, [resultadoTesteId]);
      return result.rows;
    } finally {
      client.release();
    }
  }
}
