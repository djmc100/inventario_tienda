import { api } from './client';
import type { Category } from '@/types';

export const categoriesApi = {
  list: () => api.get<Category[]>(`/categories/`),

  get: (id: number) => api.get<Category>(`/categories/${id}/`),

  create: (body: Partial<Category>) =>
    api.post<Category>(`/categories/`, body),

  update: (id: number, body: Partial<Category>) =>
    api.put<Category>(`/categories/${id}/`, body),

  delete: (id: number) => api.delete(`/categories/${id}/`),
};
