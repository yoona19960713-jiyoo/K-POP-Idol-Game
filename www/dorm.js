"use strict";
/* =====================================================================
   宿舍會留下東西(2027-01-02,玩法點子第 1 組;使用者 1/2 09:04「可以,我們開始著手」)
   ① 冰箱上的便條:宿舍廚房。成員照當天的狀態貼便條(月評前一天、下雨、宣傳期、昨天一起做過的事…),
      代表可以回一句,隔天她會在同一張底下接著寫;一天也可以自己貼一張,隔天有人回。
   ② 展示櫃:宿舍客廳。存檔裡真的發生過的事會留下一樣東西(第一座獎盃、咬痕筆、第一場演唱會的票…),
      點開有她們的幾句話,過了一季、一年再看,說的話不一樣;她是戀人時多一句。代表可以挑兩樣放在最上面。
      舊存檔:已經發生過的會照原本的日子補齊。
   ③ 她們照顧代表:23:00 以後還待在公司或製作中心,連著兩晚以上,她們會發現(留晚餐、送飲料、傳訊息、整理桌子、來接人)。
   三樣都不扣分、不會錯過什麼、也沒有責備;文字都在 dorm_text.js,要加內容改那裡就好。
   資料:S.dorm={ notes:[{i:便條代號, d:貼上那天, w?,t?(代表貼的、照顧後的), r:回了哪一句, rd:哪天回的, a:她哪天接著寫的, v:看過}],
        q:[{i,s}] 晚一點才貼的, seen:{代號:哪天用過}, lastW:上一張是誰, mine:哪天貼過自己的,
        obj:{物件:{d:發生那天, s:看過第幾段話, l:看過戀人那句}}, pin:[放最上面的兩樣], late:{n:連著幾晚, d:最後一晚}, care:{id,d,done}, careAt:{成員:哪天} }
   「團內傳統」之後要接的話:在 dorm_text.js 的 OBJ 加一樣、在這裡的 WHEN_OBJ 寫哪天發生就會出現在展示櫃。
   ===================================================================== */
