# 逐句對拍 rev 3:三方比對 —— rev 2(list.json)、WhisperX 強制對齊(看歌詞)、Whisper large-v3 自己聽(不看歌詞,逐字時間)
# 做法:把整首歌詞的字和 Whisper 聽到的字做全曲單調對齊(動態規劃,韓文字音節相似度),每句第一個對得上的字當「錨點」。
# 每句:有錨點 → rev 2、WhisperX 誰離錨點近(一拍內)就用誰,都不近就用錨點;沒錨點 → 兩者一拍內照 rev 2,不然照舊並列為「不確定」。
import json,re,sys
def norm(s): return re.sub(r'[^\uac00-\ud7a3A-Za-z0-9]','',s or '').lower()
def lev(a,b):
    if a==b: return 0
    p=list(range(len(b)+1))
    for i,ca in enumerate(a,1):
        c=[i]+[0]*len(b)
        for j,cb in enumerate(b,1): c[j]=min(p[j]+1,c[j-1]+1,p[j-1]+(ca!=cb))
        p=c
    return p[-1]
def sim(a,b):
    a,b=norm(a),norm(b)
    if not a or not b: return 0
    return 1-lev(a,b)/max(len(a),len(b))
def run(key,name):
    L=json.load(open('/home/claude/work/www/assets/song/list.json',encoding='utf-8')); sy=L[key]['sync']; spb=60/sy['bpm']; db=sy['downbeat']
    W=json.load(open(f'/mnt/user-data/uploads/{name}_whisperx.json',encoding='utf-8'))
    asr=[(w['w'],w['s']) for s in W['asr'] for w in s.get('words',[]) if w.get('s') is not None and norm(w.get('w'))]
    LW=[]   # 歌詞的每個字:(字, 段, 句, 第幾個字)
    for si,ws in enumerate(W['sections']):
        for li,l in enumerate(ws['lines']):
            for wi,x in enumerate(l['ko'].split()):
                if norm(x): LW.append((x,si,li,wi))
    n,m=len(LW),len(asr); G=-0.4
    import array
    S=[[0.0]*(m+1) for _ in range(n+1)]; B=[[0]*(m+1) for _ in range(n+1)]
    for i in range(1,n+1): S[i][0]=S[i-1][0]+G; B[i][0]=1
    for j in range(1,m+1): S[0][j]=S[0][j-1]+G; B[0][j]=2
    for i in range(1,n+1):
        for j in range(1,m+1):
            sm=sim(LW[i-1][0],asr[j-1][0]); d=S[i-1][j-1]+(sm*2-1 if sm>=.5 else -0.8)
            u=S[i-1][j]+G; l=S[i][j-1]+G
            if d>=u and d>=l: S[i][j]=d; B[i][j]=0
            elif u>=l: S[i][j]=u; B[i][j]=1
            else: S[i][j]=l; B[i][j]=2
    i,j=n,m; match={}
    while i>0 and j>0:
        if B[i][j]==0:
            if sim(LW[i-1][0],asr[j-1][0])>=.6: match[i-1]=j-1
            i-=1; j-=1
        elif B[i][j]==1: i-=1
        else: j-=1
    anchor={}
    for i,(x,si,li,wi) in enumerate(LW):
        if i in match and (si,li) not in anchor and wi<=1:   # 句子第一或第二個字對得上才當錨點(第二個字時往前推一點)
            anchor[(si,li)]=asr[match[i]][1]-(0.25 if wi==1 else 0)
    out=[]; rows=[]; stat={'同意':0,'改用WhisperX':0,'改用錨點':0,'不確定照舊':0}
    for si,(sec,lines) in enumerate(zip(sy['sections'],sy['lines'])):
        t0=db+(sec['bar']-1)*4*spb; new=[]
        for li,b in enumerate(lines):
            tr=t0+b*spb; wl=W['sections'][si]['lines'][li]; tw=wl.get('t'); a=anchor.get((si,li))
            ws=wl.get('words',[]); p=sum((w.get('p') or 0) for w in ws)/max(1,len(ws))
            if a is not None:
                cand=[(abs(tr-a),tr,'rev2')]+([(abs(tw-a),tw,'wx')] if tw is not None else [])
                d,t,src=min(cand)
                if d<=spb: pick,why=(t,'同意' if src=='rev2' else '改用WhisperX')
                else: pick,why=(a,'改用錨點')
            else:
                if tw is None or abs(tw-tr)<=spb: pick,why=(tr,'同意')
                else: pick,why=(tr,'不確定照舊')
            nb=round((pick-t0)/spb*2)/2
            if new and nb<=new[-1]: nb=b; why='不確定照舊'   # 順序不能倒
            new.append(nb); stat[why]+=1
            if why!='同意': rows.append((sec['name'],li+1,b,nb,round((nb-b),1),why,round(p,2),wl['ko'][:16]))
        out.append(new)
    return sy,out,rows,stat,len(anchor),sum(len(x) for x in sy['lines'])
R={}
for key,name in [('tmvdsymiw0','Chase'),('tmvdsymiw1','LETTER')]:
    sy,out,rows,stat,na,nl=run(key,name); R[key]=out
    print('=====',name,'錨點',na,'/',nl,stat)
    for r in rows: print('  ',r)
json.dump(R,open('/home/claude/align/rev3_lines.json','w'),ensure_ascii=False)
