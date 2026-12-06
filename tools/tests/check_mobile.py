# 手機實測問題的回歸測試:長台詞、長選項、地點名牌與臉、造型卡詳情、返回鍵。
# 用法:VP=784x354 DPR=2.8125 python3 check_mobile.py   (A55 有狀態列/導覽列時;全螢幕是 832x384)
import asyncio,os,json
from playwright.async_api import async_playwright
LONG="我只是習慣早點來把昨天的舞步再順過幾次。雖然離正式出道還有好長一段路,但一想到未來能在週三的 SHOW PULSE 或是週末的音樂節目上,跟大家一起站在那個舞台上,就覺得現在多練一點都值得。"
CH=[{"t":"「有妳這麼認真的隊長,星環娛樂一定能打造出最棒的女團。」","s":"鼓勵"},{"t":"「別太勉強自己,身體垮了就什麼都沒有了。」","s":"安慰"},{"t":"「那我陪妳練一會兒吧。」","s":"陪伴"}]
async def main():
  vw,vh=(int(x) for x in os.environ.get('VP','784x354').split('x')); dpr=float(os.environ.get('DPR','2.8125')); tag=f'{vw}'
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=dpr,is_mobile=True,has_touch=True)
    for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())  # BLOCK_EXT 模擬離線
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(os.environ.get('URL','http://localhost:8765/index.html')); await pg.wait_for_timeout(1500); await pg.click('#ttStart'); await pg.wait_for_timeout(700)
    box=await pg.evaluate("(()=>{const r=document.querySelector('#stage').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()")
    print('stage css',round(box['width']),'x',round(box['height']))
    await pg.evaluate("()=>{document.querySelector('#cgView')?.remove(); S.slot=0; S.where[M[0].id]='practice'; S.acts=5; visit('practice')}"); await pg.wait_for_timeout(900)
    sn={"code":"T-long","type":"topic","who":[ "ys"],"member":"ys","nodes":{"start":{"L":[["ys",LONG,"smile"]],"C":CH}}}
    await pg.evaluate("sn=>{document.querySelector('#cgView')?.remove(); sn.who=[M[0].id]; sn.member=M[0].id; sn.nodes.start.L[0][0]=M[0].id; play(sn,()=>{})}",sn); await pg.wait_for_timeout(600)
    for _ in range(3):
      if await pg.evaluate("document.querySelectorAll('#vopts .choice').length"): break
      await pg.evaluate("advance()"); await pg.wait_for_timeout(700)
    chk="""()=>{const R=e=>e.getBoundingClientRect(), t=document.querySelector('#vtext'), st=R(document.querySelector('#stage'));
      const dia=R(document.querySelector('.dia')), ops=[...document.querySelectorAll('#vopts .vopt')].map(R), vh=R(document.querySelector('.vhead')), img=document.querySelector('#vppl img.on')||document.querySelector('#vppl img');
      const ir=img?R(img):null, face=ir?{x:ir.left+ir.width*.5,y:ir.top+ir.height*.17}:null;
      return {textFits:t.scrollHeight<=t.clientHeight+1, fontPx:getComputedStyle(t).fontSize, textBottomInside:R(t).bottom<=st.bottom,
        optsAboveDia:ops.every(o=>o.bottom<=dia.top+2), optsCount:ops.length, vheadBottom:Math.round(vh.bottom-st.top), vheadRight:Math.round(vh.right-st.left),
        faceY:face&&Math.round(face.y-st.top), faceX:face&&Math.round(face.x-st.left), faceClear:!face||face.y>vh.bottom||face.x>vh.right}}"""
    r=await pg.evaluate(chk); print('dialogue+choices',json.dumps(r,ensure_ascii=False))
    await pg.screenshot(path=f'/tmp/m_{tag}_dlg.png',clip=box)
    # 造型卡詳情(長說明)
    await pg.evaluate("""async()=>{ await IDB.open(); const items=await IDB.get('items')||{}; items['LOOK-0001']={code:'LOOK-0001',kind:'look',type:'group',name:'霓光水瀑:夏日浪潮',occasion:'演唱會',seasons:['summer'],pose:'stand',concept:'專為水炸彈音樂節打造的高機能防水與未來金屬感舞台泳裝,兼具挑逗與俐落動感。',updatedAt:Date.now(),members:{m1:{outfit:'strapless corset top, lace-up shorts',img:'',twist:'以暗黑哥德風格的金屬墜鍊與紫色側邊綁帶,優雅勾勒豐滿胸型與修長腿部比例。'},m2:{outfit:'x'},m3:{outfit:'x'},m4:{outfit:'x'},m5:{outfit:'x'}}}; await IDB.set('items',items); localStorage.setItem('kpopGame.itemsFmt','2') }""")
    await pg.reload(); await pg.wait_for_timeout(1500); await pg.click('#ttStart'); await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelector('#cgView')?.remove(); openFacility('wardrobe')"); await pg.wait_for_timeout(1500)
    await pg.evaluate("document.querySelector('.wcard')?.click()"); await pg.wait_for_timeout(900)
    r=await pg.evaluate("""()=>{const st=document.querySelector('#stage').getBoundingClientRect(); const c=document.querySelector('.dcard'); if(!c) return 'no card'; const r=c.getBoundingClientRect(), x=document.querySelector('#dClose').getBoundingClientRect();
      return {cardInside:r.left>=st.left-1&&r.right<=st.right+1&&r.top>=st.top-1&&r.bottom<=st.bottom+1, closeVisible:x.right<=st.right&&x.top>=st.top, card:[Math.round(r.width),Math.round(r.height)]}}""")
    print('detail',r); await pg.screenshot(path=f'/tmp/m_{tag}_detail.png',clip=box)
    # 返回鍵:關掉詳情 → 關掉造型室
    await pg.go_back(); await pg.wait_for_timeout(500); d1=await pg.evaluate("document.querySelector('#facDetail').classList.contains('hide')")
    await pg.go_back(); await pg.wait_for_timeout(500); d2=await pg.evaluate("document.querySelector('#facility').classList.contains('hide')")
    print('back closes detail',d1,'then facility',d2)
    print('errors',errs)
asyncio.run(main())
