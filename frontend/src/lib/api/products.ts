import { api } from './client';
import type { Product, ProductInput } from '@/types';

export const productsApi = {
  list: (params?: {
    search?: string;
    category?: string;
    stock_low?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set('search', params.search);
    if (params?.category) searchParams.set('category', params.category);
    if (params?.stock_low) searchParams.set('stock_low', params.stock_low);
    const query = searchParams.toString();
    return api.get<Product[]>(`/products/${query ? `?${query}` : ''}`);
  },

  get: (id: number) => api.get<Product>(`/products/${id}/`),

  create: (body: ProductInput) => api.post<Product>(`/products/`, body),

  update: (id: number, body: ProductInput) =>
    api.put<Product>(`/products/${id}/`, body),

  delete: (id: number) => api.delete(`/products/${id}/`),
};
