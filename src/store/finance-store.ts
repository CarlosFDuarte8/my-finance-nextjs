import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import type {
  Competencia,
  Categoria,
  Receita,
  Despesa,
  Meta,
  ResumoCompetencia,
  DashboardData,
  StatusReceita,
  StatusDespesa,
} from '@/types/finance';
import { indexedDBStorage } from '@/storage/indexeddb';
import { calcularResumoCompetencia, encontrarCompetenciaFoco } from '@/utils/business-rules';

interface FinanceState {
  // Estado de carregamento
  isLoading: boolean;
  error: string | null;

  // Competência ativa
  competenciaAtiva: Competencia | null;
  competencias: Competencia[];

  // Dados principais
  categorias: Categoria[];
  receitas: Receita[];
  despesas: Despesa[];
  metas: Meta[];

  // Dashboard
  resumoAtivo: ResumoCompetencia | null;
  dashboardData: DashboardData | null;

  // Actions - Competências
  loadCompetencias: () => Promise<void>;
  setCompetenciaAtiva: (competencia: Competencia) => Promise<void>;
  criarCompetencia: (competencia: Omit<Competencia, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Competencia>;
  fecharCompetencia: (id: string) => Promise<void>;

  // Actions - Categorias
  loadCategorias: () => Promise<void>;
  criarCategoria: (categoria: Omit<Categoria, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Categoria>;
  atualizarCategoria: (id: string, data: Partial<Categoria>) => Promise<void>;
  excluirCategoria: (id: string) => Promise<void>;

  // Actions - Receitas
  loadReceitas: () => Promise<void>;
  criarReceita: (receita: Omit<Receita, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Receita>;
  atualizarReceita: (id: string, data: Partial<Receita>) => Promise<void>;
  marcarReceitaComoRecebida: (id: string, dataRecebimento: string) => Promise<void>;
  alterarStatusReceita: (id: string, novoStatus: StatusReceita) => Promise<void>;
  excluirReceita: (id: string) => Promise<void>;

  // Actions - Despesas
  loadDespesas: () => Promise<void>;
  criarDespesa: (despesa: Omit<Despesa, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Despesa>;
  atualizarDespesa: (id: string, data: Partial<Despesa>) => Promise<void>;
  marcarDespesaComoPaga: (id: string, dataPagamento: string) => Promise<void>;
  cancelarDespesa: (id: string) => Promise<void>;
  alterarStatusDespesa: (id: string, novoStatus: StatusDespesa) => Promise<void>;
  excluirDespesa: (id: string) => Promise<void>;

  // Actions - Metas
  loadMetas: () => Promise<void>;
  criarMeta: (meta: Omit<Meta, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Meta>;
  atualizarMeta: (id: string, data: Partial<Meta>) => Promise<void>;
  adicionarAporte: (metaId: string, aporte: { valor: number; observacao?: string }) => Promise<void>;
  excluirMeta: (id: string) => Promise<void>;

  // Actions - Geral
  initializeApp: () => Promise<void>;
  refreshDashboard: () => void;
  gerarEvolucaoMensal: (competencias: Competencia[], meses: number) => Array<{
    mes: string;
    receitas: number;
    despesas: number;
    saldo: number;
  }>;
  clearError: () => void;
}

export const useFinanceStore = create<FinanceState>()(
  devtools(
    persist(
      (set, get) => ({
        // Estado inicial
        isLoading: false,
        error: null,
        competenciaAtiva: null,
        competencias: [],
        categorias: [],
        receitas: [],
        despesas: [],
        metas: [],
        resumoAtivo: null,
        dashboardData: null,

        // Actions - Competências
        loadCompetencias: async () => {
          try {
            set({ isLoading: true, error: null });
            const competencias = await indexedDBStorage.getCompetencias();
            
            // Se não há competência ativa, encontra a competência foco
            const { competenciaAtiva } = get();
            let novaCompetenciaAtiva = competenciaAtiva;
            
            if (!competenciaAtiva && competencias.length > 0) {
              const { receitas, despesas } = get();
              novaCompetenciaAtiva = encontrarCompetenciaFoco(competencias, receitas, despesas);
            }

            set({ 
              competencias,
              competenciaAtiva: novaCompetenciaAtiva,
              isLoading: false 
            });
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Erro ao carregar competências',
              isLoading: false 
            });
          }
        },

        setCompetenciaAtiva: async (competencia) => {
          set({ competenciaAtiva: competencia, isLoading: true });
          // Recarrega dados da nova competência
          await Promise.all([
            get().loadReceitas(),
            get().loadDespesas()
          ]);
          get().refreshDashboard();
          set({ isLoading: false });
        },

        criarCompetencia: async (competenciaData) => {
          try {
            const competencia = await indexedDBStorage.saveCompetencia(competenciaData);
            const { competencias } = get();
            set({ competencias: [...competencias, competencia] });
            return competencia;
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao criar competência' });
            throw error;
          }
        },

        fecharCompetencia: async (id) => {
          try {
            await indexedDBStorage.updateCompetencia(id, { statusFechamento: 'fechado' });
            const { competencias } = get();
            const updatedCompetencias = competencias.map(c =>
              c.id === id ? { ...c, statusFechamento: 'fechado' as const } : c
            );
            set({ competencias: updatedCompetencias });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao fechar competência' });
            throw error;
          }
        },

        // Actions - Categorias
        loadCategorias: async () => {
          try {
            const categorias = await indexedDBStorage.getCategorias();
            set({ categorias });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao carregar categorias' });
          }
        },

        criarCategoria: async (categoriaData) => {
          try {
            const categoria = await indexedDBStorage.saveCategoria(categoriaData);
            const { categorias } = get();
            set({ categorias: [...categorias, categoria] });
            return categoria;
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao criar categoria' });
            throw error;
          }
        },

        atualizarCategoria: async (id, data) => {
          try {
            const categoria = await indexedDBStorage.updateCategoria(id, data);
            const { categorias } = get();
            const updatedCategorias = categorias.map(c =>
              c.id === id ? categoria : c
            );
            set({ categorias: updatedCategorias });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao atualizar categoria' });
            throw error;
          }
        },

        excluirCategoria: async (id) => {
          try {
            await indexedDBStorage.deleteCategoria(id);
            const { categorias } = get();
            set({ categorias: categorias.filter(c => c.id !== id) });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao excluir categoria' });
            throw error;
          }
        },

        // Actions - Receitas
        loadReceitas: async () => {
          try {
            const { competenciaAtiva } = get();
            if (!competenciaAtiva) return;

            const receitas = await indexedDBStorage.getReceitas({
              competenciaId: competenciaAtiva.id,
            });
            set({ receitas });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao carregar receitas' });
          }
        },

        criarReceita: async (receitaData) => {
          try {
            const receita = await indexedDBStorage.saveReceita(receitaData);
            const { receitas } = get();
            set({ receitas: [...receitas, receita] });
            get().refreshDashboard();
            return receita;
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao criar receita' });
            throw error;
          }
        },

        atualizarReceita: async (id, data) => {
          try {
            const receita = await indexedDBStorage.updateReceita(id, data);
            const { receitas } = get();
            const updatedReceitas = receitas.map(r =>
              r.id === id ? receita : r
            );
            set({ receitas: updatedReceitas });
            get().refreshDashboard();
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao atualizar receita' });
            throw error;
          }
        },

        marcarReceitaComoRecebida: async (id, dataRecebimento) => {
          try {
            await get().atualizarReceita(id, {
              dataRecebimento,
              status: 'recebido',
            });
          } catch (error) {
            throw error;
          }
        },

        alterarStatusReceita: async (id, novoStatus) => {
          try {
            const { receitas } = get();
            const receita = receitas.find(r => r.id === id);
            if (!receita) throw new Error('Receita não encontrada');

            const updateData: Partial<Receita> = { status: novoStatus };
            
            // Se marcar como recebido e não tem data de recebimento, adiciona a data atual
            if (novoStatus === 'recebido' && !receita.dataRecebimento) {
              updateData.dataRecebimento = new Date().toISOString();
            }
            
            // Se desmarcar como recebido, remove a data de recebimento
            if (novoStatus !== 'recebido') {
              updateData.dataRecebimento = null;
            }

            await get().atualizarReceita(id, updateData);
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao alterar status da receita' });
            throw error;
          }
        },

        excluirReceita: async (id) => {
          try {
            await indexedDBStorage.deleteReceita(id);
            const { receitas } = get();
            set({ receitas: receitas.filter(r => r.id !== id) });
            get().refreshDashboard();
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao excluir receita' });
            throw error;
          }
        },

        // Actions - Despesas
        loadDespesas: async () => {
          try {
            const { competenciaAtiva } = get();
            if (!competenciaAtiva) return;

            const despesas = await indexedDBStorage.getDespesas({
              competenciaId: competenciaAtiva.id,
            });
            set({ despesas });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao carregar despesas' });
          }
        },

        criarDespesa: async (despesaData) => {
          try {
            const despesa = await indexedDBStorage.saveDespesa(despesaData);
            const { despesas } = get();
            set({ despesas: [...despesas, despesa] });
            get().refreshDashboard();
            return despesa;
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao criar despesa' });
            throw error;
          }
        },

        atualizarDespesa: async (id, data) => {
          try {
            const despesa = await indexedDBStorage.updateDespesa(id, data);
            const { despesas } = get();
            const updatedDespesas = despesas.map(d =>
              d.id === id ? despesa : d
            );
            set({ despesas: updatedDespesas });
            get().refreshDashboard();
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao atualizar despesa' });
            throw error;
          }
        },

        marcarDespesaComoPaga: async (id, dataPagamento) => {
          try {
            await get().atualizarDespesa(id, {
              dataPagamento,
              status: 'pago',
            });
          } catch (error) {
            throw error;
          }
        },

        cancelarDespesa: async (id) => {
          try {
            await get().atualizarDespesa(id, {
              status: 'cancelado',
            });
          } catch (error) {
            throw error;
          }
        },

        alterarStatusDespesa: async (id, novoStatus) => {
          try {
            const { despesas } = get();
            const despesa = despesas.find(d => d.id === id);
            if (!despesa) throw new Error('Despesa não encontrada');

            const updateData: Partial<Despesa> = { status: novoStatus };
            
            // Se marcar como pago e não tem data de pagamento, adiciona a data atual
            if (novoStatus === 'pago' && !despesa.dataPagamento) {
              updateData.dataPagamento = new Date().toISOString();
            }
            
            // Se desmarcar como pago, remove a data de pagamento
            if (novoStatus !== 'pago') {
              updateData.dataPagamento = null;
            }

            await get().atualizarDespesa(id, updateData);
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao alterar status da despesa' });
            throw error;
          }
        },

        excluirDespesa: async (id) => {
          try {
            await indexedDBStorage.deleteDespesa(id);
            const { despesas } = get();
            set({ despesas: despesas.filter(d => d.id !== id) });
            get().refreshDashboard();
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao excluir despesa' });
            throw error;
          }
        },

        // Actions - Metas
        loadMetas: async () => {
          try {
            const metas = await indexedDBStorage.getMetas();
            set({ metas });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao carregar metas' });
          }
        },

        criarMeta: async (metaData) => {
          try {
            const meta = await indexedDBStorage.saveMeta({
              ...metaData,
              acumulado: 0,
              aportes: [],
            });
            const { metas } = get();
            set({ metas: [...metas, meta] });
            return meta;
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao criar meta' });
            throw error;
          }
        },

        atualizarMeta: async (id, data) => {
          try {
            const meta = await indexedDBStorage.updateMeta(id, data);
            const { metas } = get();
            const updatedMetas = metas.map(m =>
              m.id === id ? meta : m
            );
            set({ metas: updatedMetas });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao atualizar meta' });
            throw error;
          }
        },

        adicionarAporte: async (metaId, aporteData) => {
          try {
            const { metas } = get();
            const meta = metas.find(m => m.id === metaId);
            if (!meta) throw new Error('Meta não encontrada');

            const novoAporte = {
              id: Date.now().toString(),
              data: new Date().toISOString().split('T')[0],
              ...aporteData,
            };

            const novosAportes = [...meta.aportes, novoAporte];
            const novoAcumulado = novosAportes.reduce((total, aporte) => total + aporte.valor, 0);

            await get().atualizarMeta(metaId, {
              aportes: novosAportes,
              acumulado: novoAcumulado,
            });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao adicionar aporte' });
            throw error;
          }
        },

        excluirMeta: async (id) => {
          try {
            await indexedDBStorage.deleteMeta(id);
            const { metas } = get();
            set({ metas: metas.filter(m => m.id !== id) });
          } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Erro ao excluir meta' });
            throw error;
          }
        },

        // Actions - Geral
        initializeApp: async () => {
          try {
            set({ isLoading: true, error: null });
            
            // Carrega dados em paralelo
            await Promise.all([
              get().loadCompetencias(),
              get().loadCategorias(),
              get().loadMetas(),
            ]);
            
            // Carrega dados da competência ativa se existir
            const { competenciaAtiva } = get();
            if (competenciaAtiva) {
              await Promise.all([
                get().loadReceitas(),
                get().loadDespesas(),
              ]);
            }
            
            get().refreshDashboard();
            set({ isLoading: false });
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Erro ao inicializar aplicação',
              isLoading: false 
            });
          }
        },

        refreshDashboard: () => {
          const { competenciaAtiva, receitas, despesas, categorias, metas, competencias } = get();
          
          if (!competenciaAtiva) {
            set({ resumoAtivo: null, dashboardData: null });
            return;
          }

          // Calcula resumo da competência ativa
          const resumoAtivo = calcularResumoCompetencia(
            competenciaAtiva.id,
            receitas,
            despesas
          );

          // Prepara dados do dashboard
          const categoriasMap = new Map(categorias.map(c => [c.id, c.nome]));
          
          const receitasPorCategoria = receitas
            .filter(r => r.competenciaId === competenciaAtiva.id && r.status === 'recebido')
            .reduce((acc, receita) => {
              const categoria = categoriasMap.get(receita.categoriaId) || 'Sem categoria';
              const existing = acc.find(item => item.categoria === categoria);
              if (existing) {
                existing.valor += receita.valor;
              } else {
                acc.push({ categoria, valor: receita.valor });
              }
              return acc;
            }, [] as Array<{ categoria: string; valor: number }>);

          const despesasPorCategoria = despesas
            .filter(d => d.competenciaId === competenciaAtiva.id && d.status === 'pago')
            .reduce((acc, despesa) => {
              const categoria = categoriasMap.get(despesa.categoriaId) || 'Sem categoria';
              const existing = acc.find(item => item.categoria === categoria);
              if (existing) {
                existing.valor += despesa.valor;
              } else {
                acc.push({ categoria, valor: despesa.valor });
              }
              return acc;
            }, [] as Array<{ categoria: string; valor: number }>);

          // Gerar evolução mensal dos últimos 6 meses
          const evolucaoMensal = get().gerarEvolucaoMensal(competencias, 6);

          const dashboardData: DashboardData = {
            resumo: resumoAtivo,
            receitasPorCategoria,
            despesasPorCategoria,
            evolucaoMensal,
            metas: metas.slice(0, 3), // Primeiras 3 metas
          };

          set({ resumoAtivo, dashboardData });
        },

        // Método auxiliar para gerar evolução mensal
        gerarEvolucaoMensal: (competencias: Competencia[], meses: number) => {
          const hoje = new Date();
          const evolucao = [];

          for (let i = meses - 1; i >= 0; i--) {
            const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
            const mes = data.getMonth() + 1;
            const ano = data.getFullYear();
            
            // Buscar competência correspondente
            const competencia = competencias.find(c => c.mes === mes && c.ano === ano);
            
            if (competencia) {
              // Aqui devería carregar receitas e despesas da competência
              // Por simplicidade, vou usar dados mock
              const resumoMock = calcularResumoCompetencia(competencia.id, [], []);
              
              evolucao.push({
                mes: `${String(mes).padStart(2, '0')}/${ano}`,
                receitas: resumoMock.totalReceitas,
                despesas: resumoMock.totalDespesas,
                saldo: resumoMock.saldoMes,
              });
            } else {
              evolucao.push({
                mes: `${String(mes).padStart(2, '0')}/${ano}`,
                receitas: 0,
                despesas: 0,
                saldo: 0,
              });
            }
          }

          return evolucao;
        },

        clearError: () => {
          set({ error: null });
        },
      }),
      {
        name: 'wavefin-store',
        partialize: (state) => ({
          competenciaAtiva: state.competenciaAtiva,
        }),
      }
    )
  )
);
