#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""《完美女團》自動檢查(2026-11-15,2.0 第八個大腦,全面審視第 1 包)

GitHub Actions 每次上傳後、打包 APK 之前跑(.github/workflows/build.yml 的「自動檢查」步驟)。
沒過就不出 APK、不更新網頁版;報告在 Actions 那次執行的頁面(Summary 與「自動檢查報告」附件)。

用法:python tests/ci_smoke.py [www 資料夾]          (不寫就是 www)
環境變數:REPORT_DIR(報告資料夾,預設 test-report)、ONLY(只跑名字裡有這幾個字的項目,逗號分開)、SIZES(例如 832x384)、JOBS(同時跑幾個,預設 3)

檢查什麼(Samsung A55 的兩個畫面尺寸 832×384、784×354 各跑一輪):
  開機      標題畫面出現、可以按開始
  啟動順序  故意讓 growth.js 晚一點到,開機也要等所有程式檔都載入完
  新遊戲    按開始 → 上任第一天的過場 → 略過 → 第一段對話出現、可以往下點
  地圖      地圖、公司大樓、宿舍、製作中心的剖面圖
  設施      編舞板、錄音台、衣櫃、設計桌、企劃桌、演唱會企劃板、獎盃牆、MV 試映、待機室、製作者模式(每個分頁)
  拜訪      每一個可以去的地點走進去、對話往下點、離開
  四季背景  每個地點、每個時段、四個季節的背景圖都讀得到;冬天的房間用積雪的那張(2026-12-25)
  手機      8 個 App
  預熱      出道前 13 次公開:出道預告日程(整頁)、換日期與對調、五張正式預告照、公開過的再看一次(2026-12-26)
  回歸預告  定回歸日以後的 11 次公開:換日期、回歸日改了跟著移、試聽和 MV 預告、走到回歸日再看一次、第二次從頭(2026-12-26)
  個人活動  出道後的工作邀約:接、不接、同一天只能選一份、那幾天她外出、跟去、紀念畫面和說說話、每週的演滿 8 集、宣傳期自動停(2026-12-26)
  粉絲文化  粉絲名公布以後:應援色和手燈、應援口號(轉播和演唱會的字)、15 封粉絲信、生日應援(2026-12-26)
  選單      選單、成員抽屜、日記、相簿
  時間      連續過 3 天(每個時段),途中跳出的視窗都關得掉
  宣傳期    試玩存檔跳到「宣傳期第 2 週」→ 待機室打一場歌 → 看結果 → 結束試玩回到正式存檔
  榜單      出道後手機主畫面最下面變成名次 → 榜單三頁(音源、專輯、MV)、新聞與粉絲站的句子、獎盃牆的紀錄、企劃室的同期對手
  好感計算  說重話不加好感、同一天重複同一種互動遞減、短句的好感重開還在、擬真模式不跳數字、演唱會第幾場、〈LETTER〉數拍(2026-12-29)
  一週支線  五個人的一週支線(分兩項):兩條路線各走一次、中途離開、錯過第 7 天、登台後、一次只走一條(2026-12-29)
  平衡      每場打歌漲多少粉絲、年末頒獎的門檻(growth.js 的 BALANCE)
  出道日    試玩存檔跳到出道日:出道、宣傳期開始,地圖與手機,一路過時段到晚上
  年末頒獎  跳到 2017/12/1 再過一天:大賞門檻剛好過時拿 4 個獎、頒獎卡片的版面
  跳年      跳到 2019 年底:地圖、手機榜單,再過一天
  舊存檔    拿掉後來才有的欄位(榜單、記憶、日記…)重新開機,玩半天、開手機
  舊裝置    很久沒開的裝置第一次開新版,不會把雲端的新劇情蓋回舊版(2026-12-23)
  雲端同步  假的雲端:第一次上傳、兩台裝置進度不同時選雲端/選這台、讀雲端前先備份、回到前景接上(2026-11-30)
  企劃備份  歌曲企劃和待機室:舊裝置不能蓋掉新的、兩邊都改過時另一份留備份、頭像不會被清掉、備份連這兩項一起回去(2026-12-26 加)
  雲端用量  用到七成時提醒一次、選單的「!」看過就消失;檢查沒在用的舊圖只數不刪(2026-12-26)
  存檔安全  新裝置先玩再登入、本機存檔壞掉、上傳後沒收到回覆、兩個分頁、重新開始、同一天的備份、小功能出錯、空間滿、台灣時區(2026-12-26 健檢)
  圖庫      這台沒有的衣服圖先讀公開圖庫,內容跟編號對得上才用;圖庫沒有、壞掉、連不上都照舊讀雲端(2026-12-27)
  圖庫分站  圖庫放滿一站開下一站;網頁讀不到改用另一個網址;收好又有備份的圖才從雲端移出,讀不回來就停;用量不算移出的;補圖從圖庫來(2027-01-02)
  免費次數  雲端每天的免費次數用完:說清楚幾點恢復、衣服清單不動、不寫回雲端、不一直重試,恢復後照常;快用完先提醒;換掉的圖直接刪不先讀(2026-12-27)
  下載新版  安裝檔只放 Releases:App 的「下載新版」開 Releases 的網址,舊版 App 開的舊網址會自動轉過去(2026-12-31)
  清舊圖    備份寫進資料夾、讀回來比對才算數;只刪備份過的,刪之前重新看雲端,現在有人用的、三天內的、不完整的都留著(2026-12-26)
  存檔備份  手動備份 → 回到那一份(回去前先另外備份目前的進度)(2026-11-30)
  停頓      對話、演唱會、過場的圖都先備好再出現(A55 自測的停頓,2026-12-25)
  雙人長對話  兩位成員都到片段標示的關係階段才演(2026-12-25)
  演唱會造型  首場和「自動」造型的演唱會,從開場到安可五個人都有衣服;新專輯沒有打歌服時照曲風挑(2026-12-26)
  場合服裝  節日、機場、頒獎典禮的衣服在對應的日子自動換上;頒獎出國、宣傳期後的海外行程、典禮晚上的場景與結果卡片(2026-12-26)
  紀錄與一鍵工具  出道後不辦月評、三冠王/大滿貫/一週全殺、獎盃牆「紀錄」、一鍵效能自測不動存檔、一鍵匯出給大腦的 ZIP(2026-11-30)
  衣服記憶體  看過很多套衣服後,最久沒用的會從記憶體放掉;畫面上的、每日穿搭的、剛用過的不動,之後再穿會重新讀回來(2026-12-26)
  三間製作室  企劃室、錄音室、練習室:歌詞不被按鈕蓋住、分配/歌詞/隊形/動作真的存到、互換和拖曳、鍵盤打開、返回鍵(2026-12-27)
  衣櫃搜尋  名稱、場合、成員、顏色、標籤、沒有空格的寫法;和分類一起用;注音組字、重畫時不斷;不多讀圖;手機鍵盤打開(2026-12-27)
  換衣服    衣櫃直接幫成員換上:現在就穿、隔天還在、挑衣服只蓋一天、換季放掉、節日、刪除改版、改回自動、今天的衣服、成員欄;沒選的看天氣和地方自動換、三天內不重複(2026-12-27)
  過場衣服  第一天的過場:衣服下載慢時夏恩、河嵐出場也穿著自己的衣服,晚到會換上,讀不到不會卡住(2026-12-27)
  戀人短動畫  她說出口、答應之後接著播 30 秒短動畫,播完接戀人的 CG;相簿可以重看(2026-12-29)
  音樂重看  手機的「音樂」:播歌、每個地方的背景音樂自選、收手機就停、MV/舞台/短動畫重看(2026-12-31)
  五人封面  排封面、五種站位、存檔、出道前 10 天自動公開(2026-12-31)
  結尾鏡頭  待機室選最後三秒的表情、轉播真的換表情、粉絲站和 STARLOG 的反應(2026-12-31)
  宿舍痕跡  冰箱便條(貼、回、隔天她接著寫、自己貼、按返回也留著)、展示櫃(舊存檔補齊、放最上面、說話隨時間變)、連著幾晚加班的五種照顧、走一年不出錯(2027-01-02)
  宣傳期新鮮感  默契採訪(沒看過的不考、答錯不扣)、名場面(瘋傳後再被提起、截圖、返回不算)、同業串場、藝瑟重逢四段、簽售會不重複(2027-01-02)
  試聽會    她們的作品和意見:四首歌、五個人的意見和數字對得上、三種決定方式、定案後的企劃室、沒選上的下次改好再來、作品本、選歌週走進錄音室(2027-01-02)
  拍照      選成員、衣服、場景、表情、尺寸,讀不到的衣服退回原本那套,拖她移動,存起來、設桌布、刪掉,不動時間和數值(2027-01-02)
  小卡      每一箱都收得齊、拆到一半下次接著拆、換卡、看背面、設桌布、舊存檔、衣服讀不到、發行那天提醒(2027-01-02)
  生活音效  便條、展示櫃、小卡的聲音檔,動手才響,23:00 以後按鈕和說話的提示音放輕(2027-01-02)
  陪伴      選人、五個人各自的陪法(熱水和打瞌睡、借耳機、一回 25 分鐘、離開再回來、橘子)、久坐省電、調暗、天色跟著真的時間、返回鍵,不動存檔(2027-01-02)
  自製團綜  什麼時候能拍、企劃會、跟拍的兩次選擇、剪掉和留著的差別、沒看初剪、播出的留言、每一集都走得完,節目的片頭、字幕、採訪、(中略),只加不扣(2027-01-02)
  從頭再一次  練習室的固定相機:三次拍攝、寫膠帶、多看一眼、一年後撕起來唸、同一拍切換、只看一個人、沒到場也看得到、別首出道曲用照片(2027-01-02)
  今天的新鮮事  地圖右下角一行、點開三件、點了去那裡、收起來、返回鍵、和「你不在場時」輪流、早上不急的提醒改放這裡、每一句都放得下、不動數值(2027-01-02)
  會動的相簿  清單、影片、CG 圖三邊對得上;戀愛紀念、雙人、回憶打開後影片真的在播,關得掉(2026-12-26)
合格條件:程式錯誤 0、遊戲自己的錯誤紀錄 0、遊戲檔案讀不到 0、文字或按鈕跑出畫面 0、每個畫面都關得掉。

之後每做一包新功能,就在最下面的 GROUPS 加一項。在大腦的工作環境也是跑這一支(不用另外開伺服器)。
"""
import asyncio, functools, http.server, json, os, sys, threading, time, traceback
from playwright.async_api import async_playwright

WWW = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "www")
OUT = os.environ.get("REPORT_DIR", "test-report")
ONLY = [x for x in os.environ.get("ONLY", "").split(",") if x]
SIZES = [tuple(int(n) for n in s.split("x")) for s in os.environ.get("SIZES", "832x384,784x354").split(",")]
DPR = 2.8125
ZOOM = int(os.environ.get("ZOOM", "100"))   # 手機「字體大小」把字放大幾 %(使用者的 A55 大約 115)
ZOOM_JS = "addEventListener('DOMContentLoaded',()=>{ const s=document.createElement('style'); s.textContent='html{-webkit-text-size-adjust:%d%%;text-size-adjust:%d%%}'; document.head.append(s) })" % (ZOOM, ZOOM)
JOBS = int(os.environ.get("JOBS", "3"))   # 同時跑幾個項目

# 文字與按鈕有沒有跑出畫面(從大腦平常用的 測試腳本/audit.js 改的:改成量文字本身的位置,
# 按鈕上的光澤等裝飾不會誤判;可以捲動的區域裡不算超出畫面)
AUDIT_JS = r"""
window.__audit=function(scopeSel){
  const root=scopeSel?document.querySelector(scopeSel):document.body; if(!root) return [];
  const stage=document.querySelector('#stage').getBoundingClientRect();
  const out=[]; const seen=new Set();
  const visible=el=>{ if(el.closest('.drawer:not(.on)')) return false; for(let e=el;e&&e!==document.body;e=e.parentElement){const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0) return false} const r=el.getBoundingClientRect(); return r.width>1&&r.height>1 };
  const path=el=>{const p=[];for(let e=el;e&&e.id!=='stage'&&p.length<4;e=e.parentElement){p.unshift(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):''))} return p.join('>')};
  // 這個元素自己的文字實際畫在哪裡(用文字的位置量,按鈕上的光澤、裝飾不會被算進去)
  const textRect=el=>{ const rg=document.createRange(); let R=null;
    for(const n of el.childNodes){ if(n.nodeType!==3||!n.textContent.trim()) continue; rg.selectNodeContents(n);
      for(const q of rg.getClientRects()){ if(q.width<1||q.height<1) continue; R=R?{left:Math.min(R.left,q.left),right:Math.max(R.right,q.right),top:Math.min(R.top,q.top),bottom:Math.max(R.bottom,q.bottom)}:{left:q.left,right:q.right,top:q.top,bottom:q.bottom} } }
    return R };
  const scrolls=c=>/(auto|scroll)/.test(c.overflowX+c.overflowY);
  for(const el of root.querySelectorAll('*')){
    const own=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');
    if(!own) continue; if(!visible(el)) continue;
    const r=el.getBoundingClientRect(), cs=getComputedStyle(el), t=textRect(el); if(!t) continue; const txt=own.slice(0,30);
    // 直的方向留一點餘裕:行高很緊的時候,字的外框本來就會比格子高一點點(字沒有被切到);真的被切是整行不見
    const slack=Math.max(3,(parseFloat(cs.fontSize)||12)*.4);
    const dx=Math.round(Math.max(t.right-r.right,r.left-t.left)), dy=Math.round(Math.max(t.bottom-r.bottom,r.top-t.top));
    if((cs.overflowX==='hidden'||cs.overflowX==='clip')&&dx>2) out.push(['字被切掉(橫)',path(el),txt,dx]);
    if((cs.overflowY==='hidden'||cs.overflowY==='clip')&&dy>slack) out.push(['字被切掉(直)',path(el),txt,dy]);
    if(cs.whiteSpace.includes('nowrap')&&cs.overflowX==='visible'&&dx>2) out.push(['不換行的字太長',path(el),txt,dx]);
    let inScroll=false;
    for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){ if(scrolls(getComputedStyle(a))){ inScroll=true; break } }
    for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){const acs=getComputedStyle(a);
      if(scrolls(acs)) break;
      if(acs.overflow!=='visible'){ const ar=a.getBoundingClientRect(); const d=Math.max(ar.left-t.left,t.right-ar.right), e=Math.max(ar.top-t.top,t.bottom-ar.bottom);
        if(d>3||e>slack) out.push(['超出外框',path(el),txt,Math.round(Math.max(d,e))]); break } }
    if(!inScroll&&(t.right>stage.right+2||t.left<stage.left-2||t.bottom>stage.bottom+slack||t.top<stage.top-slack)) out.push(['超出畫面',path(el),txt,Math.round(Math.max(t.right-stage.right,stage.left-t.left,t.bottom-stage.bottom,stage.top-t.top))]);
  }
  // 會捲的框本身要在畫面內:框比畫面高的話,最上面那一截永遠捲不到(2026-12-31,打歌結果卡)
  for(const el of root.querySelectorAll('*')){ const cs=getComputedStyle(el); if(!/(auto|scroll)/.test(cs.overflowY)||!visible(el)) continue; let sc=false;
    for(let a=el.parentElement;a&&a.id!=='stage';a=a.parentElement){ if(scrolls(getComputedStyle(a))){sc=true;break} }
    if(sc) continue; const r=el.getBoundingClientRect(), d=Math.max(stage.top-r.top,r.bottom-stage.bottom);
    if(d>3) out.push(['捲動框超出畫面',path(el),(el.textContent||'').trim().slice(0,12),Math.round(d)]) }
  // 按鈕整顆要在畫面內(捲動區裡的不算),不然手機上會按不到、卡住
  for(const el of root.querySelectorAll('button,select,input,textarea,[role=button]')){
    if(!visible(el)) continue; let sc=false;
    for(let a=el.parentElement;a&&a.id!=='stage';a=a.parentElement){ if(scrolls(getComputedStyle(a))){sc=true;break} }
    if(sc) continue; const r=el.getBoundingClientRect();
    const d=Math.max(stage.left-r.left,r.right-stage.right,stage.top-r.top,r.bottom-stage.bottom);
    if(d>2) out.push(['按鈕超出畫面',path(el),(el.textContent||el.getAttribute('aria-label')||'').trim().slice(0,20),Math.round(d)]);
  }
  return out.filter(x=>{const k=x.join('|');if(seen.has(k))return false;seen.add(k);return true});
};
"""

# 已經看過、確認沒有問題的版面提醒(種類|路徑的一部分)。要加之前先看截圖確認真的沒問題。
AUDIT_ALLOW = ["button.dm-note"]   # 冰箱門上的便條是縮小的預覽,長的本來就只露出上半張(點開才是完整的)
# 讀不到也正常的檔案:MV 試映會先問有沒有這首歌的 AI MV(assets/mv/<代號>.mp4),沒有就播動態 MV
MISSING_OK = ["/assets/mv/"]

READY = "document.querySelector('#ttStart')&&!document.querySelector('#ttStart').disabled"
NO_DAY1 = "S.flags.day1Card=1; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0]))"
ERRLOG = "JSON.parse(localStorage.getItem('kpopGame.errlog')||'[]').map(x=>(x.w||'')+'|'+(x.m||'')).slice(-5)"


class Fail(Exception):
    pass


class Run:
    """一個項目在一個尺寸的一次執行:開自己的分頁,記錄所有錯誤。"""

    def __init__(self, browser, base, vw, vh, name):
        self.b, self.base, self.vw, self.vh, self.name = browser, base, vw, vh, name
        self.problems, self.notes, self.pg, self.ctx = [], [], None, None
        self.jserr, self.bad = [], []

    async def open(self):
        self.ctx = await self.b.new_context(viewport={"width": self.vw, "height": self.vh}, device_scale_factor=DPR, is_mobile=True, has_touch=True)
        base = self.base
        await self.ctx.route(lambda u: not u.startswith(base), lambda r: r.abort())   # 不連外面(字型、雲端),和手機沒網路時一樣
        await self.ctx.add_init_script(AUDIT_JS)
        if ZOOM != 100:
            await self.ctx.add_init_script(ZOOM_JS)
        pg = self.pg = await self.ctx.new_page()
        pg.on("pageerror", lambda e: self.jserr.append(((getattr(e, "stack", None) or str(e)) or "")[:400]))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))

        def on_resp(r):
            if r.url.startswith(base) and r.status >= 400 and not any(k in r.url for k in MISSING_OK):
                self.bad.append(f"{r.status} {r.url[len(base):]}")

        def on_fail(r):
            f = r.failure or ""
            if r.url.startswith(base) and "ERR_ABORTED" not in f:
                self.bad.append(f"{f} {r.url[len(base):]}")

        pg.on("response", on_resp)
        pg.on("requestfailed", on_fail)
        return pg

    async def boot(self):
        await self.pg.goto(self.base + "/index.html")
        await self.pg.wait_for_function(READY, timeout=90000)

    async def start(self, day1=False):
        """按開始。day1=False:跳過上任第一天的過場,直接到地圖。"""
        pg = self.pg
        await pg.evaluate("window.introSkip?.()")
        await pg.wait_for_timeout(600)
        if not day1:
            await pg.evaluate(NO_DAY1)
        await pg.evaluate("document.querySelector('#ttStart').click()")
        if not day1:
            await pg.wait_for_timeout(2500)
            await pg.evaluate("document.querySelector('#welc')?.click(); document.querySelector('#cgView')?.remove(); setPause('cg',false)")
            await pg.wait_for_timeout(500)

    def bad_if(self, cond, msg):
        if cond:
            self.problems.append(msg)

    async def audit(self, where, scope="#stage"):
        try:
            a = await self.pg.evaluate("s=>__audit(s)", scope)
            if a:   # 畫面剛好在轉場(地圖放大縮小、面板滑進來)時會量到半路上的位置:等一下再量一次,還在才算
                await self.pg.wait_for_timeout(800)
                a = await self.pg.evaluate("s=>__audit(s)", scope)
        except Exception as e:
            self.problems.append(f"{where}:版面檢查跑不起來({str(e)[:120]})")
            return
        a = [x for x in a if not any(k in (x[0] + "|" + x[1]) for k in AUDIT_ALLOW)]
        if a:
            self.problems.append(f"{where}:文字或按鈕跑出畫面 {len(a)} 處,例如 " + ";".join(f"{x[0]}「{x[2]}」({x[1]},多 {x[3]}px)" for x in a[:3]))
            await self.shot(where)

    async def shot(self, where):
        try:
            os.makedirs(OUT, exist_ok=True)
            safe = "".join(c if c.isalnum() else "_" for c in f"{self.name}_{where}")[:60]
            await self.pg.screenshot(path=os.path.join(OUT, f"{self.vw}_{safe}.jpg"), type="jpeg", quality=70)
        except Exception:
            pass

    async def pausers(self):
        return await self.pg.evaluate("[...pausers]")

    async def finish(self):
        """收尾:程式錯誤、遊戲自己的錯誤紀錄、讀不到的檔案。"""
        try:
            el = await self.pg.evaluate(ERRLOG)
        except Exception:
            el = []
        for e in dict.fromkeys(self.jserr):
            self.problems.append("程式錯誤:" + e.replace("\n", " ")[:300])
        for e in el:
            self.problems.append("遊戲的錯誤紀錄:" + e[:300])
        for e in dict.fromkeys(self.bad):
            self.problems.append("檔案讀不到:" + e[:200])
        if self.problems:
            await self.shot("最後的畫面")
        await self.ctx.close()


# ───────────────────────── 各個項目 ─────────────────────────

async def g_boot(r):
    await r.boot()
    pg = r.pg
    await pg.evaluate("window.introSkip?.()")
    await pg.wait_for_timeout(1200)
    r.bad_if(not await pg.evaluate("!!document.querySelector('#ttStart')?.offsetParent"), "標題畫面的開始按鈕沒有出現")
    await r.audit("標題畫面")
    r.bad_if(not await pg.evaluate("typeof S==='object'&&!!S.m&&Object.keys(S.m).length===5"), "存檔資料沒有準備好(五位成員)")
    n = await pg.evaluate("document.querySelectorAll('script[src]').length")
    r.notes.append(f"程式檔 {n} 個")


async def g_newgame(r):
    await r.boot()
    pg = r.pg
    await r.start(day1=True)
    try:
        await pg.wait_for_selector(".cine", timeout=20000, state="attached")
    except Exception:
        raise Fail("按開始以後,上任第一天的過場沒有出現")
    await pg.wait_for_timeout(4000)
    await pg.evaluate("document.querySelector('.cine')?.click()")
    await pg.wait_for_timeout(400)
    await pg.evaluate("document.querySelector('.cine .cn-skip')?.click()")
    ok = False
    for _ in range(200):
        await pg.wait_for_timeout(500)
        st = await pg.evaluate("({cine:!!document.querySelector('.cine'),visit:!!document.querySelector('#visit.on'),text:document.querySelector('#vtext')?.textContent||''})")
        if not st["cine"] and st["visit"] and st["text"]:
            ok = True
            break
    if not ok:
        raise Fail("略過過場以後,第一段對話沒有出現")
    first = await pg.evaluate("document.querySelector('#vtext').textContent")
    await r.audit("第一段對話", "#visit")
    for _ in range(6):
        await pg.evaluate("document.querySelector('#vopts .vopt')?document.querySelector('#vopts .vopt').click():document.querySelector('#vbox').click()")
        await pg.wait_for_timeout(700)
    later = await pg.evaluate("document.querySelector('#vtext')?.textContent||''")
    r.bad_if(later == first and await pg.evaluate("!!document.querySelector('#visit.on')"), "第一段對話點了沒有往下走")
    r.notes.append("第一句:" + first[:24])


async def g_map(r):
    await r.boot()
    await r.start()
    pg = r.pg
    r.bad_if(await r.pausers(), f"進到地圖時時間是暫停的({await r.pausers()})")
    await r.audit("地圖")
    for b, n in [("company", "公司大樓"), ("dorm", "宿舍"), ("center", "製作中心")]:
        await pg.evaluate("b=>openSpot(b)", b)
        await pg.wait_for_timeout(900)
        r.bad_if(not await pg.evaluate("!document.querySelector('#inside').classList.contains('hide')&&document.querySelectorAll('#rooms .room').length>0"), f"{n}的剖面圖沒有出現")
        await r.audit(n + "剖面圖")
        await pg.evaluate("document.querySelector('#backBtn')?.click()")
        await pg.wait_for_timeout(700)
        r.bad_if(not await pg.evaluate("document.querySelector('#inside').classList.contains('hide')"), f"{n}按「地圖」回不去")
    for w in ["rain", "snow", "clear"]:   # 天氣(雨、雪的畫布與環境音)
        await pg.evaluate("w=>{ window.WX_FORCE=w; wxUpdate() }", w)
        await pg.wait_for_timeout(700)
    await pg.evaluate("window.WX_FORCE=null")


SCREENS = [
    # 名字, 怎麼打開, 畫面的外框, 關閉鈕, 裡面的分頁
    ("4F 練習室・編舞板", "openFac('choreo')", "#songFac", "#sfClose", None),
    ("3F 錄音室・錄音台", "openFac('recording')", "#songFac", "#sfClose", None),
    ("企劃室・企劃桌", "openFac('planning')", "#songFac", "#sfClose", None),
    ("會議室・演唱會企劃板", "openFac('concert')", "#songFac", "#sfClose", None),
    ("1F 造型室・衣櫃", "openFac('wardrobe')", "#facility", "#facClose", "[data-ft]"),
    ("設計工作室・設計桌", "openFac('design')", "#facility", "#facClose", "[data-ft]"),
    ("大廳・獎盃牆", "openFac('records')", "#recRoom", "#recRoom .fac-close", None),
    ("攝影棚・MV 試映", "openFac('mv')", "#mvRoom", "#mvRoom .fac-close", None),
    ("電視台・待機室(練習模式)", "openStageRoom()", "#stageFac", "#tvClose", None),
    # 下面是製作工具打開時(選單的版本號連點 7 下;setTools)才看得到的
    ("設計工作室・製作工具", "setTools(true); openFac('design')", "#facility", "#facClose", "[data-ft]"),
    ("攝影棚・製作工具", "openFac('mv')", "#mvRoom", "#mvRoom .fac-close", None),
    ("製作者模式", "openMaker()", "#makerFac", "#mkClose", "[data-mt]"),
]
SHOWN = "s=>{ const e=document.querySelector(s); if(!e||e.classList.contains('hide')) return false; const c=getComputedStyle(e), q=e.getBoundingClientRect(); return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.9&&q.width>100 }"


async def g_fac(r):
    await r.boot()
    await r.start()
    pg = r.pg
    for name, opener, root, closer, tabs in SCREENS:
        await pg.evaluate(opener)
        try:
            await pg.wait_for_function(SHOWN, arg=root, timeout=8000)
        except Exception:
            r.problems.append(f"{name}:打不開")
            await r.shot(name)
            await pg.evaluate("for(const k of [...pausers]) setPause(k,false)")
            continue
        await pg.wait_for_timeout(700)
        r.bad_if(not await r.pausers(), f"{name}:打開時時間沒有暫停")
        await r.audit(name, root)
        if tabs:
            n = await pg.evaluate("([s,t])=>[...document.querySelectorAll(s+' '+t)].filter(b=>b.offsetParent).length", [root, tabs])
            for i in range(n):
                lab = await pg.evaluate("([s,t,i])=>{ const b=[...document.querySelectorAll(s+' '+t)].filter(b=>b.offsetParent)[i]; if(!b) return null; b.click(); return (b.textContent||'').trim().slice(0,10) }", [root, tabs, i])
                if lab is None:
                    break
                await pg.wait_for_timeout(600)
                await r.audit(f"{name}的分頁「{lab}」", root)
        await pg.evaluate("s=>document.querySelector(s)?.click()", closer)
        await pg.wait_for_timeout(800)
        left = await r.pausers()
        if left:
            r.problems.append(f"{name}:按關閉以後時間還是暫停的({left})")
            await r.shot(name + "關不掉")
            await pg.evaluate("for(const k of [...pausers]) setPause(k,false)")


async def g_visit(r):
    await r.boot()
    await r.start()
    pg = r.pg
    places = await pg.evaluate("PLACES.filter(p=>!p.facOnly).map(p=>({id:p.id,n:p.n,open:p.open,owner:p.owner||null}))")
    r.bad_if(len(places) < 10, f"可以拜訪的地點只找到 {len(places)} 個")
    done = 0
    for p in places:
        # 讓那個地點現在是開的、而且有人在(房間就放房間的主人,其他地方放兩個人)
        await pg.evaluate("""p=>{ S.slot=p.open.includes(2)?2:p.open[0]; S.min=SLOTS[S.slot].from+20;
            const who=p.owner?[p.owner]:['ys','he']; M.forEach(m=>{ if(who.includes(m.id)){ S.where[m.id]=p.id; S.doing[m.id]='在這裡' } else if(S.where[m.id]===p.id) S.where[m.id]='practice' });
            window.renderAll?.() }""", p)
        await pg.evaluate("id=>visit(id)", p["id"])
        try:
            await pg.wait_for_selector("#visit.on", timeout=8000)
        except Exception:
            r.problems.append(f"拜訪「{p['n']}」:走不進去")
            await r.shot("拜訪_" + p["id"])
            await pg.evaluate("for(const k of [...pausers]) setPause(k,false)")
            continue
        await pg.wait_for_timeout(900)
        await r.audit(f"拜訪「{p['n']}」", "#visit")
        for _ in range(7):   # 對話往下點;有選項就選第一個
            st = await pg.evaluate("""()=>{ if(!document.querySelector('#visit.on')) return 'out';
                const o=[...document.querySelectorAll('#vopts .vopt, #vopts button')].find(b=>b.offsetParent&&!b.disabled); if(o){ o.click(); return 'opt' }
                document.querySelector('#vbox')?.click(); return 'next' }""")
            if st == "out":
                break
            await pg.wait_for_timeout(320)
        await r.audit(f"拜訪「{p['n']}」對話中", "#visit")
        # 離開:先按畫面上的返回,不行再用遊戲的 leave()
        for _ in range(4):
            if not await pg.evaluate("!!document.querySelector('#visit.on')"):
                break
            await pg.evaluate("document.querySelector('#vback')?.click()")
            await pg.wait_for_timeout(500)
        if await pg.evaluate("!!document.querySelector('#visit.on')"):
            await pg.evaluate("try{ D=null }catch(e){}; try{ leave() }catch(e){}")
            await pg.wait_for_timeout(500)
        await pg.evaluate("document.querySelectorAll('#evOk').forEach(b=>b.click()); document.querySelectorAll('#fcOk').forEach(b=>b.click()); document.querySelector('#cgView')?.remove(); document.querySelector('#chooser')?.classList.remove('on'); for(const k of [...pausers]) setPause(k,false)")
        await pg.wait_for_timeout(300)
        done += 1
    r.notes.append(f"走了 {done} 個地點")


async def g_season(r):
    await r.boot()
    await r.start()
    x = await r.pg.evaluate("""async()=>{ const day0=S.day, urls=new Set(), odd=[], names=[...new Set([...PLACES.map(p=>p.id),...WINTER_BG,...DIR_BG,'van','tvroom'])];
        const at=m=>{ for(let d=0;d<366;d++) if(dateOf(d).getMonth()===m) return d };
        for(const m of [0,3,6,9]){ S.day=at(m); for(const n of names) for(const l of ['dawn','day','evening','night']){ const u=seasonArt('bg',n,l); urls.add(u); if((m===0&&WINTER_BG.includes(n))!==/_winter/.test(u)&&!SEASON_ART[n]) odd.push(u) } }
        S.day=at(0); if(!/_winter/.test(seasonUrl('assets/bg/practice_night.webp'))) odd.push('seasonUrl');
        S.day=day0; const bad=[]; await Promise.all([...urls].map(async u=>{ try{ const q=await fetch(u,{method:'HEAD'}); if(!q.ok) bad.push(u) }catch(e){ bad.push(u) } })); return {n:urls.size,bad,odd} }""")
    r.bad_if(x["bad"], "讀不到的背景:" + "、".join(x["bad"][:6]))
    r.bad_if(x["odd"], "季節不對的背景:" + "、".join(x["odd"][:6]))
    r.notes.append(f"{x['n']} 張背景都在")


async def g_phone(r):
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("openPhone()")
    try:
        await pg.wait_for_selector("#phone.on", timeout=6000)
    except Exception:
        raise Fail("手機打不開")
    await pg.wait_for_timeout(700)
    apps = await pg.evaluate("[...document.querySelectorAll('#phone .papp')].map(b=>[b.dataset.app,b.querySelector('small')?.textContent||b.dataset.app])")
    r.bad_if(len(apps) < 8, f"手機主畫面只有 {len(apps)} 個 App")
    await r.audit("手機主畫面", "#phone")
    for k, n in apps:
        await pg.evaluate("openPhone()")
        await pg.wait_for_timeout(250)
        hit = await pg.evaluate("k=>{ const b=document.querySelector(`#phone .papp[data-app=\"${k}\"]`); if(!b) return false; b.click(); return true }", k)
        if not hit:
            r.problems.append(f"手機「{n}」:主畫面上找不到")
            continue
        await pg.wait_for_timeout(700)
        r.bad_if(await pg.evaluate("!document.querySelector('#pBody')||!document.querySelector('#pBody').children.length"), f"手機「{n}」:打開是空的")
        await r.audit(f"手機「{n}」", "#phone")
        await pg.evaluate("closePhone()")
        await pg.wait_for_timeout(400)
        r.bad_if("phone" in await r.pausers(), f"手機「{n}」:關不掉")
        await pg.evaluate("document.querySelector('#cgView')?.remove(); for(const k of [...pausers]) setPause(k,false)")

    # 2026-12-26 在貼文留言:顯示這個選項的回覆以後,接下一段的句子和下一輪選項;關掉再開、重開遊戲以後留言串一樣
    MK = """(()=>{ const ys=(t,e)=>['ys',t,e||'smile'];
      SCRIPTS['ci-s1']=slimSnip({code:'ci-s1',type:'social',k:'貼文',member:'ys',who:['ys'],at:'phone',status:'ok',sc:'',nodes:{
        start:{L:[ys('今天的練習結束!')],C:[{t:'「辛苦了。」',s:'鼓勵',to:'ys',g:1,next:'b'},{t:'「早點睡。」',s:'安慰',to:'ys',g:1,r:[ys('好~')]},{t:'「吃了嗎?」',s:'陪著',to:'ys',g:1,r:[ys('還沒!')],next:'b'}]},
        b:{L:[ys('還沒!'),['','(她補了一張便當的照片。)'],ys('代表也辛苦了。')],C:[{t:'「明天見。」',s:'陪著',to:'ys',g:1,set:'ysCiCmt',r:[ys('明天見!','laugh')]}]}}}); window.scriptsRev=(window.scriptsRev||0)+1 })()"""
    await pg.evaluate(MK)
    o = await pg.evaluate("""(()=>{ const F=S.phone.feed, mk=x=>({code:'ci-s1',id:'ys',sc:'',lines:[['ys','今天的練習結束!']],likes:10,cm:2,day:S.day,slot:S.slot,hm:'21:00',seen:true,photo:null,choice:'start',...x}), tx=f=>(f.cmts||[]).map(l=>l[0]+':'+l[1]).join('|');
      F.length=0; F.push(mk(),mk(),mk(),mk({choice:null,reply:'舊留言',r:[['ys','舊回覆','smile']]})); delete S.flags.ysCiCmt; const out={};
      phoneComment(0,0); out.a1=[tx(F[0]),F[0].choice]; phoneComment(1,1); out.b=[tx(F[1]),F[1].choice]; phoneComment(2,2); out.c=[tx(F[2]),F[2].choice]; out.none=phoneComment(1,0); save(true); return out })()""")
    r.bad_if(o["a1"] != ["me:辛苦了。|ys:還沒!|:(她補了一張便當的照片。)|ys:代表也辛苦了。", "b"], f"只寫了下一段的留言選項,按了沒有接著演({o['a1']})")
    r.bad_if(o["b"] != ["me:早點睡。|ys:好~", None], f"只有回覆的留言選項不對({o['b']})")
    r.bad_if(o["c"] != ["me:吃了嗎?|ys:還沒!|:(她補了一張便當的照片。)|ys:代表也辛苦了。", "b"], f"回覆和下一段都有的留言選項不對,或同一句顯示兩次({o['c']})")
    r.bad_if(o["none"], "已經留言完的貼文還能再留言")
    await r.boot()
    await r.start()
    await pg.evaluate(MK)
    await pg.evaluate("openPhone()")
    await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('#phone .papp[data-app=star]').click()")
    await pg.wait_for_timeout(600)
    POSTS = "[...document.querySelectorAll('#phone .ppost')].map(a=>({t:a.innerText.replace(/\\s+/g,' '),b:[...a.querySelectorAll('[data-cmt]')].map(x=>x.textContent)}))"
    st = await pg.evaluate(POSTS)
    r.bad_if(len(st) < 4 or "你:辛苦了。" not in st[0]["t"] or "代表也辛苦了。" not in st[0]["t"] or st[0]["b"] != ["明天見。"] or st[1]["b"] or "好~" not in st[1]["t"], f"重開遊戲以後,貼文的留言串或下一輪選項不見了({st[:2]})")
    r.bad_if(len(st) >= 4 and ("你:舊留言" not in st[3]["t"] or "舊回覆" not in st[3]["t"]), f"舊存檔的留言沒有顯示({st[3:4]})")
    await r.audit("貼文留言(第二輪選項)", "#phone")
    await pg.evaluate("document.querySelector('#phone .ppost [data-cmt]').click()")
    await pg.wait_for_timeout(400)
    await pg.evaluate("closePhone()")
    await pg.wait_for_timeout(300)
    await pg.evaluate("openPhone()")
    await pg.wait_for_timeout(400)
    await pg.evaluate("document.querySelector('#phone .papp[data-app=star]').click()")
    await pg.wait_for_timeout(500)
    st = await pg.evaluate(POSTS)
    fl = await pg.evaluate("S.flags.ysCiCmt||0")
    r.bad_if(not st or st[0]["b"] or not st[0]["t"].rstrip().endswith("明天見!") or st[0]["t"].count("明天見。") != 1, f"第二輪留言以後,關掉再打開不一樣({st[:1]})")
    r.bad_if(fl != 1, f"第二輪裡會記住的選項沒有記到({fl})")
    await r.audit("貼文留言(留完)", "#phone")
    await pg.evaluate("closePhone(); delete SCRIPTS['ci-s1']; S.phone.feed.length=0; delete S.flags.ysCiCmt; save(true)")


async def g_menu(r):
    await r.boot()
    await r.start()
    pg = r.pg
    # 選單
    await pg.evaluate("document.querySelector('#menuBtn').click()")
    await pg.wait_for_timeout(800)
    r.bad_if(not await pg.evaluate("document.querySelector('#setDlg').open"), "選單打不開")
    n = await pg.evaluate("document.querySelectorAll('#setDlg select, #setDlg button, #setDlg input').length")
    r.bad_if(n < 10, f"選單裡的項目只有 {n} 個")
    # 2026-12-29:製作工具平常不顯示,連點版本號 7 下才打開,關掉再開遊戲還記得;玩家的項目都還在
    SEEN = "[...document.querySelectorAll('#setDlg button,#setDlg select,#setDlg input')].filter(e=>e.offsetParent).map(e=>e.id)"
    see = await pg.evaluate(SEEN)
    miss = {"signIn", "useBtn", "volMaster", "blipOn", "ambOn", "rdSpeed", "realOn", "hapOn", "bakNow", "mkImport", "errCopy", "resetBtn", "updCheck"} - set(see)
    r.bad_if(miss, f"選單少了玩家用得到的項目:{miss}")
    r.bad_if({"makerBtn", "oaiKey", "benchBtn", "hqcutSel", "errClear"} & set(see), "製作工具沒有收起來")
    await r.audit("選單", "#setDlg")
    await pg.evaluate("for(let i=0;i<6;i++) $('#verNote').click()")
    r.bad_if(await pg.evaluate("toolsOn()"), "版本號點 6 下就打開製作工具了")
    await pg.evaluate("$('#verNote').click()")
    see = await pg.evaluate(SEEN)
    r.bad_if({"makerBtn", "oaiKey", "benchBtn", "hqcutSel", "errClear", "brainExpBtn"} - set(see), "連點版本號 7 下,製作工具沒有出現")
    await pg.evaluate("$('#mkTools').scrollIntoView()")
    await r.audit("選單的製作工具", "#setDlg")
    r.bad_if(await pg.evaluate("localStorage.getItem('kpopGame.tools')") != "1", "製作工具沒有記住")
    await pg.evaluate("$('#toolsOff').click()")
    r.bad_if(await pg.evaluate("toolsOn()||!!localStorage.getItem('kpopGame.tools')||!!$('#makerBtn').offsetParent"), "製作工具收不起來")
    for i, k in (("ambOn", "amb"), ("realOn", "real")):
        v = await pg.evaluate("([i,k])=>{ const e=$('#'+i), a=e.checked; e.click(); const b=localStorage.getItem('kpopGame.'+k); e.click(); return [a,b,localStorage.getItem('kpopGame.'+k)] }", [i, k])
        r.bad_if(v != [True, "off", "on"], f"{k} 的開關沒有作用({v})")
    await pg.evaluate("document.querySelector('#setClose')?.click(); const d=document.querySelector('#setDlg'); if(d.open) d.close()")
    await pg.wait_for_timeout(400)
    r.bad_if("menu" in await r.pausers(), "選單關不掉")
    # 成員抽屜、日記、相簿
    await pg.evaluate("document.querySelector('#memBtn').click()")
    await pg.wait_for_timeout(900)
    r.bad_if(not await pg.evaluate("document.querySelector('#drawer').classList.contains('on')"), "成員抽屜打不開")
    await r.audit("成員抽屜", "#drawer")
    links = await pg.evaluate("[...document.querySelectorAll('#drawer .mlink')].map(b=>(b.textContent||'').trim().slice(0,12))")
    r.bad_if(len(links) < 6, f"成員抽屜裡的日記與相簿按鈕只有 {len(links)} 個(應該是 5 本日記+相簿)")
    for i in [0, len(links) - 1]:
        if i < 0:
            continue
        await pg.evaluate("i=>[...document.querySelectorAll('#drawer .mlink')][i]?.click()", i)
        await pg.wait_for_timeout(900)
        await r.audit(f"「{links[i]}」")
        closed = await pg.evaluate("""()=>{ const c=[...document.querySelectorAll('#stage button, dialog[open] button')].filter(b=>b.offsetParent&&/^(關閉|離開|返回|闔上)/.test((b.textContent||'').trim())&&b.id!=='drawerX'); if(c.length){ c[c.length-1].click(); return true } return false }""")
        await pg.wait_for_timeout(600)
        r.bad_if(not closed, f"「{links[i]}」:找不到關閉的按鈕")
        if not await pg.evaluate("document.querySelector('#drawer').classList.contains('on')"):
            await pg.evaluate("document.querySelector('#memBtn').click()")
            await pg.wait_for_timeout(700)
    await pg.evaluate("document.querySelector('#drawerX').click()")
    await pg.wait_for_timeout(600)
    r.bad_if("drawer" in await r.pausers(), "成員抽屜關不掉")


PASS_SLOTS = """async(n)=>{ const seen={}; const close=()=>{ document.querySelector('#cgView')?.remove(); document.querySelectorAll('#evOk').forEach(b=>b.click()); document.querySelectorAll('#fcOk').forEach(b=>b.click());
    for(let q=0;q<4;q++){ const bs=[...document.querySelectorAll('#stage button, dialog[open] button')].filter(b=>b.offsetParent&&/^(繼續|關閉|知道了|好|確定|收下|離開|略過|下一步|返回|稍後|之後再說|看完了|OK|開始|進入)/.test((b.textContent||'').trim()));
      const ov=bs.filter(b=>b.closest('.evbox,.bigcard,.news,.chbox,.cgb,.tv-res,.card,.bigev,.eventcard,.ovl,.modal,.sheet,.debut,.notice,dialog')); if(!ov.length) break; ov[0].click() }
    document.querySelectorAll('dialog[open]').forEach(d=>d.close()); document.querySelectorAll('.cine').forEach(e=>e.remove()); for(const k of [...pausers]) seen[k]=(seen[k]||0)+1; pausers.clear() };
  for(let i=0;i<n;i++){ try{ S.min=SLOTS[S.slot].to; passSlots() }catch(e){ seen['出錯:'+e.message]=(seen['出錯:'+e.message]||0)+1 } await new Promise(q=>setTimeout(q,30)); close() }
  const d=dateOf(S.day); return {date:`${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}`,seen,dom:document.getElementsByTagName('*').length,saveKB:Math.round(JSON.stringify(S).length/1024)} }"""


async def g_time(r):
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("window.confirm=()=>true; window.alert=()=>{}")
    d0 = await pg.evaluate("S.day")
    res = await pg.evaluate(PASS_SLOTS, 16)
    await pg.wait_for_timeout(800)
    d1 = await pg.evaluate("S.day")
    r.bad_if(d1 - d0 < 3, f"過了 16 個時段,日期只前進 {d1 - d0} 天")
    for k, v in res["seen"].items():
        r.bad_if(k.startswith("出錯:"), f"換時段時{k}({v} 次)")
    await pg.evaluate("save(true)")
    r.bad_if(not await pg.evaluate("!!localStorage.getItem('kpopGame.save')"), "存檔沒有寫進去")
    r.notes.append(f"到 {res['date']},存檔 {res['saveKB']} KB")


async def g_promo(r):
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("S.day=40; S.min=700; save(true)")
    real = await pg.evaluate("localStorage['kpopGame.save']")
    await pg.evaluate("openMaker()")
    await pg.wait_for_timeout(700)
    await pg.evaluate("document.querySelector('[data-mt=try]')?.click()")
    await pg.wait_for_timeout(600)
    await r.audit("製作者模式的試玩存檔", "#makerFac")
    r.bad_if(not await pg.evaluate("!![...document.querySelectorAll('.sbxp')].find(b=>b.dataset.sbxn==='宣傳期第 2 週')"), "試玩存檔裡找不到「宣傳期第 2 週」")
    try:
        async with pg.expect_navigation(timeout=20000):
            await pg.evaluate("[...document.querySelectorAll('.sbxp')].find(b=>b.dataset.sbxn==='宣傳期第 2 週').click()")
    except Exception:
        raise Fail("試玩存檔跳不過去")
    await pg.wait_for_function(READY, timeout=90000)
    await pg.evaluate("window.introSkip?.()")
    await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelector('#ttStart').click()")
    await pg.wait_for_timeout(2500)
    await pg.evaluate("document.querySelector('#welc')?.click(); document.querySelector('#cgView')?.remove(); document.querySelectorAll('.cine,.bigev').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false)")
    st = await pg.evaluate("({sb:!!window.SANDBOX,promo:!!S.promo,debuted:!!S.debuted,bar:!!document.querySelector('#sbxBar')})")
    r.bad_if(not (st["sb"] and st["promo"] and st["debuted"] and st["bar"]), f"跳到宣傳期第 2 週以後狀態不對({st})")
    r.bad_if(await pg.evaluate("r=>localStorage['kpopGame.save']!==r", real), "試玩動到了正式存檔")
    await r.audit("宣傳期的地圖")
    # 手機的行程(宣傳期 28 天)
    await pg.evaluate("openPhone()")
    await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('#phone .papp[data-app=sched]')?.click()")
    await pg.wait_for_timeout(700)
    await r.audit("宣傳期的手機行程", "#phone")
    await pg.evaluate("closePhone()")
    await pg.wait_for_timeout(400)
    # 待機室 → 上台前確認 → 打歌轉播 → 看結果
    await pg.evaluate("openStageRoom()")
    try:
        await pg.wait_for_function(SHOWN, arg="#stageFac", timeout=8000)
    except Exception:
        raise Fail("宣傳期的待機室打不開")
    await pg.wait_for_timeout(900)
    await r.audit("宣傳期的待機室", "#stageFac")
    # 有舞台影片的歌:說明要穿哪一套,一個按鈕讓五個人換上;有人休息、還沒做好立繪時不會亂說(2026-12-31)
    want = await pg.evaluate("async()=>{ const L=await (await fetch('assets/stage/list.json')).json(), k=Object.keys(L)[0]; let v; await new Promise(z=>{ v=StageFilm.lookOf({id:k},z); if(v) z() }); return [StageFilm.lookOf({id:k})===L[k][0].look,StageFilm.lookOf({id:'沒有影片'})===''] }")
    r.bad_if(want != [True, True], f"舞台影片要穿哪一套讀錯 {want}")
    o = await pg.evaluate("""async()=>{ const o={}, tip=()=>document.querySelector('#stageFac .tvx-film'), keep=[WMEM,StageFilm.lookOf], again=async()=>{ openStageRoom(); await new Promise(z=>setTimeout(z,500)) };
      WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id])); const mk=c=>ITEMS[c]={kind:'look',type:'group',code:c,name:c==='CI-FILM'?'赤夜追光':'別套',occasion:'打歌舞台',seasons:[],tags:[],members:Object.fromEntries(Object.keys(WMEM).map(k=>[k,{sprites:{neutral:'x'}}]))}; mk('CI-FILM'); mk('CI-OTHER');
      await again(); o.none=!!tip(); StageFilm.lookOf=()=>'CI-FILM'; const g=()=>document.querySelector('#tvGroup'); g().value='CI-OTHER'; g().onchange({target:g()}); o.off=[tip()?.classList.contains('on'),/赤夜追光/.test(tip()?.textContent||''),!!document.querySelector('#tvFilm')];
      window.__tip=()=>{ document.querySelector('#tvFilm').click(); o.on=[tip().classList.contains('on'),!document.querySelector('#tvFilm'),[...document.querySelectorAll('[data-look]')].every(e=>e.value==='CI-FILM')];
        delete ITEMS['CI-FILM'].members.m1.sprites; g().value='CI-OTHER'; g().onchange({target:g()}); o.nospr=!!tip(); [WMEM,StageFilm.lookOf]=keep; delete ITEMS['CI-FILM']; delete ITEMS['CI-OTHER']; return o }; return o }""")
    await r.audit("待機室的舞台影片說明", "#stageFac")
    await r.shot("舞台影片說明")
    o = await pg.evaluate("__tip()")
    r.bad_if(o != {"none": False, "off": [False, True, True], "on": [True, True, True], "nospr": False}, f"舞台影片的說明或一鍵換上不對 {o}")
    await pg.evaluate("openStageRoom()"); await pg.wait_for_timeout(500)
    # 準備單:每一組都要有選(Ending 鏡頭預設是空的,沒選不能上台)
    await pg.evaluate("""()=>{ const g={}; for(const b of document.querySelectorAll('#stageFac .topt')){ if(!b.offsetParent||b.disabled) continue; (g[b.dataset.g]=g[b.dataset.g]||[]).push(b) }
        for(const k in g){ if(!g[k].some(b=>b.classList.contains('on'))) g[k][g[k].length-1].click() } }""")
    await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('[data-g=endx][data-k=wink]')?.click()")   # 結尾最後三秒的表情(2026-12-31):下面看完轉播要記到這一場
    await pg.wait_for_timeout(200)
    r.bad_if(not await pg.evaluate("document.querySelector('[data-g=endx][data-k=wink]')?.classList.contains('on')"), "選不了結尾的表情")
    # 2026-12-24 跟一整天:生放送照節目時間。還沒開始只能「確認準備單」,時間到了才能上台
    early = await pg.evaluate("({go:!!document.querySelector('#tvGo'),ok:!!document.querySelector('#tvOk')&&!document.querySelector('#tvOk').disabled,wait:document.querySelector('.golive .tvwait')?.textContent||'',gate:window.promoLiveGate?.()})")
    r.bad_if(early["go"] or not early["ok"] or "生放送" not in early["wait"], f"生放送還沒開始,待機室應該只能確認準備單({early})")
    await r.audit("待機室選好以後", "#stageFac")
    await pg.evaluate("document.querySelector('#tvOk')?.click()")
    await pg.wait_for_timeout(400)
    r.bad_if(not await pg.evaluate("window.stagePlanOk?.()"), "按了「確認準備單」沒有記下來")
    await pg.evaluate("document.querySelector('#tvClose')?.click()")
    await pg.wait_for_timeout(600)
    live = await pg.evaluate("(()=>{ const P=promoPhases(S.day); S.min=P.live+3; S.slot=slotOfMin(S.min); assign(); renderAll(); promoDayTick(); return {live:P.live,pill:document.querySelector('#pdPill')?.innerText||''} })()")
    r.bad_if("生放送" not in live["pill"], f"生放送開始了,左上角沒有看轉播的提示({live})")
    await pg.wait_for_timeout(3000)   # 等「生放送開始」的大字過去
    await r.audit("生放送開始的地圖")
    await pg.evaluate("document.querySelector('#pdPill')?.click()")
    try:
        await pg.wait_for_selector("#cfGo", timeout=6000)
    except Exception:
        raise Fail("按「確認上台」以後沒有出現上台前確認")
    await pg.wait_for_timeout(500)
    await r.audit("上台前確認")
    await pg.evaluate("S.hype=20; S.hypeCoach=8; addBond(M.map(m=>m.id),30)")   # 計分板的來源說明要兩項都寫得出來
    await pg.evaluate("document.querySelector('[data-vw=hl]')?.click(); document.querySelector('#cfGo').click()")
    try:
        await pg.wait_for_selector("#spv.bc:not(.loading)", timeout=20000)
    except Exception:
        raise Fail("打歌轉播沒有開始")
    await pg.wait_for_timeout(3000)
    await r.audit("打歌轉播", "#spv")
    r.bad_if(await pg.evaluate("document.querySelectorAll('#spv img, #spv canvas').length") < 5, "打歌轉播的台上沒有五個人")
    for _ in range(5):   # 有收錄曲時先「下一首」,最後「看結果」
        if not await pg.evaluate("!!document.querySelector('#spv')"):
            break
        await pg.evaluate("(document.querySelector('#bcNext')||document.querySelector('#bcSkip'))?.click()")
        await pg.wait_for_timeout(1500)
    try:
        await pg.wait_for_selector("#tvRank", timeout=15000)
    except Exception:
        raise Fail("打完歌以後沒有出現一位發表")
    await pg.wait_for_timeout(2500)
    await r.audit("一位發表", "#tvRank")
    bars = await pg.evaluate("document.querySelector('#tvRank').innerText")
    for k in ["音源", "實體銷量", "播放", "社群熱度", "舞台評價"]:
        r.bad_if(k not in bars, f"一位發表少了「{k}」這一項")
    await pg.evaluate("document.querySelector('#rkOk')?.click()")
    await pg.wait_for_timeout(900)
    g = await pg.evaluate("(()=>{ const el=document.querySelector('#tvRes'), t=el?.innerText||''; return {win:/一位!/.test(t), gap:el?.querySelector('.tgap')?.innerText||''} })()")
    r.bad_if(not g["win"] and not ("差最多的是" in g["gap"] and "看的是" in g["gap"]), f"沒拿到一位時,結果要寫輸最多的是哪一項、那一項靠什麼 {g}")
    r.bad_if(g["win"] and g["gap"], f"拿到一位時不該寫輸最多的一項 {g}")
    src = await pg.evaluate("[document.querySelector('#tvRes .tsrc')?.innerText||'',S.hype,S.hypeCoach]")
    r.bad_if("陪她們練習累積的話題,讓總分多了" not in src[0] or "五個人的默契,讓舞台評價多了" not in src[0] or src[1:] != [0, 0], f"出道前累積的話題度沒有帶進打歌,或計分板沒有寫出陪練習和默契帶來的分數 {src}")
    await r.audit("打歌結果", "#tvRes")
    await pg.evaluate("document.querySelector('#tvRes .tsrc')?.scrollIntoView({block:'center'})")
    await r.shot("計分板的來源說明")
    for _ in range(10):
        await pg.evaluate("(document.querySelector('#rkOk')||document.querySelector('#tvNext')||[...document.querySelectorAll('#stageFac button')].find(b=>b.offsetParent&&/^(繼續|知道了|好|收下)/.test(b.textContent.trim()))||document.querySelector('#tvClose'))?.click()")
        await pg.wait_for_timeout(700)
        if not await pg.evaluate(SHOWN, "#stageFac") and not await pg.evaluate("!!document.querySelector('#tvRank')"):
            break
    r.bad_if(await pg.evaluate("!!document.querySelector('#tvRank')"), "一位發表關不掉")
    aft = await pg.evaluate("({min:Math.round(S.min),shown:S.pday?.shown,res:!!S.pday?.res})")
    r.bad_if(abs(aft["min"] - (live["live"] + 75)) > 3 or not aft["shown"] or not aft["res"], f"看完轉播以後時間應該是一位發表之後({live['live'] + 75}),今天這場要記下來({aft})")
    e = await pg.evaluate("(()=>{ const x=(S.endLog||[]).at(-1); return x?{day:x.day===S.day,ex:x.ex,fan:fanPosts().some(p=>p.day===S.day&&ENDING.fansOf(x).some(q=>q.text===p.text))}:null })()")
    r.bad_if(e != {"day": True, "ex": "wink", "fan": True}, f"打完歌以後,結尾鏡頭沒有記下來或粉絲站沒有反應({e})")
    r.notes.append("打了一場歌")
    await pg.evaluate("document.querySelectorAll('#evOk').forEach(b=>b.click()); document.querySelectorAll('#fcOk').forEach(b=>b.click()); document.querySelector('#cgView')?.remove()")
    await pg.wait_for_timeout(400)
    # 結束試玩,回到正式存檔
    try:
        async with pg.expect_navigation(timeout=20000):
            await pg.evaluate("window.sandboxExit(false)")
    except Exception:
        raise Fail("結束試玩回不去")
    await pg.wait_for_function(READY, timeout=90000)
    back = await pg.evaluate("({sb:!!window.SANDBOX,day:S.day,left:Object.keys(localStorage).filter(k=>k.startsWith('sbx:')).length})")
    r.bad_if(back["sb"] or back["day"] != 40 or back["left"], f"結束試玩以後正式存檔不對({back})")


async def g_chart(r):
    """榜單(第 2 包之一):出道前主畫面那一條是說明;出道後變成名次 → 榜單三頁;新聞、獎盃牆、企劃室的同期對手。"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("openPhone()")
    await pg.wait_for_timeout(500)
    r.bad_if(await pg.evaluate("!!document.querySelector('#phone .pdock[data-app=chart]')"), "還沒出道,主畫面最下面就出現榜單了")
    await pg.evaluate("closePhone()")
    await pg.evaluate("S.stats={fans:30,wins:0,winsByYear:{},firstWin:false,awards:[]}; S.day=40; save(true); openMaker()")
    await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelector('[data-mt=try]')?.click()")
    await pg.wait_for_timeout(500)
    try:
        async with pg.expect_navigation(timeout=20000):
            await pg.evaluate("[...document.querySelectorAll('.sbxp')].find(b=>b.dataset.sbxn==='宣傳期第 2 週').click()")
    except Exception:
        raise Fail("試玩存檔跳不過去")
    await pg.wait_for_function(READY, timeout=90000)
    await pg.evaluate("window.introSkip?.()")
    await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelector('#ttStart').click()")
    await pg.wait_for_timeout(2500)
    await pg.evaluate("document.querySelector('#welc')?.click(); document.querySelector('#cgView')?.remove(); document.querySelectorAll('.cine,.bigev').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false)")
    r.bad_if(not await pg.evaluate("typeof chartSync==='function'"), "chart.js 沒有載入")
    # 假資料:歌的分數 90、每天打歌的音源分數往上(空白存檔的預設歌分數很低,名次會一直在圈外)
    st = await pg.evaluate("""()=>{ S.promo.title='Chase'; S.promo.release='NOCTURNE'; S.promo.tracks=['Chase','LETTER']; S.promoHist[0]={...S.promo}; delete S.chart; S.pubx=(S.pubx||[]).filter(x=>!chartKinds.includes(x.k));
        const keep=window.songSummary; window.songSummary=()=>({title:{score:90,name:'Chase'},release:'NOCTURNE',tracks:['Chase','LETTER']});
        const today=S.day, s0=S.promo.start, dg=[0,58,63,66,70,69,73,76,77,80,82,83,85,86]; S.day=s0; chartSync();
        for(let i=1;s0+i<=today;i++){ if(dateOf(s0+i-1).getDay()!==1) S.chart.rel[1].show={d:s0+i-1,dg:dg[Math.min(i,dg.length-1)],rd:76,rn:'CARAT NOIR',rs:'Obsidian'}; S.day=s0+i; S.stats.fans+=4; chartSync() }
        window.songSummary=keep; const x=S.chart.rel[1]; return {n:x.d.length,days:today-s0+1,peak:x.peak,last:x.d[x.d.length-1],fw:x.fw,mv:x.mv,b:(x.b.LETTER||[]).length,kinds:[...new Set((S.pubx||[]).map(p=>p.k))]} }""")
    r.bad_if(st["n"] != st["days"], f"榜單沒有每天都算到(算了 {st['n']} 天,應該 {st['days']} 天)")
    r.bad_if(not (0 < st["peak"] <= 10), f"假資料的名次不對(最高 {st['peak']} 位,應該進前十)")
    r.bad_if(not st["fw"] or not st["mv"] or not st["b"], f"初動、MV 或收錄曲沒有算出來({st})")
    for k in ["chart10", "sales", "mv"]:
        r.bad_if(k not in st["kinds"], f"公開紀錄少了「{k}」")
    news = await pg.evaluate("(S.pubx||[]).filter(x=>chartKinds.includes(x.k)).map(x=>newsOf(x)?.head||'')")
    r.bad_if(not news or any(not h or "{" in h or "undefined" in h for h in news), f"榜單的新聞標題不對({news[:3]})")
    fan = await pg.evaluate("fanPosts().map(p=>p.text)")
    r.bad_if(any((not t) or "undefined" in t or "{" in t for t in fan), "粉絲站有壞掉的句子")
    await pg.evaluate("openPhone()")
    await pg.wait_for_timeout(600)
    r.bad_if(not await pg.evaluate("!!document.querySelector('#phone .pdock[data-app=chart]')"), "出道後主畫面最下面沒有變成榜單")
    await r.audit("手機主畫面(有榜單)", "#phone")
    await pg.evaluate("document.querySelector('#phone .pdock[data-app=chart]')?.click()")
    await pg.wait_for_timeout(600)
    for t, n in [("dig", "音源"), ("alb", "專輯"), ("mv", "MV")]:
        await pg.evaluate("t=>document.querySelector(`#phone [data-ctab=${t}]`)?.click()", t)
        await pg.wait_for_timeout(450)
        r.bad_if(not await pg.evaluate("!!document.querySelector('#phone .pchart .chero')"), f"榜單「{n}」頁是空的")
        await r.audit(f"榜單「{n}」", "#phone")
    rows = await pg.evaluate("(()=>{ document.querySelector('#phone [data-ctab=dig]').click(); return [...document.querySelectorAll('#phone .pchart .crow')].map(e=>({me:e.classList.contains('me'),rk:+e.querySelector('.rk').textContent})) })()")
    r.bad_if(len(rows) < 6 or not any(x["me"] for x in rows) or [x["rk"] for x in rows] != sorted(x["rk"] for x in rows), f"今日音源榜的排列不對({rows[:8]})")
    await pg.evaluate("document.querySelector('#phone .pback')?.click()")
    await pg.wait_for_timeout(300)
    r.bad_if(not await pg.evaluate("!!document.querySelector('#phone .pgrid')"), "榜單按返回回不到主畫面")
    await pg.evaluate("closePhone()")
    await pg.wait_for_timeout(300)
    await pg.evaluate("openRecords()")
    await pg.wait_for_timeout(1000)
    r.bad_if(not await pg.evaluate("/音源榜最高/.test(document.querySelector('#recRoom .tw-ch')?.innerText||'')"), "獎盃牆沒有榜單紀錄")
    await r.audit("獎盃牆(有榜單紀錄)", "#recRoom")
    await pg.evaluate("document.querySelector('#recRoom .fac-close')?.click()")
    await pg.wait_for_timeout(400)
    # 宣傳期結束後,企劃室選回歸日:看得到那四週同期的對手
    await pg.evaluate("S.day=S.promo.start+40; S.min=700; S.slot=2; window.timelineOnDayStart()")
    await pg.wait_for_timeout(1500)
    await pg.evaluate("document.querySelectorAll('.bigev .cardOk').forEach(b=>b.click())")
    await pg.wait_for_timeout(800)
    await pg.evaluate("document.querySelectorAll('.bigev,.cine').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false)")
    await pg.evaluate("openSongFacility('planning')")
    await pg.wait_for_timeout(1200)
    n = await pg.evaluate("document.querySelectorAll('#songFac .cbriv span').length")
    r.bad_if(n != 4, f"企劃室的同期對手應該有 4 週,現在是 {n}")
    await pg.evaluate("document.querySelector('#songFac .cbriv')?.scrollIntoView({block:'center'})")
    await pg.wait_for_timeout(300)
    await r.audit("企劃室的同期對手", "#songFac")
    await pg.evaluate("document.querySelector('#sfClose')?.click()")
    await pg.wait_for_timeout(500)
    try:
        async with pg.expect_navigation(timeout=20000):
            await pg.evaluate("window.sandboxExit(false)")
    except Exception:
        raise Fail("結束試玩回不去")
    await pg.wait_for_function(READY, timeout=90000)
    r.notes.append(f"最高 {st['peak']} 位、初動 {st['fw']} 萬張")


async def g_bootorder(r):
    """啟動順序:打包後程式檔是 defer 載入,後面的檔案晚一點到時,開機也要等它(2026-11-15 修過一次:growth.js 晚到,養成的初始化被跳過)。"""
    pg = r.pg

    async def slow(route):
        await asyncio.sleep(0.4)
        await route.continue_()

    await r.ctx.route(lambda u: u.startswith(r.base) and "/growth.js" in u, slow)
    await pg.add_init_script("window.__gi=0; Object.defineProperty(window,'growthInit',{configurable:true,set(f){ Object.defineProperty(window,'growthInit',{configurable:true,writable:true,value:function(){ window.__gi++; return f.apply(this,arguments) }}) },get(){ return undefined }})")
    await r.boot()
    n = await pg.evaluate("window.__gi")
    r.bad_if(n != 1, f"growth.js 晚到的時候,養成的初始化跑了 {n} 次(應該 1 次):開機沒有等所有程式檔載入完")
    r.bad_if(not await pg.evaluate("typeof window.fmtGameDay==='function'&&typeof window.chartSync==='function'"), "開機完成時還有程式檔沒載入")


async def g_goals(r):
    """年度目標(2026-12-30):十個目標和 48 句文字 → 什麼時候可以選(出道宣傳期結束後、第二年起 1/13、頒獎典禮前)→ 已經做到的和今年不可能的不出現 →
    早上跳卡片、之後再說、從手機補選 → 十個目標各自的算法 → 7/1 以前換一次 → 年中藝瑟報進度 → 頒獎卡之後回顧、做到才加、沒做到不扣、三個都做到記進大廳紀錄。"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ RD.speed='instant'; setPause('gl',true); window.__toast=[]; window.toast2=t=>{ __toast.push(String(t)) }; window.__say=[]; const ps=window.phoneSay; window.phoneSay=(k,l)=>{ __say.push([k,l[0][0],l[0][1]]); return ps(k,l) };
      window.gl={sleep:ms=>new Promise(k=>setTimeout(k,ms)), Y:dateOf(DEBUT_DAY).getFullYear(),
        base(fans=130,wins=3){ S.debuted=true; S.promo=null; S.promoHist=[{start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1,settled:true}]; S.comeback=null; S.season=null; S.sick=null; S.solo=null; S.fanc=null; S.aft=null; S.cbt=null; S.goals=null; S.concerts=[]; S.hype=0;
          S.stats={...(S.stats||{}),fans,wins,winsByYear:{[this.Y]:wins},firstWin:true,awards:[],rec:[]}; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])); for(const k of Object.keys(S.bond||{})) S.bond[k]=50;
          S.day=DEBUT_DAY+28; S.min=540; S.slot=1; assign() },
        pick(ks){ S.goals={[dateOf(S.day).getFullYear()]:{asked:S.day,pick:GOALS.KEYS.filter(k=>ks.includes(k)),day:S.day,fans0:S.stats.fans,solo:{}}} },
        async cards(){ const out=[]; for(let i=0;i<40;i++){ const c=document.querySelector('.bigev:not(.out)'); if(c){ out.push({t:c.querySelector('h2').textContent,n:c.querySelectorAll('.evl').length,who:[...c.querySelectorAll('.evl b')].map(b=>b.textContent).join(''),st:[...c.querySelectorAll('.evstats b')].map(b=>b.textContent).join('|')}); c.querySelector('.cardOk').click(); await this.sleep(1100); i=0 } else if(out.length&&i>6) break; await this.sleep(150) } return out } } }""")
    # 內容
    o = await pg.evaluate("""()=>{ const A=GOALS, ids=M.map(m=>m.id), bad=[], ban=/頭髮|瀏海|馬尾|外套|圍巾|帽子|眼鏡|下雪|下雨|製作人|經紀人|您|妳/, per={};
      for(const k of A.KEYS){ const g=A.G[k]; per[g.who]=(per[g.who]||0)+1; const p={left:3};
        const L=[A.PICK[k],[g.who,...A.OK[k]],[g.who,...A.MISS[k](p)]]; if(A.PICK[k][0]!==g.who) bad.push(k+' 說話的人');
        for(const l of L){ if(!ids.includes(l[0])||!l[1]||l[1].length>60||ban.test(l[1])||/undefined|NaN/.test(l[1])||!EXPR.includes(l[2])) bad.push(k+' '+l[1]) }
        if(!g.n||!g.sn||!g.how||![1,2,3].includes(g.lv)) bad.push(k+' 欄位') }
      for(const id of ids){ const c=A.CLOSE[id]; if(!c||c.length!==2||c.some(l=>!l[0]||ban.test(l[0])||!EXPR.includes(l[1]))) bad.push('收尾 '+id) }
      if(A.ALL3.length!==5||A.ALL3.map(l=>l[0]).join()!==ids.join()||A.ALL3.some(l=>ban.test(l[1])||!EXPR.includes(l[2]))) bad.push('三個都做到');
      const hr=[A.PICK.arena[1],A.PICK.solo5[1],A.OK.arena[0],A.OK.solo5[0],A.MISS.arena()[0],A.MISS.solo5()[0],...A.CLOSE.hr.map(l=>l[0]),A.ALL3[4][1]].join('');
      if(/請|謝謝您|可以嗎\\?$/.test(hr)) bad.push('河嵐半語');
      for(const t of [A.MID([],'x'),A.MID(['a'],'x'),A.MID(['a','b','c'],'')]) if(!/^代表/.test(t)||ban.test(t)) bad.push('年中報告');
      return {n:A.KEYS.length,per,bad} }""")
    r.bad_if(o != {"n": 10, "per": {"ys": 2, "tr": 2, "hy": 2, "he": 2, "hr": 2}, "bad": []}, f"年度目標的內容不對 {o}")
    # 什麼時候可以選
    o = await pg.evaluate("""()=>{ const A=GOALS, Y=gl.Y, out={}; gl.base(); const at=d=>{ S.day=d; return A.canPick() };
      S.debuted=false; out.pre=at(DEBUT_DAY-10); S.debuted=true; out.promo=at(DEBUT_DAY+10); out.first=at(DEBUT_DAY+28); out.nov=at(A.endOf(Y)-1); out.end=at(A.endOf(Y)); out.dec=at(A.endOf(Y)+20);
      out.jan=at(A.startOf(Y+1)-1); out.y2=at(A.startOf(Y+1)); const d=dateOf(A.startOf(Y+1)), e=dateOf(A.endOf(Y)), m=dateOf(A.midOf(Y)); out.dates=[d.getMonth()+1,d.getDate(),e.getMonth()+1,e.getDate(),m.getMonth()+1,m.getDate()].join(); return out }""")
    r.bad_if(o != {"pre": False, "promo": False, "first": True, "nov": True, "end": False, "dec": False, "jan": False, "y2": True, "dates": "1,13,12,2,7,1"}, f"可以選年度目標的日子不對 {o}")
    # 哪些會出現在卡片上(出道那一年沒有演唱會;第二年起才有演唱會的兩個目標)
    o = await pg.evaluate("""()=>{ const A=GOALS, Y=gl.Y, out={}; gl.base(60,3); out.low=A.avail(Y).join(); gl.base(300,5); out.high=A.avail(Y).join(); S.day=A.endOf(Y)-50; out.late=A.avail(Y).includes('cb2');
      gl.base(130,3); for(const k of Object.keys(S.bond)) S.bond[k]=90; out.done=A.avail(Y).join();
      const y2=(f,cs)=>{ gl.base(f,3); S.concertNext=null; S.concerts=cs||[]; S.day=A.startOf(Y+1); return A.avail(Y+1).filter(k=>['concertA','arena'].includes(k)).join() };
      out.y2=y2(130); out.y2low=y2(60); out.y2had=y2(130,[{day:DEBUT_DAY+400-30,venue:'arena',title:'x'}]); S.day=A.endOf(Y+1)-30; out.y2late=A.avail(Y+1).includes('concertA'); return out }""")
    r.bad_if(o != {"low": "bonsang,best,crown3,fans100,cb2,solo5,bond80", "high": "best,daesang,crown3,fans100,cb2,solo5,bond80", "late": False, "done": "bonsang,best,crown3,fans100,cb2,solo5",
                   "y2": "concertA,arena", "y2low": "concertA", "y2had": "concertA", "y2late": False}, f"卡片上出現的目標不對 {o}")
    # 早上跳卡片 → 之後再說 → 隔天不再跳 → 手機補選
    o = await pg.evaluate("""async()=>{ const out={}; gl.base(); timelineOnDayStart(); await gl.sleep(1600); const c=document.querySelector('.evbox.glbox'); out.card=!!c; out.opts=c?c.querySelectorAll('[data-gk]').length:0; out.okOff=c?c.querySelector('#glOk').disabled:null;
      c?.querySelector('#glLater').click(); await gl.sleep(100); out.gone=!document.querySelector('.evbox.glbox'); out.asked=S.goals?.[gl.Y]?.asked===S.day&&!S.goals[gl.Y].pick;
      S.day++; timelineOnDayStart(); await gl.sleep(1600); out.again=!!document.querySelector('.evbox.glbox');
      const h=goalsPhone(); out.phone=/data-goal-open/.test(h)&&/還沒選/.test(h); goalsOpen(); await gl.sleep(100); const d=document.querySelector('.evbox.glbox');
      for(const k of ['bonsang','cb2','bond80','best']) d.querySelector(`[data-gk=${k}]`).click(); out.max=d.querySelectorAll('.fc-opt.on').length; out.say=!!d.querySelector('.gl-say .pface');
      d.querySelector('#glOk').click(); await gl.sleep(100); const g=S.goals[gl.Y]; out.pick=(g.pick||[]).join(); out.day=g.day===S.day&&g.fans0===130; out.closed=!document.querySelector('.evbox.glbox');
      const h2=goalsPhone(); out.rows=(h2.match(/class="ptd/g)||[]).length; out.swapBtn=/換目標/.test(h2); S.day++; timelineOnDayStart(); await gl.sleep(1600); out.after=!!document.querySelector('.evbox.glbox'); return out }""")
    r.bad_if(o != {"card": True, "opts": 7, "okOff": True, "gone": True, "asked": True, "again": False, "phone": True, "max": 3, "say": True, "pick": "bonsang,cb2,bond80", "day": True, "closed": True, "rows": 3, "swapBtn": True, "after": False}, f"選年度目標的卡片不對 {o}")
    # 第二年 1/13:週年的卡片先演,關掉以後才跳選目標
    o = await pg.evaluate("""async()=>{ const A=GOALS, Y=gl.Y, out={}; gl.base(); S.day=A.startOf(Y+1); showCard({tag:'T',title:'先演的卡片',lead:''}); await gl.sleep(100); A.tick(); await gl.sleep(2600); out.wait=!document.querySelector('.evbox.glbox');
      document.querySelector('.bigev:not(.out) .cardOk').click(); await gl.sleep(1600); const c=document.querySelector('.evbox.glbox'); out.card=!!c; c?.querySelector('#glLater').click(); out.asked=!!S.goals?.[Y+1]?.asked; return out }""")
    r.bad_if(o != {"wait": True, "card": True, "asked": True}, f"第二年的選目標卡片不對 {o}")
    # 十個目標各自的算法
    o = await pg.evaluate("""()=>{ const A=GOALS, Y=gl.Y, out={}; gl.base(300,3); S.day=DEBUT_DAY+40; gl.pick(A.KEYS); S.goals[Y].pick=[...A.KEYS]; const g=S.goals[Y], ok=()=>A.KEYS.filter(k=>A.prog(k,g,Y).ok).join();
      out.none=ok(); S.day+=100;
      S.stats.winsByYear[Y]=5; out.w5=ok(); S.stats.winsByYear[Y]=12; out.w12=ok(); S.stats.winsByYear[Y]=30; out.w30=ok(); S.stats.fans=420; out.f420=ok(); S.stats.winsByYear[Y]=0;
      S.stats.rec=[{k:'crown3',day:g.day-5}]; out.oldCrown=ok(); S.stats.rec.push({k:'crown3',day:S.day}); out.crown=ok(); S.stats.rec=[];
      S.stats.fans=399; out.f99=ok(); S.stats.fans=400; out.f100=ok(); S.stats.fans=300;
      S.promoHist.push({start:S.day-10,n:2}); out.cb1=ok(); S.promoHist.push({start:S.day,n:3}); out.cb2=ok(); S.promoHist.length=1;
      S.concerts=[{day:S.day,venue:'hall',grade:'B'}]; out.cB=ok()+'/'+A.prog('concertA',g,Y).txt; S.concerts=[{day:S.day,venue:'hall'}]; out.cFirst=ok(); S.concerts=[{day:S.day,venue:'hall',grade:'A'}]; out.cA=ok(); S.concerts=[{day:S.day,venue:'arena',grade:'B'}]; out.arena=ok(); S.concerts=[{day:S.day-400,venue:'dome',grade:'S'}]; out.lastYear=ok(); S.concerts=[];
      const J=SOLO.JOB, key=id=>Object.keys(J).find(k=>J[k].id===id), ids=M.map(m=>m.id); S.solo={...SOLO.X(),mem:ids.slice(0,3).map(id=>({k:key(id),day:S.day})),past:{[key(ids[3])]:{c:1,day:S.day}}}; out.s4=ok()+'/'+A.prog('solo5',g,Y).txt;
      S.solo.past[key(ids[4])]={c:1,day:S.day-400}; out.sOld=ok(); S.solo.past[key(ids[4])]={c:1,day:S.day}; out.s5=ok(); GOALS.tick(); S.solo=null; out.kept=ok();   // 每天早上記下來,紀錄被擠掉也還算
      g.solo={}; for(const k of Object.keys(S.bond)) S.bond[k]=80; out.bond=ok(); S.bond[Object.keys(S.bond)[0]]=79; out.bond9=ok()+'/'+A.prog('bond80',g,Y).txt; return out }""")
    want = {"none": "", "w5": "bonsang", "w12": "bonsang,best", "w30": "bonsang,best", "f420": "bonsang,best,daesang,fans100", "oldCrown": "fans100", "crown": "crown3,fans100", "f99": "", "f100": "fans100",
            "cb1": "", "cb2": "cb2", "cB": "/今年最好的評價是 B", "cFirst": "", "cA": "concertA", "arena": "arena", "lastYear": "", "s4": "/4/5 人・還沒有:河嵐", "sOld": "", "s5": "solo5", "kept": "solo5", "bond": "bond80", "bond9": "/9/10 組"}
    r.bad_if(o != want, f"年度目標的算法不對 {o}")
    # 換目標:7/1 以前一次
    o = await pg.evaluate("""async()=>{ const A=GOALS, Y=gl.Y, out={}; gl.base(); gl.pick(['bonsang','cb2','bond80']); out.can=A.canSwap(); goalsOpen(); await gl.sleep(100); let d=document.querySelector('.evbox.glbox'); out.pre=d.querySelectorAll('.fc-opt.on').length;
      d.querySelector('#glLater').click(); await gl.sleep(50); out.keep=A.canSwap()&&S.goals[Y].pick.join()==='bonsang,cb2,bond80';
      goalsOpen(); await gl.sleep(100); d=document.querySelector('.evbox.glbox'); d.querySelector('[data-gk=bond80]').click(); d.querySelector('[data-gk=solo5]').click(); d.querySelector('#glOk').click(); await gl.sleep(50);
      out.pick=S.goals[Y].pick.join(); out.once=A.canSwap(); out.open2=goalsOpen(); out.btn=/換目標/.test(goalsPhone()); out.day=S.goals[Y].day===DEBUT_DAY+28;
      gl.base(); gl.pick(['bonsang','cb2','bond80']); S.day=A.midOf(Y); out.late=A.canSwap(); return out }""")
    r.bad_if(o != {"can": True, "pre": 3, "keep": True, "pick": "bonsang,cb2,solo5", "once": False, "open2": False, "btn": False, "day": True, "late": False}, f"換年度目標不對 {o}")
    # 年中報告
    o = await pg.evaluate("""()=>{ const A=GOALS, Y=gl.Y, out={}; gl.base(130,6); gl.pick(['bonsang','cb2','bond80']); __say.length=0; S.day=A.midOf(Y)-1; A.tick(); out.before=__say.length; S.day++; A.tick(); out.n=__say.length; out.who=__say[0]?.slice(0,2).join();
      out.txt=/「年度本賞」已經打勾了/.test(__say[0]?.[2]||'')&&/「回歸兩次」發行 0\\/2 次/.test(__say[0][2])&&/「默契 80」0\\/10 組/.test(__say[0][2]); S.day++; A.tick(); out.once=__say.length; return out }""")
    r.bad_if(o != {"before": 0, "n": 1, "who": "group,ys", "txt": True, "once": 1}, f"年中的進度報告不對 {o}")
    # 回顧:做到才加、沒做到不扣
    o = await pg.evaluate("""async()=>{ const A=GOALS, Y=gl.Y, out={}; const snap=()=>JSON.stringify([M.map(m=>[S.m[m.id].mood,S.m[m.id].xp]),S.hype,S.stats.fans,S.skill,S.bond]);
      const prep=(wins,ks)=>{ gl.base(130,wins); gl.pick(ks); S.day=A.endOf(Y); for(const m of M){ S.m[m.id].mood=50; S.m[m.id].xp=6000 } };
      prep(0,['bonsang','cb2','bond80']); let a=snap(); out.r0=A.review(Y); out.same=snap()===a; let c=await gl.cards(); out.c0=c.map(x=>x.t+'/'+x.n+'/'+x.st).join(';'); out.who0=c[0]?.who; out.again=A.review(Y);
      prep(6,['bonsang','cb2','bond80']); A.review(Y); out.one=JSON.stringify([M.map(m=>S.m[m.id].mood),M.map(m=>S.m[m.id].xp),S.hype]); c=await gl.cards(); out.c1=c.map(x=>x.t+'/'+x.n+'/'+x.st).join(';'); out.rec1=S.stats.rec.length;
      out.phone=/做到 1 個/.test(goalsPhone())&&/✓ 拿到年度本賞/.test(goalsPhone());
      prep(6,['bonsang','cb2','bond80']); S.promoHist.push({start:S.day-90,n:2},{start:S.day-40,n:3}); for(const k of Object.keys(S.bond)) S.bond[k]=85; for(const m of M) S.m[m.id].mood=95; A.review(Y);
      out.all=JSON.stringify([M.map(m=>S.m[m.id].mood),M.map(m=>S.m[m.id].xp),S.hype]); c=await gl.cards(); out.c3=c.map(x=>x.t+'/'+x.n).join(';'); out.rec3=S.stats.rec.map(x=>x.k+x.y).join(); out.wall=(recordsList()||[]).some(x=>x.k==='goal3');
      gl.base(130,6); S.day=A.endOf(Y); out.noPick=A.review(Y); c=await gl.cards(); out.cNo=c.length;
      prep(6,['bonsang','cb2','bond80']); yearAwards(Y); c=await gl.cards(); out.order=c.map(x=>x.t).join(';'); out.rev=S.goals[Y].rev===S.day; return out }""")
    want = {"r0": True, "same": True, "c0": "今年的目標/5/差 5 次|差 2 次|差 10 組", "who0": "藝瑟泰梨日和夏恩河嵐", "again": False,
            "one": "[[60,60,60,60,60],[6030,6030,6030,6030,6030],2]", "c1": "今年的目標,做到了 1 個/5/做到了|差 2 次|差 10 組", "rec1": 0, "phone": True,
            "all": "[[100,100,100,100,100],[6090,6090,6090,6090,6090],6]", "c3": "今年的目標,全部做到了/5;三個都打勾了/5", "rec3": "goal32017", "wall": True, "noPick": False, "cNo": 0, "rev": True}
    order = o.pop("order", "")
    r.bad_if(o != want, f"年度目標的回顧不對 {o}")
    r.bad_if(not order.endswith("今年的目標,做到了 1 個") or order.count(";") != 1, f"回顧卡要排在頒獎卡之後 {order}")
    # 版面:卡片不超出畫面、選項的字不超出框
    o = await pg.evaluate("""async()=>{ gl.base(300,3); S.concertNext=null; S.day=GOALS.startOf(gl.Y+1); goalsOpen(); await gl.sleep(200); const st=document.querySelector('#stage').getBoundingClientRect(), c=document.querySelector('.evcard.gl'), b=c.getBoundingClientRect();
      const over=[...c.querySelectorAll('.fc-opt')].filter(x=>x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1).length; const fit=b.left>=st.left-1&&b.right<=st.right+1&&b.top>=st.top-1&&b.bottom<=st.bottom+1&&c.scrollWidth<=c.clientWidth+1;
      c.scrollTop=9999; await gl.sleep(50); const k=c.querySelector('#glOk').getBoundingClientRect(); const okIn=k.bottom<=b.bottom+1&&k.right<=b.right+1; c.querySelector('#glLater').click(); return {over,fit,okIn,n:c.querySelectorAll('.fc-opt').length} }""")
    r.bad_if(o != {"over": 0, "fit": True, "okIn": True, "n": 10}, f"選目標的卡片版面不對 {o}")
    r.notes.append("十個目標、選、換、年中報告、回顧都對")


async def g_balance(r):
    """長期平衡(第 2 包之二):粉絲跟著成績漲、頒獎門檻。數字改了這裡要跟著改(growth.js 的 BALANCE;怎麼定的看 測試腳本/balance.mjs)。"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("S.day=40; save(true); openMaker()")
    await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelector('[data-mt=try]')?.click()")
    await pg.wait_for_timeout(500)
    try:
        async with pg.expect_navigation(timeout=20000):
            await pg.evaluate("[...document.querySelectorAll('.sbxp')].find(b=>b.dataset.sbxn==='宣傳期第 2 週').click()")
    except Exception:
        raise Fail("試玩存檔跳不過去")
    await pg.wait_for_function(READY, timeout=90000)
    await pg.evaluate("window.introSkip?.()")
    await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelector('#ttStart').click()")
    await pg.wait_for_timeout(2500)
    await pg.evaluate("document.querySelector('#welc')?.click(); document.querySelectorAll('.cine,.bigev,#cgView').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false); window.showCard=()=>{}")
    fans = await pg.evaluate("""()=>{ const mk=(win,views)=>({win,views,us:{digital:50},rv:{digital:70},rival:{n:'X',song:'Y'},sh:{n:'T'},auto:true}), out=[];
        for(const [win,v] of [[false,100],[false,300],[false,900],[true,400]]){ const f0=S.stats.fans; onShowResult(mk(win,v)); out.push(+(S.stats.fans-f0).toFixed(2)) } return out }""")
    r.bad_if(fans != [1.2, 2.2, 2.5, 8], f"每場打歌漲的粉絲不對(沒拿一位觀看 100/300/900、一位觀看 400 應該是 1.2/2.2/2.5/8 萬,現在是 {fans})")
    aw = await pg.evaluate("""async()=>{ let d=DEBUT_DAY; while(!(dateOf(d).getMonth()===11&&dateOf(d).getDate()===2)) d++; const out=[];
        for(const [w,f] of [[4,500],[5,50],[12,100],[30,419],[30,420]]){ S.stats.awards=[]; S.stats.winsByYear={[dateOf(d).getFullYear()]:w}; S.stats.fans=f; S.awardYear=null; S.day=d; S.min=360;
          window.yearAwards(); out.push((S.stats.awards[0]?.got||[]).length) } return out }""")
    r.bad_if(aw != [1, 2, 3, 3, 4], f"年末頒獎的門檻不對(一位 4/5/12/30/30 次、粉絲 500/50/100/419/420 萬應該拿 1/2/3/3/4 個獎,現在是 {aw};2026-11-25 大賞收緊成一位 30 次+粉絲 420 萬)")
    try:
        async with pg.expect_navigation(timeout=20000):
            await pg.evaluate("window.sandboxExit(false)")
    except Exception:
        raise Fail("結束試玩回不去")
    await pg.wait_for_function(READY, timeout=90000)


# ── 2026-11-25(第九個大腦,健檢 B-02):出道日、年末頒獎、跳年、舊存檔(以前是一次性腳本 hc_flows.py) ──
from datetime import date as _date
_D0 = _date(2016, 1, 13)
_dayof = lambda y, m, d: (_date(y, m, d) - _D0).days
_CLEAN = "document.querySelector('#welc')?.click(); document.querySelectorAll('.cine,.bigev,#cgView').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false)"


async def _enter(r, day, label):
    pg = r.pg
    try:
        async with pg.expect_navigation(timeout=60000):
            await pg.evaluate(f"window.sandboxEnter({day},{json.dumps(label)})")
    except Exception:
        raise Fail(f"試玩存檔跳不到 {label}")
    await pg.wait_for_function(READY, timeout=120000)
    await pg.evaluate("window.introSkip?.()")
    await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelector('#ttStart').click()")
    await pg.wait_for_timeout(3000)
    await pg.evaluate(_CLEAN)
    await pg.wait_for_timeout(400)


async def _leave(r):
    try:
        async with r.pg.expect_navigation(timeout=30000):
            await r.pg.evaluate("window.sandboxExit(false)")
    except Exception:
        raise Fail("結束試玩回不去")
    await r.pg.wait_for_function(READY, timeout=90000)


async def g_debut(r):
    await r.boot(); await r.start()
    await r.pg.evaluate("S.day=40; save(true)")
    dd = await r.pg.evaluate("window.DEBUT_DAY")
    await _enter(r, dd, "出道日")
    st = await r.pg.evaluate("({debuted:!!S.debuted,promo:!!S.promo})")
    r.bad_if(not st["debuted"] or not st["promo"], f"出道日的狀態不對 {st}")
    await r.audit("出道日的地圖")
    await r.pg.evaluate("openPhone()"); await r.pg.wait_for_timeout(600)
    await r.audit("出道日的手機", "#phone")
    await r.pg.evaluate("closePhone()")
    for _ in range(6):
        await r.pg.evaluate("S.min=Math.min(S.min+150,1750); " + _CLEAN)
        await r.pg.wait_for_timeout(900)
    await _leave(r)


_STEP = """async (ci)=>{ const q=s=>document.querySelector(s), out=[]; for(let i=0;i<90;i++){ const v=q('#visit'); if(!v||!v.classList.contains('on')) break;
  const t=q('#vtext')?.textContent||''; if(t&&out[out.length-1]!==t) out.push(t);
  const ch=[...document.querySelectorAll('#vopts .choice')];
  if(ch.length) ch[Math.min(ci,ch.length-1)].click(); else if(q('#leave')){ q('#leave').click(); await new Promise(r=>setTimeout(r,450)); break } else q('#vbox').click();
  await new Promise(r=>setTimeout(r,70)) } return out }"""
_AT = "m=>{ S.min=m; S.slot=slotOfMin(m); assign(); renderAll(); promoDayTick() }"
_PAN = "(document.querySelector('#tvRoom .pd-pan')?.innerText||'').replace(/\\n+/g,' / ')"


async def g_promoday(r):
    """宣傳期跟一整天(2026-12-24):打歌日的電視台待機室、保母車、生放送照節目時間、沒看的那場自動上台;出道日下午接上電視台。"""
    await r.boot(); await r.start()
    pg = r.pg
    await pg.evaluate("S.day=40; save(true)")
    dd = await pg.evaluate("window.DEBUT_DAY")
    await _enter(r, dd + 5, "跟一整天")   # 2017/1/18 週三:CHAMPION LIVE 18:00,晚上簽售會
    await pg.evaluate("RD.speed='instant'")
    P = await pg.evaluate("promoPhases(S.day)")
    r.bad_if(not P or P["live"] != 1080 or not P["ex"] or [x["k"] for x in P["list"]] != ["makeup", "reh", "lunch", "cam", "ready", "live", "after"], f"週三打歌日的流程不對({P})")
    if not P:
        raise Fail("打歌日沒有流程")
    blocks = await pg.evaluate("promoBlocks(S.day).map(b=>b.at+':'+b.n).join('|')")
    r.bad_if("390:出發" not in blocks or "1080:生放送" not in blocks or "簽售會" not in blocks, f"打歌日的作息沒有接上電視台({blocks})")
    # 去程的保母車
    await pg.evaluate(_AT, 400)
    await pg.wait_for_timeout(3200)   # 「今天有打歌」的大字
    await pg.evaluate(_CLEAN)
    r.bad_if("保母車" not in await pg.evaluate("document.querySelector('#pdPill')?.innerText||''"), "早上保母車要出發,左上角沒有提示")
    await r.audit("打歌日早上的地圖")
    await pg.evaluate("document.querySelector('#pdPill')?.click()")
    await pg.wait_for_timeout(900)
    r.bad_if(not await pg.evaluate("document.querySelector('#visit').classList.contains('on')"), "按了保母車的提示沒有上車")
    await r.audit("保母車", "#visit")
    lines = await pg.evaluate(_STEP, 0)
    r.bad_if(len(lines) < 4, f"保母車那一段太短({lines})")
    await pg.wait_for_timeout(900)
    st = await pg.evaluate("({min:Math.round(S.min),room:!!document.querySelector('#tvRoom'),figs:document.querySelectorAll('#tvRoom .pd-f').length,pan:" + _PAN + "})")
    r.bad_if(not st["room"] or abs(st["min"] - P["arrive"]) > 3 or st["figs"] != 5, f"搭完車應該到電視台待機室,五個人都在({st})")
    r.bad_if("妝髮" not in st["pan"] or "打歌準備單" not in st["pan"], f"待機室右邊少了今天的流程或準備單({st['pan']})")
    await pg.wait_for_timeout(2600)   # 扣時間的小字
    await r.audit("電視台待機室", "#tvRoom")
    bgm = json.load(open(os.path.join(WWW, "assets", "bgm", "list.json"), encoding="utf-8"))
    r.bad_if([f for L in bgm.values() for f in L if not os.path.exists(os.path.join(WWW, "assets", "bgm", f))], "背景音樂清單裡有檔案不存在")
    r.bad_if(not bgm.get("stage") or await pg.evaluate("window.BGM_SCENE") != "stage", "電視台待機室沒有換成自己的背景音樂")   # 2026-12-27
    # 點成員:這個階段的一段(15 分);再點一次只有一句(5 分)
    m0 = await pg.evaluate("Math.round(S.min)")
    await pg.evaluate("document.querySelector('#tvRoom .pd-hit[data-m=tr]').click()")
    await pg.wait_for_timeout(800)
    await r.audit("待機室聊天", "#visit")
    lines = await pg.evaluate(_STEP, 1)
    await pg.wait_for_timeout(600)
    m1 = await pg.evaluate("Math.round(S.min)")
    r.bad_if(len(lines) < 4 or not 15 <= m1 - m0 <= 17, f"在待機室找泰梨聊天應該是一整段、花 15 分(台詞 {len(lines)} 句,花了 {m1 - m0} 分)")   # 時鐘照常在走,多一兩分是正常的
    await pg.evaluate("document.querySelector('#tvRoom .pd-hit[data-m=tr]').click()")
    await pg.wait_for_timeout(600)
    lines = await pg.evaluate(_STEP, 0)
    await pg.wait_for_timeout(600)
    m2 = await pg.evaluate("Math.round(S.min)")
    r.bad_if(len(lines) != 1 or not 5 <= m2 - m1 <= 7, f"同一個階段再點她應該只有一句、花 5 分(台詞 {len(lines)} 句,花了 {m2 - m1} 分)")
    # 午餐
    await pg.evaluate(_AT, 700)
    await pg.wait_for_timeout(600)
    r.bad_if(not await pg.evaluate("!!document.querySelector('#tvRoom [data-do=lunch]')"), "午餐時間待機室沒有「一起吃午餐」")
    await r.audit("待機室的午餐時間", "#tvRoom")
    await pg.evaluate("document.querySelector('#tvRoom [data-do=lunch]').click()")
    await pg.wait_for_timeout(800)
    lines = await pg.evaluate(_STEP, 0)
    await pg.wait_for_timeout(600)
    r.bad_if(len(lines) < 5 or not await pg.evaluate("promoDone('lunch')") or await pg.evaluate("!!document.querySelector('#tvRoom [data-do=lunch]')"), "一起吃午餐演完應該記下來,按鈕要收掉")
    # 準備單:生放送前只能確認
    await pg.evaluate("document.querySelector('#tvRoom [data-do=plan]').click()")
    try:
        await pg.wait_for_function(SHOWN, arg="#stageFac", timeout=8000)
    except Exception:
        raise Fail("從待機室打不開打歌準備單")
    await pg.wait_for_timeout(700)
    await pg.evaluate("""()=>{ const g={}; for(const b of document.querySelectorAll('#stageFac .topt')){ if(!b.offsetParent||b.disabled) continue; (g[b.dataset.g]=g[b.dataset.g]||[]).push(b) }
        for(const k in g){ if(!g[k].some(b=>b.classList.contains('on'))) g[k][g[k].length-1].click() } }""")
    await pg.wait_for_timeout(400)
    await pg.evaluate("document.querySelector('#tvOk')?.click()")
    await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('#tvClose')?.click()")
    await pg.wait_for_timeout(700)
    r.bad_if("已確認" not in await pg.evaluate(_PAN), "準備單確認以後,待機室沒有顯示「已確認」")
    # 上台前打氣:全員心情 +5
    await pg.evaluate(_AT, 1030)
    await pg.wait_for_timeout(600)
    mood0 = await pg.evaluate("M.map(m=>S.m[m.id].mood)")
    r.bad_if(not await pg.evaluate("!!document.querySelector('#tvRoom [data-do=huddle]')"), "準備上台的時候沒有「上台前打氣」")
    await pg.evaluate("document.querySelector('#tvRoom [data-do=huddle]')?.click()")
    await pg.wait_for_timeout(800)
    await pg.evaluate(_STEP, 0)
    await pg.wait_for_timeout(900)
    mood1 = await pg.evaluate("M.map(m=>S.m[m.id].mood)")
    r.bad_if(any(b - a != min(5, 100 - a) for a, b in zip(mood0, mood1)), f"上台前打氣應該全員心情 +5({mood0} → {mood1})")
    # 生放送開始:待機室出現「看轉播」;沒看的話一位發表之後自動上台
    await pg.evaluate(_AT, 1082)
    await pg.wait_for_timeout(3000)
    await pg.evaluate(_CLEAN)
    st = await pg.evaluate("({live:!!document.querySelector('#tvRoom [data-do=live]'),figs:document.querySelectorAll('#tvRoom .pd-f').length,note:document.querySelector('#tvRoom .pd-note')?.textContent||''})")
    r.bad_if(not st["live"] or st["figs"] or "上台" not in st["note"], f"生放送中的待機室不對({st})")
    await r.audit("生放送中的待機室", "#tvRoom")
    await pg.evaluate(_AT, 1157)
    await pg.wait_for_timeout(3200)
    await pg.evaluate(_CLEAN)
    st = await pg.evaluate("({min:Math.round(S.min),shown:S.pday?.shown,res:!!S.pday?.res,done:stageDoneToday(),figs:document.querySelectorAll('#tvRoom .pd-f').length,pan:" + _PAN + "})")
    r.bad_if(not st["shown"] or not st["res"] or not st["done"] or st["min"] > 1160 or st["figs"] != 5, f"沒看的那場應該在一位發表之後自動上台,而且不扣時間({st})")
    r.bad_if("今天:" not in st["pan"] or "跟她們上車" not in st["pan"], f"下台後的待機室少了今天的結果或上車的按鈕({st['pan']})")
    await r.audit("下台後的待機室", "#tvRoom")
    # 跟她們上車 → 接著就是簽售會
    await pg.evaluate("document.querySelector('#tvRoom [data-do=\"van:next\"]')?.click()")
    await pg.wait_for_timeout(800)
    await pg.evaluate(_STEP, 0)
    await pg.wait_for_timeout(1600)
    st = await pg.evaluate("({min:Math.round(S.min),room:!!document.querySelector('#tvRoom'),title:document.querySelector('#vtitle')?.textContent||'',on:document.querySelector('#visit').classList.contains('on')})")
    r.bad_if(st["room"] or not st["on"] or "簽售" not in st["title"] or abs(st["min"] - P["ex"]["at"]) > 3, f"跟她們上車以後應該接著到簽售會({st})")
    await pg.evaluate(_STEP, 0)
    await pg.wait_for_timeout(1500)
    await pg.evaluate(_CLEAN)
    # 回程的保母車(手機行程上的按鈕)
    await pg.evaluate("openPhone()")
    await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('#phone .papp[data-app=sched]')?.click()")
    await pg.wait_for_timeout(700)
    await r.audit("打歌日的手機行程", "#phone")
    r.bad_if(not await pg.evaluate("!!document.querySelector('#phone [data-promo-go=\"van:back\"]:not([disabled])')"), "簽售會結束,手機行程上沒有回程保母車的「一起搭車」")
    await pg.evaluate("document.querySelector('#phone [data-promo-go=\"van:back\"]')?.click()")
    await pg.wait_for_timeout(900)
    lines = await pg.evaluate(_STEP, 0)
    await pg.wait_for_timeout(1000)
    st = await pg.evaluate("({min:Math.round(S.min),done:S.promoGo?.done})")
    r.bad_if(len(lines) < 4 or abs(st["min"] - P["back"]) > 3 or not (st["done"] or {}).get("van_back"), f"回程搭完車應該回到宿舍的時間({P['back']}),實際 {st}")
    await _leave(r)
    # 出道日:上午 Showcase,下午進電視台;文字要用下午那一組
    await _enter(r, dd, "跟一整天・出道日")
    await pg.evaluate("RD.speed='instant'")
    P = await pg.evaluate("promoPhases(S.day)")
    blocks = await pg.evaluate("(promoBlocks(S.day)||[]).map(b=>b.at+':'+b.n).join('|')")
    r.bad_if(not P or not P["first"] or P["list"][0]["n"] != "補妝" or "Showcase" not in blocks or f"{P['live'] if P else 0}:生放送" not in blocks, f"出道日下午沒有接上電視台({P} / {blocks})")
    if P:
        await pg.evaluate(_AT, P["arrive"] - 20)
        await pg.wait_for_timeout(3200)
        await pg.evaluate(_CLEAN)
        await pg.evaluate("document.querySelector('#pdPill')?.click()")
        await pg.wait_for_timeout(900)
        lines = await pg.evaluate(_STEP, 0)
        r.bad_if(not lines or "Showcase" not in lines[0], f"出道日去電視台的車上應該演 Showcase 結束那一段({lines[:1]})")
        await pg.wait_for_timeout(900)
        await r.audit("出道日的待機室", "#tvRoom")
        await pg.evaluate("document.querySelector('#tvRoom .pd-hit[data-m=hy]')?.click()")
        await pg.wait_for_timeout(700)
        lines = await pg.evaluate(_STEP, 0)
        r.bad_if(any(k in "".join(lines) for k in ["早安", "早上", "おはよう"]), f"出道日下午在待機室不該出現早上的台詞({lines})")
        await pg.wait_for_timeout(500)
    await _leave(r)
    # 週一沒有打歌:電視台照舊打開待機室(準備單),沒有保母車和轉播
    await _enter(r, dd + 3, "跟一整天・週一")
    st = await pg.evaluate("({ph:promoPhases(S.day),gate:promoLiveGate(),pill:!!document.querySelector('#pdPill')})")
    r.bad_if(st["ph"] or st["gate"] or st["pill"], f"週一沒有打歌,不該出現打歌日的流程({st})")
    await _leave(r)


async def g_awards(r):
    await r.boot(); await r.start()
    await r.pg.evaluate("S.day=40; save(true)")
    await _enter(r, _dayof(2017, 12, 1), "2017 年末")
    pg = r.pg
    await pg.evaluate("S.stats.winsByYear={2017:BALANCE.daesang+1}; S.stats.fans=Math.max(S.stats.fans||0,BALANCE.daesangFans+10); S.day+=1; S.min=360; S.awardYear=2017; window.yearAwards()")
    await pg.wait_for_timeout(2500)
    got = await pg.evaluate("(S.stats.awards||[]).map(a=>(a.got||[]).length)")
    r.bad_if(not got or got[-1] != 4, f"一位和粉絲都過大賞門檻應該拿 4 個獎,現在是 {got}")
    await r.audit("頒獎卡片")
    await pg.evaluate(_CLEAN + "; document.querySelectorAll('#evOk,.cardOk').forEach(b=>b.click()); document.querySelectorAll('#fcOk').forEach(b=>b.click())")
    await pg.wait_for_timeout(500)
    await _leave(r)


async def g_years(r):
    await r.boot(); await r.start()
    await r.pg.evaluate("S.day=40; save(true)")
    await _enter(r, _dayof(2019, 12, 20), "2019 年底")
    await r.audit("2019 年底的地圖")
    await r.pg.evaluate("openPhone()"); await r.pg.wait_for_timeout(600)
    await r.pg.evaluate("document.querySelector('#phone .pchw,#phone [data-app=chart]')?.click()"); await r.pg.wait_for_timeout(800)
    await r.audit("2019 年底的手機", "#phone")
    await r.pg.evaluate("closePhone()")
    await r.pg.evaluate("S.day+=1; S.min=360; window.timelineOnDayStart()")
    await r.pg.wait_for_timeout(1500)
    await _leave(r)


async def g_oldsave(r):
    await r.boot(); await r.start()
    pg = r.pg
    await pg.evaluate("S.day=40; save(true)")
    keys = await pg.evaluate("Object.keys(S)")
    drop = [k for k in ["chart", "pubx", "mem", "memo", "diary", "album", "weekly", "news", "real", "pending", "memx"] if k in keys]
    await pg.evaluate("ks=>{ const s=JSON.parse(localStorage['kpopGame.save']); for(const k of ks) delete s[k]; s.updatedAt=(s.updatedAt||0)+1; localStorage['kpopGame.save']=JSON.stringify(s) }", drop)
    await pg.reload()
    await pg.wait_for_function(READY, timeout=90000)
    await pg.evaluate("window.introSkip?.()"); await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('#ttStart').click()"); await pg.wait_for_timeout(2500)
    await pg.evaluate(_CLEAN)
    for _ in range(4):
        await pg.evaluate("S.min=Math.min(S.min+180,1700); " + _CLEAN)
        await pg.wait_for_timeout(700)
    await pg.evaluate("openPhone()"); await pg.wait_for_timeout(600)
    await r.audit("舊存檔的手機", "#phone")
    await pg.evaluate("closePhone()")
    r.notes.append(f"拿掉的欄位 {drop}")



# ── 2026-11-30(第十個大腦,健檢 B-03):雲端同步(假的 Firestore)與存檔備份 ──
def _fs_mock():
    import time as _t
    from urllib.parse import urlparse, parse_qs, unquote
    M = {"store": {}, "clk": [0], "pre": []}
    def newut():
        M["clk"][0] += 1
        return f"2026-10-26T12:00:00.{M['clk'][0]:06d}Z"
    async def sec(route):
        await route.fulfill(json={"id_token": "T", "refresh_token": "R", "expires_in": "3600"})
    async def fs(route):
        rq = route.request; u = urlparse(rq.url); path = unquote(u.path)[len("/v1/"):]; q = parse_qs(u.query); ST = M["store"]
        if path.endswith(":runQuery"):
            sq = json.loads(rq.post_data)["structuredQuery"]; col = sq["from"][0]["collectionId"]
            since = int(sq["where"]["fieldFilter"]["value"]["integerValue"]); pre = path[:-len(":runQuery")] + "/" + col + "/"
            docs = [d for k, d in ST.items() if k.startswith(pre) and "/" not in k[len(pre):] and int(d["fields"].get("updatedAt", {}).get("integerValue", "0")) > since]
            docs.sort(key=lambda d: (int(d["fields"]["updatedAt"]["integerValue"]), d["name"]))
            if "startAt" in sq:
                v = sq["startAt"]["values"]; key = (int(v[0]["integerValue"]), v[1]["referenceValue"])
                docs = [d for d in docs if (int(d["fields"]["updatedAt"]["integerValue"]), d["name"]) > key]
            if "limit" in sq: docs = docs[:sq["limit"]]
            return await route.fulfill(json=[{"document": d} for d in docs] or [{"readTime": "x"}])
        if rq.method == "GET":
            d = ST.get(path)
            return await route.fulfill(json=d) if d else await route.fulfill(status=404, json={"error": {"code": 404, "status": "NOT_FOUND", "message": "nf"}})
        if rq.method == "PATCH":
            body = json.loads(rq.post_data); p = q.get("currentDocument.updateTime", [None])[0]; cur = ST.get(path)
            if q.get("currentDocument.exists", [""])[0] == "false" and cur:
                return await route.fulfill(status=409, json={"error": {"code": 409, "status": "ALREADY_EXISTS", "message": "exists"}})
            if p is not None and (not cur or cur["updateTime"] != p):
                M["pre"].append(path.split("/")[-1])
                return await route.fulfill(status=400, json={"error": {"code": 400, "status": "FAILED_PRECONDITION", "message": "precondition"}})
            d = {"name": path, "fields": body["fields"], "updateTime": newut()}; ST[path] = d
            return await route.fulfill(json=d)
        await route.fulfill(json={})
    def other(day):   # 另一台裝置存了進度
        k = "projects/p/databases/(default)/documents/users/U/game/state"; d = M["store"][k]; o = json.loads(d["fields"]["json"]["stringValue"])
        o["day"] = day; o["updatedAt"] = int(_t.time() * 1000) + 5000
        M["store"][k] = {"name": d["name"], "fields": {"json": {"stringValue": json.dumps(o)}, "updatedAt": {"integerValue": str(o["updatedAt"])}}, "updateTime": newut()}
    def cloud_day():
        d = M["store"].get("projects/p/databases/(default)/documents/users/U/game/state")
        return json.loads(d["fields"]["json"]["stringValue"])["day"] if d else None
    return M, sec, fs, other, cloud_day


async def g_cloud(r):
    """雲端同步(假的 Firestore):第一次上傳、兩台裝置進度不同時讓你選(選雲端、選這台)、讀雲端前先備份、回到前景自動接上另一台的進度。"""
    M, sec, fs, other, cloud_day = _fs_mock()
    await r.ctx.route("https://securetoken.googleapis.com/**", sec)
    await r.ctx.route("https://firestore.googleapis.com/**", fs)
    await r.ctx.add_init_script("localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}))")
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("(async()=>{ S.day=2; save(true); await pushSave() })()"); await pg.wait_for_timeout(400)
    r.bad_if(cloud_day() != 2, f"第一次上傳後雲端的日子不對({cloud_day()})")
    other(50)
    await pg.evaluate("(async()=>{ S.day=3; save(true); await pushSave() })()"); await pg.wait_for_timeout(600)
    if not await pg.evaluate("!!document.querySelector('#syConf')"):
        raise Fail("另一台裝置進度比較新時,沒有跳出「用哪一份」")
    await r.audit("雲端進度不同的選擇")
    await pg.click('#syConf [data-k="cloud"]'); await pg.wait_for_timeout(900)
    r.bad_if(await pg.evaluate("S.day") != 50, "選「用雲端的」之後,進度沒有換成雲端的")
    bak = await pg.evaluate("(async()=>(await IDB.get('saveBackups')||[]).map(b=>b.day))()")
    r.bad_if(3 not in bak, f"讀雲端前沒有先備份這台的進度({bak})")
    other(60)
    await pg.evaluate("hiddenAt=Date.now()-30000; document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(900)
    r.bad_if(await pg.evaluate("S.day") != 60, "回到前景時沒有接上另一台的進度")
    other(70)
    await pg.evaluate("(async()=>{ S.day=61; save(true); await pushSave() })()"); await pg.wait_for_timeout(600)
    try:
        await pg.click('#syConf [data-k="here"]', timeout=4000)
    except Exception:
        raise Fail("第二次進度不同時沒有跳出選擇")
    await pg.wait_for_timeout(1100)
    r.bad_if(cloud_day() != 61, f"選「用這台的」之後,雲端沒有換成這台的進度({cloud_day()})")
    r.notes.append(f"雲端:上傳、衝突選雲端/選這台、前景接上都正常;備份 {len(bak)} 份")


async def g_usage(r):
    """雲端用量(假的 Firestore):沒到七成不吵;到七成跳一次提示、選單按鈕有「!」,打開雲端用量後消失、不重複提醒;檢查沒在用的舊圖只讀不寫。"""
    _, sec, _, _, _ = _fs_mock()
    writes, H = [], lambda i: f"{i:032x}"
    async def fs(route):
        rq = route.request
        if rq.method != "GET" and ":runQuery" not in rq.url and "/blobs/" in rq.url: writes.append(rq.method + " " + rq.url)
        if rq.method == "GET" and "/blobs?" in rq.url:   # 兩頁:在用的 1、2,沒在用的 3(舊存法,兩塊)、4
            second = "pageToken=" in rq.url
            ids = [H(3) + "-1", H(4)] if second else [H(1), H(2), H(3) + "-0"]
            return await route.fulfill(json={"documents": [{"name": "projects/p/databases/(default)/documents/users/U/blobs/" + i} for i in ids], **({} if second else {"nextPageToken": "x"})})
        if rq.method == "GET": return await route.fulfill(status=404, json={"error": {"code": 404, "status": "NOT_FOUND", "message": "nf"}})
        await route.fulfill(json=[{"readTime": "x"}] if ":runQuery" in rq.url else {"updateTime": "2026-12-26T00:00:00.000001Z"})
    await r.ctx.route("https://securetoken.googleapis.com/**", sec)
    await r.ctx.route("https://firestore.googleapis.com/**", fs)
    await r.ctx.add_init_script("window.USE_WAIT=300;localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}))")
    await r.boot()
    await r.start()
    pg = r.pg
    setup = """async mb=>{ window.USE_WAIT=1e9; useWatch(); ITEMS={'LOOK-T':{code:'LOOK-T',kind:'look',type:'solo',seasons:[],members:{m1:{img:'blob:%s',iq:'blob:%s',sprites:{neutral:'blob:%s'}}}}};
      await IDB.set('blobSizes',{['%s']:mb*1048576/.75/2,['%s']:mb*1048576/.75/2,['%s']:1048576}); await IDB.set('blobsV2',['%s','%s']);
      window.__toasts=[]; const o=toast2; if(!window.__hook){ window.__hook=1; toast2=t=>{ __toasts.push(t); o(t) } }
      localStorage.removeItem('kpopGame.useDay'); window.USE_WAIT=50; useWatch(); await new Promise(k=>setTimeout(k,900));
      return {t:__toasts.filter(x=>x.includes('雲端空間')),b:$('#menuBadge').textContent} }""" % (H(1), H(1), H(2), H(1), H(2), H(3), H(1), H(2))
    a = await pg.evaluate(setup, 300)
    r.bad_if(a["t"] or a["b"], f"才用三成就提醒了({a})")
    a = await pg.evaluate(setup, 760)
    r.bad_if(len(a["t"]) != 1 or "74%" not in a["t"][0] or a["b"] != "!", f"用到七成沒有正確提醒({a})")
    a = await pg.evaluate(setup, 765)
    r.bad_if(a["t"] or a["b"] != "!", f"同一級重複提醒,或還沒看過「!」就消失({a})")
    await pg.evaluate("$('#menuBtn').click()"); await pg.wait_for_timeout(300)
    await pg.evaluate("$('#useBtn').click()"); await pg.wait_for_selector("#unusedGo", timeout=8000)
    r.bad_if(await pg.evaluate("$('#menuBadge').textContent+$('#useBadge').textContent") != "", "看過雲端用量後「!」還在")
    await pg.evaluate("$('#usePanel').scrollIntoView()"); await r.audit("雲端用量")
    await pg.evaluate("$('#unusedGo').click()"); await pg.wait_for_function("$('#unusedGo')?.textContent.includes('再檢查')", timeout=8000)
    u = await pg.evaluate("IDB.get('blobUnused')")
    r.bad_if(u["all"] != 4 or u["n"] != 2 or u["known"] != 1, f"沒在用的舊圖數錯了({u})")
    r.bad_if(bool(writes), f"檢查舊圖時動到雲端的圖片({writes})")
    await pg.evaluate("setDlg.close()")
    r.notes.append("七成提醒一次、看過就消失;舊圖只數不刪")


async def g_oldpics(r):
    """清舊圖(假的 Firestore,備份寫進瀏覽器自己的暫存資料夾):沒備份的不能刪、備份的 ZIP 內容正確、只刪該刪的、額度用完會接著做。"""
    import base64, hashlib, io, zipfile, datetime
    from urllib.parse import unquote, urlparse
    M, sec, fs0, _, _ = _fs_mock()
    ROOT = "projects/p/databases/(default)/documents/users/U/"
    pic = lambda i: bytes([i]) * (3000 + i)
    url = lambda i: "data:image/webp;base64," + base64.b64encode(pic(i)).decode()
    H = {i: hashlib.sha256(url(i).encode()).hexdigest()[:32] for i in range(1, 9)}
    blobs, limit = {}, [99]
    old = "2026-01-01T00:00:00Z"; now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    def new(i, at=old): blobs[H[i]] = ({"m": {"stringValue": "image/webp"}, "b": {"bytesValue": url(i).split(",")[1]}, "n": {"integerValue": "1"}}, at)
    def text(i, bad=False):   # 舊存法:文字,兩塊
        s = url(i); a, b = s[:2000], s[2000:]
        blobs[H[i] + "-0"] = ({"d": {"stringValue": a}, "n": {"integerValue": "2"}}, old)
        if not bad: blobs[H[i] + "-1"] = ({"d": {"stringValue": b}, "n": {"integerValue": "2"}}, old)
    new(1); new(2); text(3); new(4, now); text(5, bad=True); new(6); new(7)   # 1 在用;2、3、6、7 是舊圖;4 剛上傳;5 缺一塊
    async def fs(route):
        rq = route.request; path = unquote(urlparse(rq.url).path)
        if path.endswith("/blobs"):
            return await route.fulfill(json={"documents": [{"name": ROOT + "blobs/" + k, "createTime": v[1]} for k, v in blobs.items()]})
        if "/blobs/" in path:
            k = path.split("/")[-1]
            if rq.method == "DELETE":
                if limit[0] <= 0: return await route.fulfill(status=429, json={"error": {"code": 429, "status": "RESOURCE_EXHAUSTED", "message": "Quota exceeded."}})
                limit[0] -= 1; blobs.pop(k, None); return await route.fulfill(json={})
            if rq.method == "GET" and k in blobs: return await route.fulfill(json={"name": k, "fields": blobs[k][0]})
        await fs0(route)
    def look(*n):   # 雲端的造型用到哪幾張(只放立繪:假的圖解不開,放原圖的話背景做縮圖會記錯誤)
        it = {"code": "LOOK-T", "kind": "look", "type": "solo", "seasons": [], "members": {f"m{j+1}": {"sprites": {"neutral": "blob:" + H[i]}} for j, i in enumerate(n)}}
        M["store"][ROOT + "items/LOOK-T"] = {"name": ROOT + "items/LOOK-T", "fields": {"json": {"stringValue": json.dumps(it)}, "updatedAt": {"integerValue": "1000000"}}, "updateTime": old}
    look(1)
    await r.ctx.route("https://securetoken.googleapis.com/**", sec)
    await r.ctx.route("https://firestore.googleapis.com/**", fs)
    await r.ctx.add_init_script("window.USE_WAIT=1e9;window.showDirectoryPicker=()=>navigator.storage.getDirectory();window.confirm=()=>true;localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}))")
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("$('#menuBtn').click()"); await pg.wait_for_timeout(300)
    await pg.evaluate("$('#useBtn').click()"); await pg.wait_for_selector("#unusedGo", timeout=8000)
    await pg.evaluate("$('#unusedGo').click()")
    await pg.wait_for_selector("#oldBak", state="attached", timeout=8000)
    u = await pg.evaluate("IDB.get('blobUnused')")
    r.bad_if((u["n"], u["fresh"], u["all"]) != (5, 1, 7), f"舊圖數錯了({u})")
    r.bad_if(await pg.evaluate("!!$('#oldDel')"), "還沒備份就可以刪")
    done = lambda w: pg.wait_for_function("w=>$('#oldMsg')?.textContent.startsWith(w)&&!$('#unusedGo').disabled", arg=w, timeout=10000)
    await pg.evaluate("$('#oldBak').click()"); await done("備份完成")
    await pg.evaluate("$('#oldMsg').scrollIntoView({block:'end'})"); await r.audit("清舊圖")
    packs = await pg.evaluate("""(async()=>{ const d=await navigator.storage.getDirectory(), o=[]; for await(const [n,h] of d.entries()) if(n.endsWith('.zip')){ const u=new Uint8Array(await (await h.getFile()).arrayBuffer()); let s=''; for(const x of u) s+=String.fromCharCode(x); o.push(btoa(s)) } return o })()""")
    files = {}
    for p in packs:
        z = zipfile.ZipFile(io.BytesIO(base64.b64decode(p))); files.update({n: z.read(n) for n in z.namelist()})
    r.bad_if(files != {H[i] + ".webp": pic(i) for i in (2, 3, 6, 7)}, f"備份的內容不對({sorted((k[:6], len(v)) for k, v in files.items())})")
    look(1, 6)   # 備份之後,另一台裝置又用回第 6 張
    limit[0] = 2; await pg.evaluate("$('#oldDel').click()"); await done("今天的雲端刪除額度用完了")
    limit[0] = 99; await pg.evaluate("$('#oldDel').click()"); await done("刪除完成")
    left = {k.split("-")[0] for k in blobs}
    r.bad_if(left != {H[i] for i in (1, 4, 5, 6)}, f"刪錯了,雲端剩下 {sorted(i for i in H if H[i] in left)}(應該是 1、4、5、6)")
    await pg.evaluate("setDlg.close()")
    r.notes.append("備份內容相符;只刪備份過又沒人用的")


async def g_gallery(r):
    """公開圖庫(假的圖庫和假的 Firestore):圖庫有就不讀雲端,拿到的內容一模一樣;壞掉的、缺的、連不上的都改讀雲端。"""
    import base64, hashlib
    from urllib.parse import unquote, urlparse
    M, sec, fs0, _, _ = _fs_mock()
    pic = lambda i: bytes([i]) * (3000 + i)
    url = lambda i: "data:image/webp;base64," + base64.b64encode(pic(i)).decode()
    H = {i: hashlib.sha256(url(i).encode()).hexdigest()[:32] for i in range(1, 6)}
    asked, down = [], [False]
    async def fs(route):
        path = unquote(urlparse(route.request.url).path)
        if "/blobs/" in path and route.request.method == "GET":
            k = path.split("/")[-1]; i = next((i for i in H if H[i] == k), 0); asked.append(i)
            return await route.fulfill(json={"name": k, "fields": {"m": {"stringValue": "image/webp"}, "b": {"bytesValue": url(i).split(",")[1]}, "n": {"integerValue": "1"}}})
        await fs0(route)
    async def gal(route):   # 1 正常;2 內容壞掉;3 在目錄裡但檔案不見;4 不在目錄裡
        if down[0]: return await route.abort()
        n = route.request.url.split("/")[-1]; hd = {"access-control-allow-origin": "*"}
        if n == "index.txt": return await route.fulfill(body="".join(f"{H[i]} webp\n" for i in (1, 2, 3, 5)), headers=hd)
        i = next((i for i in H if n == H[i] + ".webp"), 0)
        if i == 3: return await route.fulfill(status=404, headers=hd)
        await route.fulfill(body=pic(i) + (b"x" if i == 2 else b""), headers=hd)
    await r.ctx.route("https://securetoken.googleapis.com/**", sec)
    await r.ctx.route("https://firestore.googleapis.com/**", fs)
    await r.ctx.route("https://yoona19960713-jiyoo.github.io/**", gal)
    await r.ctx.add_init_script("window.USE_WAIT=1e9;localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}))")
    await r.boot()
    await r.start()
    pg = r.pg
    got = await pg.evaluate("async H=>{ const o=[]; for(const h of H) o.push(await getBlob('blob:'+h,true)); return o }", [H[i] for i in (1, 2, 3, 4)])
    r.bad_if(got != [url(i) for i in (1, 2, 3, 4)], "拿到的圖跟原本的不一樣")
    r.bad_if(asked != [2, 3, 4], f"該讀圖庫的還是讀了雲端,或反過來(雲端被讀了 {asked})")
    r.bad_if(await pg.evaluate("h=>IDB.get('blob:'+h)", H[1]) != url(1), "圖庫讀來的圖沒有存在這台")
    n = len(await pg.evaluate(ERRLOG))
    r.bad_if(n != 2, f"圖庫壞掉的兩張應該各記一筆({n})")
    await pg.evaluate("localStorage.removeItem('kpopGame.errlog')")
    down[0] = True   # 圖庫連不上:用上次的目錄,圖改讀雲端
    r.bad_if(await pg.evaluate("async h=>{ GAL=null; return await getBlob('blob:'+h,true) }", H[5]) != url(5), "圖庫連不上時沒有改讀雲端")
    r.bad_if(asked[-1] != 5, "圖庫連不上時沒有改讀雲端")
    await pg.evaluate("localStorage.removeItem('kpopGame.errlog')")
    r.notes.append("圖庫 1 張、改讀雲端 4 張,內容都一樣")


async def g_gallery2(r):
    """圖庫分站、移出雲端、補圖(假的圖庫兩站和假的 Firestore)。"""
    import base64, hashlib
    from urllib.parse import unquote, urlparse
    _, sec, fs0, _, _ = _fs_mock()
    pic = lambda i: bytes([i]) * (1000000 + i if i == 2 else 3000 + i)   # 第 2 張超過 96 萬位元組:雲端分兩塊
    url = lambda i: "data:image/webp;base64," + base64.b64encode(pic(i)).decode()
    H = {i: hashlib.sha256(url(i).encode()).hexdigest()[:32] for i in range(1, 12)}
    ONE, TWO = "k-pop-idol-wardrobe", "k-pop-idol-wardrobe-2"
    idx = lambda L: "".join(f"{H[i]} webp\n" for i in L); safe = lambda L: "".join(H[i] + "\n" for i in L)
    F = {(ONE, "index.txt"): idx(range(1, 9)), (TWO, "index.txt"): idx([9, 10, 11]), (ONE, "sites.txt"): f"{TWO}\nevil/../x\n", (ONE, "safe.txt"): safe(range(1, 9)), (TWO, "safe.txt"): safe([9]), (ONE, "bare.txt"): "", (TWO, "bare.txt"): f"abcdef012345 {H[11]}\n"}
    dele, meta, puts, asked, lost, full = [], {}, [], [], set(), [False]
    async def fs(route):
        rq = route.request; path = unquote(urlparse(rq.url).path); k = path.split("/")[-1]
        if "/meta/galsafe" in path:
            if rq.method == "PATCH": meta.update(json.loads(rq.post_data)["fields"]); return await route.fulfill(json={"fields": meta})
            return await route.fulfill(json={"name": "g", "fields": meta}) if meta else await route.fulfill(status=404, json={"error": {"code": 404, "status": "NOT_FOUND", "message": "nf"}})
        if "/blobs/" in path:
            if rq.method == "DELETE":
                if full[0]: return await route.fulfill(status=429, json={"error": {"code": 429, "status": "RESOURCE_EXHAUSTED", "message": "Quota exceeded."}})
                dele.append(k); return await route.fulfill(json={})
            if rq.method == "PATCH": puts.append(k); return await route.fulfill(json={})
            return await route.fulfill(status=404, json={"error": {"code": 404, "status": "NOT_FOUND", "message": "nf"}})
        await fs0(route)
    def gal(raw):
        async def f(route):
            p = urlparse(route.request.url).path.split("/"); site, rest = (p[2], p[4:]) if raw else (p[1], p[2:]); n = rest[-1]; asked.append((raw, site, n)); hd = {"access-control-allow-origin": "*"}
            if (site, n) in F: return await route.fulfill(body=F[site, n], headers=hd)
            i = next((i for i in H if n == H[i] + ".webp"), 0)
            if not i or site != (TWO if i > 8 else ONE) or (not raw and i in lost): return await route.fulfill(status=404, headers=hd)
            await route.fulfill(body=pic(i), headers=hd)
        return f
    await r.ctx.route("https://securetoken.googleapis.com/**", sec)
    await r.ctx.route("https://firestore.googleapis.com/**", fs)
    await r.ctx.route("https://yoona19960713-jiyoo.github.io/**", gal(False))
    await r.ctx.route("https://raw.githubusercontent.com/**", gal(True))
    await r.ctx.add_init_script("window.USE_WAIT=1e9;localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}));localStorage.setItem('kpopGame.blobV2all','1')")
    await r.boot(); await r.start(); pg = r.pg
    get = "h=>getBlob('blob:'+h,true)"
    r.bad_if(await pg.evaluate(get, H[10]) != url(10), "第二站的圖拿不到")
    r.bad_if(any("evil" in s or ".." in s for _, s, _ in asked), "站名沒有檢查")
    lost.add(3)
    r.bad_if(await pg.evaluate(get, H[3]) != url(3) or (True, ONE, H[3] + ".webp") not in asked, "網頁讀不到時沒有改用另一個網址")
    # 用量:移出前全部算,移出後不算
    use = """async H=>{ ITEMS={'LOOK-T':{code:'LOOK-T',kind:'look',type:'solo',seasons:[],members:{m1:{img:'blob:'+H[0],iq:'blob:'+H[0],sprites:{neutral:'blob:'+H[1]}}}}}; await IDB.set('blobSizes',{[H[0]]:4e6,[H[1]]:8e6}); const U=await usageTotal(); return [U.img.bytes,U.img.away,useRoom(U).solo] }"""
    HH = [H[8], H[9]]; u0 = await pg.evaluate(use, HH)
    # 移出:第 3 張從網頁讀不回來,要停下來,那一組都不能刪
    e = await pg.evaluate("galMove.run(()=>{}).then(()=>'',e=>e.code||String(e))")
    r.bad_if("讀不回來" not in e or dele or meta, f"圖庫讀不回來還是刪了雲端的({e} {dele})")
    lost.clear(); full[0] = True
    R = await pg.evaluate("galMove.run(()=>{})"); r.bad_if(not R["quota"] or R["n"] or meta, f"額度用完時沒有停好({R})")
    await pg.wait_for_timeout(800); full[0] = False; dele.clear()   # 額度用完那一組還在路上的請求先讓它結束(重複刪同一張沒關係)
    await pg.evaluate("$('#menuBtn').click()"); await pg.wait_for_timeout(300)
    await pg.evaluate("$('#useBtn').click()"); await pg.wait_for_selector("#gmGo", timeout=8000)
    r.bad_if("9 張" not in await pg.evaluate("$('#gmGo').textContent"), "可以移出的張數不對")
    await pg.evaluate("$('#gmGo').scrollIntoView()"); await r.audit("移出遊戲雲端")
    await pg.evaluate("$('#gmGo').click()"); await pg.wait_for_function("$('#gmMsg')?.textContent.includes('移出完成')&&!$('#gmGo')", timeout=15000)
    want = sorted([H[i] for i in range(1, 10)] + [H[2] + "-b1"])
    r.bad_if(sorted(dele) != want or dele.index(H[2] + "-b1") > dele.index(H[2]), f"刪的不對({len(dele)})")
    r.bad_if(json.loads(meta["n"]["stringValue"]) != {ONE: 8, TWO: 1}, f"進度沒記好({meta})")
    u1 = await pg.evaluate(use, HH)
    r.bad_if(u0[1] != 0 or u1[1] != 2 or u1[0] != 0 or u0[0] < 8e6 or u1[2] < 1, f"用量沒有扣掉移出的({u0} {u1})")
    n = len(dele); R = await pg.evaluate("galMove.run(()=>{})"); r.bad_if(R["n"] or len(dele) != n, "做完又重複刪")
    # 上傳:圖庫已經有的不再放雲端,沒有的照放
    await pg.evaluate("async a=>{ const up=new Set(); for(const s of a) await blobUpload(await wHash(s),s,up) }", [url(4), url(20)])
    r.bad_if(len(puts) != 1 or H[4] in puts, f"圖庫有的還是上傳了,或新圖沒上傳({puts})")
    # 髮型補圖:清單和圖都從圖庫來
    b = await pg.evaluate("async()=>{ await galBareLoad(); for(let i=0;i<40&&!hairBare({img:'blob:abcdef01234500'});i++) await new Promise(r=>setTimeout(r,100)); const x=await hairBareGet({img:'blob:abcdef01234500'}); return x&&x.size }")
    r.bad_if(b != len(pic(11)), f"補圖沒有從圖庫讀到({b})")
    await pg.evaluate("setDlg.close(); localStorage.removeItem('kpopGame.errlog')")
    r.notes.append("兩站都讀得到、讀不回來就不刪、移出 9 張、用量扣掉、補圖可用")


async def g_update(r):
    """網頁版不再放一份安裝檔(網站上限 1 GB)。App 要開 Releases 的網址;1.0.307 以前的 App 會開舊網址,要能轉過去。"""
    import subprocess, tempfile
    apk = "https://github.com/yoona19960713-jiyoo/K-POP-Idol-Game/releases/download/build-999/KPOP-Game.apk"
    ver = {"version": "1.0.999", "build": 999, "notes": "測試", "apk": apk}
    d = tempfile.mkdtemp(); json.dump(ver, open(os.path.join(d, "version.json"), "w"))
    subprocess.run([sys.executable, os.path.join(os.path.dirname(WWW), "tools", "apk_page.py"), d], check=True, capture_output=True)
    page = open(os.path.join(d, "KPOP-Game.apk", "index.html"), encoding="utf-8").read(); got = []
    async def site(route):
        u = route.request.url
        if "version.json" in u: return await route.fulfill(json=ver, headers={"Access-Control-Allow-Origin": "*"})
        if "KPOP-Game.apk" in u: return await route.fulfill(content_type="text/html", body=page)
        await route.abort()
    async def gh(route): got.append(route.request.url); await route.fulfill(content_type="text/plain", body="ok")
    await r.ctx.route("https://yoona19960713-jiyoo.github.io/**", site)
    await r.ctx.route("https://github.com/**", gh)
    await r.ctx.add_init_script("window.Capacitor={isNativePlatform:()=>true,Plugins:{}}")
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("window.PAGES_URL='https://yoona19960713-jiyoo.github.io/K-POP-Idol-Game/'; window.APP_BUILD=307; window.__o=[]; window.open=u=>{ __o.push(u); return {} }; checkUpdate(true)")
    await pg.wait_for_function("document.querySelector('#updDlg').open", timeout=8000)
    await pg.evaluate("document.querySelector('#updGo').click()"); await pg.wait_for_function("__o.length", timeout=8000)
    o = await pg.evaluate("__o"); r.bad_if(o != [apk], f"「下載新版」開的網址不對({o})")
    q = await r.ctx.new_page()   # 舊版 App 開的網址
    try: await q.goto("https://yoona19960713-jiyoo.github.io/K-POP-Idol-Game/KPOP-Game.apk?v=999")
    except Exception: pass
    for _ in range(50):
        if got: break
        await q.wait_for_timeout(100)
    r.bad_if(not got or got[0] != apk, f"舊的下載網址沒有轉到 Releases({got})"); await q.close()
    r.notes.append("新網址、舊網址都到同一個安裝檔")


async def g_quota(r):
    """雲端每天的免費次數用完(假的 Firestore 回 429):使用者手機遇過「HTTP 429」、衣服的圖出不來。"""
    import base64, hashlib
    from urllib.parse import unquote, urlparse
    M, sec, fs0, _, _ = _fs_mock()
    url = lambda i: "data:image/webp;base64," + base64.b64encode(bytes([i]) * 3000).decode()
    H = {i: hashlib.sha256(url(i).encode()).hexdigest()[:32] for i in range(1, 5)}
    full, seen = [True], []
    async def fs(route):
        rq = route.request; path = unquote(urlparse(rq.url).path); k = path.split("/")[-1]; seen.append((rq.method, k))
        if full[0]:
            e = {"error": {"code": 429, "status": "RESOURCE_EXHAUSTED", "message": "Quota exceeded."}}
            return await route.fulfill(status=429, json=[e] if ":runQuery" in path else e)
        if "/blobs/" in path and rq.method == "GET":
            i = next((i for i in H if H[i] == k), 0)
            return await route.fulfill(json={"name": k, "fields": {"m": {"stringValue": "image/webp"}, "b": {"bytesValue": url(i).split(",")[1]}, "n": {"integerValue": "1"}}})
        await fs0(route)
    await r.ctx.route("https://securetoken.googleapis.com/**", sec)
    await r.ctx.route("https://firestore.googleapis.com/**", fs)
    await r.ctx.route("https://yoona19960713-jiyoo.github.io/**", lambda route: route.abort())
    await r.ctx.add_init_script("window.USE_WAIT=1e9;localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}))")
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("window.__t=[]; { const o=toast2; toast2=t=>{ __t.push(t); o(t) } } ITEMS={'LOOK-T':{code:'LOOK-T',kind:'look',type:'solo',seasons:[],members:{}}}; localStorage.setItem('kpopGame.itemsFmt','2'); quotaSaid=''")
    seen.clear(); await pg.evaluate("syncAll(true)")
    t = await pg.evaluate("__t")
    r.bad_if(len(t) != 1 or "免費次數用完" not in t[0] or "後會恢復" not in t[0] or "429" in t[0], f"用完時的說明不清楚({t})")
    r.bad_if(await pg.evaluate("Object.keys(ITEMS).join()") != "LOOK-T", "用完時衣服清單不見了")
    r.bad_if(any(m != "GET" and ":runQuery" not in k for m, k in seen), f"用完時還寫了雲端({seen})")
    await pg.evaluate("quotaAt=0; __t.length=0"); seen.clear()
    got = await pg.evaluate("async H=>{ const o=[]; for(const h of H) o.push(await getBlob('blob:'+h,true)); return o }", [H[1], H[2], H[3]])
    t = await pg.evaluate("__t")
    r.bad_if(got != ["", "", ""] or len(seen) != 1, f"用完後還一直向雲端要圖({len(seen)} 次)")
    r.bad_if(len(t) != 1 or "衣服都還在" not in t[0], f"圖出不來時沒有說明,或重複說({t})")
    full[0] = False   # 恢復
    r.bad_if(await pg.evaluate("h=>{ quotaAt=Date.now()-601000; return getBlob('blob:'+h,true) }", H[1]) != url(1), "恢復後讀不到圖")
    a = await pg.evaluate("()=>{ __t.length=0; OPS={d:opDay(),r:34000,w:0,x:0}; opWarn(); OPS.r=35500; opWarn(); opWarn(); OPS.r=45100; opWarn(); return __t }")
    r.bad_if(len(a) != 2 or "71%" not in a[0] or "90%" not in a[1], f"快用完的提醒不對({a})")
    seen.clear()   # 換掉的圖:這台知道是新格式,直接刪
    await pg.evaluate("async ([h,s])=>{ await IDB.set('blob:'+h,s); await IDB.set('blobsV2',[h]); await dropBlobs(new Set([h]),true) }", [H[4], url(4)])
    r.bad_if([x for x in seen if x[1].startswith(H[4])] != [("DELETE", H[4])], f"刪換掉的圖時多讀了雲端({seen})")
    r.bad_if(await pg.evaluate("h=>IDB.get('blob:'+h)", H[4]) is not None, "換掉的圖還留在這台")
    await pg.evaluate("localStorage.removeItem('kpopGame.errlog')")   # 同步失敗會記一筆,是正常的
    r.notes.append("說明清楚、清單不動、不重試、恢復後照常")


async def g_safe(r):
    """存檔安全(2026-12-26 健檢):以前會弄丟進度、或讓遊戲停住的情況。每一種都開一個乾淨的瀏覽器。"""
    K = "projects/p/databases/(default)/documents/users/U/"
    AUTH = "localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}));"
    ASK = "!!document.querySelector('#syConf')"
    PUSH = "d=>(async()=>{ S.day=d; save(true); await pushSave() })()"

    async def new(auth=True):
        x = Run(r.b, r.base, r.vw, r.vh, r.name); await x.open(); m = _fs_mock()
        await x.ctx.route("https://securetoken.googleapis.com/**", m[1]); await x.ctx.route("https://firestore.googleapis.com/**", m[2])
        if auth: await x.ctx.add_init_script(AUTH)
        await x.boot(); await x.start(); return x, x.pg, m

    async def done(x):   # 這幾種是故意弄壞的,只看程式錯誤,不看遊戲的錯誤紀錄
        r.problems += ["程式錯誤:" + e[:200] for e in dict.fromkeys(x.jserr)]; await x.ctx.close()

    async def newdevice():
        x, pg, m = await new(False); st = m[0]["store"]
        o = json.loads(await pg.evaluate("JSON.stringify(S)")); o["day"] = 200; o["updatedAt"] = 1000
        rel = json.loads(await pg.evaluate("JSON.stringify(SONGS_API.R)")); rel["name"] = "雲端的專輯"
        for k, v in (("game", o), ("songs", {"release": rel, "avatars": {}})):
            st[K + k + "/state"] = {"name": K + k + "/state", "fields": {"json": {"stringValue": json.dumps(v)}, "updatedAt": {"integerValue": "1000"}}, "updateTime": "2026-10-26T12:00:00.000000Z"}
        async def signin(route): await route.fulfill(json={"localId": "U", "email": "a@b.c", "refreshToken": "R", "idToken": "T", "expiresIn": "3600"})
        await x.ctx.route("https://identitytoolkit.googleapis.com/**", signin)
        await pg.evaluate("S.day=1; save(true); openFac('planning')"); await pg.wait_for_timeout(900)
        await pg.evaluate("document.querySelector('#sfClose')?.click(); localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'})); $('#signIn').click()")
        try: await pg.wait_for_function(ASK, timeout=30000)
        except Exception: pass
        await pg.wait_for_timeout(300)
        r.bad_if(m[4]() != 200 or not await pg.evaluate(ASK), f"新裝置先玩再登入,雲端第 200 天的進度沒有保住、或沒有問要用哪一份({m[4]()})")
        r.bad_if(await pg.evaluate("SONGS_API.R.name") != "雲端的專輯" or json.loads(st[K + "songs/state"]["fields"]["json"]["stringValue"])["release"]["name"] != "雲端的專輯", "新裝置打開過企劃室再登入,雲端的歌曲企劃被空白的蓋掉")
        await done(x)

    async def corrupt():
        x, pg, m = await new(); await pg.evaluate(PUSH, 88)
        await pg.goto(x.base + "/manifest.webmanifest"); await pg.evaluate("localStorage.setItem('kpopGame.save','{\"v\":3,\"da')")
        await x.boot()
        try: await pg.wait_for_function("S.day===88", timeout=20000)
        except Exception: pass
        r.bad_if(await pg.evaluate("S.day") != 88 or m[4]() != 88, f"本機存檔壞掉重開,沒有接回雲端的進度(雲端 {m[4]()})"); await done(x)

    async def upload():   # 送到了但回覆不見;兩份幾乎同時送
        x, pg, m = await new(); await pg.evaluate(PUSH, 5); fs, mode = m[2], ["lost"]
        async def f2(route):
            if route.request.method != "PATCH" or "game/state" not in route.request.url or not mode: return await fs(route)
            how = mode.pop()
            class Fake:
                request = route.request
                async def fulfill(self, **k):
                    if how == "lost": return await route.abort()
                    await asyncio.sleep(1); await route.fulfill(**k)
            await fs(Fake())
        await x.ctx.route("https://firestore.googleapis.com/**", f2)
        await pg.evaluate(PUSH, 6); await pg.evaluate(PUSH, 7)
        r.bad_if(m[4]() != 7 or await pg.evaluate(ASK), f"上傳後沒收到回覆,被當成另一台裝置(雲端 {m[4]()})")
        mode.append("slow"); await pg.evaluate("S.day=8; save(true); pushSave(); setTimeout(()=>{ S.day=9; save(true); pushSave() },200)"); await pg.wait_for_timeout(2600)
        r.bad_if(m[4]() != 9 or await pg.evaluate(ASK), f"同一台連續上傳兩次,被當成另一台裝置(雲端 {m[4]()})")
        await pg.evaluate("Storage.prototype.setItem=()=>{ throw new DOMException('full','QuotaExceededError') }; syTok=null"); await pg.evaluate(PUSH, 10); await pg.evaluate(PUSH, 11)
        r.bad_if(m[4]() != 11 or await pg.evaluate(ASK), f"本機空間滿的時候,雲端同步跟著壞掉({m[4]()})"); await done(x)

    async def local():   # 兩個分頁、重新開始、同一天的備份
        x, a, m = await new(False); await a.evaluate("S.day=1; save(true)")
        b = await x.ctx.new_page(); await b.goto(x.base + "/index.html"); await b.wait_for_function(READY, timeout=60000); await b.evaluate("S.day=9; save(true)"); await b.wait_for_timeout(300)
        r.bad_if(not await a.evaluate("!!document.querySelector('#otherTab')"), "開了第二個分頁,舊的分頁沒有停下來")
        await x.audit("另一個分頁的提示"); r.problems += x.problems
        # 衣櫃:舊分頁把立繪、生圖跑完存檔時,不能蓋掉新分頁剛改的造型
        await b.evaluate("(async()=>{ ITEMS={B1:{code:'B1',kind:'look',name:'新分頁'}}; await IDB.set('items',ITEMS); await IDB.set('pending',{'B1@m1':{code:'B1'}}) })()")
        v = await a.evaluate("(async()=>{ const it={code:'A1',kind:'look',name:'舊分頁'}; ITEMS={OLD:{code:'OLD'}}; await saveDoc('items',it); PENDING['A1@m1']={code:'A1'}; await localPut('pending',PENDING,['A1@m1']); return [Object.keys(await IDB.get('items')).sort().join(),Object.keys(await IDB.get('pending')).sort().join()] })()")
        r.bad_if(v != ["A1,B1", "A1@m1,B1@m1"], f"舊分頁把新分頁的衣櫃蓋掉了({v})")
        await b.close(); await a.evaluate("save(true); saveT()")
        r.bad_if(await a.evaluate("JSON.parse(localStorage.getItem(KEY)).day") != 9, "舊分頁把新分頁的進度蓋掉了")
        await a.evaluate("document.querySelector('#otherTab button').click()"); await a.wait_for_timeout(1200); await a.wait_for_function(READY, timeout=60000)
        r.bad_if(await a.evaluate("S.day") != 9, "按「在這裡繼續」沒有接上最新的進度")
        await a.evaluate("(async()=>{ S.day=3; S.slot=1; S.min=600; save(true); await backupTick(JSON.stringify(S),true,'測'); S.slot=3; S.min=1250; save(true); saveT(); await renderBak(); const L=await IDB.get('saveBackups'); document.querySelector('[data-bak=\"'+L.findIndex(b=>b.why==='測')+'\"]').click() })()")
        await a.wait_for_timeout(1500); await a.wait_for_function(READY, timeout=60000)
        n = await a.evaluate("S.min"); r.bad_if(n > 605, f"回到同一天較早的備份,時間卻被往前跳({n})")
        await a.evaluate("window.__old=1; S.day=120; save(true); $('#resetBtn').click()"); await a.wait_for_function("!window.__old&&" + READY, timeout=60000)   # 要重新載入,相機、小卡的上一輪資料才會清掉
        v = await a.evaluate("(async()=>[S.day,(await IDB.get('saveBackups')||[]).map(b=>b.day)])()")
        r.bad_if(v[0] != 0 or 120 not in v[1], f"從第一天重新開始,沒有先備份原本的進度({v})"); await done(x)

    async def clock():   # 一個小功能一直出錯,時間照樣走;數值不會一直加
        x, pg, _ = await new(False)
        await pg.evaluate("window.nightTick=window.growthOnSlotEnd=()=>{ throw new Error('故意弄壞') }; S.slot=1; S.min=SLOTS[1].to-1; window.__s=S.m.ys.stress"); await pg.wait_for_timeout(2600)
        v = await pg.evaluate("[S.slot,S.m.ys.stress-__s]"); r.bad_if(v[0] != 2 or v[1] > 8, f"一個小功能出錯,遊戲時間就停住了({v})")
        await x.ctx.close()
        c = await r.b.new_context(timezone_id="Asia/Taipei"); await c.route(lambda u: not u.startswith(r.base), lambda q: q.abort()); pg = await c.new_page()
        await pg.goto(r.base + "/index.html"); await pg.wait_for_function(READY, timeout=60000)
        v = await pg.evaluate("(()=>{ const D=(y,m,d)=>Math.round((new Date(y,m,d)-dateOf(0))/864e5), on=(s,e,n)=>{ for(let i=s;i<=e;i++) if(stageRivalsAt(i)[0].n===n) return true; return false }; return [ymdOf(dateOf(D(2016,7,1))),on(D(2016,5,1),D(2016,6,31),'CARAT NOIR'),on(D(2017,1,1),D(2017,3,1),'PRISM 9')] })()")
        r.bad_if(v[0] != "2016-08-01" or v[1] or v[2], f"台灣時區的日期差一天({v})"); await c.close()

    await asyncio.gather(newdevice(), corrupt(), upload(), local(), clock())
    r.notes.append("新裝置登入、壞檔、斷線、兩個分頁、重新開始、備份時間、小功能出錯、空間滿、時區都對")


async def g_docs(r):
    """歌曲企劃和待機室(2026-12-26):資料比較舊的裝置不能蓋掉另一台剛改好的;兩邊都改過用較新的、另一份留備份;頭像不會被清掉;存檔備份連這兩項一起回去。"""
    K = "projects/p/databases/(default)/documents/users/U/"
    AUTH = "localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}));"
    NAME = "n=>{ SONGS_API.R.name=n; SONGS_API.save() }"
    KEPT = "(async()=>((await IDB.get('docBackups'))||[]).map(b=>{ const o=JSON.parse(b.json); return b.k==='songs'?o.name:'wins'+o.wins }))()"

    async def new(auth=True):
        x = Run(r.b, r.base, r.vw, r.vh, r.name); await x.open(); m = _fs_mock()
        await x.ctx.route("https://securetoken.googleapis.com/**", m[1]); await x.ctx.route("https://firestore.googleapis.com/**", m[2])
        if auth: await x.ctx.add_init_script(AUTH)
        await x.boot(); await x.start(); return x, x.pg, m[0]["store"], m

    async def done(x): r.problems += ["程式錯誤:" + e[:200] for e in dict.fromkeys(x.jserr)]; await x.ctx.close()

    def cloud(st, k): d = st.get(K + k + "/state"); return json.loads(d["fields"]["json"]["stringValue"]) if d else {}

    async def until(f, sec=12):   # 上傳是改完 4 秒後才送
        for _ in range(int(sec * 5)):
            if f(): return True
            await asyncio.sleep(.2)
        return False

    def other(st, k, at, **kw):   # 另一台裝置改過
        d = st[K + k + "/state"]; o = cloud(st, k); (o["release"] if k == "songs" else o).update(kw)
        if k == "songs": o["avatars"] = {"ys": "頭像"}
        st[K + k + "/state"] = {"name": d["name"], "fields": {"json": {"stringValue": json.dumps(o)}, "updatedAt": {"integerValue": str(int(at))}}, "updateTime": f"2026-10-27T12:00:00.{int(at) % 1000000:06d}Z"}

    async def stale():
        x, pg, st, _ = await new(); await pg.evaluate(NAME, "舊名字")
        if not await until(lambda: cloud(st, "songs").get("release", {}).get("name") == "舊名字"): r.problems.append("改了專輯名字,沒有上傳"); return await done(x)
        now = await pg.evaluate("Date.now()"); other(st, "songs", now + 100, name="另一台剛改的")
        await pg.evaluate("SONGS_API.R.month=1; openFac('planning')"); await pg.wait_for_timeout(5500)   # 打開企劃室會自動把年月改成出道月
        v = [cloud(st, "songs")["release"]["name"], await pg.evaluate("SONGS_API.R.name")]
        r.bad_if(v != ["另一台剛改的"] * 2, f"只是打開企劃室,就把另一台剛改好的歌曲企劃蓋掉({v})")
        # 兩邊都改過:這台較新 → 用這台的,雲端那份留備份
        now = await pg.evaluate("Date.now()"); other(st, "songs", now - 60000, name="另一台早一點改的"); await pg.evaluate(NAME, "這台後來改的")
        ok = await until(lambda: cloud(st, "songs")["release"]["name"] == "這台後來改的"); await pg.wait_for_timeout(300); kept = await pg.evaluate(KEPT)
        r.bad_if(not ok or "另一台早一點改的" not in kept, f"兩台都改過歌曲企劃時,沒有用較新的、或另一份沒有留備份({kept})")
        # 雲端較新 → 用雲端的,這台那份留備份
        await pg.evaluate(NAME, "這台先改的"); now = await pg.evaluate("Date.now()"); other(st, "songs", now + 50000, name="另一台後來改的")
        ok = await until(lambda: False, 5.5); v = [cloud(st, "songs")["release"]["name"], await pg.evaluate("SONGS_API.R.name")]; kept = await pg.evaluate(KEPT)
        r.bad_if(v != ["另一台後來改的"] * 2 or "這台先改的" not in kept, f"雲端的歌曲企劃較新時,被這台蓋掉、或這台的沒有留備份({v} {kept})")
        await done(x)

    async def room():   # 待機室;順便看頭像
        x, pg, st, m = await new(); await pg.evaluate("stageMoodAdd('ys',-1)"); await pg.evaluate(NAME, "A")
        if not await until(lambda: cloud(st, "stage") and cloud(st, "songs")): r.problems.append("待機室或歌曲企劃沒有上傳"); return await done(x)
        n = await pg.evaluate("Date.now()"); await pg.evaluate("stageMoodAdd('ys',-1)"); other(st, "stage", n + 50000, wins=7); await pg.wait_for_timeout(5500)
        v = [cloud(st, "stage").get("wins"), await pg.evaluate("JSON.parse(localStorage.getItem('kpopGame.stage')).wins")]
        r.bad_if(v != [7, 7], f"待機室的資料把另一台較新的蓋掉了({v})")
        other(st, "songs", n, name="A"); block = [True]   # 開機時雲端連不上,之後才通:頭像還沒讀到就不能上傳
        async def f2(route): return await (route.abort() if block else m[2](route))
        await x.ctx.route("https://firestore.googleapis.com/**", f2); await x.boot(); await pg.wait_for_timeout(800); block.clear(); await pg.evaluate(NAME, "B")
        ok = await until(lambda: cloud(st, "songs")["release"]["name"] == "B")
        r.bad_if(not ok or cloud(st, "songs").get("avatars") != {"ys": "頭像"}, f"開機時連不上雲端,之後改歌曲企劃會把頭像清掉({cloud(st, 'songs').get('avatars')})"); await done(x)

    async def restore():
        x, pg, st, _ = await new(False); ST = "w=>{ const o=JSON.parse(DOCS.stage.json()); o.wins=w; return DOCS.stage.restore(JSON.stringify(o)) }"
        await pg.evaluate(NAME, "備份時的"); await pg.evaluate(ST, 3); await pg.evaluate("(async()=>{ S.day=5; save(true); await backupTick(JSON.stringify(S),true,'測') })()")
        await pg.evaluate(NAME, "後來的"); await pg.evaluate(ST, 9); await pg.evaluate("S.day=8; save(true)")
        async def click(js):
            async with pg.expect_navigation(timeout=20000): await pg.evaluate("(async()=>{ await renderBak(); " + js + " })()")
            await pg.wait_for_function(READY, timeout=60000)
        SEE = "[S.day,SONGS_API.R.name,JSON.parse(DOCS.stage.json()).wins]"
        await click("const L=await IDB.get('saveBackups'); setTimeout(()=>document.querySelector('[data-bak=\"'+L.findIndex(b=>b.why==='測')+'\"]').click(),50)")
        v = await pg.evaluate(SEE); r.bad_if(v != [5, "備份時的", 3], f"回到備份,歌曲企劃或待機室沒有跟著回去({v})")
        await click("const L=await IDB.get('docBackups'); const i=L.findIndex(b=>b.k==='songs'&&JSON.parse(b.json).name==='後來的'); setTimeout(()=>document.querySelector('[data-doc=\"'+i+'\"]').click(),50)")
        v = await pg.evaluate(SEE); r.bad_if(v != [5, "後來的", 3], f"只換回歌曲企劃不對,應該只換歌曲企劃、進度不變({v})")
        await pg.evaluate("$('#menuBtn').click(); renderBak()"); await pg.wait_for_timeout(400); await x.audit("存檔備份的清單"); r.problems += x.problems; await done(x)

    await asyncio.gather(stale(), room(), restore())
    r.notes.append("舊裝置不蓋新的、兩邊都改用較新的、頭像、備份與還原都對")


async def g_backup(r):
    """存檔備份:手動備份 → 進度往前 → 從選單「存檔備份」回到那一份(回去前會先另外備份目前的進度)。"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("(async()=>{ S.day=30; save(true); await backupTick(JSON.stringify(S),true,'自動檢查') })()"); await pg.wait_for_timeout(300)
    await pg.evaluate("S.day=45; save(true)"); await pg.wait_for_timeout(300)
    i = await pg.evaluate("(async()=>{ await renderBak(); const L=await IDB.get('saveBackups')||[]; return L.findIndex(b=>b.day===30) })()")
    if i is None or i < 0:
        raise Fail("備份清單裡找不到剛剛的備份")
    try:
        async with pg.expect_navigation(timeout=20000):
            await pg.evaluate(f"document.querySelector('#bakList [data-bak=\"{i}\"]').click()")
    except Exception:
        raise Fail("按「回到這份備份」沒有反應")
    await pg.wait_for_function(READY, timeout=90000)
    d = await pg.evaluate("S.day")
    r.bad_if(d != 30, f"回到備份後日子不對({d})")
    days = await pg.evaluate("(async()=>(await IDB.get('saveBackups')||[]).map(b=>b.day))()")
    r.bad_if(45 not in days, f"回到備份前沒有先備份目前的進度({days})")
    r.notes.append("備份與回到備份正常")


async def g_olddev(r):
    """2026-12-23:很久沒開的裝置第一次開新版:自動用字修正不能把雲端的新版本蓋回舊文字、不能改狀態;排隊很久的舊內容也不能蓋掉新的。"""
    M, sec, fs, other, cloud_day = _fs_mock()
    await r.ctx.route("https://securetoken.googleapis.com/**", sec)
    await r.ctx.route("https://firestore.googleapis.com/**", fs)
    base = "projects/p/databases/(default)/documents/users/U/"
    T = 1766000000000
    def it(code, text, up, **k):
        return {"code": code, "type": "chat", "k": "閒聊", "member": "ys", "stage": "信任", "at": "practice", "sl": [2], "who": ["ys"], "status": "ok", "createdAt": 1, "updatedAt": up, "nodes": {"start": {"L": [["ys", text, "smile"]], "end": True}}, **k}
    OLD, NEW = "舊版這個屏幕", "修訂版,很好。"
    cloud = [it("ci-rev", NEW, T + 9000), it("demo-ys-1", NEW, T + 9000), it("ci-same", OLD, T), it("ci-queue", NEW, T + 9000)]
    def put(path, o, up):
        M["clk"][0] += 1
        M["store"][base + path] = {"name": base + path, "fields": {"json": {"stringValue": json.dumps(o, ensure_ascii=False)}, "updatedAt": {"integerValue": str(up)}}, "updateTime": f"2026-10-26T12:00:00.{M['clk'][0]:06d}Z"}
    put("scriptpacks/p0001", {"v": 1, "items": {x["code"]: x for x in cloud if x["code"] != "ci-queue"}, "del": {}}, T + 9500)
    put("scripts2/ci-queue", cloud[3], T + 9000)
    put("meta/scriptPacks", {"state": "done", "by": "x", "at": T, "packs": 1}, T)
    await r.boot()
    pg = r.pg
    local = {x["code"]: {**x, "updatedAt": T, "nodes": {"start": {"L": [["ys", OLD, "smile"]], "end": True}}} for x in cloud}
    await pg.evaluate("""async ([L,q])=>{ await IDB.set('scriptsAll',L); await IDB.set('scripts',L); await IDB.set('spOut',{'ci-queue':q}); await IDB.set('spIdx',{});
      for(const k of ['kpopScripts.renamed','kpopScripts.textfix','kpopGame.sp.packCur','kpopGame.sp.looseCur','kpopGame.pull.scriptsAll','kpopGame.sp.mode']) localStorage.removeItem(k);
      localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'})); localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'})) }""", [local, {**local["ci-queue"], "updatedAt": T + 5}])
    await r.boot()
    await pg.evaluate("scriptsPull()"); await pg.wait_for_timeout(800); await pg.evaluate("scriptsPull()"); await pg.wait_for_timeout(500)
    def cl(code):
        best = None
        for k, d in M["store"].items():
            if "/scriptpacks/" in k: x = json.loads(d["fields"]["json"]["stringValue"])["items"].get(code)
            elif k.endswith("/scripts2/" + code): x = json.loads(d["fields"]["json"]["stringValue"])
            else: continue
            if x and (not best or x["updatedAt"] > best["updatedAt"]): best = x
        return best or {}
    here = await pg.evaluate("Object.fromEntries(libItems().map(x=>[x.code,x]))")
    for name, get in (("雲端", cl), ("這台", lambda c: here.get(c, {}))):
        for c in ("ci-rev", "demo-ys-1", "ci-queue"):
            x = get(c); t = json.dumps(x, ensure_ascii=False)
            r.bad_if(NEW not in t, f"{name}的 {c} 被舊文字蓋掉了")
            r.bad_if(x.get("status") != "ok", f"{name}的 {c} 狀態被改成 {x.get('status')}")
        r.bad_if("屏幕" in json.dumps(get("ci-same"), ensure_ascii=False), f"{name}的舊用字沒有修好")
    r.bad_if(await pg.evaluate("(async()=>Object.keys(await IDB.get('spOut')||{}).length)()") != 0, "待上傳區沒有清空")
    r.notes.append("舊裝置第一次開:新版本、狀態都保住,舊用字照樣修好")


async def g_import(r):
    """2026-12-23:選單「匯入劇情更新」一次匯入幾百個片段(分批修訂檔):要快、遊戲裡馬上看得到;沒登入時全部留在待上傳區,登入後全部上傳。"""
    M, sec, fs, other, cloud_day = _fs_mock()
    await r.ctx.route("https://securetoken.googleapis.com/**", sec)
    await r.ctx.route("https://firestore.googleapis.com/**", fs)
    await r.boot()
    await r.start()
    pg = r.pg; n = 300
    f = [{"code": f"ci-imp-{i}", "type": "chat", "k": "閒聊", "member": "ys", "stage": "信任", "at": "practice", "sl": [2], "who": ["ys"], "status": "ok",
          "nodes": {"start": {"l": [["ys", "smile", f"測試第 {i} 段。" + "練習" * 60]], "end": True}}} for i in range(n)]
    await pg.evaluate("window.confirm=()=>true; localStorage.setItem('kpopGame.sp.mode','packs'); openMaker()"); await pg.wait_for_timeout(500)
    if not await pg.evaluate("!!document.querySelector('#setDlg #mkImport')&&!!document.querySelector('#mkImportF')"):
        raise Fail("選單找不到「匯入劇情更新」")
    await pg.evaluate("document.querySelector('[data-mt=lib]').click()")
    r.bad_if(not await pg.evaluate("!!document.querySelector('#mkExport')"), "製作者模式找不到「匯出全部片段」")
    r.bad_if(await pg.evaluate("/請 Gemini|AI 修訂|自動生產|手動產生/.test(document.querySelector('#makerFac').textContent)"), "製作者模式還看得到已經拿掉的 Gemini 寫稿功能")
    up = {"name": "a.json", "mimeType": "application/json", "buffer": json.dumps({"app": "kpop-scripts", "items": f}, ensure_ascii=False).encode()}
    t = time.time(); await pg.set_input_files("#mkImportF", up)
    q = "(async()=>Object.keys(await IDB.get('spOut')||{}).filter(k=>k.startsWith('ci-imp-')).length)()"
    while time.time() - t < 30 and await pg.evaluate(q) < n:
        await pg.wait_for_timeout(100)
    dt = time.time() - t; got = await pg.evaluate(q); inn = await pg.evaluate("Object.keys(SCRIPTS).filter(k=>k.startsWith('ci-imp-')).length")
    r.bad_if(got != n or inn != n, f"匯入 {n} 段:待上傳 {got}、遊戲裡 {inn}")
    r.bad_if(dt > 15, f"匯入 {n} 段花了 {dt:.1f} 秒,太慢")
    await pg.evaluate("localStorage.setItem('kpopSync.cfg',JSON.stringify({apiKey:'k',projectId:'p'}));localStorage.setItem('kpopSync.auth',JSON.stringify({uid:'U',email:'a@b.c',refreshToken:'R'}))")
    await pg.set_input_files("#mkImportF", []); await pg.set_input_files("#mkImportF", up)
    up_n = lambda: sum("/scripts2/ci-imp-" in k for k in M["store"])
    t = time.time()
    while time.time() - t < 30 and (up_n() < n or await pg.evaluate(q)):
        await pg.wait_for_timeout(200)
    r.bad_if(up_n() != n, f"登入後只上傳了 {up_n()}/{n} 段")
    r.bad_if(await pg.evaluate(q) != 0, "上傳完,待上傳區沒有清空")
    r.notes.append(f"匯入 {n} 段 {dt:.1f} 秒,登入後全部上傳")


async def g_fit(r):
    """2026-12-23:文字對得上現場(fit.js):寫廚房的片段在她房間演時換背景、演完換回;月評的說法照日期;深夜、下雪的只在對的時候;
    沒看過的優先、看過的隔三週;短句不重複;中秋不下雨、對話時是夜空;手機訊息照樣收得到。"""
    await r.boot()
    await r.start()
    pg = r.pg
    o = await pg.evaluate("""(()=>{ const out={}, mk=(code,sc,x={})=>SCRIPTS[code]=slimSnip({code,type:'chat',k:'閒聊',member:'hr',stage:'',at:'dorm',sl:[],who:['hr'],sc,status:'ok',nodes:{start:{L:[['hr','明天月評一定沒問題!','smile']],C:[{t:'拍拍她的肩膀「加油。」',s:'鼓勵',r:[]}]}},...x});
      for(const k of Object.keys(SCRIPTS)) delete SCRIPTS[k];
      mk('ci-a','深夜的宿舍廚房裡,她對著冰箱發呆。'); mk('ci-b','外面下雪的客廳,她貼著窗戶。'); window.scriptsRev=(window.scriptsRev||0)+1;
      const at=(d,m)=>{ S.day=d; S.min=m; S.slot=SLOTS.findIndex(x=>m<x.to); S.whereKey=''; S.where={}; assign(); S.where.hr='bed_hr' };
      at(5,1110); out.early=SNFIT.ok(SCRIPTS['ci-a']); at(5,1400); out.late=SNFIT.ok(SCRIPTS['ci-a']); out.snow=SNFIT.ok(SCRIPTS['ci-b'])===(wxNow()==='snow');
      out.w=[5,14,16].map(d=>{ S.day=d; return SNFIT.words('明天月評一定沒問題') });
      at(5,1400); S.entered=['bed_hr']; RD.speed='instant'; visit('bed_hr'); D=null; play(SCRIPTS['ci-a'],menu,'talk'); out.title=$('#vtitle').textContent; out.bg=$('#vbg').style.backgroundImage;
      const L=[]; let g=0; while(D&&g++<20){ const c=document.querySelector('#vopts .choice'); if(c){ L.push(c.firstChild.textContent); c.click() } else step() } out.ch=L; out.back=$('#vtitle').textContent;
      out.cool=[1,20,21].map(n=>{ S.seen['ci-a']=S.day-n; return coolOk(SCRIPTS['ci-a']) }); S.seen['ci-a']=1; out.fresh=Array.from({length:30},()=>pickW([SCRIPTS['ci-a'],SCRIPTS['ci-b']]).code).every(c=>c==='ci-b');
      const T=Array.from({length:12},()=>demoSnip('hr').nodes.start.L[0][1]); out.small=new Set(T).size; out.moon=weatherOf(mileDays.chuseok);
      V=null; D=null; document.querySelector('#visit').classList.remove('on'); pausers.delete('visit'); phoneSay('hr',[['hr','明天月評加油!','smile']]); out.msg=S.phone.threads.hr.slice(-1)[0].t; return out })()""")
    r.bad_if(o["early"] or not o["late"] or not o["snow"], f"寫深夜、下雪的片段演的時間不對({o['early']},{o['late']},{o['snow']})")
    r.bad_if(o["w"] != ["下週的月評一定沒問題", "這週的月評一定沒問題", "明天月評一定沒問題"], f"月評的說法不對({o['w']})")
    r.bad_if(o["title"] != "廚房" or "kitchen" not in o["bg"] or o["back"] != "河嵐的房間", f"背景沒有跟著劇情換({o['title']},{o['back']})")
    r.bad_if(o["ch"] != ["(拍拍她的肩膀。)「加油。」"], f"動作選項沒有加括號({o['ch']})")
    r.bad_if(o["cool"] != [False, False, True] or not o["fresh"], f"看過的太快又演,或沒有先演沒看過的({o['cool']},{o['fresh']})")
    r.bad_if(o["small"] < 12, f"短句太快重複(12 次只有 {o['small']} 句)")
    r.bad_if(o["moon"] != "clear" or "月評" not in o["msg"], f"中秋天氣或手機訊息不對({o['moon']},{o['msg']})")
    r.notes.append("背景、月評說法、時段天氣、冷卻、短句都對")


async def g_pairstage(r):
    """2026-12-25:雙人長對話要兩位成員都到片段標示的關係階段(或更深)才演;成員之間、群組聊天、你不在場時照舊不限。"""
    await r.boot()
    await r.start()
    pg = r.pg
    o = await pg.evaluate("""(()=>{ const keep=window.stageOfXp, mk=(type,stage)=>({code:'ci-'+type,type,stage,member:'',pair:'ys-tr',who:['ys','tr'],at:'practice',sl:[],status:'ok',nodes:{start:{L:[['ys','今天也辛苦了。','smile']],C:[]}}});
      const t=(sn,ys,tr)=>{ window.stageOfXp=id=>({ys,tr})[id]||'戒備'; return stageOk(sn) }, P=mk('pairlong','夥伴'), out={};
      out.early=[t(P,'戒備','戒備'),t(P,'信任','信任'),t(P,'夥伴','信任'),t(P,'信任','心動')];
      out.ok=[t(P,'夥伴','夥伴'),t(P,'夥伴','心動'),t(P,'戀人','親密'),t(P,'多人親密','多人親密')];
      out.free=[t(mk('pairlong',''),'戒備','戒備'),t(mk('pairlong','*'),'戒備','戒備'),...['between','group','away'].map(k=>t(mk(k,'夥伴'),'戒備','戒備'))];
      SCRIPTS['ci-pairlong']=slimSnip(P); window.scriptsRev=(window.scriptsRev||0)+1;
      const has=st=>{ window.stageOfXp=()=>st; return pool({sp:'practice',room:'practice',slot:2,present:['ys','tr'],types:ENTRY}).some(x=>x.code==='ci-pairlong') };
      out.pool=[has('戒備'),has('夥伴')]; delete SCRIPTS['ci-pairlong']; window.stageOfXp=keep; return out })()""")
    r.bad_if(any(o["early"]), f"雙人長對話在關係還沒到時就會演({o['early']})")
    r.bad_if(not all(o["ok"]), f"兩位都到了,雙人長對話卻不演({o['ok']})")
    r.bad_if(not all(o["free"]), f"沒標階段的雙人長對話,或其他多人片段被擋住了({o['free']})")
    r.bad_if(o["pool"] != [False, True], f"走進房間時挑片段的結果不對({o['pool']})")
    r.notes.append("雙人長對話等兩位都到階段才演,其他多人片段不變")


async def g_concertdress(r):
    """2026-12-26:首場演唱會和「自動」造型的演唱會,每首歌(連安可)五個人都有衣服;開場、安可、季節各挑對的造型。"""
    await r.boot()
    await r.start()
    o = await r.pg.evaluate("""(()=>{ const keep=WMEM; if(!Object.keys(WMEM||{}).length) WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id]));
      const added=[], hist=S.promoHist, mk=(code,name,occasion,seasons,tags=[],concept='')=>{ added.push(code);
        ITEMS[code]={kind:'look',type:'group',code,name,occasion,seasons,tags,concept,members:Object.fromEntries(Object.keys(WMEM).map(k=>[k,{sprites:{neutral:'x'}}]))} };
      const off=Object.values(ITEMS).filter(l=>/演唱會|打歌舞台/.test(l.occasion)&&!l.deleted); off.forEach(l=>l.deleted=true);
      const at=m=>{ let d=400; while(dateOf(d).getMonth()+1!==m) d++; return d }, run=(d,more={})=>concertDress({day:d,venue:'hall',title:'CI',first:true,...more}).map(x=>[...new Set(Object.values(x.looks))].join('+'));
      S.promoHist=[{title:'CI-1',tracks:[]},{title:'CI-2',tracks:[]}]; const out={};
      out.none=run(at(1)); mk('CI-S','打歌','打歌舞台',[]); out.stage=run(at(1));
      mk('CI-F','水炸彈・CI','演唱會',['夏']); out.fest=[run(at(1)),run(at(7))];
      mk('CI-M','開場','演唱會',[]); out.main=[run(at(1)),run(at(7))]; out.pick=run(at(7),{look:'CI-F'});
      mk('CI-E','CI 安可','演唱會',[]); out.enc=run(at(1));
      mk('CI-L','後段','演唱會',[],['後半場']); out.late=run(at(1),{solo:1}); out.lateList=run(at(1),{solo:1,first:false,list:['A','B','C','D'],solos:['tr','he']}); out.lateMain=run(at(1),{look:'CI-L'});
      delete ITEMS['CI-L'].members[Object.keys(ITEMS['CI-L'].members)[0]].sprites; out.latePart=run(at(1),{solo:1}); delete ITEMS['CI-L']; delete ITEMS['CI-M'];
      mk('CI-L','後段','演唱會',[],['後半場']); out.lateOnly=run(at(1));
      added.forEach(c=>delete ITEMS[c]); off.forEach(l=>delete l.deleted); S.promoHist=hist; WMEM=keep; return out })()""")
    n = len(o["none"])
    r.bad_if(n < 3, f"首場演唱會的歌單太短({o['none']})")
    r.bad_if(o["stage"] != ["CI-S"] * n, f"沒有演唱會造型時,台上沒有穿打歌服({o['stage']})")
    r.bad_if(o["fest"] != [["CI-S"] * n, ["CI-F"] * n], f"水炸彈造型的季節不對({o['fest']})")
    r.bad_if(o["main"] != [["CI-M"] * n] * 2, f"自動挑的演唱會造型不對({o['main']})")
    r.bad_if(o["pick"] != ["CI-F"] * n, f"玩家指定的演唱會造型沒有穿上({o['pick']})")
    r.bad_if(o["enc"] != ["CI-M"] * (n - 1) + ["CI-E"], f"安可沒有換上安可的造型({o['enc']})")
    # 標籤有「後半場」的造型:第一段 MC 之後才換上;玩家指定它就整場穿;有人還沒做好立繪就先不換;只剩它的時候拿來開場
    r.bad_if(o["late"] != ["CI-M"] * 2 + ["CI-L"] * (len(o["late"]) - 3) + ["CI-E"], f"演唱會後半場沒有換上後半場的造型({o['late']})")
    r.bad_if(o["lateList"] != ["CI-M"] * 2 + ["CI-L"] * 4 + ["CI-E"], f"自己排的歌單,後半場的造型不對({o['lateList']})")
    r.bad_if(o["lateMain"] != ["CI-L"] * (n - 1) + ["CI-E"], f"指定後半場那套時沒有整場穿({o['lateMain']})")
    r.bad_if("CI-L" in "".join(o["latePart"]), f"有人還沒做好立繪就換上後半場的造型({o['latePart']})")
    r.bad_if(o["lateOnly"][0] != "CI-L", f"只有後半場的造型時,開場沒有衣服穿({o['lateOnly']})")
    r.notes.append("首場與「自動」演唱會從開場到安可,五個人都有衣服;後半場換得到後半場的造型")
    p = await r.pg.evaluate("""(()=>{ const off=Object.values(ITEMS).filter(l=>l.occasion==='打歌舞台'&&!l.deleted), keep=WMEM; off.forEach(l=>l.deleted=true); if(!Object.keys(WMEM||{}).length) WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id]));
      const mk=(code,album,sweet,lively,fancy)=>{ ITEMS[code]={kind:'look',type:'group',code,name:code,occasion:'打歌舞台',album,attrs:{sweet,pure:0,lively,fancy,retro:0},members:Object.fromEntries(Object.keys(WMEM).map(k=>[k,{}]))} };
      mk('CI-DARK','a1',2,0,-1); mk('CI-SWEET','',-2,-1,-1); mk('CI-COOL','',-1,-2,1);
      const f=(mood,alb)=>[...new Set(M.map(m=>stageAutoLook(m.id,mood,alb)))].join('+'), out=[f('自信','a1'),f('甜蜜','a1'),f('甜蜜','a9'),f('清涼','a9'),f('自信','a9')];
      ITEMS['CI-SWEET'].tags=['迪斯可']; ITEMS['CI-COOL'].tags=['嘻哈']; const g=(mood,genre)=>[...new Set(M.map(m=>stageAutoLook(m.id,mood,'a9',genre)))].join('+'); out.push(g('自信','disco'),g('自信','trap'),g('悲傷','disco'),g('自信','synthpop')); ITEMS['CI-COOL'].tags=['City Pop']; out.push(g('自信','citypop'),g('自信','disco'));
      ['CI-DARK','CI-SWEET','CI-COOL'].forEach(c=>delete ITEMS[c]); off.forEach(l=>delete l.deleted); WMEM=keep; return out })()""")
    r.bad_if(p != ["CI-DARK", "CI-DARK", "CI-SWEET", "CI-COOL", "CI-DARK", "CI-SWEET", "CI-COOL", "CI-DARK", "CI-DARK", "CI-COOL", "CI-SWEET"], f"自動挑的打歌服跟曲風不合({p})")


async def g_occasion(r):
    """2026-12-26:節日服、機場服、頒獎典禮服在對應的日子自動換上;出國行程、機場與典禮的場景會演、會存、中途離開不重演。"""
    await r.boot(); await r.start()
    pg = r.pg
    o = await pg.evaluate("""(()=>{ if(!Object.keys(WMEM||{}).length) WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id]));
      Object.values(ITEMS).filter(l=>/節日|機場|頒獎典禮/.test(l.occasion)).forEach(l=>l.deleted=true);
      const mk=(code,name,occasion,seasons=[],tags=[])=>{ ITEMS[code]={kind:'look',type:'group',code,name,occasion,seasons,tags,concept:'',members:Object.fromEntries(Object.keys(WMEM).map(k=>[k,{sprites:{neutral:'x'}}]))} };
      mk('CI-X','聖誕夜・CI','節日',['冬'],['聖誕']); mk('CI-B','生日・CI','節日',[],['生日']); mk('CI-Y1','出道一週年・CI','節日',['冬'],['週年']); mk('CI-Y2','出道週年派對・CI','節日',['冬'],['週年']); mk('CI-A1','機場・冬','機場',['冬']); mk('CI-A2','機場・夏','機場',['夏']); mk('CI-G1','新人・CI','頒獎典禮'); mk('CI-G2','年末・CI','頒獎典禮');
      window.ciDay=(y,m,d)=>Math.round((new Date(y,m-1,d)-dateOf(0))/864e5); const D=ciDay, out={}; S.debuted=true; S.groupName='NOVA'; S.trips=[]; S.promo=null; S.concertNext=null; S.sick=null;
      const all=f=>[...new Set(M.map(f))].join('+');
      out.fest=[all(m=>OCC.festLook(m.id,'dorm',D(2016,12,24),1200)),all(m=>OCC.festLook(m.id,'dorm',D(2016,12,10),1200))];
      out.anniv=[2018,2019,2020,2021].map(y=>all(m=>OCC.festLook(m.id,'dorm',D(y,1,13),1200)));
      const b=M[0], bd=(()=>{ for(let d=D(2017,1,20);d<D(2018,1,20);d++) if(M.some(m=>OCC.festLook(m.id,'dorm',d,1200)==='CI-B')) return M.filter(m=>OCC.festLook(m.id,'dorm',d,1200)==='CI-B').length })(); out.bday=bd;
      S.day=D(2017,11,28); OCC.planTrips(); out.trip=S.trips.map(t=>[t.k,t.city,t.from-D(2017,12,1),t.to-t.from]);
      out.air=all(m=>OCC.airLook(m.id,D(2017,12,1))); out.gala=[all(m=>OCC.galaLook(m.id,'awards',D(2017,12,2))),all(m=>OCC.galaLook(m.id,'fest',D(2017,12,31)))];
      S.trips=[]; S.tourN=0; S.promo={start:D(2017,1,13),kind:'debut',title:'CI',release:'',tracks:[],n:1,settled:true}; S.day=D(2017,2,12); OCC.planTrips(); out.tour=S.trips.map(t=>[t.k,t.to-t.from,t.from-S.promo.start>=33]);
      S.trips=[]; S.tourN=undefined; S.promo=null; S.day=D(2020,11,28); OCC.planTrips(); out.stay=S.trips.length;
      return out })()""")
    r.bad_if(o["fest"] != ["CI-X", ""], f"聖誕夜沒有換節日服,或平常日也換了({o['fest']})")
    r.bad_if(o["anniv"] != ["CI-Y1", "CI-Y2", "CI-Y2", "CI-Y2"], f"出道週年那天的衣服不對(第一年穿一週年那套,之後穿別的){o['anniv']}")
    r.bad_if(o["bday"] != 1, f"生日那天應該只有壽星換生日的衣服(現在 {o['bday']} 位)")
    r.bad_if(o["trip"] != [["awards", "香港", 0, 2]], f"十二月頒獎典禮的出國行程不對({o['trip']})")
    r.bad_if(o["air"] != "CI-A1", f"十二月的機場沒有穿冬天的機場服({o['air']})")
    r.bad_if(o["gala"] != ["CI-G1", "CI-G2"], f"出道那年的頒獎典禮、年末舞台穿錯({o['gala']})")
    r.bad_if(o["tour"] != [["tour", 1, True]], f"宣傳期結束後沒有排海外行程({o['tour']})")
    r.bad_if(o["stay"] != 0, "2020 年底不該出國")
    # 2026-12-26:標籤「雨天」的外出服只在下雨天穿(多半會穿);幫她挑明天的衣服時,明天會下雨才有得選
    w = await pg.evaluate("""(()=>{ const off=Object.values(ITEMS).filter(l=>/^日常(・外出)?$/.test(l.occasion)&&!l.deleted); off.forEach(l=>l.deleted=true);
      const mk=(code,tags)=>{ ITEMS[code]={kind:'look',type:'group',code,name:code,occasion:'日常・外出',seasons:[],tags,concept:'',members:Object.fromEntries(Object.keys(WMEM).map(k=>[k,{sprites:{neutral:'x'}}]))} };
      const day=S.day, wear=S.wear, worn=S.worn, pick=S.wearPick; S.wearPick={}; S.worn={}; mk('CI-DRY',[]); mk('CI-DRY2',[]); mk('CI-WET',['雨天']);
      const n={dry:0,dryBad:0,rain:0,wet:0,none:0}; for(let d=ciDay(2017,3,1);d<ciDay(2017,9,1);d++){ S.day=d; ensureWear(); const rain=weatherOf(d)==='rain';
        for(const m of M){ const c=wearNow(m.id,'外出',S.slot,''); if(!c) n.none++; else if(rain){ n.rain++; n.wet+=c==='CI-WET' } else { n.dry++; n.dryBad+=c==='CI-WET' } } }
      delete ITEMS['CI-WET']; delete ITEMS['CI-DRY2']; delete ITEMS['CI-DRY']; mk('CI-WET',['雨天']); let sunny=0; for(let d=ciDay(2017,3,1);d<ciDay(2017,4,1);d++){ S.day=d; ensureWear(true); if(weatherOf(d)!=='rain') sunny+=M.filter(m=>S.wear.m[m.id].外出).length }
      delete ITEMS['CI-WET']; off.forEach(l=>delete l.deleted); S.day=day; S.wear=wear; S.worn=worn; S.wearPick=pick; n.sunny=sunny; return n })()""")
    r.bad_if(w["dryBad"] or w["sunny"], f"沒下雨卻穿了雨天的外出服({w})")
    r.bad_if(w["none"] or not .5 < w["wet"] / max(1, w["rain"]) <= 1, f"下雨天換上雨天外出服的比例不對({w})")
    r.notes.append(f"下雨天 {w['wet']}/{w['rain']} 次穿雨天的外出服,晴天 0 次")
    # 場景:出發 → 典禮(看完,出結果卡片)→ 年末舞台(中途離開,卡片照出、不重演)
    go = """([y,m,d,min,trip])=>{ document.querySelectorAll('.bigev,#cgView').forEach(e=>e.remove()); S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])); S.day=ciDay(y,m,d); S.min=min; S.slot=slotOfMin(min);
      S.stats=S.stats||{fans:300,wins:12,firstWin:true,awards:[]}; S.stats.winsByYear={2017:12}; S.stats.fans=300; S.trips=trip?[{k:'awards',y:2017,from:ciDay(2017,12,1),to:ciDay(2017,12,3),city:'香港',...(m===12&&d>1?{out:1}:{})}]:[]; S.whereKey=''; assign(); for(const k of [...pausers]) setPause(k,false) }"""
    clear = "if(!V){ document.querySelectorAll('.bigev,#cgView').forEach(e=>e.remove()); for(const k of [...pausers]) setPause(k,false) }"
    async def scene(args, room, label):
        await pg.evaluate(go, args)
        for i in range(60):
            if await pg.evaluate("V&&V.room") == room:
                break
            if i % 5 == 4:
                await pg.evaluate(clear)
            await pg.wait_for_timeout(300)
        else:
            raise Fail(f"{label}的場景沒有開始({await pg.evaluate('S.day+[S.min,[...pausers]].join()')})")
        await pg.wait_for_timeout(900)
        await r.audit(label, "#visit")
    async def leave():
        await pg.evaluate("document.querySelector('#vback').click()")
        await pg.wait_for_timeout(1500)
    await scene([2017, 12, 1, 598, True], "airport", "機場出發")
    await leave()
    r.bad_if(not await pg.evaluate("S.trips[0]&&S.trips[0].out"), "機場送行中途離開後,沒有記成出發了(會一直重演)")
    await scene([2017, 12, 2, 1138, True], "gala", "頒獎典禮")
    await leave()
    a = await pg.evaluate("[S.awardYear,(S.stats.awards||[]).filter(a=>a.y===2017).length,!!document.querySelector('.bigev')]")
    r.bad_if(a != [2017, 1, True], f"頒獎典禮之後的結果卡片不對({a})")
    await scene([2017, 12, 31, 1348, False], "gala", "年末舞台")
    await leave()
    r.bad_if(await pg.evaluate("S.festYear") != 2017, "年末舞台沒有記成演過了")
    r.notes.append("節日、機場、頒獎服照日子換上;出發、典禮、年末舞台都演得到")


async def g_simfix(r):
    """2026-12-25 模擬整年遊玩後修的:出道日上午十點的過場與卡片(舊存檔不重播)、出道與一位不演月評的事件、
    走進房間的描寫(每個時段都有、出道前不寫粉絲與打歌服)、活動場景的時段、「你不在場時」先收成一則。"""
    await r.boot(); await r.start()
    pg = r.pg
    o = await pg.evaluate("""(()=>{ const out={}, ev=(code,sc)=>SCRIPTS[code]=slimSnip({code,type:'event',ev:'first_win',member:'ys',who:M.map(m=>m.id),sc,status:'ok',nodes:{start:{L:[['ys','太好了!','laugh']],C:[]}}});
      for(const k of Object.keys(SCRIPTS)) if(SCRIPTS[k].ev==='first_win') delete SCRIPTS[k];
      ev('ci-e1','月評全 A 的評分表。'); window.scriptsRev=(window.scriptsRev||0)+1; out.bad=eventSnip('first_win',null); ev('ci-e2','安可結束的後台。'); window.scriptsRev++; out.good=eventSnip('first_win',null)?.code; delete SCRIPTS['ci-e1']; delete SCRIPTS['ci-e2']; window.scriptsRev++;
      for(const k of Object.keys(SCRIPTS)) if(SCRIPTS[k].ev==='debut') delete SCRIPTS[k]; window.scriptsRev++; out.deb0=eventLines('debut','內建');
      SCRIPTS['ci-d1']=slimSnip({code:'ci-d1',type:'event',ev:'debut',member:'ys',who:M.map(m=>m.id),sc:'出道 Showcase 的後台。',status:'ok',nodes:{start:{L:M.map(m=>[m.id,m.id==='ys'?'代表,我們站上舞台了。':'嗯!','smile']),C:[]}}}); window.scriptsRev++;
      const cold={code:'ci-c',type:'chat',sc:'客廳的暖氣開得很足。',nodes:{start:{L:[]}}}, dd=S.day; S.day=200; out.cold=[SNFIT.ok(cold)]; S.day=20; out.cold.push(SNFIT.ok(cold)); S.day=dd;
      const win={code:'ci-w',type:'msg',season:'冬',sc:'玄關。',nodes:{start:{L:[['','圍著厚圍巾的自拍。']]}}}; S.day=214; out.sea=[SNFIT.ok(win)]; S.day=20; out.sea.push(SNFIT.ok(win)); S.day=dd;
      for(const k of Object.keys(SCRIPTS)) if(SCRIPTS[k].type==='act'&&(SCRIPTS[k].act==='dance'||SCRIPTS[k].act==='river')) delete SCRIPTS[k];
      SCRIPTS['ci-a1']=slimSnip({code:'ci-a1',type:'act',act:'dance',member:'ys',who:['ys'],period:'練習生期',stage:'',status:'ok',sc:'練習室。',nodes:{start:{L:[['ys','下次月評前再練一次。','smile']],C:[]}}}); window.scriptsRev++;
      { const d1=S.day, pk=(d,k,id,rm)=>{ S.day=d; const p=actPickInfo(k,id,rm,false); return p?[p.code,/出道/.test(p.text)]:null }, D=window.DEBUT_DAY;
        out.act=[pk(100,'dance','ys','practice'),pk(D+30,'dance','ys','practice'),pk(100,'river','hr','river'),pk(D+30,'river','hr','river'),pk(D+30,'roof','hr','roof'),pk(D+30,'ys_fangirl','ys','bed_ys')]; S.day=d1; delete SCRIPTS['ci-a1']; window.scriptsRev++ }
      { const d1=S.day, en=S.entered; S.entered=[]; const p=PLACES.find(p=>who(p.id).length); out.away=[!!p];
        if(p){ for(const k of Object.keys(SCRIPTS)) if(SCRIPTS[k].type==='away') delete SCRIPTS[k]; const id=who(p.id)[0].id;
          SCRIPTS['ci-aw']=slimSnip({code:'ci-aw',type:'away',at:p.sp,who:[id],period:'練習生期',status:'ok',sc:'',nodes:{start:{L:[[id,'CI不在場','smile']]}}}); window.scriptsRev++;
          for(const d of [100,window.DEBUT_DAY+30]){ S.day=d; delete S.seen['ci-aw']; out.away.push(absentReports(()=>0).some(t=>t.includes('CI不在場'))) } delete SCRIPTS['ci-aw']; delete S.seen['ci-aw']; window.scriptsRev++ }
        S.day=d1; S.entered=en }
      const pr=S.promo; S.promo={start:window.DEBUT_DAY}; out.wk=[0,5,6,9,11,12].map(i=>promoWeekOfIdx(i)); S.promo=pr;
      const sc=(d,m,t)=>{ const a=S.day,b=S.min; S.day=d; S.min=m; const o=SNFIT.scene(t); S.day=a; S.min=b; return o };
      out.when=[sc(118,748,'週日中午的街角咖啡廳。'),sc(123,748,'週日中午的街角咖啡廳。'),sc(300,1150,'週日晚上九點的宿舍客廳。'),sc(300,1270,'晚上九點的宿舍客廳。'),sc(300,1520,'凌晨一點的廚房。'),sc(300,755,'週三中午十二點半的轉角咖啡廳。')];
      const d0=S.day, s0=S.slot, deb=S.debuted; out.miss=[]; out.fan=[];
      for(const [d,b] of [[10,false],[180,false],[400,true]]){ S.day=d; S.debuted=b; for(const p of PLACES){ if(p.dest||p.facOnly||p.owner) continue; for(const sl of p.open){ S.slot=sl; for(let i=0;i<12;i++){ const a=roomLine(p.id), e=p.id==='office'?'-':roomEmpty(p.id); if(!a||!e){ out.miss.push(d+p.id+sl); break } if(!b&&/粉絲|打歌/.test(a+e)) out.fan.push(a+e) } } } }
      S.day=d0; S.slot=s0; S.debuted=deb;
      S.absent=['<b>練習室</b>:一','<b>廚房</b>:二','<b>客廳</b>:三']; S.newsSeen=null; renderNews(); const n=document.querySelector('#news'), vis=()=>[...n.querySelectorAll('p')].filter(p=>p.offsetHeight).length;
      out.news=[vis()]; document.querySelector('#newsAll').click(); out.news.push(vis()); document.querySelector('#newsX').click(); return out })()""")
    r.bad_if(o["bad"] is not None or o["good"] != "ci-e2", f"第一個一位的事件挑錯({o['bad']},{o['good']})")
    r.bad_if(o["miss"] or o["fan"], f"房間的描寫有缺,或出道前寫到粉絲、打歌服({o['miss'][:5]},{o['fan'][:3]})")
    r.bad_if(o["sea"] != [False, True], f"標了冬天的訊息在八月也會收到({o['sea']})")
    r.bad_if(o["wk"] != [1, 1, 1, 2, 2, 2], f"待機室上面寫的第幾週,跟宣傳期的算法不一樣({o['wk']})")
    r.bad_if(o["act"][0] != ["ci-a1", False] or not o["act"][1] or o["act"][1][0] != "fbact-dance-ys", f"標了練習生期的活動劇情,出道前要演、出道後不演(改演內建的)({o['act'][:2]})")
    r.bad_if(not o["act"][2] or not o["act"][2][1] or any(not x or x[1] for x in o["act"][3:]), f"內建的活動劇情在出道後還在說「等出道」({o['act'][2:]})")
    r.bad_if(o["away"] != [True, True, False], f"標了練習生期的「你不在場時」,出道前要出現、出道後不出現({o['away']})")
    r.bad_if(o["cold"] != [False, True], f"寫暖氣的片段在夏天也演({o['cold']})")
    r.bad_if(o["when"] != ["中午的街角咖啡廳。", "週日中午的街角咖啡廳。", "晚上的宿舍客廳。", "晚上九點的宿舍客廳。", "凌晨一點的廚房。", "中午十二點半的轉角咖啡廳。"], f"場景的星期、幾點沒有照現在的時間({o['when']})")
    r.bad_if(o["news"] != [1, 3], f"「你不在場時」收合不對({o['news']})")
    await pg.evaluate("(()=>{ S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])); delete S.mile.debut_day; S.groupName='NOVA'; delete (S.cgEx||{}).g_debut; S.day=window.DEBUT_DAY; S.min=590; S.slot=slotOfMin(590); S.debuted=false; S.whereKey=''; window.timelineOnDayStart(); assign(); renderAll() })()")
    await pg.wait_for_timeout(1500)
    r.bad_if(await pg.evaluate("!!document.querySelector('.bigev,.cine')"), "出道的過場或卡片在十點以前就跳出來")
    await pg.evaluate("S.min=601; mileTick()")
    try:
        await pg.wait_for_selector(".cine", timeout=20000)
        await pg.wait_for_timeout(1500)
        await pg.evaluate("document.querySelector('.cine').click(); document.querySelector('.cn-skip').click()")
        await pg.wait_for_selector("#bigOk", timeout=8000)
    except Exception:
        raise Fail("出道日的過場或卡片沒有出現")
    r.bad_if(o["deb0"] != "內建", f"內容庫沒有出道的劇本時,應該演內建的({o['deb0']})")
    r.bad_if("我們站上舞台了" not in await pg.evaluate("document.querySelector('.bigev').innerText"), "內容庫有出道的劇本,出道卡片卻沒有演")
    await r.audit("出道卡片", ".bigev")
    await pg.evaluate("document.querySelector('#bigOk').click()"); await pg.wait_for_timeout(1200)
    t = await pg.evaluate("document.querySelector('.bigev:not(.out) .bigcard')?.innerText||''")   # 2026-12-29:出道卡片之後接「這一年」的回顧
    r.bad_if("這一年" not in t or "全團默契" not in t, f"出道卡片之後沒有接這一年的回顧「{t[:60]}」")
    await r.audit("這一年的回顧", ".bigev:not(.out)")
    await pg.evaluate("document.querySelector('.bigev:not(.out) .cardOk').click()"); await pg.wait_for_timeout(1200)
    r.bad_if(await pg.evaluate("S.mile.debut_day") is None, "出道日演完沒有記下來")
    r.bad_if(await pg.evaluate("(()=>{ delete S.mile.debut_day; S.cgEx=S.cgEx||{}; S.cgEx.g_debut=S.day; mileTick(); return !!document.querySelector('.cine') })()"), "已經看過出道的舊存檔又播一次")
    r.notes.append("出道過場、事件挑選、房間描寫、不在場卡片都對")


async def g_sched(r):
    """2026-12-26:作息表裡偶爾的試裝、拍攝(上午兩人、午休全員;避開外出課、評估、月評、週日),辦公室「請她過來」的地點與種類。"""
    await r.boot(); await r.start()
    pg = r.pg
    o = await pg.evaluate("""(()=>{ const out={am:0,noon:0,days:0,bad:[]}, W=DAILY.SCHED.wk, A=W.find(b=>b.n==='個人課'), N=W.find(b=>b.n==='午餐'), d0=S.day, m0=S.min, s0=S.slot; let amDay=null, noonDay=null;
      for(let d=0;d<366;d++){ const wd=dateOf(d).getDay(); if(wd===0||window.mileHoliday?.(d)) continue; out.days++; const a=schedRare(A,d), n=schedRare(N,d);
        if(a){ out.am++; if(amDay==null&&d>20) amDay=d; if(a.ids.length!==2||a.ids.includes('he')||(a.ids.includes('hy')&&[1,3,5].includes(wd))||(a.ids.includes('hr')&&[2,4,6].includes(wd))||!['styling','photo'].includes(a.room)) out.bad.push('上午'+d+a.ids) }
        if(n){ out.noon++; if(noonDay==null&&d>20) noonDay=d; if(n.ids.length!==5||wd===5||window.evalOn?.(d)) out.bad.push('午休'+d) } }
      const at=(d,m)=>{ S.day=d; S.min=m; S.slot=slotOfMin(m); S.night=null; S.ovh=null; assign(); return {w:{...S.where},g:{...S.doing}} };
      if(amDay!=null){ const a=schedRare(A,amDay), x=at(amDay,600), y=at(amDay,800); out.amOn=a.ids.every(id=>x.w[id]===a.room&&/試裝|拍攝/.test(x.g[id])); out.amPm=a.ids.every(id=>['practice','vocal','studio'].includes(y.w[id])) }
      if(noonDay!=null){ const n=schedRare(N,noonDay), x=at(noonDay,730), y=at(noonDay,800); out.noonOn=M.every(m=>x.w[m.id]===n.room&&/午休/.test(x.g[m.id])); out.noonPm=M.every(m=>['practice','vocal','studio'].includes(y.w[m.id])) }
      S.day=d0; S.min=m0; S.slot=s0; assign(); return out })()""")
    r.bad_if(o["bad"], f"試裝、拍攝排到不該排的人或日子({o['bad'][:5]})")
    r.bad_if(not (0.04 < o["am"] / o["days"] < 0.25) or not (0.03 < o["noon"] / o["days"] < 0.2), f"試裝、拍攝的次數不對(一年 {o['days']} 個平日,上午 {o['am']} 次、午休 {o['noon']} 次)")
    r.bad_if(not (o.get("amOn") and o.get("amPm") and o.get("noonOn") and o.get("noonPm")), f"試裝那天人不在造型室或攝影棚,或下午的團體練習被影響({o})")
    # 辦公室「請她過來」:公司裡的六個地方請得到,在外面、在宿舍請不到;話題也會演
    await pg.evaluate("""(()=>{ S.day=40; S.min=600; S.slot=slotOfMin(600); assign(); S.where={ys:'living',tr:'外出:唱片行',hy:'lobby',he:'photo',hr:'vocal'};
      for(const k of Object.keys(SCRIPTS)) if(SCRIPTS[k].at==='office') delete SCRIPTS[k];
      SCRIPTS['ci-o1']=slimSnip({code:'ci-o1',type:'topic',k:'話題',member:'he',who:['he'],at:'office',stage:'',sl:[],status:'ok',sc:'',nodes:{start:{L:[['he','代表,CI 話題來了。','smile']],C:[]}}}); window.scriptsRev=(window.scriptsRev||0)+1; visit('office') })()""")
    await pg.wait_for_timeout(1500)
    sm = await pg.evaluate("[...document.querySelectorAll('#vopts [data-sum]')].map(b=>b.dataset.sum).sort().join(',')")
    r.bad_if(sm != "he,hr,hy", f"辦公室可以請過來的人不對,應該是在大廳、攝影棚、聲樂室的三位({sm})")
    await r.audit("辦公室請她過來的選項", "#visit")
    await pg.evaluate("document.querySelector('#vopts [data-sum=he]')?.click()")
    await pg.wait_for_timeout(1200)
    tx = await pg.evaluate("document.querySelector('#vtext')?.textContent||''")
    r.bad_if("CI 話題來了" not in tx, f"請她到辦公室以後,寫在辦公室的話題沒有演({tx})")
    r.notes.append(f"一年 {o['days']} 個平日:上午試裝或拍攝 {o['am']} 次、午休全員 {o['noon']} 次")


async def g_nightbed(r):
    """2026-12-26:失眠那晚偶爾在她自己的房間(內容庫有寫在她房間的失眠才排;客廳、廚房仍是主要的),地圖上房間有一點暖光,走進去演那一則。"""
    await r.boot(); await r.start()
    pg = r.pg
    o = await pg.evaluate("""(()=>{ const out={}, d0=S.day, m0=S.min, s0=S.slot;
      for(const k of Object.keys(SCRIPTS)) if(SCRIPTS[k].type==='night'&&SCRIPTS[k].nk==='insomnia'&&String(SCRIPTS[k].room).startsWith('bed_')) delete SCRIPTS[k];
      const scan=()=>{ const o={ins:0,bed:0,who:{},win:{},day:null}; for(let d=5;d<405;d++){ S.day=d; delete S.night; nightKey(); for(const e of S.night.ev){ if(e.k!=='insomnia') continue; o.ins++;
        if(e.room.startsWith('bed_')){ o.bed++; o.who[e.id]=1; o.win[e.from+'-'+e.to]=1; if(o.day==null&&e.room==='bed_hy') o.day=d } } } return o };
      window.scriptsRev=(window.scriptsRev||0)+1; out.none=scan().bed;
      SCRIPTS['ci-n1']=slimSnip({code:'ci-n1',type:'night',k:'深夜',nk:'insomnia',member:'hy',who:['hy'],at:'dorm',room:'bed_hy',hour:[24,26],status:'ok',sc:'凌晨一點,日和房間的門留了一道縫。',nodes:{start:{L:[['hy','……代表?我睡不著。','shy']],C:[]}}}); window.scriptsRev++;
      const sc=scan(); out.ins=sc.ins; out.bed=sc.bed; out.who=Object.keys(sc.who); out.win=Object.keys(sc.win); out.day=sc.day;
      if(sc.day!=null){ S.day=sc.day; delete S.night; S.min=1480; S.slot=slotOfMin(S.min); S.whereKey=''; assign(); renderAll();
        out.on=[nightAwake('hy'),S.where.hy,S.doing.hy,nightScene('bed_hy')?.sn.code]; S.min=1570; out.late=nightAwake('hy'); S.min=1480 }
      return out })()""")
    r.bad_if(o["none"] != 0, f"內容庫沒有寫在她房間的失眠,卻把失眠排到房間({o['none']})")
    r.bad_if(not (0 < o["bed"] < o["ins"] / 2) or o["who"] != ["hy"] or o["win"] != ["1470-1560"], f"失眠排到她房間的次數、對象或時段不對(失眠 {o['ins']} 晚、房間 {o['bed']} 晚、{o['who']}、{o['win']})")
    if o["day"] is None:
        raise Fail("400 天裡沒有一晚把失眠排到她自己的房間")
    r.bad_if(o["on"] != [True, "bed_hy", "睡不著", "ci-n1"] or o["late"], f"她在自己房間睡不著的那段時間不對({o['on']},{o['late']})")
    await pg.evaluate("document.querySelectorAll('.cine,.bigev').forEach(e=>e.remove()); enter('dorm')")
    await pg.wait_for_timeout(1200)
    r.bad_if(await pg.evaluate("[document.querySelectorAll('#rooms .wkhint').length,document.querySelectorAll('#rooms .ovbub.awake').length]") != [1, 1], "她在自己房間睡不著時,宿舍畫面上看不出她還醒著(房間的暖光、頭上的小泡泡)")
    await r.audit("深夜她在自己房間睡不著")
    await pg.evaluate("visit('bed_hy')")
    await pg.wait_for_timeout(1500)
    tx = await pg.evaluate("(document.querySelector('#vtext')?.textContent||'')+'|'+(document.querySelector('#vtitle')?.textContent||'')")
    r.bad_if("日和房間的門留了一道縫" not in tx or "日和的房間" not in tx, f"走進她的房間沒有演寫在她房間的失眠({tx})")
    await r.audit("她房間裡的失眠", "#visit")
    fb = await pg.evaluate("(()=>{ delete SCRIPTS['ci-n1']; window.scriptsRev++; S.night.ev.forEach(e=>e.done=0); const sn=nightScene('bed_hy')?.sn; return [sn?.code,sn?.sc] })()")
    r.bad_if(fb[0] != "fbnight-insomnia-hy" or "房門" not in (fb[1] or ""), f"內建的失眠在她房間演的時候,場景還在寫客廳({fb})")
    r.notes.append(f"400 天裡失眠 {o['ins']} 晚,其中 {o['bed']} 晚在她自己的房間")


async def g_records(r):
    """第二十四包(2026-11-30):出道後不再月評、結算卡的成長、三冠王/大滿貫/一週全殺/大賞連霸(新聞、粉絲站、獎盃牆)、一鍵效能自測不動存檔、一鍵匯出給大腦。"""
    await r.boot()
    await r.start()
    pg = r.pg
    e = await pg.evaluate(f"[evalOn({_dayof(2016,1,30)}),evalOn({_dayof(2016,12,30)}),evalOn({_dayof(2017,1,28)}),evalOn({_dayof(2018,3,31)})]")
    r.bad_if(e != [True, True, False, False], f"月評的日子不對({e}):出道前照舊,出道後不辦")
    await _enter(r, _dayof(2017, 1, 17), "紀錄")
    await pg.evaluate("window.confirm=()=>true; window.alert=()=>{}")
    o = await pg.evaluate("""(()=>{ const sh=STAGE_SHOWS; S.stats=S.stats||{fans:0,wins:0,winsByYear:{},awards:[]};
        for(let wk=0;wk<3;wk++) for(let j=0;j<sh.length;j++) onShowResult({win:true,auto:true,sh:{n:sh[j]},i:wk*sh.length+j,views:100});
        const k=(S.stats.rec||[]).map(x=>x.k); return {c3:k.filter(x=>x==='crown3').length,sl:k.filter(x=>x==='slam').length,ak:k.filter(x=>x==='allkill').length,n:sh.length,
          news:JSON.stringify(newsOf((S.pubx||[]).find(x=>x.k==='slam'))||{})} })()""")
    r.bad_if(o["c3"] != o["n"] or o["sl"] != 1 or o["ak"] != 3, f"連勝紀錄算錯({o})")
    r.bad_if("大滿貫" not in o["news"], "新聞沒有大滿貫")
    await pg.evaluate("openRecords()"); await pg.wait_for_timeout(900)
    r.bad_if(not await pg.evaluate("(document.querySelector('.tw-rec')?.innerText||'').includes('三冠王')"), "獎盃牆沒有「紀錄」")
    await r.audit("獎盃牆・紀錄")
    await pg.evaluate("document.querySelector('#recRoom .fac-close')?.click()"); await pg.wait_for_timeout(400)
    before = await pg.evaluate("JSON.stringify({d:S.day,m:Math.round(S.min),xp:M.map(m=>Math.round(S.m[m.id].xp)),f:Math.round(S.stats?.fans||0),c:(S.concerts||[]).length})")
    await pg.evaluate("window.BENCH_FAST=1; benchRun()")
    try:
        await pg.wait_for_selector("#benchRes", timeout=60000)
    except Exception:
        raise Fail("一鍵效能自測沒有跑完")
    rows = await pg.evaluate("benchLast()?.rows||[]")
    r.bad_if(len(rows) != 6 or any(x.get("skip") for x in rows), f"效能自測有畫面沒跑到({[x.get('n') for x in rows if x.get('skip')]})")
    sw = await pg.evaluate("benchLast()?.swap||[]")
    r.bad_if(len(sw) != 4 or any(not x["max"] for x in sw), f"效能自測的換表情比較沒有跑完({sw})")
    r.bad_if(await pg.evaluate("!!document.querySelector('#visit.on')"), "換表情比較跑完,對話畫面沒有關掉")
    await r.audit("效能自測結果")
    after = await pg.evaluate("JSON.stringify({d:S.day,m:Math.round(S.min),xp:M.map(m=>Math.round(S.m[m.id].xp)),f:Math.round(S.stats?.fans||0),c:(S.concerts||[]).length})")
    r.bad_if(before != after, f"效能自測動到存檔:{before} → {after}")
    await pg.evaluate("document.querySelector('#benchRes .cardOk')?.click()")
    names = await pg.evaluate("""(async()=>{ let blob=null; const o=URL.createObjectURL; URL.createObjectURL=b=>{ blob=b; return o(b) }; await exportForBrain(); URL.createObjectURL=o; if(!blob) return [];
        const u=new Uint8Array(await blob.arrayBuffer()), dv=new DataView(u.buffer); let p=u.length-22; while(p>0&&dv.getUint32(p,true)!==0x06054b50) p--;
        const n=dv.getUint16(p+10,true); let q=dv.getUint32(p+16,true); const out=[], dec=new TextDecoder();
        for(let i=0;i<n;i++){ const ln=dv.getUint16(q+28,true), le=dv.getUint16(q+30,true), lc=dv.getUint16(q+32,true); out.push(dec.decode(u.slice(q+46,q+46+ln))); q+=46+ln+le+lc } return out })()""")
    need = ["內容庫.json", "衣櫃清單.json", "錯誤紀錄.json", "存檔摘要.json", "說明.txt"]
    r.bad_if(not all(n in names for n in need), f"給大腦的 ZIP 少了檔案({names})")
    r.notes.append(f"紀錄 {o['c3']}+{o['sl']}+{o['ak']}、效能自測 6 個畫面、ZIP {len(names)} 個檔")

async def g_tease(r):
    """出道前預熱(tease.js):13 次公開從頭走到出道日;不去街頭表演;從 1/5 才接上的存檔;文字的節點沒有斷"""
    await r.boot(); await r.start(); pg = r.pg
    broken = await pg.evaluate("""(()=>{ const out=[]; for(const [k,v] of Object.entries(TEASE_TEXT)){ if(!v.nodes) continue; if(!v.nodes.start) out.push(k+':start');
        for(const [n,x] of Object.entries(v.nodes)) for(const c of x.C||[]) if(c.next&&!v.nodes[c.next]) out.push(k+':'+n+'>'+c.next) } return out })()""")
    r.bad_if(broken, f"預熱文字的節點斷了 {broken[:5]}")
    await pg.evaluate("S.groupName='NOVA'; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0]))")
    go = """([d,m])=>{ S.day=d; S.min=m; S.slot=SLOTS.findIndex(s=>m>=s.from&&m<s.to); window.timelineOnDayStart(); S.whereKey=''; document.querySelectorAll('.bigev').forEach(e=>e.remove()); setPause('card',false); closePhone() }"""
    days = await pg.evaluate("TEASE.PLAN.map(x=>x.day)")
    await pg.evaluate(go, [days[0] - 5, 700]); r.bad_if(await pg.evaluate("teaseDockHTML()"), "公布出道日以前就出現出道預告")
    for i, d in enumerate(days):
        await pg.evaluate(go, [d, 1150]); await pg.evaluate("openPhone()"); await pg.wait_for_timeout(200)
        if not await pg.evaluate("(()=>{ const b=document.querySelector('.tzdock'); b?.click(); return !!b })()"):
            raise Fail(f"第 {i+1} 次:手機沒有出道預告那一條")
        await pg.wait_for_timeout(200)
        if i in (0, 4, 8, 12): await r.audit(f"出道預告日程({i} 次之後)", ".tzw")
        if i == 0:
            await pg.evaluate("TEASE.choose()"); await pg.wait_for_timeout(350); await r.audit("選要公開什麼", ".tzk"); await pg.evaluate("document.querySelector('.tzno').click()"); await pg.wait_for_timeout(350)
            await pg.evaluate("document.querySelector('[data-u=\"member#3\"]').click()"); await pg.wait_for_timeout(250); await r.audit("換日期", ".tzd")
            mv = await pg.evaluate("""(()=>{ const at=k=>TEASE.upcoming().find(x=>x.key===k)?.day, d=at('practice1'), d0=at('concept#1'); document.querySelector('.tzd .tzno').click();
                const free=d0+1, days0=JSON.stringify(TEASE.upcoming().map(x=>x.day)); document.querySelector('[data-u="concept#1"]').click(); document.querySelector(`.tzd [data-d="${free}"]`).click(); const moved=at('concept#1')===free;
                const b=at('busking'); document.querySelector('[data-u="practice1#1"]').click(); document.querySelector(`.tzd [data-d="${TEASE.upcoming().find(x=>x.k==='busking').day}"]`).click();
                const U=TEASE.upcoming(), p=U.find(x=>x.k==='practice1').day, q=U.find(x=>x.k==='busking').day; const early=TEASE.move('busking#1',TEASE.A+4), rest=TEASE.move('concept#1',TEASE.PLAN[0].day+30), last=TEASE.move('live2#1',TEASE.A+20);
                const o={moved,swap:p>q,n:U.length,early,rest,last,uniq:new Set(U.map(x=>x.day)).size}; S.tease.when=null; closePhone(); teaseOpen(); return o })()""")
            r.bad_if(not mv["moved"] or not mv["swap"] or mv["n"] != 13 or mv["uniq"] != 13 or mv["early"] or mv["rest"] or mv["last"], f"預告換日期不對 {mv}")
        lab = await pg.evaluate("(()=>{ const b=document.querySelector('.tzpub'); const t=b.textContent; b.click(); return t })()"); await pg.wait_for_timeout(350)
        if lab == "今天要公開什麼?":
            raise Fail(f"第 {i+1} 次:建議的那一種不能公開")
        await pg.wait_for_selector(".tzok", timeout=8000)
        await pg.wait_for_timeout(500)
        if i in (0, 5, 6, 8, 11): await r.audit(f"決定卡片 {i+1}", ".tzk")
        await pg.evaluate("document.querySelector('.tzok').click()"); await pg.wait_for_timeout(500)
        for _ in range(200):
            if not await pg.evaluate("!!V"): break
            await pg.evaluate("(()=>{ const l=document.querySelector('#leave'); if(l&&l.offsetParent){ l.click(); return } const c=[...document.querySelectorAll('#vopts button')].find(b=>b.offsetParent&&!b.disabled); if(c) c.click(); else document.querySelector('#vbox')?.click() })()")
            await pg.wait_for_timeout(40)
        else:
            raise Fail(f"第 {i+1} 次:場景演不完")
        if i < 5:   # 成員公開:正式預告照 → 看留言 → 回到日程
            await pg.wait_for_selector(".tzv .see", timeout=5000); await pg.wait_for_timeout(300 if i else 2600); await r.audit(f"預告照 {i+1}", ".tzv")
            await pg.evaluate("document.querySelector('.tzv .see').click()"); await pg.wait_for_timeout(700); await r.audit(f"預告照的留言 {i+1}", ".tzv")
            r.bad_if(await pg.evaluate("document.querySelectorAll('.tzv li').length") < 2, "預告照沒有留言")
            await pg.evaluate("teaseBack()"); await pg.wait_for_timeout(350)
            r.bad_if(not await pg.evaluate("!!document.querySelector('.tzw .tzpn[data-e]')"), "關掉預告照沒有回到日程")
        while await pg.evaluate("teaseBack()"): await pg.wait_for_timeout(350)
        r.bad_if(await pg.evaluate("pausers.has('tzwall')||pausers.has('tzreveal')||pausers.has('tease')"), "關掉預告日程以後時間還停著")
        await pg.wait_for_timeout(300)
    o = await pg.evaluate("({n:S.tease.list.length,f:S.stats.fans,h:S.hype,fan:fanPosts().map(p=>p.text).join('')+S.phone.feed.map(f=>JSON.stringify(f.lines)).join('')})")
    r.bad_if(o["n"] != 13 or not 5.7 < o["f"] < 6 or not 9.9 < o["h"] < 10.1, f"13 次公開後的數字不對(次數 {o['n']}、粉絲 {o['f']}、話題 {o['h']})")
    await pg.evaluate("teaseOpen()"); await pg.wait_for_timeout(300)
    for j in range(13):   # 公開過的都能再看一次
        await pg.evaluate("j=>document.querySelector(`.tzw [data-e=\"${j}\"]`).click()", j); await pg.wait_for_selector(".tzv", timeout=5000); await pg.wait_for_timeout(350); await r.audit(f"再看一次 {j+1}", ".tzv"); await pg.evaluate("teaseBack()"); await pg.wait_for_timeout(320)
    await pg.evaluate("teaseBack()")
    r.bad_if("{" in o["fan"] or "未命名" in o["fan"], "貼文或留言裡有沒換掉的變數")
    await pg.evaluate("S.tease=null; S.stats.fans=0; S.hype=0"); await pg.evaluate(go, [days[10], 1150])
    late = await pg.evaluate("({f:S.stats.fans,u:TEASE.upcoming().map(x=>x.day),w:TEASE.why('practice2')})")
    r.bad_if(not 1.5 < late["f"] < 2 or late["w"] or len(set(late["u"])) != len(late["u"]) or max(late["u"]) > days[-1], f"從 1/5 接上的存檔不對 {late}")
    await pg.evaluate("TEASE.choose(); document.querySelector('[data-k=busking]').click()"); await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelector('.tzsk').click()"); await pg.wait_for_timeout(300)
    r.bad_if(await pg.evaluate("S.hype>0||!S.tease.list[0].skip"), "不去街頭表演,數字不該變")
    r.notes.append(f"13 次公開,等她們的人 {o['f']:.1f} 萬")


async def g_cbtease(r):
    """回歸預告(cbtease.js):定回歸日 → 換日期 → 11 次公開走到回歸日 → 再看一次;回歸日改了日程跟著移;取消再定、最短 14 天、文字齊全"""
    await r.boot(); await r.start(); pg = r.pg
    miss = await pg.evaluate("""(()=>{ const X=CBTEASE_TEXT, out=[], ids=M.map(m=>m.id); for(const k of ['concept','track','snip','live']) for(const id of ids) if(!X.post[k][id]?.length) out.push(k+id);
        for(const id of ids){ for(const w of ['first','mid','last']) if(!X.react[id]?.[w]) out.push('react'+id+w); for(const t of ['day','secret','qa']) if(!X.live[id]?.topic[t]) out.push('live'+id+t) } for(const k of Object.keys(CBTEASE.KIND)) if(!X.fan[k]?.length) out.push('fan'+k); return out })()""")
    r.bad_if(miss, f"回歸預告少了文字 {miss[:5]}")
    await pg.evaluate("""S.groupName='TESTGIRLS'; S.tease=null; S.debuted=true; S.day=DEBUT_DAY+90; S.stats={fans:60,wins:3,winsByYear:{},firstWin:true,awards:[]}; S.hype=0;
        S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])); S.promo={start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1}; S.promoHist=[{...S.promo}]; S.comeback=null; S.cbt=null""")
    go = """([d,m])=>{ S.day=d; S.min=m; S.slot=SLOTS.findIndex(s=>m>=s.from&&m<s.to); S.whereKey=''; CBTEASE.ensure(); document.querySelectorAll('.bigev').forEach(e=>e.remove()); setPause('card',false); closePhone() }"""
    d0 = await pg.evaluate("S.day")
    await pg.evaluate(go, [d0, 1150]); r.bad_if(await pg.evaluate("cbTeaseDockHTML()||cbTeaseCan()"), "沒定回歸日就出現回歸預告")
    o = await pg.evaluate("(()=>{ setComeback(S.day+14); const a=CBTEASE.upcoming().length; setComeback(S.day+30); const b=CBTEASE.upcoming(), n=!!cbTeaseDockHTML(), w=CBTEASE.why('plan'); return {a,n,w,b:b.map(x=>S.comeback-x.day)} })()")
    r.bad_if(o["a"] != 11 or o["n"] or not o["w"] or o["b"] != [16, 14, 13, 12, 11, 10, 8, 6, 5, 3, 1], f"回歸預告排的日期不對 {o}")
    mv = await pg.evaluate("""(()=>{ const at=k=>S.comeback-CBTEASE.upcoming().find(x=>x.key===k).day; S.cbt.when=CBTEASE.move('snip#1',S.comeback-7); const a=at('snip#1'); S.cbt.when=CBTEASE.move('track#1',S.comeback-7); const b=[at('track#1'),at('snip#1')];
        setComeback(S.comeback+5); CBTEASE.ensure(); const c=[at('track#1'),at('snip#1'),at('live#1')]; const bad=CBTEASE.move('live#1',S.comeback-9)||CBTEASE.move('mv#1',S.comeback-1); S.comeback=null; const off=cbTeaseCan(); setComeback(S.day+16); CBTEASE.ensure(); S.cbt.when={}; return {a,b,c,bad:!!bad,off} })()""")
    r.bad_if(mv["a"] != 7 or mv["b"] != [7, 8] or mv["c"] != [7, 8, 1] or mv["bad"] or mv["off"], f"回歸預告換日期不對 {mv}")
    for i in range(11):
        d = await pg.evaluate("CBTEASE.upcoming()[0].day"); await pg.evaluate(go, [d, 1150]); await pg.evaluate("openPhone()"); await pg.wait_for_timeout(250)
        if i == 0: await r.audit("手機的回歸預告", "#phone")
        await pg.evaluate("document.querySelector('[data-app=cbtease]').click()"); await pg.wait_for_timeout(350)
        if i in (0, 5, 10): await r.audit(f"回歸預告日程({i} 次之後)", ".tzw")
        if i == 0:
            await pg.evaluate("document.querySelector('[data-u=\"mv#1\"]').click()"); await pg.wait_for_timeout(250); await r.audit("回歸預告換日期", ".tzd"); await pg.evaluate("teaseBack(); CBTEASE.choose()"); await pg.wait_for_timeout(350); await r.audit("回歸:選要公開什麼", ".tzk"); await pg.evaluate("teaseBack()"); await pg.wait_for_timeout(350)
        lab = await pg.evaluate("(()=>{ const b=document.querySelector('.tzpub'), t=b.textContent; b.click(); return t })()")
        if lab == "今天要公開什麼?": raise Fail(f"回歸預告第 {i+1} 次:建議的那一種不能公開")
        await pg.wait_for_selector(".tzok", timeout=8000); await pg.wait_for_timeout(350); await r.audit(f"回歸決定卡片 {i+1}", ".tzk")
        await pg.evaluate("document.querySelector('.tzk .tzok').click()"); await pg.wait_for_timeout(450)
        for _ in range(200):
            if not await pg.evaluate("!!V"): break
            await pg.evaluate("(()=>{ const l=document.querySelector('#leave'); if(l&&l.offsetParent){ l.click(); return } const c=[...document.querySelectorAll('#vopts button')].find(b=>b.offsetParent&&!b.disabled); if(c) c.click(); else document.querySelector('#vbox')?.click() })()")
            await pg.wait_for_timeout(40)
        else:
            raise Fail("回歸前夜直播演不完")
        if lab not in ("公開日程表", "公開曲目表", "公開倒數直播"):
            await pg.wait_for_selector(".tzv .see", timeout=9000); await pg.evaluate("document.querySelector('.tzv .see').click()"); await pg.wait_for_timeout(600); await r.audit(f"回歸公開 {i+1}", ".tzv")
        while await pg.evaluate("teaseBack()"): await pg.wait_for_timeout(330)
        r.bad_if(await pg.evaluate("pausers.has('cbwall')||pausers.has('cbreveal')||pausers.has('tease')"), "關掉回歸預告以後時間還停著")
    o = await pg.evaluate("({n:S.cbt.list.length,h:S.hype,t:fanPosts().map(p=>p.text).join('')+JSON.stringify(S.phone.feed.map(f=>f.lines)),e:S.cbt.list.filter((e,i,a)=>i&&a[i-1].day>=e.day).length})")
    r.bad_if(o["n"] != 11 or not 9.9 < o["h"] < 10.1 or o["e"] or "undefined" in o["t"] or "{團" in o["t"], f"11 次公開後不對(次數 {o['n']}、話題 {o['h']})")
    await pg.evaluate("S.day=S.comeback; S.min=700; S.slot=1; window.timelineOnDayStart()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("document.querySelector('#bigOk')?.click()"); await pg.wait_for_timeout(700)
    d = await pg.evaluate("({done:S.cbt.done,can:cbTeaseCan(),dock:cbTeaseDockHTML(),kind:S.promo.kind})")
    r.bad_if(not d["done"] or not d["can"] or d["dock"] or d["kind"] != "comeback", f"回歸當天沒有收好 {d}")
    await pg.evaluate("cbTeaseOpen()"); await pg.wait_for_timeout(350)
    for j in range(11):
        await pg.evaluate("j=>document.querySelector(`.tzw [data-e=\"${j}\"]`).click()", j); await pg.wait_for_selector(".tzv", timeout=9000); await pg.wait_for_timeout(300); await r.audit(f"回歸再看一次 {j+1}", ".tzv"); await pg.evaluate("teaseBack()"); await pg.wait_for_timeout(320)
    await pg.evaluate("teaseBack(); S.day+=60; setComeback(S.day+20); CBTEASE.ensure()")
    r.bad_if(await pg.evaluate("S.cbt.done||S.cbt.list.length||S.cbt.n!==2"), "第二次回歸沒有從頭開始")
    r.notes.append("11 次公開")


async def g_solo(r):
    """個人活動(solo.js):收到邀約 → 接、不接、同一天只能選一份 → 那幾天她外出 → 跟去 → 紀念畫面、說說話;每週的工作演滿 8 集;宣傳期不排;沒回覆不扣東西"""
    await r.boot(); await r.start(); pg = r.pg
    miss = await pg.evaluate("""(()=>{ const T=SOLO_TEXT, out=[]; for(const [k,J] of Object.entries(SOLO.JOB)){ const t=T[k], w=J.wd!=null, ps=w?['first','end']:['one']; for(const x of ['ask','yes']) if(t[x]?.length!==2) out.push(k+x);
        for(const p of ps) if(t.talk[p]?.length!==2||t.post[p]?.length!==2||t.mem[p]?.length!==2||t.mem2[p]?.length!==2||!t.group[p]?.length) out.push(k+p); for(const g of w?['first','last']:['one']) if(t.go[g]?.length!==2) out.push(k+g); if(w&&t.go.mid?.length<4) out.push(k+'mid'); if(t.fan?.length<5) out.push(k+'fan') } return out })()""")
    r.bad_if(miss, f"個人活動少了文字 {miss[:5]}")
    await pg.evaluate("""S.groupName='TESTGIRLS'; S.debuted=true; S.day=DEBUT_DAY+63; S.stats={fans:60,wins:3,winsByYear:{},firstWin:true,awards:[]}; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0]));
        S.promo={start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1}; S.promoHist=[{...S.promo}]; S.comeback=null; S.cbt=null; S.solo=null; S.concertNext=null; S.trips=[]; S.sick=null; while(dateOf(S.day).getDay()!==1||SOLO.blocked(S.day)) S.day++""")
    go = """([d,m])=>{ S.day=d; S.min=m; S.slot=slotOfMin(m); S.sick=null; SOLO.roll(); assign(); renderAll(); document.querySelectorAll('.bigev').forEach(e=>e.remove()); setPause('card',false); closePhone() }"""
    shut = "teaseBack()"
    d0 = await pg.evaluate("S.day"); await pg.evaluate(go, [d0, 700])
    I = await pg.evaluate("S.solo.inv&&S.solo.inv.items.map(i=>[i.k,i.day-S.day,dateOf(i.day).getDay()])")
    r.bad_if(not I or [i[0] for i in I] != ["ost", "dj", "film"] or I[1][2] != 4 or I[0][1] == I[2][1] or min(i[1] for i in I) < 7, f"第一批邀約不對 {I}")
    await pg.evaluate("openPhone()"); await pg.wait_for_timeout(250); await r.audit("手機的個人活動", "#phone")
    await pg.evaluate("document.querySelector('[data-app=solo]').click()"); await pg.wait_for_timeout(500); await r.audit("邀約", ".tzw")
    # 同一天只能選一份
    c = await pg.evaluate("""(()=>{ const I=S.solo.inv, d=I.items[2].day; I.items[2].day=I.items[0].day; SOLO.invites(); const n=document.querySelectorAll('.soiv s').length; document.querySelector('[data-y=ost]').click(); document.querySelector('[data-y=film]').click(); const a={...I.ans}; I.items[2].day=d; I.ans={}; SOLO.invites(); return {n,a,dis:document.querySelector('.tzpub').disabled} })()""")
    r.bad_if(c != {"n": 2, "a": {"ost": 0, "film": 1}, "dis": True}, f"同一天的邀約沒有只能選一份 {c}")
    await pg.evaluate("document.querySelector('[data-y=ost]').click(); document.querySelector('[data-y=dj]').click(); document.querySelector('[data-n=film]').click()"); await pg.wait_for_timeout(200); await r.audit("邀約都選好", ".tzw")
    await pg.evaluate("document.querySelector('.tzpub').click()"); await pg.wait_for_timeout(300); await r.audit("各自的活動", ".tzw")
    o = await pg.evaluate("({j:S.solo.jobs.map(e=>[e.k,e.next]),inv:S.solo.inv,off:Object.keys(S.solo.off),hr:S.phone.threads.hr?.at(-1)?.t||''})")
    r.bad_if([j[0] for j in o["j"]] != ["ost", "dj"] or o["inv"] or o["off"] != ["film"] or not o["hr"], f"送出回覆後不對 {o}")
    await pg.evaluate(shut); await pg.wait_for_timeout(350)
    # 只做一天的:外出、跟去、紀念畫面、說說話
    d1 = o["j"][0][1]; await pg.evaluate(go, [d1, 700]); a = await pg.evaluate("S.where.hr")
    await pg.evaluate(go, [d1, 830]); b = await pg.evaluate("({w:S.where.hr,o:M.filter(m=>m.id!=='hr'&&S.where[m.id].startsWith('外出')).length,it:promoItin()?.rows[0]?.btn?.t,wk:promoWeekText(S.day)?.html||''})")
    r.bad_if(a == b["w"] or not b["w"].startswith("外出") or b["o"] or b["it"] != "跟去" or "河嵐" not in b["wk"], f"錄音那天的行程不對 {a} {b}")
    await pg.evaluate("openPhone()"); await pg.wait_for_timeout(200); await pg.evaluate("document.querySelector('[data-app=sched]').click()"); await pg.wait_for_timeout(200); await r.audit("行程裡的個人活動", "#phone")
    m0 = await pg.evaluate("S.m.hr.mood=50"); await pg.evaluate("document.querySelector('[data-promo-go^=solo]').click()"); await pg.wait_for_timeout(500)
    r.bad_if(not await pg.evaluate("!!V&&V.present.join()==='hr'"), "跟去錄音沒有演"); await r.audit("跟去錄音", "#visit"); await pg.evaluate(_STEP, 0)
    await pg.wait_for_selector(".tzv.so", timeout=9000); await pg.wait_for_timeout(700); await r.audit("紀念畫面", ".tzv"); r.bad_if(await pg.evaluate("document.querySelector('.sotk')?.textContent+document.querySelector('.sotk')?.disabled")!="一起回宿舍聊聊false", "跟去以後不能一起回宿舍聊")
    o = await pg.evaluate("({min:S.min,mood:S.m.hr.mood,mem:S.solo.mem.length,jobs:S.solo.jobs.length,pop:SOLO.popOf('hr'),post:S.phone.feed.some(f=>f.code==='solo-'+S.solo.mem[0]?.u),w:S.where.hr,fan:fanPosts().filter(p=>SOLO_TEXT.ost.fan.includes(p.text)).length})")
    r.bad_if(o["min"] < 1080 or o["mood"] <= m0 or o["mem"] != 1 or o["jobs"] != 1 or o["pop"] <= 15 or not o["post"] or not o["fan"], f"錄完以後不對 {o}")
    await pg.evaluate(shut); await pg.wait_for_timeout(350); await pg.evaluate(go, [d1, 1200]); await pg.evaluate("S.where.hr='living'; SOLO.reveal(S.solo.mem[0],false)"); await pg.wait_for_selector(".tzv.so .sotk:not([disabled])", timeout=9000); await pg.evaluate("document.querySelector('.tzv.so .sotk').click()"); await pg.wait_for_timeout(500)
    L = await pg.evaluate(_STEP, 1); r.bad_if(len(L) < 4 or not await pg.evaluate("S.solo.mem[0].talked"), f"說說話沒有演完 {L}"); await pg.wait_for_timeout(400)
    # 每週的:8 集,第 1 集跟去,中間不跟,回歸宣傳期自動停
    for i in range(8):
        d = await pg.evaluate("S.solo.jobs.find(e=>e.k==='dj').next"); await pg.evaluate(go, [d, 1300]); wd = await pg.evaluate("[dateOf(S.day).getDay(),S.where.he]")
        r.bad_if(wd[0] != 4 or not wd[1].startswith("外出"), f"廣播第 {i+1} 集不對 {wd}")
        if i in (0, 3, 7):
            await pg.evaluate("promoGo('solo:dj')"); await pg.wait_for_timeout(500); L = await pg.evaluate(_STEP, 0); r.bad_if(len(L) < 2, f"廣播第 {i+1} 集沒有演 {L}")
            if i != 3:
                await pg.wait_for_selector(".tzv.so", timeout=9000); await pg.evaluate(shut)
            await pg.wait_for_timeout(450)
        else:
            await pg.evaluate(go, [d + 1, 400])
        if i == 2:
            k = await pg.evaluate("(()=>{ const e=S.solo.jobs[0], n=e.next; S.comeback=n; const b=SOLO.blocked(n); S.day=n; S.min=400; SOLO.settle(); const x=[b,e.next-n,e.n]; S.comeback=null; e.next=n; return x })()"); r.bad_if(not k[0] or k[1] < 28 or k[1] % 7 or k[2] != 3, f"宣傳期沒有停 {k}")
    o = await pg.evaluate("({m:S.solo.mem.map(m=>m.k+m.p),j:S.solo.jobs.length,p:S.solo.past,pau:[...pausers]})")
    r.bad_if(o["m"] != ["ostone", "djfirst", "djend"] or o["j"] or o["p"]["dj"]["c"] != 1 or "solo" in o["pau"] or "soloshow" in o["pau"], f"廣播演完以後不對 {o}")
    # 之後的邀約:泰梨、藝瑟會來;不回覆不扣東西
    s = await pg.evaluate("""(()=>{ const seen=[], mood=JSON.stringify(M.map(m=>S.m[m.id].mood)), pop=JSON.stringify(S.solo.pop); for(let i=0;i<400;i++){ S.day++; S.min=400; SOLO.roll(); if(S.solo.inv&&S.solo.inv.day===S.day) seen.push(...S.solo.inv.items.map(x=>x.k+(x.v?'2':''))) } return {seen:[...new Set(seen)],same:mood===JSON.stringify(M.map(m=>S.m[m.id].mood))&&pop===JSON.stringify(S.solo.pop)} })()""")
    r.bad_if(not {"feat", "mc", "film", "ost2", "dj2"} <= set(s["seen"]) or not s["same"], f"之後的邀約不對 {s}")
    # 五種工作、每個版本的紀念畫面和說說話、名單
    n = await pg.evaluate("""(()=>{ const t=SOLO.X(); t.inv=null; t.mem=[]; let u=900; for(const [k,J] of Object.entries(SOLO.JOB)) for(const p of J.wd!=null?['first','end']:['one']) for(const v of [0,1]) t.mem.push({u:++u,k,v,p,day:S.day-1,look:null,n:5,talked:v}); return t.mem.length })()""")
    for i in range(n):
        await pg.evaluate("i=>SOLO.reveal(S.solo.mem[i],false)", i); await pg.wait_for_selector(".tzv.so:not(.out)", timeout=9000); await pg.wait_for_timeout(120); await r.audit(f"紀念 {i+1}", ".tzv.so:not(.out)"); await pg.evaluate(shut); await pg.wait_for_timeout(320)
    await pg.evaluate("SOLO.all(); SOLO.sheet('ys')"); await pg.wait_for_timeout(300); await r.audit("她的紀念清單", ".tzd"); await pg.evaluate("teaseBack(); teaseBack()")
    r.notes.append("五種工作")


async def g_fanclub(r):
    """粉絲文化(fanclub.js):公布粉絲名以前沒有 → 隔天選應援色和手燈 → 口號最多三個地方、轉播出現字 → 粉絲信(每一封都演得完、收進信盒)→ 生日應援(每位三個地方、一年一個)→ 演唱會的顏色"""
    await r.boot(); await r.start(); pg = r.pg
    miss = await pg.evaluate("""(()=>{ const T=FANCLUB_TEXT, out=[]; for(const m of M){ const L=T.letters[m.id]; if(L?.length!==3) out.push(m.id); L.forEach((x,i)=>{ if(x.t.length<4||x.t.length>6||!x.a.length||!x.b.length||x.C.length!==3||x.C.some(c=>!c.r.length||c.t.length>25)) out.push(m.id+i) }); for(const k of ['cafe','board','river']){ const b=T.bday[m.id]?.[k]; if(!b?.L.length||b.C.length!==2||b.C.some(c=>c.t.length>25)||!T.bday[m.id].sub[k]) out.push(m.id+k) } } if(T.colors.length!==6||T.sticks.length!==3||T.spots.some(s=>s.o.length!==4)) out.push('sel'); return out })()""")
    r.bad_if(miss, f"粉絲文化少了文字 {miss[:5]}")
    await pg.evaluate("""S.groupName='TESTGIRLS'; S.debuted=true; S.day=mileDays.fan_name; S.stats={fans:60,wins:3,winsByYear:{},firstWin:true,awards:[]}; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])); S.promo=null; S.promoHist=[{start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1}]; S.comeback=null; S.cbt=null; S.solo=null; S.fanc=null; S.concertNext=null; S.trips=[]; S.sick=null""")
    go = """([d,m])=>{ S.day=d; S.min=m; S.slot=slotOfMin(m); S.sick=null; S.solo=null; if(S.life) S.life.inv=null; FANC.roll(); assign(); renderAll(); document.querySelectorAll('.bigev').forEach(e=>e.remove()); setPause('card',false); closePhone() }"""
    d0 = await pg.evaluate("S.day"); await pg.evaluate(go, [d0, 1190])
    a = await pg.evaluate("[fancBar(),fancCan(),fancChants(FANC.titles()[0].T,songTimeline(FANC.titles()[0].T)).length,fancChantOf('x').length,fancColor()]")
    r.bad_if(a != ["", False, 0, 0, None], f"粉絲名公布以前就出現了 {a}")
    # 應援色:晚上先演五個人吵,再選
    await pg.evaluate(go, [d0 + 1, 1190]); await pg.evaluate("openPhone()"); await pg.wait_for_timeout(200); await pg.evaluate("document.querySelector('[data-app=fan]').click()"); await pg.wait_for_timeout(200); await r.audit("粉絲站", "#phone")
    await pg.evaluate("document.querySelector('[data-fanc=color]').click()"); await pg.wait_for_timeout(500)
    L = await pg.evaluate(_STEP, 0); r.bad_if(len(L) < 5, f"應援色會議沒有演完 {L}"); await pg.wait_for_selector(".fccol", timeout=5000); await pg.wait_for_timeout(400); await r.audit("選應援色", ".tzw")
    await pg.evaluate("document.querySelector('[data-c=sky]').click(); document.querySelector('[data-s=rose]').click(); document.querySelector('.tzpub').click()"); await pg.wait_for_timeout(400)
    a = await pg.evaluate("({c:S.fanc.color,s:S.fanc.stick,n:fancColor().n,svg:fancStick()==='assets/fan/rose_sky.webp',post:S.phone.feed.some(f=>f.code==='fanc-color'),fan:fanPosts().some(p=>p.text.includes('夜空')),raw:JSON.stringify([S.phone.feed,S.phone.threads.group,fanPosts()]).match(/\\{(色|燈|名|粉絲名|歌名)\\}/)})")
    r.bad_if(a != {"c": "sky", "s": "rose", "n": "夜空", "svg": True, "post": True, "fan": True, "raw": None}, f"選完應援色不對 {a}")
    # 口號:沒訂喊名字;最多三個地方;轉播出現字
    tl = "(()=>{ const T=FANC.titles()[0].T; return fancChants(T,songTimeline(T)).map(x=>x.k) })()"
    r.bad_if(await pg.evaluate(tl) != ["intro"], "沒訂口號時沒有喊名字")
    await pg.evaluate("fancOpen('chant')"); await pg.wait_for_timeout(300); await r.audit("應援口號", ".tzw")
    for k in ("intro", "verse", "last"):
        await pg.evaluate("k=>{ document.querySelector(`[data-k=${k}]`).click(); document.querySelector('[data-i=\"1\"]').click() }", k)
        if k == "verse":
            await r.audit("挑一句口號", ".tzd")
        await pg.evaluate("document.querySelector('.tzok').click()")
    a = await pg.evaluate("document.querySelector('[data-k=pre]').click(), !!document.querySelector('.tzd')"); r.bad_if(a or await pg.evaluate(tl) != ["intro", "verse", "last"], "口號可以選超過三個地方")
    await pg.evaluate("document.querySelector('[data-k=verse]').click(); document.querySelector('.tzrm').click()"); r.bad_if(await pg.evaluate(tl) != ["intro", "last"], "口號拿不掉"); await pg.evaluate("teaseBack()"); await pg.wait_for_timeout(350)
    await pg.evaluate("(()=>{ const T=FANC.titles()[0].T, x=fancChants(T,songTimeline(T))[1]; openStagePlay(T,{bc:{show:{n:'MUSIC VAULT'},group:'TESTGIRLS',title:'TEST',end:'ys',segs:[[x.t0-.2,x.t1+20]]}}) })()")
    try:
        await pg.wait_for_selector(".sp2-fan.on", timeout=15000); r.bad_if(await pg.evaluate("document.querySelector('.sp2-fan').textContent") != "一直都在!", "轉播的口號不對")
    except Exception:
        r.problems.append("轉播沒有出現應援口號")
    await pg.evaluate("closeStagePlay()")
    # 粉絲信:15 封都演得完,同一個人不連續
    order = []; day = await pg.evaluate("S.day")
    for i in range(15):
        c = None
        for _ in range(60):
            day += 1; await pg.evaluate(go, [day, 1230]); c = await pg.evaluate("(()=>{ const c=FANC.letNow(); return c&&{...c,w:S.where[c.id]} })()")
            if c: break
        if not c or c["w"] != "living":
            r.problems.append(f"第 {i+1} 封信沒有出現 {c}"); break
        order.append(c["id"]); m0 = await pg.evaluate("S.min"); await pg.evaluate("visit('living')"); await pg.wait_for_timeout(120)
        for _ in range(40):
            if await pg.evaluate("!!document.querySelector('.fclet')||(document.querySelector('#vbox').click(),false)"): break
            await pg.wait_for_timeout(60)
        if i % 5 == 0: await pg.wait_for_timeout(3600)
        await r.audit(f"粉絲信 {i+1}", ".fclet"); await pg.evaluate("document.querySelector('.fclb').click()"); L = await pg.evaluate(_STEP, i % 3); await pg.wait_for_timeout(350)
        o = await pg.evaluate("c=>({n:S.fanc.let.read.length,mem:!!S.memx[c.id+'FanLetter'+(c.n+1)],cur:S.fanc.let.cur,m:S.min,v:!!V})", c)
        r.bad_if(o["n"] != i + 1 or not o["mem"] or o["cur"] or o["m"] <= m0 or o["v"] or len(L) < 3, f"第 {i+1} 封信之後不對 {o} {L}")
    r.bad_if(any(x == y for x, y in zip(order, order[1:])) or any(order.count(x) != 3 for x in set(order)), f"粉絲信的順序不對 {order}")
    await pg.evaluate("fancOpen('box')"); await pg.wait_for_timeout(300); await r.audit("信盒", ".fcbox>header,.fcbox>footer"); r.bad_if(await pg.evaluate("document.querySelectorAll('[data-l]').length") != 15, "信盒少了信"); await pg.evaluate("document.querySelector('[data-l]').click(); teaseBack(); teaseBack()"); await pg.wait_for_timeout(350)
    # 生日應援:每位三年去三個地方,第四年沒有
    for j, (i, mm, dd) in enumerate((("hr", 5, 27), ("ys", 8, 14), ("he", 10, 3), ("tr", 12, 21), ("hy", 2, 9))):
        for y in range(4):
            yy = 2018 + y; await pg.evaluate("S.concertNext=null; S.trips=[]"); d = await pg.evaluate("([y,m,d])=>Math.round((new Date(y,m-1,d)-dateOf(0))/864e5)", [yy, mm, dd]); await pg.evaluate(go, [d + 1, 960]); await pg.evaluate("S.trips=[]")
            b = await pg.evaluate("(()=>{ const b=FANC.bdayNow(); return b&&{id:b.id,n:b.left.length,no:FANC.bdayWhy(b)} })()")
            if y == 3:
                r.bad_if(b, f"{i} 第四年還有生日應援 {b}"); continue
            if b != {"id": i, "n": 3 - y, "no": ""}:
                r.problems.append(f"{i} {yy} 的生日應援不對 {b}"); break
            await pg.evaluate("fancOpen('bday')"); await pg.wait_for_timeout(150)
            if y == 0 or j == 0: await r.audit(f"{i} 生日應援 {y+1}", ".tzw")
            await pg.evaluate("document.querySelector('.tzpub').click()"); await pg.wait_for_timeout(300); L = await pg.evaluate(_STEP, y % 2); await pg.wait_for_timeout(150)
            o = await pg.evaluate("({n:S.fanc.bday.length,no:FANC.bdayNow()&&FANC.bdayWhy(FANC.bdayNow()),v:!!V})"); r.bad_if(o != {"n": j * 3 + y + 1, "no": "今年去過了", "v": False} or len(L) < 4, f"{i} {yy} 看完以後不對 {o} {L}")
    p = await pg.evaluate("[...pausers].filter(x=>/^fan/.test(x))"); r.bad_if(p, f"時間還停著 {p}")
    r.notes.append("15 封信、15 個生日應援")


async def g_sameday(r):
    """同一天撞在一起(2026-12-27,個人活動、粉絲信、生日應援、宣傳期各自上線後合起來看):在外面工作時不會同時坐在客廳拿信、拿信的她不會被帶去別的房間聊天、紀念日在等你時信先讓開、早上的提醒不會互相蓋掉"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""S.groupName='TESTGIRLS'; S.debuted=true; S.stats={fans:60,wins:3,winsByYear:{},firstWin:true,awards:[]}; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])); S.promoHist=[{start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1}];
        S.comeback=null; S.cbt=null; S.solo=null; S.concertNext=null; S.trips=[]; S.sick=null; S.mem=S.mem||{}; setPause('same',true)""")
    day = "([y,m,d])=>Math.round((new Date(y,m-1,d)-dateOf(0))/864e5)"
    go = """([d,m])=>{ S.day=d; S.min=m; S.slot=slotOfMin(m); S.sick=null; if(S.life) S.life.inv=null; S.ovh=null; assign() }"""
    # 宣傳期:簽售會、保母車的時段她還在外面,回宿舍以後才拿得到信;生日應援也一樣
    d0 = await pg.evaluate(day, [2018, 5, 21]); await pg.evaluate("d=>{ S.promo={start:d-7,kind:'comeback',title:'TEST',release:'',tracks:[],n:2}; S.fanc={let:{next:0,cur:{id:'ys',n:0},read:[]}} }", d0)
    o = await pg.evaluate("""([d0,go])=>{ const f=eval(go), out=[], seen={out:0,home:0}; for(let d=d0;d<d0+6;d++) for(let m=1200;m<1350;m+=15){ f([d,m]); const b=!!blockAt().b.pdo, c=FANC.letNow(), w=S.where.ys; seen[b?'out':'home']++; if(b&&(c||!w.startsWith('外出'))) out.push([d-d0,m,w]); if(!b&&(!c||w!=='living')) out.push([d-d0,m,w]) } return {out:out.slice(0,4),seen} }""", [d0, go])
    r.bad_if(o["out"] or not o["seen"]["out"] or not o["seen"]["home"], f"宣傳期的晚上,粉絲信和在外面工作撞在一起 {o}")
    o = await pg.evaluate("""([d0,go])=>{ const f=eval(go), out=[]; let ok=0; for(let d=d0;d<d0+10;d++) for(let m=600;m<1260;m+=15){ f([d,m]); const b=FANC.bdayNow(); if(b&&!FANC.bdayWhy(b)){ ok++; if(blockAt().b.pdo) out.push([d-d0,m,S.where[b.id]]) } } return {out:out.slice(0,4),ok} }""", [d0, go])
    r.bad_if(o["out"] or not o["ok"], f"宣傳期的生日應援和在外面工作撞在一起 {o}")
    # 成員之間:拿信的她不會被帶走
    d1 = await pg.evaluate(day, [2018, 7, 4]); await pg.evaluate("S.promo=null")
    o = await pg.evaluate("""([d,go])=>{ const f=eval(go); f([d,1230]); S.ovh={day:S.day,n:1,key:S.day+'|'+blockAt().b.at,e:{room:'roof',pair:'hr-ys',code:'ovfb-hr-ys-0',done:0,pull:1}}; BASE_WHERE.ys='living'; assign(); return [S.where.ys,S.doing.ys] }""", [d1, go])
    r.bad_if(o != ["living", "看粉絲的信"], f"拿著信的她被帶去別的房間 {o}")
    # 紀念日:她在約好的地方等你,信那晚先讓開
    o = await pg.evaluate("""([d,go])=>{ const f=eval(go), A=window.recallBusy; window.recallBusy=id=>id==='ys'; f([d,1230]); const a=FANC.letNow(); window.recallBusy=A; f([d,1230]); return [a,FANC.letNow()?.id,typeof A] }""", [d1, go])
    r.bad_if(o != [None, "ys", "function"], f"紀念日和粉絲信撞在一起 {o}")
    # 早上的提醒排隊,不會互相蓋掉
    o = await pg.evaluate("""(async()=>{ const L=[], e=document.querySelector('#toast2'), ob=new MutationObserver(()=>L.push([e.textContent,performance.now()])); ob.observe(e,{childList:true}); toastDay('甲'); toastDay('乙'); toastDay('丙'); await new Promise(r=>setTimeout(r,7300)); ob.disconnect(); const x=L.filter(q=>'甲乙丙'.includes(q[0])); return {t:x.map(q=>q[0]).join(''),gap:Math.min(...x.slice(1).map((q,i)=>q[1]-x[i][1]))} })()""")
    r.bad_if(o["t"] != "甲乙丙" or o["gap"] < 2000, f"早上的提醒互相蓋掉 {o}")
    r.notes.append("信、生日應援、宣傳期、聊天、紀念日、提醒")


async def g_pausetap(r):
    """對話的停頓(2026-12-29):「@fx:pause」停頓中點畫面、按 Auto、換一段對話,都只會往下一次;以前會多推進一次,跳過一句,或選項還在畫面上對話就自己結束"""
    await r.boot(); await r.start(); pg = r.pg
    out = await pg.evaluate("""(async()=>{ const sleep=ms=>new Promise(k=>setTimeout(k,ms)), box=document.querySelector('#vbox'), txt=()=>document.querySelector('#vtext').textContent, ch=()=>[...document.querySelectorAll('#vopts .choice')], old=RD.speed, out={};
      const P=['@','fx:pause'], C=[{t:'選一',s:'陪著',to:'ys',g:0,r:[['ys','選到了。']]}], go=(L,C=[],code='pt')=>{ let end=0; const o={get end(){ return end }}; if(!V) visitScene('practice',{sn:{code:code+Math.random(),type:'promo',who:['ys'],member:'ys',nodes:{start:{L,C}}},who:['ys'],n:'測',sub:'',done:()=>{ end++ }}); else play({code:code+Math.random(),type:'promo',who:['ys'],member:'ys',nodes:{start:{L,C}}},()=>{ end++ }); return o };
      RD.speed='instant'; setPause('pt',true);
      // 停頓後是選項:點掉停頓,選項要一直選得到
      let o=go([['ys','甲。'],P],C); await sleep(60); box.click(); await sleep(100); const wait=ch().length; box.click(); await sleep(1500); out.choice=[wait,ch().length,o.end,!!D]; ch()[0]?.click(); await sleep(60); out.picked=txt(); box.click(); await sleep(60); out.reply=txt(); box.click(); await sleep(60); out.end=o.end;
      // 停頓後是台詞:只往下一句
      o=go([['ys','甲。'],P,['ys','乙。'],['ys','丙。']]); await sleep(60); box.click(); await sleep(80); box.click(); await sleep(1500); out.line=txt();
      // 沒有點:時間到自己往下,而且只往下一次
      o=go([['ys','甲。'],P,['ys','乙。'],['ys','丙。']]); await sleep(60); box.click(); await sleep(500); out.hold=txt(); await sleep(1600); out.self=txt();
      // 停頓中按 Auto
      o=go([['ys','甲。'],P,['ys','乙。'],['ys','丙。']]); await sleep(60); box.click(); await sleep(80); document.querySelector('#autoBtn').click(); await sleep(1450); out.auto=txt(); stopAuto();
      // 停頓中換成另一段:上一段的計時器不能推進新的這段
      go([['ys','甲。'],P,['ys','乙。']]); await sleep(60); box.click(); await sleep(80); go([['ys','新的一。'],['ys','新的二。']]); await sleep(1500); out.other=txt();
      D=null; stepStop(); RD.speed=old; setPause('pt',false); return out })()""")
    want = {"choice": [0, 1, 0, True], "picked": "選一", "reply": "選到了。", "end": 1, "line": "乙。", "hold": "甲。", "self": "乙。", "auto": "乙。", "other": "新的一。"}
    r.bad_if(out != want, "對話停頓時多推進了一次 " + str({k: out.get(k) for k in want if out.get(k) != want[k]}))
    r.notes.append("點畫面、Auto、換對話都只往下一次")


async def g_gain(r):
    """好感怎麼算(2026-12-29,外部覆核):說重話不會加好感、同一天重複同一種互動遞減、短句加的好感重開還在、擬真模式不跳數字、演唱會後台分第一場和之後、〈LETTER〉數拍的時間"""
    await r.boot(); await r.start(); pg = r.pg
    out = await pg.evaluate("""(async()=>{ const sleep=ms=>new Promise(k=>setTimeout(k,ms)), o={}, snap=()=>JSON.stringify([S.m,S.gainN]), IDS=M.map(m=>m.id);
      setPause('gn',true); S.day=20;
      o.neg=IDS.flatMap(id=>['安慰','鼓勵','嚴厲','開玩笑','轉移話題','陪著','出手幫忙'].flatMap(s=>[-2,-1,0].map(g=>gainFromChoice(id,{s,g}).xp))).filter(x=>x!==0).length;
      o.pos=[gainFromChoice('ys',{s:'陪著',g:1}).xp,gainFromChoice('hr',{s:'安慰',g:2}).xp,gainFromChoice('tr',{s:'陪著',g:1}).xp];
      const seq=async(id,ca,n)=>{ const a=[]; for(let i=0;i<n;i++){ const x=S.m[id].xp; if(!document.querySelector('#meet')){ await meetOpen(id,S.where[id]); await sleep(120) } document.querySelector('#meet [data-mt=casual]').click(); document.querySelector(`#meet [data-ca=${ca}]`).click();
          for(let k=0;k<30&&S.m[id].xp===x&&!document.querySelector('#meet .mt-opts');k++){ document.querySelector('#meet .mt-pan').click(); await sleep(30) } o.chips=(o.chips||'')+[...document.querySelectorAll('.mt-chip')].map(c=>c.textContent).join(); await sleep(420); a.push(S.m[id].xp-x) } return a };
      o.drink=await seq('ys','drink',4); o.notice=await seq('ys','notice',1); o.other=[sameDay('tr','drink')];
      S.gainN=JSON.parse(JSON.stringify(S.gainN)); o.reload=sameDay('ys','drink'); S.day=21; o.nextday=sameDay('ys','drink'); S.day=20;
      const xb=S.m.hr.xp; applyGain('hr',{s:'陪著',g:1,mul:.3},()=>{}); o.part=S.m.hr.xp-xb;
      document.querySelector('#meet .mt-x')?.click(); await sleep(700);
      // 短句:加的是 xp,trust 和 xp 對得上
      const x0=S.m.he.xp, keep=Object.keys(SCRIPTS).length; visitScene('practice',{sn:{code:'gn1',type:'promo',who:['he'],member:'he',nodes:{start:{L:[['he','甲。']],C:[]}}},who:['he'],n:'測',sub:'',done:()=>{}}); await sleep(80);
      const old=Object.assign({},SCRIPTS); for(const k in SCRIPTS) delete SCRIPTS[k]; D=null; talk('he'); await sleep(60); o.small=[S.m.he.xp-x0>0, D?.sn?.demoLine===true||keep===0]; const tr=S.m.he.trust; Object.assign(SCRIPTS,old);
      o.trust=tr===Math.round(S.m.he.xp<1000?S.m.he.xp/40:25+(S.m.he.xp-1000)/152); D=null;
      document.querySelector('#fx').innerHTML=''; fx('ys','壓力 −12'); fx('ys','好感 +3'); fx('ys','唱功 ↑'); o.real=document.querySelector('#fx').textContent;
      const evs=[]; for(const [n,nx] of [[0,{first:true}],[1,null],[1,{first:false}],[2,null]]){ S.concerts=Array.from({length:n},()=>({day:1})); S.concertNext=nx; SCRIPTS.gnA={code:'gnA',type:'event',ev:'concert_backstage',req:'first_concert',who:['ys'],nodes:{start:{L:[['ys','一']],C:[]}}}; SCRIPTS.gnB={...SCRIPTS.gnA,code:'gnB',req:'again_concert'}; evs.push(eventSnip('concert_backstage',null)?.code) } delete SCRIPTS.gnA; delete SCRIPTS.gnB; S.concerts=[]; S.concertNext=null; o.nth=evs;
      const y=(await (await fetch('assets/song/list.json')).json()).tmvdsymiw1.sync; o.letter=+(y.downbeat+((y.sections[8].bar-1)*4+y.lines[8][5])*60/y.bpm).toFixed(1); setPause('gn',false); return o })()""")
    want = {"neg": 0, "pos": [17, 16, 8], "drink": [17, 5, 0, 0], "notice": [17], "other": [1], "reload": 0, "nextday": 1, "part": 2, "small": [True, True], "trust": True, "nth": ["gnA", "gnA", "gnB", "gnB"], "letter": 193}
    r.bad_if(any(out.get(k) != v for k, v in want.items()), "好感或場次算錯 " + str({k: (out.get(k), v) for k, v in want.items() if out.get(k) != v}))
    r.bad_if("好感" in out["chips"], "擬真模式的互動面板還是跳好感數字")
    # 內建片段的回應方式都要是七種之一,不然不會照她的個性算(2026-12-31,外部評語:天氣片段寫了「捧場」「關心」)
    bad = await pg.evaluate("""()=>{ const out=[], seen=new Set(), walk=(o,at)=>{ if(!o||typeof o!=='object'||seen.has(o)) return; seen.add(o);
        if(typeof o.t==='string'&&typeof o.s==='string'&&'g' in o&&!['安慰','鼓勵','嚴厲','開玩笑','轉移話題','陪著','出手幫忙'].includes(o.s)) out.push(at+':'+o.s); for(const k of Object.keys(o)) walk(o[k],o.code||at) };
      WX_SNIPS.forEach(x=>walk(x,x.code)); walk(FIRST_SNOW,'初雪'); return [WX_SNIPS.length,out] }""")
    r.bad_if(bad[0] < 20 or bad[1], f"內建片段的回應方式不是七種之一 {bad}")
    r.bad_if("12" in out["real"] or "+3" in out["real"] or "唱功" not in out["real"], f"擬真模式飄出來的字不對:{out['real']}")
    r.notes.append(f"遞飲料連四次 {out['drink']};〈LETTER〉數拍 {out['letter']} 秒")


async def _week_story(r, ids):
    """一週支線(weekstory.js):兩條路線各走一次(第 1、3、7 天、登台後),中途離開會再來、錯過第 7 天時每週整理寫到、一次只走一條"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ RD.speed='instant'; setPause('b3',true); window.showCard=o=>{ window.__card=o };
      window.b3={sleep:ms=>new Promise(k=>setTimeout(k,ms)),
        set(id,mate,room){ Object.assign(this,{id,mate,room}) },
        day(d,k){ S.day=d; S.min=900; S.slot=2; S.sick=null; for(const m of M) S.where[m.id]='living'; S.where[this.id]=this.now=k==='beat'?'practice':k==='stage'?'living':this.room; if(k==='beat') S.where[this.mate]='practice' },
        ready(){ return recallReady(this.id,this.now)?.code||null },
        async open(){ visitTalk(this.now,this.id); for(let i=0;i<40&&!D;i++) await this.sleep(50) },
        async run(pick){ const out=[]; for(let i=0;i<60&&D;i++){ const c=[...document.querySelectorAll('#vopts .choice')]; if(c.length){ c[Math.min(pick,c.length-1)].click() } else { out.push(document.querySelector('#vtext').textContent); document.querySelector('#vbox').click() } await this.sleep(25) } return out.join('|') },
        async quit(){ D=null; stepStop(); document.querySelector('#leave')?.click(); if(V) backOut(); await this.sleep(700) } } }""")
    #    成員 (代號, 第幾天起, 房間, 幫忙的隊友, 旗標[兩種幫法, 你陪, 隊友幫, 完成], [兩條路線第 7 天才有的話], [兩條路線登台後才有的話])
    W = {"he": ("bar3", 3, "practice", "tr", ["heBarThreeBack", "heBarThreeTaeri", "heBarThreeTurn", "heBarThreeBeat", "heBarThreeDone"], ["背對著我那天", "泰梨那四拍"], ["看著我的臉", "敲了四下"]),
         "ys": ("wk-ys", 54, "practice", "hr", ["ysCountRep", "ysCountHr", "ysCountAgain", "ysCountLoud", "ysCountDone"], ["聽到你在喊", "聽到河嵐在喊"], ["太快的五六七八", "河嵐在後面"]),
         "hr": ("wk-hr", 117, "vocal", "ys", ["hrSoftDoor", "hrSoftYeseul", "hrSoftStairs", "hrSoftBacks", "hrSoftDone"], ["怎麼沒有敲", "歐尼不在"], ["敲了一下牆壁", "藝瑟歐尼跟我"]),
         "hy": ("wk-hy", 180, "practice", "he", ["hySayFinger", "hySayHaeun", "hySayOne", "hySayOwn", "hySayDone"], ["手指,今天沒有用", "練習了三十遍"], ["這次是兩根", "夏恩歐尼說"]),
         "tr": ("wk-tr", 264, "studio", "hy", ["trLineWait", "trLineHiyori", "trLineShown", "trLineAsked", "trLineDone"], ["一次都沒有問", "日和看得懂"], ["先看也沒關係", "日和在旁邊"])}
    for id_ in ids:
        pre, frm, room, mate, fl, w7, tv = W[id_]
        for pick in (0, 1):
            name, k3 = f"{id_} 路線 {pick + 1}", ("back", "beat")[pick]; d = frm + 5
            o = await pg.evaluate("""async([id,mate,room,frm,d,pick])=>{ const o={}; b3.set(id,mate,room); S.flags={}; S.flagAt={}; S.memx={}; S.recall=null; S.bar3=null; S.wkStory=null; S.weekly=null; S.debuted=false; S.promo=null;
              const td=()=>weekStoryTodo()?.t||''; if(id!=='he'){ const m={ys:['he'],hr:['he','ys'],hy:['he','ys','hr'],tr:['he','ys','hr','hy']}[id], f={he:'heBarThree',ys:'ysCount',hr:'hrSoft',hy:'hySay'}, a={he:'Back',ys:'Rep',hr:'Door',hy:'Finger'}; for(const x of m){ S.flags[f[x]+a[x]]=1; S.flagAt[f[x]+a[x]]=0; S.flags[f[x]+'Done']=1; S.flagAt[f[x]+'Done']=8 } }
              const nm=byId(id).n; b3.day(frm-6,'start'); const t6=td(); b3.day(frm-1,'start'); const t1=td(); b3.day(frm,'start'); o.todo=[t6===''||id==='he',t1.includes('這幾天可以多去看看'+nm),td()===nm+'有話想跟你說']; S.flags={}; S.flagAt={};
              b3.day(frm-1,'start'); o.early=b3.ready(); b3.day(d,'start'); o.start=b3.ready();
              const oth=id==='he'?'ysCountRep':'heBarThreeBack', w=id==='he'?'ysCountDone':'heBarThreeDone'; S.flags[oth]=1; S.flagAt[oth]=d-3; o.busy=b3.ready(); S.flags[w]=1; S.flagAt[w]=d-2; o.gap=b3.ready(); S.flagAt[w]=d-7; o.gapOk=b3.ready(); S.flags={}; S.flagAt={};
              await b3.open(); o.first=D?.sn.code; await b3.sleep(60); await b3.quit(); b3.day(d,'start'); o.again=[b3.ready()]; b3.day(d+1,'start'); o.again.push(b3.ready());
              await b3.open(); await b3.sleep(60); await b3.run(pick); return o }""", [id_, mate, room, frm, d, pick])
            c = pre + "-start"
            r.bad_if(o != {"early": None, "start": c, "busy": None, "gap": None, "gapOk": c, "first": c, "again": [None, c], "todo": [True, True, True]}, f"{name}:開頭那段不對 {o}")
            await r.audit(f"{name} 第 1 天", "#visit")
            o = await pg.evaluate("""async([pick,k,d,mate])=>{ const o={}; await b3.quit(); b3.day(d+2,k); o.d1=b3.ready(); b3.day(d+3,k); if(pick){ S.where[mate]='studio'; o.noMate=b3.ready(); S.where[mate]='practice' } o.d3=b3.ready(); o.todo=weekStoryTodo()?.t.includes('後來怎麼樣了'); await b3.open(); await b3.sleep(60); return o }""", [pick, k3, d, mate])
            r.bad_if(o["d1"] or o.get("noMate") or not o["todo"] or o["d3"] != f"{pre}-{k3}", f"{name}:第 3 天不對 {o}")
            await r.audit(f"{name} 第 3 天", "#visit")
            o = await pg.evaluate("""async([pick,d])=>{ const o={}; await b3.run(pick); await b3.quit(); b3.day(d+6,'wrap'); o.d6=b3.ready(); b3.day(d+7,'wrap'); o.d7=b3.ready(); const keep=JSON.stringify([S.recall,S.flags,S.flagAt]);
              b3.day(d+9,'wrap'); o.wk0=weekStoryWeek(); b3.day(d+10,'wrap'); o.miss=weekStoryWeek(); o.gone=b3.ready(); o.twice=weekStoryWeek(); S.bar3=null; S.wkStory=null; [S.recall,S.flags,S.flagAt]=JSON.parse(keep);   // 錯過的走法看完,倒回來到現場
              b3.day(d+7,'wrap'); await b3.open(); o.t7=await b3.run(pick); await b3.quit(); o.wk=weekStoryWeek(); o.flags=Object.keys(S.flags).sort(); return o }""", [pick, d])
            r.bad_if(o["d6"] or o["d7"] != pre + "-wrap" or w7[pick] not in o["t7"] or w7[1 - pick] in o["t7"] or not o["wk"], f"{name}:第 7 天不對 {o}")
            r.bad_if(o["wk0"] or not o["miss"] or o["miss"] == o["wk"] or o["gone"] or o["twice"], f"{name}:錯過第 7 天時的每週整理不對 {o}")
            r.bad_if(o["flags"] != sorted([fl[pick], fl[2 + pick], fl[4]]), f"{name}:記住的選擇不對 {o['flags']}")
            o = await pg.evaluate("""async id=>{ const o={}, R=SONGS_API.R, T=R.tracks.find(x=>x.id===R.title)||R.tracks[0], old=window.promoActive; R.title=T.id; const ls=T.secs.flatMap(s=>s.lines); ls.forEach(l=>l.who=['tr']); window.promoActive=()=>true; S.debuted=true; const pa=R.archive; R.archive=[];
              const res={win:false,views:10,auto:true,sh:{n:'T'},i:0}, at=()=>!!weekStoryAtTv(id,'after'); b3.day(DEBUT_DAY+1,'stage'); S.promo={start:S.day,title:'x',n:1,shows:0}; onShowResult(res); if(id==='he'){ o.no=at(); const rap=ls.find(l=>l.t==='rap')||ls[0]; rap.t='rap'; rap.who=['tr','he']; onShowResult(res) }
              o.yes=at(); o.phase=!!weekStoryAtTv(id,'ready'); o.other=M.some(m=>m.id!==id&&weekStoryAtTv(m.id,'after')); o.same=b3.ready();
              const sn=weekStoryAtTv(id,'after'); b3.day(S.day+1,'stage'); o.home=b3.ready(); o.homeText=JSON.stringify(recallReady(id,'living')?.nodes.start.L[0])!==JSON.stringify(sn.nodes.start.L[0])||id==='hr'; visitScene('tvroom',{sn,who:[id],n:'電視台・待機室',sub:'下台後',bg:'assets/bg/backstage_day.webp',done:()=>{}}); for(let i=0;i<40&&!D;i++) await b3.sleep(50); await b3.sleep(60); window.__pa=[old,pa]; return o }""", id_)
            r.bad_if(o.pop("no", False) or o != {"yes": True, "phase": False, "other": False, "same": None, "home": pre + "-stage", "homeText": True}, f"{name}:登台後的條件不對 {o}")
            await r.audit(f"{name} 登台後", "#visit")
            o = await pg.evaluate("""async([pick,id])=>{ const o={t:await b3.run(pick)}; await b3.quit(); o.after=[!!weekStoryAtTv(id,'after'),b3.ready()]; window.promoActive=__pa[0]; SONGS_API.R.archive=__pa[1]; return o }""", [pick, id_])
            r.bad_if(tv[pick] not in o["t"] or tv[1 - pick] in o["t"] or o["after"] != [False, None], f"{name}:登台後那段不對 {o}")
    r.notes.append("、".join(ids) + " 兩條都走完")


async def g_tired(r):
    """累不累(2026-12-30,第二份外部評語):月評晚上、打歌晚上(拿到一位的不算)、壓力高的時候會演「累了」的隨口互動,只換話不扣分;擬真模式不標出回答的做法,關掉才標"""
    await r.boot(); await r.start(); pg = r.pg
    o = await pg.evaluate("""async()=>{ const o={}, sleep=ms=>new Promise(k=>setTimeout(k,ms)), ids=M.map(m=>m.id), all=()=>ids.map(id=>tiredNow(id)?1:0).join(''), str=v=>ids.forEach(id=>S.m[id].stress=v);
      setPause('td',true); S.sick=null; S.promo=null; S.debuted=false; S.comeback=null; S.day=60; while(!evalOn(S.day)) S.day++; str(20);
      const at=s=>{ S.slot=s; S.min=SLOTS[s].from+5; assign() };
      at(1); o.noon=all(); at(3); o.eval=all(); S.day++; at(3); o.next=all(); at(1); str(56); o.high=all();
      str(45); let n=0; for(let d=0;d<200;d++){ S.day++; n+=ids.filter(id=>tiredNow(id)).length } o.mid=n/1000; const a=all(); o.same=a===all();
      /* 挑隨口互動:累的時候演得到 state:"tired",不累演不到;剛練完的照樣演得到 */
      const id='tr', mk=(c,state)=>SCRIPTS[c]={code:c,type:'casual',member:id,who:[id],ca:'hello',sl:[],state,w:3,cd:0,nodes:{start:{L:[[id,c,'neutral']],C:[]}}}, old=Object.assign({},SCRIPTS); for(const k in SCRIPTS) delete SCRIPTS[k];
      mk('td-t','tired'); mk('td-p','after_practice'); at(2); S.where[id]='practice'; const got=()=>{ const s=new Set(); for(let i=0;i<60;i++) { S.seen={}; s.add(meetPick(id,'hello')?.code||'-') } return [...s].sort().join() };
      str(56); const keep=JSON.stringify(S.m); o.t=got(); o.free=JSON.stringify(S.m)===keep; str(10); o.f=got(); for(const k in SCRIPTS) delete SCRIPTS[k]; Object.assign(SCRIPTS,old);
      /* 開場的「累了」每人只有一句,兩個星期內不重複 */
      str(80); let last=null, gap=99, hit=0; for(let d=0;d<60;d++){ S.day++; at(1); const l=lifeOpener('tr',{type:'chat'}); if(l?.k==='tired'){ hit++; if(last!=null) gap=Math.min(gap,S.day-last); last=S.day } } o.op=[hit>=2,gap>=14];
      /* 宣傳期:打歌那天的晚上,拿到一位就不算 */
      S.debuted=true; S.promo={start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1,shows:3}; S.day=DEBUT_DAY+8; for(let i=0;i<10&&!promoPhases(S.day);i++) S.day++; str(10); at(3); S.wonDay=null; o.show=all(); S.wonDay=S.day; o.won=all(); S.wonDay=null; S.promo=null; S.debuted=false; S.day=61; at(2);
      /* 回答旁邊的做法 */
      const opt=async v=>{ localStorage.setItem('kpopGame.real',v); visitScene('practice',{sn:{code:'td1',type:'promo',who:['he'],member:'he',nodes:{start:{L:[['he','甲。']],C:[{t:'「好。」',s:'陪著',to:'he',g:1,r:[['he','嗯。']]},{t:'「不行。」',s:'嚴厲',to:'he',g:1,r:[['he','喔。']]}]}}},who:['he'],n:'測',sub:'',done:()=>{}});
        for(let i=0;i<60&&!document.querySelector('#vopts .choice');i++){ document.querySelector('#vbox').click(); await sleep(40) } const x=[...document.querySelectorAll('#vopts .choice')].map(b=>b.textContent).join('|'); D=null; leave(); await sleep(400); return x };
      o.on=await opt('on'); o.off=await opt('off'); localStorage.removeItem('kpopGame.real'); return o }""")
    r.bad_if(o["noon"] != "00000" or o["eval"] != "11111" or o["high"] != "11111" or not o["same"] or not 0.1 < o["mid"] < 0.4, f"累不累的條件不對 {o}")
    r.bad_if(o["t"] != "td-p,td-t" or o["f"] != "td-p" or not o["free"], f"累的時候挑到的隨口互動不對 {o}")
    r.bad_if(o["op"] != [True, True], f"開場的「累了」太常重複或沒有出現 {o}")
    r.bad_if(o["show"] != "11111" or o["won"] != "00000", f"打歌那天晚上累不累不對 {o}")
    r.bad_if(o["on"] != "「好。」|「不行。」" or o["off"] != "「好。」陪著|「不行。」嚴厲", f"回答旁邊的做法標示不對 {o}")


async def g_week1(r):
    """夏恩「第三小節」、藝瑟「自己的那一拍」"""
    await _week_story(r, ["he", "ys"])


async def g_week2(r):
    """河嵐「小聲的那一句」、日和「有一點累」、泰梨「空著的那一行」"""
    await _week_story(r, ["hr", "hy", "tr"])


async def g_after(r):
    """挫折的晚上(2026-12-30):結果算得出輸最多的一項 → 打歌當晚客廳的六段(一位、差一點、差很多各兩段)內容檢查 → 回宿舍之後三個人在客廳、走進去演、只留她們、不扣東西 →
    三天內不再排、同一段三十天不重演、第一個一位那晚不排 → 月評點名(進步最少、連兩個月不點同一人)→ 當晚她一個人留下來、陪完那一項多進步、沒去也不少。"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ RD.speed='instant'; setPause('aft',true); window.__toast=[]; window.toast2=t=>{ __toast.push(String(t)) };
      window.af={sleep:ms=>new Promise(k=>setTimeout(k,ms)),
        res(win,up,rp,k){ return {win,up,rp,gap:win?null:{k,us:30,rv:80,w:.2},views:100,auto:true,sh:{n:'SHOW PULSE'},i:0} },
        night(){ const B=blockAt(S.min,S.day); const P=promoPhases(S.day); S.min=(P?.back??1290)+5; S.slot=slotOfMin(S.min); S.sick=null; assign(); return blockAt().b.n },
        async run(pick){ const out=[]; for(let i=0;i<90&&D;i++){ const c=[...document.querySelectorAll('#vopts .choice')]; if(c.length) c[Math.min(pick,c.length-1)].click(); else { out.push(document.querySelector('#vtext').textContent); document.querySelector('#vbox').click() } await this.sleep(25) } return out.join('|') },
        async quit(){ D=null; stepStop(); document.querySelector('#leave')?.click(); if(V) backOut(); await this.sleep(600) } } }""")
    o = await pg.evaluate("""()=>{ const bad=[], A=AFTER, ids=M.map(m=>m.id), ban=/頭髮|瀏海|馬尾|外套|圍巾|帽子|眼鏡|下雪|下雨|製作人|經紀人|您/; let n=0;
      for(const [ver,L] of Object.entries(A.SHOW)){ if(L.length!==2) bad.push(ver+' 要兩段'); L.forEach((f,i)=>{ n++; for(const k of Object.keys(A.CAT)){ const Ls=f.L(k), Cs=f.C(k), all=[...Ls,...Cs.flatMap(c=>c.r)], txt=[f.sc,...all.map(l=>l[1]),...Cs.map(c=>c.t)].join('|'), w=ver+i+k;
          if(f.who.length!==3||all.some(l=>l[0]&&!f.who.includes(l[0]))) bad.push(w+' 出現不在場的人'); if(!f.who.every(id=>Ls.some(l=>l[0]===id))) bad.push(w+' 有人沒開口');
          if(all.some(l=>l[0]&&!EXPR.includes(l[2]))) bad.push(w+' 表情'); if(!/代表/.test(Ls.at(-1)[1])) bad.push(w+' 最後一句要對代表說'); if(Cs.length<2||Cs.some(c=>!f.who.includes(c.to)||!(c.g>0)||!c.r.length||!c.t||!(gainFromChoice(c.to,c).xp>0))) bad.push(w+' 選項(每個都要真的加得到好感)');
          if(ban.test(txt)||/undefined/.test(txt)) bad.push(w+' 用詞'); if(ver!=='win'&&!txt.includes(A.CAT[k])) bad.push(w+' 沒講到輸最多的那一項'); if(/你/.test(Cs.map(c=>c.t).join(''))) bad.push(w+' 代表要說妳') } }) }
      for(const id of ids){ const f=A.EV[id]; if(!f){ bad.push(id+' 沒有點名那一段'); continue } for(const sk of ['唱功','舞蹈','表情管理']){ const Ls=f.L(sk), all=[...Ls,...f.C.flatMap(c=>c.r)], txt=[f.sc,...all.map(l=>l[1]),...f.C.map(c=>c.t)].join('|');
          if(all.some(l=>l[0]&&l[0]!==id)) bad.push(id+' 出現別人'); if(!txt.includes(sk)) bad.push(id+' 沒講到被點的項目'); if(f.C.length!==3||f.C.some(c=>!(c.g>0)||!c.r.length||!(gainFromChoice(id,c).xp>0))) bad.push(id+' 選項(每個都要真的加得到好感)');
          if(ban.test(txt)||/打歌|一位|主打歌|出道曲|宣傳服|粉絲|undefined/.test(txt)) bad.push(id+' 用詞') } }
      return {n,bad,ver:[AFTER.verOf({win:true,up:1,rp:2}),AFTER.verOf({win:false,up:9700,rp:10000}),AFTER.verOf({win:false,up:9500,rp:10000})]} }""")
    r.bad_if(o != {"n": 6, "bad": [], "ver": ["win", "close", "far"]}, f"打歌當晚和月評點名的內容不對 {o}")
    # 打歌當晚:差一點 → 回宿舍之後三個人在客廳;走進去演、只留她們三個;看完不再排
    o = await pg.evaluate("""async()=>{ const o={}; S.debuted=true; S.promo={start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1,shows:3}; S.promoHist=[{...S.promo}]; S.day=DEBUT_DAY+8; for(let i=0;i<10&&!promoPhases(S.day);i++) S.day++; o.ph=!!promoPhases(S.day);
      S.stats={...(S.stats||{}),fans:60,wins:2,winsByYear:{},firstWin:true,awards:S.stats?.awards||[]}; S.aft=null; S.fanc=null; S.sick=null; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0]));
      const keep=JSON.stringify(M.map(m=>[S.m[m.id].xp,S.m[m.id].mood,S.m[m.id].stress,S.m[m.id].heart]));
      onShowResult(af.res(false,9700,10000,'sales')); o.rec=[S.aft.show.ver,S.aft.show.k,/^aft-close-[12]$/.test(S.aft.show.code)]; o.same=JSON.stringify(M.map(m=>[S.m[m.id].xp,S.m[m.id].mood,S.m[m.id].stress,S.m[m.id].heart]))===keep;
      S.min=600; S.slot=1; assign(); o.day=!!AFTER.showNow(); o.block=af.night(); const x=AFTER.showNow(); o.who=x.f.who.map(id=>[S.where[id],S.doing[id]].join()); await af.sleep(700); o.toast=__toast.filter(t=>/客廳/.test(t)).length;
      visit('living'); for(let i=0;i<40&&!D;i++) await af.sleep(50); o.cast=[...V.present].sort().join()===[...x.f.who].sort().join(); o.t=await af.run(1); await af.sleep(200);
      o.done=[S.aft.show.done,S.aft.last===S.day,S.aft.seen[S.aft.show.code]===S.day,!!AFTER.showNow()]; o.back=V?.present?.length>=3; await af.quit(); return o }""")
    r.bad_if(not o["ph"] or o["rec"] != ["close", "sales", True] or not o["same"] or o["day"] or o["block"] != "宿舍時間" or o["who"] != ["living,聊今天的舞台"] * 3 or o["toast"] != 1 or not o["cast"]
             or "實體銷量" not in o["t"] or o["done"] != [1, True, True, False] or not o["back"], f"差一點的那個晚上不對 {o}")
    await r.audit("打歌當晚的客廳", "#stage")
    o = await pg.evaluate("""()=>{ const o={}; const d0=S.day, code=Object.keys(S.aft.seen)[0]; S.aft.show=null; S.day=d0+2; onShowResult(af.res(false,9700,10000,'digital')); o.gap=S.aft.show?.day===S.day;
      S.day=d0+3; onShowResult(af.res(false,9700,10000,'digital')); o.other=S.aft.show?.day===S.day&&S.aft.show.code!==code&&S.aft.show.ver==='close'; S.aft.seen[S.aft.show.code]=S.day; S.aft.last=null; S.aft.show=null;
      S.day=d0+6; onShowResult(af.res(false,9700,10000,'digital')); o.none=!S.aft.show; onShowResult(af.res(false,5000,10000,'stage')); o.far=[S.aft.show?.ver,S.aft.show?.k];
      S.aft.show=null; S.aft.last=null; onShowResult(af.res(true,10000,9000)); o.win=S.aft.show?.ver; S.aft.show=null; S.stats.firstWin=false; onShowResult(af.res(true,10000,9000)); o.first=!S.aft.show;
      S.promo=null; S.aft.last=null; onShowResult(af.res(false,5000,10000,'stage')); o.practice=!S.aft.show; return o }""")
    r.bad_if(o != {"gap": False, "other": True, "none": True, "far": ["far", "stage"], "win": "win", "first": True, "practice": True}, f"隔三天、三十天不重演、第一個一位那晚、練習模式不對 {o}")
    # 月評點名:進步最少的人、她最少的那一項;連兩個月不點同一個人;當晚一個人留下來
    o = await pg.evaluate("""async()=>{ const o={}; S.debuted=false; S.promo=null; S.aft=null; S.day=60; while(dateOf(S.day).getDay()!==6) S.day++; S.sick=null;
      const dif=(id,k)=>({ys:{vocal:1,dance:1,expr:1},tr:{vocal:.5,dance:.9,expr:.2},hy:{vocal:2,dance:2,expr:2},he:{vocal:1,dance:.1,expr:1},hr:{vocal:.4,dance:.6,expr:.7}})[id][k];
      const a=afterEvalPick(dif); o.a=[a.id,a.k,a.n,a.v]; const b=afterEvalPick(dif); o.b=[b.id,b.k]; const c=afterEvalPick(dif); o.c=c.id; S.aft.ev={day:S.day,id:'tr',k:'expr',done:0}; S.aft.evLast='tr';
      S.min=14*60; S.slot=2; assign(); o.noon=!!AFTER.evNow(); S.min=19*60+5; S.slot=3; assign(); o.eve=[S.where.tr,S.doing.tr]; await af.sleep(700); o.toast=__toast.filter(t=>/泰梨被老師點名/.test(t)).length;
      const s0=S.m.tr.stress=40, k0=S.skill.tr.expr, x0=S.m.tr.xp; visit('practice'); for(let i=0;i<40&&!D;i++) await af.sleep(50); o.cast=V.present.join(); o.sc=document.querySelector('#vscene')?.textContent||''; o.t=await af.run(0); await af.sleep(200);
      o.aft=[S.aft.ev.done,S.m.tr.stress,S.skill.tr.expr>k0,S.m.tr.xp>x0,!!AFTER.evNow()]; await af.quit();
      /* 沒去:隔天什麼都沒少,也不會再出現 */
      /* 真的月評卡:寫出被點名的人,並且記下來 */
      S.aft=null; let d=S.day+1; while(!evalOn(d)) d++; document.querySelector('.evbox')?.remove(); S.day=d; S.slot=2; S.min=1070; S.lastEval=null; growthOnSlotEnd(); await af.sleep(700);
      const card=document.querySelector('.evbox .evcard')?.innerText||''; o.card=[/老師點了.{2}的名/.test(card),S.aft?.ev?.day===d,!!AFTER.EV[S.aft?.ev?.id]]; document.querySelector('#evOk')?.click(); await af.sleep(100); document.querySelector('#fcOk')?.click(); await af.sleep(100); o.shut=!document.querySelector('.evbox');
      S.aft.ev={day:S.day,id:'hr',k:'vocal',done:0}; S.min=19*60+5; S.slot=3; assign(); o.hr=[S.where.hr,S.doing.hr]; const keep=JSON.stringify(S.m.hr); S.day++; S.min=19*60+5; S.slot=3; assign(); o.next=[!!AFTER.evNow(),JSON.stringify(S.m.hr)===keep,S.doing.hr!=='一個人加練']; return o }""")
    r.bad_if(o["a"] != ["tr", "expr", "表情管理", 0.2] or o["b"] != ["hr", "vocal"] or o["c"] != "tr" or o["noon"] or o["eve"] != ["practice", "一個人加練"] or o["toast"] != 1 or o["cast"] != "tr"
             or "表情管理" not in o["t"] or "耳機" not in o["t"] or o["aft"] != [1, 35, True, True, False] or o["hr"] != ["studio", "一個人加練"] or o["next"] != [False, True, True] or o["card"] != [True, True, True] or not o["shut"], f"月評點名的晚上不對 {o}")


async def g_postdebut(r):
    """出道後的平日(2026-12-30):階段從回歸日往回算 → 出道後自己的作息(晚起、個人行程、週五拍自製內容、粉絲時間、週六下午放假)、休息週、選歌、錄音、集訓、拍 MV、總彩排 →
    出道前和宣傳期不變 → 下午不在練習室也不會少成長 → 手機行程寫階段和下一步 → 階段開始的群組通知 → 十二段對話的內容、走進去演、一天一段、一輪一次 → 跟去看 MV 拍攝。"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ RD.speed='instant'; setPause('ssn',true); window.__toast=[]; window.toast2=t=>{ __toast.push(String(t)) }; window.__say=[]; const ps=window.phoneSay; window.phoneSay=(k,l)=>{ __say.push([k,l[0][0]]); return ps(k,l) };
      window.sn={sleep:ms=>new Promise(k=>setTimeout(k,ms)),
        base(){ S.debuted=true; S.promo={start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1}; S.promoHist=[{...S.promo}]; S.comeback=null; S.season=null; S.sick=null; S.solo=null; S.fanc=null; S.aft=null; S.cbt=null;
          S.stats={...(S.stats||{}),fans:60,wins:2,winsByYear:{},firstWin:true,awards:S.stats?.awards||[]}; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])) },
        wd(day,w){ while(dateOf(day).getDay()!==w||mileHoliday(day)) day++; return day },
        at(day,min){ S.day=day; S.min=min; S.slot=slotOfMin(min); assign(); return blockAt().b },
        names(day){ S.day=day; return (seasonBlocks(day)||[]).map(b=>b.n).join() },
        async run(pick){ const out=[]; for(let i=0;i<90&&D;i++){ const c=[...document.querySelectorAll('#vopts .choice')]; if(c.length) c[Math.min(pick,c.length-1)].click(); else { out.push(document.querySelector('#vtext').textContent); document.querySelector('#vbox').click() } await this.sleep(25) } return out.join('|') },
        async quit(){ D=null; stepStop(); document.querySelector('#leave')?.click(); if(V) backOut(); await this.sleep(600) } } }""")
    # 內容:十二段對話、兩段 MV 拍攝
    o = await pg.evaluate("""()=>{ const bad=[], A=SEASON, ids=M.map(m=>m.id), ban=/頭髮|瀏海|馬尾|外套|圍巾|帽子|眼鏡|下雪|下雨|製作人|經紀人|您/, per={};
      for(const f of A.SC){ per[f.k]=(per[f.k]||0)+1; const all=[...f.L,...f.C.flatMap(c=>c.r)], txt=[f.sc,f.tell,...all.map(l=>l[1]),...f.C.map(c=>c.t)].join('');
        if(f.who.length<2||f.who.length>3||all.some(l=>l[0]&&!f.who.includes(l[0]))) bad.push(f.code+' 出現不在場的人'); if(!f.who.every(id=>f.L.some(l=>l[0]===id))) bad.push(f.code+' 有人沒開口');
        if(f.C.length<2||f.C.some(c=>!f.who.includes(c.to)||!c.r.length||!(gainFromChoice(c.to,c).xp>0)||/你/.test(c.t))) bad.push(f.code+' 選項(都要加得到好感、代表說「妳」)');
        if(ban.test(txt)) bad.push(f.code+' 用詞'); if(!PL[f.room]||!f.doing) bad.push(f.code+' 地點'); if(all.some(l=>l[2]&&!EXPR.includes(l[2]))) bad.push(f.code+' 表情') }
      for(const f of A.MV){ if(f.L.some(l=>l[0]&&!f.who.includes(l[0]))||ban.test(f.L.map(l=>l[1]).join(''))) bad.push(f.code) }
      return {n:A.SC.length,per,mv:A.MV.length,bad,codes:new Set(A.SC.map(f=>f.code)).size} }""")
    r.bad_if(o != {"n": 12, "per": {"rest": 2, "normal": 2, "pick": 2, "rec": 2, "camp": 2, "final": 2}, "mv": 2, "bad": [], "codes": 12}, f"出道後的十二段對話內容不對 {o}")
    # 階段:出道前、宣傳期沒有;宣傳期結束後 7 天是休息週;回歸日往回算
    o = await pg.evaluate("""()=>{ const o={}, k=d=>{ const p=seasonPhase(d); return p?p.k+(p.d??'')+'/'+p.n:null }; S.debuted=false; o.pre=[k(100),!!seasonBlocks(100)]; sn.base(); const e=DEBUT_DAY+28;
      o.promo=[k(DEBUT_DAY+3),!!seasonBlocks(DEBUT_DAY+3)]; o.rest=[k(e),k(e+6),k(e+7)]; const cb=e+60; S.comeback=cb; o.far=k(e+10); o.ph=[29,28,22,21,15,14,8,7,1].map(d=>k(cb-d)); o.after=[k(cb),k(cb+27),k(cb+28)];
      o.mv=[6,5,4,3].map(d=>!!SEASON.mvDay(cb-d)); S.comeback=e+3; o.restCb=k(e); return o }""")
    r.bad_if(o != {"pre": [None, False], "promo": [None, False], "rest": ["rest/1", "rest/7", "normal/1"], "far": "normal50/1", "ph": ["normal29/1", "pick28/1", "pick22/7", "rec21/1", "rec15/7", "camp14/1", "camp8/7", "final7/1", "final1/7"],
                   "after": [None, None, "normal/1"], "mv": [False, True, True, False], "restCb": "final3/5"}, f"階段的判斷不對 {o}")
    # 作息:平常的週三、週五(攝影棚)、週六(下午放假)、週日照舊;休息週;選歌、錄音、集訓、拍 MV、總彩排
    o = await pg.evaluate("""()=>{ const o={}; sn.base(); const e=DEBUT_DAY+28, d0=e+14, W=sn.wd(d0,3), F=sn.wd(d0,5), Sa=sn.wd(d0,6), Su=sn.wd(d0,0), where=()=>[...new Set(M.map(m=>S.where[m.id]))].join(), doing=()=>[...new Set(M.map(m=>S.doing[m.id]))].join();
      o.wed=sn.names(W); o.asc=seasonBlocks(W).every((b,i,B)=>!i||b.at>B[i-1].at); o.w7=[sn.at(W,6*60+30).n,S.where.hy,S.doing.hy,S.doing.ys]; o.w10=sn.at(W,10*60).n; o.w14=[sn.at(W,14*60).n,where(),doing()];
      o.w17=[sn.at(W,17*60+10).n,M.every(m=>['living','kitchen'].includes(S.where[m.id])),doing()]; o.w19=sn.at(W,19*60+30).n; o.fri=[sn.at(F,14*60).n,where(),doing()]; o.sat=[sn.at(Sa,10*60).n,sn.at(Sa,14*60).n,sn.at(Sa,17*60+10).n]; o.sun=[!!seasonBlocks(Su),sn.at(Su,14*60).n];
      const R=sn.wd(e,2); o.rest=seasonPhase(R)?.k==='rest'?[sn.names(R),sn.at(R,7*60).n,sn.at(R,14*60+30).n,where(),doing(),seasonStress(2)]:null; sn.at(W,14*60); o.stress=[seasonStress(2),(sn.at(Sa,14*60),seasonStress(2)),(sn.at(Sa,10*60),seasonStress(1))];
      const cb=sn.wd(e+70,5); S.comeback=cb; const day=(lo,hi,w)=>{ for(let d=cb-lo;d<=cb-hi;d++) if(dateOf(d).getDay()===w&&!mileHoliday(d)) return d; return null };
      const pk=day(28,22,1); o.pick=[sn.at(pk,14*60).n,where(),doing()]; const rc=day(21,15,2); sn.at(rc,14*60); o.rec=[blockAt().b.n,M.every(m=>['studio','vocal'].includes(S.where[m.id])),doing()];
      const cp=day(14,8,2); o.camp=[sn.at(cp,14*60).n,sn.at(cp,19*60).n,where(),sn.at(cp,20*60+10).n,sn.at(cp,21*60+10).n]; const cs=day(14,8,6); o.campSat=cs?sn.at(cs,15*60).n:'編舞集訓';
      o.mv=[sn.names(cb-5),(sn.at(cb-5,12*60),where()),doing(),sn.at(cb-4,21*60+10).n]; o.fin=[sn.at(cb-7,14*60).n,sn.at(cb-2,14*60).n,sn.at(cb-1,14*60).n,sn.at(cb-1,17*60+10).n];
      S.debuted=false; S.promo=null; S.promoHist=[]; S.comeback=null; o.trainee=sn.at(sn.wd(100,3),10*60).n; return o }""")
    r.bad_if(o["wed"] != "補眠,起床,晨間運動,早餐,個人行程,午餐,團體練習,粉絲時間,晚餐,自主練習,宿舍時間,睡覺" or not o["asc"] or o["w7"] != ["補眠", "practice", "晨間拉筋", "還在睡"] or o["w10"] != "個人行程" or o["w14"] != ["團體練習", "practice", "團體練習・舞蹈"]
             or o["w17"] != ["粉絲時間", True, "回粉絲信"] or o["w19"] != "自主練習" or o["fri"] != ["團體練習", "photo", "自製內容拍攝"] or o["sat"] != ["個人行程", "休假", "休假"] or o["sun"] != [False, "休假"]
             or o["rest"] != ["補眠,早午餐,休假,回顧會議,休假,晚餐,宿舍時間,睡覺", "補眠", "回顧會議", "practice", "看舞台影片", -4] or o["stress"] != [None, -4, None]
             or o["pick"] != ["團體練習", "studio", "選歌會議"] or o["rec"] != ["錄音", True, "錄音"] or o["camp"] != ["編舞集訓", "編舞集訓", "practice", "晚餐", "自主練習"] or o["campSat"] != "編舞集訓"
             or o["mv"] != ["起床,出發,MV 拍攝,回宿舍,宿舍時間,睡覺", "外出:MV 拍攝", "MV 拍攝", "宿舍時間"] or o["fin"] != ["回歸舞台練習", "總彩排", "總彩排", "總彩排"] or o["trainee"] != "個人課", f"出道後的作息不對 {o}")
    # 不扣分:下午那一段結束時人在客廳(粉絲時間)、攝影棚、放假,成長不比照練習生作息少
    o = await pg.evaluate("""()=>{ const o={}; sn.base(); const d0=DEBUT_DAY+42, sum=()=>M.reduce((t,m)=>t+['vocal','dance','rap','expr'].reduce((x,k)=>x+S.skill[m.id][k],0),0), keep=JSON.stringify(S.skill), sb=window.seasonBlocks;
      for(const [nm,w] of [['wed',3],['thu',4],['fri',5],['sat',6]]){ const d=sn.wd(d0,w); S.skill=JSON.parse(keep); sn.at(d,17*60+30); const a=sum(); growthOnSlotEnd(); const mine=sum()-a;
        window.seasonBlocks=null; S.skill=JSON.parse(keep); sn.at(d,17*60+30); const b=sum(); growthOnSlotEnd(); const old=sum()-b; window.seasonBlocks=sb; o[nm]=[mine>=old-1e-9,old>0] }
      S.skill=JSON.parse(keep); return o }""")
    r.bad_if(o != {"wed": [True, True], "thu": [True, True], "fri": [True, True], "sat": [True, True]}, f"出道後下午的成長比練習生作息少 {o}")
    # 手機行程:階段和下一步;一週的安排
    o = await pg.evaluate("""async()=>{ const o={}; sn.base(); const e=DEBUT_DAY+28; sn.at(e+1,10*60); o.rest=/休息週・第 2 天/.test(seasonNotice()); sn.at(e+20,10*60); o.idle=/活動期之間/.test(seasonNotice());
      const cb=sn.wd(e+70,5); S.comeback=cb; sn.at(cb-40,10*60); o.far=/還有 40 天/.test(seasonNotice())&&/選歌週/.test(seasonNotice()); sn.at(cb-12,10*60); const t=seasonNotice(); o.camp=[t.includes('回歸準備・編舞集訓')&&/第 3 天/.test(t),/還有 12 天/.test(t),/拍 MV/.test(t)];
      o.txt=[seasonDayText(cb-11),/MV 拍攝/.test(seasonDayText(cb-5)),/總彩排/.test(seasonDayText(cb-1)),seasonDayText(cb+1)]; sn.at(cb-9,10*60);
      window.openPhone?.(); await sn.sleep(300); document.querySelector('[data-app="sched"]')?.click(); await sn.sleep(300); const ph=document.querySelector('#phone')?.innerText||document.querySelector('.phone')?.innerText||''; o.phone=[/回歸準備・編舞集訓/.test(ph),/MV 拍攝/.test(ph),/編舞集訓・下午練到晚上八點/.test(ph)]; return o }""")
    r.bad_if(o["rest"] is not True or o["idle"] is not True or o["far"] is not True or o["camp"] != [True, True, True] or o["txt"][0] != "<em>編舞集訓</em>・下午練到晚上八點" or o["txt"][1:] != [True, True, None] or o["phone"] != [True, True, True], f"手機行程上的階段不對 {o}")
    await r.audit("手機行程・回歸準備的階段", "#stage")
    # 階段開始那天的群組通知:每個階段一輪只說一次
    o = await pg.evaluate("""async()=>{ const o={}; window.closePhone?.(); await sn.sleep(200); sn.base(); const e=DEBUT_DAY+28, cb=sn.wd(e+70,5); __say.length=0; const go=d=>{ S.day=d; S.min=360; S.slot=0; timelineOnDayStart() };
      go(e); go(e+1); o.rest=__say.filter(x=>x[1]==='he').map(x=>x.join()).join('|'); S.comeback=cb; __say.length=0; const n0=()=>__say.length; const got=[]; for(const d of [40,28,27,21,14,7,6]){ const n=n0(); go(cb-d); got.push(__say.slice(n).map(x=>x[1]).join('+')) } o.say=got.join(); o.told=Object.keys(S.season.told).sort().join(); return o }""")
    r.bad_if(o != {"rest": "group,he", "say": ",ys,,hr,hy,tr,", "told": "camp,final,pick,rec,rest"}, f"階段開始的群組通知不對 {o}")
    # 對話:集訓的下午走進練習室就演、只留在場的三個人;一天一段;隔天晚上演第二段;這一輪演過的不再演
    o = await pg.evaluate("""async()=>{ const o={}; sn.base(); const e=DEBUT_DAY+28, cb=sn.wd(e+70,5); S.comeback=cb; const day=(lo,hi,w)=>{ for(let d=cb-lo;d<=cb-hi;d++) if(dateOf(d).getDay()===w&&!mileHoliday(d)) return d };
      const d1=day(14,8,3); __toast.length=0; sn.at(d1,10*60); o.morning=!!SEASON.sceneNow(); sn.at(d1,15*60); const x=SEASON.sceneNow(); o.code=x?.f.code; o.who=x.f.who.map(id=>[S.where[id],S.doing[id]].join()); await sn.sleep(700); o.toast=__toast.filter(t=>/集訓/.test(t)).length;
      const keep=JSON.stringify(M.map(m=>[S.m[m.id].xp,S.m[m.id].stress,S.m[m.id].heart])); visit('practice'); for(let i=0;i<40&&!D;i++) await sn.sleep(50); o.cast=[...V.present].sort().join()===[...x.f.who].sort().join(); o.t=await sn.run(0); await sn.sleep(200);
      o.done=[S.season.seen['ssn-camp-1']==='c'+cb,S.season.last===S.day,!!SEASON.sceneNow(),V?.present?.length>=3]; await sn.quit(); sn.at(d1,19*60); o.sameDay=!!SEASON.sceneNow();
      sn.at(d1+1,15*60); o.next2=SEASON.sceneNow()?.f.code||null; sn.at(d1+1,19*60); o.next3=SEASON.sceneNow()?.f.code||null; S.season.seen['ssn-camp-2']='c'+cb; sn.at(d1+2,19*60); o.none=!!SEASON.sceneNow();
      /* 沒去:什麼都沒少 */ const k2=JSON.stringify(M.map(m=>[S.m[m.id].xp,S.m[m.id].heart])); sn.at(cb-7,14*60); o.fin=SEASON.sceneNow()?.f.code; sn.at(cb-6,10*60); o.skip=JSON.stringify(M.map(m=>[S.m[m.id].xp,S.m[m.id].heart]))===k2;
      sn.at(cb-2,14*60); o.fin2=SEASON.sceneNow()?.f.code; S.comeback=null; const F=sn.wd(e+14,5); sn.at(F,14*60); o.shoot=SEASON.sceneNow()?.f.code; sn.at(F-1,17*60+10); o.fan=SEASON.sceneNow()?.f.code; return o }""")
    r.bad_if(o["morning"] or o["code"] != "ssn-camp-1" or o["who"] != ["practice,編舞集訓"] * 3 or o["toast"] != 1 or not o["cast"] or "第十四次" not in o["t"] or o["done"] != [True, True, False, True] or o["sameDay"]
             or o["next2"] is not None or o["next3"] != "ssn-camp-2" or o["none"] or o["fin"] != "ssn-final-1" or not o["skip"] or o["fin2"] != "ssn-final-2" or o["shoot"] != "ssn-shoot-1" or o["fan"] != "ssn-fan-1", f"各階段的對話不對 {o}")
    # 跟去看 MV 拍攝:手機行程有這一列,跟去演一段,當天只跟一次;沒跟去不會怎樣
    o = await pg.evaluate("""async()=>{ const o={}; sn.base(); const e=DEBUT_DAY+28, cb=sn.wd(e+70,5); S.comeback=cb; sn.at(cb-5,7*60); let it=promoItin(); o.early=it?.rows.find(x=>x.go==='season:mv')?.btn; sn.at(cb-5,10*60); it=promoItin(); o.head=it?.head; o.btn=it.rows.find(x=>x.go==='season:mv').btn.t;
      const m0=S.min, mood=S.m.ys.mood=50; promoGo('season:mv'); for(let i=0;i<40&&!D;i++) await sn.sleep(50); o.title=document.querySelector('#stage')?.innerText.includes('MV 拍攝現場'); o.cast=[...V.present].sort().join(); o.t=await sn.run(0); await sn.sleep(300);
      o.after=[S.season.mv===S.day,S.m.ys.mood>mood,S.min>m0,promoItin().rows.find(x=>x.go==='season:mv').btn.t]; await sn.quit(); sn.at(cb-3,10*60); o.other=!!promoItin()?.rows.some(x=>x.go==='season:mv'); return o }""")
    r.bad_if(o["early"] != {"t": "08:00 起", "off": 1} or o["head"] != "回歸準備・最後一週" or o["btn"] != "跟去" or not o["title"] or o["cast"] != "he,hr,ys" or "導演喊了卡" not in o["t"] or o["after"] != [True, True, True, "跟去了"] or o["other"], f"跟去看 MV 拍攝不對 {o}")
    await r.audit("MV 拍攝現場", "#stage")


async def g_focus(r):
    """每個月的重點(2026-12-29):月評後選重點和想多陪的成員 → 那一項成長比較快、陪她的成長加倍、看團體練習那一堂加成 → 月評寫出這個月做了什麼、做到時她們多說兩句、沒做到什麼都不少 → 出道那天的回顧換成話題度。出道後不再有;週五下午不寫「評估」;粉絲信只提醒兩天"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ setPause('fc',true); window.fc={sleep:ms=>new Promise(k=>setTimeout(k,ms)),
      evalDay(from=20){ for(let d=from;d<DEBUT_DAY;d++) if(evalOn(d)) return d; return -1 },
      async runEval(d){ document.querySelector('.evbox')?.remove(); S.day=d; S.slot=2; S.min=1070; S.lastEval=null; growthOnSlotEnd(); await this.sleep(700); return document.querySelector('.evbox .evcard')?.innerText||'' },
      sk(){ return JSON.parse(JSON.stringify(S.skill)) },
      up(fn){ const a=this.sk(); fn(); const b=this.sk(), o={}; for(const id in b) for(const k in b[id]) if(b[id][k]-a[id][k]>1e-9) (o[id]=o[id]||{})[k]=b[id][k]-a[id][k]; S.skill=a; return o } } }""")
    # 第一次月評:還沒有重點 → 老師請代表決定;選舞蹈、多陪泰梨
    o = await pg.evaluate("""async()=>{ const o={}; S.focus=null; S.focusLog=null; S.focusN=null; o.now0=focusNow(); o.d=fc.evalDay(); o.t=await fc.runEval(o.d); o.btn=document.querySelector('#evOk')?.textContent; return o }""")
    r.bad_if(o["now0"] is not None or "請代表替她們決定一個重點" not in o["t"] or "你沒有到練習現場" not in o["t"] or "老師建議下一個重點" not in o["t"] or o["btn"] != "決定接下來的重點", f"第一次月評的卡片不對 {o}")
    await r.audit("月評", ".evbox")
    o = await pg.evaluate("""async()=>{ const o={}; document.querySelector('#evOk').click(); await fc.sleep(100); o.opts=[...document.querySelectorAll('.fc-opt')].map(b=>b.dataset.fk); o.sug=document.querySelectorAll('.fc-opt i').length; o.who=document.querySelectorAll('.fc-m').length;
      document.querySelector('[data-fk=dance]').click(); document.querySelector('[data-fw=tr]').click(); await fc.sleep(60); o.on=[...document.querySelectorAll('.fc-opt.on,.fc-m.on')].map(b=>b.dataset.fk||b.dataset.fw); return o }""")
    r.bad_if(o["opts"] != ["dance", "vocal", "expr", "rest"] or o["sug"] != 1 or o["who"] != 6 or o["on"] != ["dance", "tr"], f"選重點的畫面不對 {o}")
    await r.audit("選重點", ".evbox")
    # 2026-12-30:對話、月評卡開著時,提示放上面,不蓋住最下面的台詞;平常照舊在下面
    o = await pg.evaluate("""async()=>{ const mid=()=>{ const b=document.querySelector('#toast2').getBoundingClientRect(); return (b.top+b.bottom)/2/innerHeight }, o={}, v=document.querySelector('#visit'), e=document.querySelector('.evbox');
      toast2('測試'); o.card=mid(); e.classList.remove('evbox'); toast2('測試'); o.map=mid(); v.classList.add('on'); toast2('測試'); o.talk=mid(); v.classList.remove('on'); e.classList.add('evbox'); return o }""")
    r.bad_if(o["card"] > .2 or o["talk"] > .2 or o["map"] < .8, f"提示的位置不對 {o}")
    o = await pg.evaluate("""async()=>{ const o={}; document.querySelector('#fcOk').click(); await fc.sleep(100); o.f=[S.focus?.k,S.focus?.who]; o.box=!!document.querySelector('.evbox'); o.pause=[...pausers].includes('eval'); o.now=focusNow(); o.log=S.focusLog.length; return o }""")
    r.bad_if(o["f"] != ["dance", "tr"] or o["box"] or o["pause"] or o["now"]["join"] != 0 or o["now"]["goal"] != 8 or o["log"] != 1, f"選完重點之後不對 {o}")
    # 成長:重點那一項 ×1.35、其他不變;多陪的人陪練 ×2;同一個時段陪幾次都算一次
    o = await pg.evaluate("""()=>{ const o={}, F=S.focus; S.day=fc.evalDay()+2; S.slot=1;
      const a=fc.up(()=>growthGrow('ys','dance',1)).ys.dance, e=fc.up(()=>growthGrow('ys','expr',1)).ys.expr; S.focus=null; const a0=fc.up(()=>growthGrow('ys','dance',1)).ys.dance, e0=fc.up(()=>growthGrow('ys','expr',1)).ys.expr; S.focus=F;
      o.focus=[a/a0,e/e0]; S.focusN=null;
      const t=fc.up(()=>coachGrowth('tr','practice')).tr.dance; S.focus={...F,who:null}; const t0=fc.up(()=>coachGrowth('tr','practice')).tr.dance; S.focus=F; o.who=t/t0;
      coachGrowth('ys','studio'); S.slot=3; coachGrowth('ys','studio'); o.n=[S.focusN.join,S.focusN.c.tr,S.focusN.c.ys]; o.rep=S.focusN.rep.tr.dance>0; return o }""")
    r.bad_if(abs(o["focus"][0] - 1.35) > .01 or abs(o["focus"][1] - 1) > .001 or abs(o["who"] - 2) > .05 or o["n"] != [2, 1, 2] or not o["rep"], f"重點和陪練的成長不對 {o}")
    # 下午的團體練習:代表到場,那一堂 ×1.5,算一次;沒到場照舊
    o = await pg.evaluate("""()=>{ const o={}; let d=fc.evalDay()+2; while(dateOf(d).getDay()!==1) d++; S.day=d; S.slot=2; S.focusN=null; for(const m of M) S.where[m.id]='practice';
      const keep=JSON.stringify([S.m,S.bond]); const run=ent=>{ S.entered=ent; const u=fc.up(()=>growthOnSlotEnd()); [S.m,S.bond]=JSON.parse(keep); return u.he.dance };
      const no=run([]); o.n0=S.focusN?.watch||0; const yes=run(['practice']); o.n1=[S.focusN.watch,S.focusN.join]; o.ratio=yes/no; S.entered=[]; return o }""")
    r.bad_if(o["n0"] != 0 or o["n1"] != [1, 1] or abs(o["ratio"] - 1.364) > .03, f"看團體練習的加成不對 {o}")   # 那一堂課 ×1.5;人在練習室本來就有的那一點(.03)不變,合起來約 1.36 倍
    # 手機行程寫出這個月的重點
    await pg.evaluate("S.focusN.join=3; openPhone(); document.querySelector('[data-app=sched]')?.click()"); await pg.wait_for_timeout(600)
    t = await pg.evaluate("document.querySelector('#phone .pfocus')?.innerText||''")
    r.bad_if("這個月的重點:舞蹈" not in t or "多陪尹泰梨" not in t.replace(" ", "") and "泰梨" not in t or "3/8" not in t, f"手機行程沒有寫這個月的重點「{t}」")
    await r.audit("手機行程的重點", "#phone"); await pg.evaluate("closePhone()"); await pg.wait_for_timeout(300)
    # 沒做到:卡片照常、什麼都不少;做到:多一段她們的話
    o = await pg.evaluate("""async()=>{ const o={}, d=fc.evalDay(fc.evalDay()+5); S.focusN.join=3; S.focusN.watch=1; const a=fc.sk(), mood=M.map(m=>S.m[m.id].mood);
      o.t=await fc.runEval(d); o.hit=!!document.querySelector('.ev-hit'); const b=fc.sk(); o.down=Object.keys(a).some(id=>Object.keys(a[id]).some(k=>b[id][k]<a[id][k]-1e-9)); o.mood=M.every((m,i)=>S.m[m.id].mood>=mood[i]); o.log=S.focusLog.at(-1); return o }""")
    r.bad_if(o["hit"] or o["down"] or not o["mood"] or "這個月的重點是舞蹈" not in o["t"] or "你陪了 3 次練習,其中 1 次是下午的團體練習" not in o["t"] or "陪滿 8 次" not in o["t"] or o["log"]["hit"] or o["log"]["join"] != 3, f"沒做到重點的月評不對 {o}")
    await r.audit("月評 沒做到", ".evbox")
    o = await pg.evaluate("""async()=>{ const o={}; document.querySelector('#evOk').click(); await fc.sleep(80); o.keep=[...document.querySelectorAll('.fc-opt.on,.fc-m.on')].map(b=>b.dataset.fk||b.dataset.fw); document.querySelector('[data-fk=vocal]').click(); await fc.sleep(40); document.querySelector('#fcOk').click(); await fc.sleep(80);
      const d=fc.evalDay(S.day+5); S.focusN={join:9,watch:4,last:'',c:{tr:5,hr:2},cl:{},rep:{hr:{vocal:.6}}}; S.evalSnap.hr.vocal=S.skill.hr.vocal-1.2; const v0=S.skill.ys.vocal;
      o.t=await fc.runEval(d); o.hit=!!document.querySelector('.ev-hit'); o.lines=document.querySelectorAll('.evbox .evl').length; o.first=document.querySelector('.evbox .evl b')?.textContent; o.tag=[...document.querySelectorAll('.ev-tag')].map(e=>e.textContent); o.up=S.skill.ys.vocal>v0; o.log=S.focusLog.at(-1); return o }""")
    r.bad_if(o["keep"][1:] != ["tr"] or not o["hit"] or o["lines"] != 2 or o["first"] != "泰梨" or "你陪了 5 次" not in o["tag"] or "這個月多陪的人" not in o["tag"] or not o["up"] or not o["log"]["hit"] or "這個月的重點是聲樂" not in o["t"] or "河嵐的唱功" not in o["t"] or "是你這個月帶出來的" not in o["t"] or "合音站得住了" not in o["t"], f"做到重點的月評不對 {o}")
    await r.audit("月評 做到", ".evbox")
    # 休息調整:每天壓力多放一點、默契多一點
    o = await pg.evaluate("""async()=>{ const o={}; document.querySelector('#evOk').click(); await fc.sleep(80); document.querySelector('[data-fk=rest]').click(); await fc.sleep(40); document.querySelector('[data-fw=""]').click(); await fc.sleep(40); document.querySelector('#fcOk').click(); await fc.sleep(80);
      o.f=[S.focus.k,S.focus.who]; S.day+=2; S.slot=4; for(const m of M){ S.m[m.id].stress=40; S.where[m.id]='bed_'+m.id } const b0=teamBond(); const keep=JSON.stringify(S.m); growthOnSlotEnd(); await fc.sleep(120); o.rest=[S.m.ys.stress,Math.round((teamBond()-b0)*100)/100];
      S.m=JSON.parse(keep); const F=S.focus; S.focus=null; const b1=teamBond(); growthOnSlotEnd(); await fc.sleep(120); o.plain=[S.m.ys.stress,Math.round((teamBond()-b1)*100)/100]; S.focus=F; return o }""")
    r.bad_if(o["f"] != ["rest", None] or o["rest"] != [38, .1] or o["plain"] != [40, 0], f"休息調整的效果不對 {o}")
    # 出道那天的回顧:換成話題度,只算一次;沒陪過也不會少
    o = await pg.evaluate("""async()=>{ const o={}; document.querySelectorAll('.bigev').forEach(e=>e.remove()); S.day=DEBUT_DAY-1; S.yearRev=0; S.hype=10; let n=0; yearReview(()=>n++); o.early=[n,S.hype,S.yearRev];
      S.day=DEBUT_DAY; S.focusLog=[{k:'dance',hit:true,join:20,watch:5},{k:'vocal',hit:true,join:20,watch:5},{k:'expr',hit:false,join:6,watch:0},{k:null,hit:false,join:0,watch:0}]; S.focusN={join:14,watch:2,last:'',c:{},cl:{},rep:{}};
      yearReview(()=>n++); await fc.sleep(300); o.t=document.querySelector('.bigev .bigcard')?.innerText||''; o.hype=S.hype; return o }""")
    r.bad_if(o["early"] != [1, 10, 0] or o["hype"] != 12.5 or "你陪了她們 60 次練習,其中 12 次是下午的團體練習" not in o["t"] or "3 個月的重點裡,做到了 2 個" not in o["t"] or "話題度 +2.5" not in o["t"], f"出道那天的回顧不對 {o}")
    await r.audit("這一年", ".bigev")
    o = await pg.evaluate("""async()=>{ const o={}; let n=0; document.querySelector('.bigev .cardOk').click(); await fc.sleep(750); yearReview(()=>n++); o.again=[n,S.hype,!!document.querySelector('.bigev')];
      S.yearRev=0; S.focusLog=null; S.focusN=null; S.hype=10; yearReview(()=>{}); await fc.sleep(300); o.t=document.querySelector('.bigev .bigcard')?.innerText||''; o.hype=S.hype; document.querySelector('.bigev .cardOk').click(); await fc.sleep(750); return o }""")
    r.bad_if(o["again"] != [1, 12.5, False] or o["hype"] != 10 or "把自己練到了今天" not in o["t"], f"回顧算了第二次,或沒陪過時不對 {o}")
    # 出道後:沒有重點、成長不加成、週五下午不寫「評估」(2026-12-30 起出道後的週五下午在攝影棚拍自製內容)
    o = await pg.evaluate("""()=>{ const o={}; S.focus={k:'dance',who:'tr',day:1}; let d=DEBUT_DAY+60; while(dateOf(d).getDay()!==5) d++; S.day=d; S.debuted=true; S.promo=null; S.min=840; S.slot=2; assign();
      o.now=focusNow(); o.doing=[...new Set(Object.values(S.doing))]; const a=fc.up(()=>growthGrow('ys','dance',1)).ys.dance; S.focus=null; o.same=Math.abs(a-fc.up(()=>growthGrow('ys','dance',1)).ys.dance)<1e-9;
      coachGrowth('tr','practice'); o.n=S.focusN?.join||0; S.day=100; while(dateOf(S.day).getDay()!==5) S.day++; assign(); o.before=[...new Set(Object.values(S.doing))]; return o }""")
    r.bad_if(o["now"] is not None or "評估" in o["doing"] or o["doing"] != ["自製內容拍攝"] or not o["same"] or o["n"] or "評估" not in o["before"], f"出道後不對 {o}")
    # 粉絲信:只提醒信到的那天和隔天
    o = await pg.evaluate("""async()=>{ const o=[], t0=window.toast2; let n=0; window.toast2=t=>{ if(/拿著一封信/.test(t)) n++ }; S.day=DEBUT_DAY+70; S.debuted=true; S.groupName=S.groupName||'測試'; S.fanName='星光'; S.fanc=S.fanc||{}; S.fanc.let={read:[],cur:{id:'hy',n:0,d:S.day},next:S.day};
      for(const add of [0,1,2,3]){ n=0; S.day=DEBUT_DAY+70+add; S.min=1200; S.slot=3; V=null; assign(); await fc.sleep(650); o.push([n,S.where.hy,fancKey()]) } window.toast2=t0; return o }""")
    r.bad_if([x[0] for x in o] != [1, 1, 0, 0] or any(x[1] != "living" for x in o), f"粉絲信的提醒不對(應該只有前兩天){o}")
    r.notes.append("月評三種、選重點、成長倍率、出道回顧、出道後、粉絲信提醒")


async def g_smooth(r):
    """2026-12-25:A55 停頓的修正(圖一張一張備好再出現)還在:對話、演唱會、過場;底下的地圖不會在過場中重畫。"""
    await r.boot()
    await r.start()
    pg = r.pg
    t = await pg.evaluate("[punZh('(站直。)nes'),punZh('我会去'),punZh('這首叫 Chase'),punZh('(好。)OK')]")
    r.bad_if(t != ["(站直。)", "我會去", "這首叫 Chase", "(好。)OK"], f"句尾黏著的英文碎字沒有拿掉,或拿錯了 {t}")
    await pg.evaluate("""testPlay({code:'smooth',type:'casual',who:M.map(m=>m.id),room:'practice',at:'practice',nodes:{start:{L:[['ys','今天先跑一次全曲。','smile'],['he','好!','laugh']],C:[]}}},()=>{})""")
    r.bad_if(not await pg.evaluate("document.querySelector('#visit').classList.contains('prep')"), "對話進場沒有先把圖備好")
    await pg.wait_for_timeout(2500)
    o = await pg.evaluate("({prep:document.querySelector('#visit').classList.contains('prep'),hold:document.querySelectorAll('[data-hold]').length,n:document.querySelectorAll('#vppl img[data-id]').length,t:document.querySelector('#vtext').textContent})")
    r.bad_if(o["prep"] or o["hold"] or o["n"] != 5 or not o["t"], f"對話進場後畫面沒有完整出現({o})")
    await pg.evaluate("D=null; stageReset(); $('#visit').classList.remove('on'); V=null; setPause('visit',false)")
    await pg.evaluate("concertBench()")
    await pg.wait_for_timeout(5500)
    o = await pg.evaluate("[...document.querySelectorAll('#cnView .cnfig')].map(f=>[f.naturalHeight,Math.round(f.clientHeight*devicePixelRatio)])")
    r.bad_if(any(a < b or a > 1000 for a, b in o), f"演唱會台上的小人沒有用剛好大小的圖({o})")
    await pg.wait_for_function("window.BGM_SCENE==='concert'", timeout=4000)   # 2026-12-27:演唱會有自己的背景音樂
    await pg.mouse.click(5, 5)
    await pg.wait_for_timeout(700)
    bn = await pg.evaluate("bgmNow()")
    r.bad_if(bn["track"] != "concert_1.m4a" or bn["err"], f"演唱會沒有放自己的背景音樂({bn})")
    await pg.evaluate("document.querySelector('#cnView .cnskip')?.click()")
    await pg.wait_for_timeout(900)
    await pg.evaluate("void cinePlay(CINE.first_day({}),()=>{})")
    await pg.wait_for_timeout(6500)
    o = await pg.evaluate("({n:document.querySelectorAll('.cine .cn-shot').length,hold:document.querySelectorAll('.cine [data-hold]').length,cap:document.querySelector('.cine .cn-cap')?.textContent||''})")
    r.bad_if(not o["n"] or o["hold"], f"過場的鏡頭沒有出現({o})")
    await pg.evaluate("document.querySelector('.cine .cn-skip')?.click()")
    await pg.wait_for_timeout(1000)
    r.bad_if(await pg.evaluate("!!document.querySelector('.cine')"), "過場略過以後沒有關掉")

async def g_duo(r):
    """兩人默契(2026-12-29):自己待在一起只到 60、已經超過的不倒退、代表帶的不設限 → 十組各三段劇情的內容檢查 → 到了門檻,晚上有空的那一段兩人會待在一起聊,
    走進去旁聽、加入;一天一段、看過不重排 → 搭檔每天 +1、到 100 自動結束 → 五人關係圖(點數字、重看、指定搭檔)→ 編舞算得出誰站誰旁邊。"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ RD.speed='instant'; setPause('duo',true); window.__toast=[]; window.toast2=t=>{ __toast.push(String(t)) };
      window.du={sleep:ms=>new Promise(k=>setTimeout(k,ms)),
        at(d,min){ S.day=d; while(dateOf(S.day).getDay()===0) S.day++; S.min=min; S.slot=slotOfMin(min); S.sick=null; S.ovh=null; assign(); return blockAt().b.n },
        async run(pick){ const out=[]; for(let i=0;i<90;i++){ const j=document.querySelector('#vopts [data-ov]'); if(j) break; if(!D) break; const c=[...document.querySelectorAll('#vopts .choice')]; if(c.length) c[Math.min(pick,c.length-1)].click(); else { out.push(document.querySelector('#vtext').textContent); document.querySelector('#vbox').click() } await this.sleep(25) } return out.join('|') } } }""")
    o = await pg.evaluate("""()=>{ const o={}; for(const k of Object.keys(S.bond)) S.bond[k]=40; S.seen={}; S.buddy=null;
      addBond(['ys','tr'],100,true); o.cap=bondOf('ys','tr'); o.t1=__toast.length; S.bond['tr-ys']=70; addBond(['ys','tr'],5,true); o.keep=bondOf('ys','tr'); addBond(['ys','tr'],5); o.man=bondOf('ys','tr');
      addBond(['ys','tr'],5); o.t80=__toast.filter(t=>/默契到 80/.test(t)).length; S.bond['he-hr']=59.99; addBond(M.map(m=>m.id),.04,true); o.grp=[bondOf('he','hr'),bondOf('ys','tr'),+bondOf('hy','he').toFixed(2)]; return o }""")
    r.bad_if(o != {"cap": 60, "t1": 1, "keep": 70, "man": 75, "t80": 1, "grp": [60, 80, 40.04]}, f"自動只到 60、超過的不倒退、代表帶的照加 {o}")
    o = await pg.evaluate("""()=>{ const bad=[], SC=DUO_SC, ids=M.map(m=>m.id), ban=/打歌|一位|主打歌|出道曲|宣傳服|粉絲|應援|頭髮|瀏海|馬尾|外套|圍巾|帽子|眼鏡|下雪|下雨|夏天|冬天|春天|秋天|製作人|經紀人|妳們代表|您/;
      let n=0; for(const a of ids) for(const b of ids){ if(a>=b) continue; const k=a+'-'+b; for(const t of [60,80,100]){ const f=SC[k]?.[t]; if(!f){ bad.push(k+t+' 沒有'); continue } n++;
        const two=[a,b], L=[...f.H,...f.J.start.L,...f.J.start.C.flatMap(c=>c.r)], txt=[f.t,f.sc,...L.map(l=>l[1]),...f.J.start.C.map(c=>c.t)].join('|');
        if(f.H.filter(l=>l[0]).length<6) bad.push(k+t+' 旁聽太短'); if(L.some(l=>l[0]&&!two.includes(l[0]))) bad.push(k+t+' 出現別人');
        if(!two.every(id=>f.H.some(l=>l[0]===id))) bad.push(k+t+' 有人沒開口'); if(L.some(l=>l[0]&&!EXPR.includes(l[2]))) bad.push(k+t+' 表情');
        if(f.J.start.C.length<2||f.J.start.C.some(c=>!two.includes(c.to)||!c.r.length||!(c.g>0)||!(gainFromChoice(c.to,c).xp>0)||(c.bw&&!two.includes(c.bw)))) bad.push(k+t+' 選項(每個都要真的加得到好感)');
        if(!f.rooms.length||f.rooms.some(x=>!PL[x]||!PL[x].open.some(s=>f.sl.includes(s)))) bad.push(k+t+' 房間');
        if(ban.test(txt)) bad.push(k+t+' 用詞 '+txt.match(ban)[0]); if(/你/.test(f.J.start.C.map(c=>c.t).join(''))) bad.push(k+t+' 代表對成員要說妳');
        if(L.some(l=>l[0]&&/妳/.test(l[1])&&/代表/.test(l[1])&&!/妳們|妳[^,。]*歐尼|歐尼|隊長|河嵐|泰梨|日和|夏恩|藝瑟/.test(l[1]))) bad.push(k+t+' 成員對代表要說你') } }
      return {n,bad,titles:new Set(Object.values(SC).flatMap(x=>Object.values(x).map(f=>f.t))).size} }""")
    r.bad_if(o["n"] != 30 or o["bad"] or o["titles"] != 30, f"十組各三段的內容不對 {o}")
    # 泰梨和藝瑟到 60:晚上自主練習那一段兩人被帶到練習室,走進去先旁聽、再加入
    o = await pg.evaluate("""async()=>{ const o={}; for(const k of Object.keys(S.bond)) S.bond[k]=40; S.seen={}; S.bond['tr-ys']=62; S.bond['he-hr']=100; S.entered=[];
      o.pend=duoPending().map(x=>x.k+x.t); o.badge=duoBadge(); o.block=du.at(40,1140); const e=OVH.live(); o.live=e&&[e.code,e.room,S.where.ys,S.where.tr]; o.n=S.ovh.n;
      const b0=bondOf('ys','tr'); visit('practice'); for(let i=0;i<40&&!D;i++) await du.sleep(50); o.tag=!!document.querySelector('#visit .vhear'); o.sc=document.querySelector('#vscene')?.textContent||'';
      o.h=await du.run(0); o.join=[...document.querySelectorAll('#vopts [data-ov]')].map(b=>b.dataset.ov); return o }""")
    r.bad_if(o["pend"] != ["he-hr60", "tr-ys60"] or not o["badge"] or o["block"] != "自主練習" or o["live"] != ["duo-tr-ys-60", "practice", "practice", "practice"] or o["n"] != 0 or not o["tag"]
             or "幫我數" not in o["h"] or "寫小字一點" not in o["h"] or o["join"] != ["join", "stay"], f"到 60 的那一段沒有排進自主練習或旁聽不對 {o}")
    await r.audit("兩人默契 旁聽完", "#visit")
    o = await pg.evaluate("""async()=>{ const o={}; document.querySelector('#vopts [data-ov=join]').click(); await du.sleep(120); o.j=await du.run(0); await du.sleep(200); o.bond=bondOf('ys','tr'); o.seen=S.seen['duo-tr-ys-60']===S.day;
      D=null; stepStop(); document.querySelector('#leave')?.click(); if(V) backOut(); await du.sleep(600);
      o.pend=duoPending().map(x=>x.k+x.t); du.at(S.day,1320); o.same=OVH.live()?.code?.startsWith('duo-')||false;
      o.block=du.at(S.day+1,1320); const e=OVH.live(); o.next=e&&[e.code,e.room,S.where.he===e.room,S.where.hr===e.room]; return o }""")
    r.bad_if("取消資格" not in o["j"] or "不准偷看我" not in o["j"] or o["bond"] != 66 or not o["seen"] or o["pend"] != ["he-hr60"] or o["same"]
             or o["block"] != "宿舍時間" or o["next"] != ["duo-he-hr-60", "living", True, True], f"加入之後、一天一段、隔天排下一組不對 {o}")
    # 搭檔:每天晚上 +1,到 100 自動結束
    o = await pg.evaluate("""()=>{ const o={}; S.buddy={k:'hy-tr',last:-1,n:0}; S.bond['hy-tr']=98.5; S.slot=4; S.absent=[]; growthOnSlotEnd(); o.a=[bondOf('hy','tr'),S.buddy?.n,S.absent.length]; growthOnSlotEnd(); o.same=bondOf('hy','tr');
      S.day++; S.slot=3; growthOnSlotEnd(); o.eve=bondOf('hy','tr'); S.slot=4; growthOnSlotEnd(); o.b=[bondOf('hy','tr'),S.buddy]; return o }""")
    r.bad_if(o != {"a": [99.5, 1, 1], "same": 99.5, "eve": 99.5, "b": [100, None]}, f"搭檔每天 +1、到 100 結束不對 {o}")
    # 五人關係圖
    o = await pg.evaluate("""async()=>{ const o={}; S.buddy=null; S.bond['tr-ys']=83; renderDrawer(); document.querySelector('#memBtn').click(); await du.sleep(300); o.dot=document.querySelector('#bondBtn').classList.contains('nw');
      document.querySelector('#bondBtn').click(); await du.sleep(500); const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
      o.n=[qa('.bd-n').length,qa('.bd-m').length,qa('.bd-map line').length]; const R=qa('.bd-n').map(b=>b.getBoundingClientRect()); o.hit=R.some((a,i)=>R.some((b,j)=>j>i&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom));
      q('[data-bk="tr-ys"]').click(); await du.sleep(100); o.h=q('.bd-info h3').textContent.replace(/\\s+/g,''); o.rows=qa('.bd-sc').map(x=>x.className.replace('bd-sc','').trim()+':'+x.querySelector('b').textContent);
      q('[data-bud]').click(); await du.sleep(100); o.bud=[S.buddy?.k,q('[data-bud]').textContent,q('[data-bk="tr-ys"]').classList.contains('bud')]; return o }""")
    r.bad_if(not o["dot"] or o["n"] != [10, 5, 10] or o["hit"] or o["h"] != "泰梨和藝瑟默契83" or o["rows"] != ["seen:數拍子的人", "rdy:新的一段", ":還沒看"] or o["bud"] != ["tr-ys", "取消搭檔", True], f"五人關係圖不對 {o}")
    await r.audit("五個人的默契", ".memcard")
    o = await pg.evaluate("""async()=>{ const o={}; const q=s=>document.querySelector(s); q('[data-rd="60"]').click(); await du.sleep(100); o.read=q('.bd-read')?.textContent||''; q('[data-rd=""]').click(); await du.sleep(100); o.back=!!q('.bd-sc');
      q('[data-bud]').click(); await du.sleep(100); o.off=S.buddy; q('.memcard .cardOk').click(); await du.sleep(700); o.closed=!q('.memcard.bondp');
      /* 打歌:站在一起的兩人默契 60 以上才加,最多 +4,休息的人那一組不算 */
      for(const k of Object.keys(S.bond)) S.bond[k]=50; const adj=[['tr-ys',.5],['he-hr',.25],['hy-tr',.25]]; o.low=stageAdjPlus(adj,{});
      S.bond['tr-ys']=100; S.bond['he-hr']=80; S.bond['hy-tr']=60; o.mid=stageAdjPlus(adj,{}); o.rest=stageAdjPlus(adj,{ys:1}); for(const k of Object.keys(S.bond)) S.bond[k]=100; o.max=stageAdjPlus(adj,{}).plus; o.none=stageAdjPlus([],{}).plus;
      return o }""")
    r.bad_if("幫我數" not in o["read"] or not o["back"] or o["off"] is not None or not o["closed"], f"重看、取消搭檔、闔上不對 {o}")
    r.bad_if(o["low"] != {"plus": 0, "top": None} or abs(o["mid"]["plus"] - 2.5) > 1e-9 or o["mid"]["top"] != "tr-ys" or abs(o["rest"]["plus"] - 1) > 1e-9 or o["rest"]["top"] or o["max"] != 4 or o["none"] != 0, f"站在一起的加分不對 {o}")


async def g_confess(r):
    """說出口(2026-12-29):心動變戀人要她親口說過。出道前和出道頭兩天不演 → 一次一個人、好感高的先、隔七天 → 中途離開會再來 → 答應當下變戀人、「讓我想一想」什麼都不少而且三十天後再問 → 戀人滿十四天才到親密(有提示)→ 舊存檔不倒退"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ RD.speed='instant'; setPause('cf',true); window.__toast=[]; const t0=window.toast2; window.toast2=t=>{ __toast.push(String(t)); };
      window.cf={sleep:ms=>new Promise(k=>setTimeout(k,ms)), D:DEBUT_DAY,
        set(xp,heart){ M.forEach((m,i)=>{ const s=S.m[m.id]; s.xp=xp[i]; s.heart=heart; s.trust=80 }) },
        day(d){ S.day=d; S.min=900; S.slot=2; S.sick=null; S.promo=null; S.debuted=d>=DEBUT_DAY; for(const m of M) S.where[m.id]='practice' },
        st(){ return M.map(m=>stageOfXp(m.id)).join(',') },
        ready(id){ return recallReady(id,'practice')?.code||null },
        async open(id){ visitTalk('practice',id); for(let i=0;i<40&&!D;i++) await this.sleep(50) },
        async run(pick){ const out=[]; for(let i=0;i<80&&D;i++){ const c=[...document.querySelectorAll('#vopts .choice')]; if(c.length){ c[Math.min(pick,c.length-1)].click() } else { out.push(document.querySelector('#vtext').textContent); document.querySelector('#vbox').click() } await this.sleep(25) } return out.join('|') },
        async quit(){ D=null; stepStop(); document.querySelector('#leave')?.click(); if(V) backOut(); await this.sleep(700) } } }""")
    o = await pg.evaluate("""()=>{ const o={}; S.flags={}; S.flagAt={}; S.memx={}; S.recall=null; S.confess=null; S.confessOld={}; S.stageNow=null; cf.set([21000,22000,23000,24000,25000],75);
      cf.day(cf.D-5); o.pre=[cf.st(),confessTurn(),nextStageInfo('hr').extra]; cf.day(cf.D); o.d0=[cf.st(),confessTurn()]; cf.day(cf.D+1); o.d1=confessTurn();
      cf.day(cf.D+2); o.d2=[cf.st(),confessTurn(),M.map(m=>cf.ready(m.id)),nextStageInfo('hr').extra]; return o }""")
    five = "心動,心動,心動,心動,心動"
    r.bad_if(o["pre"] != [five, None, "出道之後"] or o["d0"] != [five, None] or o["d1"] is not None or o["d2"] != [five, "hr", [None, None, None, None, "confess-hr"], "她好像有話想對你說"], f"出道前後的條件不對 {o}")
    # 河嵐:開頭就離開 → 隔天再來;答應 → 戀人
    o = await pg.evaluate("""async()=>{ const o={}; await cf.open('hr'); o.code=D?.sn.code; await cf.sleep(60); await cf.quit(); cf.day(cf.D+3); o.again=cf.ready('hr'); await cf.open('hr'); await cf.sleep(80); o.cast=[...document.querySelectorAll('#vppl img[data-id]')].map(i=>i.dataset.id); return o }""")
    r.bad_if(o != {"code": "confess-hr", "again": "confess-hr", "cast": ["hr"]}, f"還沒回應就離開,應該隔天再來;畫面上只留她一個人 {o}")
    await r.audit("說出口 河嵐 開頭", "#visit")
    o = await pg.evaluate("""async()=>{ const o={}; __toast.length=0; o.t=await cf.run(0); await cf.quit(); o.st=cf.st(); o.f=[S.flags.hrConfess,S.stageAt['hr:戀人'],S.memx.hrConfess?.tone,S.memx.hrConfess?.w]; o.who=S.memx.hrConfess?.who; o.back=V?null:0; o.toast=__toast.filter(t=>/戀人/.test(t)).length; o.turn=confessTurn(); o.ready=cf.ready('hr');
      cf.day(cf.D+9); o.gap=confessTurn(); cf.day(cf.D+10); o.next=confessTurn(); return o }""")
    r.bad_if("我喜歡代表" not in o["t"] or "不可以反悔" not in o["t"] or o["st"] != "心動,心動,心動,心動,戀人" or o["f"] != [1, await pg.evaluate("cf.D+3"), "心動", 3] or o["toast"] != 1 or o["turn"] or o["ready"] or o["gap"] or o["next"] != "he" or o["who"] != ["hr"], f"河嵐答應之後不對 {o}")
    # 夏恩:「讓我想一想」→ 什麼都不少、滿七天才輪到下一位;三十天後再問(短的版本)
    o = await pg.evaluate("""async()=>{ const o={}; const x0=S.m.he.xp, m0=S.m.he.mood, h0=S.m.he.heart; await cf.open('he'); o.t=await cf.run(2); await cf.quit(); o.st=cf.st(); o.keep=[S.m.he.xp>=x0,S.m.he.mood>=m0,S.m.he.heart>=h0,!!S.flags.heConfessWait,!S.flags.heConfess];
      o.turn=[confessTurn()]; cf.day(cf.D+11); o.turn.push(confessTurn(),cf.ready('hy')); cf.day(cf.D+16); o.turn.push(confessTurn()); cf.day(cf.D+17); o.turn2=[confessTurn(),cf.ready('he')]; await cf.open('hy'); o.hy=await cf.run(1); await cf.quit(); o.st2=cf.st();
      cf.day(cf.D+39); o.early=cf.ready('he'); cf.day(cf.D+40); o.late=cf.ready('he'); await cf.open('he'); await cf.sleep(80); o.first=document.querySelector('#vtext').textContent; return o }""")
    r.bad_if("我喜歡你啦" not in o["t"] or "照樣每天去煩你" not in o["t"] or o["st"] != "心動,心動,心動,心動,戀人" or o["keep"] != [True] * 5 or o["turn"] != [None] * 4 or o["turn2"] != ["hy", None]
             or "沒有查字典" not in o["hy"] or o["st2"] != "心動,心動,戀人,心動,戀人" or o["early"] or o["late"] != "confess-he", f"讓我想一想之後不對 {o}")
    await r.audit("說出口 夏恩 再問一次", "#visit")
    o = await pg.evaluate("""async()=>{ const o={}; o.t=await cf.run(1); await cf.quit(); o.st=cf.st(); cf.day(cf.D+47); await cf.open('tr'); await cf.sleep(80); return o }""")
    r.bad_if("上次的事" not in o["t"] or "我喜歡你啦" in o["t"] or "不准放水" not in o["t"] or o["st"] != "心動,心動,戀人,戀人,戀人", f"再問一次那段不對 {o}")
    await r.audit("說出口 泰梨", "#visit")
    o = await pg.evaluate("""async()=>{ const o={}; o.tr=await cf.run(1); await cf.quit(); cf.day(cf.D+54); await cf.open('ys'); await cf.sleep(80); o.ys0=document.querySelector('#vscene')?.textContent||''; o.ys=await cf.run(0); await cf.quit(); o.st=cf.st(); return o }""")
    r.bad_if("I like you" not in o["tr"] or "發音好爛" not in o["tr"] or "不是隊長對代表的那一種" not in o["ys"] or "可是現在很好" not in o["ys"] or o["st"] != "戀人,戀人,戀人,戀人,戀人", f"泰梨、藝瑟那段不對 {o}")
    # 戀人滿十四天才到親密;日子到了升上去也有提示
    o = await pg.evaluate("""async()=>{ const o={}; cf.set([31000,31000,31000,31000,31000],95); const d=S.flagAt.ysConfess; cf.day(d+13); o.a=cf.st(); o.extra=nextStageInfo('ys').extra; S.stageNow=null; S.slot=1; growthOnSlotEnd(); __toast.length=0;
      cf.day(d+14); o.b=stageOfXp('ys'); S.slot=1; growthOnSlotEnd(); await cf.sleep(100); o.toast=__toast.filter(t=>/藝瑟和你的關係變成「(親密|多人親密)」/.test(t)).length; o.at=S.stageAt['ys:'+o.b]===d+14; return o }""")
    r.bad_if("親密" in o["a"].split(",")[0] or o["extra"] != "再多相處一些日子" or "親密" not in o["b"] or o["toast"] != 1 or not o["at"], f"戀人到親密的間隔不對 {o}")
    # 舊存檔:照舊規則已經是戀人、親密的不倒退;還沒出道的不算
    o = await pg.evaluate("""()=>{ const o={}; S.flags={}; S.flagAt={}; S.confess=null; S.recall=null; delete S.confessOld; cf.set([31000,21000,13000,21000,31000],95); S.m.he.heart=60; cf.day(cf.D+100); o.old=cf.st(); o.turn=confessTurn();
      delete S.confessOld; cf.day(cf.D-3); o.pre=cf.st(); cf.day(cf.D+2); o.post=[cf.st(),confessTurn()]; return o }""")
    r.bad_if(o["old"] != "親密,戀人,心動,心動,親密" or o["turn"] or "戀人" in o["pre"] or "親密" in o["pre"] or o["post"][1] not in ("ys", "hr") or "戀人" in o["post"][0], f"舊存檔的關係不對 {o}")
    r.notes.append("五個人的場景、想一想、再問一次、十四天、舊存檔")


async def g_loverfilm(r):
    """成為戀人的短動畫(2026-12-29):說出口、答應 → 對話一結束就在房間裡播(六段字幕、片名),播完只跳一次戀人的 CG → 相簿可以重看、可以略過;沒有影片的成員照舊只有 CG;清單裡 A、B 要成對而且有圖"""
    d = os.path.join(WWW, "assets")
    L = [k for k in json.load(open(os.path.join(d, "cgv", "list.json"), encoding="utf-8")) if k.startswith("film_")]
    r.bad_if(any(k[:-1] + ("b" if k[-1] == "a" else "a") not in L for k in L if k[-2:] in ("_a", "_b")), f"短動畫的 A、B 要成對({L})")
    r.bad_if(any(not os.path.exists(os.path.join(d, "cg", k + ".webp")) for k in L), "短動畫的影片沒有對應的圖")
    # 還沒做好的成員:檢查時借用同一位的「心動」當作 A、B
    async def lend(route):
        m = route.request.url.split("/film_")[1][:2]
        f = os.path.join(d, "cg", f"{m}_heart.webp")
        await route.fulfill(path=f, content_type="image/webp")
    await r.boot()
    await r.start()
    pg = r.pg
    if "film_ys_a" not in L:
        await pg.route("**/assets/cg/film_*", lend)
    await pg.evaluate("""()=>{ RD.speed='instant'; for(const k of ['a','b']) CG_VIDEO['film_ys_'+k]=CG_VIDEO['film_ys_'+k]||'assets/cgv/ys_heart.mp4'; for(const k of ['a','b']) delete CG_VIDEO['film_hr_'+k];
      window.lf={sleep:ms=>new Promise(k=>setTimeout(k,ms)), log:[],
        async talk(id){ S.day=DEBUT_DAY+(id==='ys'?3:12); S.min=900; S.slot=2; S.sick=null; S.promo=null; S.debuted=true; S.cg=Object.fromEntries(M.map(m=>[m.id,{信任:1,夥伴:1,心動:1}])); S.cgInit=true; S.cgNew=[];
          for(const m of M){ S.where[m.id]='practice'; const s=S.m[m.id]; s.xp=m.id===id?24000:12000; s.heart=75; s.trust=80 }
          visit('practice'); for(let i=0;i<60&&!V;i++) await this.sleep(50); await this.sleep(900); talk(id); for(let i=0;i<40&&!D;i++) await this.sleep(50); const code=D?.sn.code;
          for(let i=0;i<80&&D;i++){ const c=document.querySelector('#vopts .choice'); c?c.click():document.querySelector('#vbox').click(); await this.sleep(25) } return code },
        watch(){ this.log=[]; this.cg=0; const seen=new Set(); this.iv=setInterval(()=>{ for(const s of document.querySelectorAll('.cine .cn-shot')){ if(!s._on||seen.has(s)) continue; seen.add(s); this.log.push([s.querySelector('.cn-cap,.cn-title b')?.textContent||'',s]) }
            for(const x of this.log){ const v=x[1].querySelector?.('video'); if(v&&v.currentTime>.3) x[2]=1 } const c=document.querySelector('#cgView'); if(c&&c!==this.last){ this.last=c; this.cg++ } },60) } } }""")
    # 2026-12-30(使用者:「在CG時會留有殘影」):每一格都看,換場時不能有兩個鏡頭疊著,影片也不能半透明疊在靜圖上
    await pg.evaluate("""()=>{ lf.ghost=0; const op=e=>+getComputedStyle(e).opacity; const f=()=>{ const R=document.querySelector('.cine.lf'); if(R){ const c=Math.max(0,...[...R.querySelectorAll('.cn-flash')].map(op));
        if(c<.98&&[...R.querySelectorAll('.cn-shot,.cn-vid')].some(v=>v.isConnected&&op(v)>.02&&op(v)<.98)) lf.ghost++ } requestAnimationFrame(f) }; f() }""")
    await pg.mouse.click(5, 5)   # 第一次觸碰以後才有聲音
    await pg.evaluate("lf.watch()")
    code = await pg.evaluate("lf.talk('ys')")
    r.bad_if(code != "confess-ys", f"沒有演說出口({code})")
    await pg.wait_for_function("!!document.querySelector('.cine.lf')", timeout=3000)
    for i in range(6):
        await pg.wait_for_function("n=>lf.log.length>n", arg=i, timeout=12000)
        await pg.wait_for_timeout(2300)
        await r.audit(f"短動畫第 {i+1} 段", ".cine")
        if os.environ.get("LF_SHOTS"):
            await r.shot(f"短動畫{i+1}")
    await pg.wait_for_function("!!document.querySelector('#cgView')", timeout=20000)
    await pg.wait_for_timeout(2600)
    o = await pg.evaluate("({n:lf.log.length,play:lf.log.map(x=>x[2]||0).join(''),cap:lf.log.map(x=>x[0]),cine:!!document.querySelector('.cine'),cg:document.querySelector('#cgView h2')?.textContent,film:!!document.querySelector('#cgView [data-film]'),scene:BGM_SCENE,p:[...pausers].sort().join()})")
    g = await pg.evaluate("lf.ghost")
    r.bad_if(g > 3, f"換場時有 {g} 格是兩張圖疊在一起")
    r.bad_if(o["n"] != 7 or o["play"] != "1111110" or o["cap"][6] != "不只是隊長" or o["cine"] or "後台走廊的角落" not in (o["cg"] or "") or o["film"] or o["scene"] != "love" or o["p"] != "cg,visit", f"短動畫或播完的 CG 不對 {o}")
    bn = await pg.evaluate("bgmNow()")
    r.bad_if(bn["track"] != "memory_1.m4a" or bn["t"] < 15, f"短動畫和接著的紀念圖沒有連續放回憶 1({bn})")   # 2027-01-01,第七份外部評語
    await pg.evaluate("document.querySelector('#cgView [data-close]').click()")
    await pg.wait_for_timeout(3200)
    o = await pg.evaluate("({cg:lf.cg,cine:!!document.querySelector('.cine'),p:[...pausers].join(),leave:!!document.querySelector('#leave')})")
    r.bad_if(o != {"cg": 1, "cine": False, "p": "visit", "leave": True}, f"看完以後應該回到房間、不再跳一次 {o}")
    # 相簿重看、略過
    await pg.evaluate("document.querySelector('#leave').click()")
    await pg.wait_for_timeout(900)
    await pg.evaluate("""()=>{ const b=document.createElement('div'); b.id='lfT'; b.style.display='none'; document.querySelector('#stage').appendChild(b); const go=()=>{ b.innerHTML=cgAlbumHTML(); cgAlbumBind(b,go) }; go(); b.querySelector('[data-cgm="ys"]').click(); b.querySelector('[data-cgv="ys|戀人"]').click() }""")
    await pg.wait_for_timeout(1500)
    await r.audit("相簿的戀人 CG", "#cgView")
    if os.environ.get("LF_SHOTS"):
        await r.shot("短動畫相簿")
    await pg.evaluate("document.querySelector('#cgView [data-film]').click()")
    await pg.wait_for_timeout(2500)
    o = [await pg.evaluate("!!document.querySelector('.cine.lf')")]
    bn = await pg.evaluate("bgmNow()")
    r.bad_if(bn["scene"] != "film" or bn["track"] != "memory_1.m4a" or bn["t"] > 3, f"相簿重看短動畫,音樂沒有從回憶 1 的開頭放({bn})")
    await pg.evaluate("document.querySelector('.cine').click(); document.querySelector('.cine .cn-skip').click()")
    await pg.wait_for_timeout(1000)
    o += await pg.evaluate("[!!document.querySelector('.cine'),!!document.querySelector('#cgView'),!document.querySelector('#cgView video').paused]")
    r.bad_if(o != [True, False, True, True], f"相簿重看、略過之後不對 {o}")
    await pg.evaluate("document.querySelector('#cgView [data-close]').click()")
    await pg.wait_for_timeout(900)
    # 還沒有影片的成員:照舊,離開房間後才跳 CG
    code = await pg.evaluate("lf.talk('hr')")
    await pg.wait_for_timeout(1800)
    o = [code, await pg.evaluate("!!document.querySelector('.cine,#cgView')")]
    await pg.evaluate("document.querySelector('#leave').click()")
    await pg.wait_for_function("!!document.querySelector('#cgView')", timeout=6000)
    o.append(await pg.evaluate("!!document.querySelector('.cine')"))
    r.bad_if(o != ["confess-hr", False, False], f"沒有短動畫的成員應該照舊只有 CG {o}")
    # 日和說出口的鏡頭(2027-01-01):拿著紙時只有第一句,換成近景才出第二句;兩句不同時出現
    o = await pg.evaluate("""new Promise(ok=>{ document.querySelector('#cgView [data-close]')?.click(); const c=loverFilmScript('hy'); cinePlay({...c,shots:[c.shots[3]]}); const see=()=>[...document.querySelectorAll('.cine .cn-shot')].filter(s=>s._on).flatMap(s=>[...s.querySelectorAll('.cn-cap')]).map(e=>+(+getComputedStyle(e).opacity>.3)).join('');
      const t0=performance.now(), L=[]; const f=()=>{ const s=see(); if(s&&L.at(-1)!==s) L.push(s); performance.now()-t0<5500?requestAnimationFrame(f):ok(L) }; f() })""")
    r.bad_if("10" not in o or "01" not in o or "11" in o, f"日和的兩句字幕應該一前一後 {o}")
    r.notes.append("答應後播放、只跳一次 CG、相簿重看、略過、沒有影片的成員")


async def g_cgv(r):
    """2026-12-26:會動的 CG 從 2 支變 39 支。清單裡每一支都有影片和同名的 CG 圖;每一種相簿照片打開後影片都有播起來、關掉就拿掉。"""
    d = os.path.join(WWW, "assets")
    L = json.load(open(os.path.join(d, "cgv", "list.json"), encoding="utf-8"))
    have = sorted(f[:-4] for f in os.listdir(os.path.join(d, "cgv")) if f.endswith(".mp4"))
    r.bad_if(sorted(L) != have, f"影片清單和檔案對不上({set(L) ^ set(have)})")
    r.bad_if(any(not os.path.exists(os.path.join(d, "cg", k + ".webp")) for k in L), "有影片沒有對應的 CG 圖")
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("""(()=>{ S.cg=S.cg||{}; for(const m of M) S.cg[m.id]={信任:1,夥伴:1,心動:1,戀人:1,親密:1};
        S.cgDuo={}; for(const m of M) for(const n of M) S.cgDuo[m.id+'-'+n.id]=1; S.cgEx={g_debut:1,g_newyear:1,g_anniv1:1,g_firstwin:1,g_name1:1,g_daesang:1,concert_first:1}; S.cgNew=[] })()""")
    seen = 0
    for tab in ("ys", "tr", "hy", "he", "hr", "duo", "extra"):
        n = await pg.evaluate("""t=>{ let b=document.querySelector('#cgvT'); if(!b){ b=document.createElement('div'); b.id='cgvT'; b.style.display='none'; document.querySelector('#stage').appendChild(b) }
            const go=()=>{ b.innerHTML=cgAlbumHTML(); cgAlbumBind(b,go) }; go(); b.querySelector(`[data-cgm="${t}"]`).click(); return b.querySelectorAll('.cgcard:not(.lock) .cgmov').length }""", tab)
        r.bad_if(not n, f"相簿「{tab}」沒有會動的照片")
        seen += n
        await pg.evaluate("document.querySelector('#cgvT .cgcard:not(.lock):has(.cgmov)').click()")
        try:
            await pg.wait_for_selector("#cgView .cgvid.on", timeout=8000)
        except Exception:
            r.bad_if(True, f"相簿「{tab}」的影片沒有播起來({await pg.evaluate('document.querySelector(`#cgView .cgvid`)?.error?.message||``')})")
        if tab in ("hy", "duo", "extra"):
            await pg.wait_for_timeout(900)
            await r.shot(f"會動的相簿・{tab}")
        await pg.evaluate("document.querySelector('#cgView [data-close]')?.click()")
        await pg.wait_for_timeout(650)
        r.bad_if(await pg.evaluate("!!document.querySelector('#cgView')"), f"相簿「{tab}」的照片關不掉")
    L = [k for k in L if not k.startswith("film_")]   # 成為戀人短動畫的片段不是相簿照片,由「戀人短動畫」那一項檢查
    r.bad_if(seen != len(L), f"相簿裡會動的照片 {seen} 張,影片有 {len(L)} 支")
    # 2026-12-30:團名一週年(2017-06-17 晚上七點後全螢幕、一週後的存檔只收進相簿),出道一週年用冬天的新圖
    day = "Math.round((new Date(%s)-dateOf(0))/864e5)"
    await pg.evaluate("()=>{ document.querySelector('#cgvT')?.remove(); delete S.cgEx.g_name1; delete S.cgEx.g_anniv1; S.day=%s; S.min=18*60 }" % (day % "2017,5,17"))
    await pg.wait_for_timeout(2700)
    r.bad_if(await pg.evaluate("S.cgEx.g_name1!=null||!!document.querySelector('#cgView')"), "團名一週年當天還沒到晚上就跳出照片")
    for k, d, mn in (("g_name1", "2017,5,17", 19 * 60 + 5), ("g_anniv1", "2018,0,13", 20 * 60)):
        await pg.evaluate("()=>{ S.day=%s; S.min=%d }" % (day % d, mn))
        try:
            await pg.wait_for_selector("#cgView .cgvid.on", timeout=12000)
        except Exception:
            pass
        r.bad_if(k + ".webp" not in await pg.evaluate("document.querySelector('#cgView .cgimg')?.style.backgroundImage||''"), f"{k} 沒有在當天全螢幕跳出來")
        await pg.wait_for_timeout(900)
        await r.shot(f"週年照片・{k}")
        await pg.evaluate("document.querySelector('#cgView [data-close]')?.click()")
        await pg.wait_for_timeout(650)
    await pg.evaluate("()=>{ delete S.cgEx.g_name1; S.day=%s }" % (day % "2018,2,1"))
    await pg.wait_for_timeout(2700)
    r.bad_if(await pg.evaluate("S.cgEx.g_name1==null||!!document.querySelector('#cgView')"), "過了很久的舊存檔應該安靜收進團名一週年的照片")
    r.notes.append(f"會動的照片 {seen} 張,7 種各開一張都有播")

async def g_todo(r):
    """代表的待辦(2026-12-29):手機行程最上面最多三條 → 出道前藝瑟在群組提醒歌名、分配、編舞(一個時間點一次)→ 出道那天主打歌還缺的由公司補上(分好的不動)、不再用〈未命名〉出道 → 她這週想做的事,陪她做了多一點、沒做不會少"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ setPause('td',true); window.__say=[]; window.__day=[]; const ps=window.phoneSay; window.phoneSay=(k,L)=>{ __say.push(k+':'+L.map(x=>x[1]).join('/')); return ps(k,L) }; const td=window.toastDay; window.toastDay=t=>{ __day.push(t) };
      window.tq={D:DEBUT_DAY, T(){ const R=SONGS_API.R; return R.tracks.find(x=>x.id===R.title)||R.tracks[0] },
        blank(){ const T=this.T(); T.name=''; T.secs.forEach(s=>s.lines.forEach(l=>l.who=[])); return T },
        mile(k){ const m=/^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(DAILY.MILESTONES[k].date); return Math.round((new Date(+m[1],+m[2]-1,+m[3])-dateOf(0))/864e5) },
        list(){ return todoList().map(x=>x.t) } } }""")
    o = await pg.evaluate("""()=>{ const o={}; tq.blank(); S.todo=null; S.wish=null; S.focus=null; const p=prodStatus(); o.p=[p.named,p.empty>0,p.dance];
      S.day=10; o.early=tq.list(); S.day=tq.D-200; o.mid=tq.list(); S.day=tq.D-100; o.late=tq.list(); S.focus={k:'dance',who:null,day:S.day}; S.focusN=null; o.focus=tq.list(); S.focus=null;
      o.wish=M.map(m=>{ const k=wishOf(m.id), a=DAILY.ACTS[k]; return !!a&&(!a.who||a.who===m.id)&&!a.sick&&STAGE_RANK.indexOf(stageOf(m.id))>=STAGE_RANK.indexOf(a.gate) }); return o }""")
    r.bad_if(o["p"] != [False, True, False] or "夏恩有話想跟你說" not in o["early"] or o["mid"][0] != "出道曲的歌名、歌詞的分配還沒定" or any("這週想" in t for k in ("early", "mid", "late", "focus") for t in o[k])
             or o["late"][0] != "出道曲的歌名、歌詞的分配、編舞還沒定" or sum("出道曲" in t for t in o["late"]) != 1 or len(o["late"]) != 2 or "這個月的重點「舞蹈」:已經陪練習 0/8 次" not in o["focus"] or len(o["focus"]) != 3 or not all(o["wish"]), f"待辦的內容不對 {o}")
    await pg.evaluate("openPhone(); document.querySelector('[data-app=sched]')?.click()"); await pg.wait_for_timeout(600)
    n = await pg.evaluate("document.querySelectorAll('#phone .ptodo .ptd').length")
    r.bad_if(n != await pg.evaluate("todoList().length") or n < 1, f"手機行程的待辦沒有全部列出來({n})")
    await r.audit("手機行程的待辦", "#phone"); await pg.evaluate("closePhone()"); await pg.wait_for_timeout(300)
    # 提醒:錄出道曲前一天、拍 MV 前一天、出道前 14 天;同一個時間點只說一次;都做好了就不說
    o = await pg.evaluate("""()=>{ const o={}; const run=d=>{ __say.length=0; __day.length=0; S.day=d; S.debuted=false; timelineOnDayStart(); return [__say.filter(x=>x.startsWith('group:')).join('|'),__day.join('|')] };
      o.song=run(tq.mile('debut_song')-1); o.song2=run(tq.mile('debut_song')-1); o.plain=run(tq.mile('debut_song')-5); o.mv=run(tq.mile('concept_shoot')-1); o.d14=run(tq.D-14);
      const T=tq.T(); T.name='First Light'; SONGS_API.suggest(T); o.left=tq.list()[0]; o.d7=run(tq.D-7); S.day=tq.D-150; o.t2=tq.list(); return o }""")
    r.bad_if("明天要錄出道曲" not in o["song"][0] or "歌名和每個人唱哪一句" not in o["song"][0] or "歌名" not in o["song"][1] or o["song2"] != ["", ""] or o["plain"] != ["", ""]
             or "還沒有編舞" not in o["mv"][0] or "離出道剩 14 天。出道曲的歌名、歌詞的分配、編舞" not in o["d14"][0] or "出道曲的編舞還沒定下來" not in o["d7"][0] or o["t2"][0] != "出道曲還沒有編舞", f"出道前的提醒不對 {o}")
    # 保底:出道那天一早,沒取名、沒分配的由公司補上;代表分好的句子不動;做好的歌完全不動
    o = await pg.evaluate("""()=>{ const o={}; const T=tq.blank(), L=T.secs.flatMap(s=>s.lines); L[1].who=['tr']; o.s0=Math.round(SONGS_API.computeTrack(T).score); S.todo=null; __say.length=0; __day.length=0;
      S.day=tq.D; S.debuted=false; S.promo=null; S.promoHist=[]; timelineOnDayStart(); o.name=T.name; o.rel=SONGS_API.R.name; o.empty=prodStatus().empty; o.keep=L[1].who.join(); o.s1=Math.round(SONGS_API.computeTrack(T).score);
      o.promo=S.promo?.title; o.say=__say.join('|'); o.day=__day.join('|'); o.fb=S.todo.fallback?.did;
      const snap=JSON.stringify(T); S.debuted=false; S.promo=null; o.again=todoFallback('debut'); o.same=JSON.stringify(T)===snap; return o }""")
    r.bad_if(not o["name"] or o["name"] in ("未命名", "") or o["empty"] or o["keep"] != "tr" or o["s1"] <= o["s0"] + 20 or o["promo"] != o["name"] or "製作團隊" not in o["say"] or "代為完成" not in o["day"]
             or o["fb"] != ["歌名", "歌詞的分配"] or o["again"] is not None or not o["same"], f"出道曲的保底不對 {o}")
    r.notes.append(f"保底前後的歌曲分數 {o['s0']} → {o['s1']}")
    # 她這週想做的事:陪她做了多一點;沒做、換週都不會少
    o = await pg.evaluate("""()=>{ const o={}; S.day=tq.D+40; S.wish=null; const k=wishOf('tr'), s=S.m.tr; s.mood=50; const x0=s.xp; o.k=!!k; S.actLog=[]; spendTime(1,'活動'); o.none=[wishOf('tr')===k,s.mood];
      S.actLog.push({d:S.day,k,id:'tr'}); spendTime(1,'活動'); o.done=[wishOf('tr'),s.mood,s.xp>x0,S.wish.n,tq.list().some(t=>t.startsWith('泰梨這週想'))]; spendTime(1,'活動'); o.once=[s.mood,S.wish.n];
      const keep=[s.mood,s.xp]; S.day+=7; o.next=[!!wishOf('tr'),s.mood===keep[0],s.xp===keep[1],!!wishOf('ys')]; return o }""")
    r.bad_if(not o["k"] or o["none"] != [True, 50] or o["done"] != [None, 55, True, 1, False] or o["once"] != [55, 1] or o["next"] != [True, True, True, True], f"她這週想做的事不對 {o}")
    # 出道後的待辦:今天的打歌、還沒排回歸日
    o = await pg.evaluate("""()=>{ const o={}; S.day=tq.D+60; S.promo=null; S.comeback=null; o.blank=tq.list()[0]; S.comeback=S.day+30; tq.blank(); o.cb=tq.list()[0]; return o }""")
    r.bad_if(o["blank"] != "還沒決定下一次回歸日" or "回歸還有 30 天:主打歌的歌名、歌詞的分配、編舞還沒定" not in o["cb"], f"出道後的待辦不對 {o}")


async def g_dynmem(r):
    """2026-12-26:以前看過的衣服整場都留在記憶體(一位一套約 5 MB),衣服越多越佔。"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("""async()=>{ const c=document.createElement('canvas'); c.width=60; c.height=120; const x=c.getContext('2d'); x.fillStyle='#c8a'; x.fillRect(0,0,60,120); const u=c.toDataURL('image/webp');
        WMEM={m1:'ys',m2:'he',m3:'hy',m4:'tr',m5:'hr'}; let n=0;
        for(let i=0;i<6;i++){ const h=t=>[...(i+t)].map(q=>q.charCodeAt(0).toString(16)).join('').padEnd(32,'0'), faces={}; await IDB.set('blob:'+h('n'),u);
          for(const e of EXPR) if(e!=='neutral'){ await IDB.set('blob:'+h(e),u); faces[e]='blob:'+h(e) }
          ITEMS['MEM-'+i]={code:'MEM-'+i,kind:'look',name:'記憶體'+i,seasons:[],members:{m1:{sprites:{neutral:'blob:'+h('n')},faces,fat:[0,0],spriteV:12}}} } }""")
    async def load(i):
        await pg.evaluate("i=>needDyn('MEM-'+i,'ys',true)", i)
        await pg.wait_for_function("i=>Object.keys(DYN['MEM-'+i+'@ys']||{}).length>=12&&!dynBusy('MEM-'+i+'@ys')", arg=i, timeout=20000)
    for i in range(6):
        await load(i)
    r.bad_if(await pg.evaluate("Object.keys(ITEMS).filter(c=>c.startsWith('MEM-')).some(c=>BLOBMEM.has(ITEMS[c].members.m1.sprites.neutral.slice(5)))"), "立繪的原始資料又另外留了一份")
    r.bad_if(await pg.evaluate("dynTrim({max:24,low:24})"), "十分鐘內用過的衣服被放掉了")
    r.bad_if(await pg.evaluate("dynTrim()"), "還沒超過上限就放掉了")
    # 0:排在每日穿搭;1:正在畫面上;2 最久沒用
    o = await pg.evaluate("""async()=>{ S.wear.m.ys.外出='MEM-0'; const im=document.createElement('img'); im.id='memT'; im.src=DYN['MEM-1@ys'].smile; document.querySelector('#stage').appendChild(im);
        const gone=DYN['MEM-2@ys'].neutral, n=dynTrim({max:36,low:36,keep:0,wait:0}); await new Promise(k=>setTimeout(k,300)); let dead=false; try{ await fetch(gone) }catch(e){ dead=true }
        return {n,dead,left:Object.keys(DYN).filter(k=>k.startsWith('MEM-')).sort().map(k=>k[4]).join('')} }""")
    r.bad_if(o != {"n": 3, "dead": True, "left": "015"}, f"放掉的衣服不對({o})")
    await load(2)
    r.bad_if(not await pg.evaluate("(async()=>{ const im=new Image(); im.src=spr('ys','MEM-2','smile'); await im.decode(); return im.src.startsWith('blob:')&&im.naturalWidth===60 })()"), "放掉的衣服再穿時沒有讀回來")
    await pg.evaluate("document.querySelector('#memT').remove()")

async def g_rooms(r):
    """企劃室、錄音室、練習室(2026-12-27 重排):歌詞不被按鈕蓋住、一個畫面看得到好幾句、每個功能真的改到資料、返回鍵一層一層關。"""
    await r.boot()
    await r.start()
    pg = r.pg

    async def js(x):
        v = await pg.evaluate("()=>{ " + x + " }")
        await pg.wait_for_timeout(350)
        return v
    await js("""const R=SONGS_API.R, T=SONGS_API.cur(); T.name='測試曲'; SONGS_API.suggest(T);
      T.secs.forEach(s=>s.lines.forEach((l,i)=>{ l.zh=i%2?'玻璃上只剩你的背影':'不要回頭看我,影子已經跟到街角了'; l.ko=i%2?'유리창엔 네 뒷모습만':'' }));
      R.type='mini'; for(let i=2;i<6;i++){ const x=JSON.parse(JSON.stringify(T)); x.id='tt'+i; x.name='很長很長的收錄曲名稱 '+i; R.tracks.push(x) }""")
    # 企劃室:白色方塊(別的畫面的樣式跑進來)、標籤壓到名字
    await js("openSongFacility('planning')")
    await pg.wait_for_timeout(900)
    await r.audit("企劃室", "#songFac")
    x = await js("""const o=[]; document.querySelectorAll('#songFac .prow,#songFac .pl-song,#songFac .pl-next').forEach(e=>{ if(getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)') o.push('白底 '+e.className) });
      document.querySelectorAll('#songFac .prod').forEach(p=>{ const f=p.querySelector('.fit'); if(f&&f.getBoundingClientRect().top<p.querySelector('small').getBoundingClientRect().bottom-1) o.push('標籤壓到字') }); return o""")
    r.bad_if(x, f"企劃室:{x[:3]}")
    # 選單卡(gpick.js):選項多到要捲動時,折成兩行的字不能掉出框外
    GPK = """const o=[...document.querySelectorAll('.gpk-o')].filter(b=>{ const g=document.createRange(); g.selectNodeContents(b); const t=g.getBoundingClientRect(), q=b.getBoundingClientRect();
      return t.top<q.top||t.bottom>q.bottom||t.left<q.left||t.right>q.right }).map(b=>b.textContent); const n=document.querySelectorAll('.gpk-o').length; gpkClose(); return [n,o]"""
    await js("document.documentElement.style.textSizeAdjust='115%'")   # 手機字體調大時才會折行
    for i in range(3):
        await js(f"gpkOpen(document.querySelector('.pl-gen [data-g=\"{i}\"]'))")
        n, x = await js(GPK)
        r.bad_if(n < 20 or x, f"企劃室的曲風選單 {i}:{n} 個選項,字超出框 {x}")
    await js("""const s=document.createElement('select'); s.id='ttSel'; for(let i=0;i<24;i++) s.add(new Option(i%3?'短':'很長很長很長很長的歌名 Long English Title 很長很長的版本名稱'+i)); document.querySelector('#stage').append(s); gpkOpen(s); s.remove()""")
    n, x = await js(GPK)
    await js("document.documentElement.style.textSizeAdjust=''")
    r.bad_if(n != 24 or x, f"選單裡很長的名稱超出框:{x[:3]}")
    # 企劃室 → 錄音室 → 回企劃室
    await js("document.querySelector('#pGoRec').click()")
    r.bad_if(await js("return document.querySelector('#sfClose').textContent") != "回企劃室", "從企劃室到錄音室,右上角應該是「回企劃室」")
    await js("document.querySelector('#sfClose').click()")
    r.bad_if(not await js("return !!document.querySelector('#songFac:not(.hide) #pGoRec')"), "錄音室按「回企劃室」沒有回去")
    await js("document.querySelector('#sfClose').click()")
    r.bad_if(await r.pausers(), "企劃室關掉以後時間還是暫停的")
    # 錄音室
    await js("openSongFacility('recording')")
    await pg.wait_for_timeout(900)
    await r.audit("錄音室", "#songFac")
    r.bad_if(await js("return !!document.querySelector('#songFac [data-room],#songFac [data-goroom]')"), "錄音室和練習室應該分開,不互相跳")
    see = "const L=document.querySelector('#rEd').getBoundingClientRect(); return [...document.querySelectorAll('.sr-ln')].filter(e=>{ const q=e.getBoundingClientRect(); if(q.top<L.top-1||q.bottom>L.bottom+1) return false; const m=e.querySelector('.mb').getBoundingClientRect(), t=document.elementFromPoint(m.left+m.width/2,m.top+m.height/2); return !!t&&e.contains(t) }).length"
    n = await js(see)
    r.bad_if(n < 3, f"錄音室:一個畫面只看得到、按得到 {n} 句")
    await js("document.querySelector('[data-sec=\"3\"]').click()")
    await pg.wait_for_timeout(700)
    n = await js(see)
    r.bad_if(n < 3, f"錄音室:跳到副歌以後只看得到 {n} 句")
    r.bad_if(await js("return document.querySelector('#stage').scrollTop+document.querySelector('#songFac').scrollTop"), "跳到段落時整個舞台被捲動了")
    y = await js("return document.querySelector('#rEd').scrollTop")
    await js("document.querySelector('[data-w=\"3-1-ys\"]').click()")
    a = await js("return [SONGS_API.cur().secs[3].lines[1].who.includes('ys')===document.querySelector('[data-w=\"3-1-ys\"]').classList.contains('on'),Math.abs(document.querySelector('#rEd').scrollTop-%s)]" % y)
    r.bad_if(not a[0] or a[1] > 2, f"按成員以後畫面和資料不一樣,或清單跳掉了({a})")
    await js("document.querySelector('[data-e=\"3-2\"]').click()")
    await pg.fill("[data-ly='3-2']", "改過的歌詞")
    await js("document.activeElement.blur()")
    await pg.select_option("[data-s='3-2']", "7")
    await pg.select_option("[data-d='3-2']", "5")
    await pg.wait_for_timeout(300)
    a = await js("const l=SONGS_API.cur().secs[3].lines[2]; return [l.zh,l.s,l.d]")
    r.bad_if(a != ["改過的歌詞", 7, 5], f"改歌詞、秒數、難度沒有存到({a})")
    await r.audit("錄音室打開一句", "#songFac")
    await js("document.querySelector('.sr-ed [data-e]').click(); document.querySelector('[data-k=\"3-0\"]').click(); document.querySelector('[data-a=\"3\"]').click()")
    a = await js("const s=SONGS_API.cur().secs; return [s.flatMap(x=>x.lines).filter(l=>l.k).length,s[3].lines[0].k,!!document.querySelector('.sr-ln.open.none'),!!document.querySelector('.sr-todo')]")
    r.bad_if(a != [1, True, True, True], f"killing part、加一句不對({a})")
    await js("document.querySelector('.sr-ln.open .del').click()")
    r.bad_if(await js("return !!document.querySelector('.sr-ln.none')"), "刪除這句沒有刪掉")
    for t in ["mem", "note", "score"]:
        await js(f"document.querySelector('[data-rt={t}]').click()")
        await r.audit("錄音室的分頁 " + t, "#songFac")
    await js("document.querySelector('#rMore').click()")
    await r.audit("錄音室更多", "#songFac")
    r.bad_if(await js("choreoBack(); return !!document.querySelector('#sfMenu')||!document.querySelector('#songFac:not(.hide)')"), "返回鍵應該只關掉「更多」")
    await js("document.querySelector('#rMore').click(); [...document.querySelectorAll('#sfMenu button')].find(b=>/清空/.test(b.textContent)).click()")
    r.bad_if(await js("return SONGS_API.cur().secs.some(s=>s.lines.some(l=>l.who.length))||!SONGS_API.cur().secs[3].lines[2].zh"), "清空分配不對(歌詞要留著)")
    await js("document.querySelector('#rSug').click()")
    r.bad_if(await js("return SONGS_API.cur().secs.some(s=>s.lines.some(l=>!l.who.length))"), "建議分配沒有分完")
    # 鍵盤打開:正在打的那一格不能被蓋住
    await js("const e=document.querySelectorAll('.sr-tx'); e[e.length-1].click()")
    await pg.focus(".sr-ln.open .lyr")
    await pg.wait_for_timeout(400)
    a = await js("const i=document.querySelector('.sr-ln.open .lyr').getBoundingClientRect(), s=document.querySelector('#stage').getBoundingClientRect(); return i.bottom<innerHeight*.55&&i.top>s.top?0:Math.round(i.bottom)")
    r.bad_if(a, f"打最後一句歌詞時,輸入框會被鍵盤蓋住(在 {a}px)")
    await js("document.activeElement.blur()")
    await js("document.querySelector('#sfClose').click()")
    # 練習室
    await js("openSongFacility('choreo')")
    await pg.wait_for_timeout(900)
    await r.audit("練習室還沒編舞", "#songFac")
    await js("document.querySelector('#dNewSug').click(); document.querySelector('[data-si=\"3\"]').click()")
    for t in ["move", "foc", "score", "prac", "form"]:
        await js(f"document.querySelector('[data-dt={t}]')?.click()")
        await r.audit("練習室的分頁 " + t, "#songFac")
    a = await js("const b=document.querySelector('#sfBody').getBoundingClientRect(); return ['#dEdit','#dPrev','#dStage'].filter(q=>{ const e=document.querySelector(q).getBoundingClientRect(); return e.bottom>b.bottom||e.top<b.top })")
    r.bad_if(a, f"練習室:舞台和按鈕要一個畫面看得完({a})")
    await js("document.querySelector('[data-form=circle]').click()")
    r.bad_if(await js("return SONGS_API.cur().dance.secs[3].f") != "circle", "換隊形沒有存到")
    a = await js("const e=choreoEval(SONGS_API.cur()), u=choreoSummary(SONGS_API.cur()); return [e.adj.length>0, e.adj.every(x=>/^[a-z]+-[a-z]+$/.test(x[0])&&x[1]>=.15&&x[1]<=1), u.adj.length===e.adj.length]")
    r.bad_if(a != [True, True, True], f"編舞算不出誰站在誰旁邊(打歌的默契加分要用) {a}")
    b0 = await js("const s=SONGS_API.cur().dance.secs[3].pos; document.querySelector('#dStage').scrollIntoView(); return [s.ys,s.hr]")
    pt = "const q=document.querySelector('#dStage [data-dot=%s]').getBoundingClientRect(); return [q.left+q.width/2,q.top+q.height/2]"
    for i in ["ys", "hr"]:
        await pg.wait_for_timeout(700)
        await pg.mouse.click(*await js(pt % i))
    a = await js("const s=SONGS_API.cur().dance.secs[3].pos; return [s.hr,s.ys]")
    r.bad_if(a != b0, f"點兩個人互換位置不對({b0} → {a})")
    await pg.wait_for_timeout(700)
    x, y = await js(pt % "tr")
    st = await js("const q=document.querySelector('#dStage').getBoundingClientRect(); return [q.left+q.width*.8,q.top+q.height*.5]")
    await pg.mouse.move(x, y)
    await pg.mouse.down()
    await pg.mouse.move(*st, steps=5)
    await pg.mouse.up()
    await pg.wait_for_timeout(300)
    a = await js("const s=SONGS_API.cur().dance.secs[3]; return [s.f,s.pos.tr]")
    r.bad_if(a[0] != "free" or abs(a[1][0] - .841) > .03 or abs(a[1][1] - .5) > .03, f"拖曳成員的位置不對({a})")
    await js("document.querySelector('[data-dt=foc]').click(); document.querySelector('[data-foc=hy]').click(); document.querySelector('[data-dt=move]').click(); document.querySelector('[data-mv=heart]').click()")
    a = await js("const s=SONGS_API.cur().dance.secs[3]; return [s.focus,s.mv]")
    r.bad_if(a != ["hy", "heart"], f"換焦點、動作沒有存到({a})")
    await js("document.querySelector('#dMore').click(); [...document.querySelectorAll('#sfMenu button')].find(b=>/歌曲速度/.test(b.textContent)).click()")
    await pg.fill("#dBpm", "128")
    await js("document.querySelector('#bpGo').click()")
    r.bad_if(await js("return SONGS_API.cur().bpm") != 128, "BPM 沒有存到")
    await js("document.querySelector('#dPrev').click()")
    await pg.wait_for_timeout(1200)
    await js("document.querySelector('#dPrev').click(); document.querySelector('#dEdit').click()")
    r.bad_if(not await js("return !!document.querySelector('#c2ed,.c2ed')"), "排舞模式打不開")
    r.bad_if(await js("choreoBack(); return !!document.querySelector('.c2ed')||!document.querySelector('#songFac:not(.hide)')"), "返回鍵應該從排舞模式回到練習室")
    await js("document.querySelector('#sfClose').click()")
    r.bad_if(await r.pausers(), "練習室關掉以後時間還是暫停的")


async def g_closetfind(r):
    """2026-12-27:衣櫃的搜尋框。放 300 套假造型,只算文字,看得到的卡片才讀圖。"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("""()=>{ if(!Object.keys(WMEM||{}).length) WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id]));
      const sl=id=>Object.keys(WMEM).find(k=>WMEM[k]===id), mk=(code,name,occasion,who,x={})=>{ ITEMS[code]={kind:'look',type:who.length>1?'group':'solo',code,name,occasion,seasons:[],tags:[],concept:'',updatedAt:1,...x,
        members:Object.fromEntries(who.map(w=>[sl(w),{outfit:x.outfit||'plain cotton',img:'blob:'+code}]))} };
      for(let i=0;i<300;i++) mk('CIX-'+i,'測試'+i,'練習',['ys']);
      mk('CIF-1','外婆的棉被','日常・睡衣',['he'],{seasons:['冬'],outfit:'Dusty pink quilted set'}); mk('CIF-2','丁香花苞','日常・睡衣',['ys'],{seasons:['春']});
      mk('CIF-3','紫陽花','日常・外出',['hy'],{tags:['雨天','淡藍'],concept:'梅雨季的鐮倉<b>'}); mk('CIF-4','荒野公路','打歌舞台',['ys','tr','hy','he','hr']);
      warmThumbs=async()=>{};   // 閒置時在背景先做縮圖的那支,不是搜尋讀的
      window.__th=0; getThumb=async()=>{ window.__th++; return '' } }""")
    # 2027-01-02:待生圖清單曾經被「代表的待辦」(todo.js)的同名函式蓋掉,設計工作室就沒有東西可以生
    got = await pg.evaluate("""()=>{ const sl=Object.keys(WMEM).find(k=>WMEM[k]==='ys'), old=WMETA, c=()=>{ const d=document.createElement('div'); d.innerHTML=renderStudio(); return parseInt(d.querySelector('.big').textContent) };
      WMETA=[{id:sl,gen:'blob:x'}]; const a=c(); ITEMS['CIG-1']={kind:'look',type:'solo',code:'CIG-1',name:'還沒畫',occasion:'練習',members:{[sl]:{outfit:'plain',img:''}}}; const b=c(); delete ITEMS['CIG-1']; WMETA=old; return [b-a, todoList().every(x=>typeof x.t==='string')] }""")
    r.bad_if(got != [1, True], f"待生圖清單或代表的待辦不對:{got}")
    await pg.evaluate("openFac('wardrobe')")
    await pg.wait_for_function(SHOWN, arg="#facility", timeout=8000)
    await pg.wait_for_timeout(500)
    names = "()=>[...document.querySelectorAll('#facBody .wcard')].map(c=>c.dataset.look).filter(c=>c.startsWith('CI')).join(',')"
    find = "q=>{ document.querySelector('#wQ').value=q; runFind(); return (" + names + ")() }"
    for q, want in [("外婆", "CIF-1"), ("夏恩的粉色睡衣", "CIF-1"), ("冬天 睡衣", "CIF-1"), ("雨天", "CIF-3"), ("藍色", "CIF-3"), ("鐮倉", "CIF-3"), ("打歌服", "CIF-4"), ("泰梨", "CIF-4"), ("ＣＩＦ-2", "CIF-2"), ("沒有這件", "")]:
        got = await pg.evaluate(find, q)
        r.bad_if(got != want, f"衣櫃搜尋「{q}」應該是 {want or '沒有'},結果是 {got[:80] or '沒有'}")
    # 和分類一起用:分類裡沒有 → 可以一鍵看全部
    await pg.evaluate("document.querySelector('[data-fc=fest]').click()")
    await pg.evaluate(find, "外婆")
    r.bad_if(await pg.evaluate(names) != "" or not await pg.evaluate("!!document.querySelector('#fQall')"), "分類裡找不到時,沒有提示其他分類有")
    await pg.evaluate("document.querySelector('#fQall')?.click()")
    r.bad_if(await pg.evaluate(names) != "CIF-1", "按「全部顯示」以後沒有出現")
    # 真的點、真的打字;注音組字時不找,打字中衣櫃重畫不會斷
    await pg.evaluate("window.__th=0; document.querySelector('#wQx').click(); document.querySelector('#wQ').blur()")
    await pg.wait_for_timeout(600)
    n = await pg.evaluate("window.__th")
    r.bad_if(n > 80, f"打開 300 套的衣櫃一次讀了 {n} 張縮圖")
    await pg.tap("#wQ")
    cdp = await r.ctx.new_cdp_session(pg)
    for t in ["ㄗ", "ㄗˇ", "ㄗˇㄧ"]:
        await cdp.send("Input.imeSetComposition", {"text": t, "selectionStart": len(t), "selectionEnd": len(t)})
        await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(400)
    r.bad_if("找到" in await pg.inner_text("#facBody .fsum"), "注音還在組字就開始搜尋")
    await pg.evaluate("renderFacility()")
    r.bad_if(await pg.evaluate("document.activeElement.id+document.querySelector('#wQ').value") != "wQㄗˇㄧ", "衣櫃重畫時打到一半的字斷掉")
    await cdp.send("Input.insertText", {"text": "紫陽"})
    await pg.wait_for_timeout(500)
    r.bad_if(await pg.evaluate(names) != "CIF-3", "選好字以後沒有搜尋")
    await r.audit("衣櫃搜尋", "#facility")
    # 2027-01-02:最愛(排最前面、只看最愛、重新開始也留著、改版接手)和色系(主色排前面;選了成員只看她那一件)
    o = await pg.evaluate("""()=>{ const q=s=>document.querySelector('#facBody '+s), names=()=>[...document.querySelectorAll('#facBody .wcard')].map(c=>c.dataset.look).filter(c=>c.startsWith('CI')), out={};
      document.querySelector('#wQ').value=''; runFind(); ITEMS['CIF-3'].updatedAt=0; renderFacility(); q('.wcell [data-look=CIF-2]').parentElement.querySelector('.wfav').click(); q('.wcell [data-look=CIF-3]').parentElement.querySelector('.wfav').click(); out.stay=names()[0]!=='CIF-3';
      renderFacility(); out.top=names().slice(0,2).sort().join(); q('#fFav').click(); out.only=names().sort().join(); ITEMS['CIF-9']={...ITEMS['CIF-3'],code:'CIF-9',replaces:['CIF-3']}; ITEMS['CIF-3'].deleted=true; renderFacility(); out.rev=names().sort().join();
      document.querySelector('#facBody [data-fav=CIF-9]').click(); out.off=S.favLooks.join(); renderFacility(); out.one=names().join(); delete ITEMS['CIF-9']; delete ITEMS['CIF-3'].deleted; document.querySelector('#facBody [data-fav=CIF-2]').click(); renderFacility(); out.none=!!q('.fempty'); q('#fFav').click();
      const sl=id=>Object.keys(WMEM).find(k=>WMEM[k]===id), T=(t,tags,outfit)=>WTONE.of({code:'t'+Math.random(),type:'solo',tags:tags||[],members:{[sl('ys')]:{outfit:t}}},sl('ys')).join(); out.tone=[T('A wine-red wool coat with gold buttons over a black skirt.'),T('A sky-blue cotton shirt dress, white buttons.'),T('Matte black satin gown, five fine silver chains.'),T('A plain cotton set.',['墨綠','燈芯絨']),T('A periwinkle dance top with pearl studs.')];
      const a=sl('ys'), b=sl('tr'); ITEMS['CIF-4'].members[a].outfit='A white satin gown.'; ITEMS['CIF-4'].members[b].outfit='A black leather jacket.'; for(const [k,o] of Object.entries(ITEMS['CIF-4'].members)) if(k!==a&&k!==b) o.outfit='A green velvet dress.';
      q('#fTone').click(); q('[data-tn=black]').click(); out.all=names().includes('CIF-4'); document.querySelector('[data-fm=ys]').click(); out.ys=names().includes('CIF-4'); document.querySelector('[data-fm=tr]').click(); out.tr=names().join(); return out }""")
    r.bad_if(o != {"stay": True, "top": "CIF-2,CIF-3", "only": "CIF-2,CIF-3", "rev": "CIF-2,CIF-9", "off": "CIF-2", "one": "CIF-2", "none": True, "tone": ["red,black", "blue", "black", "green", "blue"], "all": True, "ys": False, "tr": "CIF-4"}, f"最愛或色系不對 {o}")
    await r.audit("衣櫃色系", "#facility")
    await pg.evaluate("document.querySelector('#facBody [data-tn=black]').click(); document.querySelector('#fTone').click(); document.querySelector('[data-fm=all]').click()")
    await pg.evaluate(find, "紫陽")
    # 手機鍵盤打開(畫面變矮):舞台不能縮小
    w = await pg.evaluate("document.querySelector('#stage').offsetWidth")
    await pg.set_viewport_size({"width": r.vw, "height": r.vh // 2})
    await pg.wait_for_timeout(300)
    q = await pg.evaluate("(()=>{ const b=document.querySelector('#wQ').getBoundingClientRect(); return [document.querySelector('#stage').offsetWidth,b.top,b.bottom] })()")
    r.bad_if(q[0] != w or q[1] < 0 or q[2] > r.vh // 2, f"鍵盤打開時舞台縮小或搜尋框看不到({q})")
    await r.shot("衣櫃搜尋_鍵盤") if os.environ.get("KEEP") else None
    await pg.keyboard.press("Enter")
    await pg.set_viewport_size({"width": r.vw, "height": r.vh})
    await pg.wait_for_timeout(700)
    r.bad_if(await pg.evaluate("document.querySelector('#stage').style.width||document.activeElement.id==='wQ'"), "收起鍵盤以後沒有還原")
    await r.shot("衣櫃搜尋_結果") if os.environ.get("KEEP") else None
    await pg.tap("#facBody .wcard")
    await pg.wait_for_timeout(500)
    r.bad_if(not await pg.evaluate("!document.querySelector('#facDetail').classList.contains('hide')"), "搜尋結果的卡片點不開")
    await pg.evaluate("document.querySelector('#dClose').click(); document.querySelector('#facClose').click()")
    await pg.wait_for_timeout(600)
    await pg.evaluate("openFac('wardrobe')")
    await pg.wait_for_timeout(900)
    r.bad_if(await pg.evaluate("document.querySelector('#wQ').value!==''||document.querySelector('#facBody .fsum').textContent.includes('找到')"), "再打開衣櫃還留著上次的搜尋")
    await pg.evaluate("document.querySelector('#facClose').click(); for(const k in ITEMS) if(/^CI[XF]-/.test(k)) delete ITEMS[k]")


async def g_cinewear(r):
    """2026-12-27 使用者回報:第一天的過場,夏恩和河嵐穿著白 T。衣服的圖下載比較慢時(每張 4 秒、第一次看的衣服),
    出場時也要穿著自己的衣服;比過場還慢時,讀好了要在畫面上換過來;讀不到時過場照樣播完、不多等。"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("""async()=>{ if(!Object.keys(WMEM||{}).length) WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id]));
      const b=await (await fetch('assets/chara/'+M[0].f+'_neutral.webp')).blob(), pic=await new Promise(ok=>{ const f=new FileReader(); f.onload=()=>ok(f.result); f.readAsDataURL(b) });
      window.__late=4000; const old=getBlob; getBlob=async(ref,k)=>{ const m=/^blob:ci-/.exec(String(ref)); if(!m) return old(ref,k); await new Promise(z=>setTimeout(z,window.__late)); return window.__none?'':pic };
      window.ciClothes=v=>{ for(const k in ITEMS) if(k.startsWith('CIC')) delete ITEMS[k];
        for(const [i,o] of ['練習','日常・居家','日常・外出','日常・睡衣'].entries()){ const ms={}; for(const k in WMEM){ const h='blob:ci-'+v+i+k; ms[k]={outfit:'cotton',img:h,sprites:{neutral:h},faces:Object.fromEntries(EXPR.filter(e=>e!=='neutral').map(e=>[e,h])),fat:[0,0],spriteV:12} }
          ITEMS['CIC'+v+i]={kind:'look',type:'group',code:'CIC'+v+i,name:o+v,occasion:o,seasons:[],tags:[],concept:'',updatedAt:1,members:ms} }
        S.day=0; S.min=360; S.slot=0; S.wearSet={}; S.wearPick={}; S.worn={}; S.wear=null; S.trips=[]; S.promo=null; S.sick=null; ensureWear() };
      /* 每個鏡頭開始淡入的那一刻,看成員穿什麼;最後再看一次 */
      window.ciCine=async(only,skip)=>{ const sc=CINE.first_day({}), out=[], seen=new Set(), t0=performance.now(); if(only) sc.shots=sc.shots.filter((x,i)=>only.includes(i)); let end=false;
        const id=setInterval(()=>{ for(const w of document.querySelectorAll('.cine .cn-shot')) if(!seen.has(w)&&+getComputedStyle(w).opacity>.05&&w.querySelector('.cn-fig')){ seen.add(w); out.push([...w.querySelectorAll('.cn-fig img')].map(i=>i.getAttribute('src').startsWith('blob:')?'衣服':'白T').join()) } const L=[...document.querySelectorAll('.cine .cn-shot')].filter(w=>w.querySelector('.cn-fig')).pop(); if(L) window.ciLast=[...L.querySelectorAll('.cn-fig img')].map(i=>i.getAttribute('src').startsWith('blob:')?'衣服':'白T').join() },30);
        await new Promise(ok=>cinePlay(sc,ok)); clearInterval(id); return {out,last:window.ciLast,ms:Math.round(performance.now()-t0),len:sc.shots.reduce((a,x)=>a+x.dur,0)} } }""")
    o = await pg.evaluate("(ciClothes('a'),ciCine())")
    r.bad_if(any("白T" in x for x in o["out"]) or len(o["out"]) != 6, f"衣服下載慢時,過場裡有人穿白 T({o})")
    o = await pg.evaluate("(window.__late=9500,ciClothes('b'),ciCine([1,5]))")
    r.bad_if(o["last"] != "衣服", f"過場裡衣服晚到沒有換上({o})")
    o = await pg.evaluate("(window.__late=50,window.__none=1,ciClothes('c'),ciCine([1,3]))")
    r.bad_if(o["ms"] > o["len"] + 4000, f"衣服讀不到時過場停太久({o})")
    r.notes.append("第一天過場:衣服下載慢、很慢、讀不到都對")


async def g_dress(r):
    """2026-12-27:在衣櫃直接幫成員換平常的衣服(game.js 的 wearPin / wearAuto,wardrobe.js 的「今天的衣服」)。"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("""async()=>{ if(!Object.keys(WMEM||{}).length) WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id]));
      window.ciDay=(y,m,d)=>Math.round((new Date(y,m-1,d)-dateOf(0))/864e5);
      const pic={}; for(const m of M){ const b=await (await fetch(`assets/chara/${m.f}_neutral.webp`)).blob(); pic[m.id]=await new Promise(ok=>{ const f=new FileReader(); f.onload=()=>ok(f.result); f.readAsDataURL(b) }) }
      const mk=async(code,name,occasion,who,seasons=[],tags=[])=>{ const ms={}; for(const id of who){ const h=[...(code+id)].map(q=>q.charCodeAt(0).toString(16)).join('').padEnd(32,'0').slice(-32); await IDB.set('blob:'+h,pic[id]); ms[Object.keys(WMEM).find(k=>WMEM[k]===id)]={outfit:'cotton',img:'blob:'+h,sprites:{neutral:'blob:'+h},faces:Object.fromEntries(EXPR.filter(e=>e!=='neutral').map(e=>[e,'blob:'+h])),fat:[0,0],spriteV:12} }
        ITEMS[code]={kind:'look',type:who.length>1?'group':'solo',code,name,occasion,seasons,tags,concept:'',updatedAt:1,members:ms} };
      const A=M.map(m=>m.id);
      for(const [k,n] of [['練習','練習服'],['日常・居家','居家服'],['日常・睡衣','睡衣']]) for(const i of [1,2,3]) await mk('CIW-'+n+i,n+i,k,A);
      for(const i of [1,2,3]) await mk('CIW-外'+i,'散步'+i,'日常・外出',A); await mk('CIW-冬','毛呢大衣','日常・外出',A,['冬']); await mk('CIW-單','外婆的棉被','日常・睡衣',['he']); await mk('CIW-節','聖誕夜','節日',A,['冬'],['聖誕']); await mk('CIW-歌','舞台','打歌舞台',A);
      S.day=ciDay(2016,12,10); S.debuted=false; S.promo=null; S.trips=[]; S.sick=null; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0])); S.wearSet={}; S.wearPick={}; S.wear=null; ensureWear() }""")
    # 換上以後現在就穿,存檔裡也有,隔天、隔兩天還是這套
    o = await pg.evaluate("""()=>{ const D=S.day, out={}, he=(room,slot=2)=>outfitAt('he',room,slot); wearPin(['he'],'CIW-居家服2'); wearPin(['he'],'CIW-單'); wearPin(['he'],'CIW-冬'); wearPin(['he'],'CIW-練習服3');
      out.now=[he('living'),he('living',4),he('store'),he('practice')]; out.save=S.wearSet.he.居家.of==='CIW-居家服2'&&/CIW-單/.test(JSON.stringify(Object.values(localStorage)));
      out.next=[]; for(let i=1;i<25;i++){ S.day=D+(i>13?i+3:i); if(S.day===ciDay(2016,12,24)||S.day===ciDay(2016,12,25)) continue; out.next.push([he('living'),he('living',4),he('store')].join()) } out.next=[...new Set(out.next)]; 
      out.other=[...new Set([1,2,3,4,5,6,7,8].map(i=>{ S.day=D+i; return outfitAt('ys','living',2) }))].length;
      S.day=D+1; S.wearPick={he:{day:D+2,of:'CIW-外1'}}; S.day=D+2; out.pick=he('store'); S.day=D+3; out.back=he('store');
      S.day=D+4; S.wearPick={he:{day:D+4,of:'CIW-外1'}}; ensureWear(true); wearPin(['he'],'CIW-外2'); out.last=he('store'); wearPin(['he'],'CIW-冬');
      return out }""")
    r.bad_if(o["now"] != ["CIW-居家服2", "CIW-單", "CIW-冬", "CIW-練習服3"], f"換上以後沒有馬上穿({o['now']})")
    r.bad_if(not o["save"], "指定的衣服沒有存進存檔")
    r.bad_if(o["next"] != ["CIW-居家服2,CIW-單,CIW-冬"], f"隔天以後沒有繼續穿指定的({o['next']})")
    r.bad_if(o["other"] < 2, "沒有指定的成員也不換衣服了")
    r.bad_if([o["pick"], o["back"], o["last"]] != ["CIW-外1", "CIW-冬", "CIW-外2"], f"「幫她挑衣服」和指定的先後不對({o['pick']}、{o['back']}、{o['last']})")
    # 節日:之前指定的讓給節日服,當天才換上的照穿;換季放掉大衣;改版、刪除跟著改;衣櫃還沒讀到時不能丟
    o = await pg.evaluate("""async()=>{ const out={}, X=ciDay(2016,12,24), he=(room,slot=S.slot)=>outfitAt('he',room,slot), wait=()=>new Promise(k=>setTimeout(k,3200));
      S.day=X; S.min=1200; S.slot=SLOTS.findIndex(s=>1200>=s.from&&1200<s.to); out.fest=he('living'); wearPin(['he'],'CIW-居家服1'); out.today=he('living');
      S.day=ciDay(2017,2,20); out.winter=he('store'); const it=ITEMS['CIW-冬']; delete ITEMS['CIW-冬']; S.day=ciDay(2017,4,2); he('store'); out.keep=!!S.wearSet.he.外出; ITEMS['CIW-冬']=it; S.day++; out.spring=he('store'); out.gone=!S.wearSet.he.外出;
      wearPin(['he','ys'],'CIW-居家服3'); await deleteLook('CIW-居家服3',{to:'CIW-居家服2'}); out.rep=[he('living'),S.wearSet.he.居家.of]; await deleteLook('CIW-居家服2'); out.del=[!!S.wearSet.he.居家,he('living')];
      S.day=ciDay(2017,4,10); S.wearSet={}; ensureWear(true); return out }""")
    r.bad_if([o["fest"], o["today"]] != ["CIW-節", "CIW-居家服1"], f"聖誕夜的衣服不對({o['fest']}、當天換上 {o['today']})")
    r.bad_if(o["winter"] != "CIW-冬" or not o["keep"] or not o["gone"] or o["spring"] == "CIW-冬", f"換季的處理不對({o})")
    r.bad_if(o["rep"] != ["CIW-居家服2"] * 2 or o["del"][0] or o["del"][1] != "CIW-居家服1", f"改版或刪除以後指定的沒有跟著改({o['rep']}、{o['del']})")
    # 自動:一天換好幾套、同一段時間同一個地方不變、穿過的三天內不重複、看天氣和地方、剛起床還穿睡衣、重新讀存檔也一樣
    o = await pg.evaluate("""()=>{ const out={}, keep=JSON.stringify([S.day,S.slot,S.min,S.where]), D0=ciDay(2017,10,1), mk=(c,n,k,se=[],tags=[])=>{ ITEMS[c]={...ITEMS['CIW-外1'],code:c,name:n,occasion:k,seasons:se,tags} };
      for(let i=0;i<12;i++) mk('CIA-練'+i,'練'+i,'練習',i%2?['秋']:['春']); for(let i=0;i<12;i++) mk('CIA-外'+i,'外'+i,'日常・外出',['秋']); mk('CIA-江','漢江','日常・外出',['秋']); mk('CIA-雨','雨衣','日常・外出',['秋'],['雨天']); mk('CIA-夏','泳裝','日常・外出',['夏']);
      S.wearSet={}; S.wearPick={}; S.worn={}; S.wear=null; S.flags.x=0; const at=(m,room,slot,min)=>{ S.slot=slot; S.min=min; S.where[m]=room; return outfitAt(m,room,slot) };
      let rep=0, days=0, chg=0; const last={}; window.WX_FORCE='clear';
      for(let d=0;d<30;d++){ S.day=D0+d; const T=[0,1,2,3].map(s=>at('ys','practice',s,SLOTS[s].from+5)); if(T.some((c,s)=>at('ys','practice',s,SLOTS[s].from+50)!==c&&s===3)) out.flip=1; days++; chg+=new Set(T).size; for(const c of new Set(T)){ if(last[c]!=null&&d-last[c]<3) rep++; last[c]=d } }
      out.rep=rep; out.chg=chg/days; S.day=D0+40; out.river=at('ys','river',2,800); out.same=at('ys','river',2,900)===out.river; const J=JSON.stringify(S.wear); S.wear=JSON.parse(J); ensureWear(true); out.load=at('ys','river',2,900)===out.river;
      S.day++; window.WX_FORCE='rain'; ensureWear(); out.rain=[at('ys','store',2,800),at('ys','river',3,1200)]; window.WX_FORCE=null; out.summer=Object.keys(S.worn.ys).includes('CIA-夏');
      S.day=D0+44; while(dateOf(S.day).getDay()!==1) S.day++; const night=at('ys','bed_ys',4,1500); S.day++; out.wake=at('ys','bed_ys',0,365)===night; out.up=at('ys','kitchen',0,485)!==night; out.run=ITEMS[at('ys','river',0,430)].occasion;
      wearPin(['ys'],'CIA-練3'); out.pin=[0,1,2,3].every(s=>at('ys','practice',s,SLOTS[s].from+5)==='CIA-練3');
      for(const c in ITEMS) if(c.startsWith('CIA-')) delete ITEMS[c]; [S.day,S.slot,S.min,S.where]=JSON.parse(keep); S.wearSet={}; S.worn={}; S.wear=null; renderAll(); return out }""")
    r.bad_if(o["rep"] or o["chg"] < 2.5 or o.get("flip"), f"自動換衣服的次數或重複不對({o})")
    r.bad_if(o["river"] not in ("CIA-江", "CIW-外1", "CIW-外2", "CIW-外3") or not o["same"] or not o["load"] or o["rain"] != ["CIA-雨"] * 2 or o["summer"], f"自動換衣服沒有看地方、天氣或季節({o})")
    r.bad_if(not o["wake"] or not o["up"] or o["run"] != "練習" or not o["pin"], f"起床、晨跑,或代表選的衣服不對({o})")
    # 真的點:成員欄 → 今天的衣服 → 挑一格 → 卡片 → 換上 → 改回自動
    await pg.evaluate("document.querySelectorAll('.wx-card,#news').forEach(e=>e.classList.add('hide')); for(const k of [...pausers]) setPause(k,false); setPause('ci',true); document.querySelector('#memBtn').click()")
    await pg.wait_for_timeout(700)
    await r.audit("成員欄", "#drawer")
    await pg.evaluate("document.querySelector('[data-dress=he]').click()")
    await pg.wait_for_function(SHOWN, arg="#facility", timeout=8000)
    await pg.wait_for_selector(".wngrid")
    await pg.wait_for_timeout(700)
    await r.audit("今天的衣服", "#facDetail")
    await r.shot("今天的衣服_前") if os.environ.get("KEEP") else None
    await pg.tap("[data-wn='he|睡衣']")
    await pg.wait_for_timeout(500)
    got = await pg.evaluate("[...document.querySelectorAll('#facBody .wcard')].map(c=>c.dataset.look).filter(c=>c.startsWith('CIW')).sort().join()")
    r.bad_if(got != "CIW-單,CIW-睡衣1,CIW-睡衣2,CIW-睡衣3", f"點睡衣那格以後,衣櫃不是她的睡衣({got})")
    await pg.tap("[data-look='CIW-單']")
    await pg.wait_for_selector("#dWear")
    await pg.wait_for_timeout(500)
    await r.audit("換上之前", "#facDetail")
    await r.shot("換上之前") if os.environ.get("KEEP") else None
    await pg.tap("#dWear")
    await pg.wait_for_selector("#dAuto")
    await r.audit("換上以後", "#facDetail")
    await r.shot("換上以後") if os.environ.get("KEEP") else None
    r.bad_if(await pg.evaluate("S.wear.m.he.睡衣+'|'+document.querySelector('[data-look=\"CIW-單\"] .wpin')?.textContent") != "CIW-單|夏恩指定", "按「換上這套」以後沒有換,或卡片沒有標出來")
    await pg.tap("#dAuto")
    await pg.wait_for_selector("#dWear")
    r.bad_if(await pg.evaluate("S.wearSet.he.睡衣||S.wear.m.he.睡衣==='CIW-單'"), "改回自動以後還穿著同一套")
    # 團體服全員換上;打歌服寫出去哪裡選
    await pg.evaluate("openDetail('CIW-外1',slotOf('he'))")
    await pg.tap("#dWearAll")
    await pg.wait_for_timeout(300)
    r.bad_if(await pg.evaluate("M.some(m=>S.wear.m[m.id].外出!=='CIW-外1')"), "全員換上時有人沒換")
    await pg.evaluate("openDetail('CIW-歌',slotOf('he'))")
    r.bad_if(await pg.evaluate("!!document.querySelector('#dWear')||!document.querySelector('#facDetail').textContent.includes('打歌準備單')"), "打歌服的卡片沒有寫去哪裡換")
    await pg.evaluate("document.querySelector('#dClose').click()")
    await pg.tap("#fWorn")
    await pg.wait_for_timeout(600)
    await r.audit("今天的衣服(有指定)", "#facDetail")
    await r.shot("今天的衣服_後") if os.environ.get("KEEP") else None
    await pg.tap("[data-wa='he|外出']")
    r.bad_if(await pg.evaluate("Object.values(S.wearSet).filter(x=>x.外出).length") != 4, "「改回自動」不是只改那一位")
    await pg.evaluate("document.querySelector('#wnAll').click()")
    r.bad_if(await pg.evaluate("Object.values(S.wearSet).some(x=>Object.keys(x).length)||!!document.querySelector('.wncell.wnset')"), "「全部改回自動」沒有全部改")
    await pg.evaluate("document.querySelector('#dClose').click(); document.querySelector('#facClose').click(); setPause('ci',false)")
    await pg.wait_for_timeout(600)
    r.bad_if(await r.pausers(), f"關掉衣櫃以後時間還是暫停的({await r.pausers()})")


async def g_hair(r):
    """2026-12-29 使用者:「衣櫃要新增髮型、髮色讓我可以選擇變換,不要跟衣服綁死」。換了以後,換什麼衣服、什麼表情都是新的頭髮;
    臉和衣服不能變;換回原本要跟原來一樣;其他人不受影響。"""
    await r.boot()
    await r.start()
    pg = r.pg
    # 兩套衣服(用底圖,上衣塗成不同顏色)
    await pg.evaluate("""async()=>{ if(!Object.keys(WMEM||{}).length) WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id])); const slot=Object.keys(WMEM).find(k=>WMEM[k]==='tr');
      const im=new Image(); im.src='assets/chara/taeri_neutral.webp'; await im.decode(); const B={};
      for(const [i,col] of [[0,'#3a6ea5'],[1,'#d8c04a']]){ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); x.globalCompositeOperation='source-atop'; x.fillStyle=col; x.fillRect(0,900,c.width,700); B['blob:cihair'+i]=c.toDataURL('image/webp');
        ITEMS['CIH'+i]={kind:'look',type:'solo',code:'CIH'+i,name:'頭髮'+i,occasion:'練習',seasons:[],tags:[],updatedAt:1,members:{[slot]:{outfit:'x',img:'blob:cihair'+i,sprites:Object.fromEntries(EXPR.map(e=>[e,'blob:cihair'+i])),fat:[0,0],spriteV:12}}} }
      const old=getBlob; getBlob=async(k,z)=>B[k]||old(k,z);
      window.ciHair=async(url)=>{ const q=new Image(); q.src=url; await q.decode(); const c=document.createElement('canvas'); c.width=900; c.height=2956; const k=c.height/q.naturalHeight; const x=c.getContext('2d'); x.drawImage(q,450-q.naturalWidth*k/2,0,q.naturalWidth*k,c.height);
        const at=(a,b)=>[...x.getImageData(a-4,b-4,9,9).data].reduce((o,v,i)=>(o[i%4]+=v/81,o),[0,0,0,0]).map(Math.round); return {hair:at(450,60),face:at(430,380),top:at(450,1100)} };
      window.ciWait=async(k)=>{ for(let i=0;i<150&&(!DYN[k]||DYN[k]._t||dynBusy(k));i++) await new Promise(z=>setTimeout(z,100)) } }""")
    await pg.evaluate("openFacility('facility')")
    await pg.wait_for_timeout(700)
    # 2026-12-29:搜尋框曾經把分頁擠到寬度 0,手機上看不到、點不到(用按鈕的位置點,不用 .click())
    hit = await pg.evaluate("""[...document.querySelectorAll('#facility [data-ft]:not([hidden])')].filter(b=>{ const q=b.getBoundingClientRect(); return [q.left+3,q.right-3].some(x=>!b.contains(document.elementFromPoint(x,q.top+q.height/2))) }).map(b=>b.textContent)""")
    r.bad_if(hit, f"造型室的分頁被擋住,點不到:{hit}")
    await pg.evaluate("document.querySelector('#facility [data-ft=hair]').click()")
    await pg.evaluate("document.querySelector('[data-hm=tr]').click()")
    await pg.wait_for_function("document.querySelector('#hrPv')&&!document.querySelector('#hrPv.busy')", timeout=20000)
    await r.audit("髮型・髮色", "#facility")
    before = await pg.evaluate("(async()=>{ needDyn('CIH0','tr'); await ciWait('CIH0@tr'); return ciHair(spr('tr','CIH0','neutral')) })()")
    r.bad_if(not await pg.evaluate("document.querySelector('#hrOk').disabled"), "還沒選就可以按「換上」")
    await pg.evaluate("document.querySelector('[data-hs]:nth-of-type(2)').click(); document.querySelector('[data-hc=silver]').click()")
    r.bad_if(await pg.evaluate("!!S.hair?.tr"), "還沒按「換上」就換了")
    await pg.evaluate("document.querySelector('#hrOk').click()")
    await pg.wait_for_timeout(300)
    r.bad_if(await pg.evaluate("JSON.stringify(JSON.parse(localStorage.getItem(KEY)).hair?.tr)") != '{"s":"1","c":"silver"}', "換好的髮型、髮色沒有存檔")
    near = lambda a, b, t=14: max(abs(x - y) for x, y in zip(a, b)) <= t
    for i in (0, 1):
        o = await pg.evaluate("async i=>{ const c='CIH'+i; needDyn(c,'tr'); await ciWait(c+'@tr'); return ciHair(spr('tr',c,'neutral')) }", i)
        h = o["hair"]
        r.bad_if(h[3] < 200 or max(h[:3]) - min(h[:3]) > 40, f"第 {i + 1} 套衣服的頭髮沒有變銀灰({h})")
        r.bad_if(not near(o["face"], before["face"]), f"換頭髮把臉也改了({before['face']}→{o['face']})")
        r.bad_if(i == 0 and not near(o["top"], before["top"]), f"換頭髮把衣服也改了({before['top']}→{o['top']})")
    # 白 T 的基本立繪也要換;別人不變
    await pg.evaluate("spr('tr',null,'neutral')")
    await pg.wait_for_function("spr('tr',null,'neutral').startsWith('blob:')", timeout=20000)
    r.bad_if(await pg.evaluate("spr('hy',null,'neutral')") != "assets/chara/hiyori_neutral.webp", "別的成員也被換掉了")
    # 2027-01-02:髮色每人 24 種(含原本);每一種都染得出來、名字不重複,選盤的每一顆都點得到(手機捲得到)
    bad = await pg.evaluate("""async()=>{ const C=HAIR.COLOR, K=Object.keys(C), bad=[]; if(K.length!==23||new Set(K.map(k=>C[k][0])).size!==23) bad.push('數量或名字'+K.length); const B=[...document.querySelectorAll('[data-hc]')]; if(B.length!==24) bad.push('選盤 '+B.length+' 顆');
      for(const b of B){ b.scrollIntoView({block:'nearest'}); const q=b.getBoundingClientRect(); if(!b.contains(document.elementFromPoint(q.left+q.width/2,q.top+q.height/2))) bad.push('點不到 '+b.textContent) }
      const b0=await (await fetch('assets/chara/taeri_neutral.webp')).blob(); for(const c of K){ const o=await HAIR.preview('tr',{s:'0',c},b0,'0'); if(!o||o.size<20000) bad.push('染不出 '+c) } return bad }""")
    r.bad_if(bad, f"髮色有問題:{bad}")
    await r.shot("髮色")
    # 每人 20 種(2027-01-02,使用者:「每人數量要平均一樣多」),名字不重複、不折行,縮圖和素材都在;真的做一次在 g_hairall
    bad = await pg.evaluate("""async()=>{ const bad=[]; for(const m of M){ const L=HAIR.STYLE[m.id]; if(L.length!==20||new Set(L.map(x=>x[1])).size!==20||new Set(L.map(x=>x[0])).size!==20) bad.push(m.n+'數量或名字 '+L.length);
      await Promise.all(L.map(async([s])=>{ const q=HAIR.META[m.f][s]; for(const u of ['t_'+m.f+'_'+s,...(s==='0'?[]:[m.f+'_'+s,m.f+'_'+s+'s']),...(q?.o?[m.f+'_'+s+'o']:[])]) if(!(await fetch(`assets/hair/${u}.webp`,{method:'HEAD'})).ok) bad.push('素材不見 '+u); if(s!=='0'&&!q) bad.push('沒有位置 '+m.f+s) })) }
      const B=[...document.querySelectorAll('[data-hs]')]; if(B.length!==20) bad.push('選盤 '+B.length+' 顆'); for(const b of B){ b.scrollIntoView({block:'center'}); const q=b.getBoundingClientRect(), t=b.querySelector('span'); if(!b.contains(document.elementFromPoint(q.left+q.width/2,q.top+q.height/2))) bad.push('點不到 '+b.textContent); if(t.scrollWidth>t.clientWidth+1) bad.push('字超出 '+b.textContent) } return bad }""")
    r.bad_if(bad, f"髮型有問題:{bad}")
    # 2026-12-30:藝瑟半盤長直髮左右兩束要整束在衣服前面(以前右邊那束從胸口才開始,看起來斷掉)
    cut = await pg.evaluate("""()=>{ const x=new OffscreenCanvas(9,9).getContext('2d'), p=new Path2D(); HAIR.META.yeseul['5'].f.forEach(([a,b],i)=>i?p.lineTo(a,b):p.moveTo(a,b)); p.closePath();
      return [[600,500],[614,530],[625,560],[636,590],[648,620],[660,650],[670,700],[676,760],[388,500],[384,560],[372,620],[356,680],[346,760]].filter(([a,b])=>!x.isPointInPath(p,a,b)) }""")
    r.bad_if(cut, f"藝瑟半盤長直髮有一段被衣服蓋住:{cut}")
    await r.shot("髮型")
    # 變回原本
    await pg.evaluate("document.querySelector('#hrOrig').click(); document.querySelector('#hrOk').click()")
    await pg.wait_for_timeout(300)
    o = await pg.evaluate("(async()=>{ needDyn('CIH0','tr'); await ciWait('CIH0@tr'); return [await ciHair(spr('tr','CIH0','neutral')), spr('tr',null,'neutral'), !!S.hair?.tr] })()")
    r.bad_if(o != [before, "assets/chara/taeri_neutral.webp", False], f"變回原本後跟原來不一樣({o})")
    await pg.evaluate("document.querySelector('#facility [data-ft=closet]').click(); closeFacility()")
    # (打包時程式會先壓縮,變數名字會變,所以清單用內容的樣子找)
    # 藝瑟:每套衣服的補圖都在;有補圖的才換髮型,沒有的(新衣服)只換髮色;舞台服選「原本」就照衣服上畫的
    bad = await pg.evaluate("""async()=>{ const o=[], src=await (await fetch('assets/chara/yeseul_neutral.webp')).blob(), ks=(await (await fetch('hair.js')).text()).match(/["'`]((?:[0-9a-f]{6} ){50,}[0-9a-f]{6})["'`]/)[1].split(' ');
      for(let i=0;i<ks.length;i+=12) await Promise.all(ks.slice(i,i+12).map(async k=>{ if(!(await fetch('assets/hair/bare/'+k+'.webp',{method:'HEAD'})).ok) o.push('補圖不見 '+k) }));
      const mm={img:'blob:'+ks[0]+'00'}, b=await hairBareGet(mm); if(!b||hairBare({img:'blob:zzzzzz00'})) o.push('補圖對錯套');
      for(const s of ['1','3']){ const n=await HAIR.preview('ys',{s,c:''},src,'0',{bare:b,pose:'heart'}); if(!n||n.size<9000) o.push('藝瑟'+s) }
      if(hairPlain('ys',{s:'1',c:'berry'},'0',null).s!==null||hairPlain('ys',{s:'0',c:''},'1',b).s!==null||hairPlain('hy',{s:'2',c:''},'1').s!==null||hairPlain('hy',{s:'2',c:''},'1',b).s!=='2'||hairPlain('he',{s:'2',c:''},'1',b).s!=='2'||hairPlain('tr',{s:'2',c:''},'1').s!=='2') o.push('該不該換髮型判斷錯'); return o }""")
    r.bad_if(bad, f"藝瑟的髮型有問題:{bad}")
    # 2026-12-29 使用者不要辮子:四款換成別的(編號沒變);存檔裡是沒有的編號就當原本的髮型、髮色留著,不能壞掉
    bad = await pg.evaluate("""()=>{ const o=[], old=S.hair; S.hair={}; for(const m of M) for(const [,n] of HAIR.STYLE[m.id]) if(/辮|編髮/.test(n)) o.push(n); for(const [m,s] of [['ys','99'],['tr','99']]){ S.hair[m]={s,c:'silver'}; const h=hairNeed(m,'0'); if(!h||h.s!==null||h.c!=='silver') o.push(m+JSON.stringify(h)) } if(old) S.hair=old; else delete S.hair; return o }""")
    r.bad_if(bad, f"有辮子的髮型,或舊存檔沒有變回原本:{bad}")
    r.notes.append("選髮型、髮色、換上、存檔、換衣服、變回原本都正常")


def g_hairall(who):
    """每個人每個髮型真的做一次(2027-01-02 起每人 20 種,一項做完太久,分成三項同時跑;和畫面大小無關,只跑一種尺寸)"""
    async def g(r):
        await r.boot()
        if (r.vw, r.vh) != SIZES[0]:
            r.notes.append("和畫面大小無關,這個尺寸不用跑")
            return
        bad = await r.pg.evaluate("""async who=>{ const bad=[]; for(const m of M) if(who.includes(m.id)){ const b=await (await fetch(`assets/chara/${m.f}_neutral.webp`)).blob(), bare=m.id==='ys'?await (await fetch('assets/hair/yeseul_b.webp')).blob():null;
          for(const [s] of HAIR.STYLE[m.id]){ const o=await HAIR.preview(m.id,{s,c:HAIR.PICKS[m.id][0]},b,'0',{bare}); if(!o||o.size<20000) bad.push(m.id+s) } } return bad }""", who)
        r.bad_if(bad, f"這些髮型做不出來:{bad}")
        r.notes.append(f"{len(who) * 20} 種都做得出來")
    return g


REAL_SONGS = """()=>{ const R=SONGS_API.R, a=R.tracks[0], b=JSON.parse(JSON.stringify(a)); a.id='tmvdsymiw0'; a.name='Chase'; b.id='tmvdsymiw1'; b.name='LETTER';
  R.tracks=[a,b]; R.title=R.cur=a.id; R.name='Chase'; SONGS_API.save(); S.groupName='AURORA' }"""   # 測試用的歌沒有音檔:換成兩首定案歌的代號


async def g_musicbox(r):
    """手機的音樂:播歌、換背景音樂、收手機就停、讀不到就換回原本的;影片頁沒解鎖的只寫提示;設定在右上角(2026-12-31)"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate(REAL_SONGS)
    await pg.evaluate("S.day=DEBUT_DAY+20; S.debuted=true; S.promo={start:DEBUT_DAY,kind:'debut',title:'Chase',release:'',tracks:[],n:1}; S.promoHist=[{...S.promo}]; songsArchive(1); S.cg=Object.fromEntries(M.map(m=>[m.id,{戀人:1}])); S.cg.hr={}; S.cgInit=true; S.cgNew=[]; openPhone()")
    await pg.wait_for_timeout(500)
    await r.audit("手機主畫面", "#phone")
    r.bad_if(await pg.evaluate("document.querySelectorAll('#phone .papp').length") != 8 or not await pg.evaluate("!!document.querySelector('#phone .pgear')"), "手機主畫面應該是 8 個圖示,設定在右上角")
    await pg.evaluate("document.querySelector('#phone [data-app=music]').click()")
    await pg.wait_for_timeout(400)
    await r.audit("音樂", "#phone")
    r.bad_if(await pg.evaluate("document.querySelectorAll('.murow[data-play]').length") != 2, "音樂裡沒有兩首歌")
    await pg.evaluate("document.querySelector('.murow[data-play]').click()")
    await pg.wait_for_timeout(700)
    r.bad_if(not await pg.evaluate("musicBoxOn()"), "按了歌沒有開始播")
    await r.audit("播放中", "#phone")
    # 暫停以後不能每一格還在重算(2027-01-01,第六份外部評語:手機發熱)
    o = await pg.evaluate("""new Promise(ok=>{ const q=document.querySelector.bind(document); document.querySelector('.mupp').click(); setTimeout(()=>{ let n=0; document.querySelector=s=>{ if(s==='#muBar') n++; return q(s) }; setTimeout(()=>{ delete document.querySelector; q('.mupp').click(); setTimeout(()=>ok([n,musicBoxOn()]),200) },500) },200) })""")
    r.bad_if(o != [0, True], f"音樂暫停後還在每一格重算,或按播放接不回來 {o}")
    await pg.evaluate("document.querySelector('[data-setbg]').click(); document.querySelector('[data-at=dorm_night]').click()")
    await pg.wait_for_timeout(300)
    await r.audit("設成背景音樂", "#phone")
    r.bad_if(await pg.evaluate("S.bgmSel?.dorm_night") != "song:tmvdsymiw0", "把歌設成宿舍晚上的背景音樂,沒有記下來")
    await pg.evaluate("document.querySelector('[data-back]').click(); document.querySelector('.muscroll').scrollTop=9999")
    await r.audit("背景音樂的清單", "#phone")
    await pg.evaluate("document.querySelector('[data-place=practice]').click()")
    await pg.wait_for_timeout(300)
    await r.audit("選一個地方的背景音樂", "#phone")
    await pg.evaluate("document.querySelector('[data-back]').click(); document.querySelector('[data-tab=film]').click()")
    await pg.wait_for_timeout(500)
    await r.audit("影片", "#phone")
    f = await pg.evaluate("[document.querySelectorAll('[data-mv]').length,document.querySelectorAll('[data-stage]').length,document.querySelectorAll('[data-film]').length,!!document.querySelector('.mulock')]")
    r.bad_if(f != [2, 2, 4, True], f"影片頁的數量不對(MV、舞台、短動畫、還沒解鎖的提示){f}")
    # 〈Chase〉有整首舞台影片:衣櫃有《赤夜追光》才放影片,第一次打開就要認得出來
    look = await pg.evaluate("new Promise(ok=>{ const F=StageFilm.lookOf, t={id:'tmvdsymiw0'}, v=F(t,()=>ok(F(t))); if(v!=null) ok(v) })")
    await pg.evaluate("c=>{ ITEMS[c]=ITEMS[c]||{code:c,name:'赤夜追光'}; closePhone(); openPhone(); document.querySelector('#phone [data-app=music]').click(); document.querySelector('[data-tab=film]')?.click() }", look)
    await pg.wait_for_timeout(700)
    r.bad_if(not look or await pg.evaluate("MUSICBOX.stage['tmvdsymiw0']") != look, f"〈Chase〉的舞台影片沒有認出來({look})")
    await pg.evaluate("closePhone()")
    await pg.wait_for_timeout(300)
    r.bad_if(await pg.evaluate("musicBoxOn()"), "收起手機以後音樂還在播")
    # 晚上(18 點起)街上和宿舍都換成晚上的音樂;每週整理這類卡片不搶音樂,大事件照舊(2027-01-01)
    await pg.evaluate("S.bgmSel={}; S.slot=2; S.min=14*60")
    await pg.mouse.click(5, 5)
    async def bgm(js, want):
        await pg.evaluate(js)
        try:
            await pg.wait_for_function("w=>bgmNow().track.startsWith(w)", arg=want, timeout=4000)
        except Exception:
            r.bad_if(True, f"{js} 之後應該放 {want},結果是 {await pg.evaluate('bgmNow()')}")
    await bgm("1", "map_day_")
    await bgm("S.slot=3; S.min=19*60", "map_night_")
    await bgm("window._v=document.createElement('div'); _v.className='bigev'; document.body.appendChild(_v)", "event_1")
    await bgm("_v.classList.add('calm')", "map_night_")
    await bgm("_v.remove(); document.querySelector('#visit').classList.add('on'); V={room:'living'}", "dorm_night_")
    await bgm("V={room:'river'}", "map_night_")
    await pg.evaluate("S.slot=2; S.min=14*60; V={room:'living'}")
    await pg.wait_for_timeout(2200)
    await bgm("1", "dorm_")
    r.bad_if("night" in await pg.evaluate("bgmNow().track"), "下午的宿舍放了晚上的曲子")
    await pg.evaluate("V=null; document.querySelector('#visit').classList.remove('on')")
    await pg.evaluate("S.bgmSel.practice='song:gone'; bgmPick('practice')")
    r.bad_if(not await pg.evaluate("bgmPick('practice')==null||!/gone/.test(String(bgmPick('practice')))"), "選的歌已經不在了,應該用回原本的背景音樂")


async def g_cover(r):
    """五人回歸封面:排、存、五種站位的版面、出道前 10 天自動公開(STARLOG、粉絲站)、音樂裡看得到(2026-12-31)"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate(REAL_SONGS)
    await pg.evaluate("S.day=DEBUT_DAY-12; S.debuted=false; openFac('planning')")
    await pg.wait_for_timeout(600)
    await r.audit("企劃室的封面按鈕", "#songFac")
    await pg.evaluate("document.querySelector('#cbCover').click()")
    try:
        await pg.wait_for_function("COVER.state().ready>0", timeout=15000)
    except Exception:
        raise Fail("封面沒有畫出來")
    await r.audit("封面・背景", ".cvw")
    for ly in await pg.evaluate("Object.keys(COVER.LY)"):
        n = await pg.evaluate("+COVER.state().ready")
        await pg.evaluate("k=>{ document.querySelector('[data-t=ly]').click(); document.querySelector(`[data-ly=${k}]`).click() }", ly)
        try:
            await pg.wait_for_function("n=>COVER.state().ready!=n||COVER.state().R.ly==='line'", arg=n, timeout=8000)
        except Exception:
            r.problems.append(f"換成站位 {ly} 以後封面沒有重畫")
        await pg.wait_for_timeout(300)
        await r.audit(f"封面・站位 {ly}", ".cvw")
    for t in ["mem", "tx"]:
        await pg.evaluate("k=>document.querySelector(`[data-t=${k}]`).click()", t)
        await pg.wait_for_timeout(300)
        await r.audit(f"封面・分頁 {t}", ".cvw")
    await pg.evaluate("document.querySelector('[data-t=mem]').click(); document.querySelector('[data-m=hr]').click(); document.querySelector('[data-e=laugh]').click()")
    await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('.cvok').click()")
    await pg.wait_for_timeout(900)
    c = await pg.evaluate("[!!S.cover?.[1],S.cover?.[1]?.m?.hr?.e,coverHas(1),!!document.querySelector('.cvw')]")
    r.bad_if(c[0] is not True or c[1] != "laugh" or c[2] is not True or c[3], f"封面存檔不對 {c}")
    await pg.evaluate("document.querySelector('#sfClose').click(); S.day=DEBUT_DAY-10; timelineOnDayStart(); timelineOnDayStart()")
    p = await pg.evaluate("[S.phone.feed.filter(x=>x.cov).length,!!S.cover[1].pub,fanPosts().length>0]")
    r.bad_if(p != [1, True, True], f"出道前 10 天,封面應該公開一次、只有一則 STARLOG、粉絲站有反應 {p}")
    await pg.evaluate("openPhone(); document.querySelector('#phone [data-app=star]').click()")
    await pg.wait_for_timeout(700)
    await r.audit("STARLOG 的封面", "#phone")
    r.bad_if(not await pg.evaluate("coverURL(1).length>5"), "存好的封面讀不回來")


async def g_ending(r):
    """結尾鏡頭:每個人每種表情的圖都有、轉播最後真的換表情、瘋傳附截圖、她只隔幾場才發文、舊存檔不出錯(2026-12-31)"""
    await r.boot()
    await r.start()
    pg = r.pg
    bad = await pg.evaluate("""async()=>{ const o=[]; for(const m of M) for(const k in ENDING.EX) for(const [e] of endingScript(m.id,k).f){ const im=new Image(); im.src=spr(m.id,null,e); try{ await im.decode() }catch(x){ o.push(m.id+k+e) } } return o }""")
    r.bad_if(bad, f"結尾表情的圖讀不到 {bad}")
    await pg.evaluate(REAL_SONGS)
    await pg.evaluate("window._ed=0; openStagePlay(SONGS_API.R.tracks[0],{looks:{},fan:'he',bc:{show:{n:'SHOW',day:'TUE'},group:'AURORA',title:'Chase',album:'',tag:'',end:'hy',endx:'breath',mode:'hl',segs:[[0,1.2]],onDone:()=>{_ed=1}}})")
    try:
        await pg.wait_for_selector("#bcEnd.on", timeout=30000)
    except Exception:
        raise Fail("轉播最後沒有出現結尾鏡頭")
    await pg.wait_for_timeout(300)
    a = await pg.evaluate("[document.querySelectorAll('#bcEnd .who img').length,document.querySelector('#bcEnd .who img.on')?.src]")
    await r.audit("結尾鏡頭", "#spv")
    await pg.wait_for_timeout(2300)
    b = await pg.evaluate("document.querySelector('#bcEnd .who img.on')?.src")
    r.bad_if(a[0] != 2 or not b or a[1] == b, f"結尾的表情沒有換 {a} {b}")
    try:
        await pg.wait_for_function("_ed===1", timeout=8000)
    except Exception:
        raise Fail("結尾鏡頭播完沒有接下去")
    x = await pg.evaluate("""()=>{ S.stats=S.stats||{fans:30}; const n0=(S.phone?.feed||[]).length, go=(d,v)=>{ S.day=d; endingLog({end:'hy',endx:'tear',endViral:v,looks:{hy:''},rest:{}},d) }, d0=S.day;
        go(d0,true); go(d0,true); go(d0+1,true); const n1=S.phone.feed.length-n0; for(let i=2;i<6;i++) go(d0+i,false); go(d0+6,true); const n2=S.phone.feed.length-n0;
        endingLog({end:'hy',endx:'x',looks:{},rest:{hy:1}},d0+7); endingLog({end:'hy',looks:{},rest:{}},null);
        return {n1,n2,log:S.endLog.length,snap:fanPosts().filter(p=>p.snap).length,ex:endingScript('hy','沒有這種').f.length} }""")
    r.bad_if(x != {"n1": 1, "n2": 2, "log": 7, "snap": 3, "ex": 1}, f"結尾鏡頭的紀錄、貼文或粉絲站不對 {x}")
    await pg.evaluate("openPhone(); document.querySelector('#phone [data-app=fan]').click()")
    await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('.fsnap')?.scrollIntoView({block:'center'})")
    await pg.wait_for_timeout(300)
    await r.audit("粉絲站的結尾截圖", "#phone")
    await pg.evaluate("document.querySelector('#phone [data-go]').click(); document.querySelector('#phone [data-app=star]').click()")
    await pg.wait_for_timeout(500)
    await r.audit("STARLOG 的結尾截圖", "#phone")


DORM_RICH = """()=>{ const d=DEBUT_DAY; S.day=d+330; S.debuted=true; S.groupName='LUMIERE'; S.flagAt=S.flagAt||{}; S.flags=S.flags||{};
  const f={heBarThreeDone:10,heBarThreeBack:3,ysCountDone:61,ysCountRep:54,hrSoftDone:124,hySayDone:187,trLineDone:271,grpMsNoteBack:363}; for(const k in f){ S.flagAt[k]=f[k]; S.flags[k]=1 }
  S.mile={...S.mile,group_name:156,concept_shoot:282,first_eval:17}; S.actLog=[{d:30,k:'boardgame',id:'ys',all:1,m:''}];
  S.stats={fans:300,wins:30,winsByYear:{2017:30},firstWin:true,awards:[{y:2017,got:['年度大賞・年度歌手']}]}; S.cgEx={...(S.cgEx||{}),g_firstwin:d+12,g_daesang:d+322};
  S.concerts=[{day:d+200,title:'First Light',venue:'hall',grade:'A'}]; S.fanc={let:{read:[{id:'ys',n:0,day:d+40},{id:'hr',n:0,day:d+60},{id:'he',n:0,day:d+75}],next:9999}}; S.promo=null; S.comeback=null; S.trips=[];
  for(const m of M) S.m[m.id].xp=3000; delete S.dorm; S.slot=3; S.min=1200; M.forEach((m,i)=>{ S.where[m.id]=i<2?'living':'kitchen' }) }"""


async def g_dorm(r):
    """宿舍會留下東西:冰箱便條、展示櫃、她們照顧代表(2027-01-02)"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("setPause('ci',true)")
    # 內容:代號不重複、成員和表情都對、圖讀得到、回覆會加好感
    bad = await pg.evaluate("""async()=>{ const T=DORM_TEXT, o=[], id=new Set(M.map(m=>m.id)), EX=new Set(EXPR), W=new Set(Object.keys(DORM.WHEN));
      if(new Set(T.NOTES.map(n=>n.id)).size!==T.NOTES.length) o.push('便條代號重複');
      for(const n of T.NOTES){ if(!id.has(n.w)||(n.k||[]).some(k=>!id.has(k[0]))) o.push(n.id+' 成員'); if(n.when&&!W.has(n.when.split(':')[0])) o.push(n.id+' when'); if((n.r||[]).some(x=>x.length!==2)) o.push(n.id+' 回覆') }
      for(const [k,x] of Object.entries(T.OBJ)){ if(x.L.length!==3||!DORM.WHEN_OBJ[k]) o.push(k); for(const l of [...x.L.flat(),...(x.alt||[]).flat(),...(x.lv?[x.lv]:[])]) if(l[0]&&(!id.has(l[0])||!EX.has(l[2]))) o.push(k+' '+l[1].slice(0,8)); const im=new Image(); im.src=`assets/dorm/${x.pic}.webp`; try{ await im.decode() }catch(e){ o.push(k+' 圖') } }
      for(const c of ['ys','hr']) for(const x of T.CARE[c].C) if(!(gainFromChoice(c,x).xp>0)) o.push(c+' 照顧的選項沒有好感');
      return o }""")
    r.bad_if(bad, f"宿舍痕跡的內容有問題 {bad[:5]}")
    a = await pg.evaluate("()=>{ S.day=0; delete S.dorm; DORM.X(); return [S.dorm.notes.length,DORM.has()] }")
    r.bad_if(a != [3, ["mug"]], f"第一天的冰箱和展示櫃不對 {a}")
    await pg.evaluate(DORM_RICH)
    n = await pg.evaluate("()=>{ DORM.X(); return [DORM.has().length,Object.keys(DORM_TEXT.OBJ).filter(k=>k!=='song').length,S.dorm.obj.trophy?.d===DEBUT_DAY+12,DORM.has().filter(DORM.objNew).length] }")
    r.bad_if(n[0] != n[1] or not n[2] or n[3] > 3, f"舊存檔的展示櫃沒有補齊 {n}")
    await pg.evaluate("renderAll(); openSpot('dorm')")
    await pg.wait_for_timeout(900)
    r.bad_if(await pg.evaluate("document.querySelectorAll('.dm-tag').length") != 2, "剖面圖上沒有便條、展示櫃的小標")
    r.bad_if(await pg.evaluate("[...document.querySelectorAll('.dm-tag')].some(x=>/\\d/.test(x.textContent))"), "剖面圖的小標又寫了數字")
    await r.audit("宿舍剖面圖")

    async def to(sel, n=40):
        for _ in range(n):
            if await pg.evaluate("s=>!!document.querySelector(s)", sel):
                return True
            await pg.evaluate("(document.querySelector('#vopts .choice,#vopts .vopt')||document.querySelector('#vbox'))?.click()")
            await pg.wait_for_timeout(130)
        raise Fail(f"走不到 {sel}")

    await pg.evaluate("visit('kitchen')")
    await to("#vopts [data-dorm=note]")
    await r.audit("廚房的選項", "#visit")
    await pg.evaluate("document.querySelector('[data-dorm=note]').click()")
    await pg.wait_for_timeout(600)
    await r.audit("冰箱", "#dormFridge")
    await pg.evaluate("dormBack(); backOut()")
    r.bad_if(not await pg.evaluate("S.dorm.notes.some(x=>x.v)&&!document.querySelector('.dorm-wrap')&&![...pausers].includes('dorm')"), "看過的便條按「返回」以後沒有留著,或面板關不乾淨")
    await pg.evaluate("visit('kitchen')")
    await to("#vopts [data-dorm=note]")
    await pg.evaluate("document.querySelector('[data-dorm=note]').click()")
    await pg.wait_for_timeout(400)
    await pg.evaluate("document.querySelector('.dm-note[data-n=\"0\"]').click(); document.querySelector('[data-r]').click()")
    await pg.evaluate("document.querySelector('[data-w]').click()")
    await r.audit("自己貼一張", "#dormFridge")
    await pg.evaluate("document.querySelector('[data-mine]').click(); dormBack(); leave()")
    x = await pg.evaluate("()=>{ S.day++; DORM.onDay(); return S.dorm.notes.filter(x=>x.a===S.day&&!x.v).length }")
    r.bad_if(x != 2, f"隔天她們沒有回便條 {x}")
    await pg.evaluate("DORM.openFridge()")
    await pg.wait_for_timeout(500)
    await r.audit("回了以後的冰箱", "#dormFridge")
    await pg.evaluate("dormBack(); DORM.openCase()")
    await pg.wait_for_timeout(700)
    await pg.evaluate("document.querySelector('.dm-cell[data-k=trophy]').click()")
    await pg.wait_for_timeout(250)
    e = await pg.evaluate("(async()=>{ const q=document.querySelector('.dm-sc'), over=q.scrollHeight-q.clientHeight>6, a=q.classList.contains('more'); q.scrollTop=9999; await new Promise(k=>setTimeout(k,200)); return [over,a,q.classList.contains('more')] })()")
    r.bad_if(e[0] != e[1] or e[2], f"展示櫃的話沒有全部露出來時,要有往下滑的提示 {e}")
    for k in ["sign", "photo", "album", "ticket", "trophy", "mug"]:
        await pg.evaluate("k=>document.querySelector(`.dm-cell[data-k=${k}]`).click()", k)
        await r.audit("展示櫃 " + k, "#dormCase")
    t = await pg.evaluate("""()=>{ const c=k=>document.querySelector(`.dm-cell[data-k=${k}]`).click(), pin=()=>document.querySelector('[data-pin]').click(), q=()=>document.querySelector('.dm-sc').textContent;
      c('mug'); pin(); c('sign'); pin(); c('pen'); pin(); const p=[...S.dorm.pin]; c('trophy'); const a=q(); S.day+=400; c('trophy'); const b=q(); S.day-=400; dormBack(); return [p,a!==b,S.dorm.obj.trophy.s] }""")
    r.bad_if(t[0] != ["sign", "pen"] or not t[1] or t[2] != 2, f"展示櫃的最上面或隨時間變的話不對 {t}")
    # 照顧:連著兩晚 23:00 以後還在公司
    await pg.evaluate("S.trips=[]; S.sick=null; S.dorm.care=null; S.dorm.careAt={}; S.dorm.late={n:2,d:S.day-1}; DORM.onDay()")
    r.bad_if(await pg.evaluate("S.dorm.care?.id") != "he", "連著兩晚加班以後沒有人留晚餐")
    # 沒演到:不算照顧過,過期就輪下一位;演到了才隔四天
    c = await pg.evaluate("""()=>{ const keep=JSON.stringify(S.dorm), d0=S.day, go=n=>{ S.day+=n; S.dorm.late={n:3,d:S.day-1}; DORM.onDay(); return S.dorm.care?.id||'' }, a=go(2); S.dorm.care.done=1; S.dorm.careOn=S.day; const d=S.dorm.care.d, b=go(2), e=go(2); S.day=d0; S.dorm=JSON.parse(keep); return [a,b,e!==''&&e!==a] }""")
    r.bad_if(c != ["ys", "", True], f"照顧代表的輪流和間隔不對 {c}")
    await pg.evaluate("S.slot=3; S.min=1200; visit('kitchen')")
    await to("#vopts [data-dorm=dinner]")
    await pg.evaluate("document.querySelector('[data-dorm=dinner]').click()")
    await to("#vopts .choice")
    await r.audit("桌上的晚餐", "#visit")
    await pg.evaluate("document.querySelector('#vopts .choice').click()")
    await to("#leave")
    await pg.evaluate("leave(); S.day++; DORM.onDay()")
    r.bad_if(not await pg.evaluate("S.dorm.notes.some(x=>x.i==='x'&&x.w==='he')"), "吃完晚餐隔天冰箱上沒有夏恩的便條")
    for w in ["ys", "hr", "hy"]:
        await pg.evaluate("w=>{ S.slot=3; S.min=1290; S.dorm.care={id:w,d:S.day}; visit('office') }", w)
        await pg.wait_for_timeout(700)
        await r.audit("辦公室的照顧 " + w, "#visit")
        for _ in range(40):
            if await pg.evaluate("!V||!!document.querySelector('#leave')"):
                break
            await pg.evaluate("(document.querySelector('#vopts .choice')||document.querySelector('#vbox'))?.click()")
            await pg.wait_for_timeout(120)
        r.bad_if(not await pg.evaluate("S.dorm.care?.done===1&&!document.querySelector('#dmSlip')"), f"{w} 的照顧沒有演完")
        await pg.evaluate("V&&leave()")
        await pg.wait_for_timeout(300)
    await pg.evaluate("S.dorm.care={id:'tr',d:S.day}; S.dorm.late={n:2,d:S.day-1}; S.slot=4; S.min=1400; openSpot('company')")
    try:
        await pg.wait_for_function("S.dorm.late.n===3&&S.dorm.care.done===1", timeout=9000)
    except Exception:
        raise Fail("深夜還在公司沒有記下來,或泰梨沒有傳訊息")
    # 從第一天走一年:每天都不出錯,冰箱不會空太久,沒到的時期不會出現
    y = await pg.evaluate("""()=>{ const d1=S.debuted; S.debuted=false; S.day=0; S.promo=null; S.wonDay=null; S.actLog=[]; S.stats=null; S.concerts=[]; delete S.dorm; DORM.X(); let empty=0, gap=0, max=0, bad=[]; const seen=new Set();
      for(let i=1;i<366;i++){ S.day=i; S.slot=0; DORM.onDay(); for(let s=1;s<5;s++){ S.slot=s; dormOnSlot() } const N=S.dorm.notes; max=Math.max(max,N.length); empty=N.length?0:empty+1; gap=Math.max(gap,empty); for(const n of N){ seen.add(n.i); if(/promo|^g-win|^g-cb/.test(n.i)) bad.push(n.i) } }
      S.debuted=d1; return {gap,max,bad,n:seen.size,kb:JSON.stringify(S.dorm).length} }""")
    r.bad_if(y["gap"] > 6 or y["max"] > 6 or y["bad"] or y["kb"] > 6000, f"走一年的便條不對 {y}")
    r.notes.append(f"一年看到 {y['n']} 張不同的便條、存檔 {y['kb']} 字元")


async def g_works(r):
    """她們的作品和意見・第一批(2027-01-02):文字(每首、每一版、五個人的反應都在)→ 出道前和宣傳期沒有入口 → 四首的組成、存檔後不變 → 意見和數字對得上 →
    三種決定方式、定案後企劃室的曲目、上一張收掉又放得回來、自己企劃的歌不會不見 → 沒選上的留在作品本、心情好感不少、下次改過再來、最多再兩次 → 走進錄音室開 → 返回鍵 → 走六年不出錯。"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ RD.speed='instant'; setPause('wkT',true); window.toast2=()=>{};
      window.wk={sleep:ms=>new Promise(k=>setTimeout(k,ms)), A:SONGS_API,
        base(){ S.debuted=true; S.promo={start:DEBUT_DAY,kind:'debut',title:'TEST',release:'',tracks:[],n:1}; S.promoHist=[{...S.promo}]; S.comeback=null; S.season=null; S.sick=null; S.solo=null; S.fanc=null; S.aft=null; S.cbt=null; S.works=null; S.dorm=null;
          S.stats={...(S.stats||{}),fans:60,wins:2,winsByYear:{},firstWin:true,awards:S.stats?.awards||[]}; S.mile=Object.fromEntries(Object.keys(DAILY.MILESTONES).map(k=>[k,0]));
          const R=wk.A.R, a=wk.A.newTrack('TESTDEBUT','poprock'), b=wk.A.newTrack('TESTB','rnb'); [a,b].forEach(wk.A.suggest); R.archive=[]; R.tracks=[a,b]; R.title=R.cur=a.id; R.name='D'; R.type='single'; songsArchive(1) },
        at(day,min){ S.day=day; S.min=min; S.slot=slotOfMin(min); assign(); return blockAt().b },
        rel(){ const n=S.promoHist.length+1; S.promo={start:S.comeback,kind:'comeback',title:'x',release:'',tracks:[],n}; S.promoHist.push({...S.promo}); songsArchive(n); S.day=S.comeback+30; S.comeback=S.day+70 } } }""")
    o = await pg.evaluate("""()=>{ const T=WORKS_TEXT, A=wk.A, bad=[], ids=M.map(m=>m.id), line=(k,l)=>{ if(!l||!l[0]||!EXPR.includes(l[1])) bad.push(k) }; wk.base(); S.day=DEBUT_DAY+40; S.comeback=S.day+60;
      for(const c of [...T.DEMO.map(d=>({d:d.id})),...Object.entries(T.WORK).flatMap(([w,x])=>x.v.map((_,v)=>({w,v})))]){ const d=WORKS.infoOf(c), k=c.d||c.w+c.v; if(!d.g.every(g=>A.GENRES[g])||!A.MOODS.includes(d.mo)||!A.PRODS[d.p]||!d.d||!d.k[0]) bad.push(k+' 設定');
        const X=WORKS.build(c), C=A.computeTrack(X); if(C.all.some(l=>!l.who.length)||ids.some(i=>C.secOf[i]<4)||C.score<45) bad.push(k+' 分配 '+Math.round(C.score)); if(!X.secs.some(s=>s.lines.some(l=>l.k&&l.zh))) bad.push(k+' 歌詞') }
      for(const d of T.DEMO){ line(d.id+' sp',d.sp.slice(1)); if(!ids.includes(d.sp[0])) bad.push(d.id) }
      for(const [k,w] of Object.entries(T.WORK)){ [w.own,w.win,w.bwin,...w.lose,...w.v.slice(1).map(v=>v.say)].forEach(l=>line(k,l)); if(w.v.length!==3||w.lose.length!==3||w.v.slice(1).some(v=>!v.chg)) bad.push(k+' 版本') }
      for(const [k,w] of Object.entries(T.WORK)){ const q=T.MS[k]; if(!q||q.cut.length<2||q.fin.length<5||q.note.length<2||q.note.some(n=>!ids.includes(n[0])||n[0]===w.by)) bad.push(k+' 手稿');
        const n0=WORKS.build({w:k,v:0}).secs.flatMap(s=>s.lines).length; for(const h of ids) if(h!==w.by){ S.works={book:{[k]:{v:0,h,miss:0}}}; for(const v of [0,1,2]){ const d=WORKS.infoOf({w:k,v}), X=WORKS.build({w:k,v}), C=A.computeTrack(X); if(ids.some(i=>C.secOf[i]<4)||C.score<45||!d.co.includes(h)||!d.chg) bad.push(k+v+h);
          if(!v&&(h==='hy'?X.choreo!==Math.min(5,w.c+1):X.secs.flatMap(s=>s.lines).length!==n0+1)) bad.push(k+h+' 沒有真的改到') } } } S.works=null;
      if(T.CLIP.some(k=>!T.WORK[k]&&!T.DEMO.some(d=>d.id===k))) bad.push('CLIP');
      for(const id of ids){ for(const k of ['up','mid','down']) T.SAY[id][k].forEach(l=>line(id+k,l)); line(id+' let',T.LET[id]) } if(T.ORDER.length!==Object.keys(T.WORK).length) bad.push('ORDER');
      const all=JSON.stringify(T); if(/製作人(?!類型)|經紀人|您|辮/.test(all)) bad.push('用詞'); return {bad,demo:T.DEMO.length,work:T.ORDER.length} }""")
    r.bad_if(o != {"bad": [], "demo": 16, "work": 7}, f"試聽會的歌和文字不對 {o}")
    # 入口、四首的組成、意見和數字
    o = await pg.evaluate("""()=>{ const o={}, A=wk.A, W=WORKS; wk.base(); S.debuted=false; S.day=100; o.pre=!!worksBox()||!!worksTodo(); S.debuted=true; S.day=DEBUT_DAY+5; o.promo=!!worksBox(); S.day=DEBUT_DAY+40; o.nocb=/先定回歸日/.test(worksBox())&&!/wkMeet/.test(worksBox())&&/wkNew/.test(worksBox());
      S.comeback=S.day+60; o.cb=/wkMeet/.test(worksBox())&&!!worksTodo(); const L=W.cands(); o.n=L.length; o.w=L.filter(c=>c.w).map(c=>c.w).join(); o.same=JSON.stringify(W.cands())===JSON.stringify(L);
      const Z=W.analyse(L), g=Z.songs.map(s=>s.T.g[0]); o.uniq=new Set(g).size; o.bad=[]; Z.songs.forEach(s=>{ for(const id of M.map(m=>m.id)){ if(!s.say[id]?.[0]||/[{}]/.test(s.say[id][0])) o.bad.push(id) }
        if(s.lv.he==='up'&&!s.r||s.lv.hr==='up'&&!s.h||s.lv.he==='down'&&s.r) o.bad.push(s.d.n) }); o.tr=Z.songs[W.fav(Z,'tr')].d.by!=='tr'; const v=W.vote(Z,0); o.votes=v.t.reduce((a,b)=>a+b,0); o.lead=W.lead(Z).a>=0; return o }""")
    r.bad_if(o != {"pre": False, "promo": False, "nocb": True, "cb": True, "n": 4, "w": "tr1", "same": True, "uniq": 4, "bad": [], "tr": True, "votes": 6, "lead": True}, f"試聽會的入口或四首的組成不對 {o}")
    # 定案:企劃室的曲目、上一張、自己企劃的歌;沒選上不扣;放回來
    o = await pg.evaluate("""()=>{ const o={}, A=wk.A, W=WORKS, R=A.R; const own=A.newTrack('MINE','disco'); A.suggest(own); R.tracks.push(own); const mood0=S.m.tr.mood, xp0=S.m.tr.xp||0;
      const Z=W.analyse(W.cands()), iw=Z.songs.findIndex(s=>s.c.w), d=[0,1,2,3].filter(i=>i!==iw), as=['no','no','no','no']; as[d[0]]='main'; as[d[1]]='b'; const say=W.after(Z,as,WORKS_TEXT.WHY[0]); W.commit(Z,as,'me');
      o.tracks=R.tracks.length; o.title=R.title===Z.songs[d[0]].T.id&&R.tracks[0].id===R.title; o.mine=R.tracks.some(t=>t.name==='MINE'); o.old=R.tracks.some(t=>/^TEST/.test(t.name)); o.arch=R.archive[0].tracks.length; o.type=R.type; o.book=[S.works.book.tr1.miss,!!S.works.book.tr1.in]; o.keep=S.m.tr.mood>=mood0&&(S.m.tr.xp||0)>=xp0; o.held=W.held()&&!worksTodo()&&!/wkMeet/.test(worksBox()); o.say=say.length>=3&&say.length<=4&&say.some(x=>x[0]==='tr');
      o.undo=A.undoNew()&&R.tracks.some(t=>t.name==='TESTDEBUT')&&R.tracks.length===3; A.startNew(); o.fresh=R.tracks.map(t=>t.name).join(); R.tracks=[A.newTrack('GO','pop' in A.GENRES?'pop':'rnb')]; R.title=R.cur=R.tracks[0].id; return o }""")
    r.bad_if(o != {"tracks": 3, "title": True, "mine": True, "old": False, "arch": 2, "type": "single", "book": [1, False], "keep": True, "held": True, "say": True, "undo": True, "fresh": "MINE"}, f"試聽會定案後不對 {o}")
    # 下次改過再來;三次沒選上就收好;走十二次回歸
    o = await pg.evaluate("""()=>{ const o={seq:[],bad:[]}, A=wk.A, W=WORKS; for(let i=0;i<12;i++){ wk.rel(); const L=W.cands(), Z=W.analyse(L); if(L.length!==4||L.filter(c=>c.w).length>2||new Set(L.map(c=>c.w||c.d)).size!==4) o.bad.push('第'+i+'次 '+JSON.stringify(L)); o.seq.push(L.filter(c=>c.w).map(c=>c.w+c.v).sort().join('+'));
        const as=L.map(()=>'no'); as[L.findIndex(c=>c.d)]='main'; if(i===3){ const k=L.findIndex(c=>c.w); as[k]='b' } W.commit(Z,as,'vote'); if(!A.R.tracks.length) o.bad.push('空的') }
      o.miss=Math.max(...Object.values(S.works.book).map(b=>b.miss)); o.in=Object.values(S.works.book).filter(b=>b.in).length; o.first=o.seq[0]; o.n=Object.keys(S.works.book).length; delete o.seq; return o }""")
    r.bad_if(o["bad"] or o["miss"] != 3 or o["in"] != 1 or o["first"] != "hr10+tr11" or o["n"] != 7, f"沒選上的作品下次沒有照規則回來 {o}")
    # 畫面:企劃室 → 三種決定方式 → 作品本
    o = await pg.evaluate("""async()=>{ const o={}; wk.base(); wk.at(DEBUT_DAY+40,10*60); S.comeback=S.day+60; openSongFacility('planning'); await wk.sleep(700); o.btn=!!document.querySelector('#wkMeet'); document.querySelector('#wkMeet').scrollIntoView({block:'center'}); return o }""")
    r.bad_if(not o["btn"], "企劃室沒有「開試聽會」")
    await r.audit("企劃室的選歌", "#songFac"); await r.shot("企劃室")
    await pg.evaluate("document.querySelector('#wkMeet').click()"); await pg.wait_for_timeout(900)
    for i in range(4):
        await pg.evaluate("i=>document.querySelectorAll('#wkRoom [data-i]')[i].click()", i); await pg.wait_for_timeout(150)
        r.bad_if(await pg.evaluate("document.querySelectorAll('#wkRoom .wk-say').length") != 5, "試聽會少了誰的意見")
        await r.audit(f"試聽第 {i+1} 首", "#wkRoom"); await r.shot(f"試聽{i+1}")
    # 試聽片段:名單上的檔案都在、每首 15~21 秒;真的播得出來
    o = await pg.evaluate("""async()=>{ const o={bad:[],n:WORKS_TEXT.CLIP.length}; await Promise.all(WORKS_TEXT.CLIP.map(k=>new Promise(res=>{ const a=new Audio(); a.preload='metadata'; a.onloadedmetadata=()=>{ if(!(a.duration>15&&a.duration<21)) o.bad.push(k+a.duration); res() }; a.onerror=()=>{ o.bad.push(k); res() }; a.src=`assets/song/clip/${k}.m4a` })));
      const pl=HTMLMediaElement.prototype.play; let el=null; HTMLMediaElement.prototype.play=function(){ if(this.src.includes('song/clip')) el=this; return pl.call(this) }; const k=WORKS_TEXT.CLIP[0]; WORKS.hearClip(k); for(let i=0;i<60&&!(el?.currentTime>.3);i++) await wk.sleep(50); o.play=el?.currentTime>.3&&el.volume>0&&worksPlaying(); WORKS.hearClip(k); o.stop=!worksPlaying()&&el.paused; HTMLMediaElement.prototype.play=pl; return o }""")
    r.bad_if(o["bad"] or not o["play"] or not o["stop"], f"試聽片段讀不到、長度不對或播不出來 {o}")
    # 聽一段:有片段的歌才有按鈕;換一首、離開都會停(片段名單暫時全開)
    o = await pg.evaluate("""async()=>{ const o={}, T=WORKS_TEXT, keep=T.CLIP, q=s=>document.querySelector('#wkRoom '+s), pl=HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play=function(){ return Promise.resolve() }; T.CLIP=[]; q('[data-i="1"]').click(); o.none=!q('[data-clip]');
      T.CLIP=[...T.ORDER,...T.DEMO.map(d=>d.id)]; q('[data-i="0"]').click(); window.__keepClip=keep; window.__pl=pl; q('[data-clip]').click(); o.on=worksPlaying()&&q('[data-clip]').textContent; q('[data-i="2"]').click(); o.sw=!worksPlaying()&&q('[data-clip]').textContent; q('[data-clip]').click(); q('[data-clip]').click(); o.off=!worksPlaying(); return o }""")
    r.bad_if(o != {"none": True, "on": "停止", "sw": "聽一段", "off": True}, f"聽一段的按鈕不對 {o}")
    await r.audit("聽一段", "#wkRoom"); await r.shot("聽一段")
    for how in ["vote", "lead", "me"]:
        await pg.evaluate("h=>document.querySelector(`#wkRoom [data-how=${h}]`).click()", how); await pg.wait_for_timeout(150)
        if how == "vote":
            await r.audit("投票", "#wkRoom"); await r.shot("投票"); await pg.evaluate("document.querySelector('#wkRoom [data-v]').click()"); await pg.wait_for_timeout(150)
        r.bad_if(await pg.evaluate("document.querySelectorAll('#wkRoom .wk-seg').length") != 4, f"{how}:沒有四首的去向")
        await r.audit("決定 " + how, "#wkRoom"); await r.shot("決定" + how)
        if how != "me":
            await pg.evaluate("document.querySelector('#wkRoom [data-bk]').click()"); await pg.wait_for_timeout(100)
    await pg.evaluate("document.querySelector('#wkRoom [data-w]').click(); document.querySelector('#wkRoom [data-ok]').click()"); await pg.wait_for_timeout(300)
    await r.audit("定案", "#wkRoom"); await r.shot("定案")
    await pg.evaluate("document.querySelector('#wkRoom [data-go]').click()"); await pg.wait_for_timeout(300)
    await r.audit("定案後的企劃室", "#songFac"); await r.shot("定案後企劃室")
    o = await pg.evaluate("""async()=>{ const o={}; o.closed=!document.querySelector('#wkRoom')&&!pausers.has('works'); o.undo=!!document.querySelector('#wkUndo'); document.querySelector('#wkBook')?.click(); await wk.sleep(500); o.book=!!document.querySelector('#wkRoom .wk-his'); return o }""")
    r.bad_if(o != {"closed": True, "undo": True, "book": True}, f"定案後的企劃室或作品本不對 {o}")
    await r.audit("作品本", "#wkRoom"); await r.shot("作品本")
    o = await pg.evaluate("""async()=>{ const o={}; const u=document.querySelector('#wkRoom [data-use]'); if(u){ const n=SONGS_API.R.tracks.length; u.click(); await wk.sleep(100); o.use=SONGS_API.R.tracks.length===n+1 } else o.use=Object.values(S.works.book).every(b=>b.in); o.back=worksBack()&&!document.querySelector('#wkRoom'); document.querySelector('#sfClose').click(); return o }""")
    r.bad_if(o != {"use": True, "back": True}, f"作品本拿出來用或返回鍵不對 {o}")
    # 第二批的台詞:7 首提案、每首 4 個幫忙的人、三個寫的人各 3 段後續都在;一句 45 字以內;說話的人在場;旁白不放進誰的台詞框
    o = await pg.evaluate("""()=>{ const T=WORKS_TEXT, ids=M.map(m=>m.id), bad=[], ban=/製作人|經紀人|您|辮|頭髮|外套|下雨|下雪/; let n=0;
      const ln=(w,who,a)=>{ if(!a?.length) return bad.push(w+' 沒寫'); for(const [m,t,e] of a){ n++; if([...t].length>45||ban.test(t)) bad.push(w+' '+t); if(m===''? !/^\\(.*\\)$/.test(t) : !who.includes(m)||!EXPR.includes(e)) bad.push(w+' '+m+e+t) } };
      const ch=(w,who,c)=>{ if(c?.length!==2) bad.push(w+' 選項'); for(const [t,s,r] of c||[]){ if(!(PREF[who[0]][s]>0)||[...t].length>24) bad.push(w+' '+t+s); ln(w,who,r) } };
      for(const w of T.ORDER){ const I=T.IDEA[w], by=T.WORK[w].by; if(!I){ bad.push(w); continue } for(const k of ['L','go','mate','hold','hear']) ln(w+k,[by],I[k]); for(const h of ids) if(h!==by){ ln(w+h,[by],I.pick[h]); const P=T.PAIR[w+'|'+h]; if(!P?.sc){ bad.push(w+h+' 沒寫'); continue } ln(w+h,[by,h],P.L); ch(w+h,[by,h],P.C) } }
      for(const id of ['tr','hr','he']){ if(T.AFTER[id]?.length!==3) bad.push(id); for(const x of T.AFTER[id]||[]){ ln(id,[id],x.L); ch(id,[id],x.C); if(!JSON.stringify(x.L).includes('{n}')) bad.push(id+' 沒說是哪一首') } } return {n,bad} }""")
    r.bad_if(o["bad"] or o["n"] < 400, f"第二批的台詞不對 {o}")
    # 第二批:她帶著作品來 → 四種回法 → 請人一起改真的改到 → 手稿三頁 → 沒選上三天後再提
    o = await pg.evaluate("""async()=>{ const o={}, T=WORKS_TEXT, W=WORKS;
      const run=async pick=>{ S.recall=null; const sn=recallReady('tr','living'); if(!sn) return null; recallTake('tr','living'); visit('living'); for(let i=0;i<60&&D;i++) await wk.sleep(10); play(sn,()=>{ window.__end=1 },'talk'); window.__end=0; const q=[...pick]; window.__clip=[];
        for(let i=0;i<200&&!__end;i++){ const C=[...document.querySelectorAll('#vopts .choice')]; if(C.length){ const c=q.length?C.find(x=>x.textContent.includes(q[0])):C[0]; if(!c) return 'no:'+q[0]; q.shift(); c.click(); __clip.push(+worksPlaying()) } else document.querySelector('#vbox').click(); await wk.sleep(10) } return sn.code };
      wk.base(); wk.at(promoInfo().end+1,20*60); o.early=!!recallReady('tr','living'); wk.at(promoInfo().end+4,20*60); o.todo=/泰梨/.test(worksIdeaTodo()); o.code=recallReady('tr','living')?.code; recallTake('tr','living'); o.again=recallReady('tr','living')?.code===undefined; S.recall.ids=[]; S.recall.n=0; o.left=recallReady('tr','living')?.code;
      o.run=await run(['現在就聽','找一個人','河嵐']); o.clip=__clip.join(''); o.idea=[S.works.idea?.ch,S.works.idea?.h,S.works.book.tr1?.h].join(); o.done=!worksIdeaTodo()&&W.ideaOpen('hr1')==null; S.comeback=S.day+60;
      S.day+=2; S.recall=null; S.where.tr=S.where.hr='living'; o.pair=recallReady('tr','living')?.code; const c=W.cands().find(c=>c.w==='tr1'); o.co=W.infoOf(c).co.join()+W.infoOf(c).chg; try{ backOut() }catch(e){} D=null;
      const Z=W.analyse(W.cands()); W.commit(Z,Z.songs.map(s=>s.c.d?'b':'no'),'me'); o.a0=recallReady('tr','living')?.code; S.day+=3; S.recall=null; const af=recallReady('tr','living'); o.after=af?.code; o.name=JSON.stringify(af?.nodes).includes('〈B-Side〉')&&!JSON.stringify(af?.nodes).includes('{n}');
      wk.base(); wk.at(promoInfo().end+4,20*60); worksChoice({w:'tr1',ch:'hold'}); S.comeback=S.day+60; o.hold=!W.cands().some(c=>c.w==='tr1'); wk.rel(); o.back=W.cands().some(c=>c.w==='tr1'); stageReset?.(); if(V) leave(); return o }""")
    r.bad_if(o != {"early": False, "todo": True, "code": "wk-idea-tr1", "again": True, "left": "wk-idea-tr1", "run": "wk-idea-tr1", "idea": "mate,hr,hr", "clip": "110", "done": True, "pair": "wk-pair-tr1-hr", "co": "hr最後副歌多了一句河嵐的高音", "a0": None, "after": "wk-after-tr-0", "name": True, "hold": True, "back": True}, f"提案、一起改或後續不對 {o}")
    await pg.evaluate("""async()=>{ wk.base(); wk.at(DEBUT_DAY+200,10*60); S.works={book:{tr1:{v:1,day:DEBUT_DAY+60,miss:1,n:2,h:'hr'},hr1:{v:0,day:DEBUT_DAY+70,miss:0},tr3:{v:2,day:DEBUT_DAY+80,miss:2,n:3}}}; WORKS.openBook(); await wk.sleep(500) }""")
    for k, n in [("hr1", 0), ("tr1", 0), ("tr1", 1), ("tr1", 2), ("tr3", 1), ("tr3", 2)]:
        await pg.evaluate("([k,n])=>{ document.querySelector(`#wkRoom [data-k=${k}]`).click(); document.querySelector(`#wkRoom [data-pg='${n}']`).click() }", [k, n]); await pg.wait_for_timeout(120)
        await r.audit(f"手稿 {k} 第 {n+1} 頁", "#wkRoom"); await r.shot(f"手稿{k}{n+1}")
    o = await pg.evaluate("()=>{ document.querySelector('#wkRoom [data-clip]').click(); const a=worksPlaying(); worksBack(); const o=[a,worksPlaying()]; WORKS_TEXT.CLIP=__keepClip; HTMLMediaElement.prototype.play=__pl; return o }")
    r.bad_if(o != [True, False], f"離開作品本,片段沒有停 {o}")
    # 選歌週走進錄音室:先演會議的對話,再開試聽會;離開後同一天不再自動開
    o = await pg.evaluate("""async()=>{ const o={}; wk.base(); S.comeback=DEBUT_DAY+100; let d=S.comeback-28; while(dateOf(d).getDay()!==1||mileHoliday(d)) d++; wk.at(d,14*60); window.__vn=0; visit('studio'); await wk.sleep(900);
      for(let i=0;i<120&&!document.querySelector('#wkRoom');i++){ if(typeof D!=='undefined'&&D){ __vn++; const c=document.querySelector('#vopts .choice'); c?c.click():document.querySelector('#vbox').click() } await wk.sleep(40) }
      await wk.sleep(600); o.talk=__vn>3; o.open=!!document.querySelector('#wkRoom'); const e=document.elementFromPoint(innerWidth/2,innerHeight/2); o.top=!!e?.closest('#wkRoom'); return o }""")
    await r.shot("錄音室")
    o.update(await pg.evaluate("""async()=>{ worksBack(); await wk.sleep(200); const o={menu:!!V&&!document.querySelector('#wkRoom'),auto:S.works.auto===S.day}; backOut(); await wk.sleep(500); return o }"""))
    r.bad_if(o != {"talk": True, "open": True, "top": True, "menu": True, "auto": True}, f"選歌週走進錄音室沒有開試聽會 {o}")


async def g_actall(r):
    """大家一起的活動:宿舍外的 5 種列得出來也演得完、叫不到人時不列、沒有劇情的不列(2027-01-02)"""
    await r.boot()
    await r.start()
    pg = r.pg
    o = await pg.evaluate("""()=>{ for(const k in SCRIPTS) delete SCRIPTS[k]; const ids=M.map(m=>m.id), R={dance:'practice',vocal:'vocal',river:'river',store:'store',run:'river',roof:'roof'};
      for(const [k,room] of Object.entries(R)) SCRIPTS['cia-'+k]={code:'cia-'+k,type:'act',act:k,member:'all',who:ids,room,period:'練習生期',season:k==='roof'?'冬':'',status:'ok',sc:'測試。',cd:0,nodes:{start:{L:[['ys','大家都到了。','smile'],['hr','好!','laugh']],C:[]}}};
      window.scriptsRev=(window.scriptsRev||0)+1; window.WX_FORCE='clear'; S.sick=null; S.actDone={}; const mon=[...Array(7)].map((_,i)=>S.day+i).find(d=>dateOf(d).getDay()===1); S.day=mon;
      const at=(mi,w)=>{ S.min=mi; S.slot=mi<540?0:mi<720?1:mi<1080?2:mi<1380?3:4; ids.forEach((m,i)=>S.where[m]=Array.isArray(w)?w[i]:w) }, has=(k,id='ys')=>actsFor(id).some(x=>x.all&&x.k===k), o={};
      at(1170,['practice','studio','practice','living','vocal']); o.dance=[has('dance'),has('vocal'),has('dance','he')]; at(1170,['practice','studio','外出:韓語課','living','vocal']); o.out=has('dance'); at(1170,['practice','studio','practice','living','office']); o.off=has('dance');
      at(1170,'living'); o.river=has('river'); WX_FORCE='rain'; o.rain=has('river'); WX_FORCE='clear'; o.home=has('dance'); at(1390,'living'); o.store=has('store'); at(395,['bed_ys','bed_tr','practice','kitchen','bed_hr']); o.run=has('run');
      at(1170,'practice'); const sk=window.sickIs; window.sickIs=id=>id==='hr'; o.sick=has('dance'); window.sickIs=sk; const so=window.soloToday; window.soloToday=id=>id==='tr'; o.solo=has('dance'); window.soloToday=so;
      const d=S.debuted; S.debuted=true; const day=S.day; S.day=DEBUT_DAY+40; while(dateOf(S.day).getDay()!==3) S.day++; at(1170,'practice'); o.post=has('dance'); S.debuted=d; S.day=day;
      at(1290,'living'); o.roof=has('roof')===(seasonOf(dateOf(S.day))==='冬'); return o }""")
    r.bad_if(o != {"dance": [True, True, False], "out": False, "off": False, "river": True, "rain": False, "home": False, "store": True, "run": True, "sick": False, "solo": False, "post": False, "roof": True}, f"大家一起的活動列得不對 {o}")
    for k, mi, where in (("dance", 1170, "practice"), ("river", 1170, "living"), ("store", 1390, "living")):
        await pg.evaluate("([k,mi,w])=>{ if(V) leave(); S.actDone={}; S.min=mi; S.slot=mi<1380?3:4; for(const m of M) S.where[m.id]=w; window.__mood=M.map(m=>S.m[m.id].mood); actStart('ys',k,1) }", [k, mi, where])
        n = 0
        for _ in range(60):
            n = max(n, await pg.evaluate("V?.present?.length||0"))
            if await pg.evaluate("(S.actLog||[]).at(-1)?.all===1&&S.actDone[S.day+'|%s|all']===1" % k):
                break
            await pg.evaluate("document.querySelector('#vbox')?.click()")
            await pg.wait_for_timeout(80)
        d = await pg.evaluate("k=>[S.actLog?.at(-1)?.k,S.actLog?.at(-1)?.all,M.every((m,i)=>S.m[m.id].mood>=__mood[i]),!!S.seen['cia-'+k]]", k)
        r.bad_if(n != 5 or d != [k, 1, True, True], f"大家一起的「{k}」沒有演完(在場 {n} 人、{d})")
        await r.audit(f"大家一起 {k}")


async def g_echo(r):
    """她們的作品和意見・第三批(2027-01-02,works_echo.js):文字 → 日和的舞蹈段、藝瑟的統籌什麼時候來說、回答以後 → 舞蹈段放進去和換回原本的 → 五張紙條照真的曲目算、發行隔天報告、做不到不扣 →
    發行隔天的 STARLOG、粉絲站、電台、展示櫃、製作名單 → 畫面"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ RD.speed='instant'; setPause('ecT',true); window.toast2=()=>{}; window.confirm=()=>true; S.debuted=true; for(const k of ['sick','solo','fanc','cbt','works','dorm','recall','season','aft']) S[k]=null;
      const A=SONGS_API, R=A.R, D0=DEBUT_DAY, a=A.newTrack('TESTDEBUT','poprock'), b=A.newTrack('TESTB','rnb'); [a,b].forEach(A.suggest); R.archive=[]; S.promoHist=[];
      window.ec={D0,sleep:ms=>new Promise(k=>setTimeout(k,ms)), ids:M.map(m=>m.id),
        rel(d,T,name){ const n=S.promoHist.length+1; S.day=d; R.tracks=T; R.title=R.cur=T[0].id; R.name=name; songsArchive(n); S.promo={start:d,kind:n>1?'comeback':'debut',title:T[0].name,release:name,tracks:T.map(t=>t.name),n}; S.promoHist.push({...S.promo}) },
        desk(T){ R.tracks=T; R.title=R.cur=T[0].id; R.name='' } }; ec.rel(D0,[a,b],'DEBUT'); S.works={book:{}} }""")
    o = await pg.evaluate("""()=>{ const T=WORKS_ECHO, W=WORKS_TEXT, bad=[], ids=ec.ids, one=(k,l,ex=true)=>{ if(l[0]!==''&&!ids.includes(l[0])||!l[1]||l[1].length>45||ex&&l[0]&&!EXPR.includes(l[2])||/製作人|經紀人|您|辮/.test(l[1])) bad.push(k+' '+l[1]) }, sc=(k,x)=>{ x.L.forEach(l=>one(k,l)); if((x.C||[]).length!==2) bad.push(k+' 選項'); (x.C||[]).forEach(c=>{ if(!PREF[ids[0]]||!c[0]||!c[2].length) bad.push(k); c[2].forEach(l=>one(k,l)) }) };
      for(const w of W.ORDER){ const by=W.WORK[w].by; sc(w+' 電台',T.RADIO[w]); if(!T.RADIO[w].L.some(l=>l[0]===by)) bad.push(w+' 電台沒有寫歌的人'); const p=T.POST[w]; one(w,[by,p.t],false); if(p.cm.length!==2||p.cm.some(c=>c[0]===by)) bad.push(w+' 留言'); p.cm.forEach(c=>one(w,c,false)); if(T.FAN[w].length!==2||!T.NOTE[w]) bad.push(w); T.FRAME.first[w].forEach(l=>one(w+' 相框',l)); T.FRAME.later[by].concat(T.FRAME.year[by],[T.FRAME.lv[by]]).forEach(l=>one(by+' 相框',l)); if(T.FRAME.lv[by][0]!==by) bad.push(by+' lv');
        for(const v of W.WORK[w].v) for(const id of v.w||[]) if(!T.WROLE[w]?.[id]) bad.push(w+' '+id+' 沒寫做了什麼') }
      for(const k of ['first','again']) for(const X of [T.DANCE,T.LEAD]) X[k].L.forEach(l=>one(k,l)); for(const x of [T.DANCE.first.mid,T.DANCE.first.all,T.DANCE.first.hold,T.DANCE.again.hold,T.DANCE.show,T.LEAD.first.yes,T.LEAD.first.hold,T.LEAD.again.yes,T.LEAD.again.hold,T.LEAD.own]) x[1].forEach(l=>one('回答',l)); sc('after',T.DANCE.after); sc('mid',T.LEAD.mid);
      for(const id of ids){ if(T.NOTES[id].length!==2||!T.HROLE[id]) bad.push(id); T.NOTES[id].forEach(q=>{ if(!ECHO.CHECK[q.k]||!q.how) bad.push(id+q.k); one(id,[id,...q.done]) }) } return bad }""")
    r.bad_if(o, f"第三批的文字不對 {o[:6]}")
    # 什麼時候來說:第一次回歸不問統籌;第二次回歸起、試聽會以前;舞蹈段在試聽會兩天後,或回歸前 18 天;先留著的下一張再來一次
    o = await pg.evaluate("""()=>{ const o={}, W=WORKS, D0=ec.D0, E=ECHO, demo=d=>W.build({d}); S.min=600; S.slot=slotOfMin(600); S.day=D0+60; S.comeback=S.day+40; ec.desk([demo('crown')]); o.n2=[E.leadDay('first'),E.danceDay('first')]; S.comeback=S.day+18; o.d18=E.danceDay('first')!=null; S.comeback=S.day+30; S.works.held={n:2,day:S.day-2}; o.held=E.danceDay('first')===S.day; o.who=worksIdeaWho(); o.todo=!!worksIdeaTodo(); o.rec=recallReady('hy')?.code;
      echoChoice({echo:'dance',ch:'hold'}); o.hold=[S.works.dance.on,E.danceDay('first'),E.danceDay('again'),echoDanceBtn(SONGS_API.cur())]; S.works.book.tr1={v:0,day:S.day,miss:0,h:'hy',in:{n:2,as:'main'}}; ec.rel(D0+90,[W.build({w:'tr1',v:0}),demo('crown')],'SECOND');
      S.day=D0+150; S.comeback=S.day+30; ec.desk([demo('quiz'),demo('rain')]); o.n3=[E.leadDay('first')!=null,worksIdeaWho()]; S.works.held={n:3,day:S.day-3}; o.again=E.danceDay('again')===S.day-1&&E.leadDay('first')==null; S.works.held=null; echoChoice({echo:'lead',ch:'yes'}); echoChoice({echo:'dance',ch:'yes',mid:'hy'}); o.on=[S.works.lead.on,S.works.lead.n0,S.works.dance.on,S.works.dance.c,E.danceDay('again')]; return o }""")
    r.bad_if(o != {"n2": [None, None], "d18": True, "held": True, "who": "hy", "todo": True, "rec": "wk-dance-first", "hold": [False, None, None, ""], "n3": [True, "hr"], "again": True, "on": [True, 3, True, 2, None]}, f"日和、藝瑟的提案出現的時間不對 {o}")
    # 舞蹈段:16 首都放得進去、分數不會變差、走位來得及;換回原本的一模一樣;收錄曲沒有按鈕
    o = await pg.evaluate("""()=>{ const o={bad:[]}, E=ECHO, A=SONGS_API, keep=JSON.stringify(S.works.dance); for(const [i,d] of WORKS_TEXT.DEMO.entries()){ const T=WORKS.build({d:d.id}); if(!E.gapOf(T)){ if(A.GENRES[T.g[0]].f!=='bal') o.bad.push(d.id+' 沒有段落'); continue } S.works.dance.mid=i%2?'all':'hy'; T.dance=CHOREO.suggest(T); const a=choreoEval(T), k=JSON.stringify(T.dance.secs), j=E.putHy(T), e=choreoEval(T), s=T.dance.secs[j];
        if(!E.hyIn(T)||e.score<a.score-1||e.walks.some(w=>w.sec===j)||s.cues[0].who[0]!=='hy'||s.cues.some(c=>c.len<=0)||new Set(s.cues.slice(-(i%2?5:1)).map(c=>c.focus)).size!==(i%2?5:1)) o.bad.push([d.id,a.score,e.score,e.walks.length]); E.takeHy(T); if(JSON.stringify(T.dance.secs)!==k||E.hyIn(T)) o.bad.push(d.id+' 換回') }
      S.works.dance=JSON.parse(keep); const [t,b]=A.R.tracks; o.btn=[/dHy/.test(echoDanceBtn(t)),echoDanceBtn(b)]; return o }""")
    r.bad_if(o != {"bad": [], "btn": [True, ""]}, f"日和的舞蹈段不對 {o}")
    # 紙條:照真的曲目算;發行隔天報告,做到的人好感多一點、沒做到的不少
    o = await pg.evaluate("""()=>{ const o={}, E=ECHO, A=SONGS_API, T=A.R.tracks[0], by=()=>Object.fromEntries(E.notes().map(x=>[x.k,x.ok])); o.a=by(); T.choreo=5; T.secs.forEach(s=>s.lines.forEach(l=>{ if(l.t==='rap') l.t='main'; if(l.who[0]==='ys') l.who=['tr'] })); T.g[0]='rnb'; o.b=by(); S.works.lead.n0=2; o.keys=E.notes().map(x=>x.k).join(); o.c=by(); S.works.lead.n0=3; E.putHy(T);
      const sum=()=>Object.fromEntries(ec.ids.map(i=>[i,[S.m[i].trust,S.m[i].mood]])); S.phone=null; ec.rel(ec.D0+190,A.R.tracks,'THIRD'); const m0=sum(); o.log=S.works.leadLog[3]?.ok.length; S.day++; E.report(); E.report(); const m1=sum(); o.less=ec.ids.filter(i=>m1[i][0]<m0[i][0]||m1[i][1]<m0[i][1]).length; const L=S.phone?.th?.group||S.phone?.chats?.group||Object.values(S.phone||{}).map(x=>x?.group).find(Boolean); o.told=S.works.leadLog[3].told===S.day; return o }""")
    r.bad_if(o["a"]["each"] is not True or o["b"]["each"] is not False or o["b"]["rap"] is not False or o["b"]["hard"] is not True or o["keys"] != "live,mood,hook,all,soft" or o["c"]["mood"] is not True or o["c"]["hook"] is not False or not o["log"] or o["less"] or not o["told"], f"藝瑟的五張紙條不對 {o}")
    # 發行以後:貼文一天一篇、舊歌不補發;粉絲站;電台一次一首;展示櫃;製作名單
    o = await pg.evaluate("""()=>{ const o={}, E=ECHO, W=WORKS, h=E.relSongs().map(s=>s.w).join(); S.works.book.hr1={v:0,day:S.day,miss:0,in:{n:4,as:'main'}}; S.works.book.he1={v:0,day:S.day,miss:0,h:'tr',in:{n:4,as:'b'}}; ec.rel(ec.D0+260,[W.build({w:'hr1',v:0}),W.build({w:'he1',v:0})],'FOURTH'); o.songs=E.relSongs().map(s=>s.w).join(); E.posts(); o.day0=Object.keys(S.works.post).length; S.day++; E.posts(); E.posts(); o.d1=Object.keys(S.works.post).join(); S.day++; E.posts(); o.d2=Object.keys(S.works.post).join();
      const f=ph=>fanPosts().filter(p=>p.day>=ec.D0+260); o.fan=f().some(p=>/製作名單/.test(p.text)||/河嵐|夏恩/.test(p.text))&&f().every(p=>p.day<=S.day); const all=ec.ids, r1=freshPromo('radio',all); o.r1=r1.sn.code; r1.done(); const r2=freshPromo('radio',all); o.r2=r2.sn.code; r2.done(); o.r3=freshPromo('radio',all)?.sn.code.startsWith('wk-air')||false; S.works.air={}; o.sick=freshPromo('radio',['tr','hy'])?.sn.code.startsWith('wk-air')||false;
      DORM.X(); dormSync(); o.case=S.dorm.obj.song?.d===ec.D0+90&&DORM_TEXT.OBJ.song.L[0][0][1].includes('原稿'); const A=SONGS_API.albums(), c=n=>{ const d=document.createElement('div'); d.innerHTML=creditsHTML(A.find(a=>a.n===n)); return d.innerText||d.textContent }; o.c2=/作詞泰梨/.test(c(2))&&/編舞協力日和/.test(c(2)); o.c3=/代表、公司編舞室/.test(c(3))&&/後副歌日和/.test(c(3))&&/統籌藝瑟/.test(c(3)); o.c4=/唸白作詞泰梨/.test(c(4))&&/統籌藝瑟/.test(c(4))&&!/統籌/.test(c(2)); return o }""")
    r.bad_if(o != {"songs": "tr1,hr1,he1", "day0": 0, "d1": "hr1", "d2": "hr1,he1", "fan": True, "r1": "wk-air-hr1", "r2": "wk-air-he1", "r3": False, "sick": False, "case": True, "c2": True, "c3": True, "c4": True}, f"發行以後的回響不對 {o}")
    # 真的跟去電台:演的是她們寫的歌
    o = await pg.evaluate("""async()=>{ const o={}; let d=S.promo.start; while(dateOf(d).getDay()!==2) d++; S.day=d; S.min=21*60+50; S.slot=slotOfMin(S.min); S.promoGo=null; assign(); window.closePhone?.(); await promoGo('radio'); for(let i=0;i<50&&!D;i++) await ec.sleep(50); o.code=D?.sn?.code||D?.code||''; o.who=[...V.present].sort().join(); o.txt=document.querySelector('#vtext')?.textContent||''; return o }""")
    r.bad_if(o["who"] != "hr,ys" or not o["txt"], f"跟去電台沒有演到她們寫的歌 {o}")
    await pg.wait_for_timeout(900); await r.audit("電台", "#visit"); await r.shot("電台"); await pg.evaluate(_CLEAN); await pg.wait_for_timeout(200)
    # 畫面:STARLOG 的手寫歌詞、製作名單、展示櫃、紙條、練習室
    await pg.evaluate("()=>{ setPause('ecT',true); openPhone(); phoneGo('star') }"); await pg.wait_for_timeout(500)
    o = await pg.evaluate("()=>{ const s=document.querySelector('.pphoto.lyr .wk-sheet'), q=s?.getBoundingClientRect(); return s?[...s.children].filter(e=>{ const t=e.getBoundingClientRect(); return t.right>q.right+1||t.bottom>q.bottom+1||e.scrollWidth>e.clientWidth+1 }).map(e=>e.textContent):['沒有'] }")
    r.bad_if(o, f"手寫歌詞超出紙 {o}"); await r.audit("STARLOG 的歌詞", ".pphoto.lyr"); await r.shot("STARLOG")
    await pg.evaluate("()=>phoneGo('music')"); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('[data-cred=\"4\"]').click()"); await pg.wait_for_timeout(200); await r.audit("製作名單", "#phone"); await r.shot("製作名單")
    o = await pg.evaluate("()=>{ document.querySelector('.app-music [data-back]').click(); return !!document.querySelector('.mutabs') }"); r.bad_if(not o, "製作名單按返回沒有回到音樂")
    await pg.evaluate("()=>{ closePhone(); S.day=S.promo.start+50; S.comeback=S.day+20; ec.desk([WORKS.build({d:'crown'}),WORKS.build({d:'rain'})]); S.works.dance.mid='all'; S.min=600; S.slot=slotOfMin(600); openSongFacility('planning') }"); await pg.wait_for_timeout(600)
    await pg.evaluate("document.querySelector('#wkLead').click()"); await pg.wait_for_timeout(500); await r.audit("五張紙條", "#wkRoom"); r.bad_if(await pg.evaluate("document.querySelectorAll('.wk-slip').length") != 5, "紙條不是五張"); await r.shot("紙條")
    await pg.evaluate("()=>{ worksBack(); openSongFacility('choreo') }"); await pg.wait_for_timeout(500); await r.audit("還沒編舞", "#songFac"); await pg.evaluate("document.querySelector('#dHy').click()"); await pg.wait_for_timeout(300)
    o = await pg.evaluate("()=>({tag:!!document.querySelector('.dr-by'),on:document.querySelector('#dHy')?.getAttribute('aria-pressed')})"); r.bad_if(o != {"tag": True, "on": "true"}, f"練習室沒有跳到日和的舞蹈段 {o}")
    await r.audit("日和的舞蹈段", "#songFac"); await r.shot("舞蹈段"); await pg.evaluate("document.querySelector('#dHy').click()"); r.bad_if(await pg.evaluate("!!document.querySelector('.dr-by')"), "舞蹈段換不回原本的")
    await r.finish()


async def g_fresh(r):
    """宣傳期的新鮮感:默契採訪、名場面、同業串場、第二套場景(2027-01-02)"""
    await r.boot(); await r.start()
    pg = r.pg
    await pg.evaluate("S.day=40; save(true)")
    dd = await pg.evaluate("window.DEBUT_DAY")
    await _enter(r, dd + 10, "新鮮感")   # 2017/1/23 週一
    await pg.evaluate("RD.speed='instant'; setPause('ci',true)")
    # 內容:代號、成員、表情、選項有好感、考題的根據真的存在、每句不超過 45 字
    bad = await pg.evaluate("""async()=>{ const T=FRESH_TEXT, o=[], ID=new Set(M.map(m=>m.id)), EX=new Set([...EXPR,'#']), S7=new Set(['安慰','鼓勵','嚴厲','開玩笑','轉移話題','陪著','出手幫忙']);
      const line=(l,w)=>{ if(!Array.isArray(l)||(l[0]&&(!ID.has(l[0])||!EX.has(l[2]))&&!(w.startsWith('chat')&&ID.has(l[0])&&l[2]==null))||typeof l[1]!=='string') o.push(w+' '+JSON.stringify(l).slice(0,40)); else if(l[0]&&[...l[1]].length>45) o.push(w+' 太長 '+l[1].slice(0,10)) };
      const C=(to,t,s,r,w)=>{ if(!S7.has(s)||!(gainFromChoice(to,{s,g:2}).xp>0)) o.push(w+' 做法 '+t); r.forEach(l=>line(l,w)) };
      const src=(await Promise.all(['duo','season','promo','promoday_text','dorm_text','weekstory'].map(f=>fetch(f+'.js').then(r=>r.text())))).join('\\n'), dorm=new Set(DORM_TEXT.NOTES.map(n=>n.id)), TX=PROMODAY_TEXT;
      const real=k=>{ const i=k.indexOf(':'), a=k.slice(0,i), b=k.slice(i+1); if(a==='dorm') return dorm.has(b); if(a==='flag') return src.includes(b); let m;
        if(m=b.match(/^duo-(\\w\\w-\\w\\w)-(60|80|100)$/)) return src.includes('"'+m[1]+'"')||src.includes(m[1]); if(b.startsWith('ssn-')) return src.includes('"'+b+'"');
        if(m=b.match(/^pd-(\\w+)-(\\w\\w)-(\\d)$/)) return !!(TX.WAIT[m[1]]?.[m[2]]?.[m[3]-1]); return /^promo-(fansign|radio|magazine|variety)-(ys|tr|hy|he|hr)$/.test(b) };
      const Q=T.QUIZ.Q; if(new Set(Q.map(q=>q.id)).size!==Q.length) o.push('題目代號重複');
      for(const q of Q){ if(!ID.has(q.m)||q.x.length!==2||new Set([q.a,...q.x]).size!==3) o.push(q.id+' 選項'); if(!q.by.split('|').every(real)) o.push(q.id+' 根據 '+q.by); [...q.ok,...q.no].forEach(l=>line(l,q.id)) }
      for(const id of ID){ T.QUIZ.lead[id].forEach(l=>line([id,...l],'lead')); for(const n of [0,1,2]) line([id,...T.QUIZ.end[n][id]],'end'); for(const k of ['ok','no']) line([id,...T.QUIZ.dyn.end[k][id]],'dyn');
        const m=T.MOM[id]; m.chat.forEach(l=>line(l,'chat '+id)); for(const k of ['tease','radio','sign','back']){ m[k].L.forEach(l=>line(l,k+id)); for(const c of m[k].C||[]) C(c[2].find(l=>l[0])?.[0]||id,c[0],c[1],c[2],k+id); for(const l of [...m[k].L,...(m[k].C||[]).flatMap(c=>c[2])]) if(l[0]&&!m[k].who.includes(l[0])) o.push(k+id+' 有人不在場') } }
      for(const p of [...T.PEER,...T.RE]){ for(const l of p.L.flatMap(l=>Array.isArray(l)?[l]:[l.l,l.or])) line(l,p.id); for(const c of p.C) C(c[0],c[1],c[2],c[3],p.id); if(p.g&&!stageRivalList().some(r=>r.n===p.g)) o.push(p.id+' 團名');
        for(const l of [...p.L,...p.C.flatMap(c=>c[3])]) if(l[0]&&!p.who.includes(l[0])) o.push(p.id+' 有人不在場') }
      for(const k in T.EXTRA) for(const id in T.EXTRA[k]) for(const x of T.EXTRA[k][id]){ x.L.forEach(l=>line(l,k+id)); for(const c of x.C||[]) C(id,c[0],c[1],c[2],k+id) }
      return o }""")
    r.bad_if(bad, f"宣傳期新鮮感的文字有問題 {bad[:6]}")
    # 沒看過的不考;看過兩件(兩個人)才有採訪
    z = await pg.evaluate("""()=>{ const ids=M.map(m=>m.id); S.seen={}; S.flagAt={}; S.flags={}; S.actLog=[]; S.endLog=[]; delete S.fresh; if(S.dorm) S.dorm.notes=[]; const n0=FRESH.quizList(ids).length, a=freshPromo('radio',ids);
      S.seen['duo-tr-ys-60']=1; const b=freshPromo('radio',ids); S.seen['duo-he-hy-100']=1; const c=freshPromo('radio',ids); return [n0,a,b,c?.sn.code,c?.who.length,freshPromo('radio',ids.filter(i=>i!=='hy'))] }""")
    r.bad_if(z[0] or z[1] or z[2] or z[3] != "fresh-quiz-radio" or not 2 <= z[4] <= 4 or z[5], f"採訪考了沒看過的事,或該有的時候沒有 {z}")
    z = await pg.evaluate("""()=>{ const ids=M.map(m=>m.id), K=Object.keys(DAILY.ACTS).filter(k=>DAILY.ACTS[k].allv), has=()=>FRESH.quizList(ids).some(q=>q.id==='dyn-act'&&q.x.length>=2&&!q.x.includes(q.a)), a=has(), b=K.filter(k=>{ S.actLog=[{d:S.day-2,k,id:'ys',all:1}]; return !has() }); S.actLog=[]; return [a,K.length>3,b] }""")
    r.bad_if(z != [False, True, []], f"「最近和五個人一起做了什麼」這一題沒有出來 {z}")
    await pg.evaluate("for(const k of ['duo-tr-ys-60','duo-he-hy-60','duo-hr-tr-60','duo-he-ys-80','promo-variety-tr','pd-lunch-hr-2']) S.seen[k]=1")

    async def choice():
        for _ in range(40):
            if await pg.evaluate("!!document.querySelector('#vopts .choice')"):
                return True
            if not await pg.evaluate("document.querySelector('#visit').classList.contains('on')"):
                return False
            await pg.evaluate("document.querySelector('#vbox').click()")
            await pg.wait_for_timeout(60)
        raise Fail("走不到選項")

    async def go(day, m, k, right):
        """跟去一次行程;right=每題要不要答對。回傳選項數"""
        await pg.evaluate("([d,m])=>{ S.day=d; S.min=m; S.slot=slotOfMin(m); assign(); renderAll() }", [day, m])
        await pg.evaluate("k=>promoGo(k)", k)
        await pg.wait_for_function("document.querySelector('#visit').classList.contains('on')", timeout=8000)
        await pg.wait_for_timeout(700)
        out = []
        for ok in right:
            if not await choice():
                break
            await r.audit(f"{k} 的採訪", "#visit")
            out.append(await pg.evaluate("""ok=>{ const B=[...document.querySelectorAll('#vopts .choice')], t=B.map(b=>b.innerText.replace(/[「」\\s]/g,'').split('\\n')[0]), T=FRESH_TEXT.QUIZ, all=T.Q.flatMap(q=>q.a).map(a=>punZh(a).replace(/\\s/g,''));
              const q=T.Q.find(q=>[...document.querySelectorAll('#vtext')].some(e=>e.textContent.includes(punZh(q.q)))), a=punZh(q.a).replace(/\\s/g,''), i=t.findIndex(x=>x===a); const j=ok?i:(i+1)%3; B[j].click(); return [q.id,i,B.length] }""", ok))
        await pg.evaluate(_STEP, 0)
        await pg.wait_for_timeout(500)
        return out

    s0 = await pg.evaluate("M.map(m=>[S.m[m.id].xp,S.m[m.id].mood])")
    q = await go(dd + 11, 1325, "radio", [True, False])   # 週二深夜廣播
    st = await pg.evaluate("({qa:S.fresh.qa,quiz:S.fresh.quiz,day:S.day,m:M.map(m=>[S.m[m.id].xp,S.m[m.id].mood])})")
    r.bad_if(len(q) != 2 or any(x[1] < 0 or x[2] != 3 for x in q), f"採訪沒有兩題三選一 {q}")
    r.bad_if(len(q) == 2 and [st["qa"].get(x[0], {}).get("ok") for x in q] != [1, 0] or st["quiz"] is None, f"答對、答錯沒有記對 {q} {st}")
    r.bad_if(any(b[0] < a[0] or b[1] < a[1] for a, b in zip(s0, st["m"])), f"答錯以後有人的關係或心情變少了 {s0} {st['m']}")
    c = await pg.evaluate("""([a,b])=>{ const ids=M.map(m=>m.id), has=(d,i)=>{ S.day=d; return FRESH.quizList(ids).some(q=>q.id===i) }, d=S.fresh.quiz, o=[has(d+5,a),has(d+5,b),has(d+25,a),has(d+25,b)]; S.day=d+3; o.push(freshPromo('magazine',ids)); S.day=d; return o }""", [q[0][0], q[1][0]])
    r.bad_if(c != [False, False, False, True, None], f"答過的題目再出現的時機不對 {c}")
    # 名場面:瘋傳 → 隔天群組 → 待機室 → 簽售會(有截圖)→ 很久以後
    m = await pg.evaluate("""()=>{ S.fresh.mom=[]; let d=S.day, hit=null; for(let i=0;i<40&&!hit;i++){ S.day=d+i; freshOnEnding({day:S.day,id:'ys',ex:'wink',of:'',v:0}); if(S.fresh.mom.length) return '沒瘋傳也變名場面'; freshOnEnding({day:S.day,id:'ys',ex:'wink',of:'',v:1}); hit=S.fresh.mom[0] }
      const n=S.fresh.mom.length; S.day+=3; freshOnEnding({day:S.day,id:'hr',ex:'sig',of:'',v:1}); const o=[n,S.fresh.mom.length]; S.fresh.mom[0].d=DEBUT_DAY+11; S.day=DEBUT_DAY+12; const g=()=>(JSON.stringify(S.phone||{}).match(/隊長!!便利商店/g)||[]).length;
      timelineOnDayStart(); o.push(FRESH.X().mom[0].see.chat===S.day); return o }""")
    r.bad_if(m != [1, 1, True], f"名場面的開始不對 {m}")
    await pg.evaluate(_CLEAN + "; setPause('ci',true); S.promoGo=null")
    await pg.evaluate("([d,m])=>{ S.day=d; S.min=m; S.slot=slotOfMin(m); assign(); renderAll(); openTvRoom() }", [dd + 12, 680])
    await pg.wait_for_timeout(900)
    r.bad_if("模仿" not in await pg.evaluate(_PAN), f"待機室沒有名場面 {await pg.evaluate(_PAN)}")
    await r.audit("待機室的新按鈕", "#tvRoom")
    await pg.evaluate("document.querySelector('[data-do=fresh]').click()")
    await pg.wait_for_timeout(900)
    r.bad_if(not await pg.evaluate("!!document.querySelector('#frSnap img')"), "名場面沒有放截圖")
    await r.audit("名場面", "#visit")
    await pg.evaluate("backOut()")
    await pg.wait_for_timeout(300)
    r.bad_if(await pg.evaluate("S.fresh.mom[0].see.tease!=null||!!document.querySelector('#frSnap')"), "中途返回以後名場面算演過了,或截圖沒收")
    await pg.evaluate("document.querySelector('[data-do=fresh]').click()")
    await pg.wait_for_timeout(700)
    await choice(); await r.audit("名場面的選項", "#visit")
    await pg.evaluate(_STEP, 0)
    r.bad_if(await pg.evaluate("S.fresh.mom[0].see.tease!==S.day||!!document.querySelector('[data-do=fresh]')||!!document.querySelector('#frSnap')"), "演完的名場面沒有收好")
    await pg.evaluate("closeTvRoom()")
    await go(dd + 12, 1205, "fansign", [])
    r.bad_if(await pg.evaluate("S.fresh.mom[0].see.sign!==S.day"), "簽售會沒有提起名場面")
    b = await pg.evaluate("()=>{ const ids=M.map(m=>m.id), d=S.day, o=[]; for(const n of [30,60,100,200]){ S.day=d+n; const f=freshPromo('fansign',ids); o.push(f?.sn.code||null); f?.done() } S.day=d; return o }")
    r.bad_if(b != [None, "fresh-mom-back-ys", None, "fresh-mom-back-ys"], f"很久以後再提起的時機不對 {b}")
    # 簽售會 10 段都看過才重來
    f = await pg.evaluate("()=>{ for(const k in S.seen) if(k.startsWith('promo-fansign')) delete S.seen[k]; const ids=M.map(m=>m.id), L=[]; for(let i=0;i<11;i++){ const o=freshScene('fansign',ids,ids[i*3%5],Object.fromEntries(ids.map(i=>[i,[['','x']]]))); L.push(o.sn.code); S.seen[o.sn.code]=i } return [new Set(L.slice(0,10)).size,L[10]===L[0]] }")
    r.bad_if(f != [10, True], f"簽售會的場景重複太早 {f}")
    # 同業:活動期間、四段重逢的順序、便利商店
    p = await pg.evaluate("""()=>{ const ids=M.map(m=>m.id), o=[], d0=S.day; S.fresh.mom=[]; S.fresh.tv=null; S.fresh.peer=null; S.fresh.re=0; o.push(FRESH.active('PRISM 9')); S.day=DEBUT_DAY+30; o.push(FRESH.active('PRISM 9')); S.day=d0;
      const x0=S.m.ys.xp; S.m.ys.xp=0; o.push(FRESH.tvNow({k:'lunch'},ids)?.k); S.m.ys.xp=Math.max(x0,2000); o.push(FRESH.tvNow({k:'lunch'},ids)?.f.id, FRESH.tvNow({k:'after'},ids)); const s=new Set(), t=S.day;
      for(let i=0;i<60;i++){ S.fresh.peer=null; const f=FRESH.peerNow(ids); if(!f) break; s.add(f.id); S.fresh.seen[f.id]=S.day; } o.push(s.size>=6,FRESH.peerNow(ids)); S.fresh.seen={}; S.fresh.peer=null; return o }""")
    r.bad_if(p != [True, False, "peer", "re-1", None, True, None], f"同業串場的條件不對 {p}")
    for step, phase in ((0, 680), (1, 680), (3, 1160)):
        await pg.evaluate("([s,d,m])=>{ S.day=d; S.pday=null; S.pdown=null; S.fresh.re=s; S.fresh.reAt=null; S.fresh.tv=null; S.min=m; S.slot=slotOfMin(m); assign(); renderAll(); openTvRoom() }", [step, dd + 12, phase])
        await pg.wait_for_timeout(700)
        if not await pg.evaluate("!!document.querySelector('[data-do=fresh]')"):
            r.bad_if(True, f"重逢第 {step + 1} 段沒有出現 {await pg.evaluate(_PAN)}"); continue
        await r.audit(f"待機室 重逢 {step + 1}", "#tvRoom")
        await pg.evaluate("document.querySelector('[data-do=fresh]').click()")
        await pg.wait_for_timeout(700)
        await choice(); await r.audit(f"重逢 {step + 1}", "#visit")
        await pg.evaluate(_STEP, 1)
        r.bad_if(await pg.evaluate("S.fresh.re") != step + 1, f"重逢第 {step + 1} 段演完沒有記")
        await pg.evaluate("closeTvRoom()")
    s = await pg.evaluate("""d=>{ S.day=d; S.fresh.re=2; S.fresh.reAt=null; const P=promoPhases(d); S.min=P.back+5; S.slot=slotOfMin(S.min); S.whereKey=''; assign(); renderAll(); return [!!FRESH.storeNow(),S.where.ys,blockAt().b.n] }""", dd + 9)   # 週日,晚上沒有行程
    if s[1] != "store":
        r.bad_if(True, f"重逢第三段藝瑟不在便利商店 {s}")
    else:
        await pg.evaluate("visit('store')")
        await pg.wait_for_timeout(700)
        await choice(); await r.audit("便利商店", "#visit")
        await pg.evaluate(_STEP, 0)
        r.bad_if(await pg.evaluate("S.fresh.re") != 3, "便利商店那段演完沒有記")
    await _leave(r)


# 測試用的衣服:拿現成的立繪當作衣櫃裡的造型(CI-P1 五個人都有;CI-BAD 只有河嵐,而且圖讀不到)
PHOTO_LOOKS = r"""async()=>{ WMEM=Object.fromEntries(M.map((m,i)=>['m'+(i+1),m.id])); const url=u=>fetch(u).then(r=>r.blob()).then(b=>new Promise(ok=>{ const f=new FileReader(); f.onload=()=>ok(f.result); f.readAsDataURL(b) }));
  const mem={}; for(const [k,id] of Object.entries(WMEM)){ const f=byId(id).f; mem[k]={img:await url(`assets/chara/${f}_neutral.webp`),sprites:{neutral:await url(`assets/chara/${f}_neutral.webp`),smile:await url(`assets/chara/${f}_smile.webp`)}} }
  const mk=(code,name,occasion,members)=>ITEMS[code]={kind:'look',type:'group',code,name,occasion,seasons:[],tags:[],updatedAt:1,members};
  mk('CI-P1','測試打歌服','打歌舞台',mem); mk('CI-P2','測試外出服','日常・外出',mem); const k=Object.keys(WMEM).find(k=>WMEM[k]==='hr'), no='blob:'+'0'.repeat(32); mk('CI-BAD','讀不到的衣服','寫真',{[k]:{img:no,sprites:{neutral:no}}}) }"""
CAM_READY = "!!document.querySelector('.phw')?.dataset.ready&&PHOTO.state().ready"


async def g_variety(r):
    """自製團綜:文字、什麼時候能拍、企劃會 → 跟拍 → 初剪 → 播出、五集都走得完、剪掉和留著的差別、沒看初剪、生病、只加不扣(2027-01-02)"""
    await r.boot()
    await r.start()
    pg = r.pg
    bad = await pg.evaluate("""async()=>{ const T=VARIETY_TEXT, out=[], ids=new Set(M.map(m=>m.id));
      const ln=(w,L)=>{ for(const x of L){ if(x[0]==='@'){ const [k,...v]=x[1].split(':'), b=v.join(':'), [p,q]=b.split('|'); const ok={cap:b&&b.length<15,pd:b&&b.length<23,in:ids.has(p)&&q&&q.length<11,hud:p&&q&&q.length<8,if:T.EP.some(e=>e.id===b),enter:ids.has(b),exit:ids.has(b)}[k]; if(!ok) out.push(w+' 字幕 '+x[1]); continue } if(x[0]&&!ids.has(x[0])||x[0]&&x[2]&&!EXPR.includes(x[2])||!x[1]||x[0]&&x[1].length>45) out.push(w+' '+x.join('|')) } };
      for(const E of T.EP){ const I=E.id, by=x=>[E.by,...x]; if(!E.kind||E.card.length<2||E.card.some(c=>c[0].length!==1||!c[1])||E.iv.by[1][0]!==E.by) out.push(I+' 規則卡或採訪'); ln(I,[E.iv.by[1],...E.pitch,...E.say,...E.L,...E.L2,...E.fin,...E.air,...[E.lose,E.ask,E.why,E.keep[1],E.firm||E.cut,E.cut].map(by)]);
        for(const o of E.cast.o){ ln(I+o.k,o.r); ln(I+o.k,E.mid[o.k]); ln(I+o.k,[E.iv[o.k]?.[1]||['?','']]); if(!E.iv[o.k]?.[0]||!E.clip.mid[o.k]||o.b.length!==2) out.push(I+' 分組 '+o.k) }
        for(const C of [E.C1,E.C2]) for(const k of 'ab'){ ln(I+k,C[k].r); if(!(gainFromChoice(C[k].to,{t:C[k].t,s:C[k].s,to:C[k].to,g:2}).xp>0)) out.push(I+' 選項沒有加好感 '+C[k].t) }
        for(const c of [E.clip.a,E.clip.b,...Object.values(E.clip.mid),E.clip.last]) if(!c.w.every(w=>ids.has(w))||!EXPR.includes(c.e)||!c.cap||!c.c) out.push(I+' 片段 '+c.cap);
        if(!(await fetch(seasonArt('bg',E.pid,'day'),{method:'HEAD'})).ok) out.push(I+' 背景 '+E.pid) }
      return out }""")
    r.bad_if(bad, f"團綜的文字不對({bad[:4]})")
    r.bad_if(await pg.evaluate("VARIETY.rows().length||VARIETY.week()!=null||varietyToday()"), "還沒出道就出現團綜")
    await pg.evaluate("S.day=40; save(true)")
    await _enter(r, await pg.evaluate("DEBUT_DAY+52"), "團綜企劃會")
    js = pg.evaluate
    await js(PHOTO_LOOKS)
    await js("""()=>{ RD.speed='instant'; setPause('ci',true);
      window.__clr=()=>document.querySelectorAll('.cine,.bigev,#cgView,.glbox').forEach(e=>e.remove());
      window.__to=(d,m)=>{ S.day=d; S.min=m; S.slot=slotOfMin(m); S.acts=3; assign(); renderAll(); __clr() };
      window.__next=()=>{ for(let d=S.day;d<S.day+200;d++) if(dateOf(d).getDay()===5&&VARIETY.okFri(d)) return d; return 0 } }""")
    o = await js("({d:dateOf(S.day).getDay(),r:VARIETY.rows().map(x=>x.go),of:VARIETY.offers().length,pr:VARIETY.okFri(DEBUT_DAY+3-dateOf(DEBUT_DAY+3).getDay()+5),sh:varietyToday()})")
    r.bad_if(o["d"] != 1 or o["r"] != ["vr:plan"] or o["of"] != 3 or o["pr"] or o["sh"], f"企劃會那天的「行程」不對,或宣傳期也能拍({o})")
    seen = []
    total = await js("VARIETY_TEXT.EP.length")
    firm = 0
    pk = await js("(()=>{ const a=window.seasonPhase, L=S.variety?.eps, f=DEBUT_DAY+3-dateOf(DEBUT_DAY+3).getDay()+5, o={}; for(const k of ['normal','pick','rec']){ window.seasonPhase=()=>({k}); o[k]=VARIETY.okFri(f+28) } window.seasonPhase=a; return o })()")
    r.bad_if(pk != {"normal": True, "pick": False, "rec": True}, f"選歌那一週還會拍團綜({pk})")
    for i in range(total):
        fri = await js("__next()")
        r.bad_if(not fri, f"第 {i+1} 集找不到能拍的星期五")
        mode = ["keep", "cut", "none"][i % 3]
        r.bad_if(await js("new Set(VARIETY.offers().map(e=>e.by)).size!==VARIETY.offers().length"), "同一個人一次提了兩個企劃")
        spot = i == 2   # 第三集沒先開會:星期五當天在攝影棚決定
        if not spot:
            await js("([d])=>{ __to(d-4,600); promoGo('vr:plan') }", [fri])
            await pg.wait_for_timeout(250)
            if i == 0:
                for k in range(3):
                    await js("k=>{ document.querySelectorAll('.vrw [data-e]')[k].click(); document.querySelectorAll('.vrw [data-c]')[k%2].click() }", k)
                    await r.audit(f"企劃會 {k+1}", ".vrw")
                await js("document.querySelector('.vrw [data-e]').click()")
                r.bad_if(not await js("document.querySelector('.vrw [data-ok]').disabled"), "沒選分組也能送出企劃")
            await js("i=>{ document.querySelectorAll('.vrw [data-c]')[i%2].click(); document.querySelector('.vrw [data-ok]').click() }", i)
            await pg.wait_for_timeout(200)
            await r.audit(f"第 {i+1} 集 排好了", ".vrw")
            r.bad_if(not await js("(()=>{ const b=document.querySelector('.vr-set .vr-go').getBoundingClientRect(), c=document.querySelector('.vr-set .vr-card').getBoundingClientRect(); return b.bottom<=c.bottom+1 })()"), "「知道了」被切到")
            await js("varietyBack()")
            r.bad_if(await js("VARIETY.state()||!VARIETY.planOf()"), "返回鍵關不掉企劃會,或企劃沒存到")
            await js("d=>__to(d,800)", fri)
            if i == 0:
                r.bad_if(not await js("varietyToday()"), "要拍團綜的星期五,平常那段拍攝還會演")
                await js("window.__sk=window.sickIs; window.sickIs=id=>id==='hr'; promoGo('vr:shoot')")
                r.bad_if(await js("!!document.querySelector('#visit.on')||VARIETY.rows()[0].btn.off!==1||!VARIETY.planOf()"), "有人生病還是去拍了,或企劃不見了")
                await js("window.sickIs=__sk")
            before = await js("M.map(m=>[S.m[m.id].xp??0,S.m[m.id].mood,S.m[m.id].heart??0])")
            await js("promoGo('vr:shoot')")
            await pg.wait_for_timeout(120)
        else:
            await js("d=>{ __to(d,800); visit('photo') }", fri)
            for k in range(60):   # 走進去可能先遇到平常那段拍攝,演完才有選單
                if await js("!!document.querySelector('#vopts [data-variety]')"):
                    break
                await js("(document.querySelector('#vopts .choice')||document.querySelector('#vbox')).click()")
                await pg.wait_for_timeout(100)
            else:
                raise Fail("攝影棚沒有「一起想今天團綜拍什麼」")
            before = await js("M.map(m=>[S.m[m.id].xp??0,S.m[m.id].mood,S.m[m.id].heart??0])")
            await js("document.querySelector('#vopts [data-variety]').click()")
            await pg.wait_for_selector(".vrw [data-c]", timeout=5000)
            await js("document.querySelector('.vrw [data-c]').click()")
            await js("document.querySelector('.vrw [data-ok]').click()")
        try:
            await pg.wait_for_selector('.vrw:not(.out) [data-roll]', timeout=5000)
            await r.audit(f"第 {i+1} 集 規則卡", ".vrw:not(.out)")
            await js("document.querySelector('.vrw:not(.out) [data-roll]').click()")
            await pg.wait_for_function("document.querySelector('#visit.on #vrCam')&&document.querySelector('#vbox')", timeout=8000)
        except Exception:
            raise Fail(f"第 {i+1} 集沒有開始拍")
        nc, caps = 0, set()
        for k in range(90):
            st = await js("({on:!!document.querySelector('#visit.on'),n:document.querySelectorAll('#vopts .choice').length,lv:!!document.querySelector('#leave'),cap:document.querySelector('#vrCam .vr-cap')?.textContent||''})")
            caps.add(st["cap"])
            if st["lv"] or not st["on"]:
                break
            if st["n"]:
                nc += 1
                await r.audit(f"第 {i+1} 集 選擇 {nc}")
            await js("x=>{ const c=document.querySelectorAll('#vopts .choice'); (c[x]||c[0]||document.querySelector('#vbox')).click() }", (i + nc) % 2)
            await pg.wait_for_timeout(50)
        r.bad_if(nc != 2 or len(caps) < 3, f"第 {i+1} 集沒有演完(選擇 {nc} 次、字幕 {len(caps) - 1} 個)")
        if await js("!!document.querySelector('#leave')"):
            await js("document.querySelector('#leave').click()")
        await pg.wait_for_timeout(300)
        e = await js("(()=>{ __clr(); const e=S.variety.eps.at(-1); return {...e,len:S.variety.eps.length,day:S.day,min:S.min,cam:!!document.querySelector('#vrCam'),ph:S.photos?.[0]?.w?.length,plan:S.variety.plan} })()")
        after = await js("M.map(m=>[S.m[m.id].xp??0,S.m[m.id].mood,S.m[m.id].heart??0])")
        r.bad_if(e["len"] != i + 1 or e["shot"] != fri or e["plan"] or e["cam"] or e["ph"] != 5 or e["min"] < 1000, f"第 {i+1} 集拍完的紀錄不對({e})")
        r.bad_if(any(b[j] < a[j] - 1e-6 for a, b in zip(before, after) for j in range(3)), f"拍團綜反而扣了東西({before} → {after})")
        r.bad_if(await js("VARIETY.week()!=null"), "同一個星期五可以拍兩次")
        seen.append(e["id"])
        if await js("id=>!!VARIETY.EPS[id].firm", e["id"]):
            mode = "firm"
            firm += 1
        if mode != "none":
            await js("([d,id])=>{ __to(d,600); promoGo('vr:cut:'+id) }", [fri + 1, e["id"]])
            await pg.wait_for_timeout(200)
            await r.audit(f"第 {i+1} 集 初剪", ".vrw")
            if mode == "keep":
                await js("document.querySelector('.vrw [data-w]').click()")
                await js("document.querySelector('.vrw [data-k=\"1\"]').click()")
                await js("document.querySelector('.vrw [data-o=last]').click()")
            elif mode == "firm":   # 勸了一次她還是想剪:照她的意思,好感一樣加
                x0 = await js("id=>S.m[VARIETY.EPS[id].by].xp", e["id"])
                await js("document.querySelector('.vrw [data-w]').click()")
                await js("document.querySelector('.vrw [data-k=\"1\"]').click()")
                f = await js("id=>{ const E=VARIETY.EPS[id], t=document.querySelector('.vrw .vr-ask').textContent; return [t.includes(E.keep[1][0]),document.querySelectorAll('.vrw [data-k]').length,S.variety.eps.at(-1).keep,S.m[E.by].xp] }", e["id"])
                r.bad_if(f != [True, 1, None, x0], f"她堅持要剪的那一步不對({f})")
                await r.audit(f"第 {i+1} 集 她想剪掉", ".vrw")
                await js("document.querySelector('.vrw [data-k=\"0\"]').click()")
                f = await js("id=>{ const E=VARIETY.EPS[id]; return [document.querySelector('.vrw .vr-ask').textContent.includes(E.firm[0]),S.variety.eps.at(-1).keep,document.querySelector('.vrw [data-o=last]').disabled,S.m[E.by].xp] }", e["id"])
                r.bad_if(f[:3] != [True, 0, True] or f[3] <= x0, f"照她說的剪掉以後不對({f})")
                await js("document.querySelector('.vrw [data-o=mid]').click()")
            else:
                await js("document.querySelector('.vrw [data-k=\"0\"]').click()")
                r.bad_if(not await js("document.querySelector('.vrw [data-o=last]').disabled"), "剪掉的那一幕還能放在開頭")
                await js("document.querySelector('.vrw [data-o=mid]').click()")
            await pg.wait_for_timeout(200)
            await r.audit(f"第 {i+1} 集 選好開頭", ".vrw")
            await js("document.querySelector('.vrw .vr-go').click()")
        await js("d=>{ __to(d,1085); VARIETY.tick() }", fri + 7)
        o = await js("""id=>{ const e=S.variety.eps.at(-1), E=VARIETY.EPS[id], F=VARIETY.fansOf(e).map(x=>x.text); promoGo('vr:air:'+id);
          return {on:e.on,keep:e.keep,open:e.open,v:e.v,n:VARIETY.clipsOf(e).length,gone:F.includes(E.gone),last:F.includes(E.clip.last.c),film:!!VARIETY.film(),top:F[0]===VARIETY.openOf(e).c,seen:e.seen,fan:fanPosts().some(x=>x.text===F[0])} }""", e["id"])
        r.bad_if(not o["film"], "第一次看沒有播出這一集")
        await js("document.querySelector('.vr-film [data-pa]').click()")
        B = await js("VARIETY.film().B")
        secs = [b["sec"] for b in B]
        r.bad_if(secs[:3] != ["cold", "title", "rule"] or secs[-1] != "end" or ("cut" in secs) == (mode == "keep") or ("last" in secs) != (mode == "keep") or secs.count("iv") != (2 if mode == "keep" else 1), f"第 {i+1} 集剪出來的內容不對({mode}:{secs})")
        for k in range(len(B)):
            if k == 1:
                await pg.wait_for_timeout(900)
            await r.audit(f"第 {i+1} 集 節目 {k}", ".vr-film")
            if k < len(B) - 1:
                await js("document.querySelector('.vr-film').click()")
        if i % 2:
            await js("varietyBack()")
        else:
            await js("document.querySelector('.vr-film [data-fin]').click()")
        r.bad_if(await js("!!VARIETY.film()||!!document.querySelector('.vr-film')||!VARIETY.state()"), "節目看完沒有回到留言")
        await js("document.querySelector('.vrw [data-t]').click()")
        want = {"keep": (1, "last", 3, False, True), "cut": (0, "mid", 2, True, False), "firm": (0, "mid", 2, True, False), "none": (0, "c1", 2, True, False)}[mode]
        r.bad_if((o["keep"], o["open"], o["n"], o["gone"], o["last"]) != want or not (o["on"] and o["top"] and o["seen"] and o["fan"]), f"第 {i+1} 集播出的內容和初剪對不上({mode}:{o})")
        await r.audit(f"第 {i+1} 集 播出", ".vrw")
        await js("varietyBack()")
    r.bad_if(firm != 3, f"她堅持剪掉的集數不對({firm})")
    r.bad_if(len(set(seen)) != total, f"同一集拍了兩次({seen})")
    q = await js("varietyQuiz(M.map(m=>m.id))")
    r.bad_if(not q or len(q["x"]) != 4 or await js("varietyQuiz(['ys'])"), f"默契採訪的團綜題不對({q})")
    await js("promoGo('vr:all')")
    await pg.wait_for_timeout(300)
    await r.audit("全部重看", ".vrw")
    r.bad_if(await js("document.querySelectorAll('.vrw [data-a]').length") != total, "重看少了幾集")
    await js("document.querySelector('.vrw [data-a]').click()")
    await js("varietyBack()")
    await pg.wait_for_timeout(200)
    r.bad_if(not await js("!!document.querySelector('.vrw:not(.out) .vr-all')"), "從重看打開一集,返回應該回到清單")
    await js("varietyBack()")
    r.bad_if(await js("VARIETY.week()!=null||__next()&&(__to(__next()-4,600),VARIETY.rows().length!==1)"), "全部拍完以後還在叫人開企劃會")
    await js("setPause('ci',false)")
    r.bad_if(await js("VARIETY.state()||pausers.has('variety')"), "關掉以後遊戲還停著")
    await _leave(r)


async def g_stay(r):
    """陪伴模式:選人、五個人各自的陪法、久坐省電、調暗、天色、返回鍵,不動存檔(2027-01-02)"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate(PHOTO_LOOKS)
    miss = await pg.evaluate("""async()=>{ const out=[]; for(const [id,X] of Object.entries(STAY_TEXT)){ for(const [k,[room]] of Object.entries(X.at)) for(const sl of [S.day,S.day+170]){ const d=S.day; S.day=sl; const u=seasonUrl(`assets/bg/${room}_${k.slice(0,5)==='night'?'night':k}.webp`); S.day=d; if(!(await fetch(u,{method:'HEAD'})).ok) out.push(u) }
      for(const k of ['hi','tap','bye']) for(const b of 'ABC') for(const x of X[k][b]) if(!EXPR.includes(x[1])) out.push(id+k+b) } return out }""")
    r.bad_if(miss, f"陪伴的背景或表情不對({miss[:4]})")
    await pg.evaluate("setPause('ci',true); for(const m of M) outfitAt(m.id,'living',S.slot)")   # 測試用的衣服剛放進來:先讓遊戲排好今天穿什麼
    before = await pg.evaluate("JSON.stringify([S.min,S.acts,S.m,S.seen,S.wear,S.worn])")
    z = await pg.evaluate("""()=>{ const k=[S.slot,S.min,S.worn]; S.slot=4; S.min=1390; S.worn={}; stayTest.at(23,10); const o=M.map(m=>stayTest.wear(m.id)); const w=JSON.stringify(S.worn); [S.slot,S.min,S.worn]=k; return [w,o.length] }""")
    r.bad_if(z[0] != "{}", f"深夜開陪伴模式,把衣服記成穿過了 {z}")
    await pg.evaluate("window.__xp=window.stageOfXp; window.__st={}; window.stageOfXp=id=>__st[id]||__xp(id); stayTest.at(21,40); document.querySelector('#stayBtn').click()")
    await pg.wait_for_timeout(700)
    await r.audit("選誰陪", ".stp")
    first = True
    for m, st, mins in [("ys", "夥伴", [13, 42, 51]), ("tr", "戀人", [16]), ("hy", "信任", [3, 27, 91]), ("he", "夥伴", [7.5, 9, 57]), ("hr", "戒備", [49])]:
        await pg.evaluate("([m,st])=>{ __st[m]=st }", [m, st])
        await pg.evaluate("m=>{ const b=document.querySelector(`.stp [data-id=${m}]`); b?b.click():stayOpen(m) }", m)
        try:
            await pg.wait_for_function("stayState()?.ready", timeout=25000)
        except Exception:
            raise Fail(f"{m} 沒有坐下來")
        o = await pg.evaluate("({s:stayState(),hid:getComputedStyle(document.querySelector('.stay .sthb canvas.on')).visibility,w:outfitAt(stayState().id,stayState().room,3)||''})")
        r.bad_if(o["hid"] != "visible", f"{m} 的人沒有畫出來({o})")
        r.bad_if(o["s"]["of"] != o["w"], f"{m} 穿的不是遊戲裡今天那一套({o})")
        # 每一句都要放得下
        await pg.evaluate("""m=>{ const X=STAY_TEXT[m], L=['hi','tap','bye'].flatMap(k=>Object.values(X[k]).flat()).concat([X.sick]).sort((a,b)=>b[0].length-a[0].length); document.querySelector('.stsay').innerHTML=`<p><b>${byId(m).n}</b>${esc(L[0][0])}</p>`; document.querySelector('.stsay').classList.add('on') }""", m)
        await r.audit(m + "・最長的一句", ".stay")
        last = 0
        for t in mins:
            await pg.evaluate("ms=>stayTest.skew(ms)", (t - last) * 60000)
            last = t
            await pg.wait_for_timeout(1300)
            await r.audit(f"{m}・{t} 分", ".stay")
            s = (await pg.evaluate("stayState()"))["o"]
            if m == "ys":
                r.bad_if(s["doze"] != (t == 42) or "mug" not in s["things"], f"藝瑟 {t} 分不對({s})")
            if m == "hy":
                r.bad_if(s["focus"] != (t != 27) or not await pg.evaluate("/到 \\d+:\\d\\d/.test(document.querySelector('.stcard').textContent)"), f"日和 {t} 分不對({s})")
            if m == "he":
                gone = await pg.evaluate("document.querySelector('.sther').classList.contains('away')")
                r.bad_if(gone != (t == 7.5) or (t == 57 and len(s["things"]) != 3), f"夏恩 {t} 分不對({s})")
            if m == "hr":
                r.bad_if(s["things"] != ["orange"] * 3, f"河嵐的橘子不對({s})")
        if first:   # 久坐:停掉連續動畫、底下的地圖不畫;調暗;天色變了換背景
            first = False
            await pg.evaluate("stayTest.rest()")
            await pg.wait_for_timeout(1200)
            o = await pg.evaluate("""()=>({run:document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.getComputedTiming().iterations===Infinity&&a.effect.target&&getComputedStyle(a.effect.target).visibility!=='hidden'&&a.effect.target.getClientRects().length).map(a=>a.animationName+' '+(a.effect.target.id||a.effect.target.className)),
                map:getComputedStyle(document.querySelector('#world')).visibility,ui:getComputedStyle(document.querySelector('.stui')).opacity,figs:stayState().figs.length,snd:staySound(),p:[...pausers]})""")
            r.bad_if(o["run"] or o["map"] != "hidden" or float(o["ui"]) > .5 or o["figs"] > 6 or o["snd"] != "stay_night" or "stay" not in o["p"], f"久坐以後沒有省電({o})")
            bg = await pg.evaluate("stayState().part")
            r.bad_if(bg != "night", f"過了晚上十點,外面沒有變成夜晚({bg})")
            await pg.evaluate("document.querySelector('.stay [data-b=dim]').click()")
            await pg.wait_for_timeout(300)
            r.bad_if(not await pg.evaluate("getComputedStyle(document.querySelector('.stay .stb')).visibility==='hidden'&&/:/.test(document.querySelector('.stdk time').textContent)"), "調暗以後畫面還亮著")
            await pg.evaluate("stayBack()")
            r.bad_if(await pg.evaluate("!stayState()||document.querySelector('.stay').classList.contains('s-dark')"), "調暗時按返回應該先回到她旁邊")
        if m == "tr":
            await pg.evaluate("document.querySelector('.stear').click()")
            r.bad_if(await pg.evaluate("staySound()") != "stay_ear", "借耳機以後沒有換成她在聽的")
            await r.audit("借耳機", ".stay")
            await pg.evaluate("for(let i=0;i<2;i++) document.querySelector('.stay [data-b=snd]').click()")
            await pg.evaluate("document.querySelector('.stay [data-b=snd]').click()")
        # 離開:先道別,再按一次就直接走
        await pg.evaluate("stayBack(); stayBack()")
        await pg.wait_for_timeout(700)
        o = await pg.evaluate("({w:!!document.querySelector('.stay'),st:document.querySelector('#stage').classList.contains('staying'),p:[...pausers].filter(x=>/^stay/.test(x)),snd:staySound()})")
        r.bad_if(o["w"] or o["st"] or o["p"] or o["snd"], f"離開以後沒有收乾淨({o})")
    await pg.evaluate("stayTest.at(21,40); window.sickIs_=window.sickIs; window.sickIs=()=>true; stayOpen('hy')")
    await pg.wait_for_function("stayState()?.ready", timeout=25000)
    await pg.wait_for_timeout(1500)
    o = await pg.evaluate("({s:stayState(),t:document.querySelector('.stsay').textContent})")
    r.bad_if(o["s"]["room"] != "bed_hy" or o["s"]["cur"] != "tired" or "躺著" not in o["t"], f"生病那天不對({o})")
    await pg.evaluate("window.sickIs=window.sickIs_; stayBack(); stayBack(); window.stageOfXp=__xp")
    await pg.wait_for_timeout(600)
    after = await pg.evaluate("setPause('ci',false); JSON.stringify([S.min,S.acts,S.m,S.seen,S.wear,S.worn])")
    d = next((i for i, (a, b) in enumerate(zip(before, after)) if a != b), 0)
    r.bad_if(before != after, f"陪伴不該動到時間、行動、數值或衣服(…{before[max(0, d - 60):d + 60]}… → …{after[max(0, d - 60):d + 60]}…)")


async def g_photo(r):
    """拍照:出道前就能拍、選衣服場景表情、讀不到的衣服退回原本那套、拖她移動、存起來、設桌布、刪掉(2027-01-02)"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate(PHOTO_LOOKS)
    before = await pg.evaluate("JSON.stringify([S.min,S.acts,S.m])")
    await pg.evaluate("openPhone()")
    await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('#phone [data-app=album]').click()")
    await pg.evaluate("document.querySelector('#phone [data-seg=pho]').click()")
    await pg.wait_for_timeout(300)
    await r.audit("相簿・照片", "#phone")
    await pg.evaluate("document.querySelector('#phone [data-cam]').click()")
    try:
        await pg.wait_for_function(CAM_READY, timeout=20000)
    except Exception:
        raise Fail("相機沒有畫出來")
    for t in ["who", "wear", "hair", "bg", "fx"]:
        await pg.evaluate("t=>document.querySelector(`.phw [data-t=${t}]`).click()", t)
        await pg.wait_for_timeout(250)
        await r.audit("相機・" + t, ".phw")
    o = await pg.evaluate("""()=>{ const go=()=>{ document.querySelector('.phw [data-t=bg]').click(); return [...document.querySelectorAll('.phw [data-bg]')].map(b=>b.dataset.bg) }, a=go(), d=S.debuted; S.debuted=true; const b=go(); S.debuted=d; go(); return {early:a.includes('backstage'),late:b.includes('backstage'),river:a.includes('river'),n:a.length} }""")
    r.bad_if(o["early"] or not o["late"] or not o["river"], f"場景:出道前不該有後台、出道後要有({o})")
    miss = await pg.evaluate("""async()=>{ const out=[]; for(const [,L] of PHOTO.SCENE) for(const [k] of L) if(k[0]!=='#') for(const t of ['dawn','day','evening','night']) for(const sl of [S.day,S.day+170]){ const d=S.day; S.day=sl; const f=PHOTO.fileOf(k,t); S.day=d; const q=await fetch(`assets/bg/${f}.webp`,{method:'HEAD'}); if(!q.ok) out.push(f) } return [...new Set(out)] }""")
    r.bad_if(miss, f"場景的背景檔不在({miss[:4]})")
    # 衣服很多:捲到底只接後面的,前面的格子還是原來那幾個
    o = await pg.evaluate("""async()=>{ const sl=k=>new Promise(r=>setTimeout(r,k)), add=[]; for(let i=0;i<130;i++){ const c='CI-X'+i; ITEMS[c]={...ITEMS['CI-P2'],code:c,name:'多'+i}; add.push(c) }
      document.querySelector('.phw [data-t=wear]').click(); const P=document.querySelector('.cvp'), cnt=()=>P.querySelectorAll('.phlk [data-of]').length, a=cnt(), first=P.querySelector('.phlk').children[3]; for(let i=0;i<4;i++){ P.scrollTop=P.scrollHeight; await sl(150) }
      const b=cnt(), same=first.isConnected, all=[...P.querySelectorAll('.phlk [data-of]')].map(x=>x.dataset.of); all.length; const last=P.querySelector('.phlk').lastElementChild; last.click(); const on=P.querySelectorAll('.phlk [aria-pressed=true]').length===1&&last.getAttribute('aria-pressed')==='true', worn=PHOTO.state().R.w.some(w=>w[1]===last.dataset.of);
      add.forEach(c=>delete ITEMS[c]); PHOTO.state().R.w.forEach(w=>{ if(w[1].startsWith('CI-X')) w[1]='CI-P2' }); return [a<b,b>=130,same,new Set(all).size===all.length,on,worn] }""")
    r.bad_if(o != [True] * 6, f"衣服很多時往下捲不對 {o}")
    await pg.wait_for_function(CAM_READY, timeout=20000)
    # 最愛和色系跟衣櫃同一套(2027-01-02)
    o = await pg.evaluate("""()=>{ const w=document.querySelector('.phw'), n=()=>[...w.querySelectorAll('.phlk [data-of]')].map(b=>b.dataset.of).filter(Boolean).join(), t=ITEMS['CI-P2'].tags; w.querySelector('[data-t=who]').click(); w.querySelector('[data-t=wear]').click(); w.querySelector('[data-of=CI-P2]').click(); w.querySelector('.phfav [data-fav]').click(); w.querySelector('[data-ff]').click(); const a=n(); w.querySelector('[data-ff]').click();
      ITEMS['CI-P2'].tags=['淡藍']; w.querySelector('[data-tn=blue]').click(); const b=n(); w.querySelector('[data-tn=red]').click(); const c=n(), tip=!!w.querySelector('.cvtip'); w.querySelector('[data-tn=red]').click(); ITEMS['CI-P2'].tags=t; S.favLooks=[]; return [a,b,c,tip,n().includes('CI-P1')] }""")
    r.bad_if(o != ["CI-P2", "CI-P2", "", True, True], f"相機的最愛或色系不對 {o}")
    await pg.wait_for_function(CAM_READY, timeout=20000)
    # 換衣服;讀不到的衣服要退回原本那套、還能繼續拍
    await pg.evaluate("document.querySelector('.phw [data-t=who]').click(); document.querySelector('.phw [data-m=hr]').click(); document.querySelector('.phw [data-t=wear]').click(); document.querySelector('.phw [data-of=CI-P1]').click()")
    await pg.wait_for_function(CAM_READY, timeout=15000)
    await pg.evaluate("document.querySelector('.phw [data-of=CI-BAD]').click()")
    await pg.wait_for_timeout(300)
    await pg.wait_for_function(CAM_READY, timeout=40000)
    w = await pg.evaluate("PHOTO.state().R.w.find(w=>w[0]==='hr')[1]")
    r.bad_if(w != "CI-P1", f"讀不到的衣服沒有退回原本那套(現在是 {w})")
    # 在畫面上拖她
    q = await pg.evaluate("(()=>{ const q=document.querySelector('.phf').getBoundingClientRect(), w=PHOTO.state().R.w.find(w=>w[0]==='hr'); return [q.left+q.width*w[3],q.top+q.height*(w[4]+.12),w[3]] })()")
    await pg.mouse.move(q[0], q[1])
    await pg.mouse.down()
    await pg.mouse.move(q[0] - 24, q[1] + 10, steps=4)
    await pg.mouse.up()
    x = await pg.evaluate("PHOTO.state().R.w.find(w=>w[0]==='hr')[3]")
    r.bad_if(not x < q[2] - .05, f"拖她沒有移動({q[2]} → {x})")
    # 五個人、每種尺寸
    await pg.evaluate("for(const m of ['tr','hy','he']) document.querySelector(`.phw [data-t=who]`).click(),document.querySelector(`.phw [data-m=${m}]`).click()")
    for f in ["s", "l", "p"]:
        await pg.evaluate("f=>{ document.querySelector('.phw [data-t=fx]').click(); document.querySelector(`.phw [data-f=${f}]`).click() }", f)
        await pg.wait_for_function(CAM_READY, timeout=20000)
        await pg.wait_for_timeout(200)
        await r.audit("相機・尺寸 " + f, ".phw")
    r.bad_if(await pg.evaluate("PHOTO.state().R.w.length") != 5, "五個人沒有都入鏡")
    # 拍
    await pg.evaluate("document.querySelector('.phshot').click()")
    try:
        await pg.wait_for_selector(".phv[data-ready]", timeout=30000)
    except Exception:
        raise Fail("按快門以後照片沒有出來")
    await pg.wait_for_timeout(400)
    await r.audit("看照片", ".phv")
    o = await pg.evaluate("({n:S.photos.length,len:JSON.stringify(S.photos[0]).length,say:document.querySelector('.phsay')?.textContent||'',w:document.querySelector('.phpic img').naturalWidth,h:document.querySelector('.phpic img').naturalHeight})")
    r.bad_if(o["n"] != 1 or o["len"] > 500 or len(o["say"]) < 6 or (o["w"], o["h"]) != (1080, 2340), f"照片沒有存好({o})")
    await pg.evaluate("document.querySelector('.phv [data-wall]').click(); document.querySelector('.phv .cvx').click()")
    await pg.wait_for_timeout(500)
    o = await pg.evaluate("({cam:!!document.querySelector('.phw:not(.out)'),th:document.querySelectorAll('#phone [data-ph]').length,p:[...pausers].filter(x=>x==='cam'||x==='phv')})")
    r.bad_if(o["cam"] or o["th"] != 1 or o["p"], f"關掉以後回到相簿不對({o})")
    await pg.evaluate("closePhone(); openPhone()")
    await pg.wait_for_timeout(1200)
    r.bad_if(not await pg.evaluate("/url/.test(document.querySelector('#phone .pwall.pho')?.style.backgroundImage||'')"), "照片沒有變成遊戲裡手機的桌布")
    await r.audit("照片當桌布", "#phone")
    after = await pg.evaluate("JSON.stringify([S.min,S.acts,S.m])")
    r.bad_if(before != after, "拍照不該動到時間、行動或數值")
    # 刪掉;返回鍵
    await pg.evaluate("photoView(S.photos[0].i); const b=()=>document.querySelector('.phv [data-del]').click(); b(); b()")
    await pg.wait_for_timeout(300)
    r.bad_if(await pg.evaluate("S.photos.length||S.phone.wall==='pho'||photoWall.has()"), "刪掉照片以後紀錄或桌布還在")
    await pg.evaluate("cameraOpen({id:'ys',of:'CI-P1'})")
    await pg.wait_for_function(CAM_READY, timeout=15000)
    r.bad_if(not await pg.evaluate("PHOTO.state().R.w[0][1]==='CI-P1'&&cameraBack()===true&&cameraBack()===false"), "從衣櫃打開相機、按返回不對")


async def g_phototidy(r):
    """重新開始或換存檔以後,這台裝置上用不到的照片、小卡小圖會清掉,用得到的和別的資料留著"""
    await r.boot(); await r.start()
    o = await r.pg.evaluate("""async()=>{ const b=new Blob(['x']); S.photos=[{i:'keep'}]; S.cards={1:{p:[1,2],z:3}}; const k=[...cardKeys()]; for(const x of ['pho:keep','pho:gone','card:'+k[0],'card:9:9:zz','ciOther']) await IDB.set(x,b); const n=await photoTidy(), K=await IDB.keys(); S.photos=[]; S.cards={}; return [n>=2,K.includes('pho:keep'),K.includes('card:'+k[0]),K.includes('ciOther'),K.includes('pho:gone'),K.includes('card:9:9:zz')] }""")
    r.bad_if(o != [True, True, True, True, False, False], f"清掉舊的小圖不對 {o}")


async def g_lifesfx(r):
    """生活音效和深夜放輕:聲音檔都在、真的動手時才響、23:00 以後小聲(2027-01-02)"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate("setPause('ci',true)")
    bad = await pg.evaluate("""async()=>{ const L=await (await fetch('assets/sfx/list.json')).json(), n=Array.isArray(L)?L:Object.keys(L), o=[]; for(const k of ['peel','stick','wood','wrap','card']){ if(!n.includes(k)){ o.push(k+' 不在清單'); continue }
      const r=await fetch('assets/sfx/'+k+'.m4a'), b=await r.arrayBuffer(); if(!r.ok||b.byteLength<1000||b.byteLength>16000) o.push(k+' '+r.status+' '+b.byteLength) } return o }""")
    r.bad_if(bad, f"生活音效的檔案不對 {bad}")
    # 便條和展示櫃:動手的那一下各響一次
    await pg.evaluate(DORM_RICH)
    o = await pg.evaluate("""()=>{ const real=window.sfx, log=[]; window.sfx=n=>{ log.push(n) }; try{ DORM.X(); DORM.openFridge(); document.querySelector('.dm-note').click(); const a=log.includes('peel'); dormBack(); dormBack(); document.querySelector('.dorm-wrap')&&dormBack(); log.length=0;
      DORM.openCase(); const c=[...document.querySelectorAll('.dm-cell[data-k]')].filter(x=>!x.classList.contains('on')); c[1].click(); const b=log.filter(x=>x==='wood').length; document.querySelector('[data-pin]').click(); const d=log.filter(x=>x==='wood').length; return [a,b,d] } finally{ window.sfx=real } }""")
    r.bad_if(o != [True, 1, 2], f"便條或展示櫃的聲音沒有接好 {o}")
    await pg.evaluate("document.querySelector('.dorm-wrap')&&dormBack()")
    # 深夜:按鈕和說話的提示音都放輕,開頭畫面不算
    o = await pg.evaluate("""async()=>{ const P=AudioParam.prototype, lin=P.linearRampToValueAtTime, out={}, v=V; let peak=[]; P.linearRampToValueAtTime=function(x,t){ peak.push(x); return lin.call(this,x,t) };
      try{ V=V||{}; for(const s of [3,4]){ S.slot=s; peak=[]; blip('ys'); out[s]=[lateNight(),Math.max(0,...peak)] } }finally{ P.linearRampToValueAtTime=lin; V=v; S.slot=1 }
      const d=document.createElement('div'); d.id='cnView'; document.body.append(d); S.slot=4; out.mv=lateNight(); d.remove(); S.slot=1; return out }""")
    r.bad_if(o["3"] != [False, 0.05] or o["4"] != [True, 0.022] or o["mv"], f"深夜的說話提示音沒有放輕 {o}")


async def g_cards(r):
    """專輯小卡:每一箱一定收得齊、拆到一半下次接著拆、換卡、舊存檔、讀不到衣服、不動數值、當天提醒(2027-01-02)"""
    await r.boot()
    await r.start()
    pg = r.pg
    await pg.evaluate(PHOTO_LOOKS)
    await pg.evaluate("""()=>{ S.debuted=true; S.day=DEBUT_DAY+300; S.slot=2; S.min=840; window.promoAtTv=()=>false; window.soloToday=()=>false; window.occAway=()=>false; window.sickIs=()=>false; for(const m of M) S.where[m.id]='practice'; S.promo=null;
      S.promoHist=[1,2,3,4,5].map(n=>({n,title:['追逐','信','花','回聲','紅寶石'][n-1],release:['Chase','LETTER','Bloom','Echo','Ruby'][n-1],start:S.day-(5-n)*60,kind:'mini',tracks:[]})); S.promoHist[4].start=S.day+3 }""")
    o = await pg.evaluate("""()=>{ const bad=[]; for(let n=1;n<=60;n++){ const d=CARDS.draw(n), c={}; d.forEach(i=>c[i]=(c[i]||0)+1); const k=Object.keys(c).length, dup=Object.values(c).filter(x=>x===2).length; if(d.length!==10||k<6||k>8||dup!==10-k||Math.max(...Object.values(c))>2||[0,2,4,6,8].some(i=>d[i]===d[i+1])) bad.push([n,d.join()]) } return bad }""")
    r.bad_if(o, f"抽卡的規則不對:重複的張數要剛好等於還沒有的款數({o[:2]})")
    o = await pg.evaluate("""()=>{ const bad=[], T=PHOTO_TEXT; for(const a of M.map(m=>m.id)) for(const b of M.map(m=>m.id)) if(a!==b) for(const t of [...T.OPEN[a].ot,...T.OPEN[a].du].map(x=>x[0]).concat(T.SWAP[a].ot)){ const s=CARDS.say(a,t,b); if(/[{}]|undefined/.test(s)||(t.includes('{X}')&&!s.includes(byId(b).n))) bad.push(s) } return [bad.slice(0,3),CARDS.say('hy','{X}','hr'),CARDS.say('hr','{X}','hy'),CARDS.say('tr','{X}','ys')] }""")
    r.bad_if(o[0] or o[1:] != ["河嵐醬", "日和歐尼", "藝瑟"], f"稱呼不對({o})")
    before = await pg.evaluate("JSON.stringify([S.min,S.acts,S.m])")
    await pg.evaluate("openPhone()")
    await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelector('#phone [data-app=album]').click()")
    dot = await pg.evaluate("!!document.querySelector('#phone [data-seg=card] i')||albumSeg()==='card'")
    await pg.evaluate("document.querySelector('#phone [data-seg=card]').click()")
    await pg.wait_for_timeout(300)
    await r.audit("相簿・小卡", "#phone")
    o = await pg.evaluate("[document.querySelectorAll('#phone .cdalbum').length,cardsNew()]")
    r.bad_if(not dot or o != [4, False], f"小卡頁:已經發行的四張都要在、還沒發行的不在、看過以後點要消失({dot},{o})")
    # 拆第 4 張:一起拆的人、拆一本、按返回、再打開從第二本接著
    await pg.evaluate("document.querySelector('#phone .cdalbum').click()")
    await pg.wait_for_timeout(500)
    await r.audit("跟誰一起拆", ".cdw")
    r.bad_if(await pg.evaluate("document.querySelectorAll('.cdwho button').length") != 5, "一起拆的人沒有列出來")
    await pg.evaluate("document.querySelector('.cdwho [data-w=hy]').click()")
    await pg.wait_for_timeout(400)
    await r.audit("還沒拆", ".cdw")
    await pg.evaluate("document.querySelector('.cdalb').click()")
    await pg.wait_for_selector(".cdflip", timeout=5000)
    await pg.evaluate("document.querySelectorAll('.cdflip').forEach(c=>c.click())")
    await pg.wait_for_timeout(1500)
    await r.audit("翻開兩張", ".cdw")
    o = await pg.evaluate("({say:document.querySelector('.cdsay').textContent,on:document.querySelectorAll('.cdc.on').length,btn:document.querySelector('.cdfoot button')?.textContent})")
    r.bad_if(len(o["say"]) < 5 or o["on"] != 2 or o["btn"] != "下一本", f"翻開小卡不對({o})")
    o = await pg.evaluate("[cardsBack(),S.cards[4].o]")
    await pg.wait_for_timeout(400)
    await pg.evaluate("cardsOpen(4)")
    await pg.wait_for_timeout(400)
    r.bad_if(o != [True, 1] or await pg.evaluate("document.querySelector('.cdalb')?.getAttribute('aria-label')") != "拆開第 2 本", f"拆到一半關掉,下次沒有接著拆({o})")
    for k in range(4):   # 拆完剩下的四本 → 拍立得 → 收藏本
        await pg.evaluate("document.querySelector('.cdalb').click()")
        await pg.wait_for_selector(".cdflip", timeout=5000)
        await pg.evaluate("document.querySelectorAll('.cdflip').forEach(c=>c.click())")
        await pg.wait_for_function("/下一本|還有/.test(document.querySelector('.cdfoot button')?.textContent||'')", timeout=5000)
        await pg.evaluate("document.querySelector('.cdfoot button').click()")
        await pg.wait_for_timeout(150)
    await pg.wait_for_selector(".cdpol", timeout=5000)
    await pg.evaluate("document.querySelector('.cdpol').click()")
    await pg.wait_for_timeout(600)
    await r.audit("拍立得的背面", ".cdw")
    await pg.evaluate("document.querySelector('.cdfoot button').click()")
    await pg.wait_for_timeout(1500)
    await r.audit("收藏本", ".cdw")
    miss = await pg.evaluate("document.querySelectorAll('.cdp.no').length")
    await pg.evaluate("document.querySelector('.cdp.no').click()")
    await pg.wait_for_timeout(300)
    await r.audit("跟她換", ".cdsw")
    for _ in range(miss):
        await pg.evaluate("document.querySelector('.cdsw')||document.querySelector('.cdp.no').click(); document.querySelector('.cdgive button').click()")
        await pg.wait_for_timeout(80)
    o = await pg.evaluate("({no:document.querySelectorAll('.cdp.no').length,have:Object.values(CARDS.have(4)).join(),len:JSON.stringify(S.cards[4]).length})")
    r.bad_if(o["no"] or o["have"] != ",".join(["1"] * 10) or o["len"] > 2500, f"換完沒有收齊({o})")
    try:
        await pg.wait_for_function("document.querySelectorAll('.cdgrid .cdimg').length===10&&!document.querySelector('.cdimg.wait,.cdimg.gone')", timeout=30000)
    except Exception:
        r.problems.append("收藏本的圖沒有都出來")
    # 看一張:翻面、設桌布
    await pg.evaluate("document.querySelector('.cdp[data-i=\"6\"]').click(); document.querySelector('.cdbig [data-wall]').click(); document.querySelector('.cdbig [data-turn]').click()")
    await pg.wait_for_timeout(700)
    await r.audit("小卡背面", ".cdbig")
    o = await pg.evaluate("[!!photoWall.has(),cardsBack(),!!document.querySelector('.cdbig'),cardsBack(),cardsBack()]")
    r.bad_if(o != [True, True, False, True, False], f"小卡設桌布、按返回不對({o})")
    # 晚上大家都睡了:還是可以自己拆;衣服讀不到的那張留著名字,其他照常
    await pg.evaluate("S.slot=4; S.min=1430; cardsOpen(2)")
    await pg.wait_for_timeout(300)
    r.bad_if(await pg.evaluate("document.querySelectorAll('.cdwho button').length"), "深夜還有人一起拆")
    await pg.evaluate("document.querySelector('.cdgo[data-w=\"\"]').click(); const B=S.cards[2]; B.d=[4,9,0,1,2,3,5,6,7,8]; B.p[4].w[0][1]='CI-BAD'; document.querySelector('.cdall').click()")
    try:
        await pg.wait_for_function("!!document.querySelector('.cdp[data-i=\"4\"] .cdimg.gone')&&!document.querySelector('.cdimg.wait')", timeout=40000)
    except Exception:
        r.problems.append("衣服讀不到的小卡沒有留下名字,或卡住其他張")
    r.bad_if(await pg.evaluate("S.cards[2].w") != "", "自己拆卻記了別人")
    await pg.evaluate("cardsBack(); closePhone(); localStorage.removeItem('kpopGame.errlog')")   # 上面是故意讀不到的
    r.bad_if(before != await pg.evaluate("(S.min=840,JSON.stringify([S.min,S.acts,S.m]))"), "拆小卡不該動到行動或數值")
    # 新專輯發行那天提醒一次
    o = await pg.evaluate("""()=>{ const T=[], t=window.toastDay; window.toastDay=x=>T.push(x); S.cardTold=4; S.day+=3; timelineOnDayStart(); timelineOnDayStart(); window.toastDay=t; return [T.filter(x=>x.includes('小卡')).length,cardsNew()] }""")
    r.bad_if(o != [1, True], f"發行那天的提醒不對({o})")


async def g_tape(r):
    """從頭,再一次:三次拍攝、寫膠帶、多看一眼、一年後撕起來唸、回看同一拍切換、只看一個人、沒到場、別首出道曲、返回鍵(2027-01-02)"""
    await r.boot()
    await r.start()
    pg = r.pg
    js = pg.evaluate
    bad = await js("""async()=>{ const T=TAPE_TEXT, I=M.map(m=>m.id), out=[], ln=(w,L)=>L.forEach(x=>{ if(x[0]!==''&&(!I.includes(x[0])||!EXPR.includes(x[2]))||!x[1]) out.push(w+x[1]) });
      for(const [k,A] of T.TAKE.entries()){ ln('開拍'+k,A.L); ln('拍完'+k,A.end); I.forEach(i=>ln('私下'+k,A.look[i])); const d=dateOf(A.day); if(`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`!==A.d) out.push('日期 '+A.d);
        for(const u of [`assets/bg/${A.bg}.webp`,A.film&&'assets/tape/'+A.film]) if(u&&!(await fetch(u,{method:'HEAD'})).ok) out.push(u) }
      if(T.TAKE[1].day!==DEBUT_DAY-3) out.push('出道前三天'); I.forEach(i=>{ ln('撕',T.FOUND[i]); ln('回',T.R[i]); if(T.SAY[i].length!==3||!T.TAPE[i]) out.push(i); T.C.forEach((t,j)=>{ if(!(gainFromChoice(i,{t,s:j?'鼓勵':'陪著',to:i,g:2}).xp>0)) out.push('選項扣分 '+i+t) }) }); return out }""")
    r.bad_if(bad, f"練習室相機的文字或檔案不對({bad[:4]})")
    await js("""()=>{ RD.speed='instant'; setPause('ci',true); window.__clr=()=>document.querySelectorAll('.cine,.bigev,#cgView,.glbox').forEach(e=>e.remove());
      SONGS_API.albums=()=>[{title:'tmvdsymiw0',tracks:[{id:'tmvdsymiw0',name:'Chase'}]}];   // 測試的存檔沒有〈Chase〉:當成出道曲
      window.ovhScene=window.walkinScene=()=>null;   // 走進去剛好有人在聊天:不是這裡要查的
      window.__to=(d,m)=>{ S.day=d; S.min=m; S.slot=slotOfMin(m); S.sick=null; assign(); renderAll(); __clr() };
      window.__run=()=>{ let n=0; while(D&&n++<120){ const c=document.querySelector('#vopts .choice'); if(c&&!window.__hold) c.click(); else if(c) return n; else step() } return n };
      window.__opt=k=>document.querySelector(`#vopts [data-tape=${k}]`); window.__look=()=>{ if(V) leave(); visit('practice'); __run(); return !!__opt('view') } }""")
    await js("__to(200,1100)")
    r.bad_if(await js("__look()||TAPE.shots().length||TAPE.live()"), "還沒到日子就有相機")
    await js("leave(); __to(234,900)")
    r.bad_if(await js("TAPE.live()||promoItin().rows.at(-1).go!=='tp:shoot'||!promoItin().rows.at(-1).btn.off"), "拍攝那天下午的「行程」不對")
    await js("__to(234,1100); visit('practice'); __run()")
    r.bad_if(not await js("!!__opt('shoot')"), "拍攝那天走進練習室沒有選項")
    await r.audit("練習室的選項", "#visit")
    await js("__opt('shoot').click()")
    for k, day in enumerate([234, 363, 728]):
        if k:
            await js("([d])=>{ if(V) leave(); __to(d,1100); promoGo('tp:shoot') }", [day])
        r.bad_if(not await js("V?.scene?.tp!=null"), f"第 {k+1} 次拍攝沒有開始")
        await js("__run()")
        await pg.wait_for_timeout(700)
        if k == 0:
            await r.audit("寫膠帶", ".tpw")
            await js("tapeBack()")
            r.bad_if(await js("!!TAPE.state()||!__opt('shoot')"), "寫膠帶時按返回,沒有回到練習室或不能接著拍")
            await js("__opt('shoot').click(); document.querySelector('.tp-me input').value='一二三四五六七八九十一二三四五六七八'; document.querySelector('.tp-me form').requestSubmit()")
            await pg.wait_for_timeout(300)
            r.bad_if(await js("S.tape.me.length") != 16, "自己寫的那條沒有收在 16 個字")
        await r.audit(f"第 {k+1} 次・多看誰一眼", ".tpw")
        await js("document.querySelector('.tp-who [data-id=hy]').click()")
        await pg.wait_for_timeout(900)
        o = await js("({s:TAPE.state(),t:S.tape})")
        r.bad_if("rec" not in o["s"]["cls"] or o["t"]["look"][k] != "hy" or o["t"]["by"][k] != 1, f"第 {k+1} 次沒有錄起來({o})")
        if k == 0:
            await pg.wait_for_timeout(1500)
            v = (await js("TAPE.state()"))["v"]
            r.bad_if(not v or v[0]["t"] < .3, f"錄影時影片沒有在播({v})")
        await js("window.__hold=1; tapeBack(); __run()")
        if k == 2:
            r.bad_if(not await js("document.querySelector('#tpSlip')?.textContent.includes(S.tape.me)&&document.querySelectorAll('#vopts .choice').length===2"), "一年後她沒有撕起代表寫的那一條")
            await pg.wait_for_timeout(600)
            await r.audit("撕起來的膠帶", "#visit")
        await js("window.__hold=0; __run()")
        r.bad_if(await js("!!D||!!document.querySelector('#tpSlip')||!!__opt('shoot')"), f"第 {k+1} 次拍完沒有回到選單")
    # 回看
    await js("leave(); __to(740,900)")
    r.bad_if(not await js("__look()"), "拍完以後練習室沒有相機")
    await js("__opt('view').click()")
    await pg.wait_for_timeout(700)
    await r.audit("回看", ".tpw")
    await js("document.querySelector('[data-d=\"0\"]').click()")
    await pg.wait_for_timeout(1800)
    o = await js("TAPE.state().v.filter(v=>v.k===0)[0]")
    r.bad_if(o["p"] or o["t"] < .3, f"第一次的影片沒有在播({o})")
    for i in range(5):
        await js("i=>{ document.querySelector('[data-one]')?.click(); document.querySelectorAll('[data-w]')[i].click() }", i)
        await pg.wait_for_timeout(350)
        await r.audit(f"只看一個人 {i}", ".tpw")
    r.bad_if(await js("TAPE.state().v.filter(v=>!v.m).length>1"), "三段一起出聲音")
    await js("document.querySelector('[data-all]').click(); document.querySelector('.tp-play').click()")
    await pg.wait_for_timeout(300)
    r.bad_if(await js("TAPE.state().v.some(v=>!v.p)"), "按暫停以後影片還在播")
    await js("tapeBack()")
    r.bad_if(await js("!!TAPE.state()||paused()&&[...pausers].includes('tape')"), "回看關不掉")
    # 沒到場、舊存檔;出道曲不是〈Chase〉
    o = await js("""()=>{ leave(); const k=S.tape; delete S.tape; __to(364,900); const a=[TAPE.shots().length,__look()]; __opt('view').click(); const n=document.querySelectorAll('.tp-tape.me').length; tapeBack(); leave(); __to(363,1200); const wait=TAPE.shots().length; __to(363,1390); const late=TAPE.shots().length;
      const f=SONGS_API.albums; SONGS_API.albums=()=>[{title:'x',tracks:[{id:'x',name:'別首'}]}]; const g=[TAPE.filmOf(0),TAPE.song().n]; SONGS_API.albums=f; S.tape=k; return {a,n,wait,late,g} }""")
    r.bad_if(o != {"a": [2, True], "n": 0, "wait": 1, "late": 2, "g": ["", "別首"]}, f"沒到場、舊存檔或別首歌的處理不對({o})")


async def g_today(r):
    """今天有什麼新鮮事:一行 → 點開 → 去那裡 → 收起來;不是待辦(不加分、不記次數),和「你不在場時」不疊在一起(2027-01-02)"""
    await r.boot(); await r.start(); pg = r.pg
    await pg.evaluate("""()=>{ setPause('ci',true); window.sickIs=()=>false; window.soloToday=()=>false; window.ovhAt=null; window.wishOf=()=>null; window.__ovl=OVH.live; OVH.live=()=>null; S.absent=[]; S.promo=null; S.day=140; S.slot=1; S.min=560; S.today=null; S.phone=null;
      for(const m of M) S.where[m.id]='practice'; DORM.X(); S.dorm.notes=[{i:'x',w:'hr',t:'測試',d:140}]; todayTell('box'); renderAll() }""")
    await pg.wait_for_timeout(300)
    see = "(()=>{ const e=document.querySelector('#today'); return [e.className,e.innerText.replace(/\\s+/g,' ').trim(),e.querySelectorAll('li').length] })()"
    a = await pg.evaluate(see)
    r.bad_if(a[0] != "today line" or "今天" not in a[1] or "展示櫃" not in a[1], f"地圖上沒有「今天」那一行({a})")
    await r.audit("今天・一行"); await r.shot("今天_一行")
    before = await pg.evaluate("JSON.stringify([S.min,S.m,S.stats])")
    await pg.evaluate("document.querySelector('#today .tdo').click()"); await pg.wait_for_timeout(300)
    b = await pg.evaluate(see)
    r.bad_if(b[0] != "today open" or b[2] != 2 or "河嵐" not in b[1] or any(x in b[1] for x in "✓☑"), f"點開不對({b})")
    await r.audit("今天・點開"); await r.shot("今天_點開")
    o = await pg.evaluate("""()=>{ const o={}, c=()=>document.querySelector('#today').className; o.back=todayBack()&&c(); document.querySelector('#today .tdo').click(); document.querySelector('#today li button').click(); o.go=view; o.off=c(); exitToMap(); o.tab=c(); return o }""")
    r.bad_if(o != {"back": "today tab", "go": "dorm", "off": "today hide", "tab": "today tab"}, f"收起來、點了去宿舍、回地圖不對 {o}")
    r.bad_if(before != await pg.evaluate("JSON.stringify([S.min,S.m,S.stats])"), "看「今天」不該動到時間或數值")
    await pg.wait_for_timeout(450); await r.audit("今天・收起來")
    # 你不在場時在的時候先讓開,按知道了才回來;不在地圖、過場不出現
    o = await pg.evaluate("""()=>{ const c=()=>document.querySelector('#today').className; S.absent=['<b>練習室</b>:一']; S.newsSeen=null; renderNews(); const o=[c()]; document.querySelector('#newsX').click(); o.push(c()); S.absent=[]; return o }""")
    r.bad_if(o != ["today hide", "today tab"], f"和「你不在場時」疊在一起了 {o}")
    # 隔天換新的:同一種不連兩天排第一;看過的不在同一個時段補新的;沒事只說天氣
    o = await pg.evaluate("""()=>{ const o={}; S.day=141; S.slot=0; S.today.add=[]; todayTell('box'); renderNews(); let L=todayList(); o.next=[document.querySelector('#today').className,L[0].k,L[1]?.k]; S.dorm.notes=[]; S.day=150; S.slot=0; S.today=null; L=todayList(); o.none=[L.length,L[0].k]; S.dorm.notes=[{i:'x',w:'ys',t:'測試',d:150}]; o.same=todayList().length; S.slot=1; o.slot=todayList()[0].k; return o }""")
    r.bad_if(o != {"next": ["today line", "sky0", "box"], "none": [1, "sky0"], "same": 1, "slot": "note"}, f"換天、換時段不對 {o}")
    # 早上不急的提醒:不跳通知,放在這裡;有時間的照舊跳
    o = await pg.evaluate("""()=>{ const T=[], t=window.toastDay; window.toastDay=x=>T.push(x); S.debuted=true; S.dorm.notes=[{i:'x',w:'me',m:0,r:0,rd:S.day,d:S.day}]; S.day=DEBUT_DAY+40; S.slot=0; S.today=null; while(dateOf(S.day).getDay()!==1) S.day++; S.comeback=null; S.solo={jobs:[],past:{},off:{},mem:[],pop:{},next:0,seq:0,seen:0}; timelineOnDayStart(); window.toastDay=t; const o=[T.filter(x=>/便條|展示櫃|邀約|團綜|生日應援/.test(x)),S.solo.inv?todayList()[0].k:'沒有邀約']; document.querySelectorAll('.bigev,.cine').forEach(e=>e.remove()); return o }""")
    r.bad_if(o != [[], "invite"], f"早上的提醒沒有改放到這裡 {o}")
    # 每一句話都放得下;每個活動都有一句;每種天氣、季節、時段都有話說;名字都換掉
    o = await pg.evaluate("""()=>{ const T=TODAY_TEXT, all=[...Object.values(T).filter(Array.isArray).flat().map(x=>Array.isArray(x)?x[1]:x),...Object.values(T.wish),...Object.values(T.hol)], bad=[], st=document.querySelector('#stage').getBoundingClientRect(); exitToMap(); for(const t of all){ const s=t.replaceAll('{n}','夏恩').replaceAll('{p}','設計工作室').replaceAll('{era}','STARLOG'); if(/[{}]/.test(s)) bad.push(s);
        S.today={day:S.day,slot:S.slot,L:[{k:'note',w:'he',t:s,go:''}],led:[],prev:[],add:[],wore:{},last:{}}; todayRender(false); todayRender(true); const q=document.querySelector('#today').getBoundingClientRect(); if(q.left<st.left+st.width*.23||q.height>56||q.bottom>st.bottom) bad.push([s,Math.round(q.left-st.left),Math.round(q.height)]) }
      const miss=Object.keys(DAILY.ACTS).filter(k=>!DAILY.ACTS[k].sick&&!T.wish[k]), W=T.quiet.map(x=>x[0].split(' ')), hole=[]; for(const w of ['rain','snow','clear']) for(const s of ['am','pm','eve','night']) if(!W.some(x=>x.every(y=>y===w||y===s))) hole.push(w+s); return {bad,miss,hole} }""")
    r.bad_if(o != {"bad": [], "miss": [], "hole": []}, f"句子太長、少了活動或天氣 {o}")
    # 真的資料跑三十天:不出錯、最多三件、成員不在附近的不給點
    o = await pg.evaluate("""()=>{ OVH.live=window.__ovl; const bad=[]; S.debuted=false; S.solo=null; S.day=60; S.today=null; for(let i=0;i<30;i++){ S.day++; S.slot=0; S.min=400; timelineOnDayStart(); for(let s=0;s<5;s++){ S.slot=s; S.min=SLOTS[s].from+60; S.whereKey=''; dormOnSlot(); assign(); const L=todayList(); if(!L.length||L.length>3||L.some(c=>!c.t||/undefined|[{}]/.test(c.t))) bad.push([S.day,s,L]) } } return bad.slice(0,3) }""")
    r.bad_if(o, f"跑三十天有問題 {o}")


GROUPS = [
    ("從頭再一次", g_tape), ("今天的新鮮事", g_today),
    ("自製團綜", g_variety),
    ("大家一起的活動", g_actall),
    ("宣傳期新鮮感", g_fresh), ("試聽會", g_works), ("作品回響", g_echo),
    ("宿舍痕跡", g_dorm),
    ("停頓", g_smooth),
    ("開機", g_boot),
    ("啟動順序", g_bootorder),
    ("新遊戲", g_newgame),
    ("地圖", g_map),
    ("設施", g_fac),
    ("三間製作室", g_rooms),
    ("衣櫃搜尋", g_closetfind),
    ("換衣服", g_dress),
    ("過場衣服", g_cinewear),
    ("髮型髮色", g_hair),
    ("每款髮型一", g_hairall(["ys", "tr"])),
    ("每款髮型二", g_hairall(["hy", "he"])),
    ("每款髮型三", g_hairall(["hr"])),
    ("拜訪", g_visit),
    ("四季背景", g_season),
    ("手機", g_phone),
    ("選單", g_menu),
    ("時間", g_time),
    ("宣傳期", g_promo),
    ("跟一整天", g_promoday),
    ("榜單", g_chart),
    ("預熱", g_tease),
    ("兩人默契", g_duo),
    ("回歸預告", g_cbtease),
    ("個人活動", g_solo),
    ("粉絲文化", g_fanclub),
    ("同一天", g_sameday),
    ("代表的待辦", g_todo),
    ("對話停頓", g_pausetap),
    ("好感計算", g_gain),
    ("說出口", g_confess),
    ("戀人短動畫", g_loverfilm),
    ("音樂重看", g_musicbox),
    ("五人封面", g_cover),
    ("結尾鏡頭", g_ending),
    ("累不累", g_tired),
    ("一週支線・夏恩藝瑟", g_week1),
    ("一週支線・河嵐日和泰梨", g_week2),
    ("每月重點", g_focus),
    ("挫折的晚上", g_after),
    ("出道後的平日", g_postdebut),
    ("年度目標", g_goals),
    ("平衡", g_balance),
    ("出道日", g_debut),
    ("年末頒獎", g_awards),
    ("跳年", g_years),
    ("舊存檔", g_oldsave),
    ("雲端同步", g_cloud),
    ("雲端用量", g_usage),
    ("清舊圖", g_oldpics),
    ("圖庫", g_gallery),
    ("圖庫分站", g_gallery2),
    ("免費次數", g_quota),
    ("下載新版", g_update),
    ("舊裝置", g_olddev),
    ("存檔安全", g_safe), ("企劃備份", g_docs),
    ("存檔備份", g_backup),
    ("匯入片段", g_import),
    ("文字對現場", g_fit),
    ("雙人長對話", g_pairstage),
    ("演唱會造型", g_concertdress),
    ("場合服裝", g_occasion),
    ("模擬後修正", g_simfix),
    ("作息", g_sched),
    ("深夜", g_nightbed),
    ("紀錄與一鍵工具", g_records),
    ("會動的相簿", g_cgv),
    ("衣服記憶體", g_dynmem),
    ("拍照", g_photo), ("小卡", g_cards), ("生活音效", g_lifesfx), ("清舊小圖", g_phototidy), ("陪伴", g_stay),
]


# ───────────────────────── 執行與報告 ─────────────────────────

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


class QuietServer(http.server.ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        pass   # 瀏覽器換頁、關分頁時會中途放棄下載,這是正常的,不用印出一大段錯誤


def serve():
    srv = QuietServer(("127.0.0.1", 0), functools.partial(Quiet, directory=WWW))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}"


async def run_one(browser, base, vw, vh, name, fn):
    r = Run(browser, base, vw, vh, name)
    t0 = time.time()
    try:
        await r.open()
        await asyncio.wait_for(fn(r), timeout=300)
    except Fail as e:
        r.problems.append(str(e))
    except asyncio.TimeoutError:
        r.problems.append("超過 5 分鐘沒有跑完")
    except Exception as e:
        r.problems.append("檢查中斷:" + (str(e).split("\n")[0])[:240])
        traceback.print_exc()
    try:
        await r.finish()
    except Exception:
        pass
    return r.problems, r.notes, time.time() - t0


async def main():
    if not os.path.isfile(os.path.join(WWW, "index.html")):
        print(f"找不到 {WWW}/index.html")
        return 2
    os.makedirs(OUT, exist_ok=True)
    srv, base = serve()
    rows, failed = [], 0
    tasks = [(vw, vh, name, fn) for vw, vh in SIZES for name, fn in GROUPS if not ONLY or any(k in name for k in ONLY)]
    res = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        sem = asyncio.Semaphore(JOBS)

        async def job(i, t):
            async with sem:
                res[i] = await run_one(browser, base, *t)
                probs, notes, sec = res[i]
                print(("✅" if not probs else "…再試一次"), f"{t[0]}×{t[1]}", t[2], f"{sec:.0f} 秒", ";".join(notes) if not probs else probs[0][:120], flush=True)

        await asyncio.gather(*(job(i, t) for i, t in enumerate(tasks)))   # 同時跑 JOBS 個(各自獨立的分頁與存檔)
        for i, t in enumerate(tasks):
            probs, notes, sec = res[i]
            tries = 1
            if probs:   # 沒過的單獨再跑一次:兩次都沒過才算沒過(避免機器剛好很慢)
                first = probs
                probs, notes, sec2 = await run_one(browser, base, *t)
                sec += sec2
                tries = 2
                if not probs:
                    notes = notes + ["第 1 次沒過、第 2 次通過:" + first[0][:80]]
            ok = not probs
            failed += 0 if ok else 1
            rows.append({"size": f"{t[0]}×{t[1]}", "name": t[2], "ok": ok, "tries": tries, "sec": round(sec, 1), "problems": probs, "notes": notes})
            if tries == 2:
                print(("✅" if ok else "❌"), f"{t[0]}×{t[1]}", t[2], "(第 2 次)", flush=True)
            for x in probs:
                print("     ・" + x, flush=True)
        await browser.close()
    srv.shutdown()

    total = len(rows)
    head = f"## 《完美女團》自動檢查:{'全部通過' if not failed else f'{failed} 項沒過'}({total - failed}/{total})\n\n"
    if failed:
        head += "沒過的項目在下面。這次不會產生新的 APK,網頁版也維持上一版。把這一頁截圖給主體開發(大腦)就可以。\n\n"
    md = head + "| 尺寸 | 項目 | 結果 | 秒數 | 說明 |\n| --- | --- | --- | --- | --- |\n"
    for x in rows:
        what = "<br>".join(s.replace("|", "/") for s in (x["problems"] or x["notes"]))
        md += f"| {x['size']} | {x['name']} | {'通過' if x['ok'] else '**沒過**'}{'(第 2 次)' if x['ok'] and x['tries'] == 2 else ''} | {x['sec']} | {what} |\n"
    with open(os.path.join(OUT, "report.md"), "w", encoding="utf-8") as f:
        f.write(md)
    with open(os.path.join(OUT, "report.json"), "w", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, indent=1)
    gs = os.environ.get("GITHUB_STEP_SUMMARY")
    if gs:
        with open(gs, "a", encoding="utf-8") as f:
            f.write(md + "\n")
    print(f"\n{'全部通過' if not failed else f'{failed} 項沒過'}({total - failed}/{total});報告在 {OUT}/report.md")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
