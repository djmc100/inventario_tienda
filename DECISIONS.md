# DECISIONS.md — Registro de decisiones de arquitectura (ADR)

## Plantilla

### ADR-XXX — [título corto]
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

---

### ADR-007 — Integridad de categorías en el modelo (`PROTECT`) y respuesta 409
- **Fecha:** 2026-12-17
- **Estado:** aceptada
- **Contexto:** AC15 prohibía borrar categorías con productos, pero el bloqueo estaba solo en la vista y el modelo usaba `CASCADE`. Cualquier borrado fuera del viewset (admin, shell, otra vista) habría eliminado los productos en silencio. Surgió de una revisión crítica del proyecto realizada con Claude (chat).
- **Opciones evaluadas:** (a) mantener `CASCADE` y la comprobación en la vista; (b) `PROTECT` en el modelo y traducir `ProtectedError` en la vista; (c) `SET_NULL` (productos sin categoría).
- **Decisión:** (b). La base lo garantiza y la API responde 409 Conflict con un mensaje claro. (c) se descartó porque `categoria` es obligatoria. Además, `stock` pasa a `PositiveIntegerField` y `precio` lleva `MinValueValidator(0)`.
- **Consecuencias:** hay una migración nueva (`0002`). El frontend solo necesita mostrar el `detail` del error. Reemplaza el 400 de ADR-001 para este caso.

### ADR-008 — El umbral de stock bajo vive solo en el backend (`stock_bajo`)
- **Fecha:** 2026-12-17
- **Estado:** aceptada
- **Contexto:** el valor 5 estaba repetido en la vista, en la tabla del frontend y en la spec, y la tabla añadía un tramo ≤ 10 que la spec no define.
- **Opciones evaluadas:** (a) constante duplicada en ambos lados; (b) endpoint o configuración que exponga el umbral; (c) campo calculado `stock_bajo` en cada producto.
- **Decisión:** (c). `LOW_STOCK_THRESHOLD` existe una sola vez y la API devuelve `stock_bajo`; el frontend solo lo muestra.
- **Consecuencias:** cambiar el umbral toca un único archivo. El contrato crece con un campo de solo lectura (`stock_bajo: boolean` en el tipo `Product`).

### ADR-009 — Estado de listas: volver a pedir al servidor y separar `loading`, `saving` y `error`
- **Fecha:** 2026-12-17
- **Estado:** aceptada
- **Contexto:** el store parchaba la lista en local tras crear o editar, lo que contradecía ADR-002: el orden no coincidía con el del backend, se ignoraban los filtros activos y renombrar una categoría dejaba el nombre viejo en la tabla. Además un único `loading`/`error` mezclaba la carga con las acciones, y las respuestas lentas podían pisar a las nuevas.
- **Opciones evaluadas:** (a) seguir parchando en local; (b) volver a pedir la lista tras cada cambio; (c) añadir una librería de datos del servidor (descartada: dependencia nueva).
- **Decisión:** (b), con `fetchProducts({ silent })` para no mostrar el esqueleto, estados `loading` (lista), `saving` (acciones) y `error` (solo carga), y un identificador de petición que descarta respuestas obsoletas. La búsqueda de texto espera 300 ms.
- **Consecuencias:** una petición extra por cada cambio a cambio de coherencia con el servidor. Los errores de acción los muestra quien los provoca (formulario o fila).

