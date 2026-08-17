import express from 'express';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/questoes/:testeId
router.get('/:testeId', authenticate, async (req, res) => {
  try {
    const { testeId } = req.params;
    const result = await pool.query(
      `SELECT id, teste_id, enunciado, tipo, ordem, data_criacao, data_atualizacao
       FROM questoes
       WHERE teste_id = $1
       ORDER BY ordem ASC`,
      [testeId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar questões:', error);
    res.status(500).json({ error: 'Erro ao listar questões' });
  }
});

// POST /api/questoes
router.post('/', authenticate, async (req, res) => {
  try {
    const { teste_id, enunciado, tipo, ordem } = req.body;

    if (!teste_id || !enunciado || !tipo || ordem === undefined) {
      return res.status(400).json({ error: 'teste_id, enunciado, tipo e ordem são obrigatórios' });
    }

    // Verificar se teste existe
    const testeCheck = await pool.query(
      'SELECT id FROM testes WHERE id = $1',
      [teste_id]
    );
    if (testeCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Teste não encontrado' });
    }

    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO questoes (id, teste_id, enunciado, tipo, ordem)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, teste_id, enunciado, tipo, ordem, data_criacao, data_atualizacao`,
      [id, teste_id, enunciado, tipo, ordem]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar questão:', error);
    res.status(500).json({ error: 'Erro ao criar questão' });
  }
});

// PUT /api/questoes/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { enunciado, tipo, ordem } = req.body;

    const result = await pool.query(
      `UPDATE questoes
       SET enunciado = COALESCE($2, enunciado),
           tipo = COALESCE($3, tipo),
           ordem = COALESCE($4, ordem),
           data_atualizacao = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, teste_id, enunciado, tipo, ordem, data_criacao, data_atualizacao`,
      [id, enunciado || null, tipo || null, ordem || null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Questão não encontrada' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar questão:', error);
    res.status(500).json({ error: 'Erro ao atualizar questão' });
  }
});

// DELETE /api/questoes/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM questoes WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Questão não encontrada' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar questão:', error);
    res.status(500).json({ error: 'Erro ao deletar questão' });
  }
});

export default router;
