# Inventario de Tienda Pequeña

Módulo de inventario para una tienda pequeña: productos y categorías (CRUD), búsqueda, filtro por categoría y alerta de stock bajo. Trabajo Final Integrador de Desarrollo Web Avanzado, construido con metodología SDD (Spec-Driven Development).

## Ficha de Entrega
- **Integrante(s):** Diego Javier Machado Cañizares
- **Nombre del Proyecto:** Inventario de Tienda Pequeña
- **Metodología Empleada:** SDD (Spec-Driven)
- **Framework Frontend:** Next.js 14 / React + TypeScript + Tailwind + Zustand
- **Backend API REST:** Django REST Framework
- **Agente(s) Utilizado(s):** Claude Code (vía Omniroute)
- **Enlace al Repositorio:** https://github.com/djmc100/inventario_tienda

## Resumen del Módulo
La pantalla principal lista los productos con nombre, SKU, precio, stock y categoría, con buscador por nombre o SKU, filtro por categoría y casilla de «stock bajo» (stock ≤ 5, también marcado en rojo en la tabla). Desde la misma pantalla se crean, editan y eliminan productos (con confirmación previa) y se gestionan las categorías: crear, renombrar y eliminar, bloqueando la eliminación si la categoría tiene productos asociados. El frontend consume la API REST real sin datos mockeados: todos los `fetch` viven en `frontend/src/lib/api/` y el estado se centraliza en dos stores Zustand con indicadores de carga y errores con reintento (AC13/AC14).

## Cómo ejecutarlo

### Backend (Django + DRF)

```bash
cd backend
python3 -m venv ../.venv        # solo la primera vez; el venv de este repo vive en la raíz
../.venv/bin/pip install -r requirements.txt
../.venv/bin/python manage.py migrate
../.venv/bin/python manage.py runserver   # API en http://localhost:8000/api/
```

> El entorno virtual (`.venv/`) no se versiona: créalo con el primer comando. En Windows usa `..\.venv\Scripts\python` en lugar de `../.venv/bin/python`.

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev                     # http://localhost:3000
```

Sin configuración adicional: la URL de la API se lee de `NEXT_PUBLIC_API_URL` y, si no está definida, `client.ts` usa por defecto `http://localhost:8000/api`. En el backend, `DJANGO_SECRET_KEY` y `DJANGO_DEBUG` son opcionales en desarrollo (ver `.env.example`).

### Verificación

```bash
# Backend, desde backend/ con el venv activo:
python manage.py test           # pruebas del backend (modelos, serializers y API)

# Frontend, desde frontend/:
npx tsc --noEmit                # tipos sin errores
npm run lint                    # sin advertencias
```

## Funcionalidades

- **Productos:** listar, crear, editar y eliminar (con confirmación). Se rechazan precio negativo, stock negativo o no entero, SKU repetido y nombre vacío, con mensaje de error por campo.
- **Categorías:** crear, renombrar y eliminar (bloqueado con respuesta 409 si tiene productos asociados; además el modelo usa `PROTECT`).
- **Búsqueda y filtros:** por nombre o SKU, por categoría y solo stock bajo (≤ 5, calculado por el backend), del lado del servidor. La búsqueda espera 300 ms tras la última tecla.
- **Estados de UI:** lista vacía con opción de crear, indicador de carga y mensaje de error con botón «Reintentar».

## Estructura

```
backend/            # Django: config/ (settings, urls) + inventory/ (models, serializers, views, urls, tests)
frontend/src/
  app/              # rutas App Router (page.tsx, layout.tsx)
  components/       # dominio: ProductTable, ProductForm, CategoryList, CategoryForm
  components/ui/    # base: Button, Input
  store/            # useProductStore, useCategoryStore (Zustand)
  lib/api/          # único lugar con fetch: client.ts, products.ts, categories.ts
  types/            # tipos TS que reflejan el JSON de la API
specs/              # spec, plan, tareas y verificación (verify.md) del flujo SDD
```

## Archivos Markdown del repositorio
- `AGENTS.md`: stack, estructura, convenciones, comandos y flujo SDD del proyecto.
- `.skills/`: skills del flujo (`spec-to-plan`, `plan-to-tasks`, `verify-ac`).
- `specs/`: `001-inventario.md` (spec), `.plan.md`, `.tasks.md` y `.verify.md` (evidencia por criterio de aceptación).
- `DECISIONS.md`: registro de decisiones de arquitectura (ADR-001 a ADR-009).
- `docs/evidencias/`: capturas y salidas de comandos que respaldan cada criterio de aceptación.
- `PROMPTS_LOG.md`: bitácora de sesiones con el agente.
