import express from 'express';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/evolucoes/:usuarioId
router.get('/:usuarioId', authenticate, async (req, res) => {
  try {
    const { usuarioId } = req.params;
    const result = await pool.query(
      `SELECT e.id, e.usuario_id, e.competencia_id, e.nivel_anterior, e.nivel_atual, e.data_avaliacao, e.notas, e.data_criacao,
              c.nome as competencia_nome
       FROM evolucoes e
       LEFT JOIN competencias c ON e.competencia_id = c.id
       WHERE e.usuario_id = $1
       ORDER BY e.data_criacao DESC`,
      [usuarioId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar evoluções:', error);
    res.status(500).json({ error: 'Erro ao listar evoluções' });
  }
});

// POST /api/evolucoes
router.post('/', authenticate, async (req, res) => {
  try {
    const { usuario_id, competencia_id, nivel_anterior, nivel_atual, notas } = req.body;

    if (!usuario_id || !competencia_id || nivel_anterior === undefined || nivel_atual === undefined) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    // Verificar se usuário existe
    const userCheck = await pool.query(
      'SELECT id FROM usuarios WHERE id = $1',
      [usuario_id]
    );
    if (userCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Usuário não encontrado' });
    }

    // Verificar se competência existe
    const competenciaCheck = await pool.query(
      'SELECT id FROM competencias WHERE id = $1',
      [competencia_id]
    );
    if (competenciaCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Competência não encontrada' });
    }

    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO evolucoes (id, usuario_id, competencia_id, nivel_anterior, nivel_atual, data_avaliacao, notas)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, $6)
       RETURNING id, usuario_id, competencia_id, nivel_anterior, nivel_atual, data_avaliacao, notas, data_criacao`,
      [id, usuario_id, competencia_id, nivel_anterior, nivel_atual, notas || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar evolução:', error);
    res.status(500).json({ error: 'Erro ao criar evolução' });
  }
});

// PUT /api/evolucoes/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { nivel_atual, notas } = req.body;

    const result = await pool.query(
      `UPDATE evolucoes
       SET nivel_atual = COALESCE($2, nivel_atual),
           notas = COALESCE($3, notas)
       WHERE id = $1
       RETURNING id, usuario_id, competencia_id, nivel_anterior, nivel_atual, data_avaliacao, notas, data_criacao`,
      [id, nivel_atual || null, notas || null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Evolução não encontrada' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar evolução:', error);
    res.status(500).json({ error: 'Erro ao atualizar evolução' });
  }
});

export default router;
