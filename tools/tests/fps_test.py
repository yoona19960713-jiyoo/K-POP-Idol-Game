# 流暢度檢測:選單打開 → 左下角出現、數字會更新、地圖/對話名稱對;重新整理後還開著;關掉就消失。順便量它本身多吃多少主執行緒
import asyncio,json,os
from playwright.async_api import async_playwright
PORT=os.environ.get('PORT','8766')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); out={}
    for vw,vh in [(832,384),(784,354)]:
      ctx=await b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=2.8125,is_mobile=True,has_touch=True)
      for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**','**/firebase**','**/gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
      pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await pg.goto(f'http://localhost:{PORT}/index.html')
      await pg.wait_for_function("document.querySelector('#ttStart')&&!document.querySelector('#ttStart').disabled",timeout=60000)
      await pg.evaluate("window.introSkip?.()"); await pg.wait_for_timeout(600)
      await pg.evaluate("S.flags.day1Card=1; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0]))"); await pg.evaluate("document.querySelector('#ttStart').click()"); await pg.wait_for_timeout(2500)
      await pg.evaluate("document.querySelector('#welc')?.click()"); await pg.wait_for_timeout(500)
      cdp=await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
      m=lambda: cdp.send('Performance.getMetrics')
      a0={x['name']:x['value'] for x in (await m())['metrics']}; await pg.wait_for_timeout(4000); a1={x['name']:x['value'] for x in (await m())['metrics']}
      await pg.evaluate("const s=document.querySelector('#fpsSel'); s.value='on'; s.onchange()"); await pg.wait_for_timeout(2500)
      b0={x['name']:x['value'] for x in (await m())['metrics']}; await pg.wait_for_timeout(4000); b1={x['name']:x['value'] for x in (await m())['metrics']}
      t_map=await pg.evaluate("document.querySelector('#fpsMeter')?.innerText")
      await pg.screenshot(path=f'/tmp/fps_map_{vw}.png')
      await pg.evaluate("""()=>{ setPause('visit',true); V={pid:'practice',room:'practice',present:['ys','tr','hy','he','hr'],talked:new Set(),snap:'',spent:0}; drawPeople(); $('#visit').classList.add('on') }"""); await pg.wait_for_timeout(1500)
      t_vis=await pg.evaluate("document.querySelector('#fpsMeter')?.innerText"); await pg.screenshot(path=f'/tmp/fps_visit_{vw}.png')
      await pg.reload(); await pg.wait_for_timeout(4000); kept=await pg.evaluate("!!document.querySelector('#fpsMeter')")
      await pg.evaluate("const s=document.querySelector('#fpsSel'); s.value='off'; s.onchange()"); await pg.wait_for_timeout(300); gone=await pg.evaluate("!document.querySelector('#fpsMeter')")
      out[vw]={'地圖':t_map,'對話':t_vis,'重新整理後還在':kept,'關掉後消失':gone,'沒開時主執行緒%':round((a1['TaskDuration']-a0['TaskDuration'])/4*100,1),'開著時主執行緒%':round((b1['TaskDuration']-b0['TaskDuration'])/4*100,1),'errs':errs[:3]}
      await ctx.close()
    print(json.dumps(out,ensure_ascii=False,indent=1)); await b.close()
asyncio.run(main())
