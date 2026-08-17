import { IsUUID, IsString, IsOptional, IsObject, IsEnum } from 'class-validator';

export class CreateRelatorioDto {
  @IsUUID()
  funcionario_id: string;

  @IsUUID()
  ciclo_id: string;

  @IsOptional()
  @IsUUID()
  perfil_id?: string;

  @IsString()
  titulo: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsEnum(['desempenho', 'desenvolvimento', 'potencial', 'customizado'])
  tipo_relatorio: string;

  @IsOptional()
  @IsObject()
  conteudo?: Record<string, any>;
}

export class UpdateRelatorioDto {
  @IsOptional()
  @IsString()
  titulo?: string;

  @IsOptional()
  @IsString()
  descricao?: string;

  @IsOptional()
  @IsEnum(['rascunho', 'finalizado', 'aprovado', 'entregue'])
  status?: string;

  @IsOptional()
  @IsObject()
  conteudo?: Record<string, any>;

  @IsOptional()
  @IsString()
  observacoes?: string;

  @IsOptional()
  metricas_snapshot?: Record<string, any>;
}

export class GerarRelatorioDto {
  @IsUUID()
  funcionario_id: string;

  @IsUUID()
  ciclo_id: string;
}
