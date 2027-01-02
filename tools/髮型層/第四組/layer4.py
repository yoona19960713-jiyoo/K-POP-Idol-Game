# 第四組:頭髮範圍用 segformer(18 類人像分割)+ 導引濾波,不用每款手調。輸出跟 layer.py 一樣再加 f(前面的頭髮的多邊形)
import sys; sys.path.insert(0,'/tmp/b')
import numpy as np, cv2, hm, onnxruntime as ort
from hs import CROP,ZH,base,hairlayer
from layer import bgfit,P2
_S=None
hm_h=dict(yeseul=(8,-12),taeri=(38,18),hiyori=(7,5),haeun=(12,14),haram=(8,12))
def seg(im):
    global _S
    if _S is None: so=ort.SessionOptions(); so.intra_op_num_threads=1; _S=ort.InferenceSession('/tmp/seg/seg.onnx',so)
    h,w=im.shape[:2]; x=cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA if w>512 else cv2.INTER_CUBIC).astype(np.float32)/255; x=(x-[.485,.456,.406])/[.229,.224,.225]
    l=_S.run(None,{_S.get_inputs()[0].name:x.transpose(2,0,1)[None].astype(np.float32)})[0][0]; l=np.exp(l-l.max(0)); l/=l.sum(0); return cv2.resize(l.transpose(1,2,0),(w,h),interpolation=cv2.INTER_LINEAR)
