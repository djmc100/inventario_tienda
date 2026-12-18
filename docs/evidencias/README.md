# Evidencias de verificación

Guarda aquí las capturas y salidas de comandos que respaldan `specs/001-inventario.verify.md`.
Nombra cada archivo con el AC o comando que prueba (por ejemplo `AC03-crear-producto.png`).

## Salidas de comandos
| Archivo | Comando | Hecho |
|---|---|---|
| `backend-test.txt` | `python manage.py test -v 2` (desde `backend/`) | ☐ |
| `backend-check.txt` | `python manage.py check` y `python manage.py makemigrations --check --dry-run` | ☐ |
| `frontend-tsc.txt` | `npx tsc --noEmit` (desde `frontend/`) | ☐ |
| `frontend-lint.txt` | `npm run lint` | ☐ |

## Capturas por criterio de aceptación (UI)
| Archivo | Qué debe verse | Hecho |
|---|---|---|
| `AC01-lista.png` | Lista con nombre, SKU, precio, stock y categoría | ☐ |
| `AC02-lista-vacia.png` | Mensaje de lista vacía y botón de crear | ☐ |
| `AC03-crear.png` | Producto nuevo en la lista sin recargar | ☐ |
| `AC04-AC06-errores.png` | Mensajes de precio negativo, stock negativo y SKU repetido | ☐ |
| `AC07-editar.png` | Datos actualizados tras editar | ☐ |
| `AC08-AC09-eliminar.png` | Confirmación de borrado (confirmar y cancelar) | ☐ |
| `AC10-busqueda.png` | Lista filtrada por nombre o SKU | ☐ |
| `AC11-categoria.png` | Lista filtrada por categoría | ☐ |
| `AC12-stock-bajo.png` | Solo productos con stock ≤ 5 | ☐ |
| `AC13-carga.png` | Esqueleto de carga (puedes ralentizar la red en DevTools) | ☐ |
| `AC14-error.png` | Backend apagado: mensaje en español y botón «Reintentar» | ☐ |
| `AC15-categoria-con-productos.png` | Mensaje al intentar borrar una categoría con productos (la lista sigue visible) | ☐ |

Comprobaciones extra de esta ronda: editar un producto A y, sin cerrar el formulario, pulsar Editar en B (el formulario debe mostrar los datos de B); renombrar una categoría y ver el nombre nuevo en la tabla sin recargar.
