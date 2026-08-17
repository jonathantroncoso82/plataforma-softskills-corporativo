import { pool } from '../database/connection';

export interface ScoreResult {
  pontuacaoTotal: number;
  pontuacaoMaxima: number;
  percentual: number;
  categoria: string;
  detalhesPorCompetencia: Array<{
    competenciaId: number;
    competenciaNome: string;
    pontuacao: number;
    pontuacaoMaxima: number;
    percentual: number;
  }>;
}

export async function calcularPontuacao(aplicacaoId: number): Promise<ScoreResult> {
  // Buscar respostas com opções e questões
  const respostasResult = await pool.query<{
    questao_id: number;
    opcao_id: number;
    peso: number;
    valor_disc: string | null;
    competencia_id: number | null;
    competencia_nome: string | null;
  }>(
    `SELECT
       ra.questao_id,
       ra.opcao_resposta_id AS opcao_id,
       COALESCE(opr.peso, 1) AS peso,
       opr.valor_disc,
       mc.competencia_id,
       c.nome AS competencia_nome
     FROM respostas_aplicacao ra
     JOIN opcoes_resposta opr ON opr.id = ra.opcao_resposta_id
     LEFT JOIN mapeamento_competencias mc ON mc.questao_id = ra.questao_id
     LEFT JOIN competencias c ON c.id = mc.competencia_id
     WHERE ra.aplicacao_id = $1`,
    [aplicacaoId]
  );

  const respostas = respostasResult.rows;

  if (respostas.length === 0) {
    return {
      pontuacaoTotal: 0,
      pontuacaoMaxima: 0,
      percentual: 0,
      categoria: 'Não avaliado',
      detalhesPorCompetencia: [],
    };
  }

  // Buscar pontuação máxima possível por questão
  const maxResult = await pool.query<{ questao_id: number; max_peso: number }>(
    `SELECT q.id AS questao_id, MAX(COALESCE(opr.peso, 1)) AS max_peso
     FROM questoes q
     JOIN opcoes_resposta opr ON opr.questao_id = q.id
     WHERE q.id = ANY(
       SELECT DISTINCT questao_id FROM respostas_aplicacao WHERE aplicacao_id = $1
     )
     GROUP BY q.id`,
    [aplicacaoId]
  );

  const maxPorQuestao = new Map<number, number>(
    maxResult.rows.map((r) => [r.questao_id, Number(r.max_peso)])
  );

  let pontuacaoTotal = 0;
  let pontuacaoMaxima = 0;

  const competenciaMap = new Map<
    number,
    { nome: string; pontuacao: number; pontuacaoMaxima: number }
  >();

  const questoesProcessadas = new Set<number>();

  for (const r of respostas) {
    const peso = Number(r.peso);
    pontuacaoTotal += peso;

    if (!questoesProcessadas.has(r.questao_id)) {
      pontuacaoMaxima += maxPorQuestao.get(r.questao_id) ?? 1;
      questoesProcessadas.add(r.questao_id);
    }

    if (r.competencia_id !== null && r.competencia_nome !== null) {
      const entry = competenciaMap.get(r.competencia_id) ?? {
        nome: r.competencia_nome,
        pontuacao: 0,
        pontuacaoMaxima: 0,
      };
      entry.pontuacao += peso;
      competenciaMap.set(r.competencia_id, entry);
    }
  }

  // Calcular máximo por competência
  for (const [compId, entry] of competenciaMap) {
    const questoesCompResult = await pool.query<{ questao_id: number }>(
      `SELECT DISTINCT questao_id FROM mapeamento_competencias WHERE competencia_id = $1`,
      [compId]
    );
    let maxComp = 0;
    for (const qr of questoesCompResult.rows) {
      maxComp += maxPorQuestao.get(qr.questao_id) ?? 1;
    }
    entry.pontuacaoMaxima = maxComp || entry.pontuacao;
  }

  const percentual =
    pontuacaoMaxima > 0 ? Math.round((pontuacaoTotal / pontuacaoMaxima) * 100) : 0;

  const categoria = classificarCategoria(percentual);

  const detalhesPorCompetencia = Array.from(competenciaMap.entries()).map(([id, val]) => ({
    competenciaId: id,
    competenciaNome: val.nome,
    pontuacao: val.pontuacao,
    pontuacaoMaxima: val.pontuacaoMaxima,
    percentual:
      val.pontuacaoMaxima > 0
        ? Math.round((val.pontuacao / val.pontuacaoMaxima) * 100)
        : 0,
  }));

  return { pontuacaoTotal, pontuacaoMaxima, percentual, categoria, detalhesPorCompetencia };
}

function classificarCategoria(percentual: number): string {
  if (percentual >= 90) return 'Excelente';
  if (percentual >= 75) return 'Bom';
  if (percentual >= 60) return 'Satisfatório';
  if (percentual >= 40) return 'Regular';
  return 'Necessita Desenvolvimento';
}

export function calcularPerfilDISC(
  respostas: Array<{ valor_disc: string | null; peso: number }>
): Record<string, number> {
  const perfil: Record<string, number> = { D: 0, I: 0, S: 0, C: 0 };

  for (const r of respostas) {
    if (r.valor_disc && perfil[r.valor_disc] !== undefined) {
      perfil[r.valor_disc] += Number(r.peso);
    }
  }

  return perfil;
}

export function calcularAncoraCarreira(
  respostas: Array<{ valor_disc: string | null; peso: number }>
): string {
  const scores: Record<string, number> = {};

  for (const r of respostas) {
    if (r.valor_disc) {
      scores[r.valor_disc] = (scores[r.valor_disc] ?? 0) + Number(r.peso);
    }
  }

  if (Object.keys(scores).length === 0) return 'Não identificado';

  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}
