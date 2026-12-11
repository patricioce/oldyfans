# 2026-12-11: foto principal Black (Hose Water) y Navy (Hair Would Only Slow Me Down)

Aprobado por Patricio. Los JSON de esta carpeta son el estado ANTERIOR al cambio (orden de fotos, opciones y variantes).

| Producto | Foto 1ª antes → ahora | Orden de Color antes → ahora | Variante inicial |
|---|---|---|---|
| raised-on-hose-water | Charcoal → **Black** | White, Sport Grey, Military Green, Charcoal, Navy, Black → **Black**, White, Sport Grey, Military Green, Charcoal, Navy | White / S → **Black / S** |
| hair-would-only-slow-me-down | Military Green → **Navy** | White, Military Green, Charcoal, Navy, Black → **Navy**, White, Military Green, Charcoal, Black | White / S → **Navy / S** |

- Hecho con la Admin API GraphQL: `productReorderMedia` (foto del color a la posición 0) y `productOptionsReorder` (color primero en la opción Color).
- Sin cambios en precios (29.99 / 42.85), talles, ids de variantes ni Printify (verificado comparando las variantes antes/después).
- Verificado en oldyfans.store: la ficha abre en Black / Navy con esa foto; en las colecciones parenting y best-sellers las tarjetas muestran esa foto.
- Nota: Hair Would Only Slow Me Down tiene variantes White sin foto blanca (ya era así antes).
- Ojo: si Printify vuelve a publicar estos productos, puede pisar el orden de fotos.

## Cómo deshacer
- Admin de Shopify → Productos → el producto → arrastrar las fotos y los valores de Color al orden anterior (tabla de arriba).
- O por API: `productReorderMedia` y `productOptionsReorder` usando los ids y el orden de `raised-on-hose-water.json` / `hair-would-only-slow-me-down.json`.

---

# 2026-12-11 (después): borradas las variantes White de hair-would-only-slow-me-down

Pedido de Patricio: la versión blanca no existe, se cargó por error.
- Con `productVariantsBulkDelete` se borraron las 5 variantes White (S, M, L, XL, 2XL; no había White / 3XL). El producto pasó de 28 a 23 variantes y la opción Color quedó en Navy, Military Green, Charcoal, Black.
- El backup completo de las variantes antes de borrarlas (ids, SKU, precios, peso, metafields) está en `hair-would-only-slow-me-down_variantes-completas_antes-de-borrar-white.json`.
- Printify (producto 6a01cbea90dff148760486d1): ahí White ya no estaba habilitado (4 colores por talle), así que una republicación no debería volver a crearlo. En Printify no se tocó nada.
- Verificado en oldyfans.store: la ficha ya no ofrece White y abre en Navy / S.

Cómo deshacer: no hay "deshacer" automático. Habría que recrear las variantes White en Shopify con `productVariantsBulkCreate`, usando los datos del backup. Ojo: los ids y los SKU nuevos no van a coincidir con los de Printify.
