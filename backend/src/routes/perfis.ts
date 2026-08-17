import { Router, Request, Response } from 'express';
import { pool } from '../database';
import { CalculoEscoreService } from '../services/CalculoEscoreService';

const router = Router();

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        pf.*,
        u.nome as usuario_nome,
        u.email as usuario_email,
        t.titulo as teste_titulo
      FROM perfil_funcionario pf
      LEFT JOIN usuario u ON u.id = pf.usuario_id
      LEFT JOIN teste t ON t.id = pf.teste_id
      WHERE pf.id = $1
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Perfil nao encontrado' });
    }

    res.json(result.rows[0]);
  } catch (erro) {
    console.error('Erro ao obter perfil:', erro);
    res.status(500).json({ erro: 'Erro ao obter perfil' });
  }
});

router.get('/usuario/:usuarioId', async (req: Request, res: Response) => {
  try {
    const { usuarioId } = req.params;
    const { limite = 50, offset = 0 } = req.query;

    const countQuery = 'SELECT COUNT(*) as total FROM perfil_funcionario WHERE usuario_id = $1';
    const countResult = await pool.query(countQuery, [usuarioId]);
    const total = parseInt(countResult.rows[0].total);

    const query = `
      SELECT 
        pf.*,
        t.titulo as teste_titulo,
        t.descricao as teste_descricao
      FROM perfil_funcionario pf
      LEFT JOIN teste t ON t.id = pf.teste_id
      WHERE pf.usuario_id = $1
      ORDER BY pf.data_geracao DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [usuarioId, limite, offset]);

    res.json({
      dados: result.rows,
      total,
      limite: parseInt(limite as string),
      offset: parseInt(offset as string)
    });
  } catch (erro) {
    console.error('Erro ao obter perfis do usuario:', erro);
    res.status(500).json({ erro: 'Erro ao obter perfis do usuario' });
  }
});

router.get('/usuario/:usuarioId/teste/:testeId', async (req: Request, res: Response) => {
  try {
    const { usuarioId, testeId } = req.params;

    const query = `
      SELECT 
        pf.*,
        u.nome as usuario_nome,
        u.email as usuario_email,
        t.titulo as teste_titulo,
        t.descricao as teste_descricao
      FROM perfil_funcionario pf
      LEFT JOIN usuario u ON u.id = pf.usuario_id
      LEFT JOIN teste t ON t.id = pf.teste_id
      WHERE pf.usuario_id = $1 AND pf.teste_id = $2
      ORDER BY pf.data_geracao DESC
      LIMIT 1
    `;

    const result = await pool.query(query, [usuarioId, testeId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Perfil nao encontrado para este usuario e teste' });
    }

    const competenciasQuery = `
      SELECT 
        mc.competencia,
        COUNT(rq.id) as total_questoes,
        SUM(CASE WHEN rq.correta THEN 1 ELSE 0 END) as acertos,
        ROUND((SUM(CASE WHEN rq.correta THEN 1 ELSE 0 END)::numeric / COUNT(rq.id) * 100), 2) as percentual_acerto
      FROM mapeamento_competencia mc
      LEFT JOIN questao q ON q.id = mc.questao_id
      LEFT JOIN resposta_questao rq ON rq.questao_id = q.id
      LEFT JOIN resultado_teste rt ON rt.id = rq.resultado_teste_id
      WHERE rt.usuario_id = $1 AND rt.teste_id = $2
      GROUP BY mc.competencia
      ORDER BY percentual_acerto DESC
    `;

    const competenciasResult = await pool.query(competenciasQuery, [usuarioId, testeId]);

    res.json({
      perfil: result.rows[0],
      competencias: competenciasResult.rows
    });
  } catch (erro) {
    console.error('Erro ao obter perfil do teste:', erro);
    res.status(500).json({ erro: 'Erro ao obter perfil do teste' });
  }
});

export default router;
