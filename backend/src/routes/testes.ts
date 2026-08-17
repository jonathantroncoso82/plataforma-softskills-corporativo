import express from 'express';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/testes
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.id, t.titulo, t.descricao, t.categoria_id, t.tempo_limite_minutos, t.ativo,
              t.data_criacao, t.data_atualizacao, c.nome as categoria_nome
       FROM testes t
       LEFT JOIN categorias_testes c ON t.categoria_id = c.id
       ORDER BY t.data_criacao DESC`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar testes:', error);
    res.status(500).json({ error: 'Erro ao listar testes' });
  }
});

// GET /api/testes/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT t.id, t.titulo, t.descricao, t.categoria_id, t.tempo_limite_minutos, t.ativo,
              t.data_criacao, t.data_atualizacao, c.nome as categoria_nome
       FROM testes t
       LEFT JOIN categorias_testes c ON t.categoria_id = c.id
       WHERE t.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Teste não encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar teste:', error);
    res.status(500).json({ error: 'Erro ao buscar teste' });
  }
});

// POST /api/testes
router.post('/', authenticate, async (req, res) => {
  try {
    const { titulo, descricao, categoria_id, tempo_limite_minutos } = req.body;

    if (!titulo || !categoria_id) {
      return res.status(400).json({ error: 'Título e categoria são obrigatórios' });
    }

    // Verificar se categoria existe
    const categoryCheck = await pool.query(
      'SELECT id FROM categorias_testes WHERE id = $1',
      [categoria_id]
    );
    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Categoria não encontrada' });
    }

    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO testes (id, titulo, descricao, categoria_id, tempo_limite_minutos, ativo)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING id, titulo, descricao, categoria_id, tempo_limite_minutos, ativo, data_criacao, data_atualizacao`,
      [id, titulo, descricao || null, categoria_id, tempo_limite_minutos || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar teste:', error);
    res.status(500).json({ error: 'Erro ao criar teste' });
  }
});

// PUT /api/testes/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descricao, categoria_id, tempo_limite_minutos, ativo } = req.body;

    const result = await pool.query(
      `UPDATE testes
       SET titulo = COALESCE($2, titulo),
           descricao = COALESCE($3, descricao),
           categoria_id = COALESCE($4, categoria_id),
           tempo_limite_minutos = COALESCE($5, tempo_limite_minutos),
           ativo = COALESCE($6, ativo),
           data_atualizacao = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, titulo, descricao, categoria_id, tempo_limite_minutos, ativo, data_criacao, data_atualizacao`,
      [id, titulo || null, descricao || null, categoria_id || null, tempo_limite_minutos || null, ativo !== undefined ? ativo : null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Teste não encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar teste:', error);
    res.status(500).json({ error: 'Erro ao atualizar teste' });
  }
});

// DELETE /api/testes/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM testes WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Teste não encontrado' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar teste:', error);
    res.status(500).json({ error: 'Erro ao deletar teste' });
  }
});

export default router;
