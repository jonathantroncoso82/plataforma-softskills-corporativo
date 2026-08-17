import express from 'express';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/opcoes-resposta/:questaoId
router.get('/:questaoId', authenticate, async (req, res) => {
  try {
    const { questaoId } = req.params;
    const result = await pool.query(
      `SELECT id, questao_id, texto, correta, ordem, data_criacao, data_atualizacao
       FROM opcoes_resposta
       WHERE questao_id = $1
       ORDER BY ordem ASC`,
      [questaoId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar opções:', error);
    res.status(500).json({ error: 'Erro ao listar opções' });
  }
});

// POST /api/opcoes-resposta
router.post('/', authenticate, async (req, res) => {
  try {
    const { questao_id, texto, correta, ordem } = req.body;

    if (!questao_id || !texto || correta === undefined || ordem === undefined) {
      return res.status(400).json({ error: 'questao_id, texto, correta e ordem são obrigatórios' });
    }

    // Verificar se questão existe
    const questaoCheck = await pool.query(
      'SELECT id FROM questoes WHERE id = $1',
      [questao_id]
    );
    if (questaoCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Questão não encontrada' });
    }

    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO opcoes_resposta (id, questao_id, texto, correta, ordem)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, questao_id, texto, correta, ordem, data_criacao, data_atualizacao`,
      [id, questao_id, texto, correta, ordem]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar opção:', error);
    res.status(500).json({ error: 'Erro ao criar opção' });
  }
});

// PUT /api/opcoes-resposta/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { texto, correta, ordem } = req.body;

    const result = await pool.query(
      `UPDATE opcoes_resposta
       SET texto = COALESCE($2, texto),
           correta = COALESCE($3, correta),
           ordem = COALESCE($4, ordem),
           data_atualizacao = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING id, questao_id, texto, correta, ordem, data_criacao, data_atualizacao`,
      [id, texto || null, correta !== undefined ? correta : null, ordem || null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Opção não encontrada' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar opção:', error);
    res.status(500).json({ error: 'Erro ao atualizar opção' });
  }
});

// DELETE /api/opcoes-resposta/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM opcoes_resposta WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Opção não encontrada' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Erro ao deletar opção:', error);
    res.status(500).json({ error: 'Erro ao deletar opção' });
  }
});

export default router;
