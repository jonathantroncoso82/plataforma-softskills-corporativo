import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../decorators/current-user.decorator';
import { Usuario } from '../entities/Usuario';
import { PerfilService } from './PerfilService';
import { CreatePerfilDetalhadoDto, UpdatePerfilDetalhadoDto } from '../dtos/perfil-detalhado.dto';

@Controller('api/perfis')
@UseGuards(AuthGuard('jwt'))
export class PerfilController {
  constructor(private readonly perfilService: PerfilService) {}

  @Get('ciclo/:cicloId')
  @HttpCode(HttpStatus.OK)
  async obterPerfisPorCiclo(
    @Param('cicloId') cicloId: string,
    @Query('skip') skip: number = 0,
    @Query('take') take: number = 10,
  ) {
    return this.perfilService.obterPerfisPorCiclo(cicloId, skip, take);
  }

  @Get('funcionario/:funcionarioId')
  @HttpCode(HttpStatus.OK)
  async obterPerfisPorFuncionario(
    @Param('funcionarioId') funcionarioId: string,
    @Query('skip') skip: number = 0,
    @Query('take') take: number = 10,
  ) {
    return this.perfilService.obterPerfisPorFuncionario(funcionarioId, skip, take);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async obterPerfil(@Param('id') id: string) {
    return this.perfilService.obterPerfilPorId(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async criarPerfil(
    @Body() dto: CreatePerfilDetalhadoDto,
    @CurrentUser() usuario: Usuario,
  ) {
    return this.perfilService.criarPerfil(dto, usuario.id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async atualizarPerfil(
    @Param('id') id: string,
    @Body() dto: UpdatePerfilDetalhadoDto,
    @CurrentUser() usuario: Usuario,
  ) {
    return this.perfilService.atualizarPerfil(id, dto, usuario.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletarPerfil(@Param('id') id: string) {
    return this.perfilService.deletarPerfil(id);
  }

  @Get('historico/:funcionarioId')
  @HttpCode(HttpStatus.OK)
  async obterHistoricoPerfil(
    @Param('funcionarioId') funcionarioId: string,
    @Query('skip') skip: number = 0,
    @Query('take') take: number = 10,
  ) {
    return this.perfilService.obterHistoricoPerfil(funcionarioId, skip, take);
  }
}
