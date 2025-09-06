import type {
  Competencia,
  CompetenciaStatus,
  StatusReceita,
  StatusDespesa,
  Receita,
  Despesa,
  Meta,
  ResumoCompetencia,
} from '@/types/finance';
import { isDateInPast } from './formatters';

/**
 * Atualiza automaticamente o status de uma receita baseado nas datas
 */
export const updateReceitaStatus = (receita: Receita): StatusReceita => {
  // Se já foi recebida, mantém como recebida
  if (receita.dataRecebimento) {
    return 'recebido';
  }

  // Se ainda não foi recebida e a data prevista já passou, marca como atrasada
  if (isDateInPast(receita.dataPrevistaRecebimento)) {
    return 'atrasado';
  }

  // Caso contrário, está a receber
  return 'a-receber';
};

/**
 * Atualiza automaticamente o status de uma despesa baseado nas datas
 */
export const updateDespesaStatus = (despesa: Despesa): StatusDespesa => {
  // Se foi cancelada ou já foi paga, mantém o status
  if (despesa.status === 'cancelado' || despesa.dataPagamento) {
    return despesa.status === 'cancelado' ? 'cancelado' : 'pago';
  }

  // Se ainda não foi paga e o vencimento já passou, marca como vencida
  if (isDateInPast(despesa.vencimento)) {
    return 'vencido';
  }

  // Caso contrário, está a vencer
  return 'a-vencer';
};

/**
 * Verifica se uma competência tem pendências
 */
export const temPendencias = (
  competencia: Competencia,
  receitas: Receita[],
  despesas: Despesa[]
): boolean => {
  const receitasCompetencia = receitas.filter(r => r.competenciaId === competencia.id);
  const despesasCompetencia = despesas.filter(d => d.competenciaId === competencia.id);

  // Atualiza status automaticamente
  const receitasAtualizadas = receitasCompetencia.map(r => ({
    ...r,
    status: updateReceitaStatus(r),
  }));

  const despesasAtualizadas = despesasCompetencia.map(d => ({
    ...d,
    status: updateDespesaStatus(d),
  }));

  // Verifica pendências
  const temPendenciasReceitas = receitasAtualizadas.some(r => 
    r.status === 'a-receber' || r.status === 'atrasado'
  );

  const temPendenciasDespesas = despesasAtualizadas.some(d => 
    d.status === 'a-vencer' || d.status === 'vencido'
  );

  return temPendenciasReceitas || temPendenciasDespesas;
};

/**
 * Determina o status de uma competência
 */
export const getCompetenciaStatus = (
  competencia: Competencia,
  receitas: Receita[],
  despesas: Despesa[]
): CompetenciaStatus => {
  // Se já foi fechada manualmente, mantém fechada
  if (competencia.statusFechamento === 'fechado') {
    return 'fechado';
  }

  // Se tem pendências, marca como pendente
  if (temPendencias(competencia, receitas, despesas)) {
    return 'pendente';
  }

  // Caso contrário, em andamento
  return 'em-andamento';
};

/**
 * Calcula o resumo de uma competência
 */
export const calcularResumoCompetencia = (
  competenciaId: string,
  receitas: Receita[],
  despesas: Despesa[]
): ResumoCompetencia => {
  const receitasCompetencia = receitas.filter(r => r.competenciaId === competenciaId);
  const despesasCompetencia = despesas.filter(d => d.competenciaId === competenciaId);

  // Atualiza status automaticamente
  const receitasAtualizadas = receitasCompetencia.map(r => ({
    ...r,
    status: updateReceitaStatus(r),
  }));

  const despesasAtualizadas = despesasCompetencia.map(d => ({
    ...d,
    status: updateDespesaStatus(d),
  }));

  // Calcula totais
  const totalReceitas = receitasAtualizadas.reduce((total, r) => total + r.valor, 0);
  const totalDespesas = despesasAtualizadas.reduce((total, d) => total + d.valor, 0);
  
  // Calcula valores recebidos/pagos
  const receitasRecebidas = receitasAtualizadas
    .filter(r => r.status === 'recebido')
    .reduce((total, r) => total + r.valor, 0);
    
  const despesasPagas = despesasAtualizadas
    .filter(d => d.status === 'pago')
    .reduce((total, d) => total + d.valor, 0);

  // Calcula saldo (apenas valores efetivamente recebidos/pagos)
  const saldoMes = receitasRecebidas - despesasPagas;

  // Conta pendências
  const pendenciasReceitas = receitasAtualizadas.filter(r => 
    r.status === 'a-receber' || r.status === 'atrasado'
  ).length;

  const pendenciasDespesas = despesasAtualizadas.filter(d => 
    d.status === 'a-vencer' || d.status === 'vencido'
  ).length;

  return {
    competenciaId,
    totalReceitas,
    totalDespesas,
    saldoMes,
    pendenciasReceitas,
    pendenciasDespesas,
    totalPendencias: pendenciasReceitas + pendenciasDespesas,
    receitasRecebidas,
    despesasPagas,
  };
};

/**
 * Calcula o progresso de uma meta
 */
