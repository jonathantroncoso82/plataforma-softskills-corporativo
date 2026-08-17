import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Funcionario } from './Funcionario';
import { Ciclo } from './Ciclo';
import { PerfilDetalhado } from './PerfilDetalhado';
import { Usuario } from './Usuario';

@Entity('relatorios')
@Index('idx_relatorios_funcionario_id', ['funcionario_id'])
@Index('idx_relatorios_ciclo_id', ['ciclo_id'])
@Index('idx_relatorios_perfil_id', ['perfil_id'])
@Index('idx_relatorios_status', ['status'])
@Index('idx_relatorios_tipo_relatorio', ['tipo_relatorio'])
@Index('idx_relatorios_criado_em', ['criado_em'])
@Index('idx_relatorios_data_geracao', ['data_geracao'])
export class Relatorio {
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

  @Column('uuid', { nullable: true })
  perfil_id: string;

  @ManyToOne(() => PerfilDetalhado, (perfil) => perfil.relatorios, { eager: false, onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'perfil_id' })
  perfil: PerfilDetalhado;

  @Column('varchar', { length: 255 })
  titulo: string;

  @Column('text', { nullable: true })
  descricao: string;

  @Column('varchar', { length: 100 })
  tipo_relatorio: 'desempenho' | 'desenvolvimento' | 'potencial' | 'customizado';

  @Column('jsonb', { default: '{}' })
  conteudo: Record<string, any>;

  @Column('varchar', { length: 50, default: 'rascunho' })
  status: 'rascunho' | 'finalizado' | 'aprovado' | 'entregue';

  @Column('timestamp', { default: () => 'NOW()' })
  data_geracao: Date;

  @Column('timestamp', { nullable: true })
  data_entrega: Date;

  @Column('timestamp', { nullable: true })
  data_aprovacao: Date;

  @Column('uuid', { nullable: true })
  aprovado_por: string;

  @ManyToOne(() => Usuario, { eager: false, onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'aprovado_por' })
  aprovador: Usuario;

  @Column('jsonb', { nullable: true })
  metricas_snapshot: Record<string, any>;

  @Column('text', { nullable: true })
  observacoes: string;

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
