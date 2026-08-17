import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RelatorioController } from '../controllers/RelatorioController';
import { RelatorioService } from '../services/RelatorioService';
import { Relatorio } from '../entities/Relatorio';
import { PerfilDetalhado } from '../entities/PerfilDetalhado';
import { Funcionario } from '../entities/Funcionario';
import { Ciclo } from '../entities/Ciclo';
import { Usuario } from '../entities/Usuario';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Relatorio,
      PerfilDetalhado,
      Funcionario,
      Ciclo,
      Usuario,
    ]),
  ],
  controllers: [RelatorioController],
  providers: [RelatorioService],
  exports: [RelatorioService],
})
export class RelatorioModule {}
