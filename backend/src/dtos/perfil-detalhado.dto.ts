import { IsUUID, IsString, IsOptional, IsObject, IsDecimal, IsEnum } from 'class-validator';

export class CreatePerfilDetalhadoDto {
  @IsUUID()
  funcionario_id: string;

  @IsUUID()
  ciclo_id: string;

  @IsOptional()
  @IsObject()
  competencias?: Record<string, any>;

  @IsOptional()
  desempenho_geral?: number;

  @IsOptional()
  @IsString()
  pontos_fortes?: string;

  @IsOptional()
  @IsString()
  areas_melhoria?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;
}

export class UpdatePerfilDetalhadoDto {
  @IsOptional()
  @IsObject()
  competencias?: Record<string, any>;

  @IsOptional()
  desempenho_geral?: number;

  @IsOptional()
  @IsString()
  pontos_fortes?: string;

  @IsOptional()
  @IsString()
  areas_melhoria?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;

  @IsOptional()
  @IsEnum(['ativo', 'inativo', 'arquivado'])
  status?: string;
}
