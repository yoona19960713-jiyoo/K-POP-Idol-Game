# 素材清單(參考 create-game-assets 技能的 asset manifest):掃 www/assets 的每個檔,記下大小、尺寸、分類,
# 並找出程式裡有沒有用到(完整路徑、或去掉時段/季節/縮圖字尾後的名稱出現在程式裡)。
# 用法:python3 asset_manifest.py <www 資料夾> <輸出資料夾>  → 素材清單.md、素材清單.json
import os,re,sys,json
from PIL import Image
www=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else '.'
code=''.join(open(os.path.join(www,f),encoding='utf-8',errors='ignore').read() for f in os.listdir(www) if f.endswith(('.js','.html')))
code+=''.join(open(os.path.join(www,'assets',f),encoding='utf-8',errors='ignore').read() for f in os.listdir(os.path.join(www,'assets')) if f.endswith('.js'))
SUF=r'(_(dawn|day|evening|night))?(_(spring|summer|autumn|winter))?(_s)?$'
rows=[]
for a,_,fs in os.walk(os.path.join(www,'assets')):
    for f in sorted(fs):
        p=os.path.join(a,f); rel=os.path.relpath(p,www).replace(os.sep,'/'); cat=rel.split('/')[1] if rel.count('/')>1 else '(根目錄)'
        if '/' in rel[len('assets/'):]: cat='/'.join(rel.split('/')[1:-1])
        stem=os.path.splitext(f)[0]; base=re.sub(SUF,'',stem)
        d=os.path.dirname(rel); tok=base.split('_')[0]
        how='完整路徑' if rel in code else '檔名' if re.search(r'[\'"`/]'+re.escape(stem)+r'[\'"`._]',code) else '名稱' if re.search(r'[\'"`/{(_]'+re.escape(base)+r'[\'"`_.$]',code) else \
            '程式組出' if (d+'/${' in code or d+'/"+' in code or d+'/`+' in code) and re.search(r'[\'"`]'+re.escape(tok)+r'[\'"`_]',code) else ''
        dim=''
        if f.lower().endswith(('.webp','.png','.jpg','.jpeg')):
            try: dim='%d×%d'%Image.open(p).size
            except Exception: pass
        rows.append({'path':rel,'cat':cat,'kb':round(os.path.getsize(p)/1024),'dim':dim,'ref':how})
by={}
for r in rows: by.setdefault(r['cat'],[]).append(r)
md=['# 素材清單(自動產生)','',f'共 {len(rows)} 個檔,{round(sum(r["kb"] for r in rows)/1024,1)} MB。「程式裡」欄:完整路徑/檔名/名稱 = 程式裡找得到;空白 = 找不到(可能是程式組出來的檔名,也可能已經沒在用,刪之前要確認)。','',
    '| 分類 | 檔數 | MB | 程式裡找不到的 |','|---|---|---|---|']
for c,L in sorted(by.items()): md.append(f'| {c} | {len(L)} | {round(sum(r["kb"] for r in L)/1024,1)} | {sum(1 for r in L if not r["ref"])} |')
md+=['','## 程式裡找不到的檔(要人工確認)','']
miss=[r for r in rows if not r['ref']]
md+=[f'- {r["path"]}({r["kb"]} KB {r["dim"]})' for r in miss] or ['- 沒有']
md+=['','## 全部檔案','','| 檔案 | 尺寸 | KB | 程式裡 |','|---|---|---|---|']+[f'| {r["path"]} | {r["dim"]} | {r["kb"]} | {r["ref"]} |' for r in rows]
os.makedirs(out,exist_ok=True)
open(os.path.join(out,'素材清單.md'),'w',encoding='utf-8').write('\n'.join(md)+'\n')
json.dump(rows,open(os.path.join(out,'素材清單.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('檔案',len(rows),'找不到',len(miss)); [print(' ',r['path']) for r in miss[:40]]
