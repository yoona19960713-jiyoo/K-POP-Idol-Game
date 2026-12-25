"use strict";
/* =====================================================================
   2026-11-30(第十個大腦,整體檢視):選單「製作者模式」的兩個一鍵工具
   ・一鍵效能自測:自動跑 6 個畫面(地圖、下雨的地圖、五人對話、打歌轉播、演唱會、過場)各 10~15 秒,最後一張結果卡。
     每個畫面:平均每秒幾格、最低的一秒、卡頓(一格超過 50 毫秒)、最長的一格、主執行緒長任務。截這一張圖、或按「複製結果」貼給大腦。
     不影響存檔:跑的時候遊戲時間暫停;對話用試玩(不花時間、不留記憶);打歌轉播是預覽;演唱會用自測模式(不結算、不加粉絲);雨是暫時的。
   ・一鍵匯出給大腦:一個 ZIP,內含內容庫(全部片段)、衣櫃清單、每首歌的製作單與編舞單、錯誤紀錄、存檔摘要、效能自測結果(有跑過的話)。
     不含 OpenAI、Gemini 金鑰與雲端登入資料。手機 App 不能存 ZIP:請在網頁版(電腦或手機瀏覽器)按,資料靠雲端同步是一樣的。
   ===================================================================== */
(()=>{
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const isNative=!!window.Capacitor?.isNativePlatform?.();
let RUNNING=false, LAST=null;
try{ LAST=JSON.parse(localStorage.getItem("kpopGame.bench")||"null") }catch(e){}

/* ---- 量一段時間的流暢度 ---- */
function measure(sec,now){ return new Promise(done=>{ const fr=[], at=[];   // at:每次卡頓在第幾秒、多久、當時畫面上是什麼(2026-12-25:下次停頓直接知道是哪一刻)
  let last=0, raf=0, lt=0, ltMs=0, obs=null;
  try{ obs=new PerformanceObserver(l=>{ for(const x of l.getEntries()){ lt++; ltMs+=x.duration } }); obs.observe({entryTypes:["longtask"]}) }catch(e){}
  const t0=performance.now(); const f=t=>{ if(last){ const dt=t-last; if(dt>0&&dt<1000){ fr.push([t,dt]); if(dt>50){ let w=""; try{ w=String(now?.()||"").replace(/\s+/g," ").slice(0,16) }catch(e){} at.push([+((last-t0)/1000).toFixed(1),Math.round(dt),w]) } } } last=t; if(t-t0<sec*1000) raf=requestAnimationFrame(f); else end() };
  const end=()=>{ cancelAnimationFrame(raf); obs?.disconnect(); const n=fr.length, span=n?(fr[n-1][0]-fr[0][0])/1000:sec;
    let low=99; for(let i=0,j=0;i<n;i++){ while(fr[j][0]<fr[i][0]-1000) j++; if(fr[i][0]-t0>1500) low=Math.min(low,i-j+1) }   // 開頭 1.5 秒不算(畫面剛換)
    done({fps:n?Math.round(n/Math.max(.5,span)):0,low:low===99?0:low,jank:fr.filter(x=>x[1]>50).length,max:Math.round(Math.max(0,...fr.map(x=>x[1]))),lt,ltMs:Math.round(ltMs),at:at.sort((a,b)=>b[1]-a[1]).slice(0,4)}) };
  raf=requestAnimationFrame(f) }) }

/* ---- 6 個畫面 ---- */
const tracks=()=>{ const A=window.SONGS_API; const L=(A?.albums?.()||[]).flatMap(a=>a.tracks||[]).filter(t=>!t.inst); return L.length?L:(A?.R?.tracks||[]) };
const closeAll=()=>{ try{ window.closeStagePlay?.() }catch(e){} document.querySelectorAll("#testEnd").forEach(b=>b.click()) };
const SCENES=[
  {k:"map",n:"地圖・白天",sec:10,start:async()=>{ window.WX_FORCE="clear"; wxUpdate() }},
  {k:"rain",n:"地圖・下雨",sec:10,start:async()=>{ window.WX_FORCE="rain"; wxUpdate() }},
  {k:"talk",n:"五人對話",sec:12,now:()=>document.querySelector("#vtext")?.textContent,start:async()=>{ window.WX_FORCE=null; wxUpdate();
    const L=[["ys","代表,今天的練習我們想先跑一次全曲。"],["he","我做了飯糰,練完大家一起吃喔!"],["hy","じゃあ、始めましょう!開始吧!"],["tr","……音樂準備好了。"],["hr","我會唱到最高音的!"],["ys","那就從頭來一次。"],["he","代表要在旁邊看喔。"],["hy","がんばるぞ!"]];
    window.testPlay?.({code:"bench",type:"casual",who:M.map(m=>m.id),room:"practice",at:"practice",nodes:{start:{L,C:[]}}},()=>{});
    let i=0; const tm=setInterval(()=>{ if(!RUNNING||++i>40) return clearInterval(tm); if(typeof D!=="undefined"&&D) document.querySelector("#vbox")?.click() },1400); return ()=>clearInterval(tm) },
   end:async()=>{ for(let i=0;i<20&&typeof D!=="undefined"&&D;i++){ document.querySelector("#vbox")?.click(); await wait(120) } await wait(300); document.querySelector("#testEnd")?.click(); await wait(300) }},
  {k:"spv",n:"打歌轉播",sec:15,start:async()=>{ const T=tracks()[0]; if(!T) return "skip"; await window.openStagePlay?.(T,{bc:{show:"效能自測",group:window.groupName?.()||"",title:T.name||"",album:"",tag:"LIVE"}}); await wait(1200) },
   end:async()=>{ window.closeStagePlay?.(); await wait(400) }},
  {k:"concert",n:"演唱會",sec:15,now:()=>document.querySelector("#cnView .cntitle b")?.textContent,start:async()=>{ if(!window.concertBench) return "skip"; window.concertBench(); await wait(1500) },
   end:async()=>{ document.querySelector("#cnView .cnskip")?.click(); await wait(700); document.querySelector("#cnView")?.remove() }},
  {k:"cine",n:"過場",sec:12,now:()=>[...document.querySelectorAll(".cine .cn-shot")].map(s=>s.querySelector(".cn-cap")?.textContent||"").filter(Boolean).join("→"),start:async()=>{ if(!window.cinePlay||!window.CINE?.first_day) return "skip"; window.cinePlay(window.CINE.first_day({}),()=>{}); await wait(800) },
   end:async()=>{ document.querySelector(".cine .cn-skip")?.click(); await wait(900) }}];

/* ---- 換表情比較(2026-12-25):1.0.231 實機量到五人對話換表情那一刻停 133ms,電腦上量不出來(差在手機的顯示晶片)。
   在手機上分四種各換 6 次,量每次最長的一格,看慢在哪一步:現在的做法 / 只換亮度(說話的人換了、臉不變)/ 只換圖(同一個人)/ 只換圖但圖先縮小 ---- */
const shrink=async(u,h)=>{ const im=new Image(); im.src=u; await im.decode(); if(im.naturalHeight<=h) return u; const w=Math.round(im.naturalWidth*h/im.naturalHeight);
  const bmp=await createImageBitmap(await (await fetch(u)).blob(),{resizeWidth:w,resizeHeight:h,resizeQuality:"high"}), c=document.createElement("canvas"); c.width=w; c.height=h; c.getContext("2d").drawImage(bmp,0,0); bmp.close();
  return URL.createObjectURL(await new Promise(r=>c.toBlob(r,"image/png"))) };
async function swapLab(){ const N=window.BENCH_FAST?1:6, gap=window.BENCH_FAST?250:900, ids=M.map(m=>m.id), made=[], out=[];
  window.testPlay?.({code:"bench2",type:"casual",who:ids,room:"practice",at:"practice",nodes:{start:{L:[["ys","……","neutral"]],C:[]}}},()=>{});
  let raf=0, last=0, fr=[]; const f=t=>{ if(last) fr.push(t-last); last=t; raf=requestAnimationFrame(f) };
  try{ await wait(window.BENCH_FAST?1200:3000); const a=ids[0], b=ids[1], of=id=>imgOf(id).dataset.of||null, S2=["smile","neutral"].map(e=>spr(a,of(a),e));
    const small=[]; for(const u of S2){ const v=await shrink(u,Math.ceil(imgOf(a).clientHeight*devicePixelRatio*1.25)); if(v!==u) made.push(v); small.push(v) }
    const V4=[["現在",i=>setExpr(i%2?a:b,i%4<2?"smile":"neutral")],["只換亮度",i=>{ const id=i%2?a:b; setExpr(id,imgOf(id).dataset.ex) }],["只換圖",i=>swapExpr(imgOf(a),S2[i%2])],["只換圖・縮小",i=>swapExpr(imgOf(a),small[i%2])]];
    raf=requestAnimationFrame(f);
    for(const [n,go] of V4){ if(n==="只換圖"){ setExpr(a,"neutral"); await wait(gap) } const g=[]; for(let i=0;i<N;i++){ fr=[]; go(i); await wait(gap); g.push(Math.round(Math.max(0,...fr))) } g.sort((x,y)=>x-y); out.push({n,mid:g[g.length>>1],max:g[g.length-1]}) }
  }finally{ cancelAnimationFrame(raf); for(let i=0;i<20&&typeof D!=="undefined"&&D;i++){ document.querySelector("#vbox")?.click(); await wait(60) } await wait(300); document.querySelector("#testEnd")?.click(); setTimeout(()=>made.forEach(u=>URL.revokeObjectURL(u)),3000) }
  return out }

function devInfo(){ const n=navigator, s=screen; let boot=null;
  try{ const m=k=>performance.getEntriesByName(k)[0]?.startTime; const b=m("title-ready"); if(b) boot=+(b/1000).toFixed(1) }catch(e){}
  return {ua:n.userAgent,cores:n.hardwareConcurrency||null,mem:n.deviceMemory||null,screen:`${s.width}×${s.height}`,dpr:+(devicePixelRatio||1).toFixed(3),view:`${innerWidth}×${innerHeight}`,
    hz:null,native:isNative,ver:window.APP_VERSION||window.VERSION||document.querySelector('meta[name="build"]')?.content||null,boot} }

async function run(){ if(RUNNING) return; RUNNING=true; const ov=document.createElement("div"); ov.id="benchOv";
  ov.innerHTML=`<div class="bench-box"><small>效能自測</small><b id="benchNow">準備中…</b><p>大約 2 分鐘,請不要碰螢幕。跑完會出現結果卡。</p><div class="bench-bar"><i id="benchBar"></i></div></div>`;
  document.body.appendChild(ov); setPause("bench",true);
  const keepWX=window.WX_FORCE, rows=[]; let swap=null;
  try{ await wait(600);
    for(const [i,sc] of SCENES.entries()){ const nowEl=document.getElementById("benchNow"), bar=document.getElementById("benchBar");
      if(nowEl) nowEl.textContent=`${i+1}/${SCENES.length}・${sc.n}`; if(bar) bar.style.width=`${Math.round(i/SCENES.length*100)}%`;
      let stop=null, skip=false;
      try{ const r=await sc.start(); if(r==="skip") skip=true; else if(typeof r==="function") stop=r }catch(e){ window.logErr?.("效能自測",e); skip=true }
      ov.classList.add("dim"); const res=skip?null:await measure(window.BENCH_FAST?2:sc.sec,sc.now); ov.classList.remove("dim");   // BENCH_FAST:自動檢查用,每個畫面只量 2 秒
      try{ stop?.(); await sc.end?.() }catch(e){ window.logErr?.("效能自測",e) }
      rows.push({k:sc.k,n:sc.n,...(res||{skip:true})}); await wait(500) }
    { const e=document.getElementById("benchNow"); if(e) e.textContent="換表情比較"; ov.classList.add("dim"); try{ swap=await swapLab() }catch(e){ window.logErr?.("效能自測",e) } ov.classList.remove("dim") }
  }finally{ window.WX_FORCE=keepWX; try{ wxUpdate() }catch(e){} closeAll(); ov.remove(); setPause("bench",false); RUNNING=false }
  LAST={at:new Date().toISOString(),dev:devInfo(),rows,swap}; try{ localStorage.setItem("kpopGame.bench",JSON.stringify(LAST)) }catch(e){}
  showResult(LAST) }

const txtOf=R=>[`完美女團 效能自測 ${R.at.slice(0,16).replace("T"," ")}`,`裝置:${R.dev.screen} ・ 倍率 ${R.dev.dpr} ・ ${R.dev.cores||"?"} 核 ・ 記憶體 ${R.dev.mem||"?"} GB ・ ${R.dev.native?"App":"網頁"}${R.dev.boot?` ・ 開機到標題 ${R.dev.boot} 秒`:""}${R.dev.ver?` ・ 版本 ${R.dev.ver}`:""}`,
  ...R.rows.map(r=>r.skip?`${r.n}:沒有跑(缺素材)`:`${r.n}:平均 ${r.fps} 格/秒 ・ 最低 ${r.low} ・ 卡頓 ${r.jank} ・ 最長 ${r.max}ms ・ 長任務 ${r.lt}(${r.ltMs}ms)${r.at?.length?` ・ 卡在 ${r.at.map(a=>`${a[0]}秒(${a[1]}ms${a[2]?`「${a[2]}」`:""})`).join("、")}`:""}`),...(R.swap?.length?[`換表情比較(每次最長一格,中間值/最長):${R.swap.map(x=>`${x.n} ${x.mid}/${x.max}ms`).join(" ・ ")}`]:[]),`UA:${R.dev.ua}`].join("\n");
const col=v=>v>=55?"#9EF0B0":v>=40?"#FFE08A":"#FF9C9C";
function showResult(R){ document.getElementById("benchRes")?.remove(); const el=document.createElement("div"); el.id="benchRes"; el.className="bigev";
  el.innerHTML=`<div class="bg-veil"></div><div class="bigcard bench-card"><small>PERFORMANCE ・ ${esc(R.at.slice(0,10))}</small><h2>效能自測結果</h2>
    <p class="lead">${esc(R.dev.screen)} ・ 倍率 ${R.dev.dpr} ・ ${R.dev.cores||"?"} 核${R.dev.mem?` ・ ${R.dev.mem} GB`:""} ・ ${R.dev.native?"App":"網頁"}${R.dev.boot?` ・ 開機到標題 ${R.dev.boot} 秒`:""}${R.dev.ver?` ・ ${esc(R.dev.ver)}`:""}</p>
    <table class="bench-t"><tr><th>畫面</th><th>平均</th><th>最低</th><th>卡頓</th><th>最長</th><th>長任務</th></tr>
    ${R.rows.map(r=>r.skip?`<tr><td>${esc(r.n)}</td><td colspan="5">沒有跑(缺素材)</td></tr>`:`<tr><td>${esc(r.n)}</td><td style="color:${col(r.fps)}"><b>${r.fps}</b></td><td style="color:${col(r.low)}">${r.low}</td><td>${r.jank}</td><td>${r.max}ms</td><td>${r.lt}・${r.ltMs}ms</td></tr>`).join("")}</table>
    <p class="bench-n">格/秒:60 最順,40 以下看得出卡。截這一張圖,或按「複製結果」貼給大腦。</p>
    <div class="bench-btns"><button class="fbtn" id="benchCopy">複製結果</button><button class="fbtn pri cardOk">關閉</button></div></div>`;
  document.getElementById("stage").appendChild(el); setPause("card",true);
  el.querySelector("#benchCopy").onclick=async()=>toast2(await copyText(txtOf(R))?"已複製效能自測結果":"複製失敗:請截圖");
  el.querySelector(".cardOk").onclick=()=>{ el.remove(); setPause("card",false) } }
window.benchRun=()=>{ if(RUNNING) return; if(!confirm("一鍵效能自測:自動跑 6 個畫面,大約 2 分鐘,跑的時候請不要碰螢幕。\n不會影響存檔(遊戲時間暫停、對話用試玩、演唱會不結算)。開始嗎?")) return; try{ setDlg?.close() }catch(e){} setTimeout(run,300) };
window.benchLast=()=>LAST;
window.benchShow=()=>{ if(LAST) showResult(LAST); else toast2("還沒有跑過效能自測") };

/* ---- 一鍵匯出給大腦 ---- */
function saveSummary(){ const d=dateOf(S.day), st=S.stats||{};
  return {date:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`,day:S.day,slot:S.slot,min:Math.round(S.min||0),sandbox:!!window.SANDBOX,
    group:window.groupName?.()||null,debuted:S.day>=(window.DEBUT_DAY??366),
    members:Object.fromEntries(M.map(m=>{ const s=S.m[m.id]||{}; return [m.id,{name:m.n,stage:stageOf(m.id),xp:Math.round(s.xp||0),mood:Math.round(s.mood||0),stress:Math.round(s.stress||0),skill:Object.fromEntries(Object.entries(S.skill?.[m.id]||{}).map(([k,v])=>[k,Math.round(v*10)/10]))}] })),
    stats:{fans:Math.round(st.fans||0),wins:st.wins||0,winsByYear:st.winsByYear||{},awards:st.awards||[],records:st.rec||[]},
    promo:S.promo?{title:S.promo.title,start:S.promo.start,kind:S.promo.kind,wins:S.promo.wins||0,shows:S.promo.shows||0}:null,
    promoHist:(S.promoHist||[]).map(p=>({n:p.n,title:p.title,start:p.start,release:p.release,wins:p.wins})),concerts:(S.concerts||[]).map(c=>({title:c.title,day:c.day,venue:c.venue,grade:c.grade})),
    seen:Object.keys(S.seen||{}).length,flags:Object.keys(S.flags||{}).length,memories:Object.keys(S.memx||{}).length} }
async function exportAll(){ if(isNative){ alert("手機 App 不能存 ZIP。請在網頁版(電腦或手機的瀏覽器)按這個按鈕:登入同一個雲端帳號,資料是一樣的。"); return }
  if(!window.makeZip){ toast2("匯出失敗:找不到 ZIP 工具"); return }
  const enc=new TextEncoder(), files=[], put=(name,o)=>files.push({name,data:enc.encode(typeof o==="string"?o:JSON.stringify(o,null,1))}), note=[];
  const lib=window.libItems?.()||[]; put("內容庫.json",{app:"kpop-scripts",version:2,exportedAt:Date.now(),items:lib}); note.push(`內容庫:${lib.length} 個片段`);
  try{ const w=window.lookListJSON?.(); if(w){ put("衣櫃清單.json",w); note.push(`衣櫃:${w.count} 套`) } }catch(e){ window.logErr?.("匯出給大腦",e) }
  let ns=0, nc=0; for(const T of tracks()){ const safe=String(T.name||T.id||"未命名").replace(/[\\/:*?"<>|]/g,"");
    try{ const s=window.SONGS_API?.sheetOf?.(T); if(s){ put(`歌曲/製作單_${safe}.json`,s); ns++ } }catch(e){ window.logErr?.("匯出給大腦",e) }
    try{ if(T.dance){ const c=window.choreoSheetOf?.(T); if(c){ put(`歌曲/編舞單_${safe}.json`,c); nc++ } } }catch(e){ window.logErr?.("匯出給大腦",e) } }
  note.push(`製作單 ${ns} 首、編舞單 ${nc} 首`);
  let errs=[]; try{ errs=JSON.parse(localStorage.getItem("kpopGame.errlog")||"[]") }catch(e){} put("錯誤紀錄.json",errs); note.push(`錯誤紀錄 ${errs.length} 筆`);
  put("存檔摘要.json",saveSummary()); if(LAST){ put("效能自測.json",LAST); put("效能自測.txt",txtOf(LAST)); note.push("效能自測:有") }
  const d=new Date(), p=n=>String(n).padStart(2,"0"), stamp=`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}`;
  put("說明.txt",[`完美女團 給大腦的資料 ${stamp}`,...note,"","不含金鑰與雲端登入資料。直接把這個 ZIP 傳給大腦對話。"].join("\n"));
  const blob=window.makeZip(files), u=URL.createObjectURL(blob), a=document.createElement("a"); a.href=u; a.download=`完美女團_給大腦的資料_${stamp}.zip`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),6000); toast2(`已匯出:${note[0]}、${note[1]||""}`) }
window.exportForBrain=exportAll;
document.getElementById("benchBtn")&&(document.getElementById("benchBtn").onclick=()=>window.benchRun());
document.getElementById("brainExpBtn")&&(document.getElementById("brainExpBtn").onclick=()=>exportAll().catch(e=>{ window.logErr?.("匯出給大腦",e); toast2("匯出失敗") }));
})();
