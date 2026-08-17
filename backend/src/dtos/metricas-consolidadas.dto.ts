import { IsUUID, IsOptional, IsString, IsEnum } from 'class-validator';

export class ConsolidarMetricasDto {
  @IsUUID()
  ciclo_id: string;

  @IsOptional()
  @IsUUID()
  departamento_id?: string;
}

export class ObterMetricasDto {
  @IsUUID()
  ciclo_id: string;

  @IsOptional()
  @IsUUID()
  departamento_id?: string;
}
