import { pool } from '../database/connection';

export interface DimensaoResultado {
  dimensao: string;
  pontuacao: number;
  percentual: number;
  descricao: string;
}

export interface ResultadoCalculado {
  aplicacaoId: number;
  testeId: number;
  tipoTeste: string;
  pontuacaoTotal: number;
  pontuacaoMaxima: number;
  percentualAcerto: number;
  dimensoes: DimensaoResultado[];
  perfil: string;
  descricaoPerfil: string;
  recomendacoes: string[];
}

export class ResultadoService {
  async calcularResultado(aplicacaoId: number): Promise<ResultadoCalculado> {
    const client = await pool.connect();
    try {
      // Busca informações da aplicação e do teste
      const aplicacaoRes = await client.query(
        `SELECT at2.*, t.nome as teste_nome, t.tipo as teste_tipo, t.id as teste_id
         FROM aplicacoes_teste at2
         JOIN testes t ON t.id = at2.teste_id
         WHERE at2.id = $1`,
        [aplicacaoId]
      );

      if (aplicacaoRes.rows.length === 0) {
        throw new Error('Aplicação não encontrada');
      }

      const aplicacao = aplicacaoRes.rows[0];
      const tipoTeste = aplicacao.teste_tipo || 'generico';

      // Busca todas as respostas com pontuação das opções
      const respostasRes = await client.query(
        `SELECT ra.questao_id, ra.opcao_resposta_id,
                or2.peso, or2.dimensao, or2.texto as opcao_texto,
                q.texto as questao_texto, q.peso as questao_peso
         FROM respostas_aplicacao ra
         JOIN opcoes_resposta or2 ON or2.id = ra.opcao_resposta_id
         JOIN questoes q ON q.id = ra.questao_id
         WHERE ra.aplicacao_id = $1`,
        [aplicacaoId]
      );

      const respostas = respostasRes.rows;

      if (respostas.length === 0) {
        return this.resultadoVazio(aplicacaoId, aplicacao.teste_id, tipoTeste);
      }

      // Cálculo de pontuação total
      let pontuacaoTotal = 0;
      let pontuacaoMaxima = 0;

      for (const r of respostas) {
        const peso = parseFloat(r.peso) || 0;
        const questaPeso = parseFloat(r.questao_peso) || 1;
        pontuacaoTotal += peso * questaPeso;
        pontuacaoMaxima += 5 * questaPeso; // assume máximo de 5 por questão
      }

      const percentualAcerto = pontuacaoMaxima > 0
        ? Math.round((pontuacaoTotal / pontuacaoMaxima) * 100)
        : 0;

      // Agrupa por dimensão (para DISC, Âncora de Carreira, etc.)
      const dimensoesMap: Record<string, { total: number; count: number; max: number }> = {};
      for (const r of respostas) {
        const dim = r.dimensao || 'Geral';
        if (!dimensoesMap[dim]) {
          dimensoesMap[dim] = { total: 0, count: 0, max: 0 };
        }
        dimensoesMap[dim].total += parseFloat(r.peso) || 0;
        dimensoesMap[dim].count += 1;
        dimensoesMap[dim].max += 5;
      }

      const dimensoes: DimensaoResultado[] = Object.entries(dimensoesMap).map(
        ([dimensao, dados]) => ({
          dimensao,
          pontuacao: Math.round(dados.total * 10) / 10,
          percentual: dados.max > 0 ? Math.round((dados.total / dados.max) * 100) : 0,
          descricao: this.descricaoDimensao(dimensao, tipoTeste),
        })
      );

      // Ordena dimensões por pontuação decrescente
      dimensoes.sort((a, b) => b.pontuacao - a.pontuacao);

      // Determina perfil dominante
      const { perfil, descricaoPerfil, recomendacoes } = this.determinarPerfil(
        dimensoes,
        tipoTeste,
        percentualAcerto
      );

      return {
        aplicacaoId,
        testeId: aplicacao.teste_id,
        tipoTeste,
        pontuacaoTotal: Math.round(pontuacaoTotal * 10) / 10,
        pontuacaoMaxima: Math.round(pontuacaoMaxima * 10) / 10,
        percentualAcerto,
        dimensoes,
        perfil,
        descricaoPerfil,
        recomendacoes,
      };
    } finally {
      client.release();
    }
  }

  private resultadoVazio(
    aplicacaoId: number,
    testeId: number,
    tipoTeste: string
  ): ResultadoCalculado {
    return {
      aplicacaoId,
      testeId,
      tipoTeste,
      pontuacaoTotal: 0,
      pontuacaoMaxima: 0,
      percentualAcerto: 0,
      dimensoes: [],
      perfil: 'Indefinido',
      descricaoPerfil: 'Não há respostas suficientes para calcular o perfil.',
      recomendacoes: [],
    };
  }

