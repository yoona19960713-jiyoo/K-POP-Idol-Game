# 開場「結尾妖精」暫代圖:白 T 表情組 smile 合成在模糊、偏緋紅的 ev_stage 上(正式圖來之前用;side 跟 intro.js 的 FAIRY 一致)
from PIL import Image, ImageFilter, ImageEnhance, ImageChops, ImageDraw
import numpy as np
W,H=1920,1080
import sys
A=sys.argv[1] if len(sys.argv)>1 else 'www/assets/'   # 用法:python make_fairy_placeholders.py <www/assets/>(暫代圖輸出在目前資料夾)
# --- 舞台散景背景(ev_stage 模糊、壓暗、偏緋紅)
bg=Image.open(A+'bg/ev_stage.webp').convert('RGB').resize((W,H),Image.LANCZOS)
bg=bg.filter(ImageFilter.GaussianBlur(26))
a=np.asarray(bg).astype(np.float32)/255
lum=a@np.array([.3,.59,.11])
crim=np.array([0.62,0.06,0.16]); viol=np.array([0.36,0.10,0.48])
t=np.clip(lum[...,None],0,1)
graded=a*0.55+ (crim*t*0.9 + viol*(1-t)*0.25)*0.6
# 暗角
yy,xx=np.mgrid[0:H,0:W]; d=np.sqrt(((xx-W/2)/(W*0.62))**2+((yy-H*0.42)/(H*0.75))**2)
graded*= np.clip(1.15-0.75*d,0.25,1)[...,None]
graded=np.clip(graded,0,1)
stage=Image.fromarray((graded*255).astype(np.uint8))
stage.save('stage_bokeh.png')
FA={'yeseul':('#7B4FBF','c','smile',(0.55,0.080)),'taeri':('#C8102E','r','smile',(0.418,0.083)),
    'hiyori':('#C9A35E','l','smile',(0.49,0.082)),'haram':('#7FAF2C','r','smile',(0.456,0.100)),'haeun':('#E9746A','l','smile',(0.54,0.089))}
def hexrgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
for f,(c,side,ex,(ex_,ey_)) in FA.items():
    sp=Image.open(A+f'chara/{f}_{ex}.webp').convert('RGBA')
    Hs=3600; Ws=round(sp.width*Hs/sp.height); sp=sp.resize((Ws,Hs),Image.LANCZOS)
    eyeY=0.37*H; top=round(eyeY-ey_*Hs)
    a_=np.asarray(sp.split()[3]).astype(np.float32); y0=int((ey_-0.04)*Hs); y1=int((ey_+0.03)*Hs)
    band=a_[y0:y1]; xs=np.arange(Ws); hx=(band.sum(0)*xs).sum()/max(1,band.sum())
    cx={'r':0.665,'l':0.335,'c':0.5}[side]*W; left=round(cx-hx)
    canvas=stage.copy().convert('RGBA')
    # 背後的成員色光暈
    glow=Image.new('L',(W,H),0); glow.paste(sp.split()[3].crop((max(0,-left),max(0,-top),max(0,-left)+W,max(0,-top)+H)) if False else Image.new('L',(1,1),0),(0,0))
    alpha=Image.new('L',(W,H),0); alpha.paste(sp.split()[3],(left,top))
    halo=alpha.filter(ImageFilter.GaussianBlur(40))
    col=Image.new('RGBA',(W,H),hexrgb(c)+(0,)); 
    rc=Image.new('RGB',(W,H),tuple(min(255,int(v*0.55+255*0.45)) for v in hexrgb(c)))
    halo_rgb=Image.composite(rc,Image.new('RGB',(W,H),(0,0,0)),halo.point(lambda v:int(v*0.55)))
    canvas=Image.fromarray(np.clip(np.asarray(canvas.convert('RGB')).astype(np.int16)+np.asarray(halo_rgb).astype(np.int16),0,255).astype(np.uint8)).convert('RGBA')
    # 人物:稍微偏暖、邊緣打成員色輪廓光
    layer=Image.new('RGBA',(W,H),(0,0,0,0)); layer.paste(sp,(left,top),sp)
    rgb=np.asarray(layer.convert('RGB')).astype(np.float32); al=np.asarray(layer.split()[3]).astype(np.float32)/255
    inner=np.asarray(alpha.filter(ImageFilter.GaussianBlur(10))).astype(np.float32)/255
    edge=np.clip(al-inner,0,1)*1.6
    rim=np.array(hexrgb(c),dtype=np.float32)*0.5+np.array([255,170,190],dtype=np.float32)*0.5
    rgb=rgb*np.array([1.0,0.95,0.96])*0.97 + edge[...,None]*rim*0.55
    rgb=np.clip(rgb,0,255)
    base=np.asarray(canvas.convert('RGB')).astype(np.float32)
    out=base*(1-al[...,None])+rgb*al[...,None]
    Image.fromarray(out.astype(np.uint8)).save(f'fairy_{f}.webp',quality=86,method=6)
    print(f, left, top)
