# PROMPTS_LOG.md — Bitácora de interacción con el agente

**Agente:** Claude Code (vía Omniroute)

## Plantilla de entrada

### AAAA-MM-DD — [objetivo en una línea]
- **Tarea / AC:** (ej. T3, AC4)
- **Modelo usado:** (con Omniroute puede cambiar; anótalo)
- **Prompt:** (cópialo tal cual o resúmelo fielmente)
- **Resultado:** aceptado a la primera / aceptado con ajustes / rechazado
- **Problema, error o alucinación:** (ej. inventó un endpoint, `tsc` falló, usó `any`, tocó archivos fuera de la tarea)
- **Cómo lo resolví:** (nuevo prompt, cambio en spec/plan/AGENTS.md, corrección manual)
- **Reutilizable:** sí / no

---

### 2026-12-11 — Revisión del kit inicial y planificación SDD
- **Tarea / AC:** T1 (creación proyecto Django)
- **Modelo usado:** kr/deepseek-3.2 (via Omniroute)
- **Prompt:** "Vamos a revisar las preguntas abiertas de specs/001-inventario.spec.md (sección «Preguntas») una por una. Para cada una: propón 2–3 opciones, indica tu recomendación y el impacto en plan/tareas. No escribas código todavía. Al cerrar cada decisión, resúmela en una línea para llevarla a DECISIONS.md."
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** GateGuard bloqueó múltiples creaciones de archivos backend por falta de hechos
- **Cómo lo resolví:** Presentando los 4 hechos requeridos (callers, no existente, no datos, instrucción) antes de cada Write
- **Reutilizable:** sí (GateGuard requiere protocolo de hechos para archivos nuevos)

---

### 2026-12-15 — Implementación T1 del backend Django
- **Tarea / AC:** T1 (backend: proyecto Django, app inventory, modelos y settings)
- **Modelo usado:** kr/deepseek-3.2 (via Omniroute)
- **Prompt:** "Implementa T1 según specs/001-inventario.tasks.md: crea backend/manage.py, backend/config/{settings,urls,wsgi,asgi}.py y backend/inventory/{models,urls}.py con los modelos Category y Product de la spec (campos, tipos y relaciones). Restricciones: no crear archivos fuera de la lista de T1; usar el venv .venv/ de la raíz; antes de cada Write nuevo presenta los 4 hechos que exige GateGuard. Al terminar ejecuta python manage.py makemigrations y python manage.py check desde backend/ y muéstrame la salida."
- **Resultado:** aceptado a la primera
- **Problema, error o alucinación:** Django no instalado, se creó virtualenv `.venv` e instalaron dependencias
- **Cómo lo resolví:** Se creó venv en `.venv/` y se instalaron django, djangorestframework, django-cors-headers con `--break-system-packages`
- **Reutilizable:** sí (instalación de Django en virtualenv específico del proyecto)

---

### 2026-12-15 — Implementación T2: serializers con validaciones
- **Tarea / AC:** T2 (backend: serializers, viewsets, validaciones y filtros)
- **Modelo usado:** kr/deepseek-3.2 (via Omniroute)
- **Prompt:** "Implementa T2 (specs/001-inventario.tasks.md): crea backend/inventory/serializers.py y actualiza views.py con validaciones de negocio (precio ≥ 0, stock ≥ 0 entero, SKU único, nombre obligatorio), filtros de productos por búsqueda/categoría/stock bajo y bloqueo de borrado de categoría con productos. Cubre RF2–RF9 y AC3–AC9, AC15. Verificación: python manage.py check. No toques tests ni frontend."
- **Resultado:** aceptado a la primera
- **Problema, error o alucinación:** Ninguno significativo
- **Cómo lo resolví:** Se crearon serializers.py con validaciones y se actualizó views.py para usarlos
- **Reutilizable:** sí (validaciones de negocio en serializers DRF)

---

### 2026-12-15 — Implementación T3: pruebas integrales del backend
- **Tarea / AC:** T3 (backend: pruebas de modelos, serializers y endpoints)
- **Modelo usado:** kr/deepseek-3.2 (via Omniroute)
- **Prompt:** "Implementa T3: crea backend/inventory/tests.py con pruebas de modelos, serializers, filtros y endpoints, incluyendo AC3–AC15 y el bloqueo AC15 (borrar categoría con productos). Ejecuta python manage.py test y pásame el resumen. Si algún test falla, corrígelo antes de reportar."
- **Resultado:** aceptado con ajuste menor
- **Problema, error o alucinación:** Error en test: `HTTP_204_NO_RESPONSE` debería ser `HTTP_204_NO_CONTENT`
- **Cómo lo resolví:** Se corrigió el nombre de la constante en el test
- **Reutilizable:** sí (21 pruebas que cubren AC3-AC15) 

