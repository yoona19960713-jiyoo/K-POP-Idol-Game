# 逐句對拍 rev 3(2026-11-12):只採用「兩個獨立證據一致」的修改
# ① 同名段落重複出現(副歌、導歌):WhisperX 在每一次重複裡給的同一句位置都一致(差 1 拍內)、分數平均 ≥0.45,而且和 rev 2 差超過 1 拍 → 改成那個位置(半拍為單位)
# ② 最後副歌:前幾句的 WhisperX 位置和副歌的位置一致(1.2 拍內)、rev 2 不一致 → 用 WhisperX 的
# 其他地方(前奏、舞蹈段、橋段、尾奏、只出現一次的主歌)WhisperX 單獨說不一樣不採用(長段落裡它會把字擠在一起)
import json
L=json.load(open('/home/claude/work/www/assets/song/list.json',encoding='utf-8'))
rep={}
for key,name in [('tmvdsymiw0','Chase'),('tmvdsymiw1','LETTER')]:
    sy=L[key]['sync']; spb=60/sy['bpm']; db=sy['downbeat']; W=json.load(open(f'/mnt/user-data/uploads/{name}_whisperx.json',encoding='utf-8'))
    secs=sy['sections']; old=[list(x) for x in sy['lines']]; new=[list(x) for x in sy['lines']]
    off=[];sc=[]
    for si,sec in enumerate(secs):
        t0=db+(sec['bar']-1)*4*spb; wl=W['sections'][si]['lines']
        off.append([(x['t']-t0)/spb if x.get('t') is not None else None for x in wl])
        sc.append([sum((w.get('p') or 0) for w in x.get('words',[]))/max(1,len(x.get('words',[]))) for x in wl])
    changes=[]
    groups={}
    for si,sec in enumerate(secs): groups.setdefault(sec['name'],[]).append(si)
    cons={}
    for nm,ix in groups.items():
        if len(ix)<2 or len({len(old[i]) for i in ix})!=1: continue
        for k in range(len(old[ix[0]])):
            o=[off[i][k] for i in ix]; s=[sc[i][k] for i in ix]
            if None in o: continue
            m=sum(o)/len(o); cons[(nm,k)]=m
            if max(o)-min(o)<=1.0 and sum(s)/len(s)>=.45 and abs(m-old[ix[0]][k])>1.0:
                v=round(m*2)/2
                for i in ix: new[i][k]=v
                changes.append((nm,k+1,old[ix[0]][k],v,'重複段落一致',[round(x,1) for x in o]))
    # 讓同一段裡的順序合理:如果改了之後某句跑到下一句後面,而下一句在重複段落裡也一致地在更後面 → 一起改(用一致的位置);不然撤回
    for nm,ix in groups.items():
        if len(ix)<2: continue
        for i in ix:
            for k in range(1,len(new[i])):
                if new[i][k]<=new[i][k-1]:
                    o=[off[j][k] for j in ix]
                    if None not in o and max(o)-min(o)<=1.0 and sum(o)/len(o)>new[i][k-1]:
                        v=round(sum(o)/len(o)*2)/2
                        for j in ix: new[j][k]=v
                        changes.append((nm,k+1,old[i][k],v,'跟著前一句移動(重複段落一致)',[round(x,1) for x in o]))
                    else:
                        for j in ix: new[j][k-1]=old[j][k-1]
                        changes.append((nm,k,'撤回','順序會倒'))
    # 最後副歌對照副歌
    fi=[i for i,s in enumerate(secs) if s['name']=='最後副歌']; ci=groups.get('副歌',[])
    if fi and ci:
        f=fi[0]
        for k in range(min(len(old[f]),len(old[ci[0]]))):
            c=new[ci[0]][k]; w=off[f][k]
            if w is None: continue
            if abs(w-c)<=1.2 and abs(old[f][k]-c)>1.2 and sc[f][k]>=.45:
                v=round(w*2)/2; new[f][k]=v; changes.append(('最後副歌',k+1,old[f][k],v,'和副歌的位置一致',round(w,1)))
        for k in range(1,len(new[f])):
            if new[f][k]<=new[f][k-1]: new[f]=list(old[f]); changes.append(('最後副歌','全部撤回','順序會倒')); break
    n=sum(len(x) for x in old); diff=sum(1 for a,b in zip(sum(old,[]),sum(new,[])) if a!=b)
    rep[name]={'句數':n,'改了':diff,'changes':changes}
    sy['lines']=new; sy['rev']=3; sy['src']='2.0 第七個大腦:rev 2(和弦重複+人聲+Whisper+MFA)+ WhisperX 交叉比對(重複段落一致才改)'
json.dump(L,open('/home/claude/work/www/assets/song/list.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
for k,v in rep.items():
    print('=====',k,'共',v['句數'],'句,改了',v['改了'],'句')
    for c in v['changes']: print('  ',c)
