import Dexie, { type EntityTable } from 'dexie';
import type {
  Competencia,
  Categoria,
  Receita,
  Despesa,
  Meta,
  FiltroReceitas,
  FiltroDespesas,
} from '@/types/finance';
import { IStorage } from '@/interfaces/storage';
import { generateId, getCurrentDateTimeISO } from '@/utils/formatters';

// Define as interfaces para o banco
interface CompetenciaDB extends Omit<Competencia, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}

interface CategoriaDB extends Omit<Categoria, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}

interface ReceitaDB extends Omit<Receita, 'createdAt' | 'updatedAt' | 'categoria'> {
  createdAt: string;
  updatedAt: string;
}

interface DespesaDB extends Omit<Despesa, 'createdAt' | 'updatedAt' | 'categoria'> {
  createdAt: string;
  updatedAt: string;
}

interface MetaDB extends Omit<Meta, 'createdAt' | 'updatedAt'> {
  createdAt: string;
  updatedAt: string;
}

interface FileDB {
  id: string;
  name: string;
  size: number;
  type: string;
  data: ArrayBuffer;
  createdAt: string;
}

class WaveFinDB extends Dexie {
  competencias!: EntityTable<CompetenciaDB, 'id'>;
  categorias!: EntityTable<CategoriaDB, 'id'>;
  receitas!: EntityTable<ReceitaDB, 'id'>;
  despesas!: EntityTable<DespesaDB, 'id'>;
  metas!: EntityTable<MetaDB, 'id'>;
  files!: EntityTable<FileDB, 'id'>;

  constructor() {
    super('WaveFinDB');

    this.version(1).stores({
      competencias: 'id, mes, ano, statusFechamento, createdAt, updatedAt',
      categorias: 'id, tipo, nome, fixa, createdAt, updatedAt',
      receitas: 'id, competenciaId, categoriaId, status, dataPrevistaRecebimento, dataRecebimento, createdAt, updatedAt',
      despesas: 'id, competenciaId, categoriaId, status, vencimento, dataPagamento, createdAt, updatedAt',
      metas: 'id, status, prazo, createdAt, updatedAt',
      files: 'id, name, type, size, createdAt',
    });
  }
}

export class IndexedDBStorage implements IStorage {
  private db: WaveFinDB;

  constructor() {
    this.db = new WaveFinDB();
  }

  // Competências
  async getCompetencias(): Promise<Competencia[]> {
    return await this.db.competencias.orderBy('ano').reverse().toArray();
  }

  async getCompetencia(id: string): Promise<Competencia | null> {
    const competencia = await this.db.competencias.get(id);
    return competencia || null;
  }

