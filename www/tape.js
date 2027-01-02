"use strict";
/* =====================================================================
   從頭,再一次(2027-01-02,使用者選「照做,先試第一段影片」;清單在 Claude Doc「從頭,再一次」)
   練習室角落有一台固定的相機。同一段副歌拍三次:第一次從頭跳到尾(2016/9/3)、出道前三天(2017/1/10)、一年後同一天(2018/1/10)。
   ・拍攝:那天 18:00~23:00,走進練習室或手機「行程」。先看她們寫在定位膠帶上的話,自己也寫一條,選一個人多看一眼,錄 8 秒。
     第一次被多看一眼的人,一年後會把代表寫的那一條撕起來唸。
   ・回看:只在練習室。切換日期會停在同一拍;「只看一個人」把三次的她並排。
   ・沒到場、有人生病、出國:她們自己拍,影片照樣看得到,不扣東西、不提醒。舊存檔過了日子的也一樣。
   ・不評分、沒有紅點、早上不通知;不放進展示櫃、獎盃牆、相簿。
   ・影片固定,不跟著練習多少或衣服改變。出道曲不是〈Chase〉,或那一段影片還沒有,就用照片(房間加立繪)代替。
   文字都在 tape_text.js。加影片:檔案放 assets/tape/,把檔名寫進 TAKE 的 film(1280×720、8 秒、自己帶聲音,五個人站的位置要和 CAM 一樣)。
   資料:S.tape={me:代表寫的那條, look:[三次多看了誰], by:[1 代表有到場], saw:看過幾段}
   ===================================================================== */
