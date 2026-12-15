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
