# 第 2 版辨識:用歌詞當「熱詞」偏向(sherpa-onnx modified_beam_search + hotwords),12 秒一段、重疊 3 秒;輸出 [時間, 字]
import sys,json,re,numpy as np,librosa,sherpa_onnx
V,SJ,OUT=sys.argv[1:4]; D='/home/claude/align/sherpa-onnx-zipformer-korean-2024-06-24/'
EN={'chase':'체이스','stay':'스테이','with':'위드','me':'미','catch':'캐치','if':'이프','you':'유','can':'캔','oh':'오'}
song=json.load(open(SJ,encoding='utf-8')); hw=set()
for s in song['sections']:
    for l in s['lines']:
        t=re.sub(r'[A-Za-z]+',lambda m:EN.get(m.group(0).lower(),''),l['ko']); t=re.sub(r'[^\uac00-\ud7a3 ]','',t).strip()
        if t: hw.add(t)
open('/tmp/hw.txt','w',encoding='utf-8').write('\n'.join(sorted(hw)))
rec=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=D+'encoder-epoch-99-avg-1.int8.onnx',decoder=D+'decoder-epoch-99-avg-1.onnx',joiner=D+'joiner-epoch-99-avg-1.int8.onnx',
    tokens=D+'tokens.txt',num_threads=1,decoding_method='modified_beam_search',max_active_paths=6,hotwords_file='/tmp/hw.txt',hotwords_score=2.0,modeling_unit='bpe',bpe_vocab='/home/claude/align/bpe.vocab')
y,sr=librosa.load(V,sr=16000,mono=True); y=y/max(1e-6,np.abs(y).max())*.9
out=[]; L=12; O=3; t=0; n=len(y)/sr
while t<n:
    a=int(t*sr); b=min(len(y),int((t+L)*sr)); s=rec.create_stream(); s.accept_waveform(sr,y[a:b]); rec.decode_stream(s); r=s.result
    for tok,ts in zip(r.tokens,r.timestamps):
        if (t==0 or ts>=O/2) and (ts<L-O/2 or b>=len(y)): out.append([round(t+ts,2),tok])
    t+=L-O
json.dump(out,open(OUT,'w',encoding='utf-8'),ensure_ascii=False); print(OUT,len(out),'tokens')
