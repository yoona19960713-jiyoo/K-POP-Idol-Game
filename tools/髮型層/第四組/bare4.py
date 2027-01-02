# 藝瑟的補圖(日和、夏恩的舞台服 C-01~06 用 WHO=hiyori、WHO=haeun)(頭髮盤起來)→ 去背、對到表情組的框,存成 1 倍、左右各多 120、高 720 的透明圖
import sys,glob,os,cv2,numpy as np; sys.path.insert(0,'/tmp/b'); cv2.setNumThreads(1)
from PIL import Image
from hs import CROP,base; from layer import bgfit; import hm
import onnxruntime as o
n=os.environ.get('WHO','yeseul'); cw,ch=CROP[n]; fx,fy=hm.FACE[n]; n1=cv2.resize(base(n),(cw,ch),interpolation=cv2.INTER_AREA); T=cv2.cvtColor(n1[fy-45:fy+50,fx-50:fx+50,:3],cv2.COLOR_RGB2GRAY)
so=o.SessionOptions(); so.intra_op_num_threads=1; S=None
def seg(im):
    global S
    if S is None: S=o.InferenceSession('/tmp/p/isnet.onnx',so)
    f=im.astype(np.float32)/255; h,w=f.shape[:2]; k=1024/max(h,w); r=cv2.resize(f,(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA); p=np.zeros((1024,1024,3),np.float32); y=(1024-r.shape[0])//2;x=(1024-r.shape[1])//2; p[y:y+r.shape[0],x:x+r.shape[1]]=r
    m=S.run(None,{S.get_inputs()[0].name:p.transpose(2,0,1)[None]})[0][0,0]; return cv2.resize(m[y:y+r.shape[0],x:x+r.shape[1]],(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
def bare(im):
    G0=seg(im); r=cv2.matchTemplate(cv2.cvtColor(im,cv2.COLOR_RGB2GRAY)[:420],T,cv2.TM_CCOEFF_NORMED); _,sc,_,(x,y)=cv2.minMaxLoc(r); ox,oy=x-fx+50,y-fy+45
    pd=lambda a,m,v=0:cv2.copyMakeBorder(a,60,60,120,120,m,value=v)[oy+60:oy+60+840,ox:ox+cw+240]
    f=pd(im,cv2.BORDER_REPLICATE).astype(np.float32); G=pd(G0.astype(np.float32),cv2.BORDER_CONSTANT); ins=pd(np.ones(im.shape[:2],np.float32),cv2.BORDER_CONSTANT); B,_=bgfit(f); d=np.abs(f-B).max(2)
    core=(d>55).astype(np.float32); bl=lambda x:cv2.blur(x,(11,11)); F=bl(f*core[...,None])/np.maximum(bl(core),1e-3)[...,None]; v=F-B
    a=np.clip(((f-B)*v).sum(2)/np.maximum((v*v).sum(2),1),0,1); a[bl(core)<.01]=0
    a=np.where(G>.9,1,np.where(G<.05,0,np.minimum(a,G*1.6))); a=np.clip((a-.05)/.9,0,1)*(ins>.5)
    # 圍起來的小空隙(手臂和腰之間、包包背帶裡):顏色就是底色、而且一整塊都平 → 背景
    q=(cv2.blur(np.abs(f-B).max(2),(3,3))<11).astype(np.uint8); q=cv2.erode(q,np.ones((3,3),np.uint8)); n,lb,st,_=cv2.connectedComponentsWithStats(q,connectivity=4); D3=np.abs(f-B).max(2); ok=np.zeros(n,bool)
    for k in range(1,n):
        if st[k,4]>=20:
            m=lb==k; ok[k]=(np.median(D3[m])<=2.2 and f[m].std(0).max()<=2.4) or (st[k,4]>=70 and np.median(D3[m])<=3.4 and np.abs(np.median((f-B)[m],0)).max()<=1 and f[m].std(0).max()<=4 and cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((6,6),np.uint8)).any())
    g=cv2.dilate(ok[lb].astype(np.uint8),np.ones((5,5),np.uint8))
    ring=(g>0)&(np.abs(f-B).max(2)<30); a=np.where(ring,np.minimum(a,np.clip((np.abs(f-B).max(2)-9)/40,0,1)),a)
    fg=np.where((a>.97)[...,None],f,F).clip(0,255); fg=np.where((a>.02)[...,None],fg,0)
    return np.dstack([fg,a*255]).round().astype(np.uint8)[:720],sc,(ox,oy)
if __name__=='__main__':
    for fn in sys.argv[2:]:
        a,sc,of=bare(np.array(Image.open(fn).convert('RGB'))); c=os.path.basename(fn).rsplit('.',1)[0]; Image.fromarray(a).save(f'{sys.argv[1]}/{c}.webp',quality=90,method=5,alpha_quality=95); print(c,round(float(sc),3),of,flush=True)
