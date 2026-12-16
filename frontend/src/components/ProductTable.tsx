"use client";

import { useState } from "react";
import { useProductStore } from "@/store/useProductStore";
import type { Product } from "@/types";
import { Button } from "@/components/ui/Button";

// Formato de moneda para presentar precios
function formatCurrency(value: string): string {
  const num = parseFloat(value);
  if (isNaN(num)) return value;
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
  }).format(num);
}

// Badge de stock según nivel
function StockBadge({ stock }: { stock: number }) {
  if (stock <= 5) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 border border-red-100">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        {stock}
      </span>
    );
  }
  if (stock <= 10) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-100">
        {stock}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-100">
      {stock}
    </span>
  );
}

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
      <table className="min-w-full divide-y divide-slate-200">
        <thead>
          <tr className="bg-slate-50">
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Nombre
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              SKU
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Precio
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Stock
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Categoría
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {products.map((product) => {
            const isPendingDelete = pendingDeleteId === product.id;

            return (
              <tr key={product.id} className="transition-colors hover:bg-slate-50">
                <td className="px-4 py-3 text-sm font-medium text-slate-900">
                  {product.nombre}
                </td>
                <td className="px-4 py-3 text-sm font-mono text-slate-500">
                  {product.sku}
                </td>
                <td className="px-4 py-3 text-sm text-slate-700 tabular-nums">
                  {formatCurrency(product.precio)}
                </td>
                <td className="px-4 py-3">
                  <StockBadge stock={product.stock} />
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {product.categoria_nombre}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {isPendingDelete ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm text-slate-600">¿Eliminar?</span>
                      <Button
                        variant="danger"
                        disabled={loading}
                        onClick={() => void handleConfirmDelete(product.id)}
                      >
                        Sí
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={loading}
                        onClick={() => setPendingDeleteId(null)}
                      >
                        No
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        variant="secondary"
                        className="h-7 px-2.5 text-xs"
                        aria-label={`Editar ${product.nombre}`}
                        onClick={() => onEdit(product)}
                      >
                        Editar
                      </Button>
                      <button
                        type="button"
                        className="h-7 rounded-md px-2.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                        aria-label={`Eliminar ${product.nombre}`}
                        onClick={() => setPendingDeleteId(product.id)}
                      >
                        Eliminar
                      </button>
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
