# Whisper 每段的文字 → 每一句的錨點:逐句在每段文字裡做局部比對(韓文字拆聲母韻母韻尾),位置照那段裡「有在唱」的時間比例換算成秒
import sys,json,re,numpy as np,librosa
SJ,WJ,V,OUT=sys.argv[1:5]
song=json.load(open(SJ,encoding='utf-8')); WS=json.load(open(WJ,encoding='utf-8'))
EN={'chase':'체이스','stay':'스테이','with':'위드','me':'미','catch':'캐치','if':'이프','you':'유','can':'캔','oh':'오'}
def hang(s):
    s=re.sub(r'[A-Za-z]+',lambda m:EN.get(m.group(0).lower(),''),s); return [c for c in s if 0xAC00<=ord(c)<=0xD7A3]
def jamo(c): x=ord(c)-0xAC00; return x//588,(x%588)//28,x%28
def sim(a,b):
    A,B=jamo(a),jamo(b); return .4*(A[0]==B[0])+.45*(A[1]==B[1])+.15*(A[2]==B[2])
y,sr=librosa.load(V,sr=16000,mono=True); hop=160; rms=librosa.feature.rms(y=y,frame_length=640,hop_length=hop)[0]
db=20*np.log10(rms+1e-6); act=(db>np.percentile(db,97)-28).astype(float)
bs=60/song['bpm']; S=song['sections']; st=[0 if i==0 else song['downbeat']+(s['bar']-1)*4*bs for i,s in enumerate(S)]; en=[st[i+1] if i+1<len(S) else song['end'] for i in range(len(S))]
def t_at(t0,dur,frac):
    a=int(t0*100); b=int((t0+dur)*100); seg=act[a:b]
    if seg.sum()<5: return t0+dur*frac
    c=np.cumsum(seg)/seg.sum(); k=int(np.searchsorted(c,frac)); return t0+k/100
def sw(L,W):
    n,m=len(L),len(W); H=np.zeros((n+1,m+1)); best=(0,0,0,0)
    for i in range(1,n+1):
        for j in range(1,m+1):
            v=max(0,H[i-1,j-1]+2*sim(L[i-1],W[j-1])-.9,H[i-1,j]-.5,H[i,j-1]-.5); H[i,j]=v
            if v>best[0]: best=(v,i,j,0)
    # 回推起點
    v,i,j,_=best
    while i>0 and j>0 and H[i,j]>0:
        if H[i,j]==H[i-1,j-1]+2*sim(L[i-1],W[j-1])-.9: i-=1; j-=1
        elif H[i,j]==H[i-1,j]-.5: i-=1
        else: j-=1
    return v,i,j,best[1]   # 分數、句內起點、段內起點、句內終點
est={}
for si,s in enumerate(S):
    for li,l in enumerate(s['lines']):
        L=hang(l['ko'])
        if len(L)<2: continue
        per=max(.12,min(.35,l['sec']/len(L)*.9))
        for t0,dur,txt in WS:
            W=hang(txt)
            if len(W)<2: continue
            v,i0,j0,i1=sw(L,W)
            if v/(len(L)*1.1)<.45 or (i1-i0)<max(2,len(L)*.5): continue
            t=t_at(t0,dur,j0/len(W))-i0*per
            if st[si]-8<=t<=en[si]+3: est.setdefault(f'{si}-{li}',[]).append((round(t,2),round(v/(len(L)*1.1),2)))
out={}
for k,v in est.items():
    ts=sorted(x[0] for x in v); med=float(np.median(ts)); close=[x for x in ts if abs(x-med)<1.5]
    close=close or [min(ts,key=lambda x:abs(x-med))]; out[k]={'t':round(float(np.median(close)),2),'n':len(close)}
json.dump(out,open(OUT,'w'),indent=0); print(OUT,len(out),'lines anchored of',sum(len(s['lines']) for s in S))
