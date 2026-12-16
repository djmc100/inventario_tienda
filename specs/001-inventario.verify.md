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
| AC1 | ✅ Cubierto | `ProductAPITest.test_listar_productos` (`backend/inventory/tests.py:167-177`). UI confirmada con navegador real (CDP + DOM): la tabla muestra nombre, SKU, precio, stock y `categoria_nombre` (`ProductTable.tsx:78-95`); evidencia en `/tmp/inv-verify/evidencia.json`. |
| AC2 | ✅ Cubierto | Verificación manual con navegador real: sin productos se lee «No hay productos para mostrar.» con botón «Crear producto» (`page.tsx:183-193`); captura `/tmp/inv-verify/shot2-lista-vacia.png`. |
| AC3 | ✅ Cubierto | `ProductAPITest.test_crear_producto` (`tests.py:179-189`) verifica el 201. UI: el producto creado aparece en la lista sin recargar (`useProductStore.ts:60-73`; evidencia CDP `ac3_aparece_sin_recargar = true`). |
| AC4 | ✅ Cubierto | `ProductSerializerTest.test_validar_precio_negativo` (`tests.py:75-86`); validación en `serializers.py:35-39` («El precio no puede ser negativo.»). Mensaje frontend en `ProductForm.tsx:52-53` y mapeo de errores del backend en `ProductForm.tsx:86-109`. |
| AC5 | ✅ Cubierto | `ProductSerializerTest.test_validar_stock_negativo` (`tests.py:88-99`); validación en `serializers.py:41-46`. Mensaje frontend en `ProductForm.tsx:55-58`. |
| AC6 | ✅ Cubierto | `ProductSerializerTest.test_validar_sku_repetido` (`tests.py:101-119`); validación en `serializers.py:49-57`. Mapeo de errores del backend en `ProductForm.tsx:86-109`. |
| AC7 | ✅ Cubierto | `ProductAPITest.test_editar_producto` (`tests.py:267-285`) verifica el PUT 200. UI: al editar, la lista muestra el nombre nuevo sin recargar (`useProductStore.ts:75-88`) y el selector precarga la categoría («Ropa») tras la corrección T11 (evidencia CDP `ac7_categoria_precargada = "Ropa"`, `ac7_lista_actualizada = true`). |
| AC8 | ✅ Cubierto | `ProductAPITest.test_eliminar_producto` (`tests.py:287-297`) verifica el DELETE 204. UI: confirmación previa (`ProductTable.tsx:97-116`) y el producto desaparece de la lista tras confirmar (`useProductStore.ts:90-102`; evidencia CDP `ac8_desaparece = true`). |
| AC9 | ✅ Cubierto | Verificación manual con navegador real: pulsar Eliminar muestra la confirmación y Cancelar deja el producto en la lista (`ProductTable.tsx:109-115`; evidencia CDP `ac9_confirmacion_visible = true`, `ac9_sigue_en_lista = true`). |
| AC10 | ✅ Cubierto | `ProductAPITest.test_filtro_busqueda_por_nombre` (`tests.py:191-208`) y `test_filtro_busqueda_por_sku` (`tests.py:210-227`); filtro en `views.py:36-39` (`icontains` sobre nombre o SKU). UI: buscador en `page.tsx:103-109` y `50-57`; evidencia CDP `ac10_solo_coinciden = true`, `ac10_lista_restaurada = true`. |
| AC11 | ✅ Cubierto | `ProductAPITest.test_filtro_por_categoria` (`tests.py:229-246`); filtro en `views.py:40-41`. UI: selector en `page.tsx:118-131` y `59-66`; evidencia CDP `ac11_solo_ropa = true`. |
| AC12 | ✅ Cubierto | `ProductAPITest.test_filtro_stock_bajo` (`tests.py:248-265`); filtro `stock__lte=5` en `views.py:42-43`; la tabla marca el stock bajo en `ProductTable.tsx:74, 88-91`. UI: casilla en `page.tsx:133-141` y `68-75`; evidencia CDP `ac12_solo_stock_bajo = true`. |
| AC13 | ✅ Cubierto | Verificación manual con navegador real: con la API retardada 2,5 s (proxy local en `:8001`), el DOM muestra «Cargando productos…» con `role="status"` (`page.tsx:179-182`); captura `/tmp/inv-verify/cdp-ac13-cargando.png`. |
| AC14 | ✅ Cubierto | Verificación manual con navegador real: con el backend detenido, el DOM muestra el error («Failed to fetch») y dos botones «Reintentar» (`page.tsx:163-177` y `239-253`); captura `/tmp/inv-verify/shot-ac14-error.png`. |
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

## Resultado: todos los AC cubiertos

- AC1–AC15 cuentan con evidencia automática (backend) y/o verificación manual con navegador real sobre una copia temporal de la BD en `/tmp/inv-verify/` (la BD real `backend/db.sqlite3` no se tocó). La diferencia de contrato de `categoria` que bloqueaba parcialmente AC7 se corrigió en T11 y se confirmó con la precarga de categoría al editar (`ac7_categoria_precargada = "Ropa"`).

Se declara la spec 001 verificada.
