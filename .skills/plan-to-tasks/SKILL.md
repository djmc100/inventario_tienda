---
name: plan-to-tasks
description: Descompone un plan técnico (specs/NNN-slug.plan.md) en tareas atómicas y verificables (specs/NNN-slug.tasks.md), con dependencias y cobertura de cada AC. Úsala cuando el usuario pida "crear las tareas" de una spec con plan aprobado.
version: 1.0.0
tags: [sdd, tasks, planning]
---

# Skill: plan-to-tasks

## Cuándo usar
Cuando el plan de una spec ya está aprobado y falta convertirlo en pasos ejecutables.

## Procedimiento
1. Lee la spec y el plan. Lista los AC.
2. Crea tareas T1, T2... entre 5 y 12, cada una atómica (pocos archivos) y con este formato:
   - Archivos: rutas exactas
   - Dependencias: tareas previas (si hay)
   - Verificación: comando o comprobación concreta (`python manage.py test`, `npx tsc --noEmit`, pasos manuales)
   - Cubre: RF y AC
3. Ordena: modelo y API del backend primero, luego tipos y cliente en `lib/api/`, luego store y componentes.
4. Genera una tabla AC → tarea que lo cubre.
5. Si un AC no tiene verificación automática, dilo y describe la verificación manual paso a paso.
6. Guarda en `specs/NNN-slug.tasks.md` usando `specs/_template.tasks.md`.

## Reglas
- NO escribas código ni modifiques la spec o el plan.
- Cada AC debe quedar cubierto por al menos una tarea; si no, repórtalo.
- Una tarea que toque más de ~4 archivos debe dividirse.
