// ─── Usuário ─────────────────────────────────────────────────────────────────
export interface Usuario {
  id: string;
  nome: string;
  email: string;
  cargo?: string;
  departamento?: string;
  perfil: 'admin' | 'gestor' | 'colaborador';
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Categoria de Teste ───────────────────────────────────────────────────────
export interface CategoriaTeste {
  id: string;
  nome: string;
  descricao?: string;
  cor?: string;
  icone?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Competência ─────────────────────────────────────────────────────────────
export interface Competencia {
  id: string;
  nome: string;
  descricao?: string;
  categoriaId?: string;
  categoria?: CategoriaTeste;
  createdAt: string;
  updatedAt: string;
}

// ─── Teste ────────────────────────────────────────────────────────────────────
export type StatusTeste = 'rascunho' | 'publicado' | 'arquivado';
export type TipoTeste = 'ancora_carreira' | 'disc' | 'personalidade' | 'habilidades' | 'outro';

export interface Teste {
  id: string;
  nome: string;
  descricao?: string;
  tipo: TipoTeste;
  status: StatusTeste;
  instrucoes?: string;
  tempoLimiteMinutos?: number;
  pontuacaoMaxima?: number;
  categoriaId?: string;
  categoria?: CategoriaTeste;
  questoes?: Questao[];
  totalQuestoes?: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Questão ──────────────────────────────────────────────────────────────────
export type TipoQuestao = 'multipla_escolha' | 'escala_likert' | 'verdadeiro_falso' | 'dissertativa';

export interface Questao {
  id: string;
  testeId: string;
  enunciado: string;
  tipo: TipoQuestao;
  ordem: number;
  obrigatoria: boolean;
  peso?: number;
  competenciaId?: string;
  competencia?: Competencia;
  opcoes?: OpcaoResposta[];
  createdAt: string;
  updatedAt: string;
}

// ─── Opção de Resposta ────────────────────────────────────────────────────────
export interface OpcaoResposta {
  id: string;
  questaoId: string;
  texto: string;
  valor?: number;
  ordem: number;
  ancora?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Ciclo de Avaliação ───────────────────────────────────────────────────────
export type StatusCiclo = 'planejado' | 'ativo' | 'encerrado' | 'cancelado';

export interface CicloAvaliacao {
  id: string;
  nome: string;
  descricao?: string;
  status: StatusCiclo;
  dataInicio?: string;
  dataFim?: string;
  responsavelId?: string;
  responsavel?: Usuario;
  testes?: Teste[];
  participantes?: Usuario[];
  totalParticipantes?: number;
  totalTestes?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CicloTeste {
  cicloId: string;
  testeId: string;
  obrigatorio: boolean;
  prazo?: string;
  teste?: Teste;
}

export interface CicloParticipante {
  cicloId: string;
  usuarioId: string;
  dataConvite?: string;
  usuario?: Usuario;
}

// ─── Aplicação de Teste ───────────────────────────────────────────────────────
export type StatusAplicacao = 'nao_iniciado' | 'em_andamento' | 'finalizado' | 'expirado';

export interface AplicacaoTeste {
  id: string;
  cicloId?: string;
  testeId: string;
  usuarioId: string;
  status: StatusAplicacao;
  dataInicio?: string;
  dataFim?: string;
  pontuacaoTotal?: number;
  tempoGastoMinutos?: number;
  teste?: Teste;
  usuario?: Usuario;
  ciclo?: CicloAvaliacao;
  respostas?: RespostaAplicacao[];
  createdAt: string;
  updatedAt: string;
}

export interface RespostaAplicacao {
  id: string;
  aplicacaoId: string;
  questaoId: string;
  opcaoRespostaId?: string;
  respostaTexto?: string;
  valorNumerico?: number;
  questao?: Questao;
  opcaoResposta?: OpcaoResposta;
  createdAt: string;
}

// ─── Resultado e Perfil ───────────────────────────────────────────────────────
export interface ResultadoTeste {
  id: string;
  aplicacaoId: string;
  usuarioId: string;
  testeId: string;
  pontuacaoTotal: number;
  perfil?: string;
  descricaoPerfil?: string;
  competencias?: ResultadoCompetencia[];
  detalhes?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ResultadoCompetencia {
  competenciaId: string;
  competenciaNome: string;
  pontuacao: number;
  percentual: number;
  nivel: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface LoginPayload {
  email: string;
  senha: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

// ─── Paginação / Filtros ──────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

export interface FiltrosTeste {
  tipo?: TipoTeste;
  status?: StatusTeste;
  categoriaId?: string;
  busca?: string;
  pagina?: number;
  limite?: number;
}

export interface FiltrosCiclo {
  status?: StatusCiclo;
  busca?: string;
  pagina?: number;
  limite?: number;
}
