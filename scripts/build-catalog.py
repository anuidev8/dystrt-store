"""Shopify product CSV -> data/catalog.json + public/products/*.webp (used until the Storefront API is connected).
Run from storefront/:  python3 scripts/build-catalog.py"""
import csv, html, json, re
from pathlib import Path
import numpy as np
from PIL import Image
K=Path(__file__).resolve().parents[2]; OUT=K/'storefront/public/products'; RAW=K/'design/v2/raw'
EX={'quiet-defiance','art-and-soul','no-signal','underground'}
MODEL={'distort-the-expected-tee':'p_distort','portrait-in-static-tee':'card_portrait','stay-underground-hoodie':'p_under','gothic-wordmark-tee':'p_gothic',
 'find-your-signal-tee':'card_rings','no-gods-no-signal-hoodie':'card_skull','signature-wordmark-tee':'card_mark','thorn-and-bloom-tee':'c_thorn','club-zip-hoodie':'banner_mark'}
ps={}
for r in csv.DictReader(open(K/'shopify-import/dystrt-products.csv')):
    h=r['Handle']
    if r['Title']:
        names=[r['Option1 Name'],r['Option2 Name']]; src=r['Image Src'].split('/')[-1]; tags=[t.strip() for t in r['Tags'].split(',')]
        body=[html.unescape(re.sub('<[^>]+>','',x)).strip() for x in r['Body (HTML)'].split('</p>')]
        flat=Image.open(K/'shopify-theme/assets'/src).convert('RGB'); flat.thumbnail((1400,1400)); flat.save(OUT/f'{h}-flat.webp',quality=84)
        imgs=[]
        if h in MODEL:
            i=Image.open(RAW/f'{MODEL[h]}.png').convert('RGB')
            if h=='club-zip-hoodie': i=i.crop((640,0,1216,768))
            if h=='thorn-and-bloom-tee': i=i.crop((138,30,758,857))
            i.save(OUT/f'{h}-model.webp',quality=86); imgs.append(dict(url=f'/products/{h}-model.webp',alt=f"{r['Title']} worn by a model",width=i.width,height=i.height))
        else: # no on-model photo yet: lead with the back of the garment, filled out to a 3:4 card
            s=Image.open(K/'shopify-theme/assets'/src).convert('RGB'); top=62 if s.width==1320 else 0
            a=np.asarray(s.crop((s.width//2+(4 if top else 0),top,s.width,s.height-(30 if top else 0)))); need=max(0,round(a.shape[1]*4/3)-a.shape[0])
            a=np.pad(a,((need//2,need-need//2),(0,0),(0,0)),mode='reflect' if h.startswith('no-one') else 'edge'); i=Image.fromarray(a); i.save(OUT/f'{h}-back.webp',quality=86)
            imgs.append(dict(url=f'/products/{h}-back.webp',alt=f"{r['Title']}, back",width=i.width,height=i.height))
        imgs.append(dict(url=f'/products/{h}-flat.webp',alt=r['Image Alt Text'] or r['Title'],width=flat.width,height=flat.height))
        ps[h]=dict(handle=h,title=r['Title'],type=r['Type'],description='\n'.join(x for x in body if x),expressions=[t for t in tags if t in EX],images=imgs,
            placeholderPrice='placeholder-price' in tags,price=None,options=[],variants=[],_n=[n for n in names if n])
    p=ps[h]; sel={n:v for n,v in zip(p['_n'],[r['Option1 Value'],r['Option2 Value']]) if v}
    if not sel: continue
    for n,v in sel.items():
        o=next((o for o in p['options'] if o['name']==n),None)
        if not o: o=dict(name=n,values=[]); p['options'].append(o)
        if v not in o['values']: o['values'].append(v)
    p['variants'].append(dict(id=r['Variant SKU'],title=' / '.join(sel.values()),available=True,price=None,options=sel))
for p in ps.values(): p.pop('_n')
json.dump(list(ps.values()),open(K/'storefront/data/catalog.json','w'),indent=1,ensure_ascii=False); print(len(ps),'products',sum(len(p['variants']) for p in ps.values()),'variants')
