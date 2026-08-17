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
import { RelatorioService } from '../services/RelatorioService';
import { CreateRelatorioDto, UpdateRelatorioDto } from '../dtos/relatorio.dto';

@Controller('api/relatorios')
@UseGuards(AuthGuard('jwt'))
export class RelatorioController {
  constructor(private readonly relatorioService: RelatorioService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async listarRelatorios(
    @Query('skip') skip: number = 0,
    @Query('take') take: number = 10,
  ) {
    return this.relatorioService.findAll(skip, take);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async obterRelatorio(@Param('id') id: string) {
    return this.relatorioService.findById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async criarRelatorio(
    @Body() dto: CreateRelatorioDto,
    @CurrentUser() usuario: Usuario,
  ) {
    return this.relatorioService.create(dto, usuario.id);
  }

  @Post('gerar/:funcionarioId/:cicloId')
  @HttpCode(HttpStatus.CREATED)
  async gerarRelatorio(
    @Param('funcionarioId') funcionarioId: string,
    @Param('cicloId') cicloId: string,
    @CurrentUser() usuario: Usuario,
  ) {
    return this.relatorioService.gerarRelatorio(funcionarioId, cicloId, usuario.id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async atualizarRelatorio(
    @Param('id') id: string,
    @Body() dto: UpdateRelatorioDto,
    @CurrentUser() usuario: Usuario,
  ) {
    return this.relatorioService.update(id, dto, usuario.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletarRelatorio(@Param('id') id: string) {
    return this.relatorioService.delete(id);
  }
}
