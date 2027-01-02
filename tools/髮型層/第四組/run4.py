import sys,glob,os; sys.path.insert(0,'/tmp/b')
from layer4 import *
from orn4 import orn
from PIL import Image
from multiprocessing import Pool
N={v:k for k,v in ZH.items()}; MN=dict(ys='yeseul',tr='taeri',hy='hiyori',he='haeun',hr='haram')
def src():
    o={}
    for f in sorted(glob.glob('/tmp/h4/*.webp')): k=os.path.basename(f)[:-5]; o[k]=(MN[k[:2]],f)
    return o
from orn4 import P as ORNK
def b1(a):
    k,n,f=a; cv2.setNumThreads(1); r=build4(n,f); np.savez(f'/tmp/b/Q_{k}.npz',**r); bd=(r['A']>140)&(r['H']<.3)&(r['seg']<.3); bd[:hm.SH[n]-120]=0; return k,n,bd[:1440],round(float(r['score']),3)
def b2(a):
    k,n=a; cv2.setNumThreads(1); r=dict(np.load(f'/tmp/b/Q_{k}.npz')); r=clean4(n,r); BODY=np.load('/tmp/b/BODY.npz')[n]; OR=orn(k,r['H'].shape,np.load('/tmp/b/ORIG.npz')[k]) if k in ORNK else None
    if OR: M,O,R0=OR; r['H']=np.maximum(r['H'],M); r['R']=(r['R']*(1-M[...,None])+R0*M[...,None]).astype(np.uint8); r['skin']=r['skin']*(1-M)
    q=finish4(n,r,BODY,front=True if k=='tr11' else 'lock' if k in('ys6','ys12','ys15','ys16','ys17','ys18','ys19') else False); r['H']=q['H']; r['R']=q['R']; np.savez(f'/tmp/b/M_{k}.npz',f=np.array(q['f'] or [],np.int32),**({'O':O} if OR else {}),**{x:r[x] for x in('H','R','skin','A')}); v=view(r,q['f']); hh=min(1440,v.shape[0]); return k,cv2.resize(v[:hh],(420,int(hh*420/v.shape[1])),interpolation=cv2.INTER_AREA),q['behind'],len(q['f'] or [])
def sheet(T,out,cols=7):
    H=max(t.shape[0] for _,t in T); rows=[]
    for i in range(0,len(T),cols):
        row=[]
        for k,t in T[i:i+cols]: t=cv2.copyMakeBorder(t,0,H-t.shape[0],0,0,cv2.BORDER_CONSTANT,value=(120,200,120)).copy(); cv2.putText(t,k,(6,26),cv2.FONT_HERSHEY_SIMPLEX,.8,(0,0,0),2); row.append(t)
        row+=[row[0]*0]*(cols-len(row)); rows.append(np.hstack(row))
    Image.fromarray(np.vstack(rows)).save(out,quality=86)
if __name__=='__main__':
    S=src() if sys.argv[1]=='new' else {k:v for k,v in {os.path.basename(f)[:4].replace('_',''):(N[os.path.basename(f)[:2]],f) for f in sorted(glob.glob('/mnt/project-files/髮型髮色/第三組_每人再加3種/*_*_*.webp'))}.items()}
    want=sys.argv[2:]; S={k:v for k,v in S.items() if not want or k in want}
    if '-2' in want: want.remove('-2'); S={k:v for k,v in S.items() if not want or k in want} if want else {k:v for k,v in src().items()}; A=[]
    else: A=None
    with Pool(4) as p:
        A=A if A is not None else p.map(b1,[(k,*v) for k,v in S.items()],chunksize=1); BO=dict(np.load('/tmp/b/BODY.npz'))
        for k,n,bd,s in A:
            o=BO[n]; h=min(len(o),len(bd)); o[:h]|=bd[:h]
            if s<.9: print('對位',k,s)
        for n in BO: BO[n]=cv2.morphologyEx(BO[n].astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)))>0
        np.savez('/tmp/b/BODY.npz',**BO); T=p.map(b2,[(k,v[0]) for k,v in S.items()],chunksize=1)
    for k,_,b,f in T: print(k,'後面',b,'點',f,end=' | ')
    sheet([(k if k.isascii() else str(i),t) for i,(k,t,_,_) in enumerate(T)],sys.argv[1]=='new' and want and '/tmp/b/S4p.jpg' or '/tmp/b/S4.jpg')
