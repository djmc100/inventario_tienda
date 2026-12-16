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

> En este repo el entorno virtual ya existe en la raíz (`.venv/`): alcanza con usar `../.venv/bin/python`. Los `python`/`python3` del sistema no tienen Django instalado.

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev                     # http://localhost:3000
```

Sin configuración adicional: la URL de la API se lee de `NEXT_PUBLIC_API_URL` y, si no está definida, `client.ts` usa por defecto `http://localhost:8000/api`. Para apuntar a otro host: `NEXT_PUBLIC_API_URL=http://localhost:8000/api npm run dev`.

### Verificación

```bash
# Backend, desde backend/ con el venv activo:
python manage.py test           # 21 pruebas

# Frontend, desde frontend/:
npx tsc --noEmit                # tipos sin errores
npm run lint                    # sin advertencias
```

## Funcionalidades

- **Productos:** listar, crear, editar y eliminar (con confirmación). Se rechazan precio negativo, stock negativo o no entero, SKU repetido y nombre vacío, con mensaje de error por campo.
- **Categorías:** crear, renombrar y eliminar (bloqueado si tiene productos asociados).
- **Búsqueda y filtros:** por nombre o SKU, por categoría y solo stock bajo (≤ 5), del lado del backend.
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
- `DECISIONS.md`: registro de decisiones de arquitectura (ADR-001 a ADR-006).
- `PROMPTS_LOG.md`: bitácora de sesiones con el agente.
