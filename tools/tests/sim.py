# 長時間模擬:一直結束時段(不拜訪),把途中跳出的視窗按掉,記錄錯誤、每個時段花的時間、存檔大小、DOM 數量、成長與事件
import asyncio,os,json,sys,time
from playwright.async_api import async_playwright
SLOTS=int(os.environ.get('SLOTS','1500')); CHUNK=int(os.environ.get('CHUNK','100')); FRESH=os.environ.get('FRESH','1')=='1'
STEP="""async(n)=>{ const seen={}, t=[]; const close=()=>{ document.querySelector('#cgView')?.remove(); document.querySelectorAll('#evOk').forEach(b=>b.click());
    for(let r=0;r<4;r++){ const bs=[...document.querySelectorAll('#stage button, dialog[open] button')].filter(b=>b.offsetParent&&/^(繼續|關閉|知道了|好|確定|收下|離開|略過|下一步|返回|稍後|之後再說|看完了|OK|開始|進入)/.test((b.textContent||'').trim()));
      const ov=bs.filter(b=>b.closest('.evbox,.bigcard,.news,.chbox,.cgb,.tv-res,.card,.bigev,.eventcard,.ovl,.modal,.sheet,.debut,.notice,dialog'));
      if(!ov.length) break; ov[0].click() }
    document.querySelectorAll('dialog[open]').forEach(d=>d.close()); for(const k of [...pausers]){ seen[k]=(seen[k]||0)+1 } pausers.clear(); };
  for(let i=0;i<n;i++){ const a=performance.now(); try{ S.min=SLOTS[S.slot].to; passSlots() }catch(e){ seen['THROW:'+e.message]=(seen['THROW:'+e.message]||0)+1 } t.push(performance.now()-a); await new Promise(r=>setTimeout(r,0)); close() }
  t.sort((a,b)=>a-b); const d=dateOf(S.day);
  return {date:`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,day:S.day,slotMs:{p50:+t[t.length>>1].toFixed(1),p95:+t[Math.floor(t.length*.95)].toFixed(1),max:+t[t.length-1].toFixed(1)},
    saveKB:Math.round(JSON.stringify(S).length/1024),lsKB:Math.round(Object.keys(localStorage).reduce((x,k)=>x+(localStorage.getItem(k)||'').length,0)/1024),dom:document.getElementsByTagName('*').length,
    skill:Object.fromEntries(Object.entries(S.skill||{}).map(([k,v])=>[k,Math.round(Object.values(v).reduce((a,b)=>a+b,0)/Object.values(v).length)])),
    trust:Object.fromEntries(Object.entries(S.m).map(([k,v])=>[k,v.trust])),stress:Object.fromEntries(Object.entries(S.m).map(([k,v])=>[k,v.stress])),
    events:seen,errlog:JSON.parse(localStorage.getItem('kpopGame.errlog')||'[]').length,msgs:(S.phone?.threads?Object.values(S.phone.threads).reduce((x,a)=>x+a.length,0):0)} }"""
async def main():
  async with async_playwright() as p:
    ctx=await p.chromium.launch_persistent_context('/tmp/simprofile',viewport={'width':832,'height':384},device_scale_factor=2.8125,is_mobile=True,has_touch=True)
    for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
    pg=ctx.pages[0] if ctx.pages else await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    if FRESH: await pg.goto('http://localhost:8766/index.html'); await pg.evaluate("localStorage.clear()")
    await pg.goto('http://localhost:8766/index.html'); await pg.wait_for_timeout(2500)
    await pg.click('#ttStart'); await pg.wait_for_timeout(1000); await pg.evaluate("document.querySelector('#cgView')?.remove(); window.confirm=()=>true; window.alert=()=>{}")
    t0=time.time(); done=0
    while done<SLOTS and time.time()-t0<int(os.environ.get('MAXT','240')):
      r=await pg.evaluate(STEP,CHUNK); done+=CHUNK; await pg.wait_for_timeout(500); await pg.evaluate("document.querySelectorAll('#evOk').forEach(b=>b.click()); pausers.clear()")
      print(json.dumps(r,ensure_ascii=False),flush=True)
    print('FINAL',json.dumps(await pg.evaluate("({promo:S.promo||null,debut:typeof debutText==='function'?debutText():'',stageIdx:(()=>{try{return JSON.parse(localStorage.getItem('kpopGame.stage')||'{}').idx}catch(e){return null}})(),wins:(()=>{try{return JSON.parse(localStorage.getItem('kpopGame.stage')||'{}').wins}catch(e){return null}})(),cg:Object.keys(S.cg||{}).length,trust:Object.fromEntries(Object.entries(S.m).map(([k,v])=>[k,v.trust])),skills:S.skill})"),ensure_ascii=False))
    print('pageerrors',len(errs),list(dict.fromkeys(errs))[:8])
    print('errlog',await pg.evaluate("JSON.parse(localStorage.getItem('kpopGame.errlog')||'[]').map(x=>x.w+'|'+x.m+(x.n>1?' x'+x.n:'')).slice(-10)"))
    await pg.evaluate("save()"); await ctx.close()
asyncio.run(main())
