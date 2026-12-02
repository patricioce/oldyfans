import json,re,html,collections
P={p['handle']:p for p in json.load(open('site/all.json'))}
order=json.load(open('sheets/order.json'))
notes={int(l.split('|',1)[0]):l.split('|',1)[1].strip() for l in open('sheets/notes.txt') if l.strip()}
kws={}
for l in open('sheets/kw.txt'):
    i,k,a=l.rstrip('\n').split('|'); kws[int(i)]=(k,a)
OVR={int(l.split('|',1)[0]):l.rstrip('\n').split('|',1)[1] for l in open('sheets/vis_override.txt') if l.strip()}
TITLE_FIX={'a-tomorrow-problem-t-shirt':'A Tomorrow Problem'}
FLAGS={
 'wll-seasoned-t-shirt':'DUPLICADO de well-seasoned-t-shirt (mismo diseño). Recomiendo archivar este y redirigir.',
 'well-seasoned-t-shirt':'Tiene un duplicado: wll-seasoned-t-shirt.',
 'a-tomorrow-problem-t-shirt':'Título actual "A You Problem T-Shirt" no coincide con el diseño ("Sounds like a tomorrow problem"). En los textos usé "A Tomorrow Problem"; falta cambiar el título.',
 'schrute-farms-t-shirt':'Referencia a la serie The Office (marca de terceros): revisar riesgo de propiedad intelectual.',
}
def art(w):
    return 'an' if re.match(r'(?i)^([aeio]|8|80|867|11|18)',w) and not w.lower().startswith('one') else 'a'
def parse(n):
    qs=re.findall(r'"([^"]+)"',n)
    vis=re.sub(r'"[^"]+"','',n).strip(' -,:')
    vis=re.sub(r'\(NOTE.*?\)','',vis).strip()
    vis=re.sub(r'\s+',' ',vis)
    q=' / '.join(x.strip() for x in qs)
    return q,vis
def clean_vis(v):
    v=v.replace('(duplicate of 394)','').strip()
    v=re.sub(r'^(with|and)\s+','',v).replace('/',' and ')
    return v
SPECS='''<ul>
<li>Gildan Softstyle® 64000 unisex tee with a classic crew neck</li>
<li>100% ring-spun cotton on most colors; Sport Grey and heather colors are cotton/polyester blends</li>
<li>Lightweight, soft fabric</li>
<li>Runs true to size: check the size guide before ordering</li>
<li>Printed to order in the USA</li>
</ul>'''
P2=[
 'It is {a} {kw} for {angle}, and an easy gift for birthdays and holidays.',
 'This {kw} was made for {angle}.',
 '{A} {kw} for {angle}, from OldyFans: graphic tees for the generation that turned out fine. Mostly.',
 'Made for {angle}, this {kw} is an easy pick for a birthday or a regular Tuesday.',
]
rows=[];alts=[]
for i,h in enumerate(order):
    p=P[h]; title=p['title'].strip()
    name=TITLE_FIX.get(h, re.sub(r'\s*T-Shirt$','',title))
    q,vis=parse(notes[i]); vis=clean_vis(vis)
    kw,angle=kws[i]
    TYPO=r'^((retro|bold|distressed|minimal|red|yellow|neon|groovy|pink|orange|repeated|retro yellow|retro yellow-orange|retro pink|retro rainbow|retro yellow-orange)\s*)*(text|typography|script|serif text|lettering|stencil|pixel text|glitch text|sign|retro text|typewriter|text with.*)?$'
    if re.match(TYPO,vis.lower()) or vis.lower() in ('typewriter text','retro serif text','dos screen','minimal computer text','retro typography','ransom-note lettering','maze lettering','bottle-shaped text','repeated retro rainbow text','distressed script','retro script','retro groovy text','red circle','with lipstick kiss','red retro text'):
        vis=''
    subj=('' if re.match(r'(?i)^(a|an|the)\s',name) else 'The ')+name+' T-Shirt'
    qq=q if re.search(r'[.!?…]$',q) else q+'.'
    vp=(OVR[i] if i in OVR else (f'{art(vis)} {vis}' if vis else ''))
    if q and vp:
        p1=f'{subj} pairs {vp} with the line “{qq}”'
    elif q:
        p1=f'{subj} reads “{qq}”'
    else:
        p1=f'{subj} features {vp}.'
    t=P2[i%4]; a=art(kw)
    p2=t.format(a=a,A=a.capitalize(),kw=kw,angle=angle)
    p3='Every shirt is printed to order in the USA on a soft, lightweight Gildan Softstyle 64000 tee.'
    body=f'<p>{html.escape(p1,quote=False)} {html.escape(p2,quote=False)}</p>'
    text=f'{p1} {p2}'
    # meta
    qs=q if q and len(q)<=70 else ''
    cands=[]
    if qs:
        qd=qs if re.search(r'[.!?…]$',qs) else qs+'.'
        cands+= [f'“{qd}” {a.capitalize()} {kw} for {angle}. Soft Gildan tee printed in the USA. Free shipping on 2+ tees.',
                 f'“{qd}” {a.capitalize()} {kw} for {angle}. Soft Gildan tee printed in the USA.',
                 f'“{qd}” {a.capitalize()} {kw} for {angle}.']
    cands+=[f'{name} T-Shirt: {a} {kw} for {angle}. Soft Gildan tee printed in the USA. Free shipping on 2+ tees.',
            f'{name} T-Shirt: {a} {kw} for {angle}. Soft Gildan tee printed in the USA.',
            f'{name} T-Shirt: {a} {kw} for {angle}.',
            f'{name} T-Shirt: {a} {kw}. Soft Gildan tee printed in the USA.']
    meta=next(c for c in cands if len(c)<=155)
    # alt texts
    img_color={}
    for v in p['variants']:
        fi=v.get('featured_image')
        if fi:
            col=next((o for o in [v['option1'],v['option2']] if o and o not in('XS','S','M','L','XL','2XL','3XL','4XL','5XL')),None)
            img_color.setdefault(fi['id'],col)
    qa=q if q and len(q)<=60 else ''
    for im in p['images']:
        col=img_color.get(im['id'])
        if not col:
            m=re.search(r'_-_([A-Za-z_]+?)(?:_[0-9a-f]{8}-|\.)',im['src'].split('/')[-1])
            if m: col=m.group(1).replace('_',' ')
        base=f'{name} t-shirt'+(f' in {col}' if col else '')
        alt=base+(f': “{qa}” graphic tee by OldyFans' if qa else ' by OldyFans')
        alts.append(dict(handle=h,position=im['position'],image_id=im['id'],src=im['src'].split('?')[0],color=col or '',alt=alt))
    rows.append(dict(handle=h,url=f'https://oldyfans.store/products/{h}',title=title,design=notes[i],kw=kw,angle=angle,meta=meta,meta_len=len(meta),text=text,body=body,n_images=len(p['images']),flag=FLAGS.get(h,'')))
json.dump(dict(rows=rows,alts=alts),open('sheets/content.json','w'),ensure_ascii=False)
print(len(rows),len(alts),'imgs; sin color:',sum(1 for a in alts if not a['color']))
print('meta len max',max(r['meta_len'] for r in rows),'min',min(r['meta_len'] for r in rows))
print('metas duplicadas',len(rows)-len({r['meta'] for r in rows}))
for i in (0,13,61,143,262,375,417): r=rows[i]; print('\n#',r['handle'],'\nMETA:',r['meta'],'\nTEXT:',r['text'])
