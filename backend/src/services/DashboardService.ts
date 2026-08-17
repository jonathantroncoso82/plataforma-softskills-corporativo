import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { MetricasConsolidadas } from '../entities/MetricasConsolidadas';
import { PerfilDetalhado } from '../entities/PerfilDetalhado';
import { Ciclo } from '../entities/Ciclo';
import { Departamento } from '../entities/Departamento';
import { Funcionario } from '../entities/Funcionario';
import { Usuario } from '../entities/Usuario';

interface KPIData {
  nome: string;
  valor: number;
  meta: number;
  percentual_atingimento: number;
  tendencia: 'acima' | 'abaixo' | 'estavel';
}

interface DistribuicaoDesempenho {
  faixa: string;
  quantidade: number;
  percentual: number;
}

@Injectable()
export class DashboardService {
  private logger = new Logger(DashboardService.name);

  constructor(
    @InjectRepository(MetricasConsolidadas)
    private metricasRepository: Repository<MetricasConsolidadas>,
    @InjectRepository(PerfilDetalhado)
    private perfilDetalhadoRepository: Repository<PerfilDetalhado>,
    @InjectRepository(Ciclo)
    private cicloRepository: Repository<Ciclo>,
    @InjectRepository(Departamento)
    private departamentoRepository: Repository<Departamento>,
    @InjectRepository(Funcionario)
    private funcionarioRepository: Repository<Funcionario>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
  ) {}

  async obterMetricasPorCiclo(cicloId: string): Promise<MetricasConsolidadas> {
    const ciclo = await this.cicloRepository.findOne({ where: { id: cicloId } });
    if (!ciclo) {
      throw new NotFoundException(`Ciclo ${cicloId} não encontrado`);
    }

    let metricas = await this.metricasRepository.findOne({
      where: { ciclo_id: cicloId, departamento_id: null },
      relations: ['ciclo', 'criador', 'atualizador'],
    });

    if (!metricas) {
      this.logger.warn(`Métricas não encontradas para ciclo ${cicloId}, calculando...`);
      metricas = await this.consolidarMetricasPorCiclo(cicloId);
    }

    return metricas;
  }

  async consolidarMetricasPorCiclo(
    cicloId: string,
    usuarioId?: string,
  ): Promise<MetricasConsolidadas> {
    const ciclo = await this.cicloRepository.findOne({ where: { id: cicloId } });
    if (!ciclo) {
      throw new NotFoundException(`Ciclo ${cicloId} não encontrado`);
    }

    try {
      const perfis = await this.perfilDetalhadoRepository.find({
        where: { ciclo_id: cicloId, status: 'ativo' },
      });

      const funcionarios = await this.funcionarioRepository.find({
        where: { status: 'ativo' },
      });

      const totalFuncionarios = funcionarios.length;
      const totalAvaliados = perfis.length;
      const taxaConclusao = totalFuncionarios > 0 ? (totalAvaliados / totalFuncionarios) * 100 : 0;

      const desempenhos = perfis
        .map((p) => p.desempenho_geral)
        .filter((d) => d !== null && d !== undefined) as number[];

      const metricas = this.calcularEstatisticas(desempenhos, totalFuncionarios, totalAvaliados, taxaConclusao);

      const usuario = usuarioId ? await this.usuarioRepository.findOne({ where: { id: usuarioId } }) : null;

      let metricasConsolidadas = await this.metricasRepository.findOne({
        where: { ciclo_id: cicloId, departamento_id: null },
      });

      if (!metricasConsolidadas) {
        metricasConsolidadas = this.metricasRepository.create({
          ciclo_id: cicloId,
          criado_por: usuarioId || 'system',
        });
      }

      Object.assign(metricasConsolidadas, {
        ...metricas,
        status: 'concluído',
        atualizado_por: usuarioId || 'system',
        atualizado_em: new Date(),
      });

      return await this.metricasRepository.save(metricasConsolidadas);
    } catch (error) {
      this.logger.error(`Erro ao consolidar métricas: ${error.message}`);
      throw new BadRequestException(`Erro ao consolidar métricas: ${error.message}`);
    }
  }

