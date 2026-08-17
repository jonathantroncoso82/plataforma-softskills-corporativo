import { Router, Request, Response } from 'express';
import { EvolucaoService } from '../services/EvolucaoService';
import { Evolucao, CriacaoEvolucao } from '../models/Evolucao';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { limite = 50, offset = 0 } = req.query;

    const { dados, total } = await EvolucaoService.obterTodas(
      parseInt(limite as string),
      parseInt(offset as string)
    );

    res.json({
      dados,
      total,
      limite: parseInt(limite as string),
      offset: parseInt(offset as string)
    });
  } catch (erro) {
    console.error('Erro ao obter evolucoes:', erro);
    res.status(500).json({ erro: 'Erro ao obter evolucoes' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const evolucao = await EvolucaoService.obterPorId(id);

    if (!evolucao) {
      return res.status(404).json({ erro: 'Evolucao nao encontrada' });
    }

    res.json(evolucao);
  } catch (erro) {
    console.error('Erro ao obter evolucao:', erro);
    res.status(500).json({ erro: 'Erro ao obter evolucao' });
  }
});

router.get('/usuario/:usuarioId', async (req: Request, res: Response) => {
  try {
    const { usuarioId } = req.params;
    const { limite = 50, offset = 0 } = req.query;

    const { dados, total } = await EvolucaoService.obterPorUsuario(
      usuarioId,
      parseInt(limite as string),
      parseInt(offset as string)
    );

    res.json({
      dados,
      total,
      limite: parseInt(limite as string),
      offset: parseInt(offset as string)
    });
  } catch (erro) {
    console.error('Erro ao obter evolucao do usuario:', erro);
    res.status(500).json({ erro: 'Erro ao obter evolucao do usuario' });
  }
});

router.post('/usuario/:usuarioId/periodo', async (req: Request, res: Response) => {
  try {
    const { usuarioId } = req.params;
    const { teste_id, periodo_inicio, periodo_fim } = req.body;

    if (!teste_id || !periodo_inicio || !periodo_fim) {
      return res.status(400).json({ erro: 'Campos obrigatorios: teste_id, periodo_inicio, periodo_fim' });
    }

    const evolucao = await EvolucaoService.calcularEvolucaoPeriodo(
      usuarioId,
      teste_id,
      new Date(periodo_inicio),
      new Date(periodo_fim)
    );

    res.status(201).json(evolucao);
  } catch (erro) {
    console.error('Erro ao calcular evolucao do periodo:', erro);
    res.status(500).json({ erro: 'Erro ao calcular evolucao' });
  }
});

router.get('/usuario/:usuarioId/tendencia', async (req: Request, res: Response) => {
  try {
    const { usuarioId } = req.params;
    const { teste_id } = req.query;

    if (!teste_id) {
      return res.status(400).json({ erro: 'Parametro obrigatorio: teste_id' });
    }

    const tendencia = await EvolucaoService.analisarTendencia(usuarioId, teste_id as string);

    res.json(tendencia);
  } catch (erro) {
    console.error('Erro ao analisar tendencia:', erro);
    res.status(500).json({ erro: 'Erro ao analisar tendencia' });
  }
});

export default router;
