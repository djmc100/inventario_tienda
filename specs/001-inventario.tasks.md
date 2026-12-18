# Tareas 001 — Inventario de tienda pequeña

## T1 — Backend: proyecto Django, app inventory, modelos y settings
- Archivos: `backend/manage.py` (crear), `backend/config/settings.py` (crear), `backend/config/urls.py` (crear), `backend/config/wsgi.py` (crear), `backend/config/asgi.py` (crear), `backend/inventory/models.py` (crear), `backend/inventory/urls.py` (crear)
- Dependencias: Ninguna
- Verificación: `python manage.py makemigrations` y `python manage.py check` desde `backend/`
- Cubre: RF1, RF5 (modelos Category y Product); modelo de datos de la spec

## T2 — Backend: serializers, viewsets, validaciones y filtros
- Archivos: `backend/inventory/serializers.py` (crear), `backend/inventory/views.py` (crear)
- Dependencias: T1
- Verificación: `python manage.py check` desde `backend/`
- Cubre: RF2, RF3, RF4, RF5, RF6, RF7, RF8, RF9 (validaciones: precio ≥ 0, stock ≥ 0 entero, SKU único, nombre obligatorio); AC3–AC9, AC15

## T3 — Backend: pruebas de modelos, serializers y endpoints
- Archivos: `backend/inventory/tests.py` (crear)
- Dependencias: T1, T2
- Verificación: `python manage.py test` desde `backend/`
- Cubre: validaciones de serializers, filtros de productos, bloqueo de eliminación de categoría con productos (AC15)

## T4 — Frontend: tipos TypeScript del contrato de API
- Archivos: `frontend/src/types/index.ts` (crear)
- Dependencias: T2 (contrato de API definido)
- Verificación: `npx tsc --noEmit` desde `frontend/`
- Cubre: contrato API (campos snake_case, decimales como string)

## T5 — Frontend: cliente HTTP centralizado (fetch) y módulos API
- Archivos: `frontend/src/lib/api/client.ts` (crear), `frontend/src/lib/api/products.ts` (crear), `frontend/src/lib/api/categories.ts` (crear)
- Dependencias: T4
- Verificación: `npx tsc --noEmit` desde `frontend/`
- Cubre: comunicación REST + JSON; único lugar con fetch

## T6 — Frontend: stores Zustand (useProductStore, useCategoryStore)
- Archivos: `frontend/src/store/useProductStore.ts` (crear), `frontend/src/store/useCategoryStore.ts` (crear)
- Dependencias: T5
- Verificación: `npx tsc --noEmit` desde `frontend/`
- Cubre: AC13 (indicador de carga), AC14 (mensaje de error y reintento)

## T7 — Frontend: componentes base de UI (Button, Input)
- Archivos: `frontend/src/components/ui/Button.tsx` (crear), `frontend/src/components/ui/Input.tsx` (crear)
- Dependencias: T4
- Verificación: `npx tsc --noEmit` desde `frontend/`
- Cubre: RNF2 (formularios navegables por teclado)

## T8 — Frontend: componentes de dominio (ProductTable, ProductForm, CategoryList, CategoryForm)
- Archivos: `frontend/src/components/ProductTable.tsx` (crear), `frontend/src/components/ProductForm.tsx` (crear), `frontend/src/components/CategoryList.tsx` (crear), `frontend/src/components/CategoryForm.tsx` (crear)
- Dependencias: T6, T7
- Verificación: `npx tsc --noEmit` desde `frontend/`
- Cubre: RF1, RF2, RF3, RF5; AC1, AC2, AC3, AC7, AC8, AC9

## T9 — Frontend: página principal con filtros (buscar, categoría, stock bajo) y estados carga/error
- Archivos: `frontend/src/app/page.tsx` (crear), `frontend/src/app/layout.tsx` (crear)
- Dependencias: T6, T8
- Verificación: `npx tsc --noEmit` y `npm run lint` desde `frontend/`
- Cubre: AC1–AC14 (listado, lista vacía, filtros búsqueda/categoría/stock bajo, carga, error, reintento)

## T10 — Verificación final del stack completo
- Archivos: Ninguno (solo ejecución de comandos)
- Dependencias: T1, T2, T3, T4, T5, T6, T7, T8, T9
- Verificación: `python manage.py test` (backend), `npx tsc --noEmit` y `npm run lint` (frontend)
- Cubre: todos los AC (verificación de consenso)

## Cobertura de AC

