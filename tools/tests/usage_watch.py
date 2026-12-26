#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""流暢度與用量的定期檢查(2026-12-26)。只用假資料、不連雲端。

用法:python tools/tests/usage_watch.py [www 資料夾] [項目…]
  size   遊戲素材各佔多少(安裝檔、網頁版)
  boot   開機到標題要幾秒(CPU 降速 4 倍)
  looks  看過很多套衣服後,瀏覽器多佔多少記憶體、立繪留了多少(LOOKS=套數,預設 16,每套五個人)
  years  只讓時間走,存檔會長到多大、換一次時段要多久(DAYS=天數,預設 1100;LIB=內容庫 json,可不給)
沒寫項目就全部跑。最後印一行 RESULT(json),拿來跟上一次比。雲端電腦沒有顯示晶片,秒數只能和同一支程式以前的數字比,不是 A55 的數字。
"""
import asyncio, functools, http.server, json, os, re, sys, threading, time
from playwright.async_api import async_playwright

ARGS = sys.argv[1:]
WWW = os.path.abspath(ARGS[0] if ARGS else "www")
WANT = ARGS[1:] or ["size", "boot", "looks", "years"]
HERE = os.path.dirname(os.path.abspath(__file__))
READY = "document.querySelector('#ttStart')&&!document.querySelector('#ttStart').disabled"
MB = 1048576


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def serve():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=WWW))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_address[1]}"


def size():
    out, total = {}, 0
    for d, _, fs in os.walk(WWW):
        for f in fs:
            if f.endswith(".apk"): continue
            n = os.path.getsize(os.path.join(d, f)); total += n
            p = os.path.relpath(d, WWW).split(os.sep)
            k = p[1] if p[0] == "assets" and len(p) > 1 else "程式"
            out[k] = out.get(k, 0) + n
    return {"total_MB": round(total / MB, 1), **{k: round(v / MB, 1) for k, v in sorted(out.items(), key=lambda x: -x[1])}}


def pss(root):
    """這個瀏覽器和它所有子程序實際佔的記憶體(MB)"""
    kids = {}
    for p in os.listdir("/proc"):
        if p.isdigit():
            try: kids.setdefault(int(open(f"/proc/{p}/stat").read().rsplit(")", 1)[1].split()[1]), []).append(int(p))
            except OSError: pass
    todo, n = [root], 0
    while todo:
        p = todo.pop(); todo += kids.get(p, [])
        try: n += int(re.search(r"^Pss:\s+(\d+)", open(f"/proc/{p}/smaps_rollup").read(), re.M).group(1))
        except (OSError, AttributeError): pass
    return round(n / 1024)


async def page(b, base, dpr=2.8125):
    ctx = await b.new_context(viewport={"width": 832, "height": 384}, device_scale_factor=dpr, is_mobile=True, has_touch=True)
    await ctx.route(lambda u: not u.startswith(base), lambda r: r.abort())
    pg = await ctx.new_page(); pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)[:200])); pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    return ctx, pg


async def start(pg, base):
    await pg.goto(base + "/index.html"); await pg.wait_for_function(READY, timeout=90000)
    await pg.evaluate("window.introSkip?.()"); await pg.wait_for_timeout(600)
    await pg.evaluate("S.flags.day1Card=1; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])); document.querySelector('#ttStart').click()")
    await pg.wait_for_timeout(2500)
    await pg.evaluate("document.querySelector('#welc')?.click(); document.querySelector('#cgView')?.remove(); setPause('cg',false)")


async def boot(b, base):
    L = []
    for _ in range(3):
        ctx, pg = await page(b, base); c = await ctx.new_cdp_session(pg); await c.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        t = time.time(); await pg.goto(base + "/index.html"); await pg.wait_for_function(READY, timeout=90000); L.append(round(time.time() - t, 1)); await ctx.close()
    return {"sec_cpu4x": sorted(L)[1]}


# 假的衣櫃:每套五個人,各 1 張全身+11 張表情,大小和真的差不多(內建立繪加上每套不同的一小段)
FAKE = """async n=>{ const rd=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
  WMEM={m1:'ys',m2:'he',m3:'hy',m4:'tr',m5:'hr'}; const slots=Object.keys(WMEM), base={}, face={};
  for(const s of slots){ const f=byId(WMEM[s]).f; base[s]=new Uint8Array(await (await fetch(`assets/chara/${f}_neutral.webp`)).arrayBuffer());
    const im=await createImageBitmap(new Blob([base[s]])), c=document.createElement('canvas'); c.width=Math.round(im.width*.6); c.height=Math.round(im.height*.2); c.getContext('2d').drawImage(im,-im.width*.2,0);
    face[s]=new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/webp',.86))).arrayBuffer()) }
  const uniq=async(a,t)=>{ const x=new Uint8Array(a.length+16); x.set(a); x.set(new TextEncoder().encode(t.padEnd(16).slice(0,16)),a.length); return await rd(new Blob([x],{type:'image/webp'})) };
  const hx=t=>[...t].map(c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('').padEnd(40,'0');
  for(let i=0;i<n;i++){ const code='FAKE-'+i, members={};
    for(const s of slots){ const faces={}; for(const e of EXPR){ if(e==='neutral') continue; const h=hx(i+s+e); await IDB.set('blob:'+h,await uniq(face[s],i+s+e)); faces[e]='blob:'+h }
      const h=hx(i+s+'n'); await IDB.set('blob:'+h,await uniq(base[s],i+s+'n')); members[s]={sprites:{neutral:'blob:'+h},faces,fat:[Math.round(100),0],spriteV:12} }
    ITEMS[code]={code,kind:'look',name:'測試'+i,type:'group',members,seasons:[]} } }"""


async def looks(b, base, pid):
    n = int(os.environ.get("LOOKS", "16")); ctx, pg = await page(b, base, 1); await start(pg, base)
    await pg.evaluate(FAKE, n); await pg.evaluate("window.gc?.()"); await pg.wait_for_timeout(1500); m0 = pss(pid)
    out = {"looks": n, "start_MB": m0}
    for i in range(n):
        await pg.evaluate("""async i=>{ const ks=M.map(m=>'FAKE-'+i+'@'+m.id); for(const m of M) needDyn('FAKE-'+i,m.id,true);
          for(let t=0;t<600&&ks.some(k=>!DYN[k]||dynBusy(k));t++) await new Promise(r=>setTimeout(r,50)) }""", i)
        await pg.evaluate("window.dynTrim?.({keep:0,wait:0})")   # 當作離上一套已經過了十分鐘
        if i + 1 in (n // 2, n):
            await pg.evaluate("window.gc?.()"); await pg.wait_for_timeout(1200); out[f"after_{i+1}_MB"] = pss(pid)
    out.update(await pg.evaluate("""async()=>{ let b=0,k=0; for(const o of Object.values(DYN)) for(const u of Object.values(o)){ if(!String(u).startsWith('blob:')) continue; k++; b+=(await (await fetch(u)).blob()).size }
      let t=0; for(const s of BLOBMEM.values()) t+=s.length; return {kept_sprites:k,kept_sprites_MB:Math.round(b/1048576),kept_text_MB:Math.round(t/1048576)} }"""))
    out["errors"] = pg.errs[:3]; await ctx.close(); return out


async def years(b, base):
    step = re.search(r'STEP="""(.*?)"""', open(os.path.join(HERE, "sim.py"), encoding="utf-8").read(), re.S).group(1)
    days = int(os.environ.get("DAYS", "1100")); ctx, pg = await page(b, base, 1)
    if os.environ.get("LIB"):
        items = json.load(open(os.environ["LIB"], encoding="utf-8"))["items"]
        await pg.goto(base + "/index.html"); await pg.wait_for_function(READY, timeout=90000)
        await pg.evaluate("async o=>{ await IDB.set('scriptsAll',o); await IDB.set('scripts',o) }", {i["code"]: i for i in items})
    await start(pg, base); await pg.evaluate("window.confirm=()=>true; window.alert=()=>{}"); out, d0 = [], -1
    while True:
        r = await pg.evaluate(step, 100); await pg.wait_for_timeout(200)
        x = {k: r[k] for k in ("date", "day", "slotMs", "saveKB", "lsKB", "dom", "errlog")}
        if x["day"] == d0: x["stuck"] = True
        print(json.dumps(x, ensure_ascii=False), flush=True); out.append(x)
        if x["day"] >= days or x.get("stuck"): break
        d0 = x["day"]
    x["bytes"] = await pg.evaluate("({save:new TextEncoder().encode(JSON.stringify(S)).length,parts:Object.fromEntries(Object.entries(S).map(([k,v])=>[k,new TextEncoder().encode(JSON.stringify(v)||'').length]).sort((a,b)=>b[1]-a[1]).slice(0,12)),store:Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k).length]).sort((a,b)=>b[1]-a[1]).slice(0,8))})")
    x["errors"] = pg.errs[:3]; await ctx.close(); return {"first": out[0], "last": x}


async def main():
    base, R = serve(), {}
    if "size" in WANT: R["size"] = size()
    async with async_playwright() as p:
        for k in ("boot", "looks", "years"):
            if k not in WANT: continue
            tag = f"--uw={k}{os.getpid()}"; b = await p.chromium.launch(args=["--js-flags=--expose-gc", tag])
            pid = min([int(q) for q in os.listdir("/proc") if q.isdigit() and int(q) != os.getpid() and tag in open(f"/proc/{q}/cmdline", errors="ignore").read()] or [0])
            R[k] = await (looks(b, base, pid) if k == "looks" else {"boot": boot, "years": years}[k](b, base)); await b.close()
    print("RESULT", json.dumps(R, ensure_ascii=False))

asyncio.run(main())
