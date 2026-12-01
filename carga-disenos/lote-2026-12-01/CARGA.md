# Lote 2026-12-01 — 3 diseños, productos NUEVOS, varias tintas

Colores nuevos: Dark Chocolate, Maroon, Purple, Stone Blue, Sage (identificados por el color de la remera en los mockups
contra el catálogo de Printify; Ice Grey confirmado contra el lote 2026-10-21).

- `disenos/<Diseño>/*.png`: recortados al dibujo (todas las tintas de un diseño con el mismo recorte).
- `lote.json`: título, colores, diseño general y diseño propio por color (`por_color`).
- Cada color de `por_color` lleva su propia área de impresión con su propia imagen subida (`--image-for "Color=archivo"`,
  opción nueva de `printify_new_product.py`, generaliza `--image-light`). El resto de los colores usa el diseño general.
- Mockups venían numerados; orden:
  - Well Sheeyit (1–8): Black, Navy, Dark Chocolate, Military Green, Charcoal, White, Sport Grey, Ice Grey.
  - Recreational Use y Out Of Office (1–12): Black, Navy, Dark Chocolate, Maroon, Military Green, Charcoal, Purple,
    Stone Blue, Sage, White, Sport Grey, Ice Grey.

## Comandos (desde `carga-disenos/kit`)
```
bash ../lote-2026-12-01/cargar.sh "Out Of Office"            # simulación; agregar --create para crear
python3 scripts/publicar_existente.py --printify-id <id> --mockups "../lote-2026-12-01/mockups/Out Of Office" --apply
```
