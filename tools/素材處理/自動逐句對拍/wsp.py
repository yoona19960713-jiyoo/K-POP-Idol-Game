# Whisper small(sherpa-onnx,離線)12 秒一段、每 4 秒一段,記下每段辨識的文字
import sys,json,librosa,numpy as np,sherpa_onnx
V,OUT=sys.argv[1:3]; D='/home/claude/align/sherpa-onnx-whisper-small/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'small-encoder.int8.onnx',decoder=D+'small-decoder.int8.onnx',tokens=D+'small-tokens.txt',language='ko',task='transcribe',num_threads=1)
y,sr=librosa.load(V,sr=16000,mono=True); y=y/max(1e-6,np.abs(y).max())*.9; n=len(y)/sr
out=[]; t=0.0
while t<n-2:
    a=int(t*sr); b=min(len(y),int((t+12)*sr)); s=rec.create_stream(); s.accept_waveform(sr,y[a:b]); rec.decode_stream(s)
    try: txt=s.result.text
    except Exception: txt=''
    out.append([round(t,2),round(min(12,(b-a)/sr),2),txt]); json.dump(out,open(OUT,'w',encoding='utf-8'),ensure_ascii=False); t+=4
print('done',len(out))
