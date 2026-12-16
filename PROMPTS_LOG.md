# PROMPTS_LOG.md — Bitácora de interacción con el agente

> Registra sesiones REALES: qué pediste, qué salió mal y cómo lo corregiste. Aquí se valora la honestidad, no que todo salga perfecto. Si una sesión salió limpia, basta una línea.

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
- **Prompt:** "Repasemos las preguntas y resolvamoslas juntos."
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** GateGuard bloqueó múltiples creaciones de archivos backend por falta de hechos
- **Cómo lo resolví:** Presentando los 4 hechos requeridos (callers, no existente, no datos, instrucción) antes de cada Write
- **Reutilizable:** sí (GateGuard requiere protocolo de hechos para archivos nuevos)

---

### 2026-12-15 — Implementación T1 del backend Django
- **Tarea / AC:** T1 (backend: proyecto Django, app inventory, modelos y settings)
- **Modelo usado:** kr/deepseek-3.2 (via Omniroute)
- **Prompt:** "Sí" (confirma pasar a T2 luego de resolver preguntas de la spec)
- **Resultado:** aceptado a la primera
- **Problema, error o alucinación:** Django no instalado, se creó virtualenv `.venv` e instalaron dependencias
- **Cómo lo resolví:** Se creó venv en `.venv/` y se instalaron django, djangorestframework, django-cors-headers con `--break-system-packages`
- **Reutilizable:** sí (instalación de Django en virtualenv específico del proyecto)

---

### 2026-12-15 — Implementación T2: serializers con validaciones
- **Tarea / AC:** T2 (backend: serializers, viewsets, validaciones y filtros)
- **Modelo usado:** kr/deepseek-3.2 (via Omniroute)
- **Prompt:** "Continua con la T2"
- **Resultado:** aceptado a la primera
- **Problema, error o alucinación:** Ninguno significativo
- **Cómo lo resolví:** Se crearon serializers.py con validaciones y se actualizó views.py para usarlos
- **Reutilizable:** sí (validaciones de negocio en serializers DRF)

---

### 2026-12-15 — Implementación T3: pruebas integrales del backend
- **Tarea / AC:** T3 (backend: pruebas de modelos, serializers y endpoints)
- **Modelo usado:** kr/deepseek-3.2 (via Omniroute)
- **Prompt:** "Continuamos con T3"
- **Resultado:** aceptado con ajuste menor
- **Problema, error o alucinación:** Error en test: `HTTP_204_NO_RESPONSE` debería ser `HTTP_204_NO_CONTENT`
- **Cómo lo resolví:** Se corrigió el nombre de la constante en el test
- **Reutilizable:** sí (21 pruebas que cubren AC3-AC15) 

---

### 2026-12-16 — Implementación T5: cliente HTTP centralizado y módulos API del frontend

- **Tarea / AC:** T5 (frontend: cliente HTTP centralizado (fetch) y módulos API de productos y categorías); cubre comunicación REST + JSON; único lugar con fetch
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Continua con T5"
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** GateGuard bloqueó creación de archivos por falta de hechos; `@/types` no se resolvía porque `tsconfig.json` no tenía `baseUrl` ni `paths` correcto; errores pre-existentes en `app/layout.tsx` del scaffold Next.js (`Geist`, `Geist_Mono`, `LayoutProps`) no relacionados con T5
- **Cómo lo resolví:** Presenté los 4 hechos requeridos (callers, inexistencia, esquema de datos, instrucción verbatim) antes de cada Write; agregué `"baseUrl": "."` y cambié `"paths": { "@/*": ["src/*"] }` en `tsconfig.json` para que `@/` resuelva a `src/`. Los errores del layout se resolvieron en un commit aparte (`13aee08`): se movió `app/` a `src/app/`, se reemplazó `Geist`/`Geist_Mono` por `Inter` y `LayoutProps<"/">` por `{ children: ReactNode }`, porque el scaffold venía de Next 15+ sobre el stack fijado en Next 14.2; con eso `npx tsc --noEmit` quedó limpio
- **Reutilizable:** sí (protocolo de hechos para archivos nuevos; configuración de alias `@/` en Next.js; verificar que el scaffold de `create-next-app` coincida con la versión fijada en el stack antes de asumir que compila)

---

### 2026-12-16 — Implementación T6: stores Zustand de productos y categorías