(()=>{
const T=window.DORM_TEXT, IDS=["ys","tr","hy","he","hr"], ART=k=>`assets/dorm/${k}.webp`;
const MAXN=5, KEEP=5, CD=45, MAXPIN=2, DEB=()=>window.DEBUT_DAY??366;
const NOTE=Object.fromEntries(T.NOTES.map(n=>[n.id,n]));
const err=e=>window.logErr?.("宿舍痕跡",e), at=k=>S.flagAt?.[k]??null, mile=k=>{ const d=window.mileDays?.[k]??0; return S.mile?.[k]!=null&&S.day>=d?Math.max(S.mile[k],d):null };   // 舊存檔有些里程碑只記成 0:用那天的日期
const STG=["戒備","信任","夥伴","心動","戀人","親密","多人親密"], lvOf=id=>Math.max(0,STG.indexOf(stageOf(id)));
const isB=id=>lvOf(id)>=2, lover=id=>lvOf(id)>=4;
const tripOn=()=>(S.trips||[]).some(t=>!t.off&&S.day>=t.from&&S.day<=t.to);
/* 今天她在宿舍嗎:生病照樣在;過節回家、海外行程那幾天不在 */
const home=id=>{ if(tripOn()) return false; const h=window.mileHolidayOf?.(S.day); return !h||!h.stay?.length||h.stay.includes(id) };

/* ---------- 什麼時候貼 ---------- */
const mo=()=>dateOf(S.day).getMonth()+1, wx=()=>typeof wxNow==="function"?wxNow():"clear", left=(d=S.day)=>DEB()-d;
const WHEN={
  eve:()=>!!window.evalOn?.(S.day+1), evald:()=>!!window.evalOn?.(S.day), rain:()=>wx()==="rain",
  hot:()=>mo()>=6&&mo()<=8, cold:()=>mo()===12||mo()<=2, tang:()=>mo()>=11||mo()<=2, sun:()=>dateOf(S.day).getDay()===0&&!window.promoActive?.(),
  stress:n=>(S.m[n.w]?.stress||0)>=65, missed:n=>(window.missLevel?.(n.w)||0)>=1, d30:()=>left()>=1&&left()<=30,
  promo:()=>!!window.promoActive?.(), win:()=>S.wonDay!=null&&S.wonDay===S.day-1, cbprep:()=>S.comeback!=null&&!window.promoActive?.()&&S.comeback-S.day>0&&S.comeback-S.day<=21,
  sick2:n=>S.sick?.id===n.w&&S.sick.day===S.day-1&&!window.sickIs?.(n.w), late:()=>X().late.d===S.day-1,
  act:(n,k)=>(S.actLog||[]).some(a=>a.d===S.day-1&&a.k===k&&(a.all||a.id===n.w)) };
const fits=n=>{ if(!n.when) return true; const [k,v]=n.when.split(":"); try{ return !!WHEN[k]?.(n,v) }catch(e){ return false } };
const bandOk=n=>!n.b||(n.b==="B")===isB(n.w);

/* ---------- 資料 ---------- */
let INIT=false;
function X(){ let o=S.dorm; if(!o){ INIT=true; o=S.dorm={notes:[],q:[],seen:{},obj:{},pin:[],late:{n:0,d:-9},care:null,careAt:{}};
    const r=rng(seedOf(S.day,"dorm0")); for(let i=0;i<3;i++){ const n=pick(r,i===0?x=>!!x.k&&!x.when&&!x.sl:x=>!x.when&&!x.sl); if(n) put(n.id) } sync(false); has().sort((a,b)=>o.obj[b].d-o.obj[a].d).slice(3).forEach(k=>{ o.obj[k].s=ageOf(k); if(loveOf(k)) o.obj[k].l=1 }) }   // 舊存檔一次補很多樣:只有最近三樣標成有新的話
  return o }
const X0=()=>S.dorm;
function put(i,extra){ const o=S.dorm; o.notes.push({i,d:S.day,...extra}); if(NOTE[i]){ o.seen[i]=S.day; o.lastW=NOTE[i].w } trim() }
function trim(){ const o=S.dorm, wait=x=>x.r!=null&&x.a==null||x.a!=null&&!x.v;   // 等她回的、她回了還沒看的先留著
  o.notes=o.notes.filter(x=>wait(x)&&S.day-x.d<14||S.day-Math.max(x.d,x.a??-1)<KEEP);
  while(o.notes.length>MAXN){ const k=o.notes.findIndex(x=>!wait(x)); o.notes.splice(k<0?0:k,1) } }
function pick(r,f){ const o=S.dorm, here=n=>home(n.w)&&bandOk(n)&&fits(n)&&!o.notes.some(x=>x.i===n.id)&&!(o.q||[]).some(x=>x.i===n.id)&&(!f||f(n));
  let L=T.NOTES.filter(n=>here(n)&&(o.seen[n.id]==null||S.day-o.seen[n.id]>=CD)); if(!L.length) L=T.NOTES.filter(n=>here(n)&&S.day-o.seen[n.id]>=18);   // 新的都貼過了:隔得比較久的再出現
  if(!L.length) return null;
  const other=L.filter(n=>n.w!==o.lastW); if(other.length) L=other; const fresh=L.filter(n=>o.seen[n.id]==null); if(fresh.length) L=fresh;
  const w=n=>n.when?(n.when==="late"?8:n.when.startsWith("act")||["win","sick2","missed"].includes(n.when)?7:4):1; let k=r()*L.reduce((a,n)=>a+w(n),0);
  for(const n of L) if((k-=w(n))<=0) return n; return L[L.length-1] }

/* ---------- 每天早上 ---------- */
function onDay(){ const o=X(), r=rng(seedOf(S.day,"dorm"));
  for(const x of o.notes) if(x.r!=null&&x.a==null&&x.rd<S.day){ x.a=S.day; x.v=0 }
  trim(); for(const x of o.q||[]) if(x.i==="x"&&x.d<=S.day) put("x",{w:x.w,t:x.t}); o.q=(o.q||[]).filter(x=>x.d===S.day&&x.i!=="x"||x.d>S.day);
  const n1=r()<.72?pick(r):null; if(n1) lay(n1);
  if(r()<(n1?.when?.length?.25:.18)){ const n2=pick(r,n=>!n1||n.id!==n1.id&&n.w!==n1.w); if(n2) lay(n2) }
  care(r); sync(true); }
const lay=n=>{ if(n.sl){ S.dorm.q=S.dorm.q||[]; S.dorm.q.push({i:n.id,s:n.sl,d:S.day}) } else put(n.id) };
window.dormOnSlot=()=>{ try{ if(!X0()) return; const o=X(); const due=(o.q||[]).filter(x=>x.d===S.day&&S.slot>=x.s); if(due.length){ o.q=o.q.filter(x=>!due.includes(x)); for(const x of due) if(NOTE[x.i]) put(x.i) }
  const c=careNow(); if(c&&c.id==="he"&&S.slot===3&&!c.told){ c.told=1; window.phoneSay?.("he",[["he",isB("he")?"今天回宿舍一趟。桌上有東西。":"代表,晚上有空來宿舍一下嗎?桌上有東西。","smile"]]); window.toastDay?.("夏恩傳了訊息:宿舍的桌上有東西") } }catch(e){ err(e) } };

/* ---------- ② 展示櫃 ---------- */
const first=(f)=>{ const L=(S.actLog||[]).filter(f); return L.length?L[0].d:null };
const WHEN_OBJ={
  mug:()=>0, tangerine:()=>S.day>=4?4:null, pen:()=>at("heBarThreeDone"), metronome:()=>at("ysCountDone"), bell:()=>at("hrSoftDone"), shoes:()=>at("hySayDone"), lyric:()=>at("trLineDone"),
  board:()=>first(a=>a.k==="boardgame"&&a.all), sign:()=>S.groupName?mile("group_name"):null, photo:()=>mile("concept_shoot"),
  score:()=>S.debuted&&mile("first_eval")!=null?DEB()+1:null, album:()=>S.debuted&&S.day>DEB()?DEB():null,
  trophy:()=>{ if(!S.stats?.firstWin) return null; const d=S.cgEx?.g_firstwin??S.wonDay??S.day; return S.day>d?d:null },
  letters:()=>{ const L=S.fanc?.let?.read||[]; return L.length>=3?L[2].day??S.day:null },
  ticket:()=>{ const c=(S.concerts||[])[0]; return c&&c.day!=null&&S.day>c.day?c.day:null },
  grand:()=>{ if(!(S.stats?.awards||[]).some(a=>(a.got||[]).some(g=>g.includes("大賞")))) return null; const d=S.cgEx?.g_daesang??S.day; return S.day>d?d:null } };
function sync(tell){ const o=S.dorm, add=[];
  for(const k of Object.keys(T.OBJ)){ if(o.obj[k]) continue; let d=null; try{ d=WHEN_OBJ[k]?.() }catch(e){ err(e) } if(d==null||d>S.day) continue; o.obj[k]={d}; add.push(k) }
  if(tell&&add.length) window.todayTell?.("box"); return add }
window.dormSync=()=>{ try{ X(); return sync(false) }catch(e){ err(e) } };
const ageOf=k=>{ const a=S.day-(S.dorm.obj[k]?.d??S.day); return a<60?0:a<300?1:2 };
const loveOf=k=>{ const x=T.OBJ[k]; return x.lv&&(!x.lf||at(x.lf)!=null)&&lover(x.lv[0]) };
const objNew=k=>{ const o=S.dorm.obj[k]; return o.s==null||ageOf(k)>o.s||(loveOf(k)&&!o.l) };
const has=()=>Object.keys(T.OBJ).filter(k=>S.dorm.obj[k]);
/* 物件上面疊的字和照片:簽名板、合照、專輯封面、票根 */
function face(k){
  if(k==="sign") return `<span class="dm-sign">${IDS.map(id=>`<i class="hw-${id}" style="color:${byId(id).c}">${byId(id).n}</i>`).join("")}<b>${esc(S.groupName||"")}</b></span>`;
  if(k==="photo") return `<span class="dm-photo" style="background-image:url(assets/bg/photo_day.webp)">${["tr","ys","hr","hy","he"].map((id,i)=>`<img src="${spr(id,null,"laugh")}" alt="" style="--i:${i}">`).join("")}</span>`;
  if(k==="album"){ const u=window.coverHas?.(1)&&window.coverURL?.(1); return u?`<span class="dm-cov" style="background-image:url(${u})"></span>`:`<span class="dm-cov nm"><b>${esc(S.groupName||"完美女團")}</b><small>1st</small></span>` }
  if(k==="song") return window.worksSheet?.(window.echoFirst?.(),"fr")||"";   // 裱起來的歌詞(works_echo.js)
  if(k==="ticket"){ const c=(S.concerts||[])[0]; return `<span class="dm-tick"><b>${esc(c?.title||"CONCERT")}</b><small>${c?.day!=null?fd(c.day):""}</small></span>` }
  return "" }
const fd=d=>{ const x=dateOf(d); return `${x.getFullYear()}.${x.getMonth()+1}.${x.getDate()}` };
const H={mug:52,tangerine:60,pen:62,metronome:86,shoes:58,lyric:56,bell:66,board:56,score:76,trophy:88,grand:96,album:64,letters:62,ticket:56,frame:62,sign:72};   // 在層板上的高度(佔一層的 %)
const thing=k=>{ const p=T.OBJ[k].pic; return `<span class="dm-th t-${p}" style="--h:${H[p]||60}%"><img src="${ART(p)}" alt="">${face(k)}</span>` };
/* 最上面兩樣:代表挑的;沒挑就放最近得到的 */
function tops(){ const L=has(), pin=(S.dorm.pin||[]).filter(k=>L.includes(k)); if(pin.length) return pin;
  return [...L].sort((a,b)=>S.dorm.obj[b].d-S.dorm.obj[a].d).slice(0,MAXPIN) }

/* ---------- 房間裡疊上去的東西(冰箱上的便條、客廳的展示櫃、桌上的晚餐、辦公桌) ---------- */
const BGR=[1920,1080];
const canLook=pid=>V&&!V.test&&!V.mile&&!V.scene&&!V.act&&V.pid===pid;
function layer(){ $("#dmVd")?.remove(); if(!V||V.test||V.mile||V.scene||V.act) return; const pid=V.sceneAt||V.pid; if(!["kitchen","living"].includes(pid)||!X()) return;
  const el=document.createElement("div"); el.id="dmVd"; el.className="dm-vd";
  if(pid==="kitchen") el.innerHTML=S.dorm.notes.slice(-MAXN).map((x,i)=>`<i class="dm-mini p-${paperOf(x)}${isNew(x)?" nw":""}" style="left:${[75.6,78.6,81.9,76.3,79.6,82.6][i]}%;top:${[17,13.5,17.5,26.5,24,28][i]}%;rotate:${[-4,3,-2,5,-3,2][i]}deg"></i>`).join("")
    +(dinner()?`<img class="dm-tray" src="${ART("tray")}" alt="">`:"");
  else { const t=tops(), L=has().filter(k=>!t.includes(k)).sort((a,b)=>S.dorm.obj[b].d-S.dorm.obj[a].d);
    el.innerHTML=`<div class="dm-cab">${cab(t,L.slice(0,4),L.slice(4,8),false)}</div>` }
  $("#vbg").after(el) }
const cab=(a,b,c,btn)=>{ const cell=k=>btn?`<button class="dm-cell${objNew(k)?" nw":""}" data-k="${k}" aria-label="${T.OBJ[k].t}">${thing(k)}</button>`:`<span class="dm-cell">${thing(k)}</span>`;
  return `<img class="dm-wood" src="${ART("cabinet")}" alt=""><div class="dm-row top">${a.map(cell).join("")}</div><div class="dm-row r1">${b.map(cell).join("")}</div><div class="dm-row r2">${c.map(cell).join("")}</div>` };

/* ---------- 房間選單裡的入口、剖面圖上的小標 ---------- */
const isNew=x=>!x.v;
/* 「今天有什麼新鮮事」(today.js):今天新貼的、今天被回的,還沒看過的那張是誰寫的 */
window.dormNews=()=>{ const L=X0()?.notes||[], n=[...L].reverse().find(x=>x.d===S.day&&isNew(x)&&x.w!=="me"), b=L.find(x=>x.a===S.day&&isNew(x)); return {note:n?whoOf(n):null,back:b?b.w==="me"?T.MINE[b.m]?.[1]:whoOf(b):null} };
window.dormOpts=()=>{ try{ if(canLook("kitchen")){ const n=(X(),S.dorm.notes.filter(isNew).length);
      return (dinner()?`<button class="vopt dm" data-dorm="dinner">桌上的晚餐<small>有人留給你的</small></button>`:"")+`<button class="vopt dm" data-dorm="note">冰箱便條<small>${n?`新的 ${n} 張`:S.dorm.notes.length?`貼著 ${S.dorm.notes.length} 張`:"也可以自己貼一張"}</small></button>` }
    if(canLook("living")){ X(); sync(false); const n=has().filter(objNew).length; return `<button class="vopt dm" data-dorm="case">展示櫃<small>${n?`有 ${n} 樣想跟你說的`:`${has().length} 樣東西`}</small></button>` } }catch(e){ err(e) } return "" };
window.dormBind=()=>{ layer(); $("#vopts").querySelectorAll("[data-dorm]").forEach(b=>b.onclick=()=>({note:openFridge,case:openCase,dinner:playDinner})[b.dataset.dorm]()) };
window.dormTag=pid=>{ try{ if(pid!=="kitchen"&&pid!=="living"||!S.m||window.cineBusy?.()) return ""; X(); const n=pid==="kitchen"?S.dorm.notes.filter(isNew).length+(dinner()?1:0):has().filter(objNew).length;
  return n?pid==="kitchen"?`<span class="dm-tag">${dinner()?"桌上有留給你的晚餐":"有新便條"}</span>`:`<span class="dm-tag dot" role="img" aria-label="展示櫃有新東西"></span>`:"" }catch(e){ err(e); return "" } };
/* 在面板裡改的東西,就算等一下按「返回」(整份存檔退回去)也要留著 */
function keep(done){ if(done&&V){ V.talked.add("dorm"); setBack() }   // 回了便條算有做事:右上角變成「離開」
  if(V?.snap&&V.talked.size===0){ const o=JSON.parse(V.snap); o.dorm=S.dorm; V.snap=JSON.stringify(o) } save(true) }

/* ---------- 面板外殼 ---------- */
function room(id,title,sub,bg,cls){ document.getElementById(id)?.remove(); const el=document.createElement("section"); el.id=id; el.className="fac-wrap dorm-wrap hide "+cls;
  const src=seasonArt("bg",bg,SLOTS[S.slot].light);
  el.innerHTML=`<div class="fac-bg" style="background-image:url(${src})"></div><div class="fac-veil"></div><header class="fac-head"><div class="fac-title"><small>${sub}</small><b>${title}</b></div><button class="fac-close">離開</button></header><div class="dorm-body"></div>`;
  $("#stage").appendChild(el); setPause("dorm",true);
  el.querySelector(".fac-close").onclick=()=>{ el.remove(); setPause("dorm",false); if(V&&!D){ menu() } };
  const B=el.querySelector(".dorm-body"), edge=()=>B.querySelectorAll(".dm-sc").forEach(x=>x.classList.toggle("more",x.scrollHeight-x.clientHeight-x.scrollTop>6));   // 下面還有沒看到的:邊緣淡掉,滑到底就恢復
  new MutationObserver(()=>requestAnimationFrame(edge)).observe(B,{childList:true}); B.addEventListener("scroll",edge,{capture:true,passive:true});
  window.facShow?facShow(el,src):el.classList.remove("hide"); return B }
window.dormBack=()=>{ const e=document.querySelector(".dorm-wrap .fac-close"); if(!e) return false; e.click(); return true };

/* ---------- ① 冰箱 ---------- */
const DOODLE={
  rabbit:`<path d="M14 18c-5-9-4-15-1-15s4 6 4 11M22 14c0-5 2-11 5-10s2 8-2 14"/><path d="M10 27c0-7 5-11 10-11s10 4 10 11-5 9-10 9-10-2-10-9z"/><path d="M16 26v1M24 26v1M18 31c1 1 3 1 4 0"/>`,
  berry:`<path d="M20 35C10 31 7 21 11 15c4-4 14-4 18 0 4 6 1 16-9 20z"/><path d="M13 13c3-3 5-1 7 0 2-1 4-3 7 0M20 13V7M15 21v1M20 25v1M25 20v1M20 18v1"/>`,
  heart:`<path d="M20 33C6 24 8 11 15 11c3 0 5 3 5 5 0-2 2-5 5-5 7 0 9 13-5 22z"/>`,
  ramen:`<path d="M6 20h28c0 8-5 13-14 13S6 28 6 20zM11 20c0-4 3-4 3-8M18 20c0-4 3-4 3-8M25 20c0-4 3-4 3-8M29 5l-6 14M33 7l-7 12"/>`,
  note:`<path d="M14 29V10l14-3v19"/><ellipse cx="10.500" cy="29.500" rx="4" ry="3"/><ellipse cx="24.500" cy="26.500" rx="4" ry="3"/>`,
  swan:`<path d="M9 27c0 6 21 8 24-3-4 2-7 0-9-2-3-3-8-1-8 2M16 24c-3-5 3-8 1-13-1-4-6-4-7-1l-4 2 4 1"/>`,
  egg:`<path d="M8 22c-1-7 6-8 9-11 4-4 12-1 12 5 0 4 6 6 3 12-3 5-9 2-13 4-6 2-10-4-11-10z"/><circle cx="20" cy="21" r="5"/>`,
  pan:`<path d="M5 19h21c0 8-4 11-10.500 11S5 27 5 19zM26 20l10-4M11 14c-2-2 2-3 0-6M18 14c-2-2 2-3 0-6"/>`,
  muscle:`<path d="M9 31c-2-8 1-18 6-22 2-2 7 0 6 3l-4 2c-1 4-1 6 1 8 3-5 12-5 14 2 1 6-7 9-23 7z"/>`,
  sun:`<circle cx="20" cy="20" r="7"/><path d="M20 5v4M20 31v4M5 20h4M31 20h4M9 9l3 3M28 28l3 3M31 9l-3 3M12 28l-3 3M17 21c1 2 5 2 6 0"/>`,
  orange:`<circle cx="20" cy="23" r="11"/><path d="M20 12c0-3 1-5 3-6M21 9c4-4 8-2 9 0-3 3-7 3-9 0M15 20v.500M25 24v.500M19 29v.500"/>` };
const doodle=k=>DOODLE[k]?`<svg class="dm-ddl" viewBox="0 0 40 40" aria-hidden="true">${DOODLE[k]}</svg>`:"";
const whoOf=x=>x.w||NOTE[x.i]?.w||"ys", paperOf=x=>x.w==="me"?"me":whoOf(x);
const fill=t=>String(t).replace("{倒數}",Math.max(0,left())), ink=t=>esc(fill(t)).replace(/~~(.+?)~~/g,"<s>$1</s>").replace(/\n/g,"<br>");
const nm=id=>id==="me"?"代表":byId(id)?.n||"", lineOf=(id,t,c="")=>`<p class="dm-ln hw-${id} ${c}"><em>${nm(id)}</em>${ink(t)}</p>`;
const textOf=x=>x.w==="me"?T.MINE[x.m]?.[0]:x.t||NOTE[x.i]?.t||"";
function paper(x,big){ const n=NOTE[x.i], w=whoOf(x), me=x.w==="me";
  return `<div class="dm-paper p-${paperOf(x)}${big?" big":""}"><p class="hw-${me?"me":w} dm-tx">${ink(textOf(x))}</p>${(n?.k||[]).map(([id,t])=>lineOf(id,t)).join("")}
    ${!me&&x.r!=null&&n?.r?.[x.r]?lineOf("me",n.r[x.r][0]):""}${x.a!=null?(me?lineOf(T.MINE[x.m][1],T.MINE[x.m][2]):n?.r?.[x.r]?lineOf(w,n.r[x.r][1]):""):""}
    <span class="dm-sg hw-${me?"me":w}">${nm(me?"me":w)}</span>${big||!n?.k&&x.r==null&&textOf(x).length<34?doodle(n?.d):""}</div>` }
const sawIt=n=>{ (S.dorm.saw=S.dorm.saw||{})[n.i]=S.day };   // 看過哪些便條:默契採訪只考看過的(fresh.js)
function openFridge(){ X(); const B=room("dormFridge","冰箱上的便條","DORM ・ 1F ・ KITCHEN","kitchen","dorm-fr"); let sel=null, write=false;
  const P=[[4,5],[36,3],[67,7],[6,51],[38,53],[68,50]], R=[-2.5,1.8,-1.2,2.2,-1.6,1.4], MG=["#E8879C","#7FA6D8","#E0B252","#8CBF8A","#A98BD6","#E39A6B"];
  const draw=()=>{ const o=S.dorm, L=o.notes, x=L[sel], n=x&&NOTE[x.i];
    let side, foot="";
    if(write){ const C=choices(); side=`<h3>貼一張自己的</h3><p class="dm-h">一天一張。明天會有人回。</p>`; foot=`<div class="dm-btns">${C.map(i=>`<button class="dm-btn" data-mine="${i}">${esc(T.MINE[i][0])}</button>`).join("")}</div>` }
    else if(x){ const can=x.w!=="me"&&n?.r&&x.r==null, wait=(x.r!=null||x.w==="me")&&x.a==null;
      side=`${paper(x,true)}<small class="dm-d">${x.d===S.day?"今天":x.d===S.day-1?"昨天":`${S.day-x.d} 天前`}貼的${wait?"・明天再來看看":""}</small>`;
      if(can) foot=`<div class="dm-btns"><b>在下面寫一句</b>${n.r.map((q,i)=>`<button class="dm-btn" data-r="${i}">${esc(q[0])}</button>`).join("")}</div>` }
    else side=`<p class="dm-h none">${L.length?"點一張便條,看看她們寫了什麼。":"今天冰箱上空空的。"}</p>`;
    B.innerHTML=`<div class="dm-door"><i class="dm-hd" aria-hidden="true"></i><div class="dm-notes">${L.map((y,i)=>`<button class="dm-note${i===sel&&!write?" on":""}${isNew(y)?" nw":""}" data-n="${i}" style="left:${P[i][0]}%;top:${P[i][1]}%;rotate:${R[i]}deg;--mg:${MG[i]}" aria-label="${nm(whoOf(y))}的便條">${paper(y)}</button>`).join("")}
      ${o.mine===S.day||L.length>=6?"":`<button class="dm-note add${write?" on":""}" data-w style="left:${P[L.length][0]}%;top:${P[L.length][1]}%"><span class="dm-paper">自己貼<br>一張</span></button>`}</div></div>
      <div class="dm-side"><div class="dm-sc">${side}</div><div class="dm-foot">${foot}</div></div>`;
    B.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ window.sfx?.("peel"); sel=+b.dataset.n; write=false; const y=o.notes[sel]; if(!y.v){ y.v=1; sawIt(y); keep() } draw() });
    B.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ x.r=+b.dataset.r; x.rd=S.day; gain(whoOf(x)); keep(true); draw() });
    const w=B.querySelector("[data-w]"); if(w) w.onclick=()=>{ write=true; draw() };
    B.querySelectorAll("[data-mine]").forEach(b=>b.onclick=()=>{ window.sfx?.("stick"); const m=+b.dataset.mine; put("me",{w:"me",m,r:0,rd:S.day,v:1}); o.mine=S.day; o.seen["me"+m]=S.day; write=false; sel=o.notes.length-1; keep(true); draw() }) };
  const i0=S.dorm.notes.findIndex(isNew); if(i0>=0){ sel=i0; S.dorm.notes[i0].v=1; sawIt(S.dorm.notes[i0]); keep() } draw() }
