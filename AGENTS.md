# AGENTS.md — Inventario de Tienda Pequeña

## 1. Proyecto
Módulo de inventario para una tienda pequeña: productos y categorías (CRUD), búsqueda, filtro por categoría y alerta de stock bajo.
Trabajo Final Integrador de Desarrollo Web Avanzado. Metodología: SDD (Spec-Driven Development).
Sin autenticación ni multi-tienda. Qué debe hacer: `specs/`. Presentación del proyecto: `README.md` (no duplicar aquí).

## 2. Stack técnico
- Backend: Python 3.12.3, Django 6.1.4, Django REST Framework 3.18.3, django-cors-headers 4.9.0, SQLite
- Frontend: Next.js 14.2.0 (App Router, TypeScript estricto), React 18.3.1, Tailwind CSS 3.4.3, Zustand 4.5.0
- Comunicación: REST + JSON. API en `http://localhost:8000/api/`; frontend en `http://localhost:3000`.
- La URL de la API se lee de `NEXT_PUBLIC_API_URL`.

## 3. Estructura
```
backend/
  config/             # proyecto Django (settings, urls)
  inventory/          # app: models, serializers, views, urls, tests
frontend/
  src/app/            # rutas App Router (page.tsx, layout.tsx)
  src/components/     # componentes de dominio (ProductTable, ProductForm...)
  src/components/ui/  # componentes base (Button, Input...)
  src/store/          # stores Zustand, uno por dominio
  src/lib/api/        # ÚNICO lugar con fetch (client.ts, products.ts, categories.ts)
  src/types/          # tipos TS que reflejan el JSON de la API
specs/                # NNN-slug.md, .plan.md, .tasks.md, .verify.md, _template*.md
.skills/              # spec-to-plan, plan-to-tasks, verify-ac
```

## 4. Convenciones
- Componentes: PascalCase, un componente por archivo. Hooks: prefijo `use`. Tipos: PascalCase sin prefijo `I`.
- Stores Zustand: `useProductStore`, `useCategoryStore`; cada uno con `loading` (carga de la lista), `saving` (crear/editar/eliminar en curso), `error` (solo carga de la lista) y datos. Los errores de crear/editar/eliminar los muestra quien llama (formulario o fila), no el store.
- Tras crear, editar o eliminar, el store vuelve a pedir la lista al backend (respeta orden y filtros activos).
- Idioma: el dominio va en español (modelos, campos de la API, textos de la UI); la infraestructura de código en inglés (`loading`, `saving`, `fetchProducts`).
- Imports con alias `@/`. Estilos solo con Tailwind.
- Los tipos TS reflejan el JSON de la API tal cual (campos en snake_case; los decimales llegan como string).
- Python: PEP 8, snake_case. Modelos en singular (`Product`), `ProductSerializer`, `ProductViewSet`. Validación en los serializers.

## 5. Comandos
Backend (desde `backend/`):
- Trabaja con el entorno virtual activado (`.venv/` en la raíz del repo, no versionado; ver README para crearlo).
- `python manage.py runserver` — API en :8000
- `python manage.py makemigrations` y `python manage.py migrate`
- `python manage.py test` — pruebas
- `python manage.py check`

Frontend (desde `frontend/`):
- `npm run dev` — app en :3000
- `npx tsc --noEmit` — debe pasar sin errores antes de dar una tarea por terminada
- `npm run lint`

## 6. Flujo de trabajo (SDD)
- Cadena: intención → spec → plan → tareas → código. No saltes eslabones. No escribas código hasta que existan spec, plan y tasks revisados por el humano.
- Una rama por spec: `spec/001-inventario`. Working tree limpio y commit antes de cada sesión agéntica.
- Una tarea de `tasks.md` por vez. Verifícala con su criterio antes de commitear.
- Commits con trazabilidad: `feat(products): endpoint de productos [spec-001 T2 AC3]`. Una tarea = un commit (o pocos).
- Antes de cerrar, usa la skill `verify-ac` y guarda `specs/001-inventario.verify.md`.
- Decisión estructural → ADR en `DECISIONS.md`. Sesión relevante → `PROMPTS_LOG.md`.
- Empieza en modo Plan para acordar el enfoque; edita solo cuando esté claro.
- Si falta información, pregunta en lugar de inventar.
- Skills en `.skills/`: lee el `SKILL.md` que corresponda cuando la tarea coincida con su descripción.

## 7. DO / DON'T
DO:
- Usar TypeScript estricto, con tipos explícitos en funciones públicas y en la capa `lib/api/`.
- Validar en los serializers: precio ≥ 0, stock entero ≥ 0, SKU único, nombre obligatorio. Las reglas de integridad también viven en el modelo (`PROTECT`, `PositiveIntegerField`).
- Dejar las reglas de negocio en el backend (p. ej. el umbral de stock bajo): el frontend usa el campo calculado `stock_bajo`.
- Mostrar estados de carga y de error en toda pantalla que llame a la API.
- Citar el AC o la tarea concreta al reportar que algo está terminado.

DON'T:
- No uses `any` (usa `unknown` y acota). No uses datos mockeados fijos: la UI consume la API real.
- No hagas `fetch` fuera de `src/lib/api/`.
- No instales dependencias sin preguntar antes.
- No leas, imprimas ni commitees `.env`, `SECRET_KEY` ni credenciales (se configuran por variables de entorno; ver `.env.example`).
- No ejecutes comandos destructivos (`rm`, `migrate`, `flush`, `git reset --hard`) sin confirmación explícita.
- No toques archivos que no estén en la tarea actual. No añadas funcionalidad listada en los non-goals de la spec.
- No modifiques la spec sin pedir permiso: si ves un problema en ella, repórtalo aparte.
