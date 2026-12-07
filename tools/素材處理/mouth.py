# 張嘴圖 → 說話用的嘴型疊加層(1 倍先做,再把嘴巴那塊用 Real-CUGAN 放大 2 倍,配合高清立繪)
import sys, numpy as np, cv2, os, json; sys.path.insert(0,'/home/claude/tools')
from PIL import Image
import cugan
O='/home/claude/w/素材原檔/表情組原圖/'; OUT='/home/claude/w/工具程式/K-POP-Idol-Game/www/assets/chara/mouth/'; os.makedirs(OUT,exist_ok=True)
FACE={'yeseul':(258,133),'taeri':(208,158),'hiyori':(216,140),'haeun':(235,151),'haram':(200,168)}
OFF={'yeseul':(266,15),'taeri':(289,9),'hiyori':(294,25),'haeun':(278,9),'haram':(287,11)}
JOBS={'01':('hiyori','neutral'),'02':('haram','neutral'),'03':('taeri','neutral'),'04':('haeun','neutral'),'05':('yeseul','neutral'),
      '06':('yeseul','smile'),'07':('taeri','smile'),'08':('haeun','smile'),'09':('haram','smile'),'10':('hiyori','smile')}
lum=lambda a:a[...,:3]@np.array([.299,.587,.114])
info={}; prev=[]
for k,(f,ex) in JOBS.items():
    N=np.asarray(Image.open(f'{O}{f}_{ex}.png').convert('RGBA')).astype(np.float32); ch,cw=N.shape[:2]
    Cf=np.asarray(Image.open(f'/home/claude/mouth/raw/{k}.png').convert('RGB')).astype(np.float32); H,W=Cf.shape[:2]
    fx,fy=FACE[f]; ox0,oy0=OFF[f]
    ys,xs=np.mgrid[max(0,fy-120):fy+190:2, max(0,fx-110):min(cw,fx+110):2]
    keep=(N[ys,xs,3]>240)&~((ys>fy-60)&(ys<fy+100)); ys,xs=ys[keep],xs[keep]; L=lum(N[ys,xs])
    best=(1e18,ox0,oy0)
    for dy in range(-14,15):
        for dx in range(-14,15):
            Y,X=ys+oy0+dy,xs+ox0+dx
            if Y.min()<0 or X.min()<0 or Y.max()>=H or X.max()>=W: continue
            e=np.mean((lum(Cf[Y,X])-L)**2)
            if e<best[0]: best=(e,ox0+dx,oy0+dy)
    e,ox,oy=best; C=Cf[oy:oy+ch,ox:ox+cw]
    d=cv2.GaussianBlur(np.abs(lum(C)-lum(N)),(0,0),1.5)
    box=np.zeros_like(d,bool); box[fy+5:fy+100, fx-70:fx+70]=True
    # 嘴巴中心:表情圖裡臉下半部最紅的那一塊(嘴唇),只在它周圍的橢圓內取差異,避免抓到頭髮或背景的變動
    R_,G_,B_=N[...,0],N[...,1],N[...,2]; red=(R_-G_>38)&(R_>150)&(N[...,3]>240)&box
    ly,lx=np.where(red); mcx,mcy=(float(np.median(lx)),float(np.median(ly))) if len(lx)>20 else (fx,fy+45)
    yy_,xx_=np.mgrid[0:ch,0:cw]; ell=((xx_-mcx)/42)**2+((yy_-mcy)/28)**2<=1
    Cc=C[...,:3]; chroma=Cc.max(-1)-Cc.min(-1); bgish=(chroma<14)&(np.abs(lum(C)-lum(N))>25)
    m=((d>12)&ell&(N[...,3]>200)&~bgish).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(m); keepc=[i for i in range(1,n) if st[i,4]>40]
    m=np.isin(lab,keepc).astype(np.uint8)
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))); m=(m&ell.astype(np.uint8))
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),3.5)
    ring=(cv2.dilate(m,np.ones((21,21)))>0)&(m==0)&(N[...,3]>240)&box
    shift=(N[...,:3][ring]-C[ring]).mean(0) if ring.sum()>50 else np.zeros(3)
    A=np.clip(a*N[...,3]/255,0,1); ov=np.dstack([np.clip(C+shift,0,255),A*255]).astype(np.uint8)
    yy,xx=np.where(A>.01); x0,x1,y0,y1=max(0,xx.min()-24),min(cw,xx.max()+25),max(0,yy.min()-24),min(ch,yy.max()+25)
    patch=Image.fromarray(ov[y0:y1,x0:x1],'RGBA')
    # 小塊用 Real-CUGAN 偶爾會算出 NaN(變成黑灰色塊),嘴型只是一小塊,改用 Lanczos 放大再輕微銳利化
    from PIL import ImageFilter
    rgb=patch.convert('RGB').resize((patch.size[0]*2,patch.size[1]*2),Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6,percent=60,threshold=1))
    up=rgb.convert('RGBA'); up.putalpha(patch.getchannel('A').resize(up.size,Image.LANCZOS))
    full=Image.new('RGBA',(cw*2,ch*2),(0,0,0,0)); full.paste(up,(x0*2,y0*2))
    # 跟 2 倍立繪的實際尺寸一致
    tgt=Image.open(f'/home/claude/w/工具程式/K-POP-Idol-Game/www/assets/chara/{f}_{ex}.webp').size
    if full.size!=tgt: full=full.resize(tgt,Image.LANCZOS)
    full.save(f'{OUT}{f}_{ex}.webp','WEBP',quality=92,alpha_quality=100,method=6)
    info[f'{f}_{ex}']=dict(offset=(ox,oy),err=round(float(e),1),box=(int(x0),int(y0),int(x1),int(y1)),mouth=(round(mcx),round(mcy)),kb=os.path.getsize(f'{OUT}{f}_{ex}.webp')//1024)
    print(f,ex,info[f'{f}_{ex}'],flush=True)
json.dump(info,open('/home/claude/mouth/info.json','w'))
