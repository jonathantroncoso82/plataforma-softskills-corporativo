import express from 'express';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/competencias
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, nome, descricao, categoria, ativa, data_criacao, data_atualizacao FROM competencias ORDER BY nome'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar competências:', error);
    res.status(500).json({ error: 'Erro ao listar competências' });
  }
});

// POST /api/competencias
router.post('/', authenticate, async (req, res) => {
  try {
    const { nome, descricao, categoria } = req.body;

    if (!nome || !categoria) {
      return res.status(400).json({ error: 'Nome e categoria são obrigatórios' });
    }

    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO competencias (id, nome, descricao, categoria, ativa)
       VALUES ($1, $2, $3, $4, true)
       RETURNING id, nome, descricao, categoria, ativa, data_criacao, data_atualizacao`,
      [id, nome, descricao || null, categoria]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar competência:', error);
    if (error instanceof Error && error.message.includes('unique')) {
      return res.status(409).json({ error: 'Competência com este nome já existe' });
    }
    res.status(500).json({ error: 'Erro ao criar competência' });
  }
});

// PUT /api/competencias/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descricao, categoria, ativa } = req.body;

    const result = await pool.query(
      `UPDATE competencias
       SET nome = COALESCE($2, nome),
           descricao = COALESCE($3, descricao),
           categoria = COALESCE($4, categoria),
           ativa = COALESCE($5, ativa),
           data_atualizacao = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, nome, descricao, categoria, ativa, data_criacao, data_atualizacao`,
      [id, nome || null, descricao || null, categoria || null, ativa !== undefined ? ativa : null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Competência não encontrada' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar competência:', error);
    res.status(500).json({ error: 'Erro ao atualizar competência' });
  }
});

export default router;
