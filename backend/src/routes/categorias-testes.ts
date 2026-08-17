import express from 'express';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/categorias-testes
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, nome, descricao, ativa, data_criacao, data_atualizacao FROM categorias_testes ORDER BY nome'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar categorias:', error);
    res.status(500).json({ error: 'Erro ao listar categorias' });
  }
});

// POST /api/categorias-testes
router.post('/', authenticate, async (req, res) => {
  try {
    const { nome, descricao } = req.body;

    if (!nome) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }

    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO categorias_testes (id, nome, descricao, ativa)
       VALUES ($1, $2, $3, true)
       RETURNING id, nome, descricao, ativa, data_criacao, data_atualizacao`,
      [id, nome, descricao || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar categoria:', error);
    if (error instanceof Error && error.message.includes('unique')) {
      return res.status(409).json({ error: 'Categoria com este nome já existe' });
    }
    res.status(500).json({ error: 'Erro ao criar categoria' });
  }
});

// PUT /api/categorias-testes/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descricao, ativa } = req.body;

    const result = await pool.query(
      `UPDATE categorias_testes
       SET nome = COALESCE($2, nome),
           descricao = COALESCE($3, descricao),
           ativa = COALESCE($4, ativa),
           data_atualizacao = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, nome, descricao, ativa, data_criacao, data_atualizacao`,
      [id, nome || null, descricao || null, ativa !== undefined ? ativa : null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Categoria não encontrada' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error);
    res.status(500).json({ error: 'Erro ao atualizar categoria' });
  }
});

// DELETE /api/categorias-testes/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM categorias_testes WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Categoria não encontrada' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar categoria:', error);
    res.status(500).json({ error: 'Erro ao deletar categoria' });
  }
});

export default router;
