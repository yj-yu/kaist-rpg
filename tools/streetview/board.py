import json,os,html,sys
# usage: python3 board.py observations.json game_dir out_dir
from PIL import Image,ImageDraw
OBS,GAME,O=sys.argv[1:4]
os.makedirs(O+'/img',exist_ok=True)
obs=json.load(open(OBS))
cards=[]
for r in obs:
    real=r['source']['image']; base=os.path.basename(real)
    game=GAME+'/'+base.replace('.jpg','_game.jpg')
    if not os.path.exists(game): continue
    a=Image.open(real).convert('RGB').resize((640,360)); b=Image.open(game).convert('RGB').resize((640,360))
    c=Image.new('RGB',(1280,360)); c.paste(a,(0,0)); c.paste(b,(640,0))
    d=ImageDraw.Draw(c); d.rectangle((0,0,150,22),fill=(0,0,0)); d.text((6,5),'NAVER '+r['source']['photodate'][:10],fill=(255,255,255))
    d.rectangle((640,0,700,22),fill=(0,0,0)); d.text((646,5),'GAME',fill=(255,255,255))
    out=f"img/{r['osm']}.jpg"; c.save(O+'/'+out,quality=80)
    cards.append((r,out))
order={'clear':0,'partial':1,'hidden':2}
cards.sort(key=lambda x:(order[x[0]['visible']],-(x[0].get('floors') or 0)))
h=['<!doctype html><meta charset=utf-8><title>대전 거리뷰 대조판</title><style>body{font:14px system-ui;margin:16px;background:#f3f4f1}div.c{background:#fff;margin:0 0 18px;padding:8px;border-radius:8px}img{width:100%;max-width:1280px}code{font-size:12px}</style>',
   f'<h1>대전 거리뷰 대조판 ({len(cards)}곳)</h1><p>왼쪽 네이버 거리뷰(촬영일 표기), 오른쪽 같은 좌표와 방향의 게임 화면. 관찰 기록은 observations/observations.json.</p>']
for r,out in cards:
    w=r.get('wall') or {}; g=r.get('glass') or {}
    sw=lambda x: f'<span style="display:inline-block;width:14px;height:14px;background:{x};border:1px solid #888;vertical-align:middle"></span> {x}' if x else '-'
    h.append(f"<div class=c><b>{html.escape(r['name'] or r['osm'])}</b> <code>{r['osm']}</code> [{r['visible']}] 층 {r.get('floors')} {r.get('kind')} | 벽 {sw(w.get('hex'))} {w.get('material')} | 유리 {sw(g.get('hex'))} {g.get('share')} | 창 {r.get('windows')} | 1층 {r.get('ground_floor')}<br><img loading=lazy src='{out}'><br><small>{html.escape(str(r.get('notes') or ''))} / 거리: {html.escape(str(r.get('street') or ''))}</small></div>")
open(O+'/index.html','w').write('\n'.join(h)); print(len(cards))
