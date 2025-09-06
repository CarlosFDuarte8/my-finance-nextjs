import type { Categoria, Competencia, Meta } from '@/types/finance';
import type { IStorage } from '@/interfaces/storage';
import { generateId } from '@/utils/formatters';

// Categorias de receitas padrão
export const CATEGORIAS_RECEITA_SEED: Omit<Categoria, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    tipo: 'receita',
    nome: 'Salário',
    icone: '💰',
    cor: '#10b981', // green-500
    fixa: true,
  },
  {
    tipo: 'receita',
    nome: 'Extra',
    icone: '💵',
    cor: '#06b6d4', // cyan-500
    fixa: false,
  },
  {
    tipo: 'receita',
    nome: 'Rendimentos',
    icone: '📈',
    cor: '#8b5cf6', // violet-500
    fixa: false,
  },
  {
    tipo: 'receita',
    nome: 'Reembolso',
    icone: '↩️',
    cor: '#f59e0b', // amber-500
    fixa: false,
  },
];

// Categorias de despesas padrão
export const CATEGORIAS_DESPESA_SEED: Omit<Categoria, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    tipo: 'despesa',
    nome: 'Moradia',
    icone: '🏠',
    cor: '#ef4444', // red-500
    fixa: true,
  },
  {
    tipo: 'despesa',
    nome: 'Transporte',
    icone: '🚗',
    cor: '#f97316', // orange-500
    fixa: true,
  },
  {
    tipo: 'despesa',
    nome: 'Alimentação',
    icone: '🍽️',
    cor: '#84cc16', // lime-500
    fixa: true,
  },
  {
    tipo: 'despesa',
    nome: 'Saúde',
    icone: '🏥',
    cor: '#06b6d4', // cyan-500
    fixa: true,
  },
  {
    tipo: 'despesa',
    nome: 'Lazer',
    icone: '🎭',
    cor: '#ec4899', // pink-500
    fixa: false,
  },
  {
    tipo: 'despesa',
    nome: 'Educação',
    icone: '📚',
    cor: '#3b82f6', // blue-500
    fixa: false,
  },
];

// Competências de exemplo (últimos 6 meses + atual)
export const gerarCompetenciasSeed = (): Omit<Competencia, 'id' | 'createdAt' | 'updatedAt'>[] => {
  const competencias: Omit<Competencia, 'id' | 'createdAt' | 'updatedAt'>[] = [];
  const hoje = new Date();
  
  // Gera os últimos 6 meses
  for (let i = 5; i >= 0; i--) {
    const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const mes = data.getMonth() + 1;
    const ano = data.getFullYear();
    
    let status: 'em-andamento' | 'fechado' | 'pendente';
    
    // Competências antigas são fechadas, exceto algumas com pendências
    if (i > 1) {
      status = i === 2 ? 'pendente' : 'fechado'; // Agosto com pendências
    } else if (i === 1) {
      status = 'pendente'; // Mês passado com pendências
    } else {
      status = 'em-andamento'; // Mês atual
    }
    
    competencias.push({
      mes,
      ano,
      statusFechamento: status,
    });
  }
  
  return competencias;
};

// Meta de exemplo
export const META_SEED: Omit<Meta, 'id' | 'createdAt' | 'updatedAt'> = {
  titulo: 'Viagem Rio Quente',
  descricao: 'Economizar para uma viagem em família para Rio Quente no final do ano',
  valorAlvo: 5000,
  acumulado: 1200,
  prazo: '2025-12-31',
  status: 'em-andamento',
  aportes: [
    {
      id: generateId(),
      data: '2024-06-01',
      valor: 500,
      observacao: 'Aporte inicial',
    },
    {
      id: generateId(),
      data: '2024-07-01',
      valor: 300,
      observacao: 'Economia do mês',
    },
    {
      id: generateId(),
      data: '2024-08-01',
      valor: 400,
      observacao: 'Dinheiro extra freelance',
    },
  ],
};

// Função para popular dados iniciais
export const seedDatabase = async (storage: IStorage) => {
  try {
    // Verifica se já existem dados
    const categoriasExistentes = await storage.getCategorias();
    if (categoriasExistentes.length > 0) {
      console.log('Dados já existem, pulando seed...');
      return;
    }

    console.log('Populando banco com dados iniciais...');

    // Cria categorias
    const categoriasReceita = [];
    const categoriasDespesa = [];

    for (const categoria of CATEGORIAS_RECEITA_SEED) {
      const saved = await storage.saveCategoria(categoria);
      categoriasReceita.push(saved);
    }

    for (const categoria of CATEGORIAS_DESPESA_SEED) {
      const saved = await storage.saveCategoria(categoria);
      categoriasDespesa.push(saved);
    }

    // Cria competências
    const competenciasSeed = gerarCompetenciasSeed();
    const competencias = [];
    
    for (const competencia of competenciasSeed) {
      const saved = await storage.saveCompetencia(competencia);
      competencias.push(saved);
    }

    // Cria meta de exemplo
    await storage.saveMeta(META_SEED);

    console.log('Seed concluído com sucesso!');
    console.log(`- ${categoriasReceita.length} categorias de receita`);
    console.log(`- ${categoriasDespesa.length} categorias de despesa`);
    console.log(`- ${competencias.length} competências`);
    console.log('- 1 meta de exemplo');

  } catch (error) {
    console.error('Erro ao popular dados iniciais:', error);
    throw error;
  }
};

// Dados de exemplo para demonstração
export const RECEITAS_EXEMPLO = [
  {
    descricao: 'Salário setembro',
    valor: 5000,
    dataPrevistaRecebimento: '2024-09-05',
    dataRecebimento: '2024-09-05',
    status: 'recebido' as const,
  },
  {
    descricao: 'Freelance desenvolvimento',
    valor: 1200,
    dataPrevistaRecebimento: '2024-09-15',
    status: 'a-receber' as const,
  },
];

export const DESPESAS_EXEMPLO = [
  {
    descricao: 'Aluguel apartamento',
    valor: 1500,
    vencimento: '2024-09-10',
    dataPagamento: '2024-09-08',
    status: 'pago' as const,
  },
  {
    descricao: 'Cartão de crédito',
    valor: 800,
    vencimento: '2024-09-25',
    status: 'a-vencer' as const,
  },
  {
    descricao: 'Internet fibra',
    valor: 120,
    vencimento: '2024-09-03',
    status: 'vencido' as const,
  },
];

// Configurações padrão do sistema
export const CONFIGURACOES_PADRAO = {
  moeda: 'BRL',
  locale: 'pt-BR',
  tempoSessao: 60 * 60 * 1000, // 1 hora em ms
  tamanhoMaximoArquivo: 10 * 1024 * 1024, // 10MB
  tiposArquivosPermitidos: [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
  ],
};
