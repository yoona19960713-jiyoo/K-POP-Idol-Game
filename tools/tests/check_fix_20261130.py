# 第二十四包(2026-11-30)修正檢查:2B 月評、3B 對手與紀錄、一鍵效能自測、一鍵匯出、打歌服立繪一鍵、漢江按鈕
import asyncio, importlib.util, json, sys, os
GAME=sys.argv[1] if len(sys.argv)>1 else os.path.abspath(os.path.join(os.path.dirname(__file__),"..",".."))
spec=importlib.util.spec_from_file_location("ci", GAME+"/tests/ci_smoke.py"); ci=importlib.util.module_from_spec(spec)
sys.argv=[sys.argv[0], GAME+"/www"]; spec.loader.exec_module(ci)
from playwright.async_api import async_playwright
D=ci._dayof; OUT=os.environ.get("REPORT_DIR","/home/claude/fix24"); os.makedirs(OUT,exist_ok=True)
RES=[]
def ok(name, cond, info=""): RES.append((name, bool(cond), info)); print(("✓ " if cond else "✗ ")+name, info, flush=True)
async def mk(b, base, name, day=None, w=832, h=384):
    r=ci.Run(b, base, w, h, name); pg=await r.open(); await r.boot(); await r.start(); await pg.evaluate("S.day=40; save(true)")
    if day is not None: await ci._enter(r, day, name)
    await pg.evaluate("window.confirm=()=>true; window.alert=()=>{}; RD.speed='instant'")
    return r, pg
