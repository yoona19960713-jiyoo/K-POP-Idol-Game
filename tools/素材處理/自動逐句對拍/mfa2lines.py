# 讀 MFA 的 TextGrid(words 層)→ 每一句的開始時間(用字逐一對回歌詞)
import sys,json,re
META,TG,OUT=sys.argv[1:4]
meta=json.load(open(META,encoding='utf-8')); res={}
def tg_words(p):
    s=open(p,encoding='utf-8').read(); i=s.find('name = "words"'); j=s.find('name = "phones"'); s=s[i:j if j>i else None]
    return [(float(a),float(b),t) for a,b,t in re.findall(r'xmin = ([\d.]+)\s*xmax = ([\d.]+)\s*text = "([^"]*)"',s)]
for m in meta:
    try: W=tg_words(f'{TG}/{m["name"]}.TextGrid')
    except Exception: continue
    chars=[]
    for a,b,t in W:
        cs=[c for c in t if 0xAC00<=ord(c)<=0xD7A3]
        for k,c in enumerate(cs): chars.append((c,m['off']+a+(b-a)*k/max(1,len(cs)),t))
    # 句子的字(照 meta 的 words 與每句字數)
    k=0; ci=0
    for li,n in enumerate(m['cnt']):
        ws=m['words'][k:k+n]; k+=n; lc=[c for w in ws for c in w if 0xAC00<=ord(c)<=0xD7A3]
        if not lc: continue
        # 找從 ci 開始第一個等於句首字的位置(容許前後 2 字的偏移)
        hit=None
        for j in range(ci,min(len(chars),ci+6)):
            if chars[j][0]==lc[0]: hit=j; break
        if hit is None and ci<len(chars): hit=ci
        if hit is not None:
            res[f'{m["si"]}-{li}']={'t':round(chars[hit][1],3),'w':chars[hit][2]}; ci=hit+len(lc)
json.dump(res,open(OUT,'w',encoding='utf-8'),ensure_ascii=False); print(OUT,len(res))
