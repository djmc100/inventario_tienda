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

  return (
    <div className="space-y-3">
      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}

      {categories.length === 0 ? (
        <p className="text-sm text-gray-600">No hay categorías registradas.</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {categories.map((category) => {
            const isPendingDelete = pendingDeleteId === category.id;

            return (
              <li
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <span className="text-sm font-medium text-gray-900">
                  {category.nombre}
                </span>

                {isPendingDelete ? (
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-gray-700">
                      ¿Eliminar {category.nombre}?
                    </span>
                    <Button
                      variant="danger"
                      disabled={loading}
                      onClick={() => void handleConfirmDelete(category.id)}
                    >
                      Sí, eliminar
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={loading}
                      onClick={() => setPendingDeleteId(null)}
                    >
                      Cancelar
                    </Button>
                  </span>
                ) : (
                  <span className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      aria-label={`Renombrar ${category.nombre}`}
                      onClick={() => onEdit(category)}
                    >
                      Renombrar
                    </Button>
                    <Button
                      variant="danger"
                      aria-label={`Eliminar ${category.nombre}`}
                      onClick={() => setPendingDeleteId(category.id)}
                    >
                      Eliminar
                    </Button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
