import { Router, Request, Response } from 'express';
import { pool } from '../database';
import { ResultadoService } from '../services/ResultadoService';
import { CalculoEscoreService } from '../services/CalculoEscoreService';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { aplicacao_id, usuario_id, teste_id } = req.body;

    if (!aplicacao_id || !usuario_id || !teste_id) {
      return res.status(400).json({ erro: 'Campos obrigatorios: aplicacao_id, usuario_id, teste_id' });
    }

    const query = `
      INSERT INTO resultado_teste (aplicacao_id, usuario_id, teste_id, status)
      VALUES ($1, $2, $3, 'em_progresso')
      RETURNING *
    `;

    const result = await pool.query(query, [aplicacao_id, usuario_id, teste_id]);
    
    res.status(201).json(result.rows[0]);
  } catch (erro) {
    console.error('Erro ao criar resultado de teste:', erro);
    res.status(500).json({ erro: 'Erro ao criar resultado de teste' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        rt.*,
        u.nome as usuario_nome,
        u.email as usuario_email,
        t.titulo as teste_titulo
      FROM resultado_teste rt
      LEFT JOIN usuario u ON u.id = rt.usuario_id
      LEFT JOIN teste t ON t.id = rt.teste_id
      WHERE rt.id = $1
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Resultado de teste nao encontrado' });
    }

    const respostasQuery = `
      SELECT 
        rq.*,
        q.enunciado as questao_enunciado,
        o.texto as opcao_texto
      FROM resposta_questao rq
      LEFT JOIN questao q ON q.id = rq.questao_id
      LEFT JOIN opcao_resposta o ON o.id = rq.opcao_resposta_id
      WHERE rq.resultado_teste_id = $1
      ORDER BY rq.data_criacao
    `;

    const respostasResult = await pool.query(respostasQuery, [id]);
    
    res.json({
      resultado: result.rows[0],
      respostas: respostasResult.rows
    });
  } catch (erro) {
    console.error('Erro ao obter resultado de teste:', erro);
    res.status(500).json({ erro: 'Erro ao obter resultado de teste' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { escore_total, escore_percentual, tempo_total_segundos, status, data_conclusao } = req.body;

    const updateQuery = `
      UPDATE resultado_teste
      SET escore_total = COALESCE($1, escore_total),
          escore_percentual = COALESCE($2, escore_percentual),
          tempo_total_segundos = COALESCE($3, tempo_total_segundos),
          status = COALESCE($4, status),
          data_conclusao = COALESCE($5, data_conclusao),
          data_atualizacao = CURRENT_TIMESTAMP
      WHERE id = $6
      RETURNING *
    `;

    const result = await pool.query(updateQuery, [
      escore_total,
      escore_percentual,
      tempo_total_segundos,
      status,
      data_conclusao,
      id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Resultado de teste nao encontrado' });
    }

    res.json(result.rows[0]);
  } catch (erro) {
    console.error('Erro ao atualizar resultado de teste:', erro);
    res.status(500).json({ erro: 'Erro ao atualizar resultado de teste' });
  }
});

router.get('/usuario/:usuarioId', async (req: Request, res: Response) => {
  try {
    const { usuarioId } = req.params;
    const { limite = 50, offset = 0, status } = req.query;

    let countQuery = 'SELECT COUNT(*) as total FROM resultado_teste WHERE usuario_id = $1';
    let query = `
      SELECT 
        rt.*,
        t.titulo as teste_titulo,
        t.descricao as teste_descricao
      FROM resultado_teste rt
      LEFT JOIN teste t ON t.id = rt.teste_id
      WHERE rt.usuario_id = $1
    `;

    const params: any[] = [usuarioId];

    if (status) {
      countQuery += ' AND status = $2';
      query += ' AND rt.status = $2';
      params.push(status);
    }

    query += ` ORDER BY rt.data_inicio DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limite, offset);

    const countResult = await pool.query(countQuery, params.slice(0, params.length - 2));
    const total = parseInt(countResult.rows[0].total);

    const result = await pool.query(query, params);
    
    res.json({
      dados: result.rows,
      total,
      limite: parseInt(limite as string),
      offset: parseInt(offset as string)
    });
  } catch (erro) {
    console.error('Erro ao obter resultados de testes do usuario:', erro);
    res.status(500).json({ erro: 'Erro ao obter resultados de testes' });
  }
});

export default router;
