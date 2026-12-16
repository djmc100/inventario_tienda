# Verificación 001 — Inventario de tienda pequeña

Fecha: 2026-12-16
Método: skill `verify-ac`. Solo auditoría: no se modificó código.
Comandos de la tarea T10 (todos en verde):

- Backend: `/home/djmc100/Escritorio/inventario_tienda/.venv/bin/python manage.py test` desde `backend/` → **21 tests OK**, 0 fallos, 0 errores.
- Frontend: `npx tsc --noEmit` desde `frontend/` → sin errores.
- Frontend: `npm run lint` desde `frontend/` → `✔ No ESLint warnings or errors`.

Nota de entorno: el entorno virtual está en la raíz del repositorio (`.venv/`), no dentro de `backend/`. Los comandos `python` y `python3` del sistema no tienen Django instalado.

## Evidencia por criterio de aceptación

| AC | Estado | Evidencia |
|----|--------|-----------|
| AC1 | ✅ Cubierto (backend) / verificación manual pendiente (UI) | `ProductAPITest.test_listar_productos` (`backend/inventory/tests.py:167-177`) verifica el listado. La UI lo muestra en `frontend/src/components/ProductTable.tsx:78-95` (nombre, SKU, precio, stock, `categoria_nombre`). |
| AC2 | ⚠ Verificación manual pendiente | Sin prueba automática de frontend. La UI muestra lista vacía + botón «Crear producto» en `frontend/src/app/page.tsx:183-193`. Pasos: abrir la app sin productos y confirmar el mensaje y que el botón abre el formulario. |
| AC3 | ✅ Cubierto (backend) / verificación manual pendiente (UI) | `ProductAPITest.test_crear_producto` (`tests.py:179-189`) verifica el 201. Sin recargar: `useProductStore.ts:60-73` agrega el producto creado al estado. Falta confirmar manualmente que en la UI aparece en la lista sin recargar. |
| AC4 | ✅ Cubierto | `ProductSerializerTest.test_validar_precio_negativo` (`tests.py:75-86`); validación en `serializers.py:35-39` («El precio no puede ser negativo.»). Mensaje frontend en `ProductForm.tsx:52-53` y mapeo de errores del backend en `ProductForm.tsx:86-109`. |
| AC5 | ✅ Cubierto | `ProductSerializerTest.test_validar_stock_negativo` (`tests.py:88-99`); validación en `serializers.py:41-46`. Mensaje frontend en `ProductForm.tsx:55-58`. |
| AC6 | ✅ Cubierto | `ProductSerializerTest.test_validar_sku_repetido` (`tests.py:101-119`); validación en `serializers.py:49-57`. Mapeo de errores del backend en `ProductForm.tsx:86-109`. |
| AC7 | ✅ Cubierto (backend) / verificación manual pendiente (UI) | `ProductAPITest.test_editar_producto` (`tests.py:267-285`) verifica el PUT 200 y que el nombre queda actualizado. Sin recargar: `useProductStore.ts:75-88` reemplaza el producto en el estado. La precarga de categoría ya funciona tras la corrección T11 (ver «Diferencias de contrato»). |
| AC8 | ✅ Cubierto (backend) / verificación manual pendiente (UI) | `ProductAPITest.test_eliminar_producto` (`tests.py:287-297`) verifica el DELETE 204. Confirmación previa en `ProductTable.tsx:97-116`; el store quita el producto de la lista en `useProductStore.ts:90-102`. |
| AC9 | ⚠ Verificación manual pendiente | Sin prueba automática. La cancelación está implementada en `ProductTable.tsx:109-115` (`setPendingDeleteId(null)` sin llamar al store). Pasos: pulsar Eliminar y luego Cancelar; el producto debe seguir en la lista. |
| AC10 | ✅ Cubierto | `ProductAPITest.test_filtro_busqueda_por_nombre` (`tests.py:191-208`) y `test_filtro_busqueda_por_sku` (`tests.py:210-227`); filtro en `views.py:36-39` (`icontains` sobre nombre o SKU). UI: buscador en `page.tsx:103-109` y `50-57`. |
| AC11 | ✅ Cubierto | `ProductAPITest.test_filtro_por_categoria` (`tests.py:229-246`); filtro en `views.py:40-41`. UI: selector en `page.tsx:118-131` y `59-66`. |
| AC12 | ✅ Cubierto | `ProductAPITest.test_filtro_stock_bajo` (`tests.py:248-265`); filtro `stock__lte=5` en `views.py:42-43`; además, la tabla marca el stock bajo en `ProductTable.tsx:74, 88-91`. UI: casilla en `page.tsx:133-141` y `68-75`. |
| AC13 | ⚠ Verificación manual pendiente | Sin prueba automática de frontend. Indicador «Cargando productos…» en `page.tsx:179-182` mientras `loading` es verdadero (`useProductStore.ts:45-53`). Pasos: con la API lenta o detenida, abrir la página y confirmar el indicador. |
| AC14 | ⚠ Verificación manual pendiente | Sin prueba automática de frontend. Mensaje de error + botón «Reintentar» en `page.tsx:163-177` (productos) y `page.tsx:239-253` (categorías); el store guarda el error en `useProductStore.ts:50-52`. Pasos: detener el backend, abrir la página, confirmar el error y pulsar Reintentar. |
| AC15 | ✅ Cubierto | `CategoryAPITest.test_eliminar_categoria_con_productos_bloqueada` (`tests.py:149-160`) verifica el 400 con el mensaje «productos asociados»; bloqueo en `views.py:15-22`. Mensaje en UI: `CategoryList.tsx:31-35` con confirmación previa en `CategoryList.tsx:53-72`. |

