import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { AplicacaoService } from '../services/AplicacaoService';

const router = Router();
const aplicacaoService = new AplicacaoService();

// GET /api/aplicacoes - listar aplicações do usuário autenticado
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { cicloId, status } = req.query;
    const aplicacoes = await aplicacaoService.listarPorUsuario(userId, {
      cicloId: cicloId as string,
      status: status as string,
    });
    res.json(aplicacoes);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/aplicacoes/:id - detalhar aplicação
router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const aplicacao = await aplicacaoService.buscarPorId(req.params.id, userId);
    if (!aplicacao) return res.status(404).json({ error: 'Aplicação não encontrada' });
    res.json(aplicacao);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/aplicacoes - iniciar aplicação de teste
router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { testeId, cicloId } = req.body;
    if (!testeId) return res.status(400).json({ error: 'testeId é obrigatório' });
    const aplicacao = await aplicacaoService.iniciar({ testeId, cicloId, usuarioId: userId });
    res.status(201).json(aplicacao);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/aplicacoes/:id/responder - registrar resposta a uma questão
router.put('/:id/responder', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { questaoId, opcaoRespostaId, respostaTexto } = req.body;
    if (!questaoId) return res.status(400).json({ error: 'questaoId é obrigatório' });
    const resultado = await aplicacaoService.responder(req.params.id, userId, {
      questaoId,
      opcaoRespostaId,
      respostaTexto,
    });
    res.json(resultado);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/aplicacoes/:id/finalizar - finalizar aplicação
router.post('/:id/finalizar', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const aplicacao = await aplicacaoService.finalizar(req.params.id, userId);
    res.json(aplicacao);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/aplicacoes/:id/resultado - obter resultado da aplicação
router.get('/:id/resultado', authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const resultado = await aplicacaoService.obterResultado(req.params.id, userId);
    if (!resultado) return res.status(404).json({ error: 'Resultado não encontrado' });
    res.json(resultado);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
