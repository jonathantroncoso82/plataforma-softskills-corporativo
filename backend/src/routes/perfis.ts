import express from 'express';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/perfis/:usuarioId
router.get('/:usuarioId', authenticate, async (req, res) => {
  try {
    const { usuarioId } = req.params;
    const result = await pool.query(
      `SELECT id, usuario_id, cargo, nivel_experiencia, area_atuacao, data_admissao, ativo, data_criacao, data_atualizacao
       FROM perfis_funcionarios
       WHERE usuario_id = $1`,
      [usuarioId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    res.status(500).json({ error: 'Erro ao buscar perfil' });
  }
});

// POST /api/perfis
router.post('/', authenticate, async (req, res) => {
  try {
    const { usuario_id, cargo, nivel_experiencia, area_atuacao, data_admissao } = req.body;

    if (!usuario_id || !cargo || !nivel_experiencia || !area_atuacao) {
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

    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO perfis_funcionarios (id, usuario_id, cargo, nivel_experiencia, area_atuacao, data_admissao, ativo)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       RETURNING id, usuario_id, cargo, nivel_experiencia, area_atuacao, data_admissao, ativo, data_criacao, data_atualizacao`,
      [id, usuario_id, cargo, nivel_experiencia, area_atuacao, data_admissao || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar perfil:', error);
    res.status(500).json({ error: 'Erro ao criar perfil' });
  }
});

// PUT /api/perfis/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { cargo, nivel_experiencia, area_atuacao, ativo } = req.body;

    const result = await pool.query(
      `UPDATE perfis_funcionarios
       SET cargo = COALESCE($2, cargo),
           nivel_experiencia = COALESCE($3, nivel_experiencia),
           area_atuacao = COALESCE($4, area_atuacao),
           ativo = COALESCE($5, ativo),
           data_atualizacao = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, usuario_id, cargo, nivel_experiencia, area_atuacao, data_admissao, ativo, data_criacao, data_atualizacao`,
      [id, cargo || null, nivel_experiencia || null, area_atuacao || null, ativo !== undefined ? ativo : null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ error: 'Erro ao atualizar perfil' });
  }
});

// DELETE /api/perfis/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM perfis_funcionarios WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar perfil:', error);
    res.status(500).json({ error: 'Erro ao deletar perfil' });
  }
});

export default router;
