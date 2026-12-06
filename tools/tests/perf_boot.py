import asyncio,json,sys,os
from playwright.async_api import async_playwright
RATE=int(sys.argv[1]) if len(sys.argv)>1 else 1
TRACE=os.environ.get('TRACE')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':832,'height':384},device_scale_factor=2.8,is_mobile=True,has_touch=True)
    await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    pg=await ctx.new_page()
    cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':RATE})
    await pg.add_init_script("""window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries()) __lt.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({entryTypes:['longtask']});""")
    if TRACE: await b.start_tracing(page=pg,path=TRACE,categories=['devtools.timeline','disabled-by-default-devtools.timeline','blink','loading'])
    await pg.goto('http://localhost:8765/'+os.environ.get('PAGE','index.html'))
    await pg.wait_for_function("()=>!document.querySelector('#ttStart').disabled",timeout=60000)
    tb=await pg.evaluate("performance.now()")
    try: await pg.wait_for_selector('#ti.go',timeout=30000)
    except: pass
    tg=await pg.evaluate("performance.now()")
    await pg.wait_for_timeout(1500)
    if TRACE: await b.stop_tracing()
    r=await pg.evaluate("()=>({lt:__lt, fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight+' '+(f.unicodeRange.length>40?'slice':'full')).length, fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime|0, dcl:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd|0})")
    tot=sum(x[1] for x in r['lt'] if x[0]<tb)
    print(f"rate {RATE}: DCL {r['dcl']} FCP {r['fcp']} boot {tb:.0f} introStart {tg:.0f} longtask-total-before-boot {tot} fontsLoaded {r['fonts']}")
    await b.close()
asyncio.run(main())
