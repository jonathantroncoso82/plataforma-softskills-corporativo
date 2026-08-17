import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth.module';
import { UsuarioModule } from './modules/usuario.module';
import { PerfilModule } from './modules/perfil.module';
import { RelatorioModule } from './modules/relatorio.module';
import { DashboardModule } from './modules/dashboard.module';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRootAsync(databaseConfig),
    AuthModule,
    UsuarioModule,
    PerfilModule,
    RelatorioModule,
    DashboardModule,
  ],
})
export class AppModule {}
