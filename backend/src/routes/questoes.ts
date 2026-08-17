import { Router, Request, Response } from 'express';
import { pool } from '../database';
import { validateSchema } from '../middleware/validate';
import { Questao, CategoriaTeste, OpcaoResposta } from '../models/Questao';

const router = Router();

router.get('/teste/:testeId', async (req: Request, res: Response) => {
  try {
    const { testeId } = req.params;
    const { limite = 100, offset = 0 } = req.query;

    const countQuery = `
      SELECT COUNT(*) as total FROM questao q
      WHERE q.ativa = true
    `;
    const countResult = await pool.query(countQuery);
    const total = parseInt(countResult.rows[0].total);

    const query = `
      SELECT 
        q.*,
        json_agg(
          json_build_object(
            'id', o.id,
            'texto', o.texto,
            'correta', o.correta,
            'peso_pontuacao', o.peso_pontuacao,
            'ordem', o.ordem
          ) ORDER BY o.ordem
        ) as opcoes
      FROM questao q
      LEFT JOIN opcao_resposta o ON o.questao_id = q.id
      WHERE q.ativa = true
      GROUP BY q.id
      ORDER BY q.data_criacao DESC
      LIMIT $1 OFFSET $2
    `;

    const result = await pool.query(query, [limite, offset]);
    
    res.json({
      dados: result.rows,
      total,
      limite: parseInt(limite as string),
      offset: parseInt(offset as string)
    });
  } catch (erro) {
    console.error('Erro ao obter questoes do teste:', erro);
    res.status(500).json({ erro: 'Erro ao obter questoes' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        q.*,
        json_agg(
          json_build_object(
            'id', o.id,
            'texto', o.texto,
            'correta', o.correta,
            'peso_pontuacao', o.peso_pontuacao,
            'ordem', o.ordem
          ) ORDER BY o.ordem
        ) as opcoes
      FROM questao q
      LEFT JOIN opcao_resposta o ON o.questao_id = q.id
      WHERE q.id = $1
      GROUP BY q.id
    `;

    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Questao nao encontrada' });
    }

    res.json(result.rows[0]);
  } catch (erro) {
    console.error('Erro ao obter questao:', erro);
    res.status(500).json({ erro: 'Erro ao obter questao' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { enunciado, categoria_id, tipo, dificuldade, ativa } = req.body;

    const updateQuery = `
      UPDATE questao
      SET enunciado = COALESCE($1, enunciado),
          categoria_id = COALESCE($2, categoria_id),
          tipo = COALESCE($3, tipo),
          dificuldade = COALESCE($4, dificuldade),
          ativa = COALESCE($5, ativa),
          data_atualizacao = CURRENT_TIMESTAMP
      WHERE id = $6
      RETURNING *
    `;

    const result = await pool.query(updateQuery, [
      enunciado,
      categoria_id,
      tipo,
      dificuldade,
      ativa,
      id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Questao nao encontrada' });
    }

    res.json(result.rows[0]);
  } catch (erro) {
    console.error('Erro ao atualizar questao:', erro);
    res.status(500).json({ erro: 'Erro ao atualizar questao' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deleteQuery = `
      UPDATE questao
      SET ativa = false, data_atualizacao = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query(deleteQuery, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Questao nao encontrada' });
    }

    res.json({ mensagem: 'Questao deletada com sucesso' });
  } catch (erro) {
    console.error('Erro ao deletar questao:', erro);
    res.status(500).json({ erro: 'Erro ao deletar questao' });
  }
});

export default router;