const gain=id=>window.applyGain?.(id,{s:"陪著",g:1,to:id,mul:window.sameDay?.(id,"note")??1},()=>{});
function choices(){ const o=S.dorm, r=rng(seedOf(S.day,"mine")), L=T.MINE.map((_,i)=>i).filter(i=>{ const m=T.MINE[i]; return home(m[1])&&(!m[3]||WHEN[m[3]]?.({w:m[1]})) }).sort((a,b)=>(o.seen["me"+a]??-1)-(o.seen["me"+b]??-1)||a-b).slice(0,5);
  while(L.length>3) L.splice(Math.floor(r()*L.length),1); return L }

/* ---------- ② 展示櫃面板 ---------- */
function openCase(){ X(); sync(false); const B=room("dormCase","客廳的展示櫃","DORM ・ 1F ・ LIVING ROOM","living","dorm-cs");
  let sel=has().find(objNew)||tops()[0];
  const look=k=>{ sel=k; const o=S.dorm.obj[k]; if(objNew(k)){ o.s=ageOf(k); if(loveOf(k)) o.l=1; keep() } draw() };
  const draw=()=>{ const o=S.dorm, L=has(), t=tops(), rest=L.filter(k=>!t.includes(k)).sort((a,b)=>o.obj[a].d-o.obj[b].d), half=Math.max(4,Math.ceil(rest.length/2));
    const it=T.OBJ[sel], e=o.obj[sel], a=ageOf(sel), tx=(it.alt&&at(it.af)==null&&it.alt[a])||it.L[a], nar=it.L[0][0][0]===""&&tx[0][0]!==""?[((it.alt&&at(it.af)==null&&it.alt[0])||it.L[0])[0]]:[], lines=[...nar,...tx,...(loveOf(sel)?[it.lv]:[])];
    const pinned=(o.pin||[]).includes(sel), homeNow=M.some(m=>String(S.where?.[m.id]||"").match(/^(living|kitchen|bed_)/)), days=S.day-e.d;
    B.innerHTML=`<div class="dm-cwrap"><div class="dm-cab big">${cab(t,rest.slice(0,half),rest.slice(half),true)}</div></div>
      <div class="dm-side"><div class="dm-sc"><div class="dm-oh"><span class="dm-opic">${thing(sel)}</span><div><h3>${it.t}</h3><small>${fd(e.d)}${days>0?`・${days} 天前`:"・今天"}</small></div></div>
        ${lines.map(([id,x,ex])=>id?`<div class="dm-ol"><span class="pface" style="--c:${byId(id).c};background-image:url(${spr(id,null,ex||"smile")})"></span><p><b style="color:${byId(id).c}">${byId(id).n}</b>${esc(x)}</p></div>`:`<p class="dm-nr">${esc(x)}</p>`).join("")}${homeNow?"":`<p class="dm-nr">(宿舍現在沒有人。你想起她們說過的話。)</p>`}</div>
        <button class="dm-btn pri" data-pin>${pinned?"放回層板上":"放到最上面,最顯眼的位置"}</button></div>`;
    B.querySelectorAll(".dm-cell").forEach(b=>{ b.classList.toggle("on",b.dataset.k===sel); b.onclick=()=>{ if(b.dataset.k!==sel) window.sfx?.("wood"); look(b.dataset.k) } });
    B.querySelector("[data-pin]").onclick=()=>{ window.sfx?.("wood"); let p=(o.pin||[]).filter(k=>o.obj[k]); if(pinned) p=p.filter(k=>k!==sel); else { p.push(sel); if(p.length>MAXPIN) p.shift() } o.pin=p; keep(); draw() } };
  look(sel) }