  private calcularEstatisticas(
    desempenhos: number[],
    totalFuncionarios: number,
    totalAvaliados: number,
    taxaConclusao: number,
  ): Record<string, any> {
    if (desempenhos.length === 0) {
      return {
        total_funcionarios: totalFuncionarios,
        total_avaliados: totalAvaliados,
        taxa_conclusao: taxaConclusao,
        desempenho_medio: 0,
        desempenho_minimo: 0,
        desempenho_maximo: 0,
        desempenho_mediano: 0,
        desvio_padrao: 0,
        distribuicao_desempenho: [],
        kpis: this.construirKPIsPadrao(),
      };
    }

    const desempenhoOrdenado = [...desempenhos].sort((a, b) => a - b);
    const desempenhoMedio = desempenhos.reduce((a, b) => a + b, 0) / desempenhos.length;
    const desempenhoMinimo = Math.min(...desempenhos);
    const desempenhoMaximo = Math.max(...desempenhos);
    const desempenhoMediano =
      desempenhos.length % 2 === 0
        ? (desempenhoOrdenado[desempenhos.length / 2 - 1] + desempenhoOrdenado[desempenhos.length / 2]) / 2
        : desempenhoOrdenado[Math.floor(desempenhos.length / 2)];

    const variancia =
      desempenhos.reduce((acc, val) => acc + Math.pow(val - desempenhoMedio, 2), 0) / desempenhos.length;
    const desvio_padrao = Math.sqrt(variancia);

    const distribuicao = this.calcularDistribuicao(desempenhos);

    return {
      total_funcionarios: totalFuncionarios,
      total_avaliados: totalAvaliados,
      taxa_conclusao: taxaConclusao,
      desempenho_medio: Math.round(desempenhoMedio * 100) / 100,
      desempenho_minimo: desempenhoMinimo,
      desempenho_maximo: desempenhoMaximo,
      desempenho_mediano: desempenhoMediano,
      desvio_padrao: Math.round(desvio_padrao * 100) / 100,
      distribuicao_desempenho: distribuicao,
      kpis: this.construirKPIs(desempenhoMedio, taxaConclusao, desempenhos.length),
    };
  }

  private calcularDistribuicao(desempenhos: number[]): DistribuicaoDesempenho[] {
    const faixas = [
      { min: 0, max: 25, label: 'Insuficiente (0-25)' },
      { min: 26, max: 50, label: 'Abaixo da Média (26-50)' },
      { min: 51, max: 75, label: 'Médio (51-75)' },
      { min: 76, max: 100, label: 'Excelente (76-100)' },
    ];

    return faixas.map((faixa) => {
      const quantidade = desempenhos.filter((d) => d >= faixa.min && d <= faixa.max).length;
      return {
        faixa: faixa.label,
        quantidade,
        percentual: Math.round((quantidade / desempenhos.length) * 100 * 100) / 100,
      };
    });
  }

  private construirKPIs(desempenhoMedio: number, taxaConclusao: number, totalAvaliados: number): KPIData[] {
    return [
      {
        nome: 'Desempenho Médio',
        valor: Math.round(desempenhoMedio * 100) / 100,
        meta: 75,
        percentual_atingimento: Math.round((desempenhoMedio / 75) * 100),
        tendencia: desempenhoMedio >= 75 ? 'acima' : desempenhoMedio >= 60 ? 'estavel' : 'abaixo',
      },
      {
        nome: 'Taxa de Conclusão',
        valor: Math.round(taxaConclusao * 100) / 100,
        meta: 100,
        percentual_atingimento: Math.round(taxaConclusao),
        tendencia: taxaConclusao >= 90 ? 'acima' : taxaConclusao >= 70 ? 'estavel' : 'abaixo',
      },
      {
        nome: 'Avaliações Concluídas',
        valor: totalAvaliados,
        meta: totalAvaliados,
        percentual_atingimento: 100,
        tendencia: 'estavel',
      },
    ];
  }

  private construirKPIsP adrao(): KPIData[] {
    return [
      {
        nome: 'Desempenho Médio',
        valor: 0,
        meta: 75,
        percentual_atingimento: 0,
        tendencia: 'abaixo',
      },
      {
        nome: 'Taxa de Conclusão',
        valor: 0,
        meta: 100,
        percentual_atingimento: 0,
        tendencia: 'abaixo',
      },
      {
        nome: 'Avaliações Concluídas',
        valor: 0,
        meta: 0,
        percentual_atingimento: 0,
        tendencia: 'estavel',
      },
    ];
  }

  async obterTodosOsKPIs(): Promise<Record<string, any>> {
    const ciclos = await this.cicloRepository.find({
      where: { status: 'ativo' },
      order: { criado_em: 'DESC' },
    });

    const kpisGlobais = [];

    for (const ciclo of ciclos) {
      try {
        const metricas = await this.obterMetricasPorCiclo(ciclo.id);
        kpisGlobais.push({
          ciclo: ciclo.nome,
          ciclo_id: ciclo.id,
          kpis: metricas.kpis,
          data_consolidacao: metricas.data_consolidacao,
        });
      } catch (error) {
        this.logger.warn(`Erro ao obter KPIs para ciclo ${ciclo.id}: ${error.message}`);
      }
    }

    return {
      total_ciclos: ciclos.length,
      ciclos_com_metricas: kpisGlobais.length,
      kpis: kpisGlobais,
      data_consulta: new Date(),
    };
  }
}
