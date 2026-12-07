import numpy as np, onnxruntime as ort, librosa, soundfile as sf, time, sys
SRC=sys.argv[1]; TAG=sys.argv[2]
sr=44100
mix,_=librosa.load(SRC,sr=sr,mono=False)
n_fft=7680; hop=1024; dim_f=3072; dim_t=256
chunk=hop*(dim_t-1); trim=n_fft//2; gen=chunk-2*trim
win=np.hanning(n_fft+1)[:-1].astype(np.float32)
nb=n_fft//2+1
def stft(x):  # x [2,chunk]
    out=[]
    for ch in x:
        p=np.pad(ch,(n_fft//2,n_fft//2),mode='reflect')
        frames=np.lib.stride_tricks.sliding_window_view(p,n_fft)[::hop][:dim_t]
        S=np.fft.rfft(frames*win,axis=1).T  # [nb,dim_t]
        out.append(S)
    S=np.stack(out)  # [2,nb,t]
    spec=np.concatenate([np.stack([S.real,S.imag],1)],0) # [2,2,nb,t]
    spec=spec.reshape(4,nb,dim_t)[:,:dim_f]
    return spec[None].astype(np.float32)
def istft(spec):
    spec=spec[0]
    full=np.zeros((4,nb,dim_t),np.float32); full[:,:dim_f]=spec
    full=full.reshape(2,2,nb,dim_t)
    outs=[]
    for c in range(2):
        S=(full[c,0]+1j*full[c,1]).T  # [t,nb]
        fr=np.fft.irfft(S,n=n_fft,axis=1)*win
        L=n_fft+hop*(dim_t-1)
        y=np.zeros(L,np.float32); wsum=np.zeros(L,np.float32)
        for i in range(dim_t):
            y[i*hop:i*hop+n_fft]+=fr[i]; wsum[i*hop:i*hop+n_fft]+=win**2
        y/=np.maximum(wsum,1e-8)
        outs.append(y[n_fft//2:n_fft//2+chunk])
    return np.stack(outs)
s=ort.InferenceSession('Kim_Vocal_2.onnx',providers=['CPUExecutionProvider'])
n=mix.shape[1]; pad=gen-n%gen
mp=np.concatenate([np.zeros((2,trim)),mix,np.zeros((2,pad)),np.zeros((2,trim))],1).astype(np.float32)
import os,sys
os.makedirs(f'chunks_{TAG}',exist_ok=True)
t=time.time(); idxs=list(range(0,n+pad,gen))
print('total',len(idxs),flush=True)
for k,i in enumerate(idxs):
    fn=f'chunks_{TAG}/{k:03d}.npy'
    if os.path.exists(fn): continue
    w=mp[:,i:i+chunk]
    o=s.run(None,{'input':stft(w)})[0]
    np.save(fn,istft(o)[:,trim:-trim].astype(np.float32))
    print(k, round(time.time()-t,1), flush=True)
voc=np.concatenate([np.load(f'chunks_{TAG}/{k:03d}.npy') for k in range(len(idxs))],1)[:,:n]
sf.write(f'vocals_{TAG}.wav',voc.T,sr)
print('done')
