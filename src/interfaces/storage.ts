import type {
  Competencia,
  Categoria,
  Receita,
  Despesa,
  Meta,
  FiltroReceitas,
  FiltroDespesas,
} from '@/types/finance';

// Interface para abstração de storage
export interface IStorage {
  // Competências
  getCompetencias(): Promise<Competencia[]>;
  getCompetencia(id: string): Promise<Competencia | null>;
  saveCompetencia(competencia: Omit<Competencia, 'id' | 'createdAt' | 'updatedAt'>): Promise<Competencia>;
  updateCompetencia(id: string, data: Partial<Competencia>): Promise<Competencia>;
  deleteCompetencia(id: string): Promise<void>;

  // Categorias
  getCategorias(): Promise<Categoria[]>;
  getCategoria(id: string): Promise<Categoria | null>;
  saveCategoria(categoria: Omit<Categoria, 'id' | 'createdAt' | 'updatedAt'>): Promise<Categoria>;
  updateCategoria(id: string, data: Partial<Categoria>): Promise<Categoria>;
  deleteCategoria(id: string): Promise<void>;

  // Receitas
  getReceitas(filtros?: FiltroReceitas): Promise<Receita[]>;
  getReceita(id: string): Promise<Receita | null>;
  saveReceita(receita: Omit<Receita, 'id' | 'createdAt' | 'updatedAt'>): Promise<Receita>;
  updateReceita(id: string, data: Partial<Receita>): Promise<Receita>;
  deleteReceita(id: string): Promise<void>;

  // Despesas
  getDespesas(filtros?: FiltroDespesas): Promise<Despesa[]>;
  getDespesa(id: string): Promise<Despesa | null>;
  saveDespesa(despesa: Omit<Despesa, 'id' | 'createdAt' | 'updatedAt'>): Promise<Despesa>;
  updateDespesa(id: string, data: Partial<Despesa>): Promise<Despesa>;
  deleteDespesa(id: string): Promise<void>;

  // Metas
  getMetas(): Promise<Meta[]>;
  getMeta(id: string): Promise<Meta | null>;
  saveMeta(meta: Omit<Meta, 'id' | 'createdAt' | 'updatedAt'>): Promise<Meta>;
  updateMeta(id: string, data: Partial<Meta>): Promise<Meta>;
  deleteMeta(id: string): Promise<void>;

  // Upload de arquivos
  uploadFile(file: File): Promise<{ id: string; url: string; name: string; size: number; type: string }>;
  deleteFile(fileId: string): Promise<void>;
  getFileUrl(fileId: string): Promise<string>;
}
