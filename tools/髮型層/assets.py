import sys,json; sys.path.insert(0,'/tmp/b')
from comp2 import *
from layer import STY
O='/home/user/k-pop-idol-game/www/assets/hair/'; META={}
def sv(a,fn,q=88): Image.fromarray(a).save(O+fn,quality=q,method=6,alpha_quality=92)
for sty,(n,_,_) in STY.items():
    L=np.load(f'/tmp/b/L_{sty}.npz'); R=L['R']; H=L['H'].copy(); sk=L['skin']
    k,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate((H>.25).astype(np.uint8),np.ones((7,7)))); H*=np.where(st[:,4]>4000,1,0)[lb]*(lb>0)
    i=sty[-1]; m={}
    def put(al,suf):
        ys,xs=np.where(al>.02); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; a=np.dstack([R[y0:y1,x0:x1],(al[y0:y1,x0:x1]*255).round().astype(np.uint8)]); sv(a,f'{n}_{i}{suf}.webp'); return [int(x0-P2),int(y0)]
    if sty=='日和2':
        Ls,A,B=hm.lab(R); q=np.zeros(H.shape,bool); q[60:330,P2+500:P2+800]=1; rb=cv2.GaussianBlur(cv2.dilate(((Ls>62)&q&(H>.3)).astype(np.uint8),np.ones((7,7))).astype(np.float32),(0,0),1)*H; m['o']=put(rb,'o')
    m['h']=put(H,''); m['s']=put(sk,'s')
    if sty in FRONT: m['f']=[list(p) for p in FRONT[sty]]
    META.setdefault(n,{})[i]=m
for n in CROP:
    N,mo=basic(n); g=cv2.resize(mo,(mo.shape[1]//2,mo.shape[0]//2),interpolation=cv2.INTER_AREA); ys=np.where(g.max(1)>.02)[0].max()+2; Image.fromarray((g[:ys]*255).astype(np.uint8)).save(O+f'{n}_m.webp',quality=90,method=6)
    fx,fy=hm.FACE[n]; x0,y0=(fx-72)*2,max(0,(fy-66)*2); T=[]
    for e in hm.EXS:
        a=np.array(Image.open(hm.R+n+'_'+e+'.webp').convert('RGBA')); m,_=hm.mask(n,a); T.append((m[y0:y0+264,x0:x0+288]*255).astype(np.uint8))
    T=[t if t.shape==(264,288) else cv2.copyMakeBorder(t,0,264-t.shape[0],0,288-t.shape[1],cv2.BORDER_CONSTANT) for t in T]
    Image.fromarray(np.vstack([np.hstack(T[r*4:r*4+4]) for r in range(3)])).save(O+f'{n}_x.webp',quality=80,method=6)
    META[n]['x']=[x0,y0]; META[n]['skin']=hm.SKIN[n]; META[n]['inner']=hm.INNER[n]; META[n]['sh']=hm.SH[n]; META[n]['low']=hm.LOW[n]
json.dump(META,open('/tmp/b/meta.json','w'),separators=(',',':'))
