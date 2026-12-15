# Plan 001 — Inventario de tienda pequeña

## Decisiones de diseño

- **D1:** Backend con Django 5.x + DRF 3.15, app `inventory`, modelos `Category` y `Product` en singular, serializers con validación de negocio (precio ≥ 0, stock entero ≥ 0, SKU único, nombre obligatorio).
- **D2:** Frontend Next.js 14 App Router + TypeScript estricto, Tailwind 3.4, Zustand 4.x con stores `useProductStore` y `useCategoryStore`.
- **D3:** Cliente HTTP centralizado en `src/lib/api/client.ts` (fetch único) con módulos `products.ts` y `categories.ts`. No hay `fetch` fuera de `src/lib/api/`.
- **D4:** Los tipos TS reflejan el JSON de la API tal cual: campos en `snake_case`, decimales como `string`.
- **D5:** Umbral de stock bajo fijo en 5 (no configurable). Se filtra en el backend con `?stock_low=true`.
- **D6:** SKU escrito por el usuario, validado como único en el serializer.
- **D7:** Eliminar categoría con productos asociados está bloqueado (HTTP 400 con mensaje). AC15.
- **D8:** Precio es decimal sin campo de moneda.

## Contrato de API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/categories/` | Listar categorías |
| POST | `/api/categories/` | Crear categoría |
| PUT/PATCH | `/api/categories/<id>/` | Renombrar categoría |
| DELETE | `/api/categories/<id>/` | Eliminar categoría (bloqueada si tiene productos) |
| GET | `/api/products/` | Listar productos con filtros `?search=`, `?category=`, `?stock_low=true` |
| POST | `/api/products/` | Crear producto |
| PUT/PATCH | `/api/products/<id>/` | Editar producto |
| DELETE | `/api/products/<id>/` | Eliminar producto |

Formato de error: JSON con campo `detail` o diccionario de errores por campo, código HTTP 400 para validación, 404 para no encontrado.

## Archivos a tocar

**Backend (desde `backend/`):**
- `backend/config/settings.py` (crear): INSTALLED_APPS, CORS, DATABASES, REST_FRAMEWORK
- `backend/config/urls.py` (crear): rutas de la API bajo `/api/`
- `backend/inventory/models.py` (crear): modelos `Category`, `Product`
- `backend/inventory/serializers.py` (crear): `CategorySerializer`, `ProductSerializer` con validaciones
- `backend/inventory/views.py` (crear): `CategoryViewSet`, `ProductViewSet` con filtros
- `backend/inventory/urls.py` (crear): rutas de viewsets con router
- `backend/inventory/tests.py` (crear): pruebas de modelos, serializers y endpoints
- `backend/manage.py` (crear, del proyecto Django): punto de entrada
- `backend/config/wsgi.py`, `backend/config/asgi.py` (crear): del proyecto Django

**Frontend (desde `frontend/`):**
- `frontend/src/lib/api/client.ts` (crear): fetch con `NEXT_PUBLIC_API_URL`, manejo de errores
- `frontend/src/lib/api/products.ts` (crear): funciones CRUD de productos
- `frontend/src/lib/api/categories.ts` (crear): funciones CRUD de categorías
- `frontend/src/types/index.ts` (crear): tipos `Product`, `Category` (snake_case, decimales como string)
- `frontend/src/store/useProductStore.ts` (crear): Zustand con `loading`, `error`, productos, acciones CRUD
- `frontend/src/store/useCategoryStore.ts` (crear): Zustand con `loading`, `error`, categorías, acciones CRUD
- `frontend/src/components/ui/Button.tsx` (crear): componente base
- `frontend/src/components/ui/Input.tsx` (crear): componente base
- `frontend/src/components/ProductTable.tsx` (crear): listado con columnas nombre, SKU, precio, stock, categoría
- `frontend/src/components/ProductForm.tsx` (crear): crear/editar producto con validación
- `frontend/src/components/CategoryList.tsx` (crear): listado de categorías
- `frontend/src/components/CategoryForm.tsx` (crear): crear/editar categoría
- `frontend/src/app/page.tsx` (crear): pantalla principal con tabla, filtros (buscar, categoría, stock bajo), estados carga/error

## Dependencias nuevas

Ninguna. Se usan las listadas en AGENTS.md (Django, DRF, django-cors-headers, Next.js, Tailwind, Zustand).

## Riesgos y mitigaciones

- **R1:** Desincronización entre campos del serializer DRF y tipos TS (decimales como string en frontend).
  - *Mitigación:* Generar tipos TS directamente a partir del contrato del serializer; en verify-ac comparar campo a campo.
- **R2:** Filtros de búsqueda y categoría aplicados en frontend podrían traer todos los productos y filtrar en memoria.
  - *Mitigación:* Implementar filtros en el backend (`?search=`, `?category=`) para que el frontend solo reciba lo necesario.

## Resolución de preguntas abiertas de la spec

- Umbral de stock bajo: **fijo (5)**. Se filtra en backend con parámetro `?stock_low=true`.
- SKU: **lo escribe la persona**. Validación de unicidad en `ProductSerializer`.
- Eliminar categoría con productos: **bloquear**. El viewset de categoría rechaza la eliminación si existen productos asociados (HTTP 400 con mensaje).
- Precio: **sin moneda**. Solo campo decimal ≥ 0.

## Candidatas a ADR

- **ADR-001:** Forma de la API y de los errores (JSON con `detail`, validaciones por campo).
- **ADR-002:** Filtros en backend vs frontend (búsqueda y categoría en backend).
- **ADR-003:** Organización del estado con Zustand (una store por dominio, con `loading` y `error`).
