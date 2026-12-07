# 閉眼版定案立繪 → 眨眼疊加層(與表情組同尺寸、只有眼睛那一塊不透明)
import numpy as np, cv2, json, os
from PIL import Image
O='/home/claude/w/素材原檔/表情組原圖/'
FACE={'yeseul':(258,133),'taeri':(208,158),'hiyori':(216,140),'haeun':(235,151),'haram':(200,168)}
SRC={'yeseul':'raw/01.png','taeri':'raw/02.png','hiyori':'raw/03.png','haeun':'raw/04.png','haram':'raw/05.png'}
def lum(a): return a[...,:3]@np.array([.299,.587,.114])
out={}
for f,src in SRC.items():
    N=np.asarray(Image.open(O+f+'_neutral.png').convert('RGBA')).astype(np.float32); ch,cw=N.shape[:2]
    Cf=np.asarray(Image.open(src).convert('RGB')).astype(np.float32); H,W=Cf.shape[:2]
    fx,fy=FACE[f]
    # 對位:臉附近(扣掉眼睛那一條)的亮度比對
    ys,xs=np.mgrid[max(0,fy-110):min(ch,fy+120):2, max(0,fx-100):min(cw,fx+100):2]
    keep=(N[ys,xs,3]>240)&~((ys>fy-70)&(ys<fy+5)); ys,xs=ys[keep],xs[keep]; L=lum(N[ys,xs])
    best=(1e18,0,0)
    for oy in range(-40,90,3):
        for ox in range(0,W-cw+1,3):
            Y,X=ys+oy,xs+ox; ok=(Y>=0)&(Y<H)&(X>=0)&(X<W)
            if ok.mean()<.95: continue
            e=np.mean((lum(Cf[Y[ok],X[ok]])-L[ok])**2)
            if e<best[0]: best=(e,ox,oy)
    e,ox,oy=best
    for dy in range(-3,4):
        for dx in range(-3,4):
            Y,X=ys+oy+dy,xs+ox+dx; e2=np.mean((lum(Cf[Y,X])-L)**2)
            if e2<best[0]: best=(e2,ox+dx,oy+dy)
    e,ox,oy=best
    C=Cf[oy:oy+ch,ox:ox+cw]
    # 眼睛區域:兩張差異大的地方(限定在眼睛那一帶)
    d=np.abs(lum(C)-lum(N)); d=cv2.GaussianBlur(d,(0,0),2)
    box=np.zeros_like(d,bool); box[max(0,fy-80):fy+12, max(0,fx-95):fx+95]=True
    m=((d>16)&box&(N[...,3]>200)).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    keepc=[i for i in range(1,n) if st[i,4]>60]
    m=np.isin(lab,keepc).astype(np.uint8)
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21)))
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),4)
    # 膚色對齊:遮罩外圈一圈的平均色差
    ring=(cv2.dilate(m,np.ones((25,25)))>0)&(m==0)&(N[...,3]>240)&box
    shift=(N[...,:3][ring]-C[ring]).mean(0) if ring.sum()>50 else np.zeros(3)
    Cc=np.clip(C+shift,0,255)
    A=np.clip(a*N[...,3]/255,0,1)
    ov=np.dstack([Cc,A*255]).astype(np.uint8)
    os.makedirs('/home/claude/w/工具程式/K-POP-Idol-Game/www/assets/chara/blink',exist_ok=True)
    Image.fromarray(ov,'RGBA').save(f'/home/claude/w/工具程式/K-POP-Idol-Game/www/assets/chara/blink/{f}.webp','WEBP',quality=92,alpha_quality=100,method=6)
    yy,xx=np.where(A>.02)
    out[f]=dict(offset=(ox,oy),err=round(float(e),1),shift=shift.round(1).tolist(),box=(int(xx.min()),int(yy.min()),int(xx.max()),int(yy.max())) if len(xx) else None)
    print(f,out[f],os.path.getsize(f'/home/claude/w/工具程式/K-POP-Idol-Game/www/assets/chara/blink/{f}.webp')//1024,'KB')
json.dump(out,open('/home/claude/blink/info.json','w'))
