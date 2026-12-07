# 用辨識出來的字和歌詞逐字比對(韓文拆成聲母、韻母、韻尾算相似度),在每段的時間範圍內找錨點;輸出每一句的估計開始時間
import sys,json,re
SJ,AJ,OUT=sys.argv[1:4]
song=json.load(open(SJ,encoding='utf-8')); asr=json.load(open(AJ,encoding='utf-8'))
EN={'chase':'체이스','stay':'스테이','with':'위드','me':'미','catch':'캐치','if':'이프','you':'유','can':'캔','oh':'오'}
def hang(s):
    s=re.sub(r'[A-Za-z]+',lambda m:EN.get(m.group(0).lower(),''),s)
    return [c for c in s if 0xAC00<=ord(c)<=0xD7A3]
def jamo(c): x=ord(c)-0xAC00; return x//588,(x%588)//28,x%28
VG={0:0,1:0,2:1,3:1,4:2,5:2,6:3,7:3,8:4,9:4,10:4,11:4,12:4,13:5,14:5,15:5,16:5,17:5,18:6,19:6,20:7}
def sim(a,b):
    A,B=jamo(a),jamo(b); return .38*(A[0]==B[0])+.42*(A[1]==B[1])+.12*(VG[A[1]]==VG[B[1]])+.08*(A[2]==B[2])
bs=60/song['bpm']; S=song['sections']; st=[0 if i==0 else song['downbeat']+(s['bar']-1)*4*bs for i,s in enumerate(S)]
LY=[]   # (字, 段, 句, 句內第幾字)
for si,s in enumerate(S):
    for li,l in enumerate(s['lines']):
        for k,c in enumerate(hang(l['ko'])): LY.append((c,si,li,k))
AS=[]
for t,tok in asr:
    hs=hang(tok)
    for k,c in enumerate(hs): AS.append((t+.12*k,c))
n,m=len(LY),len(AS); NEG=-1e9
win=[(st[si]-3,(st[si+1] if si+1<len(S) else song['end'])+1) for si in range(len(S))]
import numpy as np
D=np.zeros((n+1,m+1)); P=np.zeros((n+1,m+1),np.int8)
D[0,:]=0   # ASR 前面可以略過(半全域)
for i in range(1,n+1): D[i,0]=D[i-1,0]-.3; P[i,0]=1
for i in range(1,n+1):
    c,si,li,k=LY[i-1]; w0,w1=win[si]
    for j in range(1,m+1):
        t,a=AS[j-1]
        best=D[i-1,j]-.3; p=1
        v=D[i,j-1]-.25
        if v>best: best=v; p=2
        if w0<=t<=w1:
            v=D[i-1,j-1]+2*sim(c,a)-.9
            if v>best: best=v; p=3
        D[i,j]=best; P[i,j]=p
i,j=n,int(np.argmax(D[n])); M=[]
while i>0 and j>0:
    p=P[i,j]
    if p==3: M.append((i-1,j-1)); i-=1; j-=1
    elif p==1: i-=1
    else: j-=1
while i>0: i-=1
anc={}
for li_,j in M:
    c,si,li,k=LY[li_]; t,a=AS[j]; s=sim(c,a)
    if s<.6: continue
    L=S[si]['lines'][li]; ns=max(1,len(hang(L['ko']))); per=max(.12,min(.35,L['sec']/ns*.9))
    anc.setdefault((si,li),[]).append(t-k*per)
out={}
for (si,li),v in anc.items():
    v=sorted(v); out[f'{si}-{li}']={'t':round(float(np.median(v[:4])),2),'n':len(v)}
json.dump(out,open(OUT,'w'),indent=0)
print(len(LY),'syllables',len(AS),'asr',len(M),'matched',len(out),'lines with anchors of',sum(len(s['lines']) for s in S))
