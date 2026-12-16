# DECISIONS.md — Registro de decisiones de arquitectura (ADR)

> Mínimo 3 ADRs, en orden cronológico. Escríbelos cuando tomes la decisión de verdad, con tu justificación. Temas posibles: forma de la API y de los errores, filtros en backend o frontend, organización del estado con Zustand, autenticación (o por qué no hay), manejo de decimales.

## Plantilla

### ADR-001 — [título corto]
- **Fecha:** AAAA-MM-DD
- **Estado:** aceptada
- **Contexto:** ¿qué problema había?
- **Opciones evaluadas:** 
- **Decisión:** 
- **Consecuencias:** (ventajas y costos)

---

### ADR-001 — Forma de la API y de los errores
- **Fecha:** 2026-12-11
- **Estado:** aceptada
- **Contexto:** Necesitamos definir cómo la API REST comunica errores de validación al frontend.
- **Opciones evaluadas:** 
  - Usar códigos de estado HTTP con mensajes genéricos
  - Usar diccionario de errores por campo con mensajes específicos
  - Combinar ambos: `detail` para errores generales, diccionario para validaciones
- **Decisión:** JSON con campo `detail` para errores generales, diccionario de errores por campo para validaciones, código HTTP 400 para validación, 404 para no encontrado.
- **Consecuencias:** El frontend puede mostrar mensajes específicos por campo (AC4-AC6, AC15). Requiere que el frontend maneje ambos formatos.

---

### ADR-002 — Filtros en backend vs frontend
- **Fecha:** 2026-12-11
- **Estado:** aceptada
- **Contexto:** Búsqueda, filtro por categoría y stock bajo pueden implementarse en backend (con parámetros de query) o en frontend (traer todo y filtrar).
- **Opciones evaluadas:**
  - Backend: parámetros `?search=`, `?category=`, `?stock_low=true`
  - Frontend: `filter()` en JavaScript después de traer todo
- **Decisión:** Implementar filtros en el backend (`?search=`, `?category=`, `?stock_low=true`).
- **Consecuencias:** Menor transferencia de datos, más rápido en redes lentas. Requiere lógica adicional en el ViewSet.

---

### ADR-003 — Organización del estado con Zustand
- **Fecha:** 2026-12-11
- **Estado:** aceptada
- **Contexto:** El frontend necesita gestionar estado de la API (productos, categorías, loading, errores). Hay varias opciones: React Context, Redux, Zustand.
- **Opciones evaluadas:**
  - React Context: simple pero puede requerir re-renders innecesarios
  - Redux: potente pero verboso para este alcance
  - Zustand: minimalista, con hooks, loading y error por store
- **Decisión:** Una store Zustand por dominio (`useProductStore`, `useCategoryStore`), cada una con `loading`, `error` y datos.
- **Consecuencias:** Código limpio y separable. Cada componente suscribe solo a lo que necesita. 

---

### ADR-004 — Capa única de acceso a datos (único lugar con `fetch`)
- **Fecha:** 2026-12-16
- **Estado:** aceptada
- **Contexto:** El frontend necesita consumir la API REST (`/api/products/`, `/api/categories/`) desde múltiples archivos (stores Zustand, componentes). El AGENTS.md exige que `fetch` solo exista en `src/lib/api/`.
- **Opciones evaluadas:**
  - Llamar `fetch` directamente en cada componente/store que lo necesite
  - Crear una capa centralizada en `src/lib/api/client.ts` con módulos por dominio (`products.ts`, `categories.ts`)
- **Decisión:** Capa centralizada: `client.ts` expone `api.get/post/put/patch/delete` con lectura de `NEXT_PUBLIC_API_URL`, manejo de errores (lanzando `Error` con `detail` o status) y parseo JSON; `products.ts` y `categories.ts` exponen CRUD tipado con los contratos de la API (snake_case, decimales como string).
- **Consecuencias:** Un solo punto de cambio para base URL, headers o auth; fácil testing y mantenimiento; obliga a que todo consumo de API pase por esta capa. Los tipos reflejan el JSON de la API tal cual. 

---

### ADR-005 — Tipo de escritura separado del tipo de lectura (`ProductInput`)
- **Fecha:** 2026-12-16
- **Estado:** aceptada
- **Contexto:** El serializer de productos expone `categoria` como `PrimaryKeyRelatedField`: la API devuelve el id numérico en lectura (GET) y lo espera también en escritura (POST/PUT). El tipo TS `Product` lo declaraba erróneamente como objeto `Category` (corregido en T11: `categoria: number`); usar `Partial<Product>` en escritura permitía enviar el objeto y fallar solo en runtime.
- **Opciones evaluadas:**
  - Usar `Partial<Product>` también para escribir, con cast en el cuerpo de la petición
  - Definir un tipo de escritura separado (`ProductInput` con `categoria: number`) en `src/types/index.ts`, usado por la capa API y los stores
- **Decisión:** Tipo de escritura separado `ProductInput` en `src/types/index.ts` (fuente única). `Product` queda como tipo de lectura; `productsApi.create/update` y `useProductStore` consumen `ProductInput`.
- **Consecuencias:** El contrato queda verificado por `tsc` y T5–T9 consumen un tipo honesto. Costo: mantener dos interfaces que comparten campos; si cambian las reglas de escritura, hay que actualizar `ProductInput` además del serializer. 

---

### ADR-006 — Errores de API tipados (`ApiError` con errores por campo)
- **Fecha:** 2026-12-16
- **Estado:** aceptada
- **Contexto:** ADR-001 definió el formato de error (`detail` o diccionario por campo), pero el cliente de T5 lanzaba un `Error` genérico («Error 400») que perdía el mensaje por campo exigido por AC4–AC6 y AC15.
- **Opciones evaluadas:**
  - Dejar el `Error` genérico y mostrar solo el texto de estado HTTP
  - Tipar el error en la capa `lib/api` como `ApiError` con `status` y `fieldErrors` (`Record<string, string[]>`), con mensaje legible construido desde el cuerpo de DRF
- **Decisión:** `client.ts` expone `ApiError`; el mensaje une «campo: mensaje» y `fieldErrors` queda disponible para los formularios sin casts a `unknown` en cada componente. Los stores siguen guardando `error` como string para el banner global (AC14); los formularios usan `fieldErrors` para el error junto al campo.
- **Consecuencias:** AC4–AC6 y AC15 pueden mostrar el motivo exacto del backend en español. Costo: mantener el parseo defensivo del cuerpo (arrays de strings) en un solo lugar.
