# 歌曲段落分析(2026-11-03 第四個大腦,〈LETTER〉用):固定節拍格+每小節特徵(MFCC+chroma)的變化點,印出每小節的時間、音量、變化量
# 用法:python3 歌曲段落分析.py 歌.mp3 最低BPM 最高BPM   例:python3 歌曲段落分析.py Letter.mp3 67.3 68.8
# 看「top 2-bar novelty」對照企劃的段落小節數,決定每段起點的小節,寫進 assets/song/list.json 的 sync(sections 的 name 與 bar、downbeat=第一小節的秒數、bpm、end)
import librosa, numpy as np, json, sys
y,sr=librosa.load(sys.argv[1],sr=22050,mono=True); D=len(y)/sr
hop=256; fps=sr/hop
oenv=librosa.onset.onset_strength(y=y,sr=sr,hop_length=hop)
# 固定格:BPM 67.3~68.8、相位
best=None
for bpm in np.arange(float(sys.argv[2]),float(sys.argv[3]),0.01):
  P=60/bpm
  for ph in np.arange(0,P,0.005):
    ts=np.arange(ph,D-0.05,P); v=np.interp(ts*fps,np.arange(len(oenv)),oenv).mean()
    if best is None or v>best[0]: best=(v,bpm,ph)
v,bpm,ph=best; P=60/bpm; print('grid bpm',round(bpm,3),'phase',round(ph,3))
beats=np.arange(ph,D,P)
rms=librosa.feature.rms(y=y,hop_length=hop)[0]
M=librosa.feature.mfcc(y=y,sr=sr,hop_length=hop,n_mfcc=13); C=librosa.feature.chroma_cqt(y=y,sr=sr,hop_length=hop)
F=np.vstack([librosa.util.normalize(M,axis=1),C])
def bf(t0,t1): a,b=int(t0*fps),int(t1*fps); return F[:,a:b].mean(axis=1), 20*np.log10(rms[a:b].mean()+1e-9), oenv[a:b].mean()
res={}
for off in range(4):   # 哪一拍是小節的第一拍
  bars=beats[off::4]; feats=[bf(bars[i],bars[i]+4*P) for i in range(len(bars)) if bars[i]+4*P<=D+P]
  X=np.array([f[0] for f in feats]); nov=[0]+[float(np.linalg.norm(X[i]-X[i-1])) for i in range(1,len(X))]
  res[off]=(np.mean(sorted(nov)[-10:]),bars,feats,nov)
off=max(res,key=lambda k:res[k][0]); _,bars,feats,nov=res[off]
print('downbeat offset',off,'first bar',round(bars[0],2),'bar sec',round(4*P,3),'n bars',len(feats))
# 2 小節窗的 novelty(前兩小節 vs 後兩小節)
X=np.array([f[0] for f in feats]); n2=[0,0]+[float(np.linalg.norm(X[i:i+2].mean(0)-X[i-2:i].mean(0))) for i in range(2,len(X)-1)]
rows=[]
for i,f in enumerate(feats):
  rows.append(f'{i+1:2d} {bars[i]:6.1f}s {f[1]:6.1f}dB on{f[2]:.2f} nv{nov[i]:.2f} n2{(n2[i] if i<len(n2) else 0):.2f}')
print('\n'.join(rows))
top=sorted(range(len(n2)),key=lambda i:-n2[i])[:14]; print('top 2-bar novelty bars:',sorted((i+1,round(bars[i],1)) for i in top))
json.dump({'bpm':bpm,'phase':ph,'bars':[float(b) for b in bars[:len(feats)]]},open('段落分析_grid.json','w'))