---

### 2026-12-16 — Implementación T5: cliente HTTP centralizado y módulos API del frontend

- **Tarea / AC:** T5 (frontend: cliente HTTP centralizado (fetch) y módulos API de productos y categorías); cubre comunicación REST + JSON; único lugar con fetch
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Implementa T5: crea frontend/src/lib/api/client.ts (fetch centralizado, único lugar con fetch), products.ts y categories.ts. Usa los tipos de T4 (frontend/src/types/index.ts). Asegúrate de que @/ resuelva (configura baseUrl/paths en tsconfig.json si hace falta). Verificación: npx tsc --noEmit. No crees componentes ni stores."
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** GateGuard bloqueó creación de archivos por falta de hechos; `@/types` no se resolvía porque `tsconfig.json` no tenía `baseUrl` ni `paths` correcto; errores pre-existentes en `app/layout.tsx` del scaffold Next.js (`Geist`, `Geist_Mono`, `LayoutProps`) no relacionados con T5
- **Cómo lo resolví:** Presenté los 4 hechos requeridos (callers, inexistencia, esquema de datos, instrucción verbatim) antes de cada Write; agregué `"baseUrl": "."` y cambié `"paths": { "@/*": ["src/*"] }` en `tsconfig.json` para que `@/` resuelva a `src/`. Los errores del layout se resolvieron en un commit aparte (`13aee08`): se movió `app/` a `src/app/`, se reemplazó `Geist`/`Geist_Mono` por `Inter` y `LayoutProps<"/">` por `{ children: ReactNode }`, porque el scaffold venía de Next 15+ sobre el stack fijado en Next 14.2; con eso `npx tsc --noEmit` quedó limpio
- **Reutilizable:** sí (protocolo de hechos para archivos nuevos; configuración de alias `@/` en Next.js; verificar que el scaffold de `create-next-app` coincida con la versión fijada en el stack antes de asumir que compila)

---

### 2026-12-16 — Implementación T6: stores Zustand de productos y categorías

- **Tarea / AC:** T6 (frontend: stores Zustand `useProductStore`, `useCategoryStore`); cubre AC13 (indicador de carga), AC14 (mensaje de error y reintento)
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Implementa T6: crea useProductStore y useCategoryStore con Zustand en frontend/src/store/. Deben manejar loading/error por acción, actualizar la lista sin recargar y consumir los módulos API de T5. Distingue lectura y escritura: el serializer de escritura espera el id de categoría (ProductInput con categoria: number). Verificación: npx tsc --noEmit. Cubre AC13 y AC14."
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** `tsc` reveló que `productsApi.create/update` (T5) aceptaban `Partial<Product>`, donde `categoria` es el objeto anidado de lectura, pero el serializer de escritura espera el id (`PrimaryKeyRelatedField`); enviar el objeto habría fallado solo en runtime
- **Cómo lo resolví:** Se creó `ProductInput` en `frontend/src/types/index.ts` (`categoria: number`) como tipo de escritura único y se usó en `lib/api/products.ts` y en `useProductStore`; los stores centralizan `loading`/`error` por acción y actualizan la lista sin recargar (AC3, AC7, AC8)
- **Reutilizable:** sí (distinguir tipo de lectura vs. escritura cuando la API devuelve objetos anidados pero espera ids; `create<State>()(...)` para tipar stores Zustand en TS estricto)

---

### 2026-12-16 — Implementación T7: componentes base Button e Input

- **Tarea / AC:** T7 (frontend: componentes base de UI `Button`, `Input`); cubre RNF2 (formularios navegables por teclado)
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Implementa T7: crea Button.tsx e Input.tsx en frontend/src/components/ui/ con accesibilidad por teclado (RNF2), usando clases estándar de Tailwind. Verificación: npx tsc --noEmit. No toques otros componentes."
- **Resultado:** aceptado a la primera
- **Problema, error o alucinación:** Ninguno en el código; se detectó que el scaffold trae Tailwind 4.3.3 (`@import "tailwindcss"`) y no 3.4 como dice el plan, pero las clases utilitarias usadas son compatibles con ambas versiones
- **Cómo lo resolví:** Se crearon los componentes con las clases de Tailwind, confiando en la compatibilidad. Se dejó un `TODO` en `AGENTS.md` para bajar a 3.4.x si había problemas de compilación.
- **Reutilizable:** sí (componentes accesibles con clases estándar de Tailwind)

---

### 2026-12-16 — Implementación T8: componentes de dominio de productos y categorías

