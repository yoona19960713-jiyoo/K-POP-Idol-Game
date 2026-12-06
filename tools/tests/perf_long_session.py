import asyncio
from playwright.async_api import async_playwright
FAC=["openSongFacility('planning')","openSongFacility('recording')","openSongFacility('choreo')","openFacility('wardrobe','styling')","openFacility('wardrobe','design')","openStageRoom()","openRecords()","openMVRoom()","openPhone()"]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--enable-precise-memory-info']); ctx=await b.new_context(viewport={'width':784,'height':354})
    await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html')
    await pg.wait_for_function("()=>!document.querySelector('#ttStart').disabled",timeout=30000)
    await pg.evaluate("introSkip()"); await pg.wait_for_timeout(600); await pg.mouse.click(392,177); await pg.wait_for_timeout(3000)
    cdp=await ctx.new_cdp_session(pg)
    async def snap(tag):
      await cdp.send('HeapProfiler.collectGarbage'); await pg.wait_for_timeout(300)
      r=await pg.evaluate("()=>({heap:Math.round(performance.memory.usedJSHeapSize/1048576*10)/10,nodes:document.getElementsByTagName('*').length,anims:document.getAnimations().length,stage:document.getElementById('stage').children.length})")
      m=await cdp.send('Memory.getDOMCounters'); print(tag,r,{'domNodes':m['nodes'],'listeners':m['jsEventListeners'],'docs':m['documents']})
    await snap('start')
    for rnd in range(6):
      for js in FAC:
        await pg.evaluate(f"async()=>{{ await ({js}) }}"); await pg.wait_for_timeout(700)
        for _ in range(3):
          await pg.evaluate("""()=>{ document.querySelectorAll('.fac-wrap:not(.hide) .fac-close').forEach(b=>b.click()); const b=[...document.querySelectorAll('.fac-close,#pHome')].find(e=>e.offsetParent!==null); if(b) b.click(); document.querySelectorAll('dialog[open]').forEach(d=>d.close()); const p=document.querySelector('#phone'); if(p) p.classList.remove('on') }"""); await pg.wait_for_timeout(120)
      await pg.wait_for_timeout(600); await pg.evaluate("document.querySelectorAll('.fac-wrap:not(.hide) .fac-close').forEach(b=>b.click())"); await pg.wait_for_timeout(200); await pg.click('#menuBtn',timeout=5000); await pg.wait_for_timeout(150); await pg.evaluate("document.querySelector('#setClose').click()")
      if rnd in (0,2,5): await snap(f'after round {rnd+1}')
    print('errs',errs[:3])
    await b.close()
asyncio.run(main())
