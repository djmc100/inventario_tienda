"use client";

import { useEffect, useState } from "react";
import { useProductStore } from "@/store/useProductStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import type { Product, Category } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ProductTable } from "@/components/ProductTable";
import { ProductForm } from "@/components/ProductForm";
import { CategoryList } from "@/components/CategoryList";
import { CategoryForm } from "@/components/CategoryForm";

type ProductFormMode =
  | { kind: "create" }
  | { kind: "edit"; product: Product }
  | null;

type CategoryFormMode =
  | { kind: "create" }
  | { kind: "edit"; category: Category }
  | null;

export default function HomePage() {
  const products = useProductStore((state) => state.products);
  const productLoading = useProductStore((state) => state.loading);
  const productError = useProductStore((state) => state.error);
  const fetchProducts = useProductStore((state) => state.fetchProducts);
  const setFilters = useProductStore((state) => state.setFilters);

  const categories = useCategoryStore((state) => state.categories);
  const categoryLoading = useCategoryStore((state) => state.loading);
  const categoryError = useCategoryStore((state) => state.error);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [stockLow, setStockLow] = useState(false);

  const [productFormMode, setProductFormMode] = useState<ProductFormMode>(null);
  const [categoryFormMode, setCategoryFormMode] =
    useState<CategoryFormMode>(null);

  useEffect(() => {
    void fetchProducts();
    void fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearchChange(value: string): void {
    setSearch(value);
    setFilters({
      search: value.trim() || undefined,
      category: categoryFilter || undefined,
      stock_low: stockLow || undefined,
    });
  }

  function handleCategoryChange(value: string): void {
    setCategoryFilter(value);
    setFilters({
      search: search.trim() || undefined,
      category: value || undefined,
      stock_low: stockLow || undefined,
    });
  }

  function handleStockLowChange(checked: boolean): void {
    setStockLow(checked);
    setFilters({
      search: search.trim() || undefined,
      category: categoryFilter || undefined,
      stock_low: checked || undefined,
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Inventario de la tienda
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Productos y categorías para el control diario del inventario.
        </p>
      </header>

      <section aria-labelledby="productos-title" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="productos-title"
            className="text-xl font-semibold text-gray-900"
          >
            Productos
          </h2>
          <Button onClick={() => setProductFormMode({ kind: "create" })}>
            Nuevo producto
          </Button>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-48 flex-1">
            <Input
              id="filtro-busqueda"
              label="Buscar por nombre o SKU"
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="filtro-categoria"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Filtrar por categoría
            </label>
            <select
              id="filtro-categoria"
              value={categoryFilter}
              onChange={(event) => handleCategoryChange(event.target.value)}
              className="block rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
            >
              <option value="">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.nombre}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 pb-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={stockLow}
              onChange={(event) => handleStockLowChange(event.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
            />
            Stock bajo
          </label>
        </div>

        {productFormMode ? (
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="mb-4 text-base font-semibold text-gray-900">
              {productFormMode.kind === "edit"
                ? "Editar producto"
                : "Nuevo producto"}
            </h3>
            <ProductForm
              product={
                productFormMode.kind === "edit"
                  ? productFormMode.product
                  : null
              }
              onSuccess={() => setProductFormMode(null)}
              onCancel={() => setProductFormMode(null)}
            />
          </div>
        ) : null}

        {productError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm text-red-700">{productError}</p>
            <Button
              variant="secondary"
              disabled={productLoading}
              onClick={() => void fetchProducts()}
            >
              Reintentar
            </Button>
          </div>
        ) : null}

        {productLoading ? (
          <p role="status" className="text-sm text-gray-600">
            Cargando productos…
          </p>
        ) : products.length === 0 ? (
          <div className="rounded-md border border-gray-200 bg-gray-50 px-4 py-6 text-center">
            <p className="text-sm text-gray-700">
              No hay productos para mostrar.
            </p>
            <div className="mt-3">
              <Button onClick={() => setProductFormMode({ kind: "create" })}>
                Crear producto
              </Button>
            </div>
          </div>
        ) : (
          <ProductTable
            products={products}
            onEdit={(product) =>
              setProductFormMode({ kind: "edit", product })
            }
          />
        )}
      </section>

      <section
        aria-labelledby="categorias-title"
        className="mt-12 space-y-4 border-t border-gray-200 pt-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="categorias-title"
            className="text-xl font-semibold text-gray-900"
          >
            Categorías
          </h2>
          <Button onClick={() => setCategoryFormMode({ kind: "create" })}>
            Nueva categoría
          </Button>
        </div>

        {categoryFormMode ? (
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="mb-4 text-base font-semibold text-gray-900">
              {categoryFormMode.kind === "edit"
                ? "Renombrar categoría"
                : "Nueva categoría"}
            </h3>
            <CategoryForm
              category={
                categoryFormMode.kind === "edit"
                  ? categoryFormMode.category
                  : null
              }
              onSuccess={() => setCategoryFormMode(null)}
              onCancel={() => setCategoryFormMode(null)}
            />
          </div>
        ) : null}

        {categoryError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm text-red-700">{categoryError}</p>
            <Button
              variant="secondary"
              disabled={categoryLoading}
              onClick={() => void fetchCategories()}
            >
              Reintentar
            </Button>
          </div>
        ) : null}

        {categoryLoading ? (
          <p role="status" className="text-sm text-gray-600">
            Cargando categorías…
          </p>
        ) : (
          <CategoryList
            onEdit={(category) =>
              setCategoryFormMode({ kind: "edit", category })
            }
          />
        )}
      </section>
    </main>
  );
}
