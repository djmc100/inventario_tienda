import { create } from 'zustand';
import { categoriesApi } from '@/lib/api/categories';
import type { Category } from '@/types';

interface CategoryState {
  categories: Category[];
  loading: boolean;
  error: string | null;
  fetchCategories: () => Promise<void>;
  createCategory: (nombre: string) => Promise<Category>;
  updateCategory: (id: number, nombre: string) => Promise<Category>;
  deleteCategory: (id: number) => Promise<void>;
}

function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Error al cargar las categorías.';
}

export const useCategoryStore = create<CategoryState>()((set) => ({
  categories: [],
  loading: false,
  error: null,

  fetchCategories: async () => {
    set({ loading: true, error: null });
    try {
      const categories = await categoriesApi.list();
      set({ categories, loading: false });
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
    }
  },

  createCategory: async (nombre) => {
    set({ loading: true, error: null });
    try {
      const created = await categoriesApi.create({ nombre });
      set((state) => ({
        categories: [...state.categories, created],
        loading: false,
      }));
      return created;
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
      throw err;
    }
  },

  updateCategory: async (id, nombre) => {
    set({ loading: true, error: null });
    try {
      const updated = await categoriesApi.update(id, { nombre });
      set((state) => ({
        categories: state.categories.map((c) => (c.id === id ? updated : c)),
        loading: false,
      }));
      return updated;
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
      throw err;
    }
  },

  deleteCategory: async (id) => {
    set({ loading: true, error: null });
    try {
      await categoriesApi.delete(id);
      set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
        loading: false,
      }));
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
      throw err;
    }
  },
}));
