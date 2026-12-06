# 第 2 包之一:榜單——試玩存檔跳到宣傳期第 2 週 → 補算 → 主畫面那一條 → 三頁截圖與版面檢查 → 打一場歌 → 隔天名次 → 新聞、獎盃牆、企劃室的同期對手
import asyncio,json,sys,os
sys.path.insert(0,'/home/claude/work/tests')
import ci_smoke as C
from playwright.async_api import async_playwright
OUT='/tmp/chart'; os.makedirs(OUT,exist_ok=True)
async def main():
  C.WWW=sys.argv[1] if len(sys.argv)>1 else '/home/claude/work/www'; srv,base=C.serve(); R={}
  async with async_playwright() as p:
    b=await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    for vw,vh in [(832,384),(784,354)]:
      r=C.Run(b,base,vw,vh,'chart'); pg=await r.open(); await r.boot(); await r.start()
      # 出道前:主畫面那一條是原本的說明
      await pg.evaluate("openPhone()"); await pg.wait_for_timeout(500)
      R[f'{vw}_predebut_dock']=await pg.evaluate("document.querySelector('#phone .pdock')?.innerText")
      await pg.evaluate("closePhone()")
      # 假裝有一些粉絲,再用試玩存檔跳到宣傳期第 2 週
      await pg.evaluate("S.stats={fans:34,wins:0,winsByYear:{},firstWin:false,awards:[]}; S.day=40; save(true); openMaker()"); await pg.wait_for_timeout(600)
      await pg.evaluate("document.querySelector('[data-mt=try]')?.click()"); await pg.wait_for_timeout(500)
      async with pg.expect_navigation(timeout=20000):
        await pg.evaluate("[...document.querySelectorAll('.sbxp')].find(b=>b.dataset.sbxn==='宣傳期第 2 週').click()")
      await pg.wait_for_function(C.READY,timeout=90000); await pg.evaluate("window.introSkip?.()"); await pg.wait_for_timeout(600)
      await pg.evaluate("document.querySelector('#ttStart').click()"); await pg.wait_for_timeout(2500)
      await pg.evaluate("document.querySelector('#welc')?.click(); document.querySelector('#cgView')?.remove(); document.querySelectorAll('.cine,.bigev').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false)")
      # 假資料:歌的分數 90,每天打歌的音源分數慢慢往上(像話題度累積起來的樣子),對手是 CARAT NOIR
      await pg.evaluate("""()=>{ S.promo.title='Chase'; S.promo.release='NOCTURNE'; S.promo.tracks=['Chase','LETTER']; S.promoHist[0]={...S.promo}; delete S.chart; S.pubx=(S.pubx||[]).filter(x=>!chartKinds.includes(x.k));
        const _ss=window.songSummary; window.songSummary=()=>({title:{score:90,name:'Chase'},release:'NOCTURNE',tracks:['Chase','LETTER']});
        const today=S.day, st=S.promo.start, dg=[0,58,63,66,70,69,73,76,77,80,82,83,85,86]; S.day=st; chartSync();
        for(let i=1;st+i<=today;i++){ const wd=dateOf(st+i-1).getDay(); if(wd!==1) S.chart.rel[1].show={d:st+i-1,dg:dg[Math.min(i,dg.length-1)],rd:74+(i%3)*3,rn:'CARAT NOIR',rs:'Obsidian'}; S.day=st+i; S.stats.fans+=4; chartSync() }
        window.songSummary=_ss }""")
      R[f'{vw}_rel']=await pg.evaluate("(()=>{const x=S.chart.rel[1]; return {d:x.d,peak:x.peak,n10:x.n10,sl:x.sl,fw:x.fw,tot:x.tot,mv:x.mv,mv24:x.mv24,mm:x.mm,b:x.b,sc:+x.sc.toFixed(1),fans:S.stats.fans}})()")
      box=await pg.evaluate("(()=>{const r=document.querySelector('#stage').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"); clip={'x':box[0],'y':box[1],'width':box[2],'height':box[3]}
      await pg.evaluate("openPhone()"); await pg.wait_for_timeout(700)
      R[f'{vw}_dock']=await pg.evaluate("document.querySelector('#phone .pdock')?.innerText.replace(/\\n/g,' ')")
      R[f'{vw}_audit_home']=await pg.evaluate("__audit('#phone')"); await pg.screenshot(path=f'{OUT}/{vw}_home.png',clip=clip)
      await pg.evaluate("document.querySelector('#phone .pdock[data-app=chart]').click()"); await pg.wait_for_timeout(600)
      for t in ['dig','alb','mv']:
        await pg.evaluate("t=>document.querySelector(`#phone [data-ctab=${t}]`).click()",t); await pg.wait_for_timeout(500)
        R[f'{vw}_audit_{t}']=await pg.evaluate("__audit('#phone')"); await pg.screenshot(path=f'{OUT}/{vw}_{t}.png',clip=clip)
        if t=='dig': R[f'{vw}_list']=await pg.evaluate("[...document.querySelectorAll('.pchart .crow')].map(e=>e.innerText.replace(/\\n/g,' | '))")
      await pg.evaluate("document.querySelector('#phone .pback').click()"); await pg.wait_for_timeout(300); R[f'{vw}_back_home']=await pg.evaluate("!!document.querySelector('#phone .pgrid')")
      await pg.evaluate("closePhone()"); await pg.wait_for_timeout(300)
      # 打一場歌 → 隔天
      await pg.evaluate("openStageRoom()"); await pg.wait_for_timeout(1200)
      await pg.evaluate("""()=>{ const g={}; for(const b of document.querySelectorAll('#stageFac .topt')){ if(!b.offsetParent||b.disabled) continue; (g[b.dataset.g]=g[b.dataset.g]||[]).push(b) } for(const k in g){ if(!g[k].some(b=>b.classList.contains('on'))) g[k][g[k].length-1].click() } }""")
      await pg.wait_for_timeout(400); await pg.evaluate("document.querySelector('#tvGo').click()"); await pg.wait_for_selector('#cfGo',timeout=6000)
      await pg.evaluate("document.querySelector('[data-vw=result]')?.click(); document.querySelector('#cfGo').click()")
      await pg.wait_for_selector('#tvRank',timeout=20000); await pg.wait_for_timeout(1500)
      R[f'{vw}_show']=await pg.evaluate("S.chart.rel[1].show")
      for i in range(8):
        await pg.evaluate("(document.querySelector('#rkOk')||document.querySelector('#tvNext')||document.querySelector('#tvClose'))?.click()"); await pg.wait_for_timeout(500)
      await pg.evaluate("document.querySelectorAll('.bigev,.cine').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false)")
      d0=await pg.evaluate("S.day")
      await pg.evaluate("S.day++; S.min=360; window.timelineOnDayStart()"); await pg.wait_for_timeout(900)
      await pg.evaluate("document.querySelectorAll('.bigev,.cine').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false)")
      R[f'{vw}_nextday']=await pg.evaluate("(()=>{const x=S.chart.rel[1], k=S.day-x.start; return {rank:x.d[k],prev:x.d[k-1],sc:+x.sc.toFixed(1),usedShow:x.show.d===S.day-1}})()")
      R[f'{vw}_pub']=await pg.evaluate("(S.pubx||[]).filter(x=>chartKinds.includes(x.k)).map(x=>x.k+':'+JSON.stringify(newsOf(x)))")
      R[f'{vw}_fan']=await pg.evaluate("fanPosts().slice(0,6).map(p=>p.text)")
      await pg.evaluate("openPhone()"); await pg.wait_for_timeout(400); await pg.evaluate("document.querySelector('#phone .papp[data-app=news]').click()"); await pg.wait_for_timeout(600)
      R[f'{vw}_audit_news']=await pg.evaluate("__audit('#phone')"); await pg.screenshot(path=f'{OUT}/{vw}_news.png',clip=clip); await pg.evaluate("closePhone()")
      # 獎盃牆
      await pg.evaluate("openRecords()"); await pg.wait_for_timeout(1200); R[f'{vw}_tw']=await pg.evaluate("document.querySelector('.tw-ch')?.innerText.replace(/\\n/g,' | ')")
      R[f'{vw}_audit_tw']=await pg.evaluate("__audit('#recRoom')"); await pg.screenshot(path=f'{OUT}/{vw}_tw.png',clip=clip); await pg.evaluate("document.querySelector('#recRoom .fac-close').click()"); await pg.wait_for_timeout(400)
      # 企劃室:宣傳期結束後選回歸日
      await pg.evaluate("S.day=S.promo.start+40; S.min=700; S.slot=2; window.timelineOnDayStart(); "); await pg.wait_for_timeout(1500)
      await pg.evaluate("document.querySelectorAll('.bigev .cardOk').forEach(b=>b.click()); document.querySelectorAll('.bigev,.cine').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false)"); await pg.wait_for_timeout(700)
      await pg.evaluate("openSongFacility('planning')"); await pg.wait_for_timeout(1200)
      R[f'{vw}_riv']=await pg.evaluate("document.querySelector('.cbriv')?.innerText.replace(/\\n/g,' ')")
      await pg.evaluate("document.querySelector('.cbriv')?.scrollIntoView({block:'center'})"); await pg.wait_for_timeout(400)
      R[f'{vw}_audit_plan']=await pg.evaluate("__audit('#songFac')"); await pg.screenshot(path=f'{OUT}/{vw}_plan.png',clip=clip)
      v0=R[f'{vw}_riv']; await pg.evaluate("(()=>{ const c=document.querySelector('#cbDate'); const d=new Date(c.value); d.setDate(d.getDate()+21); c.value=d.toISOString().slice(0,10); c.oninput() })()"); await pg.wait_for_timeout(300)
      R[f'{vw}_riv_changed']=(await pg.evaluate("document.querySelector('.cbriv')?.innerText.replace(/\\n/g,' ')"))!=v0
      R[f'{vw}_after40']=await pg.evaluate("(()=>{const x=S.chart.rel[1]; return {d:x.d.slice(-12),fw:x.fw,tot:x.tot,mv:x.mv,mm:x.mm,pub:(S.pubx||[]).map(x=>x.k)}})()")
      R[f'{vw}_errs']=r.jserr[:3]; R[f'{vw}_errlog']=await pg.evaluate(C.ERRLOG); R[f'{vw}_bad']=r.bad[:3]
      await r.ctx.close()
    await b.close()
  print(json.dumps(R,ensure_ascii=False))
asyncio.run(main())
