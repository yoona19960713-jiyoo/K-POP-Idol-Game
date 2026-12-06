# 冷啟動審視:到標題可以按開始要多久、載了多少、主執行緒長任務、記憶體(A55 尺寸、CPU 4 倍)
import asyncio,json,time
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':832,'height':384},device_scale_factor=2.8125,is_mobile=True,has_touch=True)
    for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**','**/firebase**','**/gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
    pg=await ctx.new_page(); req=[]; pg.on('requestfinished',lambda r:req.append(r))
    await pg.add_init_script("window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries()) __lt.push(Math.round(e.duration))}).observe({entryTypes:['longtask']});")
    cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4}); await cdp.send('Performance.enable')
    t0=time.time(); await pg.goto('http://localhost:'+__import__('os').environ.get('PORT','8766')+'/index.html')
    await pg.wait_for_function("document.querySelector('#ttStart')&&!document.querySelector('#ttStart').disabled",timeout=90000); t1=time.time()
    nav=await pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0]; const r=performance.getEntriesByType('resource'); const by={}; for(const e of r){ const k=(e.name.split('.').pop().split('?')[0]||'').slice(0,5); by[k]=by[k]||[0,0]; by[k][0]++; by[k][1]+=e.encodedBodySize||e.transferSize||0 } return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),res:r.length,by,lt:__lt} })()")
    m={x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
    out={'到可以按開始_秒':round(t1-t0,2),'DOM完成ms':nav['dcl'],'load ms':nav['load'],'請求數':nav['res'],'各類':{k:[v[0],round(v[1]/1e6,2)] for k,v in sorted(nav['by'].items(),key=lambda x:-x[1][1])[:8]},'長任務數':len(nav['lt']),'長任務合計ms':sum(nav['lt']),'最長ms':max(nav['lt']+[0]),'JS堆MB':round(m['JSHeapUsedSize']/1e6,1),'腳本秒':round(m['ScriptDuration'],2),'節點數':int(m['Nodes'])}
    print(json.dumps(out,ensure_ascii=False,indent=1)); await b.close()
asyncio.run(main())
