import { pool } from '../database';
import { Evolucao, CriacaoEvolucao } from '../models/Evolucao';
import { CalculoEscoreService } from './CalculoEscoreService';

export class EvolucaoService {
  static async criar(dados: CriacaoEvolucao): Promise<Evolucao> {
    const client = await pool.connect();
    try {
      const query = `
        INSERT INTO evolucao (usuario_id, teste_id, periodo_inicio, periodo_fim, escore_inicial, escore_final, progresso_percentual, tendencia)
        VALUES ($1, $2, $3, $4, 0, 0, 0, 'estavel')
        RETURNING *
      `;
      
      const result = await client.query(query, [
        dados.usuario_id,
        dados.teste_id,
        dados.periodo_inicio,
        dados.periodo_fim
      ]);
      
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  static async obterPorId(id: string): Promise<Evolucao | null> {
    const client = await pool.connect();
    try {
      const query = 'SELECT * FROM evolucao WHERE id = $1';
      const result = await client.query(query, [id]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  static async obterTodas(limite: number = 100, offset: number = 0): Promise<{ dados: Evolucao[]; total: number }> {
    const client = await pool.connect();
    try {
      const countQuery = 'SELECT COUNT(*) as total FROM evolucao';
      const countResult = await client.query(countQuery);
      const total = parseInt(countResult.rows[0].total);
      
      const query = `
        SELECT * FROM evolucao
        ORDER BY data_criacao DESC
        LIMIT $1 OFFSET $2
      `;
      const result = await client.query(query, [limite, offset]);
      
      return { dados: result.rows, total };
    } finally {
      client.release();
    }
  }

  static async obterPorUsuario(usuarioId: string, limite: number = 100, offset: number = 0): Promise<{ dados: Evolucao[]; total: number }> {
    const client = await pool.connect();
    try {
      const countQuery = 'SELECT COUNT(*) as total FROM evolucao WHERE usuario_id = $1';
      const countResult = await client.query(countQuery, [usuarioId]);
      const total = parseInt(countResult.rows[0].total);
      
      const query = `
        SELECT * FROM evolucao
        WHERE usuario_id = $1
        ORDER BY periodo_inicio DESC
        LIMIT $2 OFFSET $3
      `;
      const result = await client.query(query, [usuarioId, limite, offset]);
      
      return { dados: result.rows, total };
    } finally {
      client.release();
    }
  }

  static async analisarTendencia(usuarioId: string, testeId: string): Promise<{ tendencia: string; progresso: number; analise: string }> {
    const client = await pool.connect();
    try {
      const query = `
        SELECT 
          escore_final,
          escore_inicial,
          progresso_percentual,
          tendencia,
          periodo_inicio,
          periodo_fim
        FROM evolucao
        WHERE usuario_id = $1 AND teste_id = $2
        ORDER BY periodo_fim DESC
        LIMIT 3
      `;
      
      const result = await client.query(query, [usuarioId, testeId]);
      const evolucoes = result.rows;
      
      if (evolucoes.length === 0) {
        return {
          tendencia: 'sem_dados',
          progresso: 0,
          analise: 'Sem dados de evolucao para analise'
        };
      }
      
      let tendencia = 'estavel';
      let analise = 'Desempenho estavel';
      
      if (evolucoes.length >= 2) {
        const progressoRecente = evolucoes[0].progresso_percentual;
        const progressoAnterior = evolucoes[1].progresso_percentual;
        
        if (progressoRecente > progressoAnterior + 5) {
          tendencia = 'crescente';
          analise = `Evolucao positiva de ${(progressoRecente - progressoAnterior).toFixed(2)}%`;
        } else if (progressoRecente < progressoAnterior - 5) {
          tendencia = 'decrescente';
          analise = `Reducao de ${(progressoAnterior - progressoRecente).toFixed(2)}% no desempenho`;
        }
      }
      
      return {
        tendencia,
        progresso: evolucoes[0].progresso_percentual,
        analise
      };
    } finally {
      client.release();
    }
  }

  static async calcularEvolucaoPeriodo(usuarioId: string, testeId: string, dataInicio: Date, dataFim: Date): Promise<Evolucao> {
    const client = await pool.connect();
    try {
      const query = `
        SELECT 
          MIN(rt.escore_percentual) as escore_inicial,
          MAX(rt.escore_percentual) as escore_final
        FROM resultado_teste rt
        WHERE rt.usuario_id = $1 
          AND rt.teste_id = $2
          AND rt.data_conclusao >= $3
          AND rt.data_conclusao <= $4
          AND rt.status = 'concluido'
      `;
      
      const result = await client.query(query, [usuarioId, testeId, dataInicio, dataFim]);
      const { escore_inicial = 0, escore_final = 0 } = result.rows[0] || {};
      
      const progresso_percentual = escore_inicial > 0 
        ? ((escore_final - escore_inicial) / escore_inicial) * 100
        : 0;
      
      let tendencia = 'estavel';
      if (progresso_percentual > 5) tendencia = 'crescente';
      if (progresso_percentual < -5) tendencia = 'decrescente';
      
      const upsertQuery = `
        INSERT INTO evolucao (usuario_id, teste_id, periodo_inicio, periodo_fim, escore_inicial, escore_final, progresso_percentual, tendencia)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO UPDATE SET
          escore_final = $6,
          progresso_percentual = $7,
          tendencia = $8,
          data_atualizacao = CURRENT_TIMESTAMP
        RETURNING *
      `;
      
      const upsertResult = await client.query(upsertQuery, [
        usuarioId,
        testeId,
        dataInicio,
        dataFim,
        escore_inicial,
        escore_final,
        progresso_percentual,
        tendencia
      ]);
      
      return upsertResult.rows[0];
    } finally {
      client.release();
    }
  }
}
