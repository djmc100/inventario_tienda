# Spec 001 — Inventario de tienda pequeña

## 1. Overview
Permitir a la persona encargada de una tienda pequeña registrar y consultar sus productos y categorías, y detectar de un vistazo qué productos tienen poco stock. Reemplaza el control en papel o en hojas sueltas.

## 2. User stories
- US1: Como encargado quiero ver todos mis productos con su precio y stock para saber qué tengo.
- US2: Como encargado quiero registrar un producto nuevo para mantener el inventario al día.
- US3: Como encargado quiero corregir los datos de un producto para arreglar errores o actualizar precio y stock.
- US4: Como encargado quiero eliminar un producto para quitar lo que ya no vendo.
- US5: Como encargado quiero organizar los productos por categorías para encontrarlos más rápido.
- US6: Como encargado quiero buscar y filtrar la lista para llegar a un producto sin recorrerlo todo.
- US7: Como encargado quiero ver los productos con poco stock para saber qué debo reponer.

## 3. Requisitos funcionales
- RF1: La pantalla principal lista los productos con nombre, SKU, precio, stock y categoría.
- RF2: Se puede crear un producto indicando nombre, SKU, precio, stock y categoría.
- RF3: Se puede editar cualquier dato de un producto existente.
- RF4: Se puede eliminar un producto, previa confirmación.
- RF5: Se pueden crear, renombrar y eliminar categorías.
- RF6: Se puede buscar productos por nombre o SKU.
- RF7: Se puede filtrar la lista por categoría.
- RF8: Se puede filtrar para ver solo productos con stock bajo (stock menor o igual a 5).
- RF9: Se rechazan datos inválidos: nombre vacío, precio negativo, stock negativo o no entero, SKU repetido. El mensaje explica el motivo.
- RF10: Mientras se cargan datos se indica que se está cargando; si la carga falla, se informa del error y se puede reintentar.

## 4. Requisitos no funcionales
- RNF1: La aplicación se puede usar en pantalla de móvil y de escritorio.
- RNF2: Los formularios se pueden completar y enviar usando solo el teclado.
- RNF3: Los mensajes de error están en español y son comprensibles para una persona no técnica.

## 5. Non-goals
- No hay inicio de sesión ni usuarios.
- No hay imágenes de productos.
- No hay ventas, facturación ni historial de movimientos de stock.
- No hay varias tiendas.
- No hay paginación, ordenamiento personalizado ni exportación.

## 6. Modelo de datos
**Category**: nombre (obligatorio, único).
**Product**: nombre (obligatorio), SKU (obligatorio, único), precio (decimal ≥ 0), stock (entero ≥ 0), categoría (obligatoria), fecha de creación y de última modificación.
Relación: una categoría tiene muchos productos; un producto pertenece a una categoría.

## 7. Criterios de aceptación
- AC1: Dado que existen productos, cuando abro la pantalla principal, entonces veo por cada uno su nombre, SKU, precio, stock y categoría.
- AC2: Dado que no existen productos, cuando abro la pantalla principal, entonces veo un mensaje de lista vacía y la opción de crear un producto.
- AC3: Dado el formulario con datos válidos, cuando lo envío, entonces el producto aparece en la lista sin recargar la página.
- AC4: Dado un precio negativo, cuando envío el formulario, entonces no se crea el producto y veo un mensaje que explica el motivo.
- AC5: Dado un stock negativo, cuando envío el formulario, entonces no se crea el producto y veo un mensaje que explica el motivo.
- AC6: Dado un SKU que ya existe, cuando envío el formulario, entonces no se crea el producto y veo un mensaje que explica el motivo.
- AC7: Dado un producto existente, cuando modifico sus datos y guardo, entonces la lista muestra los datos nuevos.
- AC8: Dado un producto, cuando pido eliminarlo y confirmo, entonces desaparece de la lista.
- AC9: Dado un producto, cuando pido eliminarlo y cancelo, entonces el producto sigue en la lista.
- AC10: Dado que escribo texto en el buscador, cuando coincide con el nombre o el SKU de algunos productos, entonces la lista muestra solo esos productos.
- AC11: Dado que elijo una categoría, cuando se aplica el filtro, entonces la lista muestra solo productos de esa categoría.
- AC12: Dado que activo "Stock bajo", cuando se aplica el filtro, entonces la lista muestra solo productos con stock menor o igual a 5.
- AC13: Dado que se están cargando los productos, cuando espero la respuesta, entonces veo un indicador de carga.
- AC14: Dado que la carga falla, cuando termina el intento, entonces veo un mensaje de error y un botón para reintentar.
- AC15: Dada una categoría con productos asociados, cuando intento eliminarla, entonces no se elimina y veo un mensaje que explica el motivo.

## 8. Preguntas abiertas
- [x] ¿El umbral de stock bajo (5) es fijo o debería poder cambiarse? → Fijo en 5 (plan D5).
- [x] ¿El SKU lo escribe la persona o se genera solo? → Lo escribe la persona (plan D6).
- [x] ¿Qué pasa al eliminar una categoría con productos: bloquear o dejar los productos sin categoría? → Se bloquea (plan D7, AC15).
- [x] ¿El precio necesita indicar moneda? → No: solo número con 2 decimales (plan D8).
