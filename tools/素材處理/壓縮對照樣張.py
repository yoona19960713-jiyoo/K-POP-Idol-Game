import io, os
from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',26); FB=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',30)
A='/home/claude/work/new/www/assets/'
def disp(im):
  s=max(2340/im.width,1080/im.height); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
  x=(im.width-2340)//2; y=(im.height-1080)//2; return im.crop((x,y,x+2340,y+1080))
def block(rel,box,zb,title,q=82):
  p=A+rel; im=Image.open(p).convert('RGB'); s0=os.path.getsize(p)
  b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); s1=b.tell(); b.seek(0); im2=Image.open(b).convert('RGB')
  d0,d1=disp(im),disp(im2); x,y,w,h=box; zx,zy,zw,zh=zb
  import numpy as np
  g0=np.asarray(d0.convert('L'),dtype=np.float32); diff=np.abs(np.asarray(d0,dtype=np.float32)-np.asarray(d1,dtype=np.float32)).sum(2)
  best=None
  for yy in range(y,y+h-zh,40):
    for xx in range(x,x+w-zw,40):
      v=diff[yy:yy+zh,xx:xx+zw].mean()
      if best is None or v>best[0]: best=(v,xx,yy)
  zx,zy=best[1],best[2]   # 自動挑差別最大的一塊(最嚴格的對照)
  W=540; H1=round(h*W/w); H2=round(zh*W/zw)
  out=Image.new('RGB',(W*2+30,110+H1+50+H2+20),(24,18,30)); g=ImageDraw.Draw(out)
  g.text((14,10),title,fill=(243,223,180),font=FB)
  g.text((14,62),f'A 現在 {s0//1024} KB',fill=(255,240,220),font=F); g.text((W+44,62),f'B q{q} {s1//1024} KB({round(100*s1/s0)}%)',fill=(255,240,220),font=F)
  for k,d in enumerate([d0,d1]):
    ox=k*(W+30); out.paste(d.crop((x,y,x+w,y+h)).resize((W,H1),Image.LANCZOS),(ox,110))
    out.paste(d.crop((zx,zy,zx+zw,zy+zh)).resize((W,H2),Image.NEAREST),(ox,110+H1+50))
  g.text((14,110+H1+10),'↓ 手機實際像素再放大 3 倍(最容易看出差別的地方)',fill=(200,190,210),font=F)
  return out
def stack(blocks,path):
  W=max(b.width for b in blocks); H=sum(b.height for b in blocks)+20*(len(blocks)-1); o=Image.new('RGB',(W,H),(12,8,16)); y=0
  for b in blocks: o.paste(b,(0,y)); y+=b.height+20
  o.save(path,optimize=True)
os.makedirs('/home/claude/samples/out',exist_ok=True)
cg=sorted(f for f in os.listdir(A+'cg') if not f.endswith('_s.webp'))
stack([block('bg/living_night.webp',(560,240,1100,560),(1180,420,180,110),'背景・客廳深夜(暗部漸層、毛線紋理)'),
       block('bg/practice_day.webp',(900,160,1100,560),(1300,300,180,110),'背景・練習室白天(木地板、鏡面)')],'/home/claude/samples/out/樣張1_壓縮對照_背景.png')
stack([block('scene/map_day.webp',(700,200,1100,560),(1000,380,180,110),'地圖・白天(小建築的細線)'),
       block('cg/'+cg[0],(700,100,1100,560),(1000,250,180,110),'CG・'+cg[0].replace('.webp',''))],'/home/claude/samples/out/樣張2_壓縮對照_地圖與CG.png')
print('ok')
