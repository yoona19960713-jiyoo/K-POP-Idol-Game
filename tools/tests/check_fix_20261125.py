#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""修正包(2026-11-25,第九個大腦)的功能檢查。用 tests/ci_smoke.py 的 Run(錯誤、版面、讀不到檔案的判斷照舊)。
用法:python3 check_fix.py <www> <ci_smoke.py 的路徑>"""
import asyncio, importlib.util, json, os, sys

WWW = os.path.abspath(sys.argv[1])
spec = importlib.util.spec_from_file_location("ci", sys.argv[2])
ci = importlib.util.module_from_spec(spec)
sys.argv = [sys.argv[0], WWW]
spec.loader.exec_module(ci)
os.environ.setdefault("REPORT_DIR", "/home/claude/hc/report_fix")
ci.OUT = os.environ["REPORT_DIR"]
from playwright.async_api import async_playwright

LIST = json.load(open(os.path.join(WWW, "assets/song/list.json"), encoding="utf-8"))

# 做一首和 list.json 段落一樣的歌(新遊戲裡沒有〈Chase〉〈LETTER〉)
MAKE = """(o)=>{ const A=window.SONGS_API, R=A.R; const base=JSON.parse(JSON.stringify(R.tracks.find(t=>!t.inst)||R.tracks[0]));
  for(const [code,name,secs] of o){ const T={...base,id:code,name,secs:secs.map(([n,k])=>({n,...(/副歌/.test(n)?{chorus:1}:{}),lines:Array.from({length:k},(_,i)=>({t:"main",s:3,d:2,who:["ys"],zh:"中"+i,ko:"한"+i}))}))};
    delete T.sync; delete T.dance; R.tracks=R.tracks.filter(t=>t.id!==code); R.tracks.push(T) }
  A.audioSync(); A.save(); return R.tracks.filter(t=>/tmvdsymiw/.test(t.id)).map(t=>({id:t.id,name:t.name,rev:t.sync?.rev,src:t.sync?.src,bpm:t.bpm})) }"""


def secs_of(code):
    s = LIST[code]["sync"]
    return [[x["name"], len(s["lines"][i])] for i, x in enumerate(s["sections"])]


async def g_songs(r):
    await r.boot(); await r.start()
    pg = r.pg
    made = await pg.evaluate(MAKE, [["tmvdsymiw0", "Chase", secs_of("tmvdsymiw0")], ["tmvdsymiw1", "Letter", secs_of("tmvdsymiw1")]])
    ch = next(x for x in made if x["id"] == "tmvdsymiw0"); le = next(x for x in made if x["id"] == "tmvdsymiw1")
    r.bad_if(ch["rev"] != 3 or ch["src"] != "audio" or abs((ch["bpm"] or 0) - 131.25) > 1e-6, f"〈Chase〉沒有套到 rev 3 對拍 {ch}")
    r.bad_if(le["rev"] != 4, f"〈LETTER〉沒有套到 rev 4 {le}")
    out = await pg.evaluate("""()=>{ const A=window.SONGS_API, T=A.R.tracks.find(t=>t.id==="tmvdsymiw0"), L=A.R.tracks.find(t=>t.id==="tmvdsymiw1"), res={};
      res.letterLine=L.sync.lines[8][5];
      const n0=T.secs.length, l3=JSON.stringify(T.sync.lines[3]), zh7=T.secs[7].lines[7].zh;
      // 1) 只寫一個副歌、只改一句中文:不能變成段落重建
      const a=A.applyLyrics(T,{code:"tmvdsymiw0",sections:[{name:"副歌",lines:[{},{},{},{},{},{},{},{zh:"留一點危險 換你來追我"}]}]});
      res.partial={re:a.re,n:T.secs.length===n0,zh3:T.secs[3].lines[7].zh,zh7same:T.secs[7].lines[7].zh===zh7,sync:JSON.stringify(T.sync.lines[3])===l3};
      // 2) 最上層 bpm 不收
      A.applyLyrics(T,{code:"tmvdsymiw0",bpm:131,sections:T.secs.map(s=>({name:s.n}))}); res.bpm=T.bpm;
      // 3) 分配句數不變:保留逐句對拍;句數變了:清掉那段、回報
      const who=k=>Array.from({length:k},(_,i)=>({who:["tr"],type:"主唱句",sec:3,zh:"x"+i,ko:"y"+i}));
      const b=A.applyLyrics(T,{code:"tmvdsymiw0",sections:T.secs.map((s,i)=>i===3?{name:s.n,lines:who(8)}:{name:s.n})});
      res.keep={kept:!!T.sync.lines[3],resync:b.resync};
      const c=A.applyLyrics(T,{code:"tmvdsymiw0",sections:T.secs.map((s,i)=>i===3?{name:s.n,lines:who(7)}:{name:s.n})});
      res.drop={gone:!T.sync.lines[3],resync:c.resync};
      // 4) 製作單帶實際時間
      const sh=A.sheetOf(L); res.sheet={audioSec:sh.audioSec,timing:!!sh.timing,st8:sh.sections[8].startSec,l85:sh.sections[8].lines[5].start};
      return res }""")
    r.bad_if(out["letterLine"] != 18.5, f"〈LETTER〉橋段第 6 句應該是 18.5 拍,現在 {out['letterLine']}")
    p = out["partial"]
    r.bad_if(p["re"] or not p["n"] or p["zh3"] != "留一點危險 換你來追我" or not p["zh7same"] or not p["sync"], f"只改歌詞的匯入不對 {p}")
    r.bad_if(abs(out["bpm"] - 131.25) > 1e-6, f"有定案音檔的歌不該收 bpm,現在 {out['bpm']}")
    r.bad_if(not out["keep"]["kept"] or out["keep"]["resync"], f"句數不變時應該保留對拍 {out['keep']}")
    r.bad_if(not out["drop"]["gone"] or out["drop"]["resync"] != ["副歌"], f"句數變了應該清掉那段對拍並回報 {out['drop']}")
    s = out["sheet"]
    r.bad_if(not s["timing"] or abs(s["audioSec"] - 263.2) > 1 or abs(s["st8"] - 172.1) > .2 or abs(s["l85"] - 188.54) > .2, f"製作單的實際時間不對 {s}")
    # 重開遊戲:曲名改成 LETTER
    await pg.reload(); await pg.wait_for_function(ci.READY, timeout=90000)
    await pg.wait_for_timeout(2500)
    nm = await pg.evaluate("window.SONGS_API.R.tracks.find(t=>t.id==='tmvdsymiw1')?.name")
    r.bad_if(nm != "LETTER", f"曲名應該自動改成 LETTER,現在 {nm}")
    r.notes.append(f"LETTER 橋段 18.5 拍、製作單 {s['l85']} 秒")


async def g_choreo(r):
    await r.boot(); await r.start()
    pg = r.pg
    await pg.evaluate(MAKE, [["tmvdsymiw0", "Chase", secs_of("tmvdsymiw0")]])
    out = await pg.evaluate("""()=>{ const T=window.SONGS_API.R.tracks.find(t=>t.id==="tmvdsymiw0");
      const o={app:"kpop-choreo",ver:1,code:"tmvdsymiw0",bpm:120,sync:{downbeat:1,sections:[{name:"前奏",bar:2},{name:"主歌一",bar:9}]},sections:[],
        keyPoint:{name:"一公分",section:"副歌",count:"0-0.5",beats:4,also:[{count:"4-5"}],why:"字".repeat(150),final:{section:"最後副歌",change:"變".repeat(150)}}};
      const r=window.choreoImportJSON(T,o);
      const L={ev:[{t0:0,t1:5},{t0:3,t1:4},{t0:10,t1:10.5}]}, at=window.songLineAt;
      return {sync:r.sync,bpm:r.bpm,why:r.D.kp?.why?.length,chg:r.D.kp?.final?.change?.length,b:r.D.kp?.b,also:r.D.kp?.also?.map(a=>a.b),
        la:[at(L,3.5),at(L,4.5),at(L,4.4,1.5),at(L,11),at(L,11,1.5)]} }""")
    r.bad_if(out["sync"] is not None or out["bpm"] != 0, f"有定案音檔時編舞單的 sync/bpm 應該不收 {out}")
    r.bad_if(out["why"] != 150 or out["chg"] != 150, f"why/final.change 應該收到 160 字 {out}")
    r.bad_if(out["b"] != 0 or out["also"] != [28], f"KEY POINT 位置不對 {out}")
    r.bad_if(out["la"] != [1, 0, 1, -1, 2], f"字幕挑句子不對 {out['la']}")


async def g_text(r):
    await r.boot(); await r.start()
    pg = r.pg
    out = await pg.evaluate("""()=>{ const X=window.__textFix;
      const z=[X.fixZh("他说着什么,嗓子好痛"),X.fixZh("はい、来る"),X.fixZh("公里以外,皇后"),X.fixZh("什么时候来")];
      const it={code:"t1",type:"chat",member:"ys",sc:"他说着",nodes:{start:{L:[["ys","这个","smile"],["@","bg:x"]],C:[{t:"怎么了",r:[["ys","没事","smile"]]}]}}};
      const f=X.item(it);
      const ti=X.toInternal({nodes:[{key:"start",lines:[{who:"ys",text:"a",expr:"smile"}],choices:[{text:"b",style:"陪著",to:"ys",g:1,set:"ysTest",tone:"溫暖",w:2},{text:"c",style:"陪著",to:"ys",g:1,set:"ysTest2",tone:"亂寫",w:9}]}]},"ys","信任");
      return {z,n:f.n,b:f.b,c0:ti.nodes.start.C[0],c1:ti.nodes.start.C[1],craft:X.craft().includes("口頭禪一個片段最多"),world:X.world().includes("黑曜娛樂"),pun:window.punZh("好！走吧，真的？")} }""")
    r.bad_if(out["z"] != ["他說著什麼,喉嚨好痛", "はい、来る", "公里以外,皇后", "什麼時候來"], f"用字修正不對 {out['z']}")
    b = out["b"]
    r.bad_if(out["n"] != 4 or b["sc"] != "他說著" or b["nodes"]["start"]["L"][0][1] != "這個" or b["nodes"]["start"]["C"][0]["t"] != "怎麼了" or b["nodes"]["start"]["L"][1] != ["@", "bg:x"], f"片段用字修正不對 {out['n']} {b}")
    r.bad_if(out["c0"].get("tone") != "溫暖" or out["c0"].get("w") != 2 or "tone" in out["c1"] or out["c1"].get("w") != 3, f"tone/w 轉換不對 {out['c0']} {out['c1']}")
    r.bad_if(not out["craft"] or not out["world"], "Gemini 的守則或世界設定沒有更新")
    r.bad_if(out["pun"] != "好!走吧,真的?", f"標點統一不對 {out['pun']}")
    # 內容庫一次修正:放兩則進去、清掉旗標、重開
    await pg.evaluate("""async()=>{ const o=await IDB.get("scriptsAll")||{};
      o["gm-x-1"]={code:"gm-x-1",type:"chat",member:"hr",stage:"信任",status:"ok",params:{},sc:"深夜",nodes:{start:{L:[["hr","嗓子好痛着","sad"]],C:[]}}};
      o["demo-ys-1"]={code:"demo-ys-1",type:"chat",member:"ys",stage:"信任",status:"ok",sc:"示範",nodes:{start:{L:[["ys","示範","smile"]],C:[]}}};
      await IDB.set("scriptsAll",o); localStorage.removeItem("kpopScripts.textfix") }""")
    await pg.reload(); await pg.wait_for_function(ci.READY, timeout=90000)
    await pg.wait_for_timeout(4000)
    got = await pg.evaluate("""async()=>{ const o=await IDB.get("scriptsAll")||{}; const g=await IDB.get("scripts")||{};
      return {t:o["gm-x-1"]?.nodes?.start?.L?.[0]?.[1],demo:o["demo-ys-1"]?.status,inGame:!!g["demo-ys-1"],flag:localStorage.getItem("kpopScripts.textfix")} }""")
    r.bad_if(got["t"] != "喉嚨好痛著" or got["demo"] != "review" or got["inGame"] or got["flag"] != "textfix-20261125", f"內容庫一次修正不對 {got}")


async def g_wardrobe(r):
    await r.boot(); await r.start()
    pg = r.pg
    out = await pg.evaluate("""async()=>{ const c=document.createElement("canvas"); c.width=c.height=8; const u=c.toDataURL("image/png"); const cap=[];
      const f0=window.fetch; window.fetch=async(url,opt)=>{ if(String(url).includes("openai")){ const o={}; for(const [k,v] of opt.body.entries()) if(typeof v==="string") o[k]=v; cap.push(o); return {ok:false,status:500,json:async()=>({error:{message:"x"}})} } return f0(url,opt) };
      localStorage.setItem("kpopGame.openai",JSON.stringify({key:"sk-test",model:"gpt-image-2.6-sunburst",quality:"xhigh",cx:"low"}));
      const K="kpopGame.openai";
      try{ await window.__oaiEdit("p",u,"gpt-image-2.6-sunburst","xhigh") }catch(e){}
      try{ await window.__oaiEdit("p",u,"gpt-image-2","xhigh") }catch(e){}
      window.fetch=f0; const L=window.__lookList();
      return {cap,key:K,albumField:L.items.length?("album" in L.items[0]):null,pendField:L.items.length?Object.values(L.items[0].members||{}).every(m=>"pending" in m):null,n:L.items.length} }""")
    cap = out["cap"]
    r.bad_if(len(cap) != 2, f"生圖請求沒有送出 {out}")
    if len(cap) == 2:
        r.bad_if(cap[0].get("quality") != "xhigh" or cap[0].get("complexity") != "low", f"2.6 的品質/規劃程度不對 {cap[0]}")
        r.bad_if(cap[1].get("quality") != "high" or "complexity" in cap[1], f"gpt-image-2 不該送 xhigh/complexity {cap[1]}")
    r.bad_if(out["n"] and (not out["albumField"] or not out["pendField"]), f"衣櫃匯出缺 album/pending {out}")
    r.notes.append(f"衣櫃 {out['n']} 套;設定鍵 {out['key']}")
    # 設定選單:規劃程度、特高
    await pg.evaluate("document.querySelector('#menuBtn').click()"); await pg.wait_for_timeout(800)
    vis = await pg.evaluate("({cx:!!document.querySelector('#oaiCxSel'),cxOn:!document.querySelector('#oaiCxSel')?.disabled,xh:!document.querySelector('#oaiQSeg [data-q=\"xhigh\"]')?.hidden})")
    r.bad_if(not vis["cx"] or not vis["cxOn"] or not vis["xh"], f"選 2.6 時規劃程度與特高應該能用 {vis}")
    await r.audit("設定選單", "#setDlg")
    await pg.evaluate("document.querySelector('#setClose')?.click(); const d=document.querySelector('#setDlg'); if(d.open) d.close()")


async def g_promo(r):
    await r.boot(); await r.start()
    pg = r.pg
    out = await pg.evaluate("""()=>{ const res=[]; for(const room of ["photo","tvroom","fansign","practice"]) for(const id of ["ys","hr"]) res.push(window.promoOutfit?.(id,room)===undefined); return res }""")
    r.bad_if(not all(out), f"不在宣傳期時不該換衣服 {out}")


GROUPS = [("歌曲匯入", g_songs), ("編舞匯入", g_choreo), ("內容庫用字", g_text), ("衣櫃", g_wardrobe), ("宣傳期服裝", g_promo)]


async def main():
    os.makedirs(ci.OUT, exist_ok=True)
    srv, base = ci.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        sem = asyncio.Semaphore(3)
        res = []

        async def job(name, fn):
            async with sem:
                probs, notes, sec = await ci.run_one(b, base, 832, 384, name, fn)
                line = ("✅ " if not probs else "❌ ") + f"{name} {sec:.0f} 秒 " + ";".join(notes) + ("" if not probs else " | " + " / ".join(probs)[:1500])
                print(line, flush=True); res.append(line)
        await asyncio.gather(*(job(n, f) for n, f in GROUPS))
        await b.close()


asyncio.run(main())