- **Tarea / AC:** T8 (frontend: `ProductTable`, `ProductForm`, `CategoryList`, `CategoryForm`); cubre RF1, RF2, RF3, RF5; AC1, AC2, AC3, AC7, AC8, AC9
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Implementa T8: crea ProductTable, ProductForm, CategoryList y CategoryForm según specs/001-inventario.tasks.md (RF1–RF3, RF5; AC1–AC3, AC7–AC9). Requisitos: confirmación inline antes de eliminar (no modal), formularios que mapeen fieldErrors bajo cada campo, y que el cliente HTTP propague el cuerpo de error de DRF (ApiError con status y fieldErrors). Verificación: npx tsc --noEmit. No toques app/page.tsx."
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** `tsc` pasaba, pero el cliente de T5 descartaba el cuerpo de error de DRF y solo lanzaba «Error 400», perdiendo el motivo por campo necesario para AC4–AC6; además, la lista de categorías debía mostrar el bloqueo AC15 sin duplicar el manejo global de errores de la página (T9)
- **Cómo lo resolví:** Se corrigió `client.ts` con `ApiError` tipada (`status` + `fieldErrors`, sin `unknown` suelto) en línea con ADR-001; `ProductTable`/`CategoryList` piden confirmación inline antes de eliminar (RF4, AC8/AC9); los formularios validan localmente, escriben con `ProductInput` vía store y mapean `fieldErrors` bajo cada campo
- **Reutilizable:** sí (confirmación inline de borrado sin modal; `ApiError.fieldErrors` para errores 400 de DRF; no duplicar el banner global de error en componentes de lista)

---

### 2026-12-16 — Implementación T9: página principal con filtros y estados de carga/error

- **Tarea / AC:** T9 (frontend: página principal con filtros buscar/categoría/stock bajo y estados carga/error); cubre AC1–AC14 (listado, lista vacía, filtros, carga, error, reintento)
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Implementa T9: crea frontend/src/app/page.tsx y layout.tsx orquestando stores y componentes de T8. Filtros buscar/categoría/stock bajo vía setFilters (backend, ADR-002), estados loading/error+reintento por dominio (AC13/AC14), lista vacía con botón crear (AC2). Verificación: npx tsc --noEmit y npm run lint. No uses fetch directo en la página."
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** `npm run lint` no existía: el scaffold no instaló ESLint ni `next.config.ts` es soportado por Next 14.2 (venía de un scaffold de versión nueva, igual que `Geist` en T5); además `cacheComponents`/`partialPrefetching`/`turbopack` no existen en 14.2
- **Cómo lo resolví:** Con autorización expresa se instaló `eslint@8.57.0` + `eslint-config-next@14.2.0`, se creó `.eslintrc.json` (`next/core-web-vitals`) y el script `lint`; `next.config.ts` se reemplazó por un `next.config.js` mínimo válido en 14.2. La página orquesta stores/componentes sin `fetch` directo; filtros vía `setFilters` (backend, ADR-002); `loading`/`error`+reintento por dominio (AC13/AC14); lista vacía con crear (AC2)
- **Reutilizable:** sí (confirmar qué trae realmente el scaffold antes de asumir scripts/config; `next.config` debe coincidir con la versión fijada de Next)

---

### 2026-12-16 — Verificación final T10, corrección de contrato T11 y verificación manual de UI

- **Tarea / AC:** T10 (verificación final del stack completo; todos los AC) y T11 (corrección del contrato `Product.categoria`)
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "(1) Ejecuta la verificación final de T10: python manage.py test (backend) y npx tsc --noEmit + npm run lint (frontend). Reporta salida literal y cualquier fallo; no modifiques código sin autorización.
(2) Sí: corrige el contrato Product.categoria en tarea separada (T11) — categoria: number en frontend/src/types/index.ts y String(product.categoria) en ProductForm.tsx; verifica precarga de la categoría al editar.
(3) Sí: actualiza AGENTS.md, DECISIONS.md y PROMPTS_LOG.md con las versiones reales y la corrección de ADR-005."
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** `tsc` pasaba pero el contrato `Product.categoria` estaba mal tipado (`Category` en TS vs entero en la API): al editar, `product.categoria.id` era `undefined` en runtime y la categoría no se precargaba — el bug que la auditoría `verify-ac` de T10 encontró contrastando el JSON real. Además: `python`/`python3` del sistema sin Django (el venv está en la raíz, `.venv/`); las capturas headless de Chrome mostraban la página sin datos por el retardo de compilación de Next dev y porque `localhost` vs `127.0.0.1` cambiaba el origen CORS.
- **Cómo lo resolví:** T11 corrigió `categoria: number` en `types/index.ts` y `String(product.categoria)` en `ProductForm.tsx` (la precarga quedó confirmada: «Ropa»). La verificación manual de UI se hizo con Chrome headless + CDP (WebSocket de la stdlib de Python, sin instalar nada) sobre una **copia temporal** de la BD en `/tmp/inv-verify/` —la real `backend/db.sqlite3` no se tocó— recorriendo AC1, AC3, AC7–AC12; AC13 con un proxy local que retardaba la API 2,5 s («Cargando productos…») y AC14 con el backend detenido (error + «Reintentar»). Se actualizaron las versiones reales en `AGENTS.md` §2 (Django 6.1.4, DRF 3.18.3, Tailwind 4.3.3) y la premisa falsa de ADR-005 en `DECISIONS.md`.
- **Reutilizable:** sí (contrastar tipos TS contra el JSON real de la API, no solo `tsc`; verificar UI sobre copia temporal de la BD; el venv de este repo vive en la raíz)

