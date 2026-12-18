import { create } from 'zustand';
import { categoriesApi } from '@/lib/api/categories';
import type { Category } from '@/types';

interface CategoryState {
  categories: Category[];
  /** Carga de la lista de categorías. */
  loading: boolean;
  /** Crear, renombrar o eliminar en curso. */
  saving: boolean;
  /** Solo errores al cargar la lista. Los errores de crear/renombrar/eliminar los gestiona quien llama. */
  error: string | null;
  fetchCategories: (options?: { silent?: boolean }) => Promise<void>;
  createCategory: (nombre: string) => Promise<Category>;
  updateCategory: (id: number, nombre: string) => Promise<Category>;
  deleteCategory: (id: number) => Promise<void>;
}

function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'No se pudieron cargar las categorías.';
}

export const useCategoryStore = create<CategoryState>()((set, get) => ({
  categories: [],
  loading: false,
  saving: false,
  error: null,

  fetchCategories: async (options) => {
    if (!options?.silent) {
      set({ loading: true, error: null });
    }
    try {
      const categories = await categoriesApi.list();
      set({ categories, loading: false, error: null });
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
    }
  },

  // Se vuelve a pedir la lista para conservar el orden alfabético que define el backend.
  createCategory: async (nombre) => {
    set({ saving: true });
    try {
      const created = await categoriesApi.create({ nombre });
      await get().fetchCategories({ silent: true });
      return created;
    } finally {
      set({ saving: false });
    }
  },

  updateCategory: async (id, nombre) => {
    set({ saving: true });
    try {
      const updated = await categoriesApi.update(id, { nombre });
      await get().fetchCategories({ silent: true });
      return updated;
    } finally {
      set({ saving: false });
    }
  },

  deleteCategory: async (id) => {
    set({ saving: true });
    try {
      await categoriesApi.delete(id);
      await get().fetchCategories({ silent: true });
    } finally {
      set({ saving: false });
    }
  },
}));