export const calcularProgressoMeta = (meta: Meta): number => {
  if (meta.valorAlvo <= 0) return 0;
  
  const progresso = (meta.acumulado / meta.valorAlvo) * 100;
  return Math.min(progresso, 100); // Máximo 100%
};

/**
 * Verifica se uma meta está próxima do prazo
 */
export const metaProximaDoPrazo = (meta: Meta, diasAntecedencia = 30): boolean => {
  if (!meta.prazo) return false;
  
  const hoje = new Date();
  const prazo = new Date(meta.prazo);
  const diffTime = prazo.getTime() - hoje.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays <= diasAntecedencia && diffDays >= 0;
};

/**
 * Atualiza o valor acumulado de uma meta com base nos aportes
 */
export const atualizarAcumuladoMeta = (meta: Meta): Meta => {
  const acumulado = meta.aportes.reduce((total, aporte) => total + aporte.valor, 0);
  
  return {
    ...meta,
    acumulado,
  };
};

/**
 * Verifica se é possível fechar uma competência
 */
export const podeFecharCompetencia = (
  competencia: Competencia,
  receitas: Receita[],
  despesas: Despesa[]
): boolean => {
  return !temPendencias(competencia, receitas, despesas);
};

/**
 * Encontra a competência com maior prioridade (mais recente com pendências)
 */
export const encontrarCompetenciaFoco = (
  competencias: Competencia[],
  receitas: Receita[],
  despesas: Despesa[]
): Competencia | null => {
  if (competencias.length === 0) return null;

  // Ordena competências por ano e mês (mais recente primeiro)
  const competenciasOrdenadas = [...competencias].sort((a, b) => {
    if (a.ano !== b.ano) return b.ano - a.ano;
    return b.mes - a.mes;
  });

  // Procura primeira com pendências
  for (const comp of competenciasOrdenadas) {
    if (temPendencias(comp, receitas, despesas)) {
      return comp;
    }
  }

  // Se nenhuma tem pendências, retorna a mais recente
  return competenciasOrdenadas[0];
};

/**
 * Valida se uma receita pode ser marcada como recebida
 */
export const podeMarcarReceitaComoRecebida = (receita: Receita): boolean => {
  return receita.status !== 'recebido' && !receita.dataRecebimento;
};

/**
 * Valida se uma despesa pode ser marcada como paga
 */
export const podeMarcarDespesaComoPaga = (despesa: Despesa): boolean => {
  return despesa.status !== 'pago' && despesa.status !== 'cancelado' && !despesa.dataPagamento;
};

/**
 * Valida se uma despesa pode ser cancelada
 */
export const podeCancelarDespesa = (despesa: Despesa): boolean => {
  return despesa.status !== 'pago' && despesa.status !== 'cancelado';
};

/**
 * Calcula estatísticas por categoria
 */
export const calcularEstatisticasPorCategoria = (
  lancamentos: (Receita | Despesa)[],
  categorias: Map<string, string>
): Array<{ categoria: string; valor: number; quantidade: number }> => {
  const estatisticas = new Map<string, { valor: number; quantidade: number }>();

  lancamentos.forEach(lancamento => {
    const nomeCategoria = categorias.get(lancamento.categoriaId) || 'Sem categoria';
    const atual = estatisticas.get(nomeCategoria) || { valor: 0, quantidade: 0 };
    
    estatisticas.set(nomeCategoria, {
      valor: atual.valor + lancamento.valor,
      quantidade: atual.quantidade + 1,
    });
  });

  return Array.from(estatisticas.entries()).map(([categoria, stats]) => ({
    categoria,
    ...stats,
  }));
};

/**
 * Valida dados de uma nova receita
 */
export const validarReceita = (dados: Partial<Receita>): string[] => {
  const erros: string[] = [];

  if (!dados.descricao?.trim()) {
    erros.push('Descrição é obrigatória');
  }

  if (!dados.valor || dados.valor <= 0) {
    erros.push('Valor deve ser maior que zero');
  }

  if (!dados.dataPrevistaRecebimento) {
    erros.push('Data prevista de recebimento é obrigatória');
  }

  if (!dados.categoriaId) {
    erros.push('Categoria é obrigatória');
  }

  return erros;
};

/**
 * Valida dados de uma nova despesa
 */
export const validarDespesa = (dados: Partial<Despesa>): string[] => {
  const erros: string[] = [];

  if (!dados.descricao?.trim()) {
    erros.push('Descrição é obrigatória');
  }

  if (!dados.valor || dados.valor <= 0) {
    erros.push('Valor deve ser maior que zero');
  }

  if (!dados.vencimento) {
    erros.push('Data de vencimento é obrigatória');
  }

  if (!dados.categoriaId) {
    erros.push('Categoria é obrigatória');
  }

  return erros;
};

/**
 * Valida dados de uma nova meta
 */
export const validarMeta = (dados: Partial<Meta>): string[] => {
  const erros: string[] = [];

  if (!dados.titulo?.trim()) {
    erros.push('Título é obrigatório');
  }

  if (!dados.valorAlvo || dados.valorAlvo <= 0) {
    erros.push('Valor alvo deve ser maior que zero');
  }

  if (dados.prazo && new Date(dados.prazo) <= new Date()) {
    erros.push('Prazo deve ser uma data futura');
  }

  return erros;
};
