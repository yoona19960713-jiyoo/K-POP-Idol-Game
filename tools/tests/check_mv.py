# MV:動態 MV(片名卡、單人特寫加黑邊、副歌分割畫面、字幕、跳段)與 AI 影片 MV(assets/mv/<code>.mp4)
import asyncio,os,sys,json,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from run import seed
from playwright.async_api import async_playwright
async def run(p,vw,vh,dpr,full):
  b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=dpr,is_mobile=dpr>1,has_touch=dpr>1)
  for pat in ['**/fonts.googleapis.com/**','**/fonts.gstatic.com/**']: await ctx.route(pat,lambda r:r.abort())
  pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto('http://localhost:8766/index.html'); await pg.wait_for_timeout(1500); await seed(pg); await pg.reload(); await pg.wait_for_timeout(2000)
  await pg.click('#ttStart'); await pg.wait_for_timeout(800); await pg.evaluate("document.querySelector('#cgView')?.remove(); openSongFacility('recording')"); await pg.wait_for_timeout(800)
  await pg.click('#rSug'); await pg.wait_for_timeout(400)
  box=await pg.evaluate("(()=>{const r=document.querySelector('#stage').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
  R={}; shots=[]
  await pg.click('#rMV'); await pg.wait_for_timeout(2500)
  R['start']=await pg.evaluate("({on:!!document.querySelector('.mvp'),type:document.querySelector('.mvp-a.on .mvs')?.className,title:document.querySelector('.mvp-a.on .mvt h2')?.textContent,btn:document.querySelector('#mvPlay').textContent})")
  await pg.screenshot(path=f'/tmp/mv_{vw}_1.png',clip={'x':box[0],'y':box[1],'width':box[2],'height':box[3]}); shots.append(f'/tmp/mv_{vw}_1.png')
  await pg.evaluate("document.querySelectorAll('.spv-secs button')[1].click()"); await pg.wait_for_timeout(1800)
  R['verse']=await pg.evaluate("({type:document.querySelector('.mvp-a.on .mvs')?.className,lb:document.querySelector('.mvp').classList.contains('lb'),who:document.querySelector('#mvWho').textContent})")
  await pg.screenshot(path=f'/tmp/mv_{vw}_2.png',clip={'x':box[0],'y':box[1],'width':box[2],'height':box[3]}); shots.append(f'/tmp/mv_{vw}_2.png')
  await pg.evaluate("document.querySelector('.spv-secs button.ch').click()"); await pg.wait_for_timeout(1800)
  R['chorus']=await pg.evaluate("({type:document.querySelector('.mvp-a.on .mvs')?.className,panels:document.querySelectorAll('.mvp-a.on .mvs.grp i').length,chorus:document.querySelector('.mvp').classList.contains('chorus'),who:document.querySelector('#mvWho').textContent})")
  await pg.screenshot(path=f'/tmp/mv_{vw}_3.png',clip={'x':box[0],'y':box[1],'width':box[2],'height':box[3]}); shots.append(f'/tmp/mv_{vw}_3.png')
  await pg.click('#mvX'); await pg.wait_for_timeout(300); R['closed']=await pg.evaluate("({gone:!document.querySelector('.mvp'),paused:pausers.has('mv')})")
  if full:
    tid=await pg.evaluate("SONGS_API.cur().id"); os.makedirs('/home/claude/work/new/www/assets/mv',exist_ok=True); f=f'/home/claude/work/new/www/assets/mv/{tid}.mp4'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-i','color=c=purple:s=320x180:d=2','-pix_fmt','yuv420p',f],check=True)
    await pg.evaluate("openMV(SONGS_API.cur())"); await pg.wait_for_timeout(1200)
    R['video']=await pg.evaluate("({on:!!document.querySelector('.mvv video'),src:document.querySelector('.mvv video')?.getAttribute('src')})")
    await pg.evaluate("closeMV()"); os.remove(f); os.rmdir('/home/claude/work/new/www/assets/mv')
  R['errors']=errs; print(vw,json.dumps(R,ensure_ascii=False)); await b.close(); return shots
async def main():
  async with async_playwright() as p:
    s1=await run(p,784,354,2.8125,True); s2=await run(p,1600,900,1,False)
  from PIL import Image
  ims=[Image.open(f) for f in s1+[s2[2]]]; W=640; ims=[im.resize((W,int(im.height*W/im.width))) for im in ims]
  H=max(i.height for i in ims); sh=Image.new('RGB',(W*2+10,(H+10)*2),'white')
  for k,im in enumerate(ims): sh.paste(im,((k%2)*(W+10),(k//2)*(H+10)))
  sh.save('/tmp/mv_sheet.png')
asyncio.run(main())
