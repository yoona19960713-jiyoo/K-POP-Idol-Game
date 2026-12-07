import librosa, numpy as np, json
y,sr=librosa.load('/mnt/user-data/uploads/Chase.mp3',sr=44100,mono=True)
hop=128; oenv=librosa.onset.onset_strength(y=y,sr=sr,hop_length=hop); fps=sr/hop
# 固定節拍格:找最佳 BPM 與相位(onset 在格點上的總和)
best=None
for bpm in np.arange(130.6,131.8,0.01):
  P=60/bpm
  for ph in np.arange(0,P,0.004):
    ts=np.arange(ph,len(y)/sr-0.05,P); v=np.interp(ts*fps,np.arange(len(oenv)),oenv).mean()
    if best is None or v>best[0]: best=(v,bpm,ph)
v,bpm,ph=best; P=60/bpm; print('grid bpm',round(bpm,3),'phase',round(ph,4),'score',round(v,3))
ts=np.arange(ph,len(y)/sr-0.05,P)
# 每小節的特徵(4 種相位都試):RMS 跳動對齊哪個相位
rms=librosa.feature.rms(y=y,hop_length=hop)[0]
def r(t0,t1): a,b=int(t0*fps),int(t1*fps); return 20*np.log10(rms[a:b].mean()+1e-9)
jumps=[]
for i in range(1,len(ts)-1):
  d=r(ts[i],ts[i]+P*2)-r(ts[i]-P*2,ts[i]); jumps.append((d,i))
jumps.sort(reverse=True)
print('top energy jumps (beat idx%4, time):',[(round(d,1),i%4,round(ts[i],2)) for d,i in jumps[:14]])
json.dump({'bpm':bpm,'phase':ph},open('grid.json','w'))
