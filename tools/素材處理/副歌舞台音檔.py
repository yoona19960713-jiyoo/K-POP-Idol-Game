# 副歌高光舞台(www/hookstage.js)的聲音檔。需要 numpy scipy soundfile pyloudnorm、ffmpeg
# 1. 原檔轉成 44100 的 wav;2. 伴奏用 audio-separator 抽(模型 UVR-MDX-NET-Inst_HQ_3.onnx,GitHub 抓得到、免費);3. 用 librosa 量拍子,起訖都切在小節上
# 用法:副歌舞台音檔.py 原檔.wav 伴奏.wav 輸出.m4a '{"from":開始秒,"to":結束秒,"bed":[[伴奏起,訖,低通頻率或 0,音量 dB],…]}'
# 〈One More〉:120 BPM,'{"from":0.23,"to":34.23,"bed":[[8.23,16.23,0,-3],[18.23,26.23,2600,-3]]}'(副歌第一句在 16.23 秒)
# 印出來的 bedAt、bedLen 填進 hookstage_songs.js 的 bed
# 檔案內容:0~A 秒是整段(前奏、導歌、副歌,尾巴加殘響),B 秒起是伴奏循環(前後各多 0.5 秒,循環點不會有縫)
import os,sys,json,numpy as np,soundfile as sf,subprocess,pyloudnorm as pl
src,ins,out,cfg=sys.argv[1:5]; c=json.loads(cfg); x,sr=sf.read(src); y,_=sf.read(ins); n=lambda s:int(round(s*sr))
a,b=c['from'],c['to']; take=x[n(a):n(b)].copy()
m=pl.Meter(sr); g=10**((-15-m.integrated_loudness(take))/20); take*=g
# 結尾殘響:最後 1 秒的聲音接一條 2.4 秒的衰減
rng=np.random.default_rng(1); L=n(2.4); t=np.arange(L)/sr; ir=np.stack([rng.standard_normal(L) for _ in range(2)],1)*np.exp(-t*2.9)[:,None]; ir[:n(.012)]=0
from scipy.signal import fftconvolve,butter,sosfilt
ir=sosfilt(butter(2,[180,6500],'band',fs=sr,output='sos'),ir,axis=0); ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(take[-n(1.6):,i]*np.linspace(0,1,n(1.6)),ir[:,i]) for i in range(2)],1)*.34
piece=np.zeros((len(take)+L,2)); piece[:len(take)]=take; piece[len(take)-n(.03):len(take)]*=np.linspace(1,0,n(.03))[:,None]; s=len(take)-n(1.6); piece[s:s+len(wet)]+=wet[:len(piece)-s]
# 伴奏循環:設定裡的幾段拍子接起來,接縫 12 毫秒交叉
f=n(.012); parts=[]; 
for p0,p1,lp,db in c['bed']:
    q=y[n(p0)-f:n(p1)+f].copy()*g*10**(db/20)
    if lp: q=sosfilt(butter(2,lp,fs=sr,output='sos'),q,axis=0)
    parts.append(q)
N=sum(len(p)-2*f for p in parts); bed=np.zeros((N,2)); pos=0; w=np.ones
for p in parts:
    e=np.ones(len(p)); e[:2*f]=np.sin(np.linspace(0,np.pi/2,2*f))**2; e[-2*f:]=np.cos(np.linspace(0,np.pi/2,2*f))**2
    idx=(np.arange(len(p))+pos-f)%N; np.add.at(bed,idx,p*e[:,None]); pos+=len(p)-2*f
M=n(.5); bedm=np.concatenate([bed[-M:],bed,bed[:M]]); B=np.ceil(len(piece)/sr)+1
full=np.zeros((n(B)+len(bed)+M,2)); full[:len(piece)]=piece; full[n(B)-M:n(B)-M+len(bedm)]=bedm[:len(full)-n(B)+M]
pk=abs(full).max(); print('peak',pk,'piece',len(piece)/sr,'bedAt',B,'bedLen',N/sr,'bed LUFS',m.integrated_loudness(bed),'take',m.integrated_loudness(take))
full=np.tanh(full/.94*1.0)*.94 if pk>.94 else full
W=out+'.wav'; sf.write(W,full,sr)
subprocess.run(['ffmpeg','-v','error','-y','-i',W,'-c:a','aac','-b:a','96k','-movflags','+faststart','-map_metadata','-1',out],check=True)
os.remove(W)
