import { Router, Request, Response } from 'express';
import { pool } from '../database';
import { RespostaQuestao, validarRespostaQuestao } from '../models/RespostaQuestao';
import { CalculoEscoreService } from '../services/CalculoEscoreService';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { resultado_teste_id, questao_id, opcao_resposta_id, resposta_texto, tempo_resposta_segundos } = req.body;

    const validacao = validarRespostaQuestao({
      resultado_teste_id,
      questao_id,
      opcao_resposta_id,
      resposta_texto
    });

    if (!validacao.valido) {
      return res.status(400).json({ erro: 'Validacao falhou', detalhes: validacao.erros });
    }

    const { pontos, correta } = await CalculoEscoreService.calcularPontuacaoResposta(
      questao_id,
      opcao_resposta_id,
      resposta_texto
    );

    const query = `
      INSERT INTO resposta_questao 
      (resultado_teste_id, questao_id, opcao_resposta_id, resposta_texto, correta, pontos_obtidos, tempo_resposta_segundos)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const result = await pool.query(query, [
      resultado_teste_id,
      questao_id,
      opcao_resposta_id,
      resposta_texto,
      correta,
      pontos,
      tempo_resposta_segundos || 0
    ]);

    res.status(201).json(result.rows[0]);
  } catch (erro) {
    console.error('Erro ao criar resposta de questao:', erro);
    res.status(500).json({ erro: 'Erro ao criar resposta de questao' });
  }
});

router.get('/resultado/:resultadoTesteId', async (req: Request, res: Response) => {
  try {
    const { resultadoTesteId } = req.params;
    const { limite = 100, offset = 0 } = req.query;

    const countQuery = 'SELECT COUNT(*) as total FROM resposta_questao WHERE resultado_teste_id = $1';
    const countResult = await pool.query(countQuery, [resultadoTesteId]);
    const total = parseInt(countResult.rows[0].total);

    const query = `
      SELECT 
        rq.*,
        q.enunciado as questao_enunciado,
        q.tipo as questao_tipo,
        q.dificuldade as questao_dificuldade,
        o.texto as opcao_texto,
        o.correta as opcao_correta
      FROM resposta_questao rq
      LEFT JOIN questao q ON q.id = rq.questao_id
      LEFT JOIN opcao_resposta o ON o.id = rq.opcao_resposta_id
      WHERE rq.resultado_teste_id = $1
      ORDER BY rq.data_criacao
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [resultadoTesteId, limite, offset]);
    
    res.json({
      dados: result.rows,
      total,
      limite: parseInt(limite as string),
      offset: parseInt(offset as string)
    });
  } catch (erro) {
    console.error('Erro ao obter respostas de questoes:', erro);
    res.status(500).json({ erro: 'Erro ao obter respostas de questoes' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deleteQuery = `
      DELETE FROM resposta_questao
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query(deleteQuery, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Resposta de questao nao encontrada' });
    }

    res.json({ mensagem: 'Resposta deletada com sucesso' });
  } catch (erro) {
    console.error('Erro ao deletar resposta de questao:', erro);
    res.status(500).json({ erro: 'Erro ao deletar resposta de questao' });
  }
});

export default router;
