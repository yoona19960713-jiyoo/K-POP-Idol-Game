# 演唱會的圖:當天事件卡(場館外)、三種場館舞台、略過後的謝幕 CG 與後台。用法:URL=… VP=832x384 DPR=2.8125 REF=… python3 check_concert.py
import asyncio,os,sys,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from run import seed
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); vw,vh=map(int,os.environ.get('VP','832x384').split('x'))
    ctx=await b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=float(os.environ.get('DPR','2.8125')),is_mobile=True,has_touch=True)
    for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    bad=[]; pg.on('response',lambda r: bad.append(r.url.split('/www/')[-1]) if r.status>=400 and 'concert' in r.url else None)
    await pg.goto(os.environ['URL']); await pg.wait_for_timeout(1500); await seed(pg,6); await pg.reload(); await pg.wait_for_timeout(2000)
    await pg.click('#ttStart'); await pg.wait_for_timeout(800); await pg.evaluate("document.querySelector('#cgView')?.remove()")
    box=await pg.evaluate("(()=>{const r=document.querySelector('#stage').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()")
    for v in ['hall','arena','dome']:
      await pg.evaluate("v=>{document.querySelector('#cnView')?.remove(); document.querySelectorAll('.bigev').forEach(e=>e.remove()); S.concertNext={day:S.day,venue:v,title:'PERFECT DAY',first:true,announced:S.day}; window.timelineOnDayStart()}",v)
      await pg.wait_for_selector('#cnGo',timeout=8000); await pg.wait_for_timeout(900)
      gate=await pg.evaluate("getComputedStyle(document.querySelector('.bigev .bg-shot')).backgroundImage.split('/').pop()")
      if v=='hall': await pg.screenshot(path=f'/tmp/cc_gate_{vw}.png',clip=box)
      await pg.evaluate("document.querySelector('#cnGo').click()"); await pg.wait_for_selector('#cnView .cnbg',timeout=8000); await pg.wait_for_timeout(2200)
      bg=await pg.evaluate("getComputedStyle(document.querySelector('#cnView .cnbg')).backgroundImage.split('/').pop()")
      await pg.screenshot(path=f'/tmp/cc_{v}_{vw}.png',clip=box); print(vw,v,'場館外',gate,'舞台',bg)
      if v=='dome':
        await pg.evaluate("document.querySelector('#cnView .cnskip').click()"); 
        for k in range(20):
          await pg.wait_for_timeout(800)
          st=await pg.evaluate("({cg:[...document.querySelectorAll('img,[style*=background-image]')].map(e=>(e.src||getComputedStyle(e).backgroundImage)).filter(u=>/concert_first|concert_backstage/.test(u)).map(u=>u.split('/').pop().replace(/\\W+$/,'')), cn:!!document.querySelector('#cnView')})")
          if st['cg']: print(vw,'略過之後',st); await pg.screenshot(path=f'/tmp/cc_after_{vw}_{k}.png',clip=box); break
      else:
        await pg.evaluate("document.querySelector('#cnView')?.remove(); setPause('concert',false)")
    print('404',bad,'errors',errs); await b.close()
asyncio.run(main())