  private descricaoDimensao(dimensao: string, tipoTeste: string): string {
    const descricoesDISC: Record<string, string> = {
      D: 'Dominância — foco em resultados, assertividade e controle',
      I: 'Influência — foco em pessoas, comunicação e entusiasmo',
      S: 'eStabilidade — foco em cooperação, paciência e constância',
      C: 'Conformidade — foco em qualidade, precisão e análise',
    };

    const descricoesAncora: Record<string, string> = {
      'Competência Técnica': 'Valoriza expertise e especialização na área de atuação',
      'Competência Gerencial': 'Motivado por liderança, integração e responsabilidade sobre outros',
      'Autonomia': 'Prioriza independência e liberdade para definir o próprio trabalho',
      'Segurança': 'Busca estabilidade, previsibilidade e comprometimento organizacional',
      'Empreendedorismo': 'Deseja criar algo novo, com impacto e propriedade',
      'Serviço/Dedicação': 'Motivado por contribuir para causas que considera importantes',
      'Desafio Puro': 'Impulsionado por competição, problemas difíceis e superação',
      'Estilo de Vida': 'Equilibra carreira com vida pessoal e necessidades individuais',
    };

    if (tipoTeste === 'DISC') {
      return descricoesDISC[dimensao] || dimensao;
    }
    if (tipoTeste === 'ancora_carreira' || tipoTeste === 'ancora') {
      return descricoesAncora[dimensao] || dimensao;
    }
    return dimensao;
  }

  private determinarPerfil(
    dimensoes: DimensaoResultado[],
    tipoTeste: string,
    percentualAcerto: number
  ): { perfil: string; descricaoPerfil: string; recomendacoes: string[] } {
    if (dimensoes.length === 0) {
      return {
        perfil: 'Indefinido',
        descricaoPerfil: 'Sem dados suficientes.',
        recomendacoes: [],
      };
    }

    const dominante = dimensoes[0];

    if (tipoTeste === 'DISC') {
      const perfisDISC: Record<string, { desc: string; recs: string[] }> = {
        D: {
          desc: 'Perfil Dominante: você é direto, decisivo e orientado a resultados. Tende a liderar pelo exemplo e agir com rapidez.',
          recs: [
            'Desenvolva habilidades de escuta ativa para construir relações mais sólidas',
            'Pratique paciência em processos que exigem construção gradual',
            'Invista em inteligência emocional para melhorar a gestão de conflitos',
          ],
        },
        I: {
          desc: 'Perfil Influente: você é entusiasta, comunicativo e inspira as pessoas ao redor. Trabalha bem em equipe e cria conexões com facilidade.',
          recs: [
            'Desenvolva foco e disciplina para concluir tarefas de longo prazo',
            'Pratique organização e atenção a detalhes',
            'Cultive habilidades analíticas para embasar suas ideias com dados',
          ],
        },
        S: {
          desc: 'Perfil Estável: você é confiável, paciente e excelente colaborador. Valoriza harmonia e consistência no ambiente de trabalho.',
          recs: [
            'Desenvolva assertividade para expressar suas opiniões com mais clareza',
            'Pratique adaptabilidade frente a mudanças rápidas',
            'Cultive disposição para assumir posições de liderança quando necessário',
          ],
        },
        C: {
          desc: 'Perfil Conformidade: você é analítico, criterioso e orientado à qualidade. Toma decisões baseadas em fatos e dados.',
          recs: [
            'Desenvolva flexibilidade para aceitar soluções "boas o suficiente"',
            'Pratique comunicação mais objetiva e menos técnica com diferentes públicos',
            'Cultive habilidades interpessoais para colaborar com perfis mais intuitivos',
          ],
        },
      };

      const dados = perfisDISC[dominante.dimensao] || {
        desc: `Perfil predominante: ${dominante.dimensao}`,
        recs: [],
      };

      return {
        perfil: `${dominante.dimensao} — ${dominante.percentual}%`,
        descricaoPerfil: dados.desc,
        recomendacoes: dados.recs,
      };
    }

    if (tipoTeste === 'ancora_carreira' || tipoTeste === 'ancora') {
      return {
        perfil: dominante.dimensao,
        descricaoPerfil: `Sua âncora de carreira dominante é "${dominante.dimensao}". ${this.descricaoDimensao(dominante.dimensao, tipoTeste)}`,
        recomendacoes: [
          `Busque oportunidades que fortaleçam sua âncora "${dominante.dimensao}"`,
          'Converse com seu gestor sobre como alinhar projetos ao seu perfil motivacional',
          'Considere mentoria com profissionais que compartilham a mesma âncora',
        ],
      };
    }

    // Genérico
    const nivel =
      percentualAcerto >= 80
        ? 'Alto'
        : percentualAcerto >= 60
        ? 'Intermediário'
        : 'Em Desenvolvimento';

    return {
      perfil: `${nivel} — ${percentualAcerto}%`,
      descricaoPerfil: `Resultado ${nivel.toLowerCase()} com ${percentualAcerto}% de aproveitamento na avaliação.`,
      recomendacoes:
        percentualAcerto < 60
          ? [
              'Invista em capacitações focadas nas competências avaliadas',
              'Busque feedback do seu gestor sobre pontos de melhoria',
              'Estabeleça um plano de desenvolvimento individual (PDI)',
            ]
          : [
              'Continue desenvolvendo as competências identificadas',
              'Compartilhe seu conhecimento com colegas de equipe',
              'Explore novas responsabilidades alinhadas ao seu perfil',
            ],
    };
  }
}
