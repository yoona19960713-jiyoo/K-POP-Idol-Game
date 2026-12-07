# 自動逐句對拍第 3 版:整首一起排(不再被段落邊界卡死)。分數=人聲起音+Whisper 錨點(主要)+zipformer 錨點(次要)+段落位置(寬鬆)+句長接近錄音室秒數
import sys,json,numpy as np,librosa
V,SJ,AW,AZ,OUT=sys.argv[1:6]
song=json.load(open(SJ,encoding='utf-8')); AW=json.load(open(AW)); AZ=json.load(open(AZ))
y,sr=librosa.load(V,sr=22050,mono=True); hop=220; fr=sr/hop
rms=librosa.feature.rms(y=y,frame_length=1024,hop_length=hop)[0]; db=20*np.log10(rms+1e-6); ref=np.percentile(db,97); act=np.clip((db-(ref-30))/24,0,1)
on=librosa.onset.onset_strength(y=y,sr=sr,hop_length=hop); on=on/np.percentile(on,99); N=len(act)
def win(a,t0,t1):
    i0=max(0,int(t0*fr)); i1=min(N,int(t1*fr)); return a[i0:i1].mean() if i1>i0 else 0
def score(t):
    after=win(act,t+.02,t+.32); before=win(act,t-.40,t-.06); o=on[max(0,int((t-.05)*fr)):int((t+.09)*fr)+1].max(initial=0)
    return 1.6*(after-before)+.8*after+.5*min(o,1.5)-.3
bs=60/song['bpm']; dbt=song['downbeat']; S=song['sections']; end=song['end']
st=[0 if i==0 else dbt+(s['bar']-1)*4*bs for i,s in enumerate(S)]; en=[st[i+1] if i+1<len(S) else end for i in range(len(S))]
cand=np.arange(dbt-2*bs, end-bs, bs/2); cand=cand[cand>=0]; M=len(cand); base=np.array([score(t) for t in cand])
LN=[]   # 每一句:(段, 句, 分數陣列, 句長)
for si,s in enumerate(S):
    nom=np.array([max(.5,l['sec']) for l in s['lines']]); L=en[si]-st[si]; inst=s.get('inst',0)
    k=max(L*(nom.sum()/(nom.sum()+inst*.6)),1)/max(nom.sum(),1e-3) if len(nom) else 1
    for li,l in enumerate(s['lines']):
        sc=base.copy()
        a=AW.get(f'{si}-{li}')
        if a: sc+=min(3.0,1.2+.6*a['n'])*np.exp(-((cand-a['t'])/.8)**2)
        z=AZ.get(f'{si}-{li}')
        if z: sc+=min(1.0,.4+.2*z['n'])*np.exp(-((cand-z['t'])/.5)**2)
        out=np.maximum(0,st[si]-3-cand)+np.maximum(0,cand-(en[si]-.5)); sc-=0.12*out/bs   # 段落外每拍扣 0.12(寬鬆)
        LN.append((si,li,sc,max(.5,l['sec'])*k))
n=len(LN); NEG=-1e9; D=np.full((n,M),NEG); B=np.zeros((n,M),int); D[0]=LN[0][2]
for i in range(1,n):
    g=LN[i-1][3]; prev=D[i-1]
    for j in range(M):
        d=cand[j]-cand[:j]; ok=(d>=max(.45,bs*.9))&(prev[:j]>NEG/2)
        if not ok.any(): continue
        v=np.where(ok,prev[:j]-.9*np.log(np.maximum(d,1e-3)/g)**2,NEG); jj=int(np.argmax(v)); D[i,j]=v[jj]+LN[i][2][j]; B[i,j]=jj
j=int(np.argmax(D[n-1])); path=[j]
for i in range(n-1,0,-1): j=B[i,j]; path.append(j)
path=path[::-1]
res=[[] for _ in S]
for (si,li,sc,g),p in zip(LN,path):
    t=float(cand[p]); a=AW.get(f'{si}-{li}')
    res[si].append({'t':round(t,3),'beat':float(round((t-st[si])/bs*2)/2),'conf':round(float(base[p]),2),'anc':a['t'] if a else None,'ancN':a['n'] if a else 0,'ko':S[si]['lines'][li]['ko']})
json.dump({'sections':[{'name':s['name'],'t0':round(st[i],3),'lines':res[i]} for i,s in enumerate(S)]},open(OUT,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
for i,s in enumerate(S): print(s['name'], [l['beat'] for l in res[i]])