def segall(c,n):
    """整個上半身一次、頭和肩膀放大一次,合起來(1 倍)"""
    h,w=c.shape[:2]; s=min(h,w); P=np.zeros((h,w,18),np.float32); W=np.zeros((h,w),np.float32); fx,fy=hm.FACE[n]; fx+=120
    def add(x0,y0,s,k):
        x0=int(np.clip(x0,0,w-s)); y0=int(np.clip(y0,0,h-s)); p=seg(c[y0:y0+s,x0:x0+s]); m=np.ones((s,s),np.float32); b=max(8,s//10); r=np.minimum(1,np.minimum(np.arange(s),np.arange(s)[::-1])/b+.02); r0=r.copy(); r0[:b]=np.where(y0==0,1,r[:b]); m=m*r0[:,None]*r[None]*k; P[y0:y0+s,x0:x0+s]+=p*m[...,None]; W[y0:y0+s,x0:x0+s]+=m
    add(0,0,s,1); add(fx-230,0,460,3); add(0,h-s,s,.6)
    return P/np.maximum(W,1e-6)[...,None]
def gf(I,p,r,eps):
    """彩色導引濾波"""
    b=lambda x:cv2.blur(x,(2*r+1,2*r+1)); I=I.astype(np.float32)/255; m=b(I); mp=b(p); cov=b(I*p[...,None])-m*mp[...,None]; S=np.empty(I.shape[:2]+(3,3),np.float32)
    for i in range(3):
        for j in range(3): S[...,i,j]=b(I[...,i]*I[...,j])-m[...,i]*m[...,j]+(eps if i==j else 0)
    a=np.linalg.solve(S,cov[...,None])[...,0]; q=mp-(a*m).sum(-1); return (b(a)*I).sum(-1)+b(q)
def build4(n,path,low=1400):
    c,P,s=hairlayer(n,path); f=c[:low//2+20].astype(np.float32); h,w=f.shape[:2]; B,ok=bgfit(f); d=np.abs(f-B).max(2)
    core=(d>55).astype(np.float32); bl=lambda x:cv2.blur(x,(11,11)); F=bl(f*core[...,None])/np.maximum(bl(core),1e-3)[...,None]; v=F-B
    a=np.clip(((f-B)*v).sum(2)/np.maximum((v*v).sum(2),1),0,1); a[bl(core)<.01]=0
    solid=cv2.erode(cv2.morphologyEx((d>22).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3))),np.ones((5,5)))>0; a[solid]=1; a[ok]=0; a=np.clip((a-.06)/.9,0,1)
    fg=np.where((a>.12)[...,None],B+(f-B)/np.maximum(a,.12)[...,None],F); fg=np.where((a>.97)[...,None],f,fg).clip(0,255)
    fg=np.where((a<.75)[...,None]&(bl(core)>.05)[...,None],F*.6+fg*.4,fg)
    p=segall(c[:h],n); hair=p[...,2]+p[...,1]+p[...,16]*.5   # 帽、圍巾類當髮飾
    cloth=p[...,5]+p[...,6]+p[...,14]+p[...,15]+p[...,9]+p[...,10]   # 裙、褲、手臂、鞋
    u8=c[:h].astype(np.uint8); L0,A0,B0=hm.lab(u8); ch=u8.max(2).astype(int)-u8.min(2); yy0=np.arange(h)[:,None]
    skin0=(L0>62)&(A0>4)&(B0>1)&(ch>14)&(ch<95)&(np.hypot(A0-hm_h[n][0],B0-hm_h[n][1])>0); white=(L0>70)&(ch<26)
    dk=hm.dark(n,u8).clip(0,1)*(~white)*((cloth<.35))*(yy0>hm.SH[n]/2-40)   # 肩膀以下:深色、不是褲子和手 → 頭髮
    hair=np.maximum(hair,np.where(a>.9,dk,0))
    for e in hm.EAR[n]:   # 耳朵:膚色就不是頭髮
        q=cv2.dilate(hm.poly((h,w),[((x+P2)/2,y/2) for x,y in e]).astype(np.uint8),np.ones((7,7)))>0; hair[q&(L0>46)&(A0>5)&(p[...,11]>.12 if n!='taeri' else ((ch<110)&(L0>58)))]=0
    # 分類:只在人身上做導引濾波,再往外傳給半透明的髮絲
    fgm=(a>.9); m=np.clip(gf(f,hair.astype(np.float32),4,2e-4),0,1); m=np.where(hair>.97,np.maximum(m,.95),np.where(hair<.03,np.minimum(m,.05),m)); m=np.clip((m-.25)/.5,0,1)
    sure=(fgm&(np.abs(m-.5)>.35)).astype(np.uint8); _,lb=cv2.distanceTransformWithLabels(1-sure,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(sure>0); val=np.zeros(lb.max()+1,np.float32); val[lb[ys,xs]]=(m[ys,xs]>.5); m=np.where(fgm,m,val[lb])
    up=lambda x:cv2.resize(x.astype(np.float32),(w*2,h*2),interpolation=cv2.INTER_CUBIC)
    R=up(fg).clip(0,255); R=(R+(R-cv2.GaussianBlur(R,(0,0),1.4))*.7).clip(0,255); A=up(a).clip(0,1); M=up(m).clip(0,1); hp=up(hair).clip(0,1)
    # 邊緣、髮絲:改用旁邊確定是頭髮的顏色(不帶灰底、白 T 的顏色)
    L8,A8,B8=hm.lab(R.astype(np.uint8)); mc=R.max(2)-R.min(2); good=(A>.97)&(M>.9)&((A8>16) if n=='taeri' else (mc>(10 if n in('yeseul','hiyori') else 22))|(L8<40)); good=cv2.erode(good.astype(np.uint8),np.ones((3,3))).astype(np.float32)
    g1=cv2.GaussianBlur(R*good[...,None],(0,0),5)/np.maximum(cv2.GaussianBlur(good,(0,0),5),1e-4)[...,None]; has=cv2.GaussianBlur(good,(0,0),5)>.01
    dL=(L8-cv2.GaussianBlur(L8,(0,0),5))[...,None]*1.2; bad=np.clip((.97-A)/.3,0,1); bad=np.maximum(bad,((M>.3)&(good<.5)&((A8<12) if n=='taeri' else (mc<12))&(L8>45)).astype(np.float32)); edge=(M>.3)&(cv2.erode((M>.9).astype(np.uint8),np.ones((5,5)))==0); bad=np.maximum(bad,np.where(edge&(L8>40)&((A8<26) if n=='taeri' else (mc<(20 if n in('yeseul','hiyori') else 34))),.9,0)); bad=cv2.GaussianBlur(bad.astype(np.float32),(0,0),.8)*has*(M>.3); R=(R*(1-bad[...,None]*.85)+(g1+dL).clip(0,255)*bad[...,None]*.85).clip(0,255)
    yy,xx=np.mgrid[:h*2,:w*2]; inn=hm.poly(A.shape,[(x+P2,y) for x,y in hm.INNER[n]]); M[inn]=0   # 五官和瀏海中間照原本
    H=M*A; L9,A9,B9=hm.lab(R.clip(0,255).astype(np.uint8)); c9=R.max(2)-R.min(2)
    wh=(c9<(18 if n=='yeseul' else 24))&(L9>(74 if n=='yeseul' else 62))&(yy>hm.SH[n]-(20 if n=='yeseul' else 90)); H*=1-cv2.GaussianBlur(cv2.dilate(cv2.morphologyEx(wh.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))),np.ones((3,3))).astype(np.float32),(0,0),.8)   # 髮絲中間夾著的白 T 和底色
    k,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate((H>.25).astype(np.uint8),np.ones((7,7)))); H*=np.where(st[:,4]>1500,1,0)[lb]*(lb>0)
    sk=hm.poly(A.shape,[(x+P2,y) for x,y in hm.SKIN[n]]); L_,a_,b_=hm.lab(R.astype(np.uint8)); ps=up(p[...,11]).clip(0,1)   # 臉(含耳朵)
    ear=(ps>.3)&(yy<hm.SH[n]-90)&(L_>45)&(a_>2); tee=cv2.dilate(((R.max(2)-R.min(2)<20)&(L_>70)&(yy>hm.SH[n]-60)).astype(np.uint8),np.ones((5,5)))>0; sk2=cv2.GaussianBlur(((sk|ear)&~inn&~tee).astype(np.float32),(0,0),2.)*(1-M)*A
    return dict(A=(A*255).astype(np.uint8),R=R.astype(np.uint8),H=H.astype(np.float32),skin=sk2.astype(np.float32),seg=hp.astype(np.float32),score=s)

