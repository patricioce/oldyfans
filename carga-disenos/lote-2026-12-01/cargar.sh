#!/bin/bash
# Uso (desde carga-disenos/kit): bash ../lote-2026-12-01/cargar.sh "<Diseño>" [--create]
D=../lote-2026-12-01; N="$1"; shift
ARGS=$(python3 -I - "$D/lote.json" "$N" "$D/disenos/$N" <<'PY'
import json,sys,shlex
l=json.load(open(sys.argv[1]))[sys.argv[2]]; d=sys.argv[3]
a=["--image",f"{d}/{l['general']}","--title",l["titulo"],"--colors",",".join(l["colores"])]
for c,f in l["por_color"].items(): a+=["--image-for",f"{c}={d}/{f}"]
print(" ".join(shlex.quote(x) for x in a))
PY
)
eval python3 scripts/printify_new_product.py $ARGS "$@"
