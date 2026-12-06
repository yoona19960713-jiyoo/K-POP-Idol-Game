# 1.2 第 5 包:試玩存檔——複製、跳日、正式存檔不動、雲端不動、結束試玩回到正式存檔;A55 兩種尺寸
import asyncio,json
from playwright.async_api import async_playwright
AUD=open('/home/claude/tests/audit.js').read()
URL='http://localhost:8766/index.html'
async def start(pg):
  await pg.wait_for_timeout(2500); await pg.evaluate("window.introSkip?.()")
  await pg.evaluate("S.flags.day1Card=1; S.mile=S.mile||{}")
  await pg.evaluate("document.querySelector('#ttStart')?.click()"); await pg.wait_for_timeout(1800)
  await pg.evaluate("document.querySelector('#cgView')?.remove(); document.querySelectorAll('.cine').forEach(e=>e.remove())")
async def main():
  R={}
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for vw,vh in [(784,354),(832,384)]:
      ctx=await b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=2.8125,is_mobile=True,has_touch=True)
      for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**','https://firestore.googleapis.com/**','https://securetoken.googleapis.com/**']: await ctx.route(pat,lambda r:r.abort())
      pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
      await pg.goto(URL); await start(pg)
      # 正式存檔:2016 年的某一天,假裝登入過雲端
      await pg.evaluate("S.day=100; S.min=700; S.m.ys.mood=42; save(true); localStorage.setItem('kpopSync.auth',JSON.stringify({fake:1})); localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'x',projectId:'y'}))")
      real0=await pg.evaluate("localStorage.getItem('kpopGame.save')")
      await pg.evaluate("openMaker()"); await pg.wait_for_timeout(500); await pg.evaluate("document.querySelector('[data-mt=try]').click()"); await pg.wait_for_timeout(400)
      await pg.add_script_tag(content=AUD)
      box=await pg.evaluate("(()=>{const r=document.querySelector('#stage').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"); clip={'x':box[0],'y':box[1],'width':box[2],'height':box[3]}
      await pg.screenshot(path=f'/tmp/r60/tab_{vw}.png',clip=clip); R[f'{vw}_audit_tab']=await pg.evaluate("__audit('#makerFac')")
      R[f'{vw}_presets']=await pg.evaluate("[...document.querySelectorAll('.sbxp')].map(b=>b.innerText.replace(/\\n/g,' '))")
      async with pg.expect_navigation(timeout=15000):
        await pg.evaluate("[...document.querySelectorAll('.sbxp')].find(b=>b.dataset.sbxn==='宣傳期第 2 週').click()")
      await start(pg)
      R[f'{vw}_in']=await pg.evaluate("({sb:window.SANDBOX,bar:document.querySelector('#sbxBar')?.innerText.replace(/\\n/g,' '),day:dateOf(S.day).toDateString(),promo:!!S.promo,debuted:S.debuted,where:S.where.ys+'|'+S.doing.ys,mood:S.m.ys.mood,auth:localStorage.getItem('kpopSync.auth')})")
      R[f'{vw}_real_same']=await pg.evaluate("r=>localStorage['kpopGame.save']===r",real0)
      R[f'{vw}_real_auth']=await pg.evaluate("localStorage['kpopSync.auth']")
      await pg.wait_for_timeout(900); await pg.screenshot(path=f'/tmp/r60/in_{vw}.png'); R[f'{vw}_bar']=await pg.evaluate("(()=>{ const b=document.querySelector('#sbxBar').getBoundingClientRect(), s=document.querySelector('#stage').getBoundingClientRect(); return {side:document.querySelector('#sbxBar').classList.contains('side'),b:[Math.round(b.left),Math.round(b.right),Math.round(b.top)],stageLeft:Math.round(s.left)} })()")
      # 在試玩裡玩一下(存檔),正式存檔還是一樣;雲端不會動
      await pg.evaluate("S.m.ys.mood=99; S.min=900; save(true); syncAll(true)"); await pg.wait_for_timeout(300)
      R[f'{vw}_real_same2']=await pg.evaluate("r=>localStorage['kpopGame.save']===r",real0)
      R[f'{vw}_sbx_saved']=await pg.evaluate("JSON.parse(localStorage['sbx:kpopGame.save']).m.ys.mood")
      R[f'{vw}_itin']=await pg.evaluate("window.promoItin?.()?.rows?.map(r=>r.n).join('/')")
      await pg.evaluate("openMaker()"); await pg.wait_for_timeout(500); await pg.evaluate("document.querySelector('[data-mt=try]')?.click()"); await pg.wait_for_timeout(300)
      R[f'{vw}_maker_in']=await pg.evaluate("document.querySelector('#mkBody .msheet')?.innerText.slice(0,80)")
      await pg.evaluate("document.querySelector('#makerFac .fac-close, #makerFac [id$=Close]')?.click()")
      # 結束試玩
      async with pg.expect_navigation(timeout=15000):
        await pg.evaluate("document.querySelector('#sbxBar button').click()")
      await start(pg)
      R[f'{vw}_out']=await pg.evaluate("({sb:window.SANDBOX,bar:!!document.querySelector('#sbxBar'),day:S.day,mood:S.m.ys.mood,sbx:Object.keys(localStorage).filter(k=>k.startsWith('sbx:')).length,auth:!!localStorage.getItem('kpopSync.auth')})")
      # 出道前一天:隔天開始出道宣傳期
      await pg.evaluate("openMaker()"); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('[data-mt=try]').click()"); await pg.wait_for_timeout(300)
      async with pg.expect_navigation(timeout=15000):
        await pg.evaluate("[...document.querySelectorAll('.sbxp')].find(b=>b.dataset.sbxn==='出道前一天').click()")
      await start(pg)
      R[f'{vw}_eve']=await pg.evaluate("(()=>{ const a={day:dateOf(S.day).toDateString(),promo:!!S.promo}; S.day++; S.min=360; window.timelineOnDayStart(); a.next=dateOf(S.day).toDateString(); a.promo2=!!S.promo&&S.promo.kind; return a })()")
      async with pg.expect_navigation(timeout=15000):
        await pg.evaluate("window.sandboxExit(false)")
      await start(pg)
      R[f'{vw}_out2']=await pg.evaluate("({sb:window.SANDBOX,day:S.day,promo:!!S.promo})")
      R[f'{vw}_errs']=errs; await ctx.close()
    await b.close()
  print(json.dumps(R,ensure_ascii=False,indent=0))
if __name__=="__main__": asyncio.run(main())