CHIN2=dict(yeseul=400,taeri=356,hiyori=392,haeun=416,haram=392)
def clean4(n,r):
    """脖子上的碎髮絲補成皮膚、下巴的影子不算頭髮、皮膚層只留脖子和耳朵"""
    H=r['H'];S=r['skin'];R=r['R'];A=r['A'];h,w=H.shape;yy=np.arange(h)[:,None];cy=CHIN2[n]
    nk=hm.poly(H.shape,[(x+P2,y) for x,y in hm.SKIN[n]])&(yy>cy-20)&(yy<hm.SH[n]+40)
    if n!='yeseul': H=np.where(nk,np.clip((H-.45)/.45,0,1),H)
    if n=='taeri':   # 鬢角那一束紅髮原本算在皮膚層,換髮色時不會染
        L0,a0,b0=hm.lab(R); hb=((a0>30)&(L0<66)&(S>.05)&(yy<cy+40)).astype(np.uint8); hb=cv2.morphologyEx(hb,cv2.MORPH_OPEN,np.ones((5,2))); k,lb,st,_=cv2.connectedComponentsWithStats(hb); hb=np.isin(lb,[i for i in range(1,k) if st[i,3]>26 and st[i,4]>90]); q=cv2.GaussianBlur(cv2.dilate(hb.astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),.8)*(A/255.); H=np.maximum(H,q); S=S*(1-q)
    k,lb,st,_=cv2.connectedComponentsWithStats((H>.1).astype(np.uint8)); H=H*np.array([1]+[0 if st[i,4]<900 and nk[lb==i].mean()>.5 else 1 for i in range(1,k)],np.float32)[lb] if k<400 else H
    # 皮膚:離大塊(脖子、耳朵)遠的碎片拿掉;鎖骨亮面的小洞補起來
    m=(S>.35).astype(np.uint8); o=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); k,lb,st,_=cv2.connectedComponentsWithStats(o); big=np.isin(lb,[i for i in range(1,k) if st[i,4]>900]); near=cv2.dilate(big.astype(np.uint8),np.ones((9,9))).astype(np.float32); S=S*np.where(yy>cy+16,cv2.GaussianBlur(near,(0,0),1),1)
    k,lb,st,_=cv2.connectedComponentsWithStats(((S<.5)&(yy>cy+30)).astype(np.uint8)); hole=np.isin(lb,[i for i in range(1,k) if st[i,4]<900]); S=np.maximum(S,cv2.GaussianBlur(cv2.dilate(hole.astype(np.uint8),np.ones((5,5))).astype(np.float32),(0,0),1)*(H<.3)*(A/255.))
    L=hm.lab(R)[0].astype(np.float32); dk=cv2.morphologyEx(((L<56)&(S>.02)&(yy>cy+30)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((6,6))); S=S*(1-cv2.GaussianBlur(cv2.dilate(dk,np.ones((9,9))).astype(np.float32),(0,0),1))   # 混進來的髮尾
    q=cv2.morphologyEx(L,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))); ins=cv2.erode((A>240).astype(np.uint8),np.ones((13,13)))>0
    th=(q-L>6)&ins&(S>.05)&(yy>cy+14)&(yy<hm.SH[n]-4)&(H<.5); th=cv2.dilate(th.astype(np.uint8),np.ones((5,5)))*((S>.02)&(H<.9)).astype(np.uint8)
    if th.any(): R=np.where(th[...,None]>0,cv2.inpaint(R,th,5,cv2.INPAINT_TELEA),R)
    r=dict(r); r['H']=H.astype(np.float32); r['skin']=S.astype(np.float32); r['R']=R; return r
