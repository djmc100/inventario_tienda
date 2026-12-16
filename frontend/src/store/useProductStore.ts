import { create } from 'zustand';
import { productsApi } from '@/lib/api/products';
import type { Product, ProductInput } from '@/types';

export interface ProductFilters {
  search?: string;
  category?: string;
  stock_low?: boolean;
}

interface ProductState {
  products: Product[];
  loading: boolean;
  error: string | null;
  filters: ProductFilters;
  fetchProducts: () => Promise<void>;
  setFilters: (filters: ProductFilters) => void;
  createProduct: (input: ProductInput) => Promise<Product>;
  updateProduct: (id: number, input: ProductInput) => Promise<Product>;
  deleteProduct: (id: number) => Promise<void>;
}

function toApiParams(filters: ProductFilters): {
  search?: string;
  category?: string;
  stock_low?: string;
} {
  return {
    search: filters.search || undefined,
    category: filters.category || undefined,
    stock_low: filters.stock_low ? 'true' : undefined,
  };
}

function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : 'Error al cargar los productos.';
}

export const useProductStore = create<ProductState>()((set, get) => ({
  products: [],
  loading: false,
  error: null,
  filters: {},

  fetchProducts: async () => {
    set({ loading: true, error: null });
    try {
      const products = await productsApi.list(toApiParams(get().filters));
      set({ products, loading: false });
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
    }
  },

  setFilters: (filters) => {
    set({ filters });
    void get().fetchProducts();
  },

  createProduct: async (input) => {
    set({ loading: true, error: null });
    try {
      const created = await productsApi.create(input);
      set((state) => ({
        products: [...state.products, created],
        loading: false,
      }));
      return created;
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
      throw err;
    }
  },

  updateProduct: async (id, input) => {
    set({ loading: true, error: null });
    try {
      const updated = await productsApi.update(id, input);
      set((state) => ({
        products: state.products.map((p) => (p.id === id ? updated : p)),
        loading: false,
      }));
      return updated;
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
      throw err;
    }
  },

  deleteProduct: async (id) => {
    set({ loading: true, error: null });
    try {
      await productsApi.delete(id);
      set((state) => ({
        products: state.products.filter((p) => p.id !== id),
        loading: false,
      }));
    } catch (err) {
      set({ loading: false, error: toErrorMessage(err) });
      throw err;
    }
  },
}));
