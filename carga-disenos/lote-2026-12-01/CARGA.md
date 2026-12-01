# Lote 2026-12-01 — 4 diseños, productos NUEVOS, varias tintas por color

Primer lote con más de dos tintas: cada color de remera lleva la tinta que muestra su mockup.
- `disenos/<Diseño>/<tinta>.png`: recortados al dibujo (venían en lienzo de 5000x5000).
- `lote.json`: título, colores, `general` (la tinta que va en el área general) y `por_color` (colores con tinta propia).
  Cada color de `por_color` lleva **su propia área** y su propia imagen subida (como Black/Navy con la clara).
- `mockups/<Diseño>/<Diseño> - <Color>.jpg`: mockups de Patricio (achicados a 2500 px). Venían numerados:
  12 colores: 1 Black, 2 Navy, 3 Dark Chocolate, 4 Maroon, 5 Military Green, 6 Charcoal, 7 Purple, 8 Stone Blue,
  9 Sage, 10 White, 11 Sport Grey, 12 Ice Grey. A YOU problem (9): 1–6 igual, 7 White, 8 Sport Grey, 9 Ice Grey.
- Títulos: nombre de carpeta + " T-Shirt" (elegido por Patricio; ya existían "Feral T-Shirt",
  "A You Problem T-Shirt" y "Sounds Like A You Problem T-Shirt", que no se tocaron).

## Tintas por color
| Diseño | general | por color |
|---|---|---|
| A YOU problem | negra (Charcoal, Military Green, Sport Grey, White) | Black blanca · Navy/Dark Chocolate/Maroon amarilla · Ice Grey azul |
| Call Me Boomer Again | dorada (Navy, Dark Chocolate, Maroon, Military Green, Purple) | Black/Stone Blue blanca · Charcoal/White/Sport Grey negra · Sage/Ice Grey coral |
| Feral 2 | coral (Navy, Purple, Stone Blue, Ice Grey) | Black/Charcoal crema · Dark Chocolate/Military Green/Sage amarilla · Maroon celeste · White/Sport Grey negra |
| Just A Number | blanca (Black, Navy, Dark Chocolate, Maroon, Charcoal, Purple) | Military Green/White/Sport Grey negra · Stone Blue/Sage coral · Ice Grey bordo |

## Comandos (desde `carga-disenos/kit`)
```
python3 scripts/cargar_lote.py ../lote-2026-12-01            # simulación; agregar --create para crear
python3 scripts/printify_new_product.py --fix-areas <id> --light-colors "<colores de por_color>" [--apply]
python3 scripts/publicar_existente.py --printify-id <id> --mockups "../lote-2026-12-01/mockups/<Diseño>" --apply
```
