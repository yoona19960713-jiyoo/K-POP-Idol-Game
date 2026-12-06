# 雲端同步(假的 Firestore):兩台裝置的覆蓋保護、讀雲端前備份、回到前景檢查、分頁下載與重疊
import asyncio,os,json,time
from urllib.parse import urlparse,parse_qs,unquote
from playwright.async_api import async_playwright
URL=os.environ.get('URL','http://localhost:8766/index.html')
STORE={}; CLK=[0]; Q=[]; PRE=[]; PAT=[]
ROOT='projects/p/databases/(default)/documents/users/U'
def newut(): CLK[0]+=1; return f"2026-10-26T12:00:00.{CLK[0]:06d}Z"
async def sec(route): await route.fulfill(json={'id_token':'T','refresh_token':'R','expires_in':'3600'})
async def fs(route):
  r=route.request; u=urlparse(r.url); path=unquote(u.path)[len('/v1/'):]; q=parse_qs(u.query)
  if path.endswith(':runQuery'):
    sq=json.loads(r.post_data)['structuredQuery']; col=sq['from'][0]['collectionId']; since=int(sq['where']['fieldFilter']['value']['integerValue'])
    pre=path[:-len(':runQuery')]+'/'+col+'/'
    docs=[d for k,d in STORE.items() if k.startswith(pre) and '/' not in k[len(pre):] and int(d['fields'].get('updatedAt',{}).get('integerValue','0'))>since]
    docs.sort(key=lambda d:(int(d['fields']['updatedAt']['integerValue']),d['name']))
    if 'startAt' in sq: v=sq['startAt']['values']; key=(int(v[0]['integerValue']),v[1]['referenceValue']); docs=[d for d in docs if (int(d['fields']['updatedAt']['integerValue']),d['name'])>key]
    if 'limit' in sq: docs=docs[:sq['limit']]
    Q.append((col,len(docs),'paged' if 'orderBy' in sq else 'plain')); return await route.fulfill(json=[{'document':d} for d in docs] or [{'readTime':'x'}])
  if r.method=='GET':
    d=STORE.get(path); return await route.fulfill(json=d) if d else await route.fulfill(status=404,json={'error':{'code':404,'status':'NOT_FOUND','message':'nf'}})
  if r.method=='PATCH':
    body=json.loads(r.post_data); p=q.get('currentDocument.updateTime',[None])[0]; cur=STORE.get(path)
    if p is not None and (not cur or cur['updateTime']!=p):
      PRE.append(path.split('/')[-1]); return await route.fulfill(status=400,json={'error':{'code':400,'status':'FAILED_PRECONDITION','message':'precondition'}})
    d={'name':path,'fields':body['fields'],'updateTime':newut()}; STORE[path]=d; PAT.append((path.split('/')[-2]+'/'+path.split('/')[-1],p is not None)); return await route.fulfill(json=d)
  await route.fulfill(json={})
def other_device(day):   # 另一台裝置存了進度
  d=STORE[ROOT+'/game/state']; o=json.loads(d['fields']['json']['stringValue']); o['day']=day; o['updatedAt']=int(time.time()*1000)+5000
  STORE[ROOT+'/game/state']={'name':d['name'],'fields':{'json':{'stringValue':json.dumps(o)},'updatedAt':{'integerValue':str(o['updatedAt'])}},'updateTime':newut()}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':832,'height':384},device_scale_factor=2.8125,is_mobile=True,has_touch=True)
    for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
    await ctx.route('https://securetoken.googleapis.com/**',sec); await ctx.route('https://firestore.googleapis.com/**',fs)
    await ctx.add_init_script("""localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}))""")
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(3000); await pg.click('#ttStart'); await pg.wait_for_timeout(800); await pg.evaluate("document.querySelector('#cgView')?.remove()")
    R={}
    await pg.evaluate("(async()=>{ S.day=2; save(true); await pushSave() })()"); await pg.wait_for_timeout(300)
    R['1_first_push']={'cloudDay':json.loads(STORE[ROOT+'/game/state']['fields']['json']['stringValue'])['day'],'syUT':await pg.evaluate("syUT()"),'patches':PAT[-1:]}
    other_device(50)
    await pg.evaluate("(async()=>{ S.day=3; save(true); await pushSave() })()"); await pg.wait_for_timeout(500)
    R['2_conflict']={'dialog':await pg.evaluate("!!document.querySelector('#syConf')"),'preFail':PRE[-1:],'paused':await pg.evaluate("pausers.has('sync')"),'text':(await pg.evaluate("document.querySelector('#syConf')?.innerText||''"))[:120]}
    await pg.click('#syConf [data-k="cloud"]'); await pg.wait_for_timeout(800)
    R['2_use_cloud']={'day':await pg.evaluate("S.day"),'dialog':await pg.evaluate("!!document.querySelector('#syConf')"),'bak':await pg.evaluate("(async()=>(await IDB.get('saveBackups')||[]).map(b=>b.why+'@'+b.day))()")}
    other_device(60)
    await pg.evaluate("hiddenAt=Date.now()-30000; document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(800)
    R['3_foreground_adopt']={'day':await pg.evaluate("S.day"),'dialog':await pg.evaluate("!!document.querySelector('#syConf')")}
    other_device(70)
    await pg.evaluate("(async()=>{ S.day=61; save(true); await pushSave() })()"); await pg.wait_for_timeout(500)
    await pg.click('#syConf [data-k="here"]',timeout=4000); await pg.wait_for_timeout(1000)
    R['4_use_here']={'day':await pg.evaluate("S.day"),'cloudDay':json.loads(STORE[ROOT+'/game/state']['fields']['json']['stringValue'])['day'],'lastPatchHadPrecondition':PAT[-1],
      'bak':await pg.evaluate("(async()=>(await IDB.get('saveBackups')||[]).slice(0,2).map(b=>b.why+'@'+b.day))()")}
    now=int(time.time()*1000)
    for i in range(650):
      it={'code':f'SN-{i:04d}','type':'chat','member':'ys','stage':'trust','period':'trainee','status':'ok','nodes':{'start':{'L':[['ys','測試']],'C':[]}}}
      STORE[f'{ROOT}/scripts/SN-{i:04d}']={'name':f'{ROOT}/scripts/SN-{i:04d}','fields':{'json':{'stringValue':json.dumps(it)},'updatedAt':{'integerValue':str(now-i*100)}},'updateTime':newut()}
    Q.clear(); n1=await pg.evaluate("pullContent()"); q1=[x for x in Q if x[0]=='scripts']
    Q.clear(); n2=await pg.evaluate("pullContent()"); q2=[x for x in Q if x[0]=='scripts']
    R['5_paging']={'firstPull':n1,'scripts':await pg.evaluate("Object.keys(SCRIPTS).length"),'pages':q1,'secondPull':n2,'pages2':q2}
    R['errors']=errs; R['errlog']=await pg.evaluate("JSON.parse(localStorage.getItem('kpopGame.errlog')||'[]').map(x=>x.w+'|'+x.m).slice(-5)")
    print(json.dumps(R,ensure_ascii=False))
asyncio.run(main())
