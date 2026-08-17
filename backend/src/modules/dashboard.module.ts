import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from '../controllers/DashboardController';
import { DashboardService } from '../services/DashboardService';
import { MetricasConsolidadas } from '../entities/MetricasConsolidadas';
import { PerfilDetalhado } from '../entities/PerfilDetalhado';
import { Ciclo } from '../entities/Ciclo';
import { Departamento } from '../entities/Departamento';
import { Funcionario } from '../entities/Funcionario';
import { Usuario } from '../entities/Usuario';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MetricasConsolidadas,
      PerfilDetalhado,
      Ciclo,
      Departamento,
      Funcionario,
      Usuario,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