  async saveCompetencia(
    competencia: Omit<Competencia, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Competencia> {
    const now = getCurrentDateTimeISO();
    const newCompetencia: CompetenciaDB = {
      ...competencia,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };

    await this.db.competencias.add(newCompetencia);
    return newCompetencia;
  }

  async updateCompetencia(id: string, data: Partial<Competencia>): Promise<Competencia> {
    const updatedData = {
      ...data,
      updatedAt: getCurrentDateTimeISO(),
    };

    await this.db.competencias.update(id, updatedData);
    const competencia = await this.db.competencias.get(id);
    
    if (!competencia) {
      throw new Error('Competência não encontrada');
    }

    return competencia;
  }

  async deleteCompetencia(id: string): Promise<void> {
    await this.db.competencias.delete(id);
  }

  // Categorias
  async getCategorias(): Promise<Categoria[]> {
    return await this.db.categorias.orderBy('nome').toArray();
  }

  async getCategoria(id: string): Promise<Categoria | null> {
    const categoria = await this.db.categorias.get(id);
    return categoria || null;
  }

  async saveCategoria(
    categoria: Omit<Categoria, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Categoria> {
    const now = getCurrentDateTimeISO();
    const newCategoria: CategoriaDB = {
      ...categoria,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };

    await this.db.categorias.add(newCategoria);
    return newCategoria;
  }

  async updateCategoria(id: string, data: Partial<Categoria>): Promise<Categoria> {
    const updatedData = {
      ...data,
      updatedAt: getCurrentDateTimeISO(),
    };

    await this.db.categorias.update(id, updatedData);
    const categoria = await this.db.categorias.get(id);
    
    if (!categoria) {
      throw new Error('Categoria não encontrada');
    }

    return categoria;
  }

  async deleteCategoria(id: string): Promise<void> {
    await this.db.categorias.delete(id);
  }

  // Receitas
  async getReceitas(filtros?: FiltroReceitas): Promise<Receita[]> {
    let query = this.db.receitas.toCollection();

    if (filtros) {
      if (filtros.competenciaId) {
        query = query.filter(r => r.competenciaId === filtros.competenciaId);
      }
      
      if (filtros.status && filtros.status.length > 0) {
        query = query.filter(r => filtros.status!.includes(r.status));
      }
      
      if (filtros.categoriaId) {
        query = query.filter(r => r.categoriaId === filtros.categoriaId);
      }
      
      if (filtros.dataInicio) {
        query = query.filter(r => r.dataPrevistaRecebimento >= filtros.dataInicio!);
      }
      
      if (filtros.dataFim) {
        query = query.filter(r => r.dataPrevistaRecebimento <= filtros.dataFim!);
      }
      
      if (filtros.busca) {
        const busca = filtros.busca.toLowerCase();
        query = query.filter(r => r.descricao.toLowerCase().includes(busca));
      }
    }

    const receitas = await query.reverse().sortBy('dataPrevistaRecebimento');
    
    // Buscar categorias e adicionar aos resultados
    const categoriasMap = new Map<string, Categoria>();
    const categoriaIds = [...new Set(receitas.map(r => r.categoriaId))];
    
    for (const categoriaId of categoriaIds) {
      const categoria = await this.db.categorias.get(categoriaId);
      if (categoria) {
        categoriasMap.set(categoriaId, categoria);
      }
    }

    return receitas.map(receita => ({
      ...receita,
      categoria: categoriasMap.get(receita.categoriaId),
    }));
  }

  async getReceita(id: string): Promise<Receita | null> {
    const receita = await this.db.receitas.get(id);
    if (!receita) return null;

    const categoria = await this.db.categorias.get(receita.categoriaId);
    
    return {
      ...receita,
      categoria,
    };
  }

  async saveReceita(
    receita: Omit<Receita, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Receita> {
    const now = getCurrentDateTimeISO();
    const { categoria, ...receitaData } = receita;
    
    const newReceita: ReceitaDB = {
      ...receitaData,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };

    await this.db.receitas.add(newReceita);
    
    const savedCategoria = categoria || await this.db.categorias.get(receita.categoriaId);
    
    return {
      ...newReceita,
      categoria: savedCategoria,
    };
  }

  async updateReceita(id: string, data: Partial<Receita>): Promise<Receita> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { categoria, ...updateData } = data;
    
    const updatedData = {
      ...updateData,
      updatedAt: getCurrentDateTimeISO(),
    };

    await this.db.receitas.update(id, updatedData);
    const receita = await this.db.receitas.get(id);
    
    if (!receita) {
      throw new Error('Receita não encontrada');
    }

    const savedCategoria = await this.db.categorias.get(receita.categoriaId);

    return {
      ...receita,
      categoria: savedCategoria,
    };
  }

  async deleteReceita(id: string): Promise<void> {
    await this.db.receitas.delete(id);
  }

  // Despesas
  async getDespesas(filtros?: FiltroDespesas): Promise<Despesa[]> {
    let query = this.db.despesas.toCollection();

    if (filtros) {
      if (filtros.competenciaId) {
        query = query.filter(d => d.competenciaId === filtros.competenciaId);
      }
      
      if (filtros.status && filtros.status.length > 0) {
        query = query.filter(d => filtros.status!.includes(d.status));
      }
      
      if (filtros.categoriaId) {
        query = query.filter(d => d.categoriaId === filtros.categoriaId);
      }
      
      if (filtros.dataInicio) {
        query = query.filter(d => d.vencimento >= filtros.dataInicio!);
      }
      
      if (filtros.dataFim) {
        query = query.filter(d => d.vencimento <= filtros.dataFim!);
      }
      
      if (filtros.busca) {
        const busca = filtros.busca.toLowerCase();
        query = query.filter(d => d.descricao.toLowerCase().includes(busca));
      }
    }

    const despesas = await query.reverse().sortBy('vencimento');
    
    // Buscar categorias e adicionar aos resultados
    const categoriasMap = new Map<string, Categoria>();
    const categoriaIds = [...new Set(despesas.map(d => d.categoriaId))];
    
    for (const categoriaId of categoriaIds) {
      const categoria = await this.db.categorias.get(categoriaId);
      if (categoria) {
        categoriasMap.set(categoriaId, categoria);
      }
    }

    return despesas.map(despesa => ({
      ...despesa,
      categoria: categoriasMap.get(despesa.categoriaId),
    }));
  }

  async getDespesa(id: string): Promise<Despesa | null> {
    const despesa = await this.db.despesas.get(id);
    if (!despesa) return null;

    const categoria = await this.db.categorias.get(despesa.categoriaId);
    
    return {
      ...despesa,
      categoria,
    };
  }

  async saveDespesa(
    despesa: Omit<Despesa, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Despesa> {
    const now = getCurrentDateTimeISO();
    const { categoria, ...despesaData } = despesa;
    
    const newDespesa: DespesaDB = {
      ...despesaData,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };

    await this.db.despesas.add(newDespesa);
    
    const savedCategoria = categoria || await this.db.categorias.get(despesa.categoriaId);
    
    return {
      ...newDespesa,
      categoria: savedCategoria,
    };
  }

  async updateDespesa(id: string, data: Partial<Despesa>): Promise<Despesa> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { categoria, ...updateData } = data;
    
    const updatedData = {
      ...updateData,
      updatedAt: getCurrentDateTimeISO(),
    };

    await this.db.despesas.update(id, updatedData);
    const despesa = await this.db.despesas.get(id);
    
    if (!despesa) {
      throw new Error('Despesa não encontrada');
    }

    const savedCategoria = await this.db.categorias.get(despesa.categoriaId);

    return {
      ...despesa,
      categoria: savedCategoria,
    };
  }

  async deleteDespesa(id: string): Promise<void> {
    await this.db.despesas.delete(id);
  }

  // Metas
  async getMetas(): Promise<Meta[]> {
    return await this.db.metas.orderBy('createdAt').reverse().toArray();
  }

  async getMeta(id: string): Promise<Meta | null> {
    const meta = await this.db.metas.get(id);
    return meta || null;
  }

  async saveMeta(
    meta: Omit<Meta, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Meta> {
    const now = getCurrentDateTimeISO();
    const newMeta: MetaDB = {
      ...meta,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };

    await this.db.metas.add(newMeta);
    return newMeta;
  }

  async updateMeta(id: string, data: Partial<Meta>): Promise<Meta> {
    const updatedData = {
      ...data,
      updatedAt: getCurrentDateTimeISO(),
    };

    await this.db.metas.update(id, updatedData);
    const meta = await this.db.metas.get(id);
    
    if (!meta) {
      throw new Error('Meta não encontrada');
    }

    return meta;
  }

  async deleteMeta(id: string): Promise<void> {
    await this.db.metas.delete(id);
  }

  // Arquivos
  async uploadFile(file: File): Promise<{ id: string; url: string; name: string; size: number; type: string }> {
    const fileId = generateId();
    const arrayBuffer = await file.arrayBuffer();
    
    const fileDB: FileDB = {
      id: fileId,
      name: file.name,
      size: file.size,
      type: file.type,
      data: arrayBuffer,
      createdAt: getCurrentDateTimeISO(),
    };

    await this.db.files.add(fileDB);
    
    // Retorna URL local para o arquivo
    const url = `indexeddb://${fileId}`;
    
    return {
      id: fileId,
      url,
      name: file.name,
      size: file.size,
      type: file.type,
    };
  }

  async deleteFile(fileId: string): Promise<void> {
    await this.db.files.delete(fileId);
  }

  async getFileUrl(fileId: string): Promise<string> {
    const file = await this.db.files.get(fileId);
    if (!file) {
      throw new Error('Arquivo não encontrado');
    }

    const blob = new Blob([file.data], { type: file.type });
    return URL.createObjectURL(blob);
  }

  // Métodos auxiliares para desenvolvimento
  async clearAllData(): Promise<void> {
    await this.db.transaction('rw', [
      this.db.competencias,
      this.db.categorias,
      this.db.receitas,
      this.db.despesas,
      this.db.metas,
      this.db.files,
    ], async () => {
      await this.db.competencias.clear();
      await this.db.categorias.clear();
      await this.db.receitas.clear();
      await this.db.despesas.clear();
      await this.db.metas.clear();
      await this.db.files.clear();
    });
  }

  async getStorageSize(): Promise<{ tables: Record<string, number>; total: number }> {
    const competencias = await this.db.competencias.count();
    const categorias = await this.db.categorias.count();
    const receitas = await this.db.receitas.count();
    const despesas = await this.db.despesas.count();
    const metas = await this.db.metas.count();
    const files = await this.db.files.count();
    
    const tables = {
      competencias,
      categorias,
      receitas,
      despesas,
      metas,
      files,
    };
    
    const total = Object.values(tables).reduce((sum, count) => sum + count, 0);
    
    return { tables, total };
  }
}

// Singleton instance
export const indexedDBStorage = new IndexedDBStorage();
