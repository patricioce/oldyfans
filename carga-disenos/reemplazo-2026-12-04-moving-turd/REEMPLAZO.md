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
2. Shopify tiene solo 4 colores (Black, Navy, Charcoal, Military Green) aunque Printify tiene 7 habilitados.
   Se pidió republicar desde Printify (sin fotos) dos veces (11:55 y 12:08 UTC-0 del 2026-12-04): la API respondió OK,
   pero en 30 min Printify no tocó el producto en Shopify (sigue con 23 variantes y las 4 fotos viejas).
   PENDIENTE: revisar en Printify por qué no publica; cuando Shopify tenga los 7 colores, cargar los mockups con
   `python3 scripts/shopify_mockups.py --printify-id 6a18b41c3144b1f75e0f158f --dir "<este lote>/mockups/Moving Turd" --apply --replace --keep-status --order "Black,Navy,Military Green,Charcoal,White,Sport Grey,Ice Grey"`
   y después `repair_products.py --handle moving-turd-t-shirt`.
