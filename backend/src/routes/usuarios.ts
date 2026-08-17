import express from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/usuarios
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, email, nome_completo, departamento, cargo, ativo, data_criacao, data_atualizacao
       FROM usuarios ORDER BY data_criacao DESC`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({ error: 'Erro ao listar usuários' });
  }
});

// GET /api/usuarios/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT id, email, nome_completo, departamento, cargo, ativo, data_criacao, data_atualizacao
       FROM usuarios WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    res.status(500).json({ error: 'Erro ao buscar usuário' });
  }
});

// PUT /api/usuarios/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome_completo, departamento, cargo, ativo } = req.body;

    const result = await pool.query(
      `UPDATE usuarios
       SET nome_completo = COALESCE($2, nome_completo),
           departamento = COALESCE($3, departamento),
           cargo = COALESCE($4, cargo),
           ativo = COALESCE($5, ativo),
           data_atualizacao = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, email, nome_completo, departamento, cargo, ativo, data_criacao, data_atualizacao`,
      [id, nome_completo || null, departamento || null, cargo || null, ativo !== undefined ? ativo : null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Erro ao atualizar usuário' });
  }
});

// DELETE /api/usuarios/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM usuarios WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    res.status(500).json({ error: 'Erro ao deletar usuário' });
  }
});

export default router;
