"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useProductStore } from "@/store/useProductStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import type { Product, ProductInput } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ApiError } from "@/lib/api/client";

interface ProductFormProps {
  product?: Product | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ProductForm({
  product = null,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const createProduct = useProductStore((state) => state.createProduct);
  const updateProduct = useProductStore((state) => state.updateProduct);
  const saving = useProductStore((state) => state.saving);
  const categories = useCategoryStore((state) => state.categories);

  const [nombre, setNombre] = useState<string>(product?.nombre ?? "");
  const [sku, setSku] = useState<string>(product?.sku ?? "");
  const [precio, setPrecio] = useState<string>(product?.precio ?? "");
  const [stock, setStock] = useState<string>(
    product ? String(product.stock) : "",
  );
  const [categoria, setCategoria] = useState<string>(
    product ? String(product.categoria) : "",
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isEditing = product !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const localErrors: Record<string, string> = {};
    if (!nombre.trim()) {
      localErrors.nombre = "El nombre es obligatorio.";
    }
    if (precio.trim() === "" || Number.isNaN(Number(precio))) {
      localErrors.precio = "Indica un precio válido.";
    } else if (Number(precio) < 0) {
      localErrors.precio = "El precio no puede ser negativo.";
    }
    const stockNumber = Number(stock);
    if (stock.trim() === "" || !Number.isInteger(stockNumber) || stockNumber < 0) {
      localErrors.stock = "El stock debe ser un número entero mayor o igual a 0.";
    }
    if (!sku.trim()) {
      localErrors.sku = "El SKU es obligatorio.";
    }
    if (!categoria) {
      localErrors.categoria = "Debe elegir una categoría.";
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    const input: ProductInput = {
      nombre: nombre.trim(),
      sku: sku.trim(),
      precio: precio.trim(),
      stock: stockNumber,
      categoria: Number(categoria),
    };

    try {
      if (isEditing) {
        await updateProduct(product.id, input);
      } else {
        await createProduct(input);
      }
      onSuccess?.();
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        const mapped: Record<string, string> = {};
        for (const [field, messages] of Object.entries(err.fieldErrors)) {
          mapped[field] = messages.join(", ");
        }
        setFieldErrors(mapped);
        // Si el error no corresponde a un campo conocido, se muestra como general.
        const knownFields = new Set(Object.keys(mapped));
        const hasKnownField =
          knownFields.has("nombre") ||
          knownFields.has("sku") ||
          knownFields.has("precio") ||
          knownFields.has("stock") ||
          knownFields.has("categoria");
        if (!hasKnownField) {
          setFormError(err.message);
        }
      } else if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError("No se pudo guardar el producto.");
      }
    }
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="space-y-4"
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="producto-nombre"
          label="Nombre"
          value={nombre}
          onChange={(event) => setNombre(event.target.value)}
          error={fieldErrors.nombre}
          disabled={saving}
        />
        <Input
          id="producto-sku"
          label="SKU"
          value={sku}
          onChange={(event) => setSku(event.target.value)}
          error={fieldErrors.sku}
          disabled={saving}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="producto-precio"
          label="Precio"
          type="number"
          min="0"
          step="0.01"
          value={precio}
          onChange={(event) => setPrecio(event.target.value)}
          error={fieldErrors.precio}
          disabled={saving}
        />
        <Input
          id="producto-stock"
          label="Stock"
          type="number"
          min="0"
          step="1"
          value={stock}
          onChange={(event) => setStock(event.target.value)}
          error={fieldErrors.stock}
          disabled={saving}
        />
      </div>

      <div className="w-full">
        <label
          htmlFor="producto-categoria"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Categoría
        </label>
        <select
          id="producto-categoria"
          value={categoria}
          onChange={(event) => setCategoria(event.target.value)}
          disabled={saving}
          aria-invalid={fieldErrors.categoria ? true : undefined}
          aria-describedby={
            fieldErrors.categoria ? "producto-categoria-error" : undefined
          }
          className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="">Seleccione una categoría</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.nombre}
            </option>
          ))}
        </select>
        {fieldErrors.categoria ? (
          <p
            id="producto-categoria-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {fieldErrors.categoria}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p role="alert" className="text-xs text-red-600 font-medium">
          {formError}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 justify-end pt-2 border-t border-slate-100">
        <Button
          type="button"
          variant="secondary"
          disabled={saving}
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Guardando…" : isEditing ? "Guardar cambios" : "Crear producto"}
        </Button>
      </div>
    </form>
  );
}
