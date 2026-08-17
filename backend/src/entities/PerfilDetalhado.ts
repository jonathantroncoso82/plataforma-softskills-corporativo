import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Index, OneToMany } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Funcionario } from './Funcionario';
import { Ciclo } from './Ciclo';
import { Usuario } from './Usuario';
import { HistoricoPerfil } from './HistoricoPerfil';
import { Relatorio } from './Relatorio';

@Entity('perfis_detalhados')
@Index('idx_perfis_detalhados_funcionario_id', ['funcionario_id'])
@Index('idx_perfis_detalhados_ciclo_id', ['ciclo_id'])
@Index('idx_perfis_detalhados_status', ['status'])
@Index('idx_perfis_detalhados_criado_em', ['criado_em'])
export class PerfilDetalhado {
  @PrimaryColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  funcionario_id: string;

  @ManyToOne(() => Funcionario, { eager: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'funcionario_id' })
  funcionario: Funcionario;

  @Column('uuid')
  ciclo_id: string;

  @ManyToOne(() => Ciclo, { eager: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ciclo_id' })
  ciclo: Ciclo;

  @Column('timestamp', { default: () => 'NOW()' })
  data_avaliacao: Date;

  @Column('jsonb', { default: '{}' })
  competencias: Record<string, any>;

  @Column('numeric', { precision: 5, scale: 2, nullable: true })
  desempenho_geral: number;

  @Column('text', { nullable: true })
  pontos_fortes: string;

  @Column('text', { nullable: true })
  areas_melhoria: string;

  @Column('text', { nullable: true })
  observacoes: string;

  @Column('varchar', { length: 50, default: 'ativo' })
  status: 'ativo' | 'inativo' | 'arquivado';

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

  @OneToMany(() => HistoricoPerfil, (historico) => historico.perfil, { cascade: false, lazy: true })
  historico: HistoricoPerfil[];

  @OneToMany(() => Relatorio, (relatorio) => relatorio.perfil, { cascade: false, lazy: true })
  relatorios: Relatorio[];
}