/* ---------- ③ 她們照顧代表 ---------- */
const careNow=()=>{ const c=S.dorm?.care; return c&&!c.done&&S.day-c.d<=1?c:null };
const dinner=()=>{ const c=careNow(); return !!c&&c.id==="he"&&S.slot>=3&&home("he") };
/* 23:00 以後代表還在公司或製作中心(每 4 秒看一次,一晚只記一次) */
every(4000,()=>{ try{ if(!S?.m||S.slot!==4||(S.min||0)<1380||!["company","center"].includes(view)||window.cineBusy?.()||document.hidden) return; const l=X().late; if(l.d===S.day) return;
  l.n=l.d===S.day-1?l.n+1:1; l.d=S.day; const c=careNow();
  if(c?.id==="tr"){ c.done=1; S.dorm.careOn=S.day; window.phoneSay?.("tr",T.CARE.tr.msg[isB("tr")?"B":"A"]); window.applyGain?.("tr",{s:"陪著",g:1,to:"tr"},()=>{}); toast2("泰梨傳了訊息") } save(true) }catch(e){ err(e) } });
function care(r){ const o=S.dorm, l=o.late; if(careNow()) return; o.care=null;
  const lastCare=o.careOn??Math.max(-99,...Object.values(o.careAt||{}));   // careOn:上次真的演到是哪天。careAt 是輪到誰(沒演到也算輪過,不然會卡在同一個人)
  if(l.d!==S.day-1||l.n<2||S.day-lastCare<4||tripOn()) return;
  const L=["he","ys","hy","tr","hr"].filter(id=>lvOf(id)>=1&&home(id)&&!window.sickIs?.(id)&&!(window.missLevel?.(id)>=2)); if(!L.length) return;
  L.sort((a,b)=>(o.careAt[a]??-1)-(o.careAt[b]??-1)); const id=L[0]; o.care={id,d:S.day}; o.careAt[id]=S.day; if(o.careOn==null) o.careOn=lastCare }