| AC | Cubierto por | Verificación |
|----|-------------|--------------|
| AC1 | T8, T9 | `python manage.py test`, `npx tsc --noEmit` |
| AC2 | T8, T9 | `npx tsc --noEmit` |
| AC3 | T2, T8 | `python manage.py test` |
| AC4 | T2 | `python manage.py test` |
| AC5 | T2 | `python manage.py test` |
| AC6 | T2 | `python manage.py test` |
| AC7 | T2, T8 | `python manage.py test` |
| AC8 | T2, T8 | `python manage.py test` |
| AC9 | T2, T8 | `python manage.py test` |
| AC10 | T2, T9 | `python manage.py test` |
| AC11 | T2, T9 | `python manage.py test` |
| AC12 | T2, T9 | `python manage.py test` |
| AC13 | T6, T9 | `npx tsc --noEmit` |
| AC14 | T6, T9 | `npx tsc --noEmit` |
| AC15 | T2 | `python manage.py test` |

## Ronda de correcciones tras revisión crítica (2026-12-17)

> Estado de estas tareas: **código escrito, pendiente de verificar por la persona autora** (ejecutar los comandos y guardar la evidencia en `docs/evidencias/`). Ver `specs/001-inventario.verify.md`.

## T11 — Corrección del contrato `Product.categoria` (registrada a posteriori)
- Archivos: `frontend/src/types/index.ts`, `frontend/src/components/ProductForm.tsx`
- Dependencias: T10
- Verificación: `npx tsc --noEmit`; precarga de la categoría al editar
- Cubre: AC7. Detalle en `PROMPTS_LOG.md` (2026-12-16) y ADR-005.

## T12 — Backend: integridad en el modelo
- Archivos: `backend/inventory/models.py`, `backend/inventory/migrations/0002_proteger_categoria_y_validar_producto.py`
- Dependencias: T1
- Verificación: `python manage.py makemigrations --check --dry-run` (sin cambios pendientes), `python manage.py migrate`, `python manage.py test`
- Cubre: RF5, RF9, AC15 (`PROTECT`, `PositiveIntegerField`, validador de precio, `stock_bajo`)

## T13 — Backend: serializers, vistas y configuración
- Archivos: `backend/inventory/serializers.py`, `backend/inventory/views.py`, `backend/config/settings.py`, `.env.example`
- Dependencias: T12
- Verificación: `python manage.py test`, `python manage.py check`
- Cubre: AC4–AC6, AC10–AC12, AC15 (validación por campo, `select_related`, `?category=` inválido → 400, 409 al borrar categoría con productos, `SECRET_KEY` y `DEBUG` por entorno, CORS sin credenciales)

## T14 — Backend: pruebas
- Archivos: `backend/inventory/tests.py`
- Dependencias: T13
- Verificación: `python manage.py test -v 2`
- Cubre: AC3–AC12, AC15 (mensajes exactos, límite de stock 5/6, consulta única al listar, filtros combinados, categoría inválida, PUT con el mismo SKU)

## T15 — Frontend: cliente HTTP y tipos
- Archivos: `frontend/src/lib/api/client.ts`, `frontend/src/lib/api/categories.ts`, `frontend/src/types/index.ts`
- Dependencias: T13
- Verificación: `npx tsc --noEmit`; con el backend apagado, mensaje en español
- Cubre: AC14, RNF3 (error de red traducido, `CategoryInput`, campo `stock_bajo`)

## T16 — Frontend: stores, componentes y página
- Archivos: `frontend/src/store/*.ts`, `frontend/src/components/{ProductTable,ProductForm,CategoryList,CategoryForm}.tsx`, `frontend/src/app/page.tsx`
- Dependencias: T15
- Verificación: `npx tsc --noEmit`, `npm run lint`, recorrido manual de AC1–AC15 con capturas
- Cubre: AC3, AC7–AC15, RNF1, RNF2 (`key` en formularios, refetch tras mutaciones, `loading`/`saving`/`error`, búsqueda con espera de 300 ms, errores locales, botones de categoría siempre visibles, sin moneda, `stock_bajo` del backend)

## T17 — Limpieza y documentación
- Archivos: `frontend/src/app/layout.tsx`, `frontend/tailwind.config.js`, `frontend/package.json`, `frontend/README.md`, `frontend/public/*` (eliminados), `AGENTS.md`, `README.md`, `specs/`, `DECISIONS.md`, `PROMPTS_LOG.md`, `docs/evidencias/`
- Dependencias: T16
- Verificación: `npm run build`, revisión de la documentación
- Cubre: coherencia entre spec, plan, ADRs, bitácora y repositorio
