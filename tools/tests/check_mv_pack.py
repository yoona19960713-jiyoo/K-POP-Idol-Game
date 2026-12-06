import asyncio,zipfile,io
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':784,'height':354},device_scale_factor=2,accept_downloads=True)
    await ctx.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html')
    await pg.wait_for_function("()=>!document.querySelector('#ttStart').disabled",timeout=30000)
    await pg.evaluate("introSkip()"); await pg.wait_for_timeout(600); await pg.mouse.click(392,177); await pg.wait_for_timeout(2000)
    await pg.evaluate("""async()=>{ const c=document.createElement('canvas'); c.width=200; c.height=300; const g=c.getContext('2d');
      const mk=col=>{ g.fillStyle=col; g.fillRect(0,0,200,300); return c.toDataURL('image/webp') };
      const members={}; M.forEach((m,i)=>{ const s=Object.keys(WMEM).find(k=>WMEM[k]===m.id)||('slot_'+m.id); WMEM[s]=m.id; members[s]={outfit:'x',img:mk(['#7a1430','#3b1f6b','#5e1b3e','#6a4a12','#1e4d3a'][i])} });
      ITEMS['TST1']={code:'TST1',name:'緋紅搖籃曲',type:'group',occasion:'打歌舞台',seasons:[],members,createdAt:1,updatedAt:1}; await IDB.set('items',ITEMS) }""")
    await pg.evaluate("openMVRoom()"); await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/tmp/shots/r1_mv2.png')
    await pg.click('#mvPack'); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/shots/r1_pack.png')
    async with pg.expect_download() as dl:
      await pg.click('#mpGo')
    d=await dl.value; path=await d.path(); z=zipfile.ZipFile(path)
    print(d.suggested_filename, [(i.filename,i.file_size) for i in z.infolist()], z.testzip())
    print('errs',errs)
    await b.close()
asyncio.run(main())
