// Tipos que reflejan el JSON de la API (campos snake_case, decimales como string)
export interface Category {
  id: number;
  nombre: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

/** Datos de escritura de una categoría. */
export interface CategoryInput {
  nombre: string;
}

export interface Product {
  id: number;
  nombre: string;
  sku: string;
  precio: string; // Decimal como string
  stock: number;
  stock_bajo: boolean; // Calculado por el backend (umbral único)
  categoria: number; // La API devuelve el id (PrimaryKeyRelatedField), no el objeto
  categoria_nombre: string;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

/** Datos de escritura de un producto: la API espera `categoria` como id, no como objeto. */
export interface ProductInput {
  nombre: string;
  sku: string;
  precio: string; // Decimal como string
  stock: number;
  categoria: number;
}