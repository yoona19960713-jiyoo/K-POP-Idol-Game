import librosa, numpy as np, json
y,sr=librosa.load('/mnt/user-data/uploads/Chase.mp3',sr=22050,mono=True)
g=json.load(open('grid.json')); P=60/g['bpm']; d0=g['phase']+P   # 第一小節第一拍
bar=4*P; nb=int((len(y)/sr-d0)//bar)+1
edges=d0+np.arange(nb+1)*bar
hop=512; fps=sr/hop
yh,yp=librosa.effects.hpss(y)
ch=librosa.feature.chroma_cqt(y=yh,sr=sr,hop_length=hop)
mf=librosa.feature.mfcc(y=y,sr=sr,n_mfcc=13,hop_length=hop)
rms=librosa.feature.rms(y=y,hop_length=hop)[0]; rp=librosa.feature.rms(y=yp,hop_length=hop)[0]
cen=librosa.feature.spectral_centroid(y=y,sr=sr,hop_length=hop)[0]
fr=(edges*fps).astype(int)
def agg(X): return np.stack([X[...,a:b].mean(-1) if b>a else X[...,a:a+1].mean(-1) for a,b in zip(fr[:-1],fr[1:])],-1)
C=agg(ch); Mf=agg(mf); R=20*np.log10(agg(rms)+1e-9); Rp=20*np.log10(agg(rp)+1e-9); Ce=agg(cen)
F=np.vstack([librosa.util.normalize(C,axis=0), (Mf[1:]-Mf[1:].mean(1,keepdims=True))/(Mf[1:].std(1,keepdims=True)+1e-6)*0.5, ((R-R.mean())/R.std())[None]*1.5])
Fn=F/np.linalg.norm(F,axis=0)
SS=Fn.T@Fn; K=4; n=SS.shape[0]
ker=np.kron(np.array([[1,-1],[-1,1]]),np.ones((K,K)))
nov=np.zeros(n)
for i in range(K,n-K): nov[i]=(SS[i-K:i+K,i-K:i+K]*ker).sum()
nov=nov/nov.max()
print('bars',n,'bar sec',round(bar,4),'first downbeat',round(d0,3))
for i in range(n):
  t=edges[i]; m,s=divmod(t,60)
  print(f"bar {i+1:3d} {int(m)}:{s:05.2f} rms {R[i]:6.1f} perc {Rp[i]:6.1f} cen {Ce[i]/1000:4.1f}k nov {nov[i]:.2f}{' <==' if nov[i]>.35 and nov[i]==nov[max(0,i-2):i+3].max() else ''}")
np.save('nov.npy',nov)