- **Tarea / AC:** T6 (frontend: stores Zustand `useProductStore`, `useCategoryStore`); cubre AC13 (indicador de carga), AC14 (mensaje de error y reintento)
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Continuamos con T6"
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** `tsc` reveló que `productsApi.create/update` (T5) aceptaban `Partial<Product>`, donde `categoria` es el objeto anidado de lectura, pero el serializer de escritura espera el id (`PrimaryKeyRelatedField`); enviar el objeto habría fallado solo en runtime
- **Cómo lo resolví:** Se creó `ProductInput` en `frontend/src/types/index.ts` (`categoria: number`) como tipo de escritura único y se usó en `lib/api/products.ts` y en `useProductStore`; los stores centralizan `loading`/`error` por acción y actualizan la lista sin recargar (AC3, AC7, AC8)
- **Reutilizable:** sí (distinguir tipo de lectura vs. escritura cuando la API devuelve objetos anidados pero espera ids; `create<State>()(...)` para tipar stores Zustand en TS estricto)

---

### 2026-12-16 — Implementación T7: componentes base Button e Input

- **Tarea / AC:** T7 (frontend: componentes base de UI `Button`, `Input`); cubre RNF2 (formularios navegables por teclado)
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Seguimos con T7"
- **Resultado:** aceptado a la primera
- **Problema, error o alucinación:** Ninguno en el código; se detectó que el scaffold trae Tailwind 4.3.3 (`@import "tailwindcss"`) y no 3.4 como dice el plan, pero las clases utilitarias usadas son compatibles con ambas versiones
- **Cómo lo resolví:** `Button` extiende `ButtonHTMLAttributes` con `type` explícito por defecto (`button`) y variantes primary/secondary/danger; `Input` extiende `InputHTMLAttributes` y añade `label`/`error` opcionales con `aria-invalid`/`aria-describedby`; ambos con foco visible para teclado. Sin ADR nuevo: es implementación prevista en el plan, no decisión de arquitectura
- **Reutilizable:** sí (`type` explícito en botones para que «cancelar» no envíe el formulario; error de campo anunciado con `role="alert"`)

---

### 2026-12-16 — Implementación T8: componentes de dominio de productos y categorías

- **Tarea / AC:** T8 (frontend: `ProductTable`, `ProductForm`, `CategoryList`, `CategoryForm`); cubre RF1, RF2, RF3, RF5; AC1, AC2, AC3, AC7, AC8, AC9
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Continuamos con t8"
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** `tsc` pasaba, pero el cliente de T5 descartaba el cuerpo de error de DRF y solo lanzaba «Error 400», perdiendo el motivo por campo necesario para AC4–AC6; además, la lista de categorías debía mostrar el bloqueo AC15 sin duplicar el manejo global de errores de la página (T9)
- **Cómo lo resolví:** Se corrigió `client.ts` con `ApiError` tipada (`status` + `fieldErrors`, sin `unknown` suelto) en línea con ADR-001; `ProductTable`/`CategoryList` piden confirmación inline antes de eliminar (RF4, AC8/AC9); los formularios validan localmente, escriben con `ProductInput` vía store y mapean `fieldErrors` bajo cada campo
- **Reutilizable:** sí (confirmación inline de borrado sin modal; `ApiError.fieldErrors` para errores 400 de DRF; no duplicar el banner global de error en componentes de lista)

---

### 2026-12-16 — Implementación T9: página principal con filtros y estados de carga/error

- **Tarea / AC:** T9 (frontend: página principal con filtros buscar/categoría/stock bajo y estados carga/error); cubre AC1–AC14 (listado, lista vacía, filtros, carga, error, reintento)
- **Modelo usado:** (actual, vía Omniroute)
- **Prompt:** "Continuamos con T9"
- **Resultado:** aceptado con ajustes
- **Problema, error o alucinación:** `npm run lint` no existía: el scaffold no instaló ESLint ni `next.config.ts` es soportado por Next 14.2 (venía de un scaffold de versión nueva, igual que `Geist` en T5); además `cacheComponents`/`partialPrefetching`/`turbopack` no existen en 14.2
- **Cómo lo resolví:** Con autorización expresa se instaló `eslint@8.57.0` + `eslint-config-next@14.2.0`, se creó `.eslintrc.json` (`next/core-web-vitals`) y el script `lint`; `next.config.ts` se reemplazó por un `next.config.js` mínimo válido en 14.2. La página orquesta stores/componentes sin `fetch` directo; filtros vía `setFilters` (backend, ADR-002); `loading`/`error`+reintento por dominio (AC13/AC14); lista vacía con crear (AC2)
- **Reutilizable:** sí (confirmar qué trae realmente el scaffold antes de asumir scripts/config; `next.config` debe coincidir con la versión fijada de Next)
