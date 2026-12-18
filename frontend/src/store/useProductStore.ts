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
  /** Carga de la lista (muestra el esqueleto). */
  loading: boolean;
  /** Crear, editar o eliminar en curso (deshabilita botones, no oculta la lista). */
  saving: boolean;
  /** Solo errores al cargar la lista. Los errores de crear/editar/eliminar los gestiona quien llama. */
  error: string | null;
  filters: ProductFilters;
  fetchProducts: (options?: { silent?: boolean }) => Promise<void>;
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
  return err instanceof Error ? err.message : 'No se pudieron cargar los productos.';
}

// Identifica la última petición de lista: si el usuario cambia los filtros mientras hay una
// petición en curso, la respuesta antigua se descarta y no pisa a la nueva.
let latestRequestId = 0;

export const useProductStore = create<ProductState>()((set, get) => ({
  products: [],
  loading: false,
  saving: false,
  error: null,
  filters: {},

  fetchProducts: async (options) => {
    const requestId = ++latestRequestId;
    // `silent` vuelve a pedir la lista sin mostrar el esqueleto (tras crear/editar/eliminar).
    if (!options?.silent) {
      set({ loading: true, error: null });
    }
    try {
      const products = await productsApi.list(toApiParams(get().filters));
      if (requestId !== latestRequestId) return;
      set({ products, loading: false, error: null });
    } catch (err) {
      if (requestId !== latestRequestId) return;
      set({ loading: false, error: toErrorMessage(err) });
    }
  },

  setFilters: (filters) => {
    set({ filters });
    void get().fetchProducts();
  },

  // Tras cada cambio se vuelve a pedir la lista al backend: así el orden y los filtros activos
  // siempre coinciden con lo que devuelve el servidor (ver ADR-009).
  createProduct: async (input) => {
    set({ saving: true });
    try {
      const created = await productsApi.create(input);
      await get().fetchProducts({ silent: true });
      return created;
    } finally {
      set({ saving: false });
    }
  },

  updateProduct: async (id, input) => {
    set({ saving: true });
    try {
      const updated = await productsApi.update(id, input);
      await get().fetchProducts({ silent: true });
      return updated;
    } finally {
      set({ saving: false });
    }
  },

  deleteProduct: async (id) => {
    set({ saving: true });
    try {
      await productsApi.delete(id);
      await get().fetchProducts({ silent: true });
    } finally {
      set({ saving: false });
    }
  },
}));
