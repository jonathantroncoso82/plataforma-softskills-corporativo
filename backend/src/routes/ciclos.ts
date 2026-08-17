import { Router, Request, Response } from 'express';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import { pool } from '../database/connection';
import { CicloAvaliacao } from '../models/CicloAvaliacao';

const router = Router();

// GET /api/ciclos
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { status, page = '1', limit = '20' } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    let query = `
      SELECT ca.*, u.nome as criador_nome,
        COUNT(DISTINCT cp.usuario_id) as total_participantes,
        COUNT(DISTINCT ct.teste_id) as total_testes
      FROM ciclos_avaliacao ca
      LEFT JOIN usuarios u ON ca.criado_por = u.id
      LEFT JOIN ciclo_participantes cp ON ca.id = cp.ciclo_id
      LEFT JOIN ciclo_testes ct ON ca.id = ct.ciclo_id
    `;
    const params: any[] = [];
    if (status) {
      params.push(status);
      query += ` WHERE ca.status = $${params.length}`;
    }
    query += ` GROUP BY ca.id, u.nome ORDER BY ca.criado_em DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit as string), offset);
    const result = await pool.query(query, params);

    const countQuery = status
      ? 'SELECT COUNT(*) FROM ciclos_avaliacao WHERE status = $1'
      : 'SELECT COUNT(*) FROM ciclos_avaliacao';
    const countResult = await pool.query(countQuery, status ? [status] : []);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      data: result.rows,
      pagination: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar ciclos' });
  }
});

// GET /api/ciclos/:id
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT ca.*, u.nome as criador_nome FROM ciclos_avaliacao ca
       LEFT JOIN usuarios u ON ca.criado_por = u.id WHERE ca.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Ciclo não encontrado' });

    const participantes = await pool.query(
      `SELECT cp.*, u.nome, u.email, u.cargo FROM ciclo_participantes cp
       JOIN usuarios u ON cp.usuario_id = u.id WHERE cp.ciclo_id = $1`,
      [id]
    );
    const testes = await pool.query(
      `SELECT ct.*, t.nome as teste_nome, t.tipo FROM ciclo_testes ct
       JOIN testes t ON ct.teste_id = t.id WHERE ct.ciclo_id = $1`,
      [id]
    );

    res.json({
      ...result.rows[0],
      participantes: participantes.rows,
      testes: testes.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar ciclo' });
  }
});

// POST /api/ciclos
router.post('/', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { nome, descricao, data_inicio, data_fim } = req.body;
    if (!nome) return res.status(400).json({ error: 'Campo nome é obrigatório' });
    const userId = (req as any).user.id;
    const result = await pool.query(
      `INSERT INTO ciclos_avaliacao (nome, descricao, data_inicio, data_fim, status, criado_por)
       VALUES ($1, $2, $3, $4, 'rascunho', $5) RETURNING *`,
      [nome, descricao || null, data_inicio || null, data_fim || null, userId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar ciclo' });
  }
});

// PUT /api/ciclos/:id
router.put('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nome, descricao, data_inicio, data_fim } = req.body;
    const result = await pool.query(
      `UPDATE ciclos_avaliacao SET nome = COALESCE($1, nome), descricao = COALESCE($2, descricao),
       data_inicio = COALESCE($3, data_inicio), data_fim = COALESCE($4, data_fim),
       atualizado_em = NOW() WHERE id = $5 AND status = 'rascunho' RETURNING *`,
      [nome || null, descricao || null, data_inicio || null, data_fim || null, id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Ciclo não encontrado ou não editável' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar ciclo' });
  }
});

// DELETE /api/ciclos/:id
router.delete('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `DELETE FROM ciclos_avaliacao WHERE id = $1 AND status = 'rascunho' RETURNING id`,
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Ciclo não encontrado ou não pode ser excluído' });
    res.json({ message: 'Ciclo removido com sucesso' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao remover ciclo' });
  }
});

// POST /api/ciclos/:id/ativar
router.post('/:id/ativar', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `UPDATE ciclos_avaliacao SET status = 'ativo', atualizado_em = NOW()
       WHERE id = $1 AND status = 'rascunho' RETURNING *`,
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Ciclo não encontrado ou já ativo/encerrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao ativar ciclo' });
  }
});

// POST /api/ciclos/:id/encerrar
router.post('/:id/encerrar', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `UPDATE ciclos_avaliacao SET status = 'encerrado', atualizado_em = NOW()
       WHERE id = $1 AND status = 'ativo' RETURNING *`,
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Ciclo não encontrado ou não está ativo' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao encerrar ciclo' });
  }
});

// GET /api/ciclos/:id/participantes
router.get('/:id/participantes', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT cp.*, u.nome, u.email, u.cargo, u.departamento
       FROM ciclo_participantes cp JOIN usuarios u ON cp.usuario_id = u.id
       WHERE cp.ciclo_id = $1 ORDER BY u.nome`,
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar participantes' });
  }
});

// POST /api/ciclos/:id/participantes
router.post('/:id/participantes', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { usuario_ids } = req.body;
    if (!usuario_ids || !Array.isArray(usuario_ids) || usuario_ids.length === 0)
      return res.status(400).json({ error: 'usuario_ids deve ser um array não vazio' });

    const inserted: any[] = [];
    for (const uid of usuario_ids) {
      try {
        const r = await pool.query(
          `INSERT INTO ciclo_participantes (ciclo_id, usuario_id) VALUES ($1, $2)
           ON CONFLICT (ciclo_id, usuario_id) DO NOTHING RETURNING *`,
          [id, uid]
        );
        if (r.rows.length > 0) inserted.push(r.rows[0]);
      } catch (_) {}
    }
    res.status(201).json({ inserted: inserted.length, data: inserted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao adicionar participantes' });
  }
});

// DELETE /api/ciclos/:id/participantes/:userId
router.delete('/:id/participantes/:userId', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id, userId } = req.params;
    await pool.query(
      `DELETE FROM ciclo_participantes WHERE ciclo_id = $1 AND usuario_id = $2`,
      [id, userId]
    );
    res.json({ message: 'Participante removido' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao remover participante' });
  }
});

// GET /api/ciclos/:id/testes
router.get('/:id/testes', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT ct.*, t.nome as teste_nome, t.tipo, t.descricao as teste_descricao,
              t.tempo_estimado_min, ct.obrigatorio
       FROM ciclo_testes ct JOIN testes t ON ct.teste_id = t.id
       WHERE ct.ciclo_id = $1 ORDER BY t.nome`,
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao listar testes do ciclo' });
  }
});

// POST /api/ciclos/:id/testes
router.post('/:id/testes', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { teste_id, obrigatorio = true } = req.body;
    if (!teste_id) return res.status(400).json({ error: 'teste_id é obrigatório' });
    const result = await pool.query(
      `INSERT INTO ciclo_testes (ciclo_id, teste_id, obrigatorio)
       VALUES ($1, $2, $3) ON CONFLICT (ciclo_id, teste_id) DO UPDATE SET obrigatorio = $3 RETURNING *`,
      [id, teste_id, obrigatorio]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao associar teste ao ciclo' });
  }
});

// DELETE /api/ciclos/:id/testes/:testeId
router.delete('/:id/testes/:testeId', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  try {
    const { id, testeId } = req.params;
    await pool.query(
      `DELETE FROM ciclo_testes WHERE ciclo_id = $1 AND teste_id = $2`,
      [id, testeId]
    );
    res.json({ message: 'Teste desassociado do ciclo' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao desassociar teste' });
  }
});

export default router;
