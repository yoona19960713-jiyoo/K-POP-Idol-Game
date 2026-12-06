# 第 1 輪:劇情打包同步(假的 Firestore)——遷移、新裝置讀取次數、散件、舊位置的橋接、刪除、併包、兩台同時改、遷移鎖、APK 不遷移
import asyncio,os,json,time,random
from urllib.parse import urlparse,parse_qs,unquote
from playwright.async_api import async_playwright
URL=os.environ.get('URL','http://localhost:8766/index.html')
STORE={}; CLK=[0]; LOG=[]
ROOT='projects/p/databases/(default)/documents/users/U'
def newut(): CLK[0]+=1; return f"2026-10-29T12:00:00.{CLK[0]:06d}Z"
async def sec(route): await route.fulfill(json={'id_token':'T','refresh_token':'R','expires_in':'3600'})
def err(code,status,msg): return {'status':code,'json':{'error':{'code':code,'status':status,'message':msg}}}
async def fs(route):
  r=route.request; u=urlparse(r.url); path=unquote(u.path)[len('/v1/'):]; q=parse_qs(u.query)
  if path.endswith(':runQuery'):
    sq=json.loads(r.post_data)['structuredQuery']; col=sq['from'][0]['collectionId']; since=int(sq['where']['fieldFilter']['value']['integerValue'])
    pre=path[:-len(':runQuery')]+'/'+col+'/'
    docs=[d for k,d in STORE.items() if k.startswith(pre) and '/' not in k[len(pre):] and int(d['fields'].get('updatedAt',{}).get('integerValue','0'))>since]
    docs.sort(key=lambda d:(int(d['fields']['updatedAt']['integerValue']),d['name']))
    if 'startAt' in sq: v=sq['startAt']['values']; key=(int(v[0]['integerValue']),v[1]['referenceValue']); docs=[d for d in docs if (int(d['fields']['updatedAt']['integerValue']),d['name'])>key]
    if 'limit' in sq: docs=docs[:sq['limit']]
    LOG.append(('Q',col,len(docs))); return await route.fulfill(json=[{'document':d} for d in docs] or [{'readTime':'x'}])
  cur=STORE.get(path); ut=q.get('currentDocument.updateTime',[None])[0]; ex=q.get('currentDocument.exists',[None])[0]
  if ut is not None and (not cur or cur['updateTime']!=ut): LOG.append(('PRE',path.split('/')[-1])); return await route.fulfill(**err(400,'FAILED_PRECONDITION','precondition'))
  if ex=='false' and cur: LOG.append(('EXISTS',path.split('/')[-1])); return await route.fulfill(**err(409,'ALREADY_EXISTS','exists'))
  if r.method=='GET':
    LOG.append(('G',path.split('/')[-2]+'/'+path.split('/')[-1]))
    return await route.fulfill(json=cur) if cur else await route.fulfill(**err(404,'NOT_FOUND','nf'))
  if r.method=='PATCH':
    body=json.loads(r.post_data); d={'name':path,'fields':body['fields'],'updateTime':newut()}; STORE[path]=d; LOG.append(('W',path.split('/')[-2]+'/'+path.split('/')[-1],len(r.post_data))); return await route.fulfill(json=d)
  if r.method=='DELETE':
    if not cur: return await route.fulfill(**err(404,'NOT_FOUND','nf'))
    del STORE[path]; LOG.append(('D',path.split('/')[-1])); return await route.fulfill(json={})
  await route.fulfill(json={})
LINE="她把毛巾蓋在頭上,喘著氣看著鏡子裡的自己。今天的轉身還是慢了半拍。"
def item(i,now):
  long=i%5==0; n=12 if long else 2
  st=['ok','auto','review'][i%3]
  return {'code':f'SN-{i:05d}','type':'chat' if not long else 'long','member':['ys','tr','hy','he','hr'][i%5],'stage':'信任','period':'練習生期','status':st,'at':'practice','sl':[3],'who':['ys'],
    'sc':f'場景 {i}','w':3,'cd':4,'createdAt':now-3*86400000+i,'updatedAt':now-2*86400000+i,
    'nodes':{f'n{j}':{'L':[['ys',LINE+str(j),'smile'],['','('+LINE+')']],'C':[{'t':'「好。」','s':'陪著','to':'ys','g':2}]} for j in range(n)}|{'start':{'L':[['ys','開始'+str(i),'smile']],'C':[]}}}
