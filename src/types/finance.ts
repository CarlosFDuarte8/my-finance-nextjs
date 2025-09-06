export type CompetenciaStatus = 'em-andamento' | 'fechado' | 'pendente';
export type StatusReceita = 'a-receber' | 'recebido' | 'atrasado';
export type StatusDespesa = 'a-vencer' | 'vencido' | 'pago' | 'cancelado';
export type StatusMeta = 'em-andamento' | 'concluida' | 'pausada';
export type TipoCategoria = 'receita' | 'despesa';

export interface Anexo {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  uploadedAt: string;
}

export interface Competencia {
  id: string;
  mes: number; // 1-12
  ano: number;
  statusFechamento: CompetenciaStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Categoria {
  id: string;
  tipo: TipoCategoria;
  nome: string;
  icone?: string;
  cor?: string;
  fixa: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Receita {
  id: string;
  competenciaId: string;
  categoriaId: string;
  categoria?: Categoria;
  descricao: string;
  valor: number;
  dataPrevistaRecebimento: string;
  dataRecebimento?: string | null;
  status: StatusReceita;
  anexos: Anexo[];
  createdAt: string;
  updatedAt: string;
}

export interface Despesa {
  id: string;
  competenciaId: string;
  categoriaId: string;
  categoria?: Categoria;
  descricao: string;
  valor: number;
  vencimento: string;
  dataPagamento?: string | null;
  status: StatusDespesa;
  anexos: Anexo[];
  createdAt: string;
  updatedAt: string;
}

export interface AporteMeta {
  id: string;
  data: string;
  valor: number;
  observacao?: string;
}

export interface Meta {
  id: string;
  titulo: string;
  descricao?: string;
  valorAlvo: number;
  acumulado: number;
  prazo?: string | null;
  status: StatusMeta;
  aportes: AporteMeta[];
  createdAt: string;
  updatedAt: string;
}

export interface ResumoCompetencia {
  competenciaId: string;
  totalReceitas: number;
  totalDespesas: number;
  saldoMes: number;
  pendenciasReceitas: number;
  pendenciasDespesas: number;
  totalPendencias: number;
  receitasRecebidas: number;
  despesasPagas: number;
}

export interface DashboardData {
  resumo: ResumoCompetencia;
  receitasPorCategoria: Array<{
    categoria: string;
    valor: number;
    cor?: string;
  }>;
  despesasPorCategoria: Array<{
    categoria: string;
    valor: number;
    cor?: string;
  }>;
  evolucaoMensal: Array<{
    mes: string;
    receitas: number;
    despesas: number;
    saldo: number;
  }>;
  metas: Meta[];
}

// Tipos para formulários
export interface CreateReceitaData {
  competenciaId: string;
  categoriaId: string;
  descricao: string;
  valor: number;
  dataPrevistaRecebimento: string;
  anexos?: File[];
}

export interface CreateDespesaData {
  competenciaId: string;
  categoriaId: string;
  descricao: string;
  valor: number;
  vencimento: string;
  anexos?: File[];
}

export interface CreateCategoriaData {
  tipo: TipoCategoria;
  nome: string;
  icone?: string;
  cor?: string;
  fixa?: boolean;
}

export interface CreateMetaData {
  titulo: string;
  descricao?: string;
  valorAlvo: number;
  prazo?: string;
}

export interface CreateAporteData {
  metaId: string;
  valor: number;
  observacao?: string;
}

// Filtros
export interface FiltroReceitas {
  competenciaId: string;
  status?: StatusReceita[];
  categoriaId?: string;
  dataInicio?: string;
  dataFim?: string;
  busca?: string;
}

export interface FiltroDespesas {
  competenciaId: string;
  status?: StatusDespesa[];
  categoriaId?: string;
  dataInicio?: string;
  dataFim?: string;
  busca?: string;
}

// Configurações
export interface ConfiguracaoSistema {
  moeda: string;
  locale: string;
  tempoSessao: number;
  tamanhoMaximoArquivo: number;
  tiposArquivosPermitidos: string[];
}
