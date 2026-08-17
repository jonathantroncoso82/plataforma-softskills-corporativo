import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Ciclo } from './Ciclo';
import { Departamento } from './Departamento';
import { Usuario } from './Usuario';

@Entity('metricas_consolidadas')
@Index('idx_metricas_consolidadas_ciclo_id', ['ciclo_id'])
@Index('idx_metricas_consolidadas_departamento_id', ['departamento_id'])
@Index('idx_metricas_consolidadas_status', ['status'])
@Index('idx_metricas_consolidadas_data_consolidacao', ['data_consolidacao'])
export class MetricasConsolidadas {
  @PrimaryColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  ciclo_id: string;

  @ManyToOne(() => Ciclo, { eager: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ciclo_id' })
  ciclo: Ciclo;

  @Column('uuid', { nullable: true })
  departamento_id: string;

  @ManyToOne(() => Departamento, { eager: false, onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'departamento_id' })
  departamento: Departamento;

  @Column('timestamp', { default: () => 'NOW()' })
  data_consolidacao: Date;

  @Column('int', { default: 0 })
  total_funcionarios: number;

  @Column('int', { default: 0 })
  total_avaliados: number;

  @Column('numeric', { precision: 5, scale: 2, default: 0 })
  taxa_conclusao: number;

  @Column('numeric', { precision: 5, scale: 2, nullable: true })
  desempenho_medio: number;

  @Column('numeric', { precision: 5, scale: 2, nullable: true })
  desempenho_minimo: number;

  @Column('numeric', { precision: 5, scale: 2, nullable: true })
  desempenho_maximo: number;

  @Column('numeric', { precision: 5, scale: 2, nullable: true })
  desempenho_mediano: number;

  @Column('numeric', { precision: 5, scale: 2, nullable: true })
  desvio_padrao: number;

  @Column('jsonb', { nullable: true })
  distribuicao_desempenho: Record<string, any>;

  @Column('jsonb', { default: '{}' })
  kpis: Record<string, any>;

  @Column('jsonb', { nullable: true })
  tendencias: Record<string, any>;

  @Column('text', { nullable: true })
  insights: string;

  @Column('varchar', { length: 50, default: 'processando' })
  status: 'processando' | 'concluído' | 'erro';

  @CreateDateColumn()
  criado_em: Date;

  @UpdateDateColumn()
  atualizado_em: Date;

  @Column('uuid')
  criado_por: string;

  @ManyToOne(() => Usuario, { eager: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'criado_por' })
  criador: Usuario;

  @Column('uuid', { nullable: true })
  atualizado_por: string;

  @ManyToOne(() => Usuario, { eager: false, onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'atualizado_por' })
  atualizador: Usuario;
}
