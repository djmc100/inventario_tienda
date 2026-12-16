"use client";

import { useState } from "react";
import { useCategoryStore } from "@/store/useCategoryStore";
import type { Category } from "@/types";
import { Button } from "@/components/ui/Button";

interface CategoryListProps {
  onEdit: (category: Category) => void;
}

export function CategoryList({ onEdit }: CategoryListProps) {
  const categories = useCategoryStore((state) => state.categories);
  const deleteCategory = useCategoryStore((state) => state.deleteCategory);
  const loading = useCategoryStore((state) => state.loading);
  const error = useCategoryStore((state) => state.error);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  async function handleConfirmDelete(id: number): Promise<void> {
    try {
      await deleteCategory(id);
    } catch {
      // El store ya guardó el mensaje (p. ej. AC15: categoría con productos).
    } finally {
      setPendingDeleteId(null);
    }
  }

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error}
      </p>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50/50 py-10 text-center">
        <svg
          className="mb-3 h-10 w-10 text-slate-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
          />
        </svg>
        <p className="text-sm text-slate-600">No hay categorías registradas.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => {
        const isPendingDelete = pendingDeleteId === category.id;

        return (
          <div
            key={category.id}
            className="group relative flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="text-sm font-medium text-slate-900">
              {category.nombre}
            </span>

            {isPendingDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">¿Eliminar?</span>
                <Button
                  variant="danger"
                  className="h-7 px-2 text-xs"
                  disabled={loading}
                  onClick={() => void handleConfirmDelete(category.id)}
                >
                  Sí
                </Button>
                <Button
                  variant="secondary"
                  className="h-7 px-2 text-xs"
                  disabled={loading}
                  onClick={() => setPendingDeleteId(null)}
                >
                  No
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  variant="secondary"
                  className="h-7 px-2.5 text-xs"
                  aria-label={`Renombrar ${category.nombre}`}
                  onClick={() => onEdit(category)}
                >
                  Editar
                </Button>
                <button
                  type="button"
                  className="h-7 rounded-md px-2.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                  aria-label={`Eliminar ${category.nombre}`}
                  onClick={() => setPendingDeleteId(category.id)}
                >
                  Eliminar
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