const doneCare=()=>{ const c=S.dorm.care; if(c){ c.done=1; S.dorm.careOn=S.day } save(true) };
/* 她親手寫的紙條:演的時候放在畫面上 */
function slip(w,t){ $("#dmSlip")?.remove(); if(!t) return; const el=document.createElement("div"); el.id="dmSlip"; el.className="dm-slip"; el.innerHTML=paper({i:"x",w,t}); $("#visit").appendChild(el) }
const flat=t=>t.replace(/~~.+?~~/g,"").replace(/\n/g," ");
function playDinner(){ const c=careNow(); if(!c) return; const f=T.CARE.he, all=[...V.present]; V.present=[]; drawPeople(); V.talked.add("dorm"); setBack(); slip("he",f.note);
  play({code:"dorm-care-he",type:"promo",who:["he"],member:"he",sc:f.sc,nodes:{start:{L:[["",`(紙條上寫著:「${flat(f.note)}」)`],...f.L],C:f.C.map(x=>({t:x[0],s:"陪著",to:"he",g:2,r:[["",x[1]]]}))}}},()=>{
    const i=Math.max(0,f.C.findIndex(x=>logLines.some(l=>l[1]===x[0]))); (S.dorm.q=S.dorm.q||[]).push({i:"x",w:"he",t:f.C[i][2],d:S.day+1}); doneCare(); slip(); window.spendTime?.(20,"吃晚餐"); if(V){ V.present=all; drawPeople() } menu() },"") }
{ const a=window.afterScene; window.afterScene=pid=>{ const o=a?.(pid); if(o) return o; try{ const c=S.dorm&&careNow(); if(!c||pid!=="office") return null; const f=T.CARE[c.id];
    if(c.id==="hy") return {play:done=>{ slip("hy",f.note); V.talked.add("dorm"); setBack(); play({code:"dorm-care-hy",type:"promo",who:["hy"],member:"hy",sc:f.sc,nodes:{start:{L:[["",`(紙條上寫著:「${flat(f.note)}」)`],...f.L],C:[]}}},()=>{ window.applyGain?.("hy",{s:"陪著",g:1,to:"hy"},()=>{}); doneCare(); slip(); done() },"") }};
    if(!["ys","hr"].includes(c.id)||S.slot<3||S.min<(c.id==="hr"?1260:1140)||window.sickIs?.(c.id)) return null;
    return {play:done=>{ V.summoned=c.id; V.talked.add(c.id); setBack(); drawPeople(); let end=false;
      play({code:"dorm-care-"+c.id,type:"promo",who:[c.id],member:c.id,sc:f.sc,nodes:{start:{L:f.L,C:f.C.map(x=>({...x,to:c.id}))}}},()=>{ end=f.C.some(x=>x.end); doneCare(); window.spendTime?.(end?30:15,end?"送她回宿舍":"喝杯熱的"); if(end&&V){ leave(); toast2(`和${byId(c.id).n}一起走回宿舍`) } else done() },"") }} }catch(e){ err(e); return null } } }

/* ---------- 接到遊戲 ---------- */
{ const d=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ d?.(); try{ onDay() }catch(e){ err(e) } } }
/* 剛更新的舊存檔:第一次進宿舍時說一聲 */
window.dormHello=()=>{ if(!INIT||S.day<2){ INIT=false; return } INIT=false; toast2("宿舍多了冰箱上的便條,和客廳的展示櫃") };
window.DORM={X,NOTE,WHEN,WHEN_OBJ,onDay,pick,put,sync,has,tops,ageOf,objNew,careNow,openFridge,openCase,layer,home,fits,bandOk};
})();
