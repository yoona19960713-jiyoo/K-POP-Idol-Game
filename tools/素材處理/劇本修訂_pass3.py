import json, re, collections
d=json.load(open('pass2.json',encoding='utf-8')); items=d['items']
NAMES={'ys':'藝瑟','tr':'泰梨','hy':'日和','he':'夏恩','hr':'河嵐'}; st=collections.Counter()
exec(open('/home/claude/rev/pass.py',encoding='utf-8').read().split("for x in items:")[0].split("st=collections.Counter()")[1])  # 取用 cue()、split()
def merge(lines):   # 先把被切開的引號接回去
    out=[]
    for l in lines:
        if out and out[-1][0]==l[0] and out[-1][1].count('「')>out[-1][1].count('」') and l[1].count('」')>l[1].count('「'):
            out[-1]=[out[-1][0],out[-1][1]+l[1]]+out[-1][2:]; st['merge']+=1
        else: out.append(list(l))
    return out
def narr(t): t=t.strip().strip(':：,,').strip(); 
def extract(l):
    who,t=l[0],l[1]
    m=re.match(r'^(?P<pre>[^「」]*?)[:：]?\s*「(?P<q>[^「」]+)」(?P<post>[^「」]*)$',t)
    if not who or not m or not m.group('pre').strip(): return [l]
    pre=m.group('pre').strip().strip(':：,,').strip(); post=m.group('post').strip().strip(',,').strip()
    if len(pre)<3: return [l]
    pre=re.sub(r'^(徐|尹|早瀨|韓|姜)?(藝瑟|泰梨|日和|夏恩|河嵐)','她',pre) if pre.startswith(('徐','尹','早瀨','韓','姜',NAMES[who])) else pre
    st['extract']+=1
    out=[["",pre if pre.startswith(('(','(')) else f'({pre}。)'.replace('。。','。')],[who,m.group('q').strip(),l[2] if len(l)>2 else cue(m.group('q'))]]
    if post and len(post)>1: out.append(["",post if post.startswith(('(','(')) else f'({post})'])
    return out
def fix(lines):
    out=[]
    for l in merge(lines):
        for e in extract(l):
            if e[0]: e=[e[0],e[1],cue(e[1]) if len(e)<3 else e[2]]
            out+=split(e)
    return out
for x in items:
    for k,n in x['nodes'].items():
        n['L']=fix(n['L'])
        for c in n['C']:
            if c.get('r'): c['r']=fix(c['r'])
json.dump(d,open('pass3.json','w',encoding='utf-8'),ensure_ascii=False)
print(st)
x=[i for i in items if i['code']=='topic-ys-mvjhbkj0bh2'][0]
for k,n in x['nodes'].items():
    for c in n['C']:
        for r in c.get('r',[]): print(r)
