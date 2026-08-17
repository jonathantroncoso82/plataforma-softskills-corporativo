import { pool } from '../database/connection';

export interface RespostaAplicacao {
  id: string;
  aplicacao_id: string;
  questao_id: string;
  opcao_resposta_id: string | null;
  resposta_texto: string | null;
  pontuacao_obtida: number;
  respondida_em: Date;
}

export interface CreateRespostaDto {
  aplicacao_id: string;
  questao_id: string;
  opcao_resposta_id?: string;
  resposta_texto?: string;
}

export class RespostaAplicacaoModel {
  static async findByAplicacao(aplicacaoId: string): Promise<RespostaAplicacao[]> {
    const result = await pool.query(
      `SELECT ra.*, q.enunciado AS questao_enunciado, q.tipo AS questao_tipo,
              op.texto AS opcao_texto, op.peso AS opcao_peso
       FROM respostas_aplicacao ra
       JOIN questoes q ON q.id = ra.questao_id
       LEFT JOIN opcoes_resposta op ON op.id = ra.opcao_resposta_id
       WHERE ra.aplicacao_id = $1
       ORDER BY ra.respondida_em ASC`,
      [aplicacaoId]
    );
    return result.rows;
  }

  static async findByAplicacaoAndQuestao(
    aplicacaoId: string,
    questaoId: string
  ): Promise<RespostaAplicacao | null> {
    const result = await pool.query(
      `SELECT * FROM respostas_aplicacao WHERE aplicacao_id = $1 AND questao_id = $2`,
      [aplicacaoId, questaoId]
    );
    return result.rows[0] || null;
  }

  static async upsert(data: CreateRespostaDto): Promise<RespostaAplicacao> {
    // Calcular pontuacao_obtida com base na opcao escolhida
    let pontuacao = 0;
    if (data.opcao_resposta_id) {
      const opResult = await pool.query(
        `SELECT peso FROM opcoes_resposta WHERE id = $1`,
        [data.opcao_resposta_id]
      );
      if (opResult.rows[0]) {
        pontuacao = opResult.rows[0].peso ?? 0;
      }
    }

    const existing = await RespostaAplicacaoModel.findByAplicacaoAndQuestao(
      data.aplicacao_id,
      data.questao_id
    );

    if (existing) {
      const result = await pool.query(
        `UPDATE respostas_aplicacao
         SET opcao_resposta_id = $1, resposta_texto = $2,
             pontuacao_obtida = $3, respondida_em = NOW()
         WHERE aplicacao_id = $4 AND questao_id = $5
         RETURNING *`,
        [
          data.opcao_resposta_id || null,
          data.resposta_texto || null,
          pontuacao,
          data.aplicacao_id,
          data.questao_id,
        ]
      );
      return result.rows[0];
    }

    const result = await pool.query(
      `INSERT INTO respostas_aplicacao
         (aplicacao_id, questao_id, opcao_resposta_id, resposta_texto, pontuacao_obtida)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        data.aplicacao_id,
        data.questao_id,
        data.opcao_resposta_id || null,
        data.resposta_texto || null,
        pontuacao,
      ]
    );
    return result.rows[0];
  }

  static async countByAplicacao(aplicacaoId: string): Promise<number> {
    const result = await pool.query(
      `SELECT COUNT(*) FROM respostas_aplicacao WHERE aplicacao_id = $1`,
      [aplicacaoId]
    );
    return parseInt(result.rows[0].count, 10);
  }

  static async somarPontuacao(aplicacaoId: string): Promise<number> {
    const result = await pool.query(
      `SELECT COALESCE(SUM(pontuacao_obtida), 0) AS total
       FROM respostas_aplicacao WHERE aplicacao_id = $1`,
      [aplicacaoId]
    );
    return parseFloat(result.rows[0].total);
  }
}
