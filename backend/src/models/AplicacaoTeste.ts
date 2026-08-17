import { pool } from '../database/connection';

export interface AplicacaoTeste {
  id: string;
  ciclo_id: string;
  teste_id: string;
  usuario_id: string;
  status: 'pendente' | 'em_andamento' | 'concluida' | 'expirada';
  iniciada_em?: Date;
  concluida_em?: Date;
  pontuacao_total?: number;
  tempo_gasto_segundos?: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateAplicacaoDTO {
  ciclo_id: string;
  teste_id: string;
  usuario_id: string;
}

export class AplicacaoTesteModel {
  static async findAll(filters: {
    usuario_id?: string;
    ciclo_id?: string;
    teste_id?: string;
    status?: string;
  }): Promise<AplicacaoTeste[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (filters.usuario_id) {
      conditions.push(`at2.usuario_id = $${idx++}`);
      values.push(filters.usuario_id);
    }
    if (filters.ciclo_id) {
      conditions.push(`at2.ciclo_id = $${idx++}`);
      values.push(filters.ciclo_id);
    }
    if (filters.teste_id) {
      conditions.push(`at2.teste_id = $${idx++}`);
      values.push(filters.teste_id);
    }
    if (filters.status) {
      conditions.push(`at2.status = $${idx++}`);
      values.push(filters.status);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT at2.*, t.titulo as teste_titulo, t.tipo as teste_tipo,
              u.nome as usuario_nome, c.titulo as ciclo_titulo
       FROM aplicacoes_teste at2
       JOIN testes t ON t.id = at2.teste_id
       JOIN usuarios u ON u.id = at2.usuario_id
       JOIN ciclos_avaliacao c ON c.id = at2.ciclo_id
       ${where}
       ORDER BY at2.created_at DESC`,
      values
    );
    return result.rows;
  }

  static async findById(id: string): Promise<AplicacaoTeste | null> {
    const result = await pool.query(
      `SELECT at2.*, t.titulo as teste_titulo, t.tipo as teste_tipo,
              t.tempo_limite_minutos, t.instrucoes,
              u.nome as usuario_nome, u.email as usuario_email,
              c.titulo as ciclo_titulo
       FROM aplicacoes_teste at2
       JOIN testes t ON t.id = at2.teste_id
       JOIN usuarios u ON u.id = at2.usuario_id
       JOIN ciclos_avaliacao c ON c.id = at2.ciclo_id
       WHERE at2.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByUsuarioAndTeste(
    usuario_id: string,
    teste_id: string,
    ciclo_id: string
  ): Promise<AplicacaoTeste | null> {
    const result = await pool.query(
      `SELECT * FROM aplicacoes_teste
       WHERE usuario_id = $1 AND teste_id = $2 AND ciclo_id = $3`,
      [usuario_id, teste_id, ciclo_id]
    );
    return result.rows[0] || null;
  }

  static async create(data: CreateAplicacaoDTO): Promise<AplicacaoTeste> {
    const result = await pool.query(
      `INSERT INTO aplicacoes_teste (ciclo_id, teste_id, usuario_id, status)
       VALUES ($1, $2, $3, 'pendente')
       RETURNING *`,
      [data.ciclo_id, data.teste_id, data.usuario_id]
    );
    return result.rows[0];
  }

  static async iniciar(id: string): Promise<AplicacaoTeste | null> {
    const result = await pool.query(
      `UPDATE aplicacoes_teste
       SET status = 'em_andamento', iniciada_em = NOW(), updated_at = NOW()
       WHERE id = $1 AND status = 'pendente'
       RETURNING *`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async finalizar(
    id: string,
    pontuacao_total: number,
    tempo_gasto_segundos: number
  ): Promise<AplicacaoTeste | null> {
    const result = await pool.query(
      `UPDATE aplicacoes_teste
       SET status = 'concluida', concluida_em = NOW(),
           pontuacao_total = $2, tempo_gasto_segundos = $3, updated_at = NOW()
       WHERE id = $1 AND status = 'em_andamento'
       RETURNING *`,
      [id, pontuacao_total, tempo_gasto_segundos]
    );
    return result.rows[0] || null;
  }

  static async updateStatus(
    id: string,
    status: AplicacaoTeste['status']
  ): Promise<AplicacaoTeste | null> {
    const result = await pool.query(
      `UPDATE aplicacoes_teste SET status = $2, updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [id, status]
    );
    return result.rows[0] || null;
  }
}
