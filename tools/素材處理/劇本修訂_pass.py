import json, re, collections, copy
SRC='/mnt/user-data/uploads/完美女團_劇本內容庫_20261025.json'
d=json.load(open(SRC,encoding='utf-8')); items=d['items']
STY=["安慰","鼓勵","嚴厲","開玩笑","轉移話題","陪著","出手幫忙"]; IDS={"ys","tr","hy","he","hr"}; EX={"neutral","smile","laugh","sad","angry","shy"}
st=collections.Counter()
def cue(t):
    s={k:0 for k in EX}
    if re.search(r'哈哈|噗|呵呵|嘿嘿|笑死|（笑）|\(笑\)|好耶|耶～|耶~|耶!|耶！',t): s['laugh']+=3
    if re.search(r'臉紅|害羞|不好意思|才、才|才沒有|討厭啦|耳朵.{0,2}紅|小聲|偷偷|欸\?!|欸？！|那、那個|害臊',t): s['shy']+=3
    if re.search(r'生氣|好煩|煩死|吵死|哼|不要管|過分|囉嗦|少管|別碰',t): s['angry']+=3
    if re.search(r'對不起|抱歉|難過|想哭|哭了|不安|害怕|好累|撐不|失落|是我不好|沒用|怎麼辦|擔心',t): s['sad']+=2
    if t.startswith('……') and not s['laugh']: s['sad']+=1
    if re.search(r'謝謝|好喜歡|開心|太好了|好啊|真的嗎|好期待|加油|[~～]$|[~～][!！]?$',t): s['smile']+=2
    if re.search(r'[!！]$',t) and not s['sad'] and not s['angry']: s['smile']+=1
    best=max(s,key=lambda k:s[k]); return best if s[best]>0 else 'neutral'
def addr(who,t):
    if who in('hr','hy'): t=re.sub(r'(藝瑟|夏恩|泰梨)(?!歐尼|姐|姊|歐|的房|隊長)',r'\1歐尼',t); t=re.sub(r'(藝瑟|夏恩|泰梨)(姐姐|姊姊|姐|姊)',r'\1歐尼',t)
    if who=='hy': t=re.sub(r'河嵐(?!醬|的房)','河嵐醬',t)
    if who=='hr': t=re.sub(r'日和(?!歐尼|的房)','日和歐尼',t)
    return t
def split(l):
    who,t=l[0],l[1]; ex=l[2] if len(l)>2 else None
    if len(t)<=45: return [l]
    cands=[m.end() for m in re.finditer(r'[。!?！？](?=[^」』）)]{6,})|……(?=[^」』)）]{8,})|[~～](?=[^」』)）]{8,})',t)]
    if not cands: return [l]
    mid=len(t)/2; p=min(cands,key=lambda x:abs(x-mid))
    if p<10 or len(t)-p<8: return [l]
    a,b=t[:p].strip(),t[p:].strip()
    mk=lambda s:[who,s]+([ex] if ex else ([] if not who else [cue(s)]))
    return split(mk(a))+split(mk(b))
for x in items:
    N=x['nodes']; stage=x.get('stage'); main=x.get('member') or 'ys'; thanks=0
    for k,n in N.items():
        # 1) 格式壞掉的選項(陣列)→ 物件
        C=[]
        for c in n.get('C') or []:
            if isinstance(c,list):
                o={'t':str(c[0]),'s':c[1] if len(c)>1 and c[1] in STY else '陪著','to':c[2] if len(c)>2 and c[2] in IDS else main,'g':int(c[3]) if len(c)>3 and str(c[3]).lstrip('-').isdigit() else 1}
                if len(c)>4 and isinstance(c[4],str) and c[4] in N: o['next']=c[4]
                C.append(o); st['fixed_choice']+=1
            else: C.append(c)
        n['C']=C
        def fix(lines):
            global_thanks=[0]; out=[]
            for l in lines or []:
                if not isinstance(l,list) or len(l)<2: continue
                who=l[0] if l[0] in IDS else ''; t=str(l[1]).replace('ㅎㅎ','').strip()
                if not t: continue
                t2=addr(who,t)
                if t2!=t: st['addr']+=1; t=t2
                if stage!='戒備' and '您' in t: t=t.replace('您','你'); st['nin']+=1
                ex=l[2] if len(l)>2 and l[2] in EX else None
                if who and not ex: ex=cue(t); st['expr']+=1
                L2=[who,t]+([ex] if who else [])
                parts=split(L2)
                if len(parts)>1: st['split']+=1
                out+=parts
            return out
        n['L']=fix(n.get('L'))
        for c in n['C']:
            if c.get('r'): c['r']=fix(c['r'])
            if c.get('next') and c['next'] not in N: del c['next']; st['bad_next']+=1
    # 2) 同一段裡第二次以後的「謝謝代表」拿掉(後面還有內容時)
    for k,n in N.items():
        for l in n['L']+[r for c in n['C'] for r in c.get('r',[])]:
            if len(l)>1 and '謝謝代表' in l[1]:
                thanks+=1
                if thanks>1:
                    m=re.match(r'^(.*?)謝謝代表[~～!！,，。…]*\s*(.*)$',l[1])
                    if m and len(m.group(1)+m.group(2))>=6: l[1]=(m.group(1)+m.group(2)).strip(); st['thanks']+=1
    x['rev']=2
json.dump({'app':'kpop-scripts','version':2,'items':items},open('/home/claude/rev/pass1.json','w',encoding='utf-8'),ensure_ascii=False)
print(st)
# 需要人工翻譯的日和台詞(大段日文或韓文)
K=re.compile('[\u3040-\u30ff]'); H=re.compile('[\uac00-\ud7af]'); todo=[]
for x in items:
    for k,n in x['nodes'].items():
        def chk(lines,where):
            for i,l in enumerate(lines):
                if len(l)>1 and (len(K.findall(l[1]))>=8 or H.search(l[1])): todo.append([x['code'],k,where,i,l[0],l[1]])
        chk(n['L'],'L')
        for ci,c in enumerate(n['C']): chk(c.get('r',[]),f'C{ci}')
json.dump(todo,open('/home/claude/rev/todo.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('todo',len(todo))
