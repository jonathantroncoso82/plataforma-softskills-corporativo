import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PerfilController } from '../controllers/PerfilController';
import { PerfilService } from '../services/PerfilService';
import { PerfilDetalhado } from '../entities/PerfilDetalhado';
import { HistoricoPerfil } from '../entities/HistoricoPerfil';
import { Funcionario } from '../entities/Funcionario';
import { Ciclo } from '../entities/Ciclo';
import { Usuario } from '../entities/Usuario';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PerfilDetalhado,
      HistoricoPerfil,
      Funcionario,
      Ciclo,
      Usuario,
    ]),
  ],
  controllers: [PerfilController],
  providers: [PerfilService],
  exports: [PerfilService],
})
export class PerfilModule {}
