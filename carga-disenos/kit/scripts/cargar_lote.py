#!/usr/bin/env python3
"""Corre printify_new_product.py para cada diseno de un lote con varias tintas (lote.json con general + por_color).
Uso (desde carga-disenos/kit): python3 scripts/cargar_lote.py ../lote-XXXX [--create]"""
import json,subprocess,sys
D=sys.argv[1]; lote=json.load(open(f'{D}/lote.json'))
extra=sys.argv[2:]
for n,c in lote.items():
    cmd=['python3','scripts/printify_new_product.py','--image',f'{D}/disenos/{n}/{c["general"]}','--title',c['titulo'] or n+' T-Shirt','--colors',','.join(c['colores'])]
    for col,img in c['por_color'].items(): cmd+=['--color-image',f'{col}={D}/disenos/{n}/{img}']
    print('=====',n); sys.stdout.flush(); subprocess.run(cmd+extra)