def seed(N):
  now=int(time.time()*1000)
  for i in range(N):
    it=item(i,now); STORE[f'{ROOT}/scripts/{it["code"]}']={'name':f'{ROOT}/scripts/{it["code"]}','fields':{'json':{'stringValue':json.dumps(it,ensure_ascii=False)},'updatedAt':{'integerValue':str(it['updatedAt'])},'deleted':{'booleanValue':False}},'updateTime':newut()}
  for c in ['SN-00007','SN-00011']:   # 舊位置的墓碑
    STORE[f'{ROOT}/scripts/{c}']={'name':f'{ROOT}/scripts/{c}','fields':{'json':{'stringValue':'{}'},'updatedAt':{'integerValue':str(now-86400000)},'deleted':{'booleanValue':True}},'updateTime':newut()}
async def device(b,apk=False,name='A'):
  ctx=await b.new_context(viewport={'width':1280,'height':720})
  for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**','https://generativelanguage.googleapis.com/**']: await ctx.route(pat,lambda r:r.abort())
  await ctx.route('https://securetoken.googleapis.com/**',sec); await ctx.route('https://firestore.googleapis.com/**',fs)
  await ctx.add_init_script("localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}))"+(";window.Capacitor={isNativePlatform:()=>true,Plugins:{}}" if apk else ""))
  pg=await ctx.new_page(); pg.errs=[]; pg.on('pageerror',lambda e:pg.errs.append(name+':'+str(e)))
  return ctx,pg
async def boot(pg):
  await pg.goto(URL); 
  for i in range(80):
    await pg.wait_for_timeout(500)
    s=await pg.evaluate("document.querySelector('#ttSync')?.textContent||''")
    if '完成' in s or '失敗' in s: break
  return s
def cnt(kind,col=None,since=0):
  L=LOG[since:]
  if kind=='reads': return sum((x[2] if x[0]=='Q' else 1) for x in L if x[0] in ('Q','G'))
  return [x for x in L if x[0]==kind and (col is None or x[1].startswith(col))]