(()=>{
const T=window.TAPE_TEXT, IDS=["ys","tr","hy","he","hr"], K=[0,1,2], FROM=1080, TO=1380, CHASE="tmvdsymiw0", LEN=8;
/* 開拍前看的是全身(膠帶貼在腳邊的地上)。錄下來的是膝上的鏡頭,臉才看得清楚;五個人的位置和影片的定位圖一樣(雲端 成長看得見_20270102/工具/key.py) */
const FX={ys:[15.5,92.5,-3],tr:[31.2,85.5,2],he:[50.2,93.5,-1.5],hy:[68.8,85.5,2.5],hr:[84.2,92.5,-2]};   // 全身:腳下的位置(%)和膠帶的斜度
const CAM={ys:[15.1,6.5,114.5],tr:[32.7,10.9,105.4],he:[50,6.1,115.6],hy:[67.3,10.9,104.2],hr:[84.9,7.2,114.9]};   // 鏡頭:中心、頭頂、身高(%)
const err=e=>window.logErr?.("練習室的相機",e), X=()=>{ const o=S.tape=S.tape||{}; o.look=o.look||[]; o.by=o.by||[]; return o };
const shot=k=>S.day>T.TAKE[k].day||S.day===T.TAKE[k].day&&(!!S.tape?.by?.[k]||S.min>=TO);
const shots=()=>K.filter(shot), today=()=>K.find(k=>T.TAKE[k].day===S.day&&!shot(k))??null;
const away=()=>window.occAway?.()?["they"]:IDS.filter(id=>window.sickIs?.(id)||window.soloToday?.(id));
const live=()=>today()!=null&&S.min>=FROM&&S.min<TO&&!away().length;
/* 出道那張專輯的主打(還沒出道就看企劃室現在的);影片只對得上〈Chase〉 */
function song(){ try{ const a=window.SONGS_API?.albums?.()?.[0], t=a?.tracks?.find(x=>x.id===a.title)||a?.tracks?.find(x=>!x.inst); return t?{id:t.id,n:t.name||""}:{id:CHASE,n:"Chase"} }catch(e){ err(e); return {id:CHASE,n:"Chase"} } }
const filmOf=k=>song().id===CHASE&&T.TAKE[k].film?"assets/tape/"+T.TAKE[k].film:"";

/* ---------- 入口:練習室的選單、手機「行程」(只有當天) ---------- */
const inRoom=()=>typeof V!=="undefined"&&V&&!V.test&&!V.mile&&!V.act&&V.pid==="practice";
{ const a=window.dormOpts, b=window.dormBind;
  window.dormOpts=()=>{ let s=a?.()||""; try{ if(inRoom()){ const again=V.scene?.tp!=null;
      if(live()&&(!V.scene||again)) s+=`<button class="vopt" data-tape="shoot">${again?"接著拍":T.TAKE[today()].t==="第一次"?"從頭跳到尾,錄一次":"同一段副歌,再拍一次"}<small>五個人都在・約 30 分鐘</small></button>`;
      if(!V.scene&&shots().length){ const n=shots().length-(S.tape?.saw||0); s+=`<button class="vopt" data-tape="view">角落的相機<small>${n>0?`有新的一段:${T.TAKE[shots().at(-1)].t}`:`同一段副歌,拍了 ${shots().length} 次`}</small></button>` } } }catch(e){ err(e) } return s };
  window.dormBind=()=>{ b?.(); const x=$("#vopts [data-tape=shoot]"), y=$("#vopts [data-tape=view]"); if(x) x.onclick=()=>{ if(V.scene?.tp!=null) setup(V.scene.tp); else { leave(); shoot() } }; if(y) y.onclick=()=>view() } }
{ const it=window.promoItin; window.promoItin=()=>{ const b=it?.()||null; try{ const k=today(); if(k==null||S.min>=TO) return b; const A=away(), on=live();
    const r={t:"18:00",n:k?"練習室・同一段副歌,再拍一次":"練習室・第一次從頭跳到尾",sub:A.length?"今天有人不在,她們改天自己拍":"五個人約好了",st:on?"now":"",go:"tp:shoot",btn:A.length?{t:"改天",off:1}:on?{t:"過去看看"}:{t:"晚上開始",off:1}};
    return b?{...b,rows:[...b.rows,r]}:{head:"練習室",rows:[r]} }catch(e){ err(e); return b } } }
{ const g=window.promoGo; window.promoGo=k=>{ if(k!=="tp:shoot") return g?.(k); try{ window.closePhone?.(); shoot() }catch(e){ err(e) } } }

/* ---------- 拍攝 ---------- */
function shoot(){ if(!live()){ toast2("晚上 6 點到 11 點,五個人都在的時候可以拍"); return } if(typeof V!=="undefined"&&V){ toast2("先離開這個房間,再過去"); return }
  const k=today(), A=T.TAKE[k];
  window.visitScene?.("practice",{tp:k,who:["ys","tr","he","hy","hr"],n:"練習室",sub:`${A.d} ${A.t}`,bg:`assets/bg/${A.bg}.webp`,sn:{code:`tape-${k}`,type:"promo",who:IDS,member:"hy",sc:A.sc,nodes:{start:{L:A.L,C:[]}}},done:()=>setup(k)}) }
/* 拍好以後:大家一起看的幾句 → 被多看一眼的人 → 一年後那條膠帶 */
function after(k,id){ const A=T.TAKE[k], o=X(), first=k===2&&o.me&&o.by[0]?o.look[0]:null, L=[...A.end];
  if(id&&id!==first) L.push(["",`(收東西的時候,${byId(id).n}走到你旁邊。)`],...A.look[id]);
  if(first){ const F=T.FOUND[first]; L.push(["",`(最後,${byId(first).n}蹲下來,從腳架旁邊慢慢撕起一條膠帶。)`],F[0],["@","tape:1"],["",`(她唸了出來。)「${o.me}」`],...F.slice(1)) }
  const C=first?T.C.map((t,i)=>({t,s:i?"鼓勵":"陪著",to:first,g:2,r:[T.R[first][i]]})):[];
  play({code:`tape-${k}-end`,type:"promo",who:IDS,member:first||id||"ys",nodes:{start:{L,C}}},()=>{ slip(""); for(const m of IDS) S.m[m].mood=clamp(S.m[m].mood+3,0,100); if(id) window.applyGain?.(id,{s:"陪著",g:1,to:id},(i,t)=>fx(i,t));
    window.spendTime?.(30,"一起拍練習影片"); save(true); menu() },"") }
/* 代表寫的那條,演到的時候放在畫面上 */
function slip(t){ $("#tpSlip")?.remove(); if(!t) return; const e=document.createElement("div"); e.id="tpSlip"; e.innerHTML=`<small>${T.TAKE[0].d} 你寫的</small><b class="hw-me">${esc(t)}</b>`; $("#visit").appendChild(e);
  const v=$("#visit"), ob=new MutationObserver(()=>{ if(!v.classList.contains("on")){ ob.disconnect(); e.remove() } }); ob.observe(v,{attributes:true,attributeFilter:["class"]}) }
window.tapeDir=()=>slip(X().me);

/* ============================== 畫面 ============================== */
let W=null;   // {el, raf, end}
const vol=()=>{ let c={}; try{ c=JSON.parse(localStorage.getItem("kpopGame.audio")||"{}") }catch(e){} const g=v=>(Math.max(0,Math.min(100,v))/100)**2; return g(c.master??90)*g(c.music??70) };
function shut(){ if(!W) return; const w=W; W=null; cancelAnimationFrame(w.raf); w.el.querySelectorAll("video").forEach(v=>{ v.pause(); v.removeAttribute("src"); v.load() }); w.el.remove(); setPause("tape",false) }
window.tapeBack=()=>{ if(!W) return false; const f=W.back; if(f) f(); else { shut(); if(V&&!D) menu() } return true };
function win(cls,label){ shut(); const el=document.createElement("section"); el.className="tpw "+cls; el.setAttribute("role","dialog"); el.setAttribute("aria-label",label); $("#stage").appendChild(el); setPause("tape",true); return W={el,raf:0,back:null} }
/* 沒有影片的那一段:同一個房間,五個人站在同一個位置的照片 */
const pic=(k,css)=>`<div class="tp-still" style="background-image:url(assets/bg/${T.TAKE[k].bg}.webp)">${["tr","hy","ys","hr","he"].map(id=>`<img src="${spr(id,null,["neutral","serious","smile"][k])}" alt="" style="${css(id)}">`).join("")}</div>`;
const still=k=>pic(k,id=>`left:${CAM[id][0]}%;top:${CAM[id][1]}%;height:${CAM[id][2]}%`), full=k=>pic(k,id=>`left:${FX[id][0]}%;bottom:${101.5-FX[id][1]}%;height:${FX[id][1]>90?66:59}%`);
const media=k=>{ const f=filmOf(k); return f?`<video data-k="${k}" src="${f}" playsinline preload="auto" muted></video>`:still(k) };
/* floor:貼在地上。沒有 floor:拍完以後,貼在螢幕下緣 */
const mine=(k,st="")=>X().me?`<span class="tp-tape me w${k} hw-me" style="--c:#3F6FA8;${st}">${esc(X().me)}</span>`:"";
const tapes=(k,floor)=>IDS.map(id=>`<span class="tp-tape w${k} hw-${id}" style="left:${(floor?FX:CAM)[id][0]}%;top:${floor?FX[id][1]:95}%;--r:${FX[id][2]*(floor?1:.5)}deg;--c:${byId(id).c}">${esc(T.TAPE[id])}</span>`).join("")+(floor?mine(k,"left:67%;top:99%;--r:.6deg"):"");
const head=k=>`<div class="tp-rec"><i></i><b>${T.TAKE[k].t}</b><small>${T.TAKE[k].d}</small></div><span class="tp-cn" aria-hidden="true"></span>`;

/* 開拍前:寫膠帶、選多看誰一眼 */
function setup(k){ const o=X(), w=win("set","開拍前"), el=w.el; let step=o.me?2:1;
  const draw=()=>{ el.innerHTML=`<div class="tp-fr">${full(k)}${tapes(k,1)}${head(k)}</div><div class="tp-bar"></div><button class="tp-x" aria-label="先離開">✕</button>`; const B=el.querySelector(".tp-bar");
    if(step===1){ B.innerHTML=`<p>她們各寫了一件想改的事。<br>你也寫一條,貼在腳架旁邊。</p><div class="tp-me">${T.ME.map((t,i)=>`<button data-m="${i}" class="hw-me">${esc(t)}</button>`).join("")}<form><input maxlength="16" placeholder="自己寫(16 個字以內)" aria-label="自己寫一條"><button>貼上</button></form></div>`;
      const put=t=>{ t=t.trim().slice(0,16); if(!t) return; o.me=t; window.sfx?.("tap"); step=2; save(true); draw() };
      B.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>put(T.ME[+b.dataset.m])); B.querySelector("form").onsubmit=e=>{ e.preventDefault(); put(B.querySelector("input").value) } }
    else { B.innerHTML=`<p>要開始錄了。<br>這一次,你多看誰一眼?</p><div class="tp-who">${IDS.map(id=>`<button data-id="${id}"><span class="pface" style="--c:${byId(id).c};background-image:url(${spr(id,null,"smile")})"></span>${byId(id).n}</button>`).join("")}</div>`;
      B.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>roll(k,b.dataset.id)) }
    el.querySelector(".tp-x").onclick=()=>window.tapeBack() };
  draw() }
