import sys; sys.path.insert(0,'/tmp/b')
import hm, json, numpy as np, cv2
from PIL import Image
CROP=dict(yeseul=(480,1472),taeri=(450,1478),hiyori=(433,1461),haeun=(466,1486),haram=(460,1477))
ZH=dict(yeseul='藝瑟',taeri='泰梨',hiyori='日和',haeun='夏恩',haram='河嵐'); MID=dict(yeseul=1,taeri=2,hiyori=3,haeun=4,haram=5)
mp=json.load(open('/tmp/z/map.json'))
def base(n): return np.array(Image.open(hm.R+n+'_neutral.webp').convert('RGBA'))
def look(n,k):
    a=np.array(Image.open('/tmp/z/'+mp[k]['s_neutral']+'.webp').convert('RGBA')); return a,(a.shape[1]-CROP[n][0]*2)//2
def key(im):
    """灰底去背(1x) 回傳 RGBA"""
    f=im.astype(np.float32); h,w=f.shape[:2]
    L=np.median(f[:,2:14],1); Rr=np.median(f[:,-14:-2],1); L=cv2.GaussianBlur(L[:,None],(1,41),0)[:,0]; Rr=cv2.GaussianBlur(Rr[:,None],(1,41),0)[:,0]
    t=np.linspace(0,1,w)[None,:,None]; B=L[:,None]*(1-t)+Rr[:,None]*t
    yy,xx=np.mgrid[:h,:w]; u=xx/w-.5; v0=yy/h-.5; V=np.stack([u**i*v0**j for i in range(5) for j in range(5-i)],-1).astype(np.float32)
    fig=cv2.dilate((np.abs(f-B).max(2)>30).astype(np.uint8),np.ones((9,9)))>0
    for th in (18,9,7):
        ok=(np.abs(f-B).max(2)<th)&~fig&(yy<1250)
        A=V[ok][::7]; C=np.linalg.lstsq(A,f[ok][::7],rcond=None)[0]; B=V@C
    d=np.abs(f-B).max(2)
    core=(d>45).astype(np.uint8); F=cv2.blur(f*core[...,None],(9,9))/np.maximum(cv2.blur(core.astype(np.float32),(9,9)),1e-3)[...,None]; hasF=cv2.blur(core.astype(np.float32),(9,9))>.02
    v=F-B; al=((f-B)*v).sum(2)/np.maximum((v*v).sum(2),1); a=np.where(hasF,np.clip(al,0,1),0); a[a<.08]=0
    inner=cv2.erode(cv2.morphologyEx((d>16).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))),np.ones((7,7)))>0
    c=np.where(a[...,None]>.05,B+(f-B)/np.maximum(a,.05)[...,None],f); c=np.clip(c,0,255)
    return c,a,inner,B,d
def hairlayer(n,path):
    N=base(n); cw,ch=CROP[n]; im=np.array(Image.open(path).convert('RGB')); n1=cv2.resize(N,(cw,ch),interpolation=cv2.INTER_AREA)
    fx,fy=hm.FACE[n]; t=cv2.cvtColor(n1[fy-45:fy+50,fx-50:fx+50,:3],cv2.COLOR_RGB2GRAY); g=cv2.cvtColor(im,cv2.COLOR_RGB2GRAY)
    r=cv2.matchTemplate(g[:420],t,cv2.TM_CCOEFF_NORMED); _,s,_,(x,y)=cv2.minMaxLoc(r); ox,oy=x-fx+50,y-fy+45
    P=120; pad=cv2.copyMakeBorder(im,60,60,P,P,cv2.BORDER_REPLICATE); X=ox+P-P; Y=oy+60
    crop=pad[Y:Y+ch,X:X+cw+2*P]        # 左右各多留 P
    return crop,P,s
if __name__=='__main__':
    for n in CROP:
        c,P,s=hairlayer(n,f'/mnt/project-files/髮型髮色/試畫_{ZH[n]}.webp'); print(n,c.shape,s)
