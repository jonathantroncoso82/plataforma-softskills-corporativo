import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, FindOptionsOrder } from 'typeorm';
import { Relatorio } from '../entities/Relatorio';
import { PerfilDetalhado } from '../entities/PerfilDetalhado';
import { Funcionario } from '../entities/Funcionario';
import { Ciclo } from '../entities/Ciclo';
import { CreateRelatorioDto, UpdateRelatorioDto, GerarRelatorioDto } from '../dtos/relatorio.dto';

@Injectable()
export class RelatorioService {
  private logger = new Logger(RelatorioService.name);

  constructor(
    @InjectRepository(Relatorio)
    private relatorioRepository: Repository<Relatorio>,
    @InjectRepository(PerfilDetalhado)
    private perfilDetalhadoRepository: Repository<PerfilDetalhado>,
    @InjectRepository(Funcionario)
    private funcionarioRepository: Repository<Funcionario>,
    @InjectRepository(Ciclo)
    private cicloRepository: Repository<Ciclo>,
  ) {}

  async findAll(skip: number = 0, take: number = 10): Promise<{ data: Relatorio[]; total: number }> {
    const [data, total] = await this.relatorioRepository.findAndCount({
      skip,
      take,
      relations: ['funcionario', 'ciclo', 'perfil', 'criador'],
      order: { criado_em: 'DESC' } as FindOptionsOrder<Relatorio>,
    });
    return { data, total };
  }

  async findById(id: string): Promise<Relatorio> {
    const relatorio = await this.relatorioRepository.findOne({
      where: { id },
      relations: ['funcionario', 'ciclo', 'perfil', 'criador', 'aprovador'],
    });
    if (!relatorio) {
      throw new NotFoundException(`Relatório com ID ${id} não encontrado`);
    }
    return relatorio;
  }

  async findByFuncionarioECiclo(
    funcionarioId: string,
    cicloId: string,
  ): Promise<Relatorio[]> {
    return this.relatorioRepository.find({
      where: {
        funcionario_id: funcionarioId,
        ciclo_id: cicloId,
      },
      relations: ['funcionario', 'ciclo', 'perfil'],
      order: { criado_em: 'DESC' } as FindOptionsOrder<Relatorio>,
    });
  }

  async create(dto: CreateRelatorioDto, usuarioId: string): Promise<Relatorio> {
    const funcionario = await this.funcionarioRepository.findOne({ where: { id: dto.funcionario_id } });
    if (!funcionario) {
      throw new BadRequestException(`Funcionário ${dto.funcionario_id} não encontrado`);
    }

    const ciclo = await this.cicloRepository.findOne({ where: { id: dto.ciclo_id } });
    if (!ciclo) {
      throw new BadRequestException(`Ciclo ${dto.ciclo_id} não encontrado`);
    }

    if (dto.perfil_id) {
      const perfil = await this.perfilDetalhadoRepository.findOne({ where: { id: dto.perfil_id } });
      if (!perfil) {
        throw new BadRequestException(`Perfil ${dto.perfil_id} não encontrado`);
      }
    }

    const relatorio = this.relatorioRepository.create({
      ...dto,
      criado_por: usuarioId,
      atualizado_por: usuarioId,
      conteudo: dto.conteudo || {},
    });

    return await this.relatorioRepository.save(relatorio);
  }

  async update(
    id: string,
    dto: UpdateRelatorioDto,
    usuarioId: string,
  ): Promise<Relatorio> {
    const relatorio = await this.findById(id);

    Object.assign(relatorio, {
      ...dto,
      atualizado_por: usuarioId,
      atualizado_em: new Date(),
    });

    return await this.relatorioRepository.save(relatorio);
  }

  async delete(id: string): Promise<boolean> {
    const relatorio = await this.findById(id);
    const result = await this.relatorioRepository.remove(relatorio);
    return !!result;
  }

  async gerarRelatorio(
    funcionarioId: string,
    cicloId: string,
    usuarioId: string,
  ): Promise<Relatorio> {
    const funcionario = await this.funcionarioRepository.findOne({
      where: { id: funcionarioId },
      relations: ['departamento'],
    });
    if (!funcionario) {
      throw new BadRequestException(`Funcionário ${funcionarioId} não encontrado`);
    }

    const ciclo = await this.cicloRepository.findOne({
      where: { id: cicloId },
    });
    if (!ciclo) {
      throw new BadRequestException(`Ciclo ${cicloId} não encontrado`);
    }

    const perfil = await this.perfilDetalhadoRepository.findOne({
      where: {
        funcionario_id: funcionarioId,
        ciclo_id: cicloId,
      },
    });

    const conteudo = this.construirConteudoRelatorio(funcionario, ciclo, perfil);

    const relatorio = this.relatorioRepository.create({
      funcionario_id: funcionarioId,
      ciclo_id: cicloId,
      perfil_id: perfil?.id || null,
      titulo: `Relatório de Desempenho - ${funcionario.nome} - ${ciclo.nome}`,
      tipo_relatorio: 'desempenho',
      status: 'finalizado',
      conteudo,
      metricas_snapshot: perfil ? this.extrairMetricasDoPerfi(perfil) : {},
      criado_por: usuarioId,
      atualizado_por: usuarioId,
    });

    return await this.relatorioRepository.save(relatorio);
  }

  private construirConteudoRelatorio(
    funcionario: any,
    ciclo: any,
    perfil: PerfilDetalhado | null,
  ): Record<string, any> {
    return {
      funcionario: {
        id: funcionario.id,
        nome: funcionario.nome,
        cargo: funcionario.cargo,
        departamento: funcionario.departamento?.nome,
      },
      ciclo: {
        id: ciclo.id,
        nome: ciclo.nome,
        data_inicio: ciclo.data_inicio,
        data_fim: ciclo.data_fim,
      },
      avaliacao: perfil ? {
        data: perfil.data_avaliacao,
        desempenho: perfil.desempenho_geral,
        competencias: perfil.competencias,
        pontos_fortes: perfil.pontos_fortes,
        areas_melhoria: perfil.areas_melhoria,
      } : null,
      data_geracao: new Date(),
    };
  }

  private extrairMetricasDoPerfi(perfil: PerfilDetalhado): Record<string, any> {
    return {
      desempenho_geral: perfil.desempenho_geral,
      competencias: perfil.competencias,
      status: perfil.status,
      data_avaliacao: perfil.data_avaliacao,
    };
  }

  async atualizarStatus(
    id: string,
    novoStatus: string,
    usuarioId: string,
  ): Promise<Relatorio> {
    const relatorio = await this.findById(id);
    relatorio.status = novoStatus as any;
    relatorio.atualizado_por = usuarioId;
    relatorio.atualizado_em = new Date();

    if (novoStatus === 'aprovado') {
      relatorio.aprovado_por = usuarioId;
      relatorio.data_aprovacao = new Date();
    }

    return await this.relatorioRepository.save(relatorio);
  }
}
