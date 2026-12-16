"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useCategoryStore } from "@/store/useCategoryStore";
import type { Category } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ApiError } from "@/lib/api/client";

interface CategoryFormProps {
  category?: Category | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CategoryForm({
  category = null,
  onSuccess,
  onCancel,
}: CategoryFormProps) {
  const createCategory = useCategoryStore((state) => state.createCategory);
  const updateCategory = useCategoryStore((state) => state.updateCategory);
  const loading = useCategoryStore((state) => state.loading);

  const [nombre, setNombre] = useState<string>(category?.nombre ?? "");
  const [error, setError] = useState<string | null>(null);

  const isEditing = category !== null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    if (!nombre.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    try {
      if (isEditing) {
        await updateCategory(category.id, nombre.trim());
      } else {
        await createCategory(nombre.trim());
      }
      onSuccess?.();
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldMessages = err.fieldErrors?.nombre;
        setError(fieldMessages ? fieldMessages.join(", ") : err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("No se pudo guardar la categoría.");
      }
    }
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="space-y-4"
      noValidate
    >
      <Input
        id="categoria-nombre"
        label="Nombre de la categoría"
        value={nombre}
        onChange={(event) => setNombre(event.target.value)}
        error={error ?? undefined}
        disabled={loading}
      />

      {error ? (
        <p role="alert" className="text-xs text-red-600 font-medium">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 justify-end pt-2 border-t border-slate-100">
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading
            ? "Guardando…"
            : isEditing
              ? "Guardar cambios"
              : "Crear categoría"}
        </Button>
      </div>
    </form>
  );
}
