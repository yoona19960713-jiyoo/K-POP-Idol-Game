# 藝瑟:用「頭髮盤起來」的補圖當身體,換上新髮型(試做)
import sys,json,base64,io; sys.path.insert(0,'/tmp/b')
from comp2 import *
from layer import bgfit
from hs import hairlayer
D=json.load(open('/mnt/user-data/uploads/Downloads/claude_藝瑟補圖試畫.json')); n='yeseul'
def plate(code):
    fn=f'/tmp/p/{code}.png'; Image.open(io.BytesIO(base64.b64decode(D[code].split(',')[1]))).convert('RGB').save(fn)
    c,P,s=hairlayer(n,fn); f=c[:840].astype(np.float32); B,ok=bgfit(f); d=np.abs(f-B).max(2); h,w=d.shape
    core=(d>55).astype(np.float32); bl=lambda x:cv2.blur(x,(11,11)); F=bl(f*core[...,None])/np.maximum(bl(core),1e-3)[...,None]; v=F-B
    a=np.clip(((f-B)*v).sum(2)/np.maximum((v*v).sum(2),1),0,1); a[bl(core)<.01]=0
    solid=cv2.erode(cv2.morphologyEx((d>16).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9))),np.ones((5,5)))>0
    # 去背用遊戲同一個模型(seg.py),邊緣再用背景差修細
    im=np.array(Image.open(fn)); g=np.array(Image.open(fn[:-4]+'_a.png')); g3=np.dstack([g]*3); fx,fy=hm.FACE[n]
    from hs import hairlayer as hl
    Image.fromarray(g3).save('/tmp/p/_g.png'); n1=cv2.resize(base(n),CROP[n],interpolation=cv2.INTER_AREA); t=cv2.cvtColor(n1[fy-45:fy+50,fx-50:fx+50,:3],cv2.COLOR_RGB2GRAY); r=cv2.matchTemplate(cv2.cvtColor(im,cv2.COLOR_RGB2GRAY)[:420],t,cv2.TM_CCOEFF_NORMED); x,y=cv2.minMaxLoc(r)[3]; ox,oy=x-fx+50,y-fy+45
    G=cv2.copyMakeBorder(g,60,60,P,P,cv2.BORDER_CONSTANT,value=0)[oy+60:oy+60+CROP[n][1],ox:ox+CROP[n][0]+2*P][:840].astype(np.float32)/255
    a=np.where(G>.9,1,np.where(G<.05,0,np.minimum(a,G*1.6)))
    a=np.clip((a-.05)/.9,0,1); up=lambda x,m=cv2.INTER_CUBIC:cv2.resize(x.astype(np.float32),(w*2,h*2),interpolation=m)
    fg=np.where((a>.97)[...,None],f,F); R=up(fg).clip(0,255); R=(R+(R-cv2.GaussianBlur(R,(0,0),1.4))*.7).clip(0,255); return R,up(a).clip(0,1),s
def run(code,sty):
    S,pad=look(n,code+'@m1'); L=np.load(f'/tmp/b/L_{sty}.npz'); h=S.shape[0]; W=CROP[n][0]*2+2*P2
    s=cv2.copyMakeBorder(S,0,0,P2-pad,W-S.shape[1]-(P2-pad),cv2.BORDER_CONSTANT,value=0); R,a,sc=plate(code); H=fit(L['H'],h).copy(); HR=fit(L['R'],h).astype(np.float32); sk=fit(L['skin'],h)
    k,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate((H>.25).astype(np.uint8),np.ones((7,7)))); H*=np.where(st[:,4]>4000,1,0)[lb]*(lb>0)
    # 直向微調對齊(肩膀以下沒有頭髮的地方)
    y0,y1=900,1300; best=(1e9,0,0); q=s[y0:y1,:,:3].astype(np.float32); m=(s[y0:y1,:,3]>250); N,mo=basic(n); m&=~(cv2.dilate((cv2.copyMakeBorder(fit(mo,h),0,0,P2,P2,cv2.BORDER_CONSTANT)[y0:y1]>.02).astype(np.uint8),np.ones((61,61)))>0)
    for dy in range(-12,13,2):
        for dx in range(-12,13,2):
            t=np.roll(R[y0-20:y1+20],(dy,dx),(0,1))[20:-20]; e=np.abs(t-q)[m].mean()
            if e<best[0]: best=(e,dy,dx)
    _,dy,dx=best; R=np.roll(R,(dy,dx),(0,1)); a=np.roll(a,(dy,dx),(0,1)); print(code,sty,'對齊',best,round(sc,3))
    R=fit(R,h) if R.shape[0]>=h else cv2.copyMakeBorder(R,0,h-R.shape[0],0,0,cv2.BORDER_CONSTANT); a=fit(a,h) if a.shape[0]>=h else cv2.copyMakeBorder(a,0,h-a.shape[0],0,0,cv2.BORDER_CONSTANT)
    yy=np.arange(h)[:,None]; w=np.clip((1600-yy)/60,0,1).astype(np.float32); shp=(h,W)
    # 肩膀以上的補圖只留脖子以下;臉用原本的
    inn=cv2.GaussianBlur(hm.poly(shp,[(x+P2,y) for x,y in hm.INNER[n]]).astype(np.float32),(0,0),1.5)
    top=cv2.GaussianBlur(hm.poly(shp,[(x+P2,y) for x,y in [(-240,400),(395,372),(430,380),(530,412),(600,372),(1300,372),(1300,3000),(-240,3000)]]).astype(np.float32),(0,0),2)
    sa=s[...,3]/255.; ap=a*top; body=R*w[...,None]+s[...,:3]*(1-w[...,None]); al=ap*w+sa*(1-w)
    body=HR*sk[...,None]*(1-al[...,None])+body*al[...,None]; al=al+sk*(1-al); body=body/np.maximum(al,1e-3)[...,None]; body=body*(1-inn[...,None])+s[...,:3]*inn[...,None]; al=np.maximum(al,inn*sa)
    f=np.ones(shp,np.float32)
    if sty in FRONT: f=cv2.GaussianBlur(hm.poly(shp,[(x+P2,y) for x,y in FRONT[sty]]).astype(np.float32),(0,0),2)
    fa=H*f; bk=H*(f<.999); C=HR*bk[...,None]; A=bk; C=C*(1-al[...,None])+body*al[...,None]; A=A*(1-al)+al; C=C*(1-fa[...,None])+HR*fa[...,None]; A=A*(1-fa)+fa
    bg=np.array([233,229,222.]); so=s[...,:3]*sa[...,None]+bg*(1-sa[...,None]); return so,C+bg*(1-A[...,None])
if __name__=='__main__':
    T=[]
    for c in [k for k in D if k!='A06']:
        o,r1=run(c,'藝瑟1'); _,r2=run(c,'藝瑟2'); x0=P2-60; T.append(np.hstack([x[:1500,x0:x0+1080] for x in (o,r1,r2)]).clip(0,255).astype(np.uint8))
    for i,t in enumerate(T): Image.fromarray(t).save(f'/tmp/p/r{i}.png')
    t=[Image.fromarray(x).resize((1000,463),Image.LANCZOS) for x in T]; S=Image.new('RGB',(2000,926)); [S.paste(x,(i%2*1000,i//2*463)) for i,x in enumerate(t)]; S.save('/tmp/p/all.png')
