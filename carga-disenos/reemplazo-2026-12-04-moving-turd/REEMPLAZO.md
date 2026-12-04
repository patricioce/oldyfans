# Reemplazo de diseño: Moving Turd T-Shirt (2026-12-04)

Producto existente (no se creó uno nuevo):
- Printify `6a18b41c3144b1f75e0f158f` — https://printify.com/app/editor/6a18b41c3144b1f75e0f158f
- Shopify `15112872296493` — handle `moving-turd-t-shirt`

## Qué se hizo
1. Printify: se subieron `disenos/Moving Turd/oscura.png` y `clara.png` y se reemplazaron las imágenes del frente
   en las 5 áreas, manteniendo la posición y escala que ya tenían (x=0.5, y≈0.443, scale≈1.0117).
   - Oscura (tinta negra): White, Sport Grey, Ice Grey.
   - Clara (tinta blanca, un área por color): Black, Navy, Charcoal, Military Green.
   - La oscura nueva resultó idéntica píxel a píxel a la anterior (Printify devolvió el mismo id de imagen).
   - Estado anterior guardado en `backup-printify-antes.json`.
2. Shopify tenía solo 4 colores (Black, Navy, Charcoal, Military Green) aunque Printify tenía 7 habilitados.
   Se republicó desde Printify sin fotos (los dos primeros pedidos no sincronizaron; el tercero, a las 12:29 UTC,
   sí). Shopify quedó con 41 variantes (7 colores), se reemplazaron las fotos por los 7 mockups de
   `mockups/Moving Turd/` (uno por color, asignado a sus variantes; orden Black, Navy, Military Green, Charcoal,
   White, Sport Grey, Ice Grey) y quedó price 29.99 / compare_at 42.85 y Vendor OldyFans
   (`repair_products.py --handle moving-turd-t-shirt`: "Nada para corregir"). El producto sigue ACTIVO.
