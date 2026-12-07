# 韓文辨識(sherpa-onnx zipformer,離線)+每個字的時間:把人聲音軌切成 20 秒一段(重疊 2 秒)辨識,輸出 [時間, 字]
import sys,json,numpy as np,librosa,sherpa_onnx
V,OUT=sys.argv[1:3]; D='/home/claude/align/sherpa-onnx-zipformer-korean-2024-06-24/'
import glob
enc=sorted(glob.glob(D+'encoder*int8.onnx') or glob.glob(D+'encoder*.onnx'))[0]; dec=sorted(glob.glob(D+'decoder*.onnx'))[0]; joi=sorted(glob.glob(D+'joiner*int8.onnx') or glob.glob(D+'joiner*.onnx'))[0]
rec=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=enc,decoder=dec,joiner=joi,tokens=D+'tokens.txt',num_threads=1,decoding_method='modified_beam_search' if False else 'greedy_search')
y,sr=librosa.load(V,sr=16000,mono=True); y=y/max(1e-6,np.abs(y).max())*.9
out=[]; L=20; O=2; t=0
while t<len(y)/sr:
    a=int(t*sr); b=min(len(y),int((t+L)*sr)); s=rec.create_stream(); s.accept_waveform(sr,y[a:b]); rec.decode_stream(s); r=s.result
    for tok,ts in zip(r.tokens,r.timestamps):
        T=t+ts
        if (t==0 or ts>=O/2) and (ts<L-O/2 or b>=len(y)): out.append([round(T,2),tok])
    print(round(t),r.text[:80],flush=True); t+=L-O
json.dump(out,open(OUT,'w',encoding='utf-8'),ensure_ascii=False)