def hmask(n,rgb,al,P2,low,necklow=None):
    """新髮型圖(2 倍,左右多 P2)的頭髮遮罩"""
    h,w=al.shape; sh=(h,w); mv=lambda Pg:[(x+P2,y) for x,y in Pg]; yy,xx=np.mgrid[:h,:w]
    L,A,B=hm.lab(rgb); ch=rgb.max(2).astype(int)-rgb.min(2); d=hm.dark(n,rgb).clip(0,1)
    SH=hm.SH[n]; sk=hm.poly(sh,mv(hm.SKIN[n])); out=d*(yy<low)
    up=(~sk)&(yy<SH-60); skin=(L>66)&(A>5)&(ch>18)&(ch<95)
    white=(L>74)&(ch<30)
    solid=al>.9
    out[up]=1
    nk=up&(yy>SH-200)&solid&(white|((L>72)&(A>4)&(np.abs(xx-P2-hm.FACE[n][0]*2)<130))); out[nk]=0
    side=(yy>=SH-60)&(yy<low)&(al<.9)&(al>.05)&~skin&(d>.25); out[side]=1
    for P in (hm.INNER[n],hm.NECK[n]):
        m=hm.poly(sh,mv(P)); out[m]=0 if P is hm.INNER[n] else out[m]*(d[m]>.6)*((yy[m]>hm.FACE[n][1]*2+130))
    for e in hm.EAR[n]:
        m=hm.poly(sh,mv(e)); out[m]=np.where(L[m]<34,1,0)
    return cv2.GaussianBlur((out*(al>.03)).astype(np.float32),(0,0),1.)
LOWH=dict(yeseul=1500,taeri=520,hiyori=1150,haeun=900,haram=560)
def prep(n,path,low):
    c,P,s=hairlayer(n,path); rgb,a,inner,B,d=key(c); a=np.where(inner,1,a)
    rgb=np.where(inner[...,None],c,rgb); h,w=a.shape
    up=lambda x:cv2.resize(x.astype(np.float32),(w*2,h*2),interpolation=cv2.INTER_CUBIC)
    R2=up(rgb).clip(0,255).astype(np.uint8); a2=up(a).clip(0,1); m=hmask(n,R2,a2,P*2,low); return R2,a2,m,P*2

def compose(n,k,H,front):
    """把新髮型疊到現有立繪上;回傳 (原圖, 新圖, 要補的地方)"""
    S,pad=look(n,k); N=base(n); cw,ch=CROP[n][0]*2,CROP[n][1]*2; R2,a2,m2,P2=H; h=S.shape[0]; W=cw+2*P2
    fr=lambda X,p,fill=0:cv2.copyMakeBorder(X,0,0,P2-p,P2-p,cv2.BORDER_CONSTANT,value=fill) if P2>=p else X[:,p-P2:X.shape[1]-(p-P2)]
    def fit(X): X=X[:h]; return cv2.copyMakeBorder(X,0,h-X.shape[0],0,0,cv2.BORDER_CONSTANT,value=0) if X.shape[0]<h else X
    s=fr(S,pad); b=fit(fr(N,0)); mo=fit(fr(hm.mask(n,N)[0],0)); R=fit(R2); a=fit(a2.astype(np.float32)); m=fit(m2)
    sa=s[...,3]/255.; df=np.abs(s[...,:3].astype(int)-b[...,:3]).sum(2)*sa+np.abs(sa-b[...,3]/255.)*120
    yy,xx=np.mgrid[:h,:W]; d=hm.dark(n,s).clip(0,1); zone=cv2.dilate((mo>.3).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))>0
    same=np.clip((90-cv2.blur(df.astype(np.float32),(3,3)))/50,0,1)
    old=np.maximum(mo*same,(zone&(d>.35)&(yy<hm.LOW[n]+60)&(same<.5)&(mo>.02))*d*.0+mo*same)
    old=np.maximum(old,np.where(zone&(yy<hm.LOW[n]+80),d*np.clip((60-np.abs(hm.lab(s)[0]-hm.lab(b)[0]))/30,0,1)*(mo>.05),0))
    oldb=cv2.dilate((old>.12).astype(np.uint8),np.ones((5,5)))>0
    # 1. 拿掉舊頭髮的身體
    body=s[...,:3].astype(np.float32).copy(); ba=sa.copy(); ba[oldb]=0
    # 2. 新頭髮圖的皮膚(脖子、耳朵、額頭)補回去
    L,A,B=hm.lab(R); face=hm.poly((h,W),[(x+P2,y) for x,y in hm.SKIN[n]]); skin=(m<.5)&(a>.5)&face
    use=oldb&skin&(yy<hm.SH[n]+20); body[use]=R[use]; ba[use]=a[use]
    # 3. 衣服被舊頭髮蓋住的地方:新圖是白 T 或皮膚(身體範圍內)、或左右都被衣服包住 → 要補
    inside=(a>.6)&(m<.5)&~face
    cl=cv2.morphologyEx((ba>.5).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))>0
    need=oldb&(ba<.5)&(inside|(cl&(yy>hm.SH[n]-10)&(cv2.blur(a,(5,5))>.3)))
    return dict(s=s,sa=sa,body=body,ba=ba,need=need,R=R,a=a,m=m,old=old,P2=P2,h=h,W=W,front=front)
