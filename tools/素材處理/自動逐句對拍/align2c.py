# 自動逐句對拍第 2 版:起音分數+辨識錨點;同名、同句數、同長度的段落(兩次副歌、兩次導歌)一起對,句子位置相同
import sys,json,numpy as np,librosa
V,SJ,OUT,AJ=sys.argv[1:5]; song=json.load(open(SJ,encoding='utf-8')); ANC=json.load(open(AJ))
y,sr=librosa.load(V,sr=22050,mono=True); hop=220; fr=sr/hop
rms=librosa.feature.rms(y=y,frame_length=1024,hop_length=hop)[0]; db=20*np.log10(rms+1e-6); ref=np.percentile(db,97); act=np.clip((db-(ref-30))/24,0,1)
on=librosa.onset.onset_strength(y=y,sr=sr,hop_length=hop); on=on/np.percentile(on,99); N=len(act)
def win(a,t0,t1):
    i0=max(0,int(t0*fr)); i1=min(N,int(t1*fr)); return a[i0:i1].mean() if i1>i0 else 0
def score(t):
    after=win(act,t+.02,t+.32); before=win(act,t-.40,t-.06); o=on[max(0,int((t-.05)*fr)):int((t+.09)*fr)+1].max(initial=0)
    return 1.6*(after-before)+.8*after+.5*min(o,1.5)-.3-(2.0 if after<.15 else 0)   # 之後沒人在唱的地方不可能是句首
bs=60/song['bpm']; dbt=song['downbeat']; S=song['sections']; end=song['end']
st=[0 if i==0 else dbt+(s['bar']-1)*4*bs for i,s in enumerate(S)]; en=[st[i+1] if i+1<len(S) else end for i in range(len(S))]
def lineSC(si,offs):
    t0=st[si]; out=[]; base=np.array([score(t0+o*bs) for o in offs])
    for i in range(len(S[si]['lines'])):
        a=ANC.get(f'{si}-{i}'); b=np.zeros(len(offs))
        for x in (a if isinstance(a,list) else [a] if a else []):
            w=x.get('w',min(1.8,.6+.3*x['n'])); b=b+w*np.exp(-((t0+offs*bs-x['t'])/x.get('sd',.45))**2)
        out.append(base+b)
    return out,base
def dp(SC,offs,gap,length):
    n=len(SC); M=len(offs); NEG=-1e9; D=np.full((n,M),NEG); B=np.zeros((n,M),int)
    D[0]=SC[0]-0.15*np.maximum(0,-offs)
    for i in range(1,n):
        for j in range(M):
            d=(offs[j]-offs[:j])*bs; ok=(d>=max(.45,bs*.9))&(D[i-1,:j]>NEG/2)
            if not ok.any(): continue
            v=np.where(ok,D[i-1,:j]-1.2*np.log(np.maximum(d,1e-3)/gap[i-1])**2,NEG); jj=int(np.argmax(v)); D[i,j]=v[jj]+SC[i][j]; B[i,j]=jj
    rem=length-offs*bs; tail=np.where(rem>0,-1.0*np.log(np.maximum(rem,.3)/gap[-1])**2,NEG)
    j=int(np.argmax(D[n-1]+tail)); path=[j]
    for i in range(n-1,0,-1): j=B[i,j]; path.append(j)
    return path[::-1]
groups={}
for si,s in enumerate(S): groups.setdefault((s['name'],len(s['lines']),round((en[si]-st[si])/bs)),[]).append(si)
res={}
for key,mem in groups.items():
    si0=mem[0]; length=en[si0]-st[si0]; offs=np.arange(-4,(length/bs)-1,0.5)
    SCs=[lineSC(si,offs) for si in mem]; n=len(S[si0]['lines'])
    if n==0: 
        for si in mem: res[si]=[]
        continue
    SC=[sum(x[0][i] for x in SCs)/len(mem) for i in range(n)]
    nom=np.mean([[max(.5,l['sec']) for l in S[si]['lines']] for si in mem],0); inst=np.mean([S[si].get('inst',0) for si in mem])
    voc=length*(nom.sum()/(nom.sum()+inst*.6)); gap=nom*max(voc,1)/nom.sum()
    path=dp(SC,offs,gap,length)
    for si,x in zip(mem,SCs):
        res[si]=[{'t':round(float(st[si]+offs[p]*bs),3),'beat':float(offs[p]),'conf':round(float(x[1][p]),2),'anc':(lambda a:(a[0] if isinstance(a,list) else a or {}).get('t'))(ANC.get(f'{si}-{i}')),'ko':S[si]['lines'][i]['ko']} for i,p in enumerate(path)]
json.dump({'sections':[{'name':s['name'],'t0':round(st[i],3),'lines':res[i]} for i,s in enumerate(S)]},open(OUT,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
for i,s in enumerate(S):
    print('##',s['name'],round(st[i],2),'joint' if len(groups[(s['name'],len(s['lines']),round((en[i]-st[i])/bs))])>1 else '')
    for l in res[i]: m,sx=divmod(l['t'],60); print(f"   {int(m)}:{sx:05.2f} b{l['beat']:>5} c{l['conf']:>5} a{l['anc']}  {l['ko'][:18]}")