/* 錄 8 秒:只有畫面、紅點、時間 */
function roll(k,id){ const o=X(); o.by[k]=1; o.look[k]=id; o.saw=Math.max(o.saw||0,k+1); save(true); const w=win("rec","錄影中"), el=w.el;
  el.innerHTML=`<div class="tp-fr">${media(k)}${head(k)}<span class="tp-tm">0:00</span></div><button class="tp-skip">略過</button>`; const v=el.querySelector("video"); let over=false;
  const done=()=>{ if(over) return; over=true; shut(); if(typeof V!=="undefined"&&V) after(k,id) }; w.back=done; el.querySelector(".tp-skip").onclick=done; window.sfx?.("shutter");
  const t0=performance.now(), tick=()=>{ if(W!==w) return; const t=v?v.currentTime:(performance.now()-t0)/1000; el.querySelector(".tp-tm").textContent="0:0"+Math.min(LEN,Math.floor(t)); if(!v&&t>=3.5) return done(); w.raf=requestAnimationFrame(tick) };
  if(v){ v.muted=false; v.volume=vol(); v.onended=done; v.onerror=()=>{ if(W===w){ err(new Error("影片載入失敗:"+T.TAKE[k].film)); done() } }; v.play().catch(e=>{ if(e.name==="NotAllowedError"){ v.muted=true; v.play().catch(done) } }) } tick() }

