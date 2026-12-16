"use client";

import { useState } from "react";
import { useProductStore } from "@/store/useProductStore";
import type { Product } from "@/types";
import { Button } from "@/components/ui/Button";

interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
}

export function ProductTable({ products, onEdit }: ProductTableProps) {
  const deleteProduct = useProductStore((state) => state.deleteProduct);
  const loading = useProductStore((state) => state.loading);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  async function handleConfirmDelete(id: number): Promise<void> {
    try {
      await deleteProduct(id);
    } catch {
      // El store ya guardó el mensaje en `error`; la página lo muestra con reintento (AC14).
    } finally {
      setPendingDeleteId(null);
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead>
          <tr>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Nombre
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              SKU
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Precio
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Stock
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Categoría
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
            >
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {products.map((product) => {
            const isPendingDelete = pendingDeleteId === product.id;
            const isLowStock = product.stock <= 5;

            return (
              <tr key={product.id}>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {product.nombre}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {product.sku}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {product.precio}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  <span className={isLowStock ? "font-semibold text-red-600" : undefined}>
                    {product.stock}
                    {isLowStock ? " (bajo)" : ""}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {product.categoria_nombre}
                </td>
                <td className="px-4 py-3">
                  {isPendingDelete ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm text-gray-700">
                        ¿Eliminar {product.nombre}?
                      </span>
                      <Button
                        variant="danger"
                        disabled={loading}
                        onClick={() => void handleConfirmDelete(product.id)}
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
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        aria-label={`Editar ${product.nombre}`}
                        onClick={() => onEdit(product)}
                      >
                        Editar
                      </Button>
                      <Button
                        variant="danger"
                        aria-label={`Eliminar ${product.nombre}`}
                        onClick={() => setPendingDeleteId(product.id)}
                      >
                        Eliminar
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