def finish4(n,r,BODY,x0=None,front=False):
    """後面的頭髮往衣服後面多補一段,再算出哪一塊在衣服前面(多邊形)"""
    H=r['H'].copy(); R=r['R'].copy(); h,w=H.shape; yy,xx=np.mgrid[:h,:w]; bd=np.zeros((h,w),bool); bd[:min(h,BODY.shape[0])]=BODY[:h]; YH=hm.SH[n]-70; hard=H>.5
    inb=cv2.erode(bd.astype(np.uint8),np.ones((9,9)))>0
    fr=hard&inb&(yy>=YH); fr=cv2.morphologyEx(fr.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))
    k,lb,st,_=cv2.connectedComponentsWithStats(fr); fr=np.isin(lb,[i for i in range(1,k) if st[i,4]>260])
    hz=cv2.dilate(hard.astype(np.uint8),np.ones((9,9))); g=cv2.dilate(fr.astype(np.uint8),np.ones((13,13))); ke=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19))
    rows=bd.any(1); lo=np.where(rows,bd.argmax(1),w); hi=np.where(rows,w-bd[:,::-1].argmax(1),0); gap=(~bd)&(xx>lo[:,None])&(xx<hi[:,None])&(yy>hm.SH[n]+170); gap=cv2.dilate(cv2.morphologyEx(gap.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))),np.ones((5,5))); hz[gap>0]=0; g[gap>0]=0   # 手和身體中間的空隙:看到的一定是後面的頭髮
    for _ in range(9): g=cv2.dilate(g,ke)&hz   # 沿著頭髮往外長 80:前面那一束超出身體的部分也算前面
    F=(g>0)&(yy>=YH)
    if front=='lock':   # 垂在胸前的那一束,整束到髮尾都算前面(不在手臂和腰中間切斷)
        hz2=cv2.dilate(hard.astype(np.uint8),np.ones((3,3))); m=(F&hard&(yy>hm.SH[n]+150)).astype(np.uint8); hz2[:hm.SH[n]+150]=0
        for _ in range(200):
            m2=cv2.dilate(m,np.ones((9,9)))&hz2
            if (m2==m).all(): break
            m=m2
        F|=cv2.dilate(m,np.ones((5,5)))>0; g=F.astype(np.uint8)
    # 每一欄的肩膀高度:肩膀以上都算頭那一塊
    b2=bd.copy(); b2[:hm.SH[n]-50]&=False; cols=b2[:hm.SH[n]+160].any(0); top=np.where(cols,b2.argmax(0),0); ix=np.where(cols)[0]; cx=w//2; x0,x1=ix.min(),ix.max(); top[:x0]=min(top[x0],hm.SH[n]+20); top[x1:]=min(top[x1],hm.SH[n]+20); top=np.minimum(cv2.medianBlur(np.clip(top,0,None).astype(np.float32).reshape(1,-1),5)[0],hm.SH[n]+110); HEAD=yy<np.maximum(top+3,YH)[None]
    # 後面的:每一欄找「頭髮下面接著身體」的地方,往下鏡射補 56
    back=hard&~F&(yy>=YH-60); D=56 if hard[hm.SH[n]+150:].sum()>2500 else 22; add=np.zeros((h,w),np.float32); R1=R.copy()
    for x in range(w):
        c=back[:,x]; 
        if not c.any(): continue
        e=np.where(c[:-1]&~hard[1:,x])[0]
        for y in e:
            y2=min(h-1,y+6)
            if y+D+1<h and bd[y+1:y+14,x].mean()>.6 and y>=top[x]-14 and y-D>0 and hard[y-20:y,x].mean()>.8:
                R1[y-1:y+D,x]=R[y-1-D:y,x][::-1]if y-1-D>=0 else R1[y-1:y+D,x]; add[y-3:y+D,x]=1
    if add.any():
        k,lb,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(add,cv2.MORPH_CLOSE,np.ones((1,7))).astype(np.uint8)); add*=np.array([0]+[1 if st[i,2]>=34 else 0 for i in range(1,k)],np.float32)[lb]   # 細細一條的不補(會在脖子旁邊露出來)
    if add.any():
        add=cv2.morphologyEx(add,cv2.MORPH_CLOSE,np.ones((1,7))); add[F&hard]=0; fade=cv2.GaussianBlur(add,(0,0),1.); R=np.where((add>0)[...,None]&(H<.95)[...,None],R1,R); H=np.maximum(H,fade*(add>0))
    if n!='yeseul':   # 跟頭分開的小塊(從手臂旁邊露出來的髮尾)拿掉
        k,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate((H>.25).astype(np.uint8),np.ones((9,9)))); mx=st[1:,4].max(); H*=np.array([0]+[1 if st[i,4]>mx*.5 or (st[i,4]>mx*.06 and st[i,1]<hm.SH[n]+60) else 0 for i in range(1,k)],np.float32)[lb]
    # 前面的多邊形:頭(YH 以上)+前面的髮束
    if front is True: F=(H>.02)&~(add>0)
    FM=F|HEAD; k,lb,st,_=cv2.connectedComponentsWithStats(FM.astype(np.uint8)); FM=lb==lb[2,w//2]; ext=(add>0)&~F; FM&=~(ext&~HEAD)
    only=(H>.02)&(yy>=YH); beh=(only&~FM).sum(); f=None
    if beh>300 or ((add>0)&(H>.02)).sum()>60:
        q=cv2.morphologyEx(FM.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))); cs,_=cv2.findContours(cv2.copyMakeBorder(q,2,2,2,2,cv2.BORDER_CONSTANT),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)-2; f=[[int(a-P2),int(b)] for a,b in cv2.approxPolyDP(c,2.2,True)[:,0]]; f=[[-240 if a<=-238 else a,-9 if b<=1 else b] for a,b in f]; f=[[1300 if a>=w-P2-3 else a,b] for a,b in f]
    return dict(H=H.astype(np.float32),R=R.astype(np.uint8),f=f,behind=int(beh),back=ext)
def view(r,fr=None):
    bg=np.array([120,200,120.]); al=r['H'][...,None]; im=r['R']*al+bg*(1-al)
    if fr: P=np.zeros(r['H'].shape,np.uint8); cv2.fillPoly(P,[np.array([(x+P2,y) for x,y in fr],np.int32)],1); im=np.where((P==0)[...,None]&(al>.1),im*.5+np.array([40,80,255.])*.5,im)
    sk=r['skin'][...,None]; im=im*(1-sk)+r['R']*sk; return im.clip(0,255).astype(np.uint8)
