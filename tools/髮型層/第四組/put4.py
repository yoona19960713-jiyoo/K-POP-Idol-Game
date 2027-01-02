# M_*.npz → 遊戲素材+hair.js 的 META(寫到 argv[1] 那個 www 複本)
import sys,json,os,glob; sys.path.insert(0,'/tmp/b')
from layer4 import *
from PIL import Image
from multiprocessing import Pool
W=sys.argv[1]; O=W+'/assets/hair/'; MN=dict(ys='yeseul',tr='taeri',hy='hiyori',he='haeun',hr='haram'); NM=json.load(open('/home/user/k-pop-idol-game/tools/髮型層/第四組_70款.json'))
def one(f):
    k=os.path.basename(f)[2:-4]; n=MN.get(k[:2]); 
    if not n: return None
    L=np.load(f); R=L['R']; j=k[2:]; m={}
    def put(al,suf):
        ys,xs=np.where(al>.02); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),min(1440,ys.max()+1); a=(al[y0:y1,x0:x1].clip(0,1)*255).round().astype(np.uint8); C=R[y0:y1,x0:x1].copy(); C[a==0]=0; Image.fromarray(np.dstack([C,a])).save(O+f'{n}_{j}{suf}.webp',quality=88,method=6,alpha_quality=92); return [int(x0-P2),int(y0)]
    if 'O' in L and L['O'].max()>.5: m['o']=put(L['O'],'o')
    m['h']=put(L['H'],''); m['s']=put(L['skin'],'s')
    if len(L['f']): m['f']=L['f'].tolist()
    return k,n,j,m
if __name__=='__main__':
    with Pool(4) as p: T=[t for t in p.map(one,sorted(glob.glob('/tmp/b/M_*.npz'))) if t]
    js=open(W+'/hair.js',encoding='utf8').read(); i=js.index('const META=')+11; META,e=json.JSONDecoder().raw_decode(js[i:])
    for k,n,j,m in T: META[n][j]=m
    js=js[:i]+json.dumps(META,separators=(',',':'))+js[i+e:]
    a=js.index('const STYLE='); b=js.index('};',a)+1; import re
    st=js[a:b]
    for mid in MN:
        L=sorted([t for t in T if t[0][:2]==mid],key=lambda t:int(t[2]))
        for k,n,j,m in L:
            if not re.search(mid+r':\[(?:\["\d+","[^"]*"\],)*\["'+j+'"',st): q=st.index(mid+':[['); z=st.index(']]',q)+1; st=st[:z]+f',["{j}","{NM.get(k,["試"])[0]}"]'+st[z:]
    js=js[:a]+st+js[b:]; open(W+'/hair.js','w',encoding='utf8').write(js); print(len(T),'款',sum(os.path.getsize(f) for f in glob.glob(O+'*.webp'))>>10,'KB')