def finish(c,fill):
    b=c['body'].copy(); ba=c['ba'].copy(); q=c['need']; b[q]=fill[q]; ba[q]=1
    f=cv2.GaussianBlur(hm.poly((c['h'],c['W']),[(x+c['P2'],y) for x,y in c['front']]).astype(np.float32),(0,0),3) if c['front'] else np.zeros((c['h'],c['W']),np.float32)
    ha=c['m']*c['a']; R=c['R'].astype(np.float32)
    fa=ha*f; bk=ha*(1-f)
    A=bk; C=R*bk[...,None]                       # 後面的頭髮
    C=C*(1-ba[...,None])+b*ba[...,None]; A=A*(1-ba)+ba
    C=C*(1-fa[...,None])+R*fa[...,None]; A=A*(1-fa)+fa
    return C,A
def cvfill(c):
    b=c['body'].clip(0,255).astype(np.uint8); msk=((c['ba']<.5)).astype(np.uint8); msk=((c['need'])|((c['ba']<.5)&(cv2.dilate(c['need'].astype(np.uint8),np.ones((9,9)))>0))).astype(np.uint8)*255
    return cv2.inpaint(b,msk,9,cv2.INPAINT_TELEA).astype(np.float32)
HEAD=lambda n:[(0,-9),(CROP[n][0]*2,-9),(CROP[n][0]*2,hm.SH[n]-40),(0,hm.SH[n]-40)]
if __name__=='__main__':
    FR=dict(hiyori=[(-200,-9),(1100,-9),(1100,330),(720,480),(640,560),(640,1000),(560,1000),(520,560),(330,500),(330,1000),(160,1000),(200,520),(-200,330)],
      yeseul=[(300,-9),(1000,-9),(1000,620),(380,620),(330,330),(270,200)],taeri=HEAD('taeri'),haram=HEAD('haram'),haeun=[(-200,-9),(1100,-9),(1100,900),(-200,900)])
    LK=dict(hiyori=['LOOK-B261227A-07@m3','LOOK-B261227B-09@m3','LOOK-B261022-18-R2@m3'],yeseul=['LOOK-B261227A-01@m1','LOOK-B261227B-01@m1','LOOK-B261023-07-R2@m1'],taeri=['LOOK-B261227B-04@m2','LOOK-B261023B-08-R2@m2'],haeun=['LOOK-B261227B-11@m4','LOOK-B261030-12@m4'],haram=['LOOK-B261227B-15@m5'])
    T=[]
    for n in CROP:
        H=prep(n,f'/mnt/project-files/髮型髮色/試畫_{ZH[n]}.webp',LOWH[n]) 
        if n=='yeseul': H[2][1120:,240+200:240+780]=0
        if n=='hiyori': H[2][1040:]=0
        for k in LK[n]:
            c=compose(n,k,H,FR[n]); C,A=finish(c,cvfill(c)); bg=np.array([233,229,222])
            o=c['s'][...,:3]*c['sa'][...,None]+bg*(1-c['sa'][...,None]); r=C+bg*(1-A[...,None])
            x0=c['P2']+hm.FACE[n][0]*2-500; x0=max(0,x0); x=np.hstack([o[:1250,x0:x0+1000],r[:1250,x0:x0+1000]]).clip(0,255).astype(np.uint8)
            i=Image.fromarray(x); i.save(f'/tmp/b/t_{n}_{len(T)}.jpg'); T.append(i.resize((800,500)))
    o=Image.new('RGB',(2400,500*((len(T)+2)//3)))
    for k,t in enumerate(T): o.paste(t,((k%3)*800,(k//3)*500))
    o.save('/tmp/b/comp.jpg',quality=88)