def packs(): return {k.split('/')[-1]:json.loads(d['fields']['json']['stringValue']) for k,d in STORE.items() if '/scriptpacks/' in k}
async def main():
  seed(1500); R={}
  async with async_playwright() as p:
    b=await p.chromium.launch()
    # APK 不遷移
    cx0,pz=await device(b,apk=True,name='APK'); s=await boot(pz)
    R['0_apk']={'sync':s,'mode':await pz.evaluate("localStorage.getItem('kpopGame.sp.mode')"),'meta':bool(STORE.get(ROOT+'/meta/scriptPacks')),'items':await pz.evaluate("(async()=>Object.keys(await IDB.get('scriptsAll')||{}).length)()"),'SCRIPTS':await pz.evaluate("Object.keys(SCRIPTS).length")}
    await cx0.close()
    # A:網頁版,遷移
    L0=len(LOG); cxa,pa=await device(b,name='A'); t0=time.time(); s=await boot(pa)
    P=packs(); meta=json.loads(STORE[ROOT+'/meta/scriptPacks']['fields']['json']['stringValue'])
    sizes=[len(STORE[ROOT+'/scriptpacks/'+k]['fields']['json']['stringValue'].encode()) for k in sorted(P)]
    R['1_migrate']={'sync':s,'sec':round(time.time()-t0,1),'mode':await pa.evaluate("localStorage.getItem('kpopGame.sp.mode')"),'meta':{k:meta[k] for k in ('state','packs')},'packs':len(P),'maxPackKB':max(sizes)//1024,'minPackKB':min(sizes)//1024,
      'itemsInPacks':sum(len(x['items']) for x in P.values()),'tombsInPacks':sorted(set(c for x in P.values() for c in x['del'])),'SCRIPTS':await pa.evaluate("Object.keys(SCRIPTS).length"),'reads':cnt('reads',since=L0),'writes':len(cnt('W',since=L0))}
    # A 寫一段新的、改一段舊的
    await pa.evaluate("""scriptsImport([{code:'NEW-1',type:'chat',member:'ys',stage:'信任',status:'ok',at:'practice',sl:[3],who:['ys'],sc:'新的',nodes:{start:{L:[['ys','新的一段','smile']],C:[]}}},
      {code:'SN-00003',type:'chat',member:'ys',stage:'信任',status:'ok',at:'practice',sl:[3],who:['ys'],sc:'改過的 3',nodes:{start:{L:[['ys','改過','smile']],C:[]}}}])"""); await pa.wait_for_timeout(800)
    R['2_loose']={'loose_docs':sorted(k.split('/')[-1] for k in STORE if '/scripts2/' in k),'legacy_untouched':json.loads(STORE[ROOT+'/scripts/SN-00003']['fields']['json']['stringValue'])['sc']}
    # 舊版裝置(還沒更新的手機)寫進舊位置
    now=int(time.time()*1000); it=item(9001,now); it['code']='OLDAPK-1'; it['updatedAt']=now; it['status']='ok'
    STORE[f'{ROOT}/scripts/OLDAPK-1']={'name':f'{ROOT}/scripts/OLDAPK-1','fields':{'json':{'stringValue':json.dumps(it,ensure_ascii=False)},'updatedAt':{'integerValue':str(now)},'deleted':{'booleanValue':False}},'updateTime':newut()}
    # B:新裝置
    L1=len(LOG); cxb,pb=await device(b,name='B'); s=await boot(pb)
    R['3_fresh_device']={'sync':s,'reads':cnt('reads',since=L1),'queries':[x for x in LOG[L1:] if x[0]=='Q'],'items':await pb.evaluate("(async()=>Object.keys(await IDB.get('scriptsAll')||{}).length)()"),
      'SCRIPTS':await pb.evaluate("Object.keys(SCRIPTS).length"),'hasNew':await pb.evaluate("!!SCRIPTS['NEW-1']"),'sn3':await pb.evaluate("SCRIPTS['SN-00003']?.sc"),'oldApk':await pb.evaluate("!!SCRIPTS['OLDAPK-1']"),
      'tombGone':await pb.evaluate("!SCRIPTS['SN-00007']&&!SCRIPTS['SN-00011']"),'adopt':await pb.evaluate("(async()=>(await IDB.get('spIdx')).adopt)()")}
    # A 刪一段已經在包裡的;B 再同步
    await pa.evaluate("scriptsRemove('SN-00030')"); await pa.wait_for_timeout(600)
    await pb.evaluate("scriptsPull()"); await pb.wait_for_timeout(300)
    R['4_delete']={'B_has':await pb.evaluate("(async()=>!!(await IDB.get('scriptsAll'))['SN-00030'])()"),'tombDoc':bool(STORE.get(ROOT+'/scripts2/SN-00030'))}
    # B 強制併包
    L2=len(LOG); r=await pb.evaluate("scriptsCompactNow()")
    P=packs(); where={c:k for k,x in P.items() for c in x['items']}
    R['5_compact']={'result':r,'loose_left':sorted(k.split('/')[-1] for k in STORE if '/scripts2/' in k),'NEW-1_in':where.get('NEW-1'),'SN-00003_sc':P[where['SN-00003']]['items']['SN-00003']['sc'],
      'OLDAPK_in':where.get('OLDAPK-1'),'SN-00030_in_pack':'SN-00030' in where,'SN-00030_del':[k for k,x in P.items() if 'SN-00030' in x['del']],'writes':len(cnt('W',since=L2)),'deletes':len(cnt('D',since=L2))}
    # A 同步:包變了 → 讀進來,散件清單清掉
    L3=len(LOG); await pa.evaluate("scriptsPull()")
    R['6_A_after']={'reads':cnt('reads',since=L3),'loose_idx':await pa.evaluate("(async()=>Object.keys((await IDB.get('spIdx')).loose))()"),'oldApk':await pa.evaluate("!!SCRIPTS['OLDAPK-1']"),'del30':await pa.evaluate("!SCRIPTS['SN-00030']"),
      'items':await pa.evaluate("(async()=>Object.keys(await IDB.get('scriptsAll')||{}).length)()")}
    # 兩台同時改同一包的不同段,各自併包
    pk=where['SN-00100']; 
    await pa.evaluate("scriptsImport([{code:'SN-00100',type:'chat',member:'ys',stage:'信任',status:'ok',at:'practice',sl:[3],who:['ys'],sc:'A 改的 100',nodes:{start:{L:[['ys','A','smile']],C:[]}}}])")
    await pb.evaluate("scriptsImport([{code:'SN-00105',type:'chat',member:'ys',stage:'信任',status:'ok',at:'practice',sl:[3],who:['ys'],sc:'B 改的 105',nodes:{start:{L:[['ys','B','smile']],C:[]}}}])")
    await pa.wait_for_timeout(500); await pb.evaluate("scriptsPull()")   # B 先拿到 A 的散件
    pre0=len(cnt('PRE'))
    ra=await pa.evaluate("scriptsCompactNow()"); rb=await pb.evaluate("scriptsCompactNow()")
    P=packs(); where={c:k for k,x in P.items() for c in x['items']}
    R['7_concurrent']={'A':ra,'B':rb,'preconditionFails':len(cnt('PRE'))-pre0,'100':P[where['SN-00100']]['items']['SN-00100']['sc'],'105':P[where['SN-00105']]['items']['SN-00105']['sc'],'loose_left':sorted(k.split('/')[-1] for k in STORE if '/scripts2/' in k)}
    # 最後兩台一致
    await pa.evaluate("scriptsPull()"); await pb.evaluate("scriptsPull()")
    ka=await pa.evaluate("(async()=>{const L=await IDB.get('scriptsAll'); return Object.keys(L).sort().map(k=>k+':'+L[k].updatedAt).join(',')})()")
    kb=await pb.evaluate("(async()=>{const L=await IDB.get('scriptsAll'); return Object.keys(L).sort().map(k=>k+':'+L[k].updatedAt).join(',')})()")
    R['8_same']={'equal':ka==kb,'nA':len(ka.split(',')),'nB':len(kb.split(','))}
    # 遷移鎖:另一個 meta 是「遷移中」(剛掛上)時,新的網頁裝置不遷移
    STORE[ROOT+'/meta/scriptPacks']={'name':ROOT+'/meta/scriptPacks','fields':{'json':{'stringValue':json.dumps({'state':'migrating','by':'other','at':int(time.time()*1000)})},'updatedAt':{'integerValue':'1'}},'updateTime':newut()}
    cxc,pc=await device(b,name='C'); await boot(pc)
    R['9_lock']={'mode':await pc.evaluate("localStorage.getItem('kpopGame.sp.mode')"),'metaState':json.loads(STORE[ROOT+'/meta/scriptPacks']['fields']['json']['stringValue'])['state']}
    # 用量
    R['10_usage']=await pa.evaluate("scriptsUsage()")
    R['ops_today_A']=await pa.evaluate("syOps()")
    R['errors']=pa.errs+pb.errs+pc.errs
    R['errlog']=[await x.evaluate("JSON.parse(localStorage.getItem('kpopGame.errlog')||'[]').map(x=>x.w+'|'+x.m).slice(-4)") for x in (pa,pb,pc)]
    print(json.dumps(R,ensure_ascii=False,indent=1))
asyncio.run(main())
