---
name: spec-to-plan
description: Traduce una spec aprobada de specs/NNN-slug.md en un plan técnico (specs/NNN-slug.plan.md) para Django REST + Next.js, con decisiones, contrato de API, archivos a tocar, riesgos y preguntas abiertas resueltas. Úsala cuando el usuario pida "crear el plan" de una spec, antes de escribir código.
version: 1.0.0
tags: [sdd, plan, architecture, django, nextjs]
---

# Skill: spec-to-plan

## Cuándo usar
Después de que una spec esté aprobada por el humano y antes de generar tareas o código. No la uses para redactar o corregir la spec.

## Procedimiento
1. Lee la spec completa y enumera sus RF y AC.
2. Lee `AGENTS.md` y `DECISIONS.md` para no contradecir convenciones ni ADR previos.
3. Si ya existe código en `backend/` o `frontend/`, inspecciónalo (modelos, serializers, stores, tipos) y cita rutas reales. Si aún no existe, dilo en el plan; no inventes archivos existentes.
4. Define el contrato de API (rutas, métodos, parámetros de filtro, formato de errores) y los tipos TS que lo reflejan.
5. Para cada RF/AC decide qué archivos crear o modificar, en `backend/` y en `frontend/`.
6. Lista dependencias nuevas con justificación (o "Ninguna").
7. Lista al menos 2 riesgos técnicos con su mitigación.
8. Resuelve cada pregunta abierta de la spec, o escálala al humano si requiere decisión de producto.
9. Marca las decisiones estructurales como candidatas a ADR.
10. Guarda en `specs/NNN-slug.plan.md` usando `specs/_template.plan.md`.

## Reglas
- NO escribas código fuente: solo nombres y responsabilidades.
- NO modifiques la spec; si detectas problemas, repórtalos aparte.
- Enumera las decisiones como D1, D2... para trazabilidad.