---

### 2026-12-16 — Downgrade Tailwind 4→3.4.1

- **Tarea / AC:** Corrección de styles (Tailwind 4 no compilaba con Next.js 14)
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Ejecuta la opción C: baja Tailwind a 3.4.x compatible con Next 14. Instala tailwindcss@3.4.3, postcss, autoprefixer; crea tailwind.config.js y postcss.config.js estándar; cambia globals.css a @tailwind base/components/utilities. Verificación: npm run build y que los estilos se apliquen en dev. Anota la decisión en DECISIONS.md."
- **Resultado:** aceptado a la primera
- **Problema, error o alucinación:** El scaffold traía Tailwind 4.3.3 que no funciona con Next.js 14 (Webpack) sin configuración PostCSS explícita. Al hacer `npm run dev` o `npm run build`, los estilos no se aplicaban (solo texto plano en la UI).
- **Cómo lo resolví:** Se creó `backend/requirements.txt` (Django 6.1.4, DRF 3.18.3) y en frontend: `npm install -D tailwindcss@3.4.3 postcss autoprefixer`, se crearon `tailwind.config.js` y `postcss.config.js` con configuración estándar para Next.js, se cambió `globals.css` de `@import "tailwindcss"` a `@tailwind base; components; utilities`. Se removió `next/font/google` del layout porque fallaba sin conexión a internet.
- **Reutilizable:** sí (Tailwind 3 es la versión estable para Next.js 14; la configuración PostCSS+tailwind.config.js es estándar)

---

### 2026-12-17 — Revisión crítica del proyecto y ronda de correcciones (T12–T17)

- **Herramienta:** Claude en chat (claude.ai): los cambios se generaron fuera del repositorio y se aplican después sobre él.
- **Modelo usado:** Claude Sonnet 5.5 (claude.ai)
- **Tarea / AC:** T12–T17; AC3, AC4–AC6, AC7–AC9, AC10–AC15, RNF1–RNF3
- **Prompt:** "(1) Revisa críticamente inventario_tienda contra specs/001-inventario.spec.md, las tareas y los ADRs. Lista defectos por severidad con archivo:línea y AC afectado; no modifiques código.
(2) Aplica las correcciones acordadas en T12–T17 según specs/001-inventario.tasks.md"
- **Resultado:** (1) aceptado; (2) aceptado con ajuste.
- **Problema, error o alucinación:** la revisión encontró defectos que `tsc` y las pruebas anteriores no detectaban: los formularios sin `key` arrastraban datos de otro registro al editar; `on_delete=CASCADE` con el bloqueo solo en la vista; el store parchaba la lista en local y divergía de los filtros del servidor; «Failed to fetch» en inglés; un único `error` para carga y acciones; botones de categorías invisibles con teclado o móvil; validadores de unicidad que DRF nunca ejecutaba; N+1 en la lista; `?category=abc` daba 500; moneda EUR fija en la UI; `SECRET_KEY` en el repositorio. Además, la documentación se contradecía con el código: este log decía que se había quitado `next/font/google` del layout y el layout lo seguía importando, y el título de la entrada anterior dice Tailwind 3.4.1 mientras el texto instala 3.4.3. Las entradas anteriores no se reescribieron.
- **Cómo lo resolví:** el código se corrigió en T12–T17 (`DECISIONS.md` ADR-007 a ADR-009; `specs/001-inventario.tasks.md`). Se aplicaron los cambios, se ejecutaron los comandos de `specs/001-inventario.verify.md` y se guardaron las evidencias en `docs/evidencias/`.
- **Resultado de las comprobaciones:** La primera ejecución dio 37 de 38 pruebas por un error del código generado por Claude, y lo corregí renombrando el parámetro `categoria` en backend/inventory/tests.py, función datos_validos.
- **Reutilizable:** sí (pedir una revisión crítica antes de entregar; comprobar que la documentación coincide con el código)
