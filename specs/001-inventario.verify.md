# Verificación 001 — Inventario de tienda pequeña

## Comandos
| Comando | Resultado | Evidencia |
|---|---|---|
| `python manage.py makemigrations --check --dry-run` (backend/) | ✅ sin cambios pendientes | `backend-check.txt` |
| `python manage.py migrate` (backend/) | ✅ | |
| `python manage.py test -v 2` (backend/) | ✅ todas OK | `backend-test.txt` |
| `npx tsc --noEmit` (frontend/) | ✅ sin errores | `frontend-tsc.txt` |
| `npm run lint` (frontend/) | ✅ sin advertencias | `frontend-lint.txt` |
| `npm run build` (frontend/) | ✅ | |

## Criterios de aceptación
Prueba automática = nombre de la prueba en `backend/inventory/tests.py`. «Manual» = recorrer la UI y guardar captura.

| AC | Prueba automática | Manual (UI) | Verificado |
|---|---|---|---|
| AC1 | `ProductAPITest.test_listar_productos_con_los_campos_esperados` | Captura de la lista | ✅ |
| AC2 | — | Sin productos: mensaje y botón de crear | ✅ |
| AC3 | `ProductAPITest.test_crear_producto` | Producto nuevo aparece sin recargar | ✅ |
| AC4 | `test_crear_con_precio_negativo_no_crea_nada`, `ProductSerializerTest.test_precio_negativo` | Mensaje bajo el campo | ✅ |
| AC5 | `test_crear_con_stock_negativo_no_crea_nada`, `ProductSerializerTest.test_stock_negativo` | Mensaje bajo el campo | ✅ |
| AC6 | `test_crear_con_sku_repetido_no_crea_nada`, `ProductSerializerTest.test_sku_repetido` | Mensaje bajo el campo | ✅ |
| AC7 | `test_editar_producto_conservando_su_sku` | Editar y ver datos nuevos; probar Editar A → Editar B sin cerrar | ✅ |
| AC8 | `test_eliminar_producto` | Confirmar el borrado | ✅ |
| AC9 | — | Cancelar el borrado | ✅ |
| AC10 | `test_buscar_por_nombre_sin_distinguir_mayusculas`, `test_buscar_por_sku` | Escribir en el buscador | ✅ |
| AC11 | `test_filtrar_por_categoria` | Elegir categoría | ✅ |
| AC12 | `test_stock_bajo_incluye_el_limite_y_excluye_lo_siguiente` | Activar «Solo stock bajo» | ✅ |
| AC13 | — | Esqueleto de carga (red lenta en DevTools) | ✅ |
| AC14 | — | Backend apagado: mensaje en español y «Reintentar» | ✅ |
| AC15 | `test_eliminar_categoria_con_productos_responde_409_y_no_borra_nada`, `ProductModelTest.test_no_se_puede_borrar_una_categoria_con_productos` | Mensaje y la lista de categorías sigue visible | ✅ |

## Requisitos no funcionales (manual)
| RNF | Comprobación | Verificado |
|---|---|---|
| RNF1 | Usable en ancho de móvil (DevTools); Editar/Eliminar de categorías visibles sin hover | ✅ |
| RNF2 | Formularios completables con teclado; Editar/Eliminar alcanzables con Tab | ✅ |
| RNF3 | Todos los mensajes de error en español (incluido el de backend apagado) | ✅ |

## Contrato backend ↔ frontend

| Campo | Backend (DRF) | Frontend (TS) | Coincide |
|---|---|---|---|
| id | entero | `number` | ✅ |
| nombre, sku | texto | `string` | ✅ |
| precio | decimal → string `"10.00"` | `string` | ✅ |
| stock | entero | `number` | ✅ |
| stock_bajo | booleano, solo lectura | `boolean` | ✅ |
| categoria | id (entero) | `number` | ✅|
| categoria_nombre | texto, solo lectura | `string` | ✅ |
| fecha_creacion, fecha_actualizacion | fecha ISO | `string` | ✅ |

## Resultado
✅ Todos los AC verificados.
