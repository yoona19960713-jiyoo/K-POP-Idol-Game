# 造型室「匯出造型清單」:按鈕位置(不溢出舞台)、網頁版下載 JSON 的內容、APK(模擬 Capacitor)改成複製到剪貼簿
import asyncio,os,json,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from run import seed
from playwright.async_api import async_playwright
URL=os.environ.get('URL','http://localhost:8766/index.html')
async def one(p,vw,vh,dpr,native=False):
  b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=dpr,is_mobile=True,has_touch=True,accept_downloads=True)
  await ctx.grant_permissions(['clipboard-read','clipboard-write'],origin='http://localhost:8766')
  for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
  if native: await ctx.add_init_script("window.Capacitor={isNativePlatform:()=>true,Plugins:{}}")
  pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto(URL); await pg.wait_for_timeout(1500); await seed(pg); await pg.reload(); await pg.wait_for_timeout(2000)
  await pg.click('#ttStart'); await pg.wait_for_timeout(800); await pg.evaluate("document.querySelector('#cgView')?.remove()")
  await pg.evaluate("openFacility('wardrobe')"); await pg.wait_for_timeout(1500)
  info=await pg.evaluate("""()=>{const s=document.querySelector('#stage').getBoundingClientRect(), b=document.querySelector('#fExport'), r=b.getBoundingClientRect(), f=document.querySelector('.fsum').getBoundingClientRect();
     return {label:b.textContent, btn:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], inStage:r.right<=s.right+0.5&&r.left>=s.left-0.5, sumOverlap:f.right>r.left, sumH:Math.round(f.height)}}""")
  box=await pg.evaluate("(()=>{const r=document.querySelector('#stage').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
  shot=f'/tmp/exp_{vw}{"_n" if native else ""}.png'; await pg.screenshot(path=shot,clip={'x':box[0],'y':box[1],'width':box[2],'height':box[3]})
  res={'size':f'{vw}x{vh}','native':native,**info}
  if native:
    await pg.click('#fExport'); await pg.wait_for_timeout(800); txt=await pg.evaluate("navigator.clipboard.readText()")
    o=json.loads(txt); res['copied']=o['count']; res['toast']=await pg.evaluate("document.querySelector('#toast2')?.textContent||document.querySelector('.toast2')?.textContent||''")
  else:
    async with pg.expect_download() as dl: await pg.click('#fExport')
    d=await dl.value; path=await d.path(); o=json.load(open(path,encoding='utf-8')); res['file']=d.suggested_filename; res['count']=o['count']
    it=o['items'][0]; res['first']={k:it[k] for k in ('code','name','type','target','occasion','pose')}; res['memberKeys']=sorted({k for x in o['items'] for k in x['members']})
    res['byOccasion']=o['byOccasion']; res['fields']=sorted(it.keys()); res['memberFields']=sorted(next(iter(it['members'].values())).keys())
    json.dump(o,open('/tmp/export_sample.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
  res['errors']=errs; print(json.dumps(res,ensure_ascii=False)); await b.close(); return shot
async def main():
  async with async_playwright() as p:
    shots=[await one(p,832,384,2.8125), await one(p,784,354,2.8125), await one(p,832,384,2.8125,True), await one(p,1600,900,1)]
  from PIL import Image
  ims=[Image.open(s) for s in shots]; W=900
  ims=[im.resize((W,int(im.height*W/im.width))) for im in ims]
  sheet=Image.new('RGB',(W,sum(i.height for i in ims)+10*len(ims)),'white'); y=0
  for im in ims: sheet.paste(im,(0,y)); y+=im.height+10
  sheet.save('/tmp/export_sheet.png'); print('sheet ok')
asyncio.run(main())
