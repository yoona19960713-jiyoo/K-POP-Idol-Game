# 做 MFA 的語料:每一段(照新的段落表)切人聲音軌(前後多留 1.5 秒),文字是那一段所有句子;記下每段的起點與每句的字數
import sys,json,re,os,numpy as np,librosa,soundfile as sf
SJ,V,D,META=sys.argv[1:5]
EN={'chase':'체이스','stay':'스테이','with':'위드','me':'미','catch':'캐치','if':'이프','you':'유','can':'캔','oh':'오'}
song=json.load(open(SJ,encoding='utf-8')); y,sr=librosa.load(V,sr=16000,mono=True)
bs=60/song['bpm']; S=song['sections']; st=[0 if i==0 else song['downbeat']+(s['bar']-1)*4*bs for i,s in enumerate(S)]; en=[st[i+1] if i+1<len(S) else song['end'] for i in range(len(S))]
os.makedirs(D,exist_ok=True); meta=[]
for si,s in enumerate(S):
    a=max(0,st[si]-1.5); b=min(len(y)/sr,en[si]+.8); words=[]; cnt=[]
    for l in s['lines']:
        t=re.sub(r'[A-Za-z]+',lambda m:EN.get(m.group(0).lower(),m.group(0)),l['ko']); w=[x for x in re.sub(r'[^\uac00-\ud7a3 ]',' ',t).split() if x]
        words+=w; cnt.append(len(w))
    if not words: continue
    name=f's{si:02d}'; seg=y[int(a*sr):int(b*sr)]; seg=seg/max(1e-6,np.abs(seg).max())*.9
    sf.write(f'{D}/{name}.wav',seg,sr); open(f'{D}/{name}.lab','w',encoding='utf-8').write(' '.join(words))
    meta.append({'name':name,'si':si,'off':a,'cnt':cnt,'words':words})
json.dump(meta,open(META,'w',encoding='utf-8'),ensure_ascii=False); print(len(meta),'segments')
