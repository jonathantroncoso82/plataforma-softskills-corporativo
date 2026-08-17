import { pool } from '../database/connection';

export type StatusCiclo = 'rascunho' | 'ativo' | 'encerrado';

export interface CicloAvaliacao {
  id: number;
  nome: string;
  descricao?: string;
  data_inicio: Date;
  data_fim: Date;
  status: StatusCiclo;
  criado_por: number;
  created_at: Date;
  updated_at: Date;
}

export interface CicloTeste {
  id: number;
  ciclo_id: number;
  teste_id: number;
  obrigatorio: boolean;
  ordem: number;
  created_at: Date;
}

export interface CicloParticipante {
  id: number;
  ciclo_id: number;
  usuario_id: number;
  created_at: Date;
}

export class CicloAvaliacaoModel {
  // ─── Ciclos ───────────────────────────────────────────────────────────────

  static async findAll(filters?: { status?: StatusCiclo; criado_por?: number }) {
    let query = `
      SELECT
        ca.*,
        u.nome AS criador_nome,
        COUNT(DISTINCT cp.id)::int AS total_participantes,
        COUNT(DISTINCT ct.id)::int AS total_testes
      FROM ciclos_avaliacao ca
      LEFT JOIN usuarios u ON u.id = ca.criado_por
      LEFT JOIN ciclo_participantes cp ON cp.ciclo_id = ca.id
      LEFT JOIN ciclo_testes ct ON ct.ciclo_id = ca.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let idx = 1;

    if (filters?.status) {
      query += ` AND ca.status = $${idx++}`;
      params.push(filters.status);
    }
    if (filters?.criado_por) {
      query += ` AND ca.criado_por = $${idx++}`;
      params.push(filters.criado_por);
    }

    query += ' GROUP BY ca.id, u.nome ORDER BY ca.created_at DESC';
    const { rows } = await pool.query(query, params);
    return rows;
  }

  static async findById(id: number) {
    const { rows } = await pool.query(
      `SELECT ca.*, u.nome AS criador_nome
       FROM ciclos_avaliacao ca
       LEFT JOIN usuarios u ON u.id = ca.criado_por
       WHERE ca.id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  static async create(data: {
    nome: string;
    descricao?: string;
    data_inicio: string;
    data_fim: string;
    criado_por: number;
  }) {
    const { rows } = await pool.query(
      `INSERT INTO ciclos_avaliacao (nome, descricao, data_inicio, data_fim, status, criado_por)
       VALUES ($1, $2, $3, $4, 'rascunho', $5)
       RETURNING *`,
      [data.nome, data.descricao ?? null, data.data_inicio, data.data_fim, data.criado_por]
    );
    return rows[0];
  }

  static async update(
    id: number,
    data: Partial<Pick<CicloAvaliacao, 'nome' | 'descricao' | 'data_inicio' | 'data_fim'>>
  ) {
    const fields: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (data.nome !== undefined) { fields.push(`nome = $${idx++}`); params.push(data.nome); }
    if (data.descricao !== undefined) { fields.push(`descricao = $${idx++}`); params.push(data.descricao); }
    if (data.data_inicio !== undefined) { fields.push(`data_inicio = $${idx++}`); params.push(data.data_inicio); }
    if (data.data_fim !== undefined) { fields.push(`data_fim = $${idx++}`); params.push(data.data_fim); }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = NOW()`);
    params.push(id);

    const { rows } = await pool.query(
      `UPDATE ciclos_avaliacao SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    return rows[0] || null;
  }

  static async updateStatus(id: number, status: StatusCiclo) {
    const { rows } = await pool.query(
      `UPDATE ciclos_avaliacao SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id]
    );
    return rows[0] || null;
  }

  static async delete(id: number) {
    const { rows } = await pool.query(
      `DELETE FROM ciclos_avaliacao WHERE id = $1 RETURNING id`,
      [id]
    );
    return rows[0] || null;
  }

  // ─── Testes do Ciclo ──────────────────────────────────────────────────────

  static async findTestesByCiclo(cicloId: number) {
    const { rows } = await pool.query(
      `SELECT ct.*, t.titulo, t.descricao AS teste_descricao, t.tipo, t.status AS teste_status,
              cat.nome AS categoria_nome
       FROM ciclo_testes ct
       JOIN testes t ON t.id = ct.teste_id
       LEFT JOIN categorias_testes cat ON cat.id = t.categoria_id
       WHERE ct.ciclo_id = $1
       ORDER BY ct.ordem`,
      [cicloId]
    );
    return rows;
  }

  static async addTeste(cicloId: number, testeId: number, obrigatorio = true, ordem = 0) {
    const { rows } = await pool.query(
      `INSERT INTO ciclo_testes (ciclo_id, teste_id, obrigatorio, ordem)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (ciclo_id, teste_id) DO UPDATE SET obrigatorio = $3, ordem = $4
       RETURNING *`,
      [cicloId, testeId, obrigatorio, ordem]
    );
    return rows[0];
  }

  static async removeTeste(cicloId: number, testeId: number) {
    const { rows } = await pool.query(
      `DELETE FROM ciclo_testes WHERE ciclo_id = $1 AND teste_id = $2 RETURNING id`,
      [cicloId, testeId]
    );
    return rows[0] || null;
  }

  // ─── Participantes do Ciclo ───────────────────────────────────────────────

  static async findParticipantesByCiclo(cicloId: number) {
    const { rows } = await pool.query(
      `SELECT cp.*, u.nome, u.email, u.cargo, u.departamento
       FROM ciclo_participantes cp
       JOIN usuarios u ON u.id = cp.usuario_id
       WHERE cp.ciclo_id = $1
       ORDER BY u.nome`,
      [cicloId]
    );
    return rows;
  }

  static async addParticipante(cicloId: number, usuarioId: number) {
    const { rows } = await pool.query(
      `INSERT INTO ciclo_participantes (ciclo_id, usuario_id)
       VALUES ($1, $2)
       ON CONFLICT (ciclo_id, usuario_id) DO NOTHING
       RETURNING *`,
      [cicloId, usuarioId]
    );
    return rows[0] || null;
  }

  static async removeParticipante(cicloId: number, usuarioId: number) {
    const { rows } = await pool.query(
      `DELETE FROM ciclo_participantes WHERE ciclo_id = $1 AND usuario_id = $2 RETURNING id`,
      [cicloId, usuarioId]
    );
    return rows[0] || null;
  }
}
