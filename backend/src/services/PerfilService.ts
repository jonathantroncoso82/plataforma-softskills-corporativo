import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, FindOptionsOrder } from 'typeorm';
import { PerfilDetalhado } from '../entities/PerfilDetalhado';
import { HistoricoPerfil } from '../entities/HistoricoPerfil';
import { Funcionario } from '../entities/Funcionario';
import { Ciclo } from '../entities/Ciclo';
import { Usuario } from '../entities/Usuario';
import { CreatePerfilDetalhadoDto, UpdatePerfilDetalhadoDto } from '../dtos/perfil-detalhado.dto';

@Injectable()
export class PerfilService {
  private logger = new Logger(PerfilService.name);

  constructor(
    @InjectRepository(PerfilDetalhado)
    private perfilDetalhadoRepository: Repository<PerfilDetalhado>,
    @InjectRepository(HistoricoPerfil)
    private historicoPerfilRepository: Repository<HistoricoPerfil>,
    @InjectRepository(Funcionario)
    private funcionarioRepository: Repository<Funcionario>,
    @InjectRepository(Ciclo)
    private cicloRepository: Repository<Ciclo>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
  ) {}

  async obterPerfisPorCiclo(
    cicloId: string,
    skip: number = 0,
    take: number = 10,
  ): Promise<{ data: PerfilDetalhado[]; total: number }> {
    const ciclo = await this.cicloRepository.findOne({ where: { id: cicloId } });
    if (!ciclo) {
      throw new NotFoundException(`Ciclo ${cicloId} não encontrado`);
    }

    const [data, total] = await this.perfilDetalhadoRepository.findAndCount({
      where: { ciclo_id: cicloId } as FindOptionsWhere<PerfilDetalhado>,
      relations: ['funcionario', 'ciclo', 'criador'],
      skip,
      take,
      order: { criado_em: 'DESC' } as FindOptionsOrder<PerfilDetalhado>,
    });

    return { data, total };
  }

  async obterPerfisPorFuncionario(
    funcionarioId: string,
    skip: number = 0,
    take: number = 10,
  ): Promise<{ data: PerfilDetalhado[]; total: number }> {
    const funcionario = await this.funcionarioRepository.findOne({
      where: { id: funcionarioId },
    });
    if (!funcionario) {
      throw new NotFoundException(`Funcionário ${funcionarioId} não encontrado`);
    }

    const [data, total] = await this.perfilDetalhadoRepository.findAndCount({
      where: { funcionario_id: funcionarioId } as FindOptionsWhere<PerfilDetalhado>,
      relations: ['funcionario', 'ciclo', 'criador'],
      skip,
      take,
      order: { criado_em: 'DESC' } as FindOptionsOrder<PerfilDetalhado>,
    });

    return { data, total };
  }

  async obterPerfilPorId(id: string): Promise<PerfilDetalhado> {
    const perfil = await this.perfilDetalhadoRepository.findOne({
      where: { id },
      relations: ['funcionario', 'ciclo', 'criador', 'atualizador', 'historico'],
    });
    if (!perfil) {
      throw new NotFoundException(`Perfil ${id} não encontrado`);
    }
    return perfil;
  }

  async criarPerfil(
    dto: CreatePerfilDetalhadoDto,
    usuarioId: string,
  ): Promise<PerfilDetalhado> {
    const funcionario = await this.funcionarioRepository.findOne({
      where: { id: dto.funcionario_id },
    });
    if (!funcionario) {
      throw new BadRequestException(`Funcionário ${dto.funcionario_id} não encontrado`);
    }

    const ciclo = await this.cicloRepository.findOne({
      where: { id: dto.ciclo_id },
    });
    if (!ciclo) {
      throw new BadRequestException(`Ciclo ${dto.ciclo_id} não encontrado`);
    }

    const perfilExistente = await this.perfilDetalhadoRepository.findOne({
      where: {
        funcionario_id: dto.funcionario_id,
        ciclo_id: dto.ciclo_id,
      },
    });
    if (perfilExistente) {
      throw new BadRequestException(
        `Já existe um perfil para este funcionário neste ciclo`,
      );
    }

    const perfil = this.perfilDetalhadoRepository.create({
      ...dto,
      criado_por: usuarioId,
      atualizado_por: usuarioId,
    });

    return await this.perfilDetalhadoRepository.save(perfil);
  }

  async atualizarPerfil(
    id: string,
    dto: UpdatePerfilDetalhadoDto,
    usuarioId: string,
  ): Promise<PerfilDetalhado> {
    const perfil = await this.obterPerfilPorId(id);

    const dadosAnteriores = { ...perfil };

    Object.assign(perfil, {
      ...dto,
      atualizado_por: usuarioId,
      atualizado_em: new Date(),
    });

    const perfilAtualizado = await this.perfilDetalhadoRepository.save(perfil);

    // Registrar no histórico
    await this.registrarHistorico(
      id,
      perfil.funcionario_id,
      perfil.ciclo_id,
      dadosAnteriores,
      perfilAtualizado,
      'atualizacao',
      usuarioId,
    );

    return perfilAtualizado;
  }

  async deletarPerfil(id: string): Promise<boolean> {
    const perfil = await this.obterPerfilPorId(id);
    await this.perfilDetalhadoRepository.remove(perfil);
    return true;
  }

  async obterHistoricoPerfil(
    funcionarioId: string,
    skip: number = 0,
    take: number = 10,
  ): Promise<{ data: HistoricoPerfil[]; total: number }> {
    const funcionario = await this.funcionarioRepository.findOne({
      where: { id: funcionarioId },
    });
    if (!funcionario) {
      throw new NotFoundException(`Funcionário ${funcionarioId} não encontrado`);
    }

    const [data, total] = await this.historicoPerfilRepository.findAndCount({
      where: { funcionario_id: funcionarioId } as FindOptionsWhere<HistoricoPerfil>,
      relations: ['perfil', 'funcionario', 'ciclo', 'criador'],
      skip,
      take,
      order: { criado_em: 'DESC' } as FindOptionsOrder<HistoricoPerfil>,
    });

    return { data, total };
  }

  private async registrarHistorico(
    perfilId: string,
    funcionarioId: string,
    cicloId: string,
    dadosAnteriores: any,
    dadosNovos: any,
    tipoAlteracao: string,
    usuarioId: string,
    motivo?: string,
  ): Promise<void> {
    try {
      const historico = this.historicoPerfilRepository.create({
        perfil_id: perfilId,
        funcionario_id: funcionarioId,
        ciclo_id: cicloId,
        dados_anteriores: dadosAnteriores,
        dados_novos: dadosNovos,
        tipo_alteracao: tipoAlteracao,
        criado_por: usuarioId,
        motivo_alteracao: motivo,
      });

      await this.historicoPerfilRepository.save(historico);
    } catch (error) {
      this.logger.error(`Erro ao registrar histórico: ${error.message}`);
    }
  }
}
