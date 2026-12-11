# 2026-12-11: ocultar la tira de miniaturas en la ficha de producto

- Tema publicado (role "main", confirmado por API): **188814426157 "Cart Mobile Fix - 21 Oct 2026"**. El id del README (187945418797) NO es el publicado.
- Archivo modificado: `templates/product.json` (es la única plantilla de producto, así que aplica a todos los productos).
- Cambio: en `sections.main` se agregó
  ```json
  "custom_css": ["media-gallery slideshow-controls[thumbnails] {display: none !important;}"]
  ```
  Es CSS de la sección: Shopify lo limita a la sección de información del producto. No se tocó Liquid ni otros temas, ni las muestras de color de las colecciones.
- Efecto: se oculta la fila de controles de la galería (miniaturas + flechas). La foto grande sigue cambiando al elegir color y se puede deslizar (scroll-snap).
- Verificado en oldyfans.store/products/raised-on-hose-water (antes hose-water-t-shirt, redirige): controles `display:none`, alto 0, en escritorio y móvil; cambiar a Sport Grey cambia la foto; el deslizamiento en móvil pasa a la 2ª foto.

## Cómo deshacer
1. Shopify Admin → Tienda online → Temas → tema publicado → Personalizar → Plantilla de producto → sección "Información del producto" → "CSS personalizado": borrar la línea. O bien
2. Por API: volver a subir `templates/product.json` de esta carpeta (es la copia previa al cambio) con `PUT /admin/api/2024-10/themes/188814426157/assets.json`.
