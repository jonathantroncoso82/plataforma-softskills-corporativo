import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../decorators/current-user.decorator';
import { Usuario } from '../entities/Usuario';
import { DashboardService } from '../services/DashboardService';

@Controller('api/dashboard')
@UseGuards(AuthGuard('jwt'))
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('metricas/:cicloId')
  @HttpCode(HttpStatus.OK)
  async obterMetricasPorCiclo(@Param('cicloId') cicloId: string) {
    return this.dashboardService.obterMetricasPorCiclo(cicloId);
  }

  @Post('consolidar/:cicloId')
  @HttpCode(HttpStatus.OK)
  async consolidarMetricasPorCiclo(
    @Param('cicloId') cicloId: string,
    @CurrentUser() usuario: Usuario,
  ) {
    return this.dashboardService.consolidarMetricasPorCiclo(cicloId, usuario.id);
  }

  @Get('kpis')
  @HttpCode(HttpStatus.OK)
  async obterTodosOsKPIs() {
    return this.dashboardService.obterTodosOsKPIs();
  }
}