async def main():
    srv, base = ci.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        # 1. 月評
        r,pg=await mk(b,base,"eval",D(2016,6,20))
        e=await pg.evaluate(f"[evalOn({D(2016,1,30)}),evalOn({D(2016,12,30)}),evalOn({D(2017,1,28)}),evalOn({D(2017,2,25)}),evalOn({D(2018,3,31)})]")
        ok("月評:出道前照舊(1/30、12/30),出道後不辦(2017/1/28 春節、2/25、2018/3/31)", e==[True,True,False,False,False], str(e))
        await r.finish()
        r,pg=await mk(b,base,"evalph",D(2017,1,23))
        await pg.evaluate("openPhone()"); await pg.wait_for_timeout(600)
        await pg.evaluate("document.querySelector('#phone [data-app=sched],#phone .papp[data-app=sched]')?.click()"); await pg.wait_for_timeout(700)
        t=await pg.evaluate("document.querySelector('#phone')?.innerText||''")
        ok("手機行程:2017/1/28 沒有月評", "月評" not in t, t[:0]); await pg.evaluate("closePhone()"); await r.finish()
        # 2. 結算卡的成長
        r,pg=await mk(b,base,"settle",D(2017,2,10))
        await pg.evaluate("S.evalSnap=JSON.parse(JSON.stringify(S.skill)); for(const m of M) S.skill[m.id].dance+=3; S.promo.settled=false; S.day=S.promo.start+28; timelineOnDayStart()")
        await pg.wait_for_timeout(2500)
        t=await pg.evaluate("document.querySelector('.bigev .bigcard')?.innerText||''")
        n=await pg.evaluate("document.querySelectorAll('.bigev .evgrow > div').length")
        ok("宣傳期結算卡:這次宣傳期的成長(5 人、舞蹈 +3)", "這次宣傳期的成長" in t and n==5 and "舞蹈 +3" in t, f"{n} 人")
        await r.audit("結算卡")
        await pg.screenshot(path=f"{OUT}/settle_832.jpg", type="jpeg", quality=70, scale="css")
        ok("結算卡沒有跑出畫面", not r.problems, "; ".join(r.problems)[:200]); await r.finish()
        # 3. 對手與紀錄
        r,pg=await mk(b,base,"rec",D(2017,1,17))
        bal=await pg.evaluate("[BALANCE.rivalFame,BALANCE.rivalGrow]"); ok("對手強度:名氣 6.5%、每年 0.5%", bal==[0.065,0.005], str(bal))
        shows=await pg.evaluate("STAGE_SHOWS")
        js="""(shows)=>{ const out=[]; S.stats=S.stats||{fans:0,wins:0,winsByYear:{},awards:[]};
          for(let wk=0;wk<3;wk++) for(let j=0;j<shows.length;j++){ onShowResult({win:true,auto:true,sh:{n:shows[j]},i:wk*shows.length+j,views:100}) }
          return {rec:(S.stats.rec||[]).map(x=>x.k+(x.show?':'+x.show:'')), pub:(S.pubx||[]).filter(x=>['crown3','slam','allkill'].includes(x.k)).length, news:newsOf((S.pubx||[]).find(x=>x.k==='crown3'))} }"""
        o=await pg.evaluate(js, shows)
        ks=[x.split(":")[0] for x in o["rec"]]
        ok("三冠王(每個節目連三週)", ks.count("crown3")==len(shows), str(ks.count("crown3")))
        ok("大滿貫 1 次、一週全殺 3 次", ks.count("slam")==1 and ks.count("allkill")==3, f"slam {ks.count('slam')} allkill {ks.count('allkill')}")
        ok("新聞有三冠王", "三冠王" in json.dumps(o["news"],ensure_ascii=False), json.dumps(o["news"],ensure_ascii=False)[:80])
        fp=await pg.evaluate("fanPosts().map(p=>p.text).join('|')"); ok("粉絲站有紀錄的貼文", any(k in fp for k in ["三冠王","大滿貫","全殺"]), "")
        await pg.evaluate("openRecords()"); await pg.wait_for_timeout(900)
        t=await pg.evaluate("document.querySelector('.tw-rec')?.innerText||''"); ok("獎盃牆:紀錄", "三冠王" in t and "大滿貫" in t, t[:60].replace("\n"," "))
        await r.audit("獎盃牆"); await pg.screenshot(path=f"{OUT}/trophy_832.jpg", type="jpeg", quality=70, scale="css")
        ok("獎盃牆沒有跑出畫面", not r.problems, "; ".join(r.problems)[:200]); await r.finish()
        r,pg=await mk(b,base,"dae",D(2018,12,1))
        await pg.evaluate("S.stats=S.stats||{}; S.stats.awards=[{y:2017,got:['最佳新人獎','年度大賞・年度歌手']}]; S.stats.winsByYear={2018:45}; S.stats.fans=600; S.stats.wins=60; S.day+=1; S.awardYear=0; timelineOnDayStart()")
        await pg.wait_for_timeout(2600)
        t=await pg.evaluate("document.querySelector('.bigev .bigcard')?.innerText||''"); rec=await pg.evaluate("(S.stats.rec||[]).map(x=>x.k+x.n)")
        ok("大賞 2 連霸(頒獎卡、紀錄)", "2 連霸" in t and "dae2" in rec, str(rec)); await r.finish()
        # 4. 一鍵效能自測
        r,pg=await mk(b,base,"bench",D(2017,1,18))
        before=await pg.evaluate("JSON.stringify({d:S.day,m:Math.round(S.min),xp:M.map(m=>Math.round(S.m[m.id].xp)),fans:S.stats?.fans||0,c:(S.concerts||[]).length,seen:Object.keys(S.seen||{}).length})")
        await pg.evaluate("benchRun()")
        try:
            await pg.wait_for_selector("#benchRes", timeout=150000); ok("效能自測跑完、出現結果卡", True)
        except Exception as e: ok("效能自測跑完、出現結果卡", False, str(e)[:100])
        rows=await pg.evaluate("benchLast()?.rows||[]")
        ok("6 個畫面都有量到", len(rows)==6 and all(not x.get("skip") for x in rows), json.dumps([(x['n'],x.get('fps')) for x in rows],ensure_ascii=False))
        after=await pg.evaluate("JSON.stringify({d:S.day,m:Math.round(S.min),xp:M.map(m=>Math.round(S.m[m.id].xp)),fans:S.stats?.fans||0,c:(S.concerts||[]).length,seen:Object.keys(S.seen||{}).length})")
        ok("效能自測不影響存檔(時間、好感、粉絲、演唱會、看過的片段)", before==after, before+" → "+after)
        await r.audit("效能自測結果"); await pg.screenshot(path=f"{OUT}/bench_832.jpg", type="jpeg", quality=70, scale="css")
        ok("結果卡沒有跑出畫面", not r.problems, "; ".join(r.problems)[:200])
        left=await pg.evaluate("({ov:!!document.querySelector('#benchOv'),cn:!!document.querySelector('#cnView'),spv:!!document.querySelector('#spv,.sp2'),cine:!!document.querySelector('.cine'),V:!!V,p:[...pausers]})")
        ok("跑完沒有留下畫面", not left["ov"] and not left["cn"] and not left["cine"] and not left["V"], json.dumps(left))
        cp=await pg.evaluate("(async()=>{ let t=''; window.copyText=async x=>{t=x;return true}; document.querySelector('#benchCopy').click(); await new Promise(r=>setTimeout(r,200)); return t })()")
        ok("複製結果的文字", "效能自測" in cp and "打歌轉播" in cp, cp.split("\n")[0])
        await pg.evaluate("document.querySelector('#benchRes .cardOk').click()"); await r.finish()
        # 5. 一鍵匯出給大腦
        r,pg=await mk(b,base,"exp",D(2017,1,18))
        z=await pg.evaluate("""(async()=>{ let blob=null; const o=URL.createObjectURL; URL.createObjectURL=b=>{ blob=b; return o(b) }; await exportForBrain(); URL.createObjectURL=o;
          if(!blob) return null; const u=new Uint8Array(await blob.arrayBuffer()), dv=new DataView(u.buffer); let p=u.length-22; while(p>0&&dv.getUint32(p,true)!==0x06054b50) p--;
          const n=dv.getUint16(p+10,true); let q=dv.getUint32(p+16,true); const names=[]; const dec=new TextDecoder();
          for(let i=0;i<n;i++){ const ln=dv.getUint16(q+28,true), le=dv.getUint16(q+30,true), lc=dv.getUint16(q+32,true); names.push(dec.decode(u.slice(q+46,q+46+ln))); q+=46+ln+le+lc }
          return {size:u.length,names} })()""")
        need=["內容庫.json","衣櫃清單.json","錯誤紀錄.json","存檔摘要.json","說明.txt"]
        ok("匯出 ZIP:內容庫、衣櫃清單、錯誤紀錄、存檔摘要、說明", z and all(n in z["names"] for n in need) and any(n.startswith("歌曲/製作單_") for n in z["names"]), json.dumps(z,ensure_ascii=False)[:240])
        await r.finish()
        # 6. 打歌服立繪一鍵、漢江按鈕
        r,pg=await mk(b,base,"spr",D(2017,1,18))
        q=await pg.evaluate("typeof sprQueue==='function'?sprQueue().length:-1"); ok("打歌服立繪一鍵:清單函式", q>=0, f"{q} 位")
        await pg.evaluate("openFac('wardrobe')"); await pg.wait_for_timeout(1500)
        await pg.evaluate("document.querySelector('#facility [data-ft=closet]')?.click()"); await pg.wait_for_timeout(800)
        ok("造型室衣櫃可以打開", await pg.evaluate("!!document.querySelector('#facBody .wgrid,#facBody .fempty,#facBody .fsum')"), "")
        await r.finish()
        r,pg=await mk(b,base,"river",D(2017,1,18))
        bb=await pg.evaluate("(()=>{const e=document.querySelector('#worldHot [data-spot=river].hot').getBoundingClientRect(); return [Math.round(e.right),Math.round(e.bottom),innerWidth,innerHeight]})()")
        ok("漢江公園按鈕在畫面裡", bb[0]<=bb[2] and bb[1]<=bb[3], str(bb)); await r.finish()
        await b.close()
    srv.shutdown()
    bad=[x for x in RES if not x[1]]; print(f"\n{len(RES)-len(bad)}/{len(RES)} 通過")
    json.dump(RES, open(f"{OUT}/result.json","w"), ensure_ascii=False, indent=1); sys.exit(1 if bad else 0)
asyncio.run(main())
