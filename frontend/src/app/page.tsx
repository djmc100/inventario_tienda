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
import { EmptyState } from "@/components/EmptyState";
import { ProductTableSkeleton } from "@/components/ProductTableSkeleton";
import { CategoryListSkeleton } from "@/components/CategoryListSkeleton";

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

  const hayFiltros = Boolean(search.trim() || categoryFilter || stockLow);

  useEffect(() => {
    void fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Una sola vía para filtrar: cualquier cambio de filtros se envía al backend.
  // El texto de búsqueda espera 300 ms tras la última pulsación para no lanzar una petición
  // por cada tecla; también hace la primera carga de la lista al montar la página.
  useEffect(() => {
    const delay = search ? 300 : 0;
    const timer = setTimeout(() => {
      setFilters({
        search: search.trim() || undefined,
        category: categoryFilter || undefined,
        stock_low: stockLow || undefined,
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [search, categoryFilter, stockLow, setFilters]);

  // Si se elimina la categoría que estaba filtrando la lista, se vuelve a "Todas las categorías".
  useEffect(() => {
    if (
      categoryFilter &&
      !categories.some((category) => String(category.id) === categoryFilter)
    ) {
      setCategoryFilter("");
    }
  }, [categories, categoryFilter]);

  return (
    <main className="min-h-screen bg-slate-100 py-8">
      <div className="mx-auto w-full max-w-6xl px-4">
        {/* Header de página */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Inventario de la tienda
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Productos y categorías para el control diario del inventario.
          </p>
        </header>

        {/* Sección Productos */}
        <section aria-labelledby="productos-title" className="mb-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {/* Cabecera con título y acciones */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 px-6 py-4">
              <div>
                <h2
                  id="productos-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Productos
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {hayFiltros ? "Mostrando" : "Hay"} {products.length} producto{products.length !== 1 ? "s" : ""}
                  {hayFiltros ? " con los filtros aplicados" : ""}
                </p>
              </div>
              <Button onClick={() => setProductFormMode({ kind: "create" })}>
                + Nuevo producto
              </Button>
            </div>

            {/* Barra de filtros */}
            <div className="flex flex-wrap items-end gap-4 border-b border-slate-100 bg-white px-6 py-4">
              <div className="min-w-48 flex-1 max-w-xs">
                <Input
                  id="filtro-busqueda"
                  placeholder="Buscar por nombre o SKU..."
                  aria-label="Buscar por nombre o SKU"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="min-w-40">
                <select
                  id="filtro-categoria"
                  aria-label="Filtrar por categoría"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="">Todas las categorías</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 pb-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={stockLow}
                  onChange={(event) => setStockLow(event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Solo stock bajo
              </label>
            </div>

            {/* Formulario (si está activo) */}
            {productFormMode ? (
              <div className="border-b border-slate-100 bg-slate-50/30 px-6 py-4">
                <h3 className="mb-4 text-sm font-semibold text-slate-900">
                  {productFormMode.kind === "edit"
                    ? "Editar producto"
                    : "Nuevo producto"}
                </h3>
                <ProductForm
                  key={
                    productFormMode.kind === "edit"
                      ? `producto-${productFormMode.product.id}`
                      : "producto-nuevo"
                  }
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

            {/* Error de productos */}
            {productError ? (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 bg-red-50 px-6 py-4 text-red-800"
              >
                <p className="text-sm">{productError}</p>
                <Button
                  variant="secondary"
                  disabled={productLoading}
                  onClick={() => void fetchProducts()}
                >
                  Reintentar
                </Button>
              </div>
            ) : null}

            {/* Contenido de productos */}
            <div className="px-6 py-4">
              {productLoading ? (
                <ProductTableSkeleton />
              ) : products.length === 0 ? (
                <EmptyState
                  icon={
                    <svg className="h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  }
                  title={
                    hayFiltros
                      ? "Ningún producto coincide con los filtros"
                      : "No hay productos para mostrar"
                  }
                  description={
                    hayFiltros
                      ? "Prueba con otra búsqueda o quita algún filtro."
                      : "Comienza agregando tu primer producto al inventario."
                  }
                  action={
                    hayFiltros ? undefined : (
                      <Button onClick={() => setProductFormMode({ kind: "create" })}>
                        + Crear producto
                      </Button>
                    )
                  }
                />
              ) : (
                <ProductTable
                  products={products}
                  onEdit={(product) =>
                    setProductFormMode({ kind: "edit", product })
                  }
                />
              )}
            </div>
          </div>
        </section>

        {/* Sección Categorías */}
        <section
          aria-labelledby="categorias-title"
          className="mb-8 border-t border-slate-200 pt-8"
        >
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            {/* Cabecera con título y acciones */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 px-6 py-4">
              <div>
                <h2
                  id="categorias-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Categorías
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {categories.length} categor{categories.length !== 1 ? "ías" : "ía"} registr{categories.length !== 1 ? "adas" : "ada"}
                </p>
              </div>
              <Button onClick={() => setCategoryFormMode({ kind: "create" })}>
                + Nueva categoría
              </Button>
            </div>

            {/* Formulario de categoría (si está activo) */}
            {categoryFormMode ? (
              <div className="border-b border-slate-100 bg-slate-50/30 px-6 py-4">
                <h3 className="mb-4 text-sm font-semibold text-slate-900">
                  {categoryFormMode.kind === "edit"
                    ? "Renombrar categoría"
                    : "Nueva categoría"}
                </h3>
                <CategoryForm
                  key={
                    categoryFormMode.kind === "edit"
                      ? `categoria-${categoryFormMode.category.id}`
                      : "categoria-nueva"
                  }
                  category={
                    categoryFormMode.kind === "edit"
                      ? categoryFormMode.category
                      : null
                  }
                  onSuccess={() => {
                    setCategoryFormMode(null);
                    // El nombre de la categoría viaja dentro de cada producto: se vuelve a pedir la lista.
                    void fetchProducts({ silent: true });
                  }}
                  onCancel={() => setCategoryFormMode(null)}
                />
              </div>
            ) : null}

            {/* Error de categorías */}
            {categoryError ? (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 bg-red-50 px-6 py-4 text-red-800"
              >
                <p className="text-sm">{categoryError}</p>
                <Button
                  variant="secondary"
                  disabled={categoryLoading}
                  onClick={() => void fetchCategories()}
                >
                  Reintentar
                </Button>
              </div>
            ) : null}

            {/* Contenido de categorías */}
            <div className="px-6 py-4">
              {categoryLoading ? (
                <CategoryListSkeleton />
              ) : (
                <CategoryList
                  onEdit={(category) =>
                    setCategoryFormMode({ kind: "edit", category })
                  }
                />
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
