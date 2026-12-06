# 會一直動的畫面:閒著 6 秒,主執行緒忙多少(CPU 降速 4 倍、A55 832×384)。不加 rAF 計數(不會自己製造主畫面)
import asyncio,json,os,sys
sys.path.insert(0,'/home/claude/tests')
from run import seed
from playwright.async_api import async_playwright
PORT=os.environ.get('PORT','8766'); ONLY=os.environ.get('ONLY','')
async def meas(pg,cdp,name,sec=6):
  m0={x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
  await pg.wait_for_timeout(sec*1000)
  m1={x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
  d=lambda k:(m1[k]-m0[k])/sec
  print(f"{name:14s} 忙 {d('TaskDuration')*100:5.1f}%  程式 {d('ScriptDuration')*1000:6.1f}ms/s  樣式 {d('RecalcStyleDuration')*1000:5.1f}ms/s({d('RecalcStyleCount'):4.1f}次)  版面 {d('LayoutDuration')*1000:5.1f}ms/s({d('LayoutCount'):4.1f}次)",flush=True)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    ctx=await b.new_context(viewport={'width':832,'height':384},device_scale_factor=2.8125,is_mobile=True,has_touch=True)
    for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**','**/firebase**','**/gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(f'http://localhost:{PORT}/index.html'); await pg.wait_for_timeout(1500); await seed(pg,6); await pg.reload()
    await pg.wait_for_function("document.querySelector('#ttStart')&&!document.querySelector('#ttStart').disabled",timeout=60000)
    await pg.wait_for_function("!window.introBusy?.()",timeout=60000); await pg.wait_for_timeout(3000)
    cdp=await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    if not ONLY or 'title' in ONLY: await meas(pg,cdp,'標題畫面')
    await cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
    await pg.evaluate("S.flags.day1Card=1; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0]))"); await pg.evaluate("document.querySelector('#ttStart').click()"); await pg.wait_for_timeout(3500)
    await pg.evaluate("document.querySelector('#cgView')?.remove(); setPause('cg',false); document.querySelector('#welc')?.click()"); await pg.wait_for_timeout(2500)
    await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    if not ONLY or 'map' in ONLY:
      await pg.evaluate("window.WX_FORCE='clear'; wxUpdate()"); await pg.wait_for_timeout(800); await meas(pg,cdp,'地圖・晴')
      await pg.evaluate("window.WX_FORCE='snow'; wxUpdate()"); await pg.wait_for_timeout(800); await meas(pg,cdp,'地圖・雪')
      await pg.evaluate("window.WX_FORCE='rain'; wxUpdate()"); await pg.wait_for_timeout(800); await meas(pg,cdp,'地圖・雨')
      await pg.evaluate("window.WX_FORCE='clear'; wxUpdate()")
    if not ONLY or 'concert' in ONLY:
      await cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
      await pg.evaluate("""()=>{ S.day=DEBUT_DAY+420; S.debuted=true; S.promo=null; S.comeback=null; S.concertNext=null; S.evLog=[];
        S.concerts=[{day:DEBUT_DAY+364,venue:'hall',title:'PERFECT DAY',att:3000,sold:true,gain:8,songs:7,first:true}];
        S.promoHist=[{title:'出道曲',tracks:['出道曲','Dear Diary']},{title:'NEON',tracks:['NEON','Midnight','Sugar Rush','Blue Hour']}];
        S.stats=S.stats||{}; S.stats.fans=200; for(const m of M) S.m[m.id].mood=80; save(true) }""")
      await pg.evaluate("openSongFacility('planning')"); await pg.wait_for_timeout(900)
      await pg.evaluate("document.querySelector('[data-sf=concert]').click()"); await pg.wait_for_timeout(900)
      await pg.fill('#cpTitle','SCARLET NIGHT'); await pg.evaluate("document.querySelector('[data-cv=arena]').click()"); await pg.wait_for_timeout(200)
      await pg.evaluate("document.querySelectorAll('[data-cd]')[2].click()"); await pg.wait_for_timeout(200)
      await pg.evaluate("document.querySelector('#cpGo').click()"); await pg.wait_for_timeout(1500)
      await pg.evaluate("document.querySelector('#cnOk')?.click()"); await pg.wait_for_timeout(600); await pg.evaluate("document.querySelector('#sfClose')?.click()"); await pg.wait_for_timeout(500)
      await pg.evaluate("S.day=S.concertNext.day; window.timelineOnDayStart()"); await pg.wait_for_selector('#cnGo',timeout=8000); await pg.wait_for_timeout(400)
      await pg.evaluate("document.querySelector('#cnGo').click()"); await pg.wait_for_selector('#cnView',timeout=8000); await pg.wait_for_timeout(2500)
      for k in range(4): await pg.evaluate("document.querySelector('#cnView')?.click()"); await pg.wait_for_timeout(500)
      await pg.screenshot(path='/tmp/ps_concert.png')
      await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4}); await meas(pg,cdp,'演唱會')
      await pg.evaluate("document.querySelector('#cnView .cnstage')?.classList.add('on')"); await meas(pg,cdp,'演唱會・舞台上')
    print('errs',errs[:3]); await b.close()
asyncio.run(main())
