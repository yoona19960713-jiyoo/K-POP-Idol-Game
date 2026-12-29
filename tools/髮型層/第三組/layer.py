# 髮型層:把一張「換了髮型的底模圖」變成 頭髮層(RGBA)+頭部皮膚(RGBA),2 倍、左右各多 240
import sys,os; sys.path.insert(0,'/tmp/b')
import numpy as np, cv2, hm
from hs import CROP,ZH,base,look,hairlayer,mp
from PIL import Image
P2=240
def bgfit(f):
    h,w=f.shape[:2]; k=4; g=cv2.GaussianBlur(f,(0,0),1.2)
    grad=np.hypot(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1)).max(2)
    L=np.median(f[:,2:14],1); R=np.median(f[:,-14:-2],1); L=cv2.GaussianBlur(L[:,None],(1,41),0)[:,0]; R=cv2.GaussianBlur(R[:,None],(1,41),0)[:,0]
    t=np.linspace(0,1,w)[None,:,None]; B=(L[:,None]*(1-t)+R[:,None]*t).astype(np.float32)
    sm=lambda x:cv2.resize(x,(w//k,h//k),interpolation=cv2.INTER_AREA)
    for sig,th in ((60,34),(35,20),(20,13),(14,11)):
        e=f-B; ok=(np.abs(e).max(2)<th)&(np.abs(e-e.mean(2,keepdims=True)).max(2)<th*.45)&(grad<14)
        n,lb,st,_=cv2.connectedComponentsWithStats(ok.astype(np.uint8)); big=st[:,4]>40; big[0]=False; ok=big[lb]
        o=sm(ok.astype(np.float32)); fo=sm(f*ok[...,None]); W=cv2.GaussianBlur(o,(0,0),sig/k); W2=cv2.GaussianBlur(o,(0,0),30)
        n1=cv2.GaussianBlur(fo,(0,0),sig/k)/np.maximum(W,1e-6)[...,None]; n2=cv2.GaussianBlur(fo,(0,0),30)/np.maximum(W2,1e-6)[...,None]
        q=np.clip(W/.02,0,1)[...,None]; B=cv2.resize(n1*q+n2*(1-q),(w,h))
    return B,ok
def build(n,path,low,cut=None):
    c,P,s=hairlayer(n,path); f=c[:low//2+20].astype(np.float32); h,w=f.shape[:2]; B,ok=bgfit(f); d=np.abs(f-B).max(2)
    # 確定是人的顏色 F(附近 d 大的平均),投影出透明度
    core=(d>55).astype(np.float32); bl=lambda x:cv2.blur(x,(11,11)); F=bl(f*core[...,None])/np.maximum(bl(core),1e-3)[...,None]; v=F-B
    a=np.clip(((f-B)*v).sum(2)/np.maximum((v*v).sum(2),1),0,1); a[bl(core)<.01]=0
    solid=cv2.erode(cv2.morphologyEx((d>22).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3))),np.ones((5,5)))>0; a[solid]=1; a[ok]=0; a=np.clip((a-.06)/.9,0,1)
    fg=np.where((a>.12)[...,None],B+(f-B)/np.maximum(a,.12)[...,None],F); fg=np.where((a>.97)[...,None],f,fg).clip(0,255)
    # 半透明的邊緣改用旁邊確定的頭髮顏色,不留灰底
    fg=np.where((a<.75)[...,None]&(bl(core)>.05)[...,None],F*.6+fg*.4,fg)
    up=lambda x:cv2.resize(x.astype(np.float32),(w*2,h*2),interpolation=cv2.INTER_CUBIC)
    R=up(fg).clip(0,255); bl2=cv2.GaussianBlur(R,(0,0),1.4); R=(R+(R-bl2)*.7).clip(0,255); a=up(a).clip(0,1)
    from hs import hmask
    m=hmask(n,R.astype(np.uint8),a,P2,low)
    if cut: cut(m)
    H=m*a; yy,xx=np.mgrid[:h*2,:w*2]
    sk=hm.poly(a.shape,[(x+P2,y) for x,y in hm.SKIN[n]]); inn=hm.poly(a.shape,[(x+P2,y) for x,y in hm.INNER[n]])
    skin=cv2.GaussianBlur((sk&~inn).astype(np.float32),(0,0),2.5)*(1-m)*a
    return dict(A=(a*255).astype(np.uint8),R=R.astype(np.uint8),H=H.astype(np.float32),skin=skin.astype(np.float32))
STY={'藝瑟1':('yeseul','/mnt/project-files/髮型髮色/試畫_藝瑟.webp',1500),'泰梨1':('taeri','/mnt/project-files/髮型髮色/試畫_泰梨.webp',520),'日和1':('hiyori','/mnt/project-files/髮型髮色/試畫_日和.webp',1100),'夏恩1':('haeun','/mnt/project-files/髮型髮色/試畫_夏恩.webp',900),'河嵐1':('haram','/mnt/project-files/髮型髮色/試畫_河嵐.webp',560),
 '藝瑟2':('yeseul','/tmp/b/i/b_m1.png',1300),'泰梨2':('taeri','/tmp/b/i/b_m2.png',560),'日和2':('hiyori','/tmp/b/i/b_m3.png',1200),'夏恩2':('haeun','/tmp/b/i/b_m4.png',700),'河嵐2':('haram','/tmp/b/i/b_m5.png',620)}
def one(k):
    cv2.setNumThreads(1); n,p,low=STY[k]
    cut=(lambda m:m.__setitem__((slice(1110,None),slice(P2+190,P2+790)),0)) if n=='yeseul' else None
    r=build(n,p,low,cut); np.savez('/tmp/b/L_'+k+'.npz',**r)
    bg=np.array([233,229,222.]); al=r['H']; im=r['R']*al[...,None]+bg*(1-al[...,None]); return k,im[:1100].astype(np.uint8)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(4) as p: T=dict(p.map(one,STY))
    o=Image.new('RGB',(5*480,2*560),(233,229,222))
    for i,k in enumerate(STY):
        t=Image.fromarray(T[k]); t=t.resize((480,int(t.height*480/t.width))); o.paste(t,((i%5)*480,(i//5)*560))
    o.save('/tmp/b/L.jpg',quality=90)
