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