## Contrato backend ↔ frontend

Comparación entre los serializers (`backend/inventory/serializers.py`) y los tipos TS (`frontend/src/types/index.ts`), contrastada con el JSON real devuelto por la API.

| Campo | Backend | Frontend | ¿Coincide? |
|-------|---------|----------|------------|
| `Category.id` | `int` | `number` | Sí |
| `Category.nombre` | `str` | `string` | Sí |
| `Category.fecha_creacion` / `fecha_actualizacion` | ISO 8601 UTC | `string` | Sí |
| `Product.id` | `int` | `number` | Sí |
| `Product.nombre` | `str` | `string` | Sí |
| `Product.sku` | `str` | `string` | Sí |
| `Product.precio` | decimal serializado como string (`serializers.py:39`) | `string` | Sí |
| `Product.stock` | `int` | `number` | Sí |
| `Product.categoria` | entero (id), por `PrimaryKeyRelatedField` (`serializers.py:24`) | `number` (`types/index.ts:15`, corregido en T11) | Sí |
| `Product.categoria_nombre` | `str` de solo lectura (`serializers.py:25`) | `string` | Sí |
| `Product.fecha_creacion` / `fecha_actualizacion` | ISO 8601 UTC | `string` | Sí |
| `ProductInput.categoria` (escritura) | entero (id) | `number` | Sí |

### Diferencia encontrada: `Product.categoria` (corregida en T11)

- La API devuelve `categoria` como entero (el id), confirmado con el JSON real de `GET /api/products/`: `"categoria": 1`.
- El tipo TS lo declaraba como objeto `Category` (`types/index.ts:15` antes de la corrección). TypeScript no lo detectaba porque el JSON se convierte sin validación en `src/lib/api/` (el `fetch` se castea al tipo declarado).
- Consecuencia en runtime: `ProductForm.tsx:35` usaba `product.categoria.id`; sobre un número eso es `undefined`. Al editar un producto existente, el selector de categoría aparecía sin opción seleccionada y el formulario exigía elegir una de nuevo (validación en `ProductForm.tsx:62-64`), aunque el resto de campos sí se precarga.
- Corrección aplicada en T11: `categoria: number` en `Product` (`types/index.ts:15`) y `String(product.categoria)` en `ProductForm.tsx:35`. Tras la corrección, `tsc --noEmit`, `lint` y los 21 tests del backend siguen en verde.

## Resultado: AC no cubiertos automáticamente

- AC2 — lista vacía con opción de crear: implementación presente, verificación manual pendiente.
- AC9 — cancelar la eliminación: implementación presente, verificación manual pendiente.
- AC13 — indicador de carga: implementación presente, verificación manual pendiente.
- AC14 — error con reintento: implementación presente, verificación manual pendiente.
- AC1, AC3, AC7, AC8 — backend probado; falta confirmación manual de la UI. (La diferencia de contrato de `categoria` que bloqueaba parcialmente AC7 se corrigió en T11; queda pendiente su confirmación manual con la UI en marcha.)

No se declara éxito total de la spec hasta completar esas verificaciones manuales.
