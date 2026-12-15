---
name: verify-ac
description: Comprueba que el código actual cumple cada criterio de aceptación de una spec y que el contrato backend-frontend es coherente; genera specs/NNN-slug.verify.md con evidencia por AC. Úsala antes de cerrar una spec o cuando se pida verificar los AC. Solo audita; no corrige.
version: 1.0.0
tags: [sdd, verification, qa]
---

# Skill: verify-ac

## Cuándo usar
Antes de dar por terminada una spec, o para auditar que una funcionalidad ya hecha sigue cumpliendo su contrato.

## Procedimiento
1. Lee `specs/NNN-slug.md` y extrae todos los AC.
2. Para cada AC busca evidencia en `backend/` y `frontend/` (archivo:línea de la prueba o del código relevante).
3. Ejecuta `python manage.py test` (en `backend/`) y `npx tsc --noEmit` y `npm run lint` (en `frontend/`). Registra los resultados.
4. Si un AC no tiene prueba automática, márcalo como "verificación manual pendiente" y describe los pasos.
5. Contrato: compara los campos de cada serializer (`backend/inventory/serializers.py`) con los tipos de `frontend/src/types/` y lista las diferencias (campo, backend, frontend).
6. Genera `specs/NNN-slug.verify.md` con la tabla AC → estado → evidencia, el resultado de los comandos y las diferencias de contrato.
7. Si algún AC no está cubierto, NO declares éxito: lístalo al final.

## Reglas
- NO modifiques código. Solo lees y ejecutas lo existente.
- NO inventes evidencia. Si no la encuentras, dilo.
- Los comandos de verificación no deben ser destructivos.
