# 整年模擬(1.2 第 5 包之二用):新遊戲只讓時間走,跳出的視窗按掉;每 100 個時段記一次:日期、粉絲、一位(各年)、得獎、宣傳期、演唱會
import asyncio,os,json,time,re
from playwright.async_api import async_playwright
src=open('/home/claude/h/測試腳本/sim.py',encoding='utf-8').read(); STEP=re.search(r'STEP="""(.*?)"""',src,re.S).group(1)
SLOTS=int(os.environ.get('SLOTS','3700')); MAXT=int(os.environ.get('MAXT','900'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':832,'height':384})
    for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**','**/firebase**','**/gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    await pg.goto('http://localhost:8766/index.html'); await pg.wait_for_function("document.querySelector('#ttStart')&&!document.querySelector('#ttStart').disabled",timeout=60000)
    await pg.evaluate("window.introSkip?.()"); await pg.wait_for_timeout(500)
    await pg.evaluate("S.flags.day1Card=1; window.confirm=()=>true; window.alert=()=>{}"); await pg.evaluate("document.querySelector('#ttStart').click()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("document.querySelector('.cine')?.remove(); setPause('cine',false)")
    t0=time.time(); done=0
    while done<SLOTS and time.time()-t0<MAXT:
      r=await pg.evaluate(STEP,100); done+=100
      x=await pg.evaluate("""({d:(()=>{const t=dateOf(S.day);return `${t.getFullYear()}-${t.getMonth()+1}-${t.getDate()}`})(),st:JSON.parse(JSON.stringify(S.stats||{})),promo:S.promo?{n:S.promo.n,t:S.promo.title,start:S.promo.start,settled:S.promo.settled}:null,hist:(S.promoHist||[]).length,conc:(S.concerts||[]).length,debuted:!!S.debuted})""")
      st=x['st']; print(json.dumps({'date':x['d'],'fans':round(st.get('fans',0),1),'wins':st.get('wins'),'wby':st.get('winsByYear'),'awards':st.get('awards'),'promo':x['promo'],'hist':x['hist'],'conc':x['conc'],'err':r.get('errlog')},ensure_ascii=False),flush=True)
    print('pageerrors',len(errs),list(dict.fromkeys(errs))[:5]); await b.close()
asyncio.run(main())