/* 回看 */
function view(one){ const S0=shots(); if(!S0.length) return; const o=X(); let k=S0.at(-1), who=one||null; if((o.saw||0)<S0.length){ o.saw=S0.length; if(V?.snap&&V.talked.size===0){ const s=JSON.parse(V.snap); s.tape=S.tape; V.snap=JSON.stringify(s) } save(true) }
  const w=win("view","角落的相機"), el=w.el; let t=0, play_=true;
  const vids=()=>[...el.querySelectorAll("video")], lead=()=>who?vids()[0]:vids().find(v=>+v.dataset.k===k);
  const sound=()=>{ const m=lead(); vids().forEach(v=>{ v.muted=v!==m; v.volume=vol() }) };
  const go=()=>{ sound(); vids().forEach(v=>{ const on=play_&&(who||v===lead()); if(!on){ if(!v.paused) v.pause() } else if(v.paused) v.play().catch(e=>{ if(e.name==="NotAllowedError"){ v.muted=true; v.play().catch(()=>{}) } }) }) };
  const seek=x=>{ t=x; vids().forEach(v=>{ v.currentTime=x }) };
  const wire_=()=>vids().forEach(v=>{ v.onerror=()=>{ if(W!==w||!v.isConnected) return; err(new Error("影片載入失敗:"+v.getAttribute("src"))); const d=document.createElement("div"); d.innerHTML=still(+v.dataset.k); v.replaceWith(d.firstChild) }; v.onloadedmetadata=()=>{ if(t>.05) v.currentTime=t }; v.onended=()=>{ if(v===lead()){ seek(0); go() } } });
  const swap=n=>{ const a=lead(), x=a?a.currentTime:t; k=n; t=x; const b=lead(); if(b){ b.currentTime=x } mark(); go() };
  const mark=()=>{ el.querySelectorAll(".tp-ly").forEach(x=>x.classList.toggle("on",+x.dataset.l===k)); el.querySelectorAll("[data-d]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.d===k)); const p=el.querySelector(".tp-play"); if(p){ p.textContent=play_?"暫停":"播放"; p.hidden=!lead() } el.querySelector(".tp-pg").hidden=!lead() };
  const draw=()=>{ const nm=song().n, foot=`<div class="tp-pg"><i></i></div><button class="tp-x" aria-label="離開">✕</button>`;
    if(who){ el.classList.add("solo"); el.innerHTML=`<div class="tp-cols">${K.map(i=>`<div class="tp-col${shot(i)?"":" no"}">${shot(i)?`<div class="tp-crop" style="--x:${-CAM[who][0]}%">${media(i)}</div><header><b>${T.TAKE[i].t}</b><small>${T.TAKE[i].d}</small></header><p>${esc(T.SAY[who][i])}</p>`:`<header><b>${T.TAKE[i].t}</b><small>${T.TAKE[i].d}</small></header><p>還沒拍</p>`}</div>`).join("")}</div>
        <div class="tp-bar"><button class="tp-b" data-all>看全部的人</button><div class="tp-seg">${IDS.map(id=>`<button data-w="${id}" aria-pressed="${id===who}" style="--c:${byId(id).c}">${byId(id).n}</button>`).join("")}</div><button class="tp-b tp-play"></button></div>${foot}`;
      el.querySelector("[data-all]").onclick=()=>{ who=null; redraw() }; el.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ who=b.dataset.w; redraw() }) }
    else { el.classList.remove("solo"); el.innerHTML=`<div class="tp-fr">${S0.map(i=>`<div class="tp-ly" data-l="${i}">${media(i)}${tapes(i)}</div>`).join("")}</div>
        <div class="tp-bar"><span class="tp-sg">〈${esc(nm)}〉副歌${mine(k)}</span><div class="tp-seg">${K.map(i=>`<button data-d="${i}"${shot(i)?"":" disabled"}><b>${T.TAKE[i].t}</b><small>${shot(i)?T.TAKE[i].d:"還沒拍"}</small></button>`).join("")}</div><button class="tp-b tp-play"></button><button class="tp-b" data-one>只看一個人</button></div>${foot}`;
      el.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ if(+b.dataset.d!==k) swap(+b.dataset.d) }); el.querySelector("[data-one]").onclick=()=>{ who=(X().look||[]).filter(Boolean).at(-1)||"ys"; redraw() } }
    el.querySelector(".tp-x").onclick=()=>window.tapeBack(); el.querySelector(".tp-play").onclick=()=>{ play_=!play_; mark(); go() }; wire_(); mark() };
  const redraw=()=>{ const a=lead(); if(a) t=a.currentTime; draw(); go() };
  const tick=()=>{ if(W!==w) return; const m=lead(); if(m){ t=m.currentTime; el.querySelector(".tp-pg i").style.scale=`${Math.min(1,t/(m.duration||LEN))} 1`; if(who&&play_&&!m.seeking) for(const v of vids()) if(v!==m&&!v.seeking&&v.readyState>1&&Math.abs(v.currentTime-t)>.12) v.currentTime=t } w.raf=requestAnimationFrame(tick) };
  draw(); go(); tick() }
window.TAPE={shot,shots,today,live,song,filmOf,shoot,setup,roll,view,after,X,state:()=>W&&({cls:W.el.className,v:[...W.el.querySelectorAll("video")].map(v=>({k:+v.dataset.k,t:v.currentTime,p:v.paused,m:v.muted,rs:v.readyState}))})};
})();
