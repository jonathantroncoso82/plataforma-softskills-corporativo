import express from 'express';
import { pool } from '../database/connection';
import { authenticate } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// GET /api/resultados-testes/usuario/:usuarioId
router.get('/usuario/:usuarioId', authenticate, async (req, res) => {
  try {
    const { usuarioId } = req.params;
    const result = await pool.query(
      `SELECT rt.id, rt.usuario_id, rt.teste_id, rt.pontuacao, rt.percentual, rt.respostas_corretas,
              rt.total_questoes, rt.tempo_gasto_minutos, rt.data_realizacao, rt.data_criacao,
              t.titulo as teste_titulo
       FROM resultados_testes rt
       LEFT JOIN testes t ON rt.teste_id = t.id
       WHERE rt.usuario_id = $1
       ORDER BY rt.data_realizacao DESC`,
      [usuarioId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao listar resultados:', error);
    res.status(500).json({ error: 'Erro ao listar resultados' });
  }
});

// GET /api/resultados-testes/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT rt.id, rt.usuario_id, rt.teste_id, rt.pontuacao, rt.percentual, rt.respostas_corretas,
              rt.total_questoes, rt.tempo_gasto_minutos, rt.data_realizacao, rt.data_criacao,
              t.titulo as teste_titulo
       FROM resultados_testes rt
       LEFT JOIN testes t ON rt.teste_id = t.id
       WHERE rt.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Resultado não encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar resultado:', error);
    res.status(500).json({ error: 'Erro ao buscar resultado' });
  }
});

// POST /api/resultados-testes
router.post('/', authenticate, async (req, res) => {
  try {
    const { usuario_id, teste_id, pontuacao, percentual, respostas_corretas, total_questoes, tempo_gasto_minutos } = req.body;

    if (!usuario_id || !teste_id || pontuacao === undefined || percentual === undefined || respostas_corretas === undefined || !total_questoes) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const id = uuidv4();
    const result = await pool.query(
      `INSERT INTO resultados_testes (id, usuario_id, teste_id, pontuacao, percentual, respostas_corretas, total_questoes, tempo_gasto_minutos, data_realizacao)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
       RETURNING id, usuario_id, teste_id, pontuacao, percentual, respostas_corretas, total_questoes, tempo_gasto_minutos, data_realizacao, data_criacao`,
      [id, usuario_id, teste_id, pontuacao, percentual, respostas_corretas, total_questoes, tempo_gasto_minutos || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao criar resultado:', error);
    res.status(500).json({ error: 'Erro ao criar resultado' });
  }
});

// PUT /api/resultados-testes/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { pontuacao, percentual, respostas_corretas, tempo_gasto_minutos } = req.body;

    const result = await pool.query(
      `UPDATE resultados_testes
       SET pontuacao = COALESCE($2, pontuacao),
           percentual = COALESCE($3, percentual),
           respostas_corretas = COALESCE($4, respostas_corretas),
           tempo_gasto_minutos = COALESCE($5, tempo_gasto_minutos)
       WHERE id = $1
       RETURNING id, usuario_id, teste_id, pontuacao, percentual, respostas_corretas, total_questoes, tempo_gasto_minutos, data_realizacao, data_criacao`,
      [id, pontuacao || null, percentual || null, respostas_corretas || null, tempo_gasto_minutos || null]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Resultado não encontrado' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar resultado:', error);
    res.status(500).json({ error: 'Erro ao atualizar resultado' });
  }
});

export default router;
