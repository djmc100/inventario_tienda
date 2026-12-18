# Verificación 001 — Inventario de tienda pequeña

> **Estado: PENDIENTE DE EJECUTAR.** Este documento reemplaza al de 2026-12-16 (conservado en `001-inventario.verify.2026-12-16.md`) porque el código cambió en la ronda T12–T17. Nada de lo que sigue está marcado como verificado hasta que se ejecuten los comandos y se guarden las evidencias en `docs/evidencias/`. Marca cada casilla solo cuando lo hayas comprobado tú.

## Comandos
| Comando | Resultado | Evidencia |
|---|---|---|
| `python manage.py makemigrations --check --dry-run` (backend/) | ☐ sin cambios pendientes | `backend-check.txt` |
| `python manage.py migrate` (backend/) | ☐ | |
| `python manage.py test -v 2` (backend/) | ☐ todas OK | `backend-test.txt` |
| `npx tsc --noEmit` (frontend/) | ☐ sin errores | `frontend-tsc.txt` |
| `npm run lint` (frontend/) | ☐ sin advertencias | `frontend-lint.txt` |
| `npm run build` (frontend/) | ☐ | |

## Criterios de aceptación
Prueba automática = nombre de la prueba en `backend/inventory/tests.py`. «Manual» = recorrer la UI y guardar captura.

| AC | Prueba automática | Manual (UI) | Verificado |
|---|---|---|---|
| AC1 | `ProductAPITest.test_listar_productos_con_los_campos_esperados` | Captura de la lista | ☐ |
| AC2 | — | Sin productos: mensaje y botón de crear | ☐ |
| AC3 | `ProductAPITest.test_crear_producto` | Producto nuevo aparece sin recargar | ☐ |
| AC4 | `test_crear_con_precio_negativo_no_crea_nada`, `ProductSerializerTest.test_precio_negativo` | Mensaje bajo el campo | ☐ |
| AC5 | `test_crear_con_stock_negativo_no_crea_nada`, `ProductSerializerTest.test_stock_negativo` | Mensaje bajo el campo | ☐ |
| AC6 | `test_crear_con_sku_repetido_no_crea_nada`, `ProductSerializerTest.test_sku_repetido` | Mensaje bajo el campo | ☐ |
| AC7 | `test_editar_producto_conservando_su_sku` | Editar y ver datos nuevos; probar Editar A → Editar B sin cerrar | ☐ |
| AC8 | `test_eliminar_producto` | Confirmar el borrado | ☐ |
| AC9 | — | Cancelar el borrado | ☐ |
| AC10 | `test_buscar_por_nombre_sin_distinguir_mayusculas`, `test_buscar_por_sku` | Escribir en el buscador | ☐ |
| AC11 | `test_filtrar_por_categoria` | Elegir categoría | ☐ |
| AC12 | `test_stock_bajo_incluye_el_limite_y_excluye_lo_siguiente` | Activar «Solo stock bajo» | ☐ |
| AC13 | — | Esqueleto de carga (red lenta en DevTools) | ☐ |
| AC14 | — | Backend apagado: mensaje en español y «Reintentar» | ☐ |
| AC15 | `test_eliminar_categoria_con_productos_responde_409_y_no_borra_nada`, `ProductModelTest.test_no_se_puede_borrar_una_categoria_con_productos` | Mensaje y la lista de categorías sigue visible | ☐ |

## Requisitos no funcionales (manual)
| RNF | Comprobación | Verificado |
|---|---|---|
| RNF1 | Usable en ancho de móvil (DevTools); Editar/Eliminar de categorías visibles sin hover | ☐ |
| RNF2 | Formularios completables con teclado; Editar/Eliminar alcanzables con Tab | ☐ |
| RNF3 | Todos los mensajes de error en español (incluido el de backend apagado) | ☐ |

## Contrato backend ↔ frontend
Revisado **leyendo** `backend/inventory/serializers.py` y `frontend/src/types/index.ts`; falta confirmarlo contra el JSON real (`curl http://localhost:8000/api/products/`).

| Campo | Backend (DRF) | Frontend (TS) | Coincide |
|---|---|---|---|
| id | entero | `number` | ✔ (por lectura) |
| nombre, sku | texto | `string` | ✔ (por lectura) |
| precio | decimal → string `"10.00"` | `string` | ✔ (por lectura) |
| stock | entero | `number` | ✔ (por lectura) |
| stock_bajo | booleano, solo lectura | `boolean` | ✔ (por lectura) |
| categoria | id (entero) | `number` | ✔ (por lectura) |
| categoria_nombre | texto, solo lectura | `string` | ✔ (por lectura) |
| fecha_creacion, fecha_actualizacion | fecha ISO | `string` | ✔ (por lectura) |

## Resultado
☐ Todos los AC verificados. ☐ Pendientes: (anota aquí lo que falle y qué hiciste).
