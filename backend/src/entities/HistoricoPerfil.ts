import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, Index } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { PerfilDetalhado } from './PerfilDetalhado';
import { Funcionario } from './Funcionario';
import { Ciclo } from './Ciclo';
import { Usuario } from './Usuario';

@Entity('historico_perfis')
@Index('idx_historico_perfis_perfil_id', ['perfil_id'])
@Index('idx_historico_perfis_funcionario_id', ['funcionario_id'])
@Index('idx_historico_perfis_ciclo_id', ['ciclo_id'])
@Index('idx_historico_perfis_criado_em', ['criado_em'])
@Index('idx_historico_perfis_tipo_alteracao', ['tipo_alteracao'])
export class HistoricoPerfil {
  @PrimaryColumn('uuid')
  id: string = uuidv4();

  @Column('uuid')
  perfil_id: string;

  @ManyToOne(() => PerfilDetalhado, { eager: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'perfil_id' })
  perfil: PerfilDetalhado;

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

  @Column('int', { default: 1 })
  versao: number;

  @Column('jsonb')
  dados_anteriores: Record<string, any>;

  @Column('jsonb')
  dados_novos: Record<string, any>;

  @Column('varchar', { length: 100 })
  tipo_alteracao: string;

  @Column('text', { nullable: true })
  descricao_alteracao: string;

  @CreateDateColumn()
  criado_em: Date;

  @Column('uuid')
  criado_por: string;

  @ManyToOne(() => Usuario, { eager: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'criado_por' })
  criador: Usuario;

  @Column('text', { nullable: true })
  motivo_alteracao: string;
}
