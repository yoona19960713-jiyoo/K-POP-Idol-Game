"use strict";
/* =====================================================================
   個人活動(2026-12-26 使用者同意規劃,先做第一批):出道後,每兩週的星期一來一批工作邀約(一到三封),星期日前回覆。
   藝瑟音樂節目主持(每週日 8 週)、泰梨客串饒舌、日和個人舞蹈影片、夏恩深夜廣播 DJ(每週四 8 週)、河嵐戲劇主題曲。
   - 沒有懲罰:不接、沒回覆、沒跟去都不扣東西,那份工作過一陣子會再來;個人人氣只升不降
   - 接了以後,那幾天的那段時間她「外出」(公司、宿舍找不到她);手機「行程」或活動頁可以跟去看
   - 兩個只做一天的工作排在同一天,只能選一個;宣傳期、連假、出國、典禮、生日、演唱會、她生病的日子自動往後延
   - 做完留一張紀念畫面(跟她說說話、粉絲的反應、再看一次);每週的工作在第一集和最後一集各一張
   入口:手機最下面那一條(和音源榜各一半;有回歸預告時讓給它)、手機「行程」
   資料:S.solo={pop:{成員:0~100}, next:下一批最早哪天, inv:{day,by,items:[{k,day,c}],ans:{k:1|0}}, jobs:[{u,k,v,n,next,went}], mem:[{u,k,v,p,day,look,n,seen,talked}], past:{k:{c,day}}, off:{k:哪天沒接}, seq}
   文字:solo_text.js(window.SOLO_TEXT)
   ===================================================================== */
(()=>{
const {fill:F,scene:fillScene,md,wd}=window.TEASE.ui, TX=window.SOLO_TEXT;
const WEEKS=8, AGAIN=168, RETRY=42, EVERY=14;
/* wd:每週固定的星期;from~to:工作時間;pad:出門、回程;room、bg:跟去的場景;cat:穿哪一類衣服 */
const JOB={
  ost:{id:"hr",n:"戲劇主題曲",t:"唱主題曲",out:"錄主題曲",from:840,to:1080,when:"下午錄音",room:"studio",bg:"assets/bg/studio_evening.webp",cat:"外出"},
  dj:{id:"he",n:"廣播 DJ",t:"深夜廣播",out:"深夜廣播",wd:4,from:1320,to:1440,when:"22:00",room:"radio",bg:"assets/bg/radio_night.webp",cat:"外出"},
  film:{id:"hy",n:"舞蹈影片",t:"個人舞蹈影片",out:"拍舞蹈影片",from:600,to:1140,when:"拍一整天",room:"practice",bg:"assets/bg/practice_day.webp",cat:"練習"},
  feat:{id:"tr",n:"客串饒舌",t:"寫一段饒舌",out:"錄客串饒舌",from:840,to:1080,when:"下午錄音",room:"studio",bg:"assets/bg/studio_night.webp",cat:"外出"},
  mc:{id:"ys",n:"節目主持",t:"音樂節目主持",out:"主持音樂節目",wd:0,from:840,to:1020,when:"下午",room:"tvroom",bg:"assets/bg/ev_stage.webp",cat:"外出"}};
const KEYS=Object.keys(JOB), PAD=45, jobOf=id=>KEYS.find(k=>JOB[k].id===id);
/* ---------- 狀態 ---------- */
const X=()=>{ const t=S.solo=S.solo||{}; t.pop=t.pop||{}; t.jobs=t.jobs||[]; t.mem=t.mem||[]; t.past=t.past||{}; t.off=t.off||{}; return t };
const popOf=id=>X().pop[id]??15, addPop=(id,g)=>{ X().pop[id]=Math.min(100,popOf(id)+g*(1-popOf(id)/125)) };
window.soloPop=id=>S.solo?.pop?.[id]!=null?S.solo.pop[id]-15:0;   // 直拍觀看數用(stage.js)
const can=()=>!!S.debuted&&!!S.solo&&!!(S.solo.inv||S.solo.jobs?.length||S.solo.mem?.length);
window.soloCan=can;
const dayOfDate=s=>{ const [y,m,d]=s.split("-").map(Number); return Math.round((new Date(y,m-1,d)-dateOf(0))/864e5) };
const MILE=new Set(Object.values(DAILY.MILESTONES||{}).map(v=>dayOfDate(v.date)));
const promoOn=d=>{ const P=S.promo; return !!P&&d>=P.start&&d<P.start+28||S.comeback!=null&&d>=S.comeback-1&&d<S.comeback+28 };
const blocked=d=>promoOn(d)||MILE.has(d)||!!window.mileHoliday?.(d)||!!window.occBlocks?.(d,[])||(S.concertNext!=null&&Math.abs(S.concertNext.day-d)<=1);   // 出國、典禮、連假、生日派對、演唱會前後
const free=(d,test)=>{ for(let i=0;i<120;i++,d++) if(test(dateOf(d).getDay())&&!blocked(d)) return d; return d };
const shift=e=>{ const J=JOB[e.k]; e.next=free(e.next+1,w=>J.wd!=null?w===J.wd:w!==0) };
const jobToday=id=>{ const k=jobOf(id), e=S.solo?.jobs?.find(e=>e.k===k); return e&&e.next===S.day&&!blocked(S.day)&&!window.sickIs?.(id)?e:null };
window.soloToday=id=>!!S.debuted&&!!jobToday(id);   // 深夜事件、試裝不排她(night.js、game.js)
window.soloSoon=id=>{ const e=S.solo?.jobs?.find(e=>JOB[e.k].id===id); return !!e&&e.next-S.day<=4 };   // 這幾天有工作就不約你出去(life.js)
const out=e=>{ const J=JOB[e.k]; return S.min>=J.from-PAD&&S.min<J.to+PAD };
/* ---------- 地圖上的位置(game.js 的 assign、whereKey) ---------- */
window.soloKey=()=>!S.debuted?"":(S.solo?.jobs||[]).filter(e=>jobToday(JOB[e.k].id)&&out(e)).map(e=>e.k+(S.min>=JOB[e.k].to?"+":"")).join(",")+(S.solo?.back?.day===S.day&&S.min<S.solo.back.to?"b"+S.solo.back.k:"");
window.soloWhere=()=>{ if(!S.debuted||!S.solo) return; settle(); const put=(k,t)=>{ const J=JOB[k]; S.where[J.id]="外出:"+J.out; if(S.doing) S.doing[J.id]=t };
  for(const e of X().jobs) if(jobToday(JOB[e.k].id)&&out(e)) put(e.k,S.min<JOB[e.k].from?"在路上":JOB[e.k].wd!=null?`第 ${e.n+1} 集`:"工作中"); const b=S.solo.back; if(b?.day===S.day&&S.min<b.to) put(b.k,"回程的路上") };   // back:剛做完,在回程的路上
/* ---------- 做完一次 ---------- */
let QUEUE=[];
function finish(e,day){ const J=JOB[e.k], t=X(), weekly=J.wd!=null, went=e.went===day; e.n++; const p=!weekly?"one":e.n===1?"first":e.n>=WEEKS?"end":null;
  addPop(J.id,weekly?1.6:9); S.stats=S.stats||{fans:0,wins:0,winsByYear:{},firstWin:false,awards:[]}; S.stats.fans=(+S.stats.fans||0)+(weekly?.05:.3);
  if(day===S.day) t.back={k:e.k,day,to:J.to+PAD};
  if(p){ const pop=popOf(J.id), m={u:t.seq=(t.seq||0)+1,k:e.k,v:e.v,p,day,look:S.wear?.m?.[J.id]?.[J.cat]||null,n:3+(pop>=40?1:0)+(pop>=70?1:0)}; t.mem.push(m); if(t.mem.length>60) t.mem.shift(); QUEUE.push({m,went}) }
  if(!weekly||e.n>=WEEKS){ t.jobs=t.jobs.filter(q=>q!==e); t.past[e.k]={c:(t.past[e.k]?.c||0)+1,day} } else { shift(e) } }
function settle(){ const t=S.solo; if(!t?.jobs?.length) return; let ch=false;
  for(const e of [...t.jobs]) for(let i=0;i<60&&t.jobs.includes(e);i++){
    if(e.next<S.day){ if(blocked(e.next)) shift(e); else finish(e,e.next); ch=true }
    else if(e.next===S.day&&(blocked(S.day)||window.sickIs?.(JOB[e.k].id))){ shift(e); ch=true }
    else if(e.next===S.day&&S.min>=JOB[e.k].to){ finish(e,S.day); ch=true } else break }
  if(ch&&QUEUE.length) setTimeout(tell,300) }
/* 做完以後:她的貼文、群組;跟去的話直接看紀念畫面,沒跟去就提醒一聲 */
function tell(){ const Q=QUEUE; QUEUE=[]; let show=null;
  for(const {m,went} of Q){ const J=JOB[m.k], T=TX[m.k], D=dateOf(m.day);
    window.phonePost?.({id:J.id,lines:[[J.id,F(T.post[m.p][m.v])]],code:`solo-${m.u}`,snap:{id:J.id,bg:seasonUrl(J.bg),of:m.look||undefined,e:"smile",d:`${D.getFullYear()}.${D.getMonth()+1}.${D.getDate()}`}});
    if(!m.v) window.phoneSay?.("group",T.group[m.p]);
    if(went) show=m; else toast2(`${byId(J.id).n}的${J.n}${m.p==="first"?"第一集":""}結束了・手機最下面可以看`) }
  save(true); if(show) later(show) }
const busy=()=>!!V||!!RV||!!W||document.querySelector("#phone.on,.bigev,.cine,dialog[open]");
function later(m,n=0){ if(n>600||m.seen) return; if(busy()) return void setTimeout(()=>later(m,n+1),350); reveal(m,true,true) }
/* ---------- 邀約 ---------- */
function draft(){ const t=X(), d=S.day, r=rng(seedOf(d,"solo")), active=new Set(t.jobs.map(e=>e.k));
  const L=KEYS.filter(k=>!active.has(k)&&(!t.past[k]||d-t.past[k].day>=AGAIN)&&(t.off[k]==null||d-t.off[k]>=RETRY)), fresh=k=>!t.past[k]&&t.off[k]==null; if(!L.length) return null;
  const w=Object.fromEntries(L.map(k=>[k,(fresh(k)?1000-KEYS.indexOf(k):r()*(20+popOf(JOB[k].id)))]));   // 還沒接過的先來,之後人氣高的人比較常收到
  const nf=L.filter(fresh).length, n=nf?Math.min(3,L.length):Math.min(L.length,1+Math.floor(r()*3)), pick=L.sort((a,b)=>w[b]-w[a]).slice(0,n), used=new Set(t.jobs.filter(e=>JOB[e.k].wd==null).map(e=>e.next)); let one=null;
  const items=pick.map(k=>{ const J=JOB[k]; let day; if(J.wd!=null) day=free(d+7,q=>q===J.wd);
    else { const same=one!=null&&t.seen>0&&r()<.4; if(same) day=one; else { day=free(d+8,q=>q===2||q===4); while(used.has(day)) day=free(day+1,q=>q===2||q===4) } used.add(day); one=day }
    return {k,day,v:t.past[k]?1:0} });
  t.seen=(t.seen||0)+1; return {day:d,by:d+6,items,ans:{}} }
const twin=(I,it)=>JOB[it.k].wd==null?I.items.find(q=>q!==it&&JOB[q.k].wd==null&&q.day===it.day):null;
function roll(){ if(!S.debuted||S.day<=(window.DEBUT_DAY||0)) return; const t=X(); settle();
  if(t.inv&&S.day>t.inv.by){ for(const it of t.inv.items) t.off[it.k]=S.day; t.inv=null }
  if(t.inv||promoOn(S.day)||blocked(S.day)||dateOf(S.day).getDay()!==1||S.day<(t.next||0)||(S.comeback!=null&&S.comeback-S.day<21)) return;
  const I=draft(); t.next=S.day+EVERY; if(!I) return; t.inv=I; setTimeout(()=>toast2(`收到 ${I.items.length} 封工作邀約・手機最下面`),1800) }
function send(){ const t=X(), I=t.inv; if(!I||I.items.some(it=>I.ans[it.k]==null)) return; let n=0;
  for(const it of I.items){ const J=JOB[it.k]; if(!I.ans[it.k]){ t.off[it.k]=S.day; continue } n++; delete t.off[it.k]; let next=it.day; if(blocked(next)) next=free(next+1,w=>J.wd!=null?w===J.wd:w!==0);
    t.jobs.push({u:t.seq=(t.seq||0)+1,k:it.k,v:it.v,n:0,next}); window.phoneSay?.(J.id,[[J.id,F(TX[it.k].yes[it.v]),"smile"]]) }
  t.inv=null; save(true); toast2(n?`回覆送出了・接下 ${n} 份工作`:"回覆送出了・之後還會有新的邀約"); if(can()) all(); else closeWall() }
/* ---------- 手機 ---------- */
const _dk=window.cbTeaseDockHTML;
window.cbTeaseDockHTML=()=>{ const cb=_dk?.(); if(cb) return cb; if(!can()) return ""; const t=X(), td=t.jobs.find(e=>jobToday(JOB[e.k].id)), nw=t.mem.some(m=>!m.seen);
  return `<div class="cbdocks"><button class="pdock pchw tzdock" data-app="solo" aria-label="個人活動"><span class="t"><small>個人活動</small><b>${t.inv?`${t.inv.items.length} 封邀約`:td?`今天 ${byId(JOB[td.k].id).n}`:nw?"有新的紀念":"看她們"}</b></span>${t.inv||nw?`<i class="dot" aria-label="有新的內容"></i>`:""}</button>${window.chartDockHTML?.()||""}</div>` };
const state=e=>{ const J=JOB[e.k]; if(e.went===S.day) return {t:"跟去了",off:1}; if(S.min>=J.to) return null; return S.min>=J.from-30?{t:"跟去"}:{t:`${hm(J.from-30)} 起`,off:1} };
const _it=window.promoItin; window.promoItin=()=>{ const base=_it?.()||null; if(base||!S.debuted||!S.solo) return base;
  const L=X().jobs.filter(e=>jobToday(JOB[e.k].id)); if(!L.length) return null;
  return {head:"個人活動",rows:L.map(e=>{ const J=JOB[e.k]; return {t:hm(J.from),n:`${byId(J.id).n}・${J.t}`,sub:J.wd!=null?`第 ${e.n+1} / ${WEEKS} 集`:J.when,st:S.min>=J.to?"done":S.min>=J.from?"now":"",go:"solo:"+e.k,btn:state(e)} })} };
const _wt=window.promoWeekText; window.promoWeekText=day=>{ const w=_wt?.(day); if(w||!S.debuted||!S.solo) return w; const L=X().jobs.filter(e=>!blocked(day)&&(e.next===day||JOB[e.k].wd!=null&&day>e.next&&day-e.next<7*(WEEKS-e.n)&&(day-e.next)%7===0));
  return L.length?{html:L.map(e=>`<em>${byId(JOB[e.k].id).n}</em>・${JOB[e.k].t}`).join("、")}:w };
const _go=window.promoGo; window.promoGo=k=>String(k).startsWith("solo:")?follow(k.slice(5)):_go?.(k);
/* ---------- 跟去 ---------- */
function follow(k){ const e=X().jobs.find(q=>q.k===k), J=JOB[k]; if(!e||!jobToday(J.id)){ toast2("今天沒有這個工作"); return } const st=state(e); if(!st||st.off){ toast2(st?st.t:`${J.t}已經結束了`); return }
  if(V){ toast2("先離開這個房間,再跟她去"); return } window.closePhone?.(); closeWall();
  const G=TX[k].go, L=J.wd==null?G.one[e.v]:e.n===0?G.first[e.v]:e.n===WEEKS-1?G.last[e.v]:G.mid[(e.n-1+e.v*2)%G.mid.length], now=S.min;
  e.went=S.day; save(true);
  window.visitScene?.(J.room,{solo:J.id,sn:fillScene({code:`solo-go-${k}-${e.n}`,type:"promo",who:[J.id],member:J.id,nodes:{start:{L,C:[]}}}),who:[J.id],n:J.t,sub:J.wd!=null?`第 ${e.n+1} / ${WEEKS} 集`:byId(J.id).n,bg:seasonUrl(J.bg),done:()=>{
    const s=S.m[J.id]; s.mood=clamp(s.mood+5,0,100); fx(J.id,"心情 +5"); window.applyGain?.(J.id,{s:"陪著",g:1,to:J.id},()=>{});
    window.spendTime?.(Math.max(30,J.to-now),J.t); settle(); save(true) }}) }
/* 跟去、說說話時穿的衣服 */
const _po=window.promoOutfit; window.promoOutfit=(mid,room)=>{ if(typeof V!=="undefined"&&V?.scene?.solo===mid&&V.scene.solo){ const c=S.wear?.m?.[mid]?.[JOB[jobOf(mid)].cat]; if(c) return c } return _po?.(mid,room) };
/* ---------- 整頁 ---------- */
let W=null, RV=null, PICK=null;
const dyn=(c,mid)=>window.DYN?.[c+"@"+mid];
async function wear(code,mid,ms=4000){ if(!code||dyn(code,mid)) return; window.needDyn?.(code,mid,true); for(let t=0;t<ms&&!dyn(code,mid);t+=120) await new Promise(r=>setTimeout(r,120)) }
const nowLook=id=>S.wear?.m?.[id]?.[JOB[jobOf(id)].cat]||null, body=(id,c)=>`<img src="${spr(id,c||null,"smile")}" alt="">`;
const closeWall=()=>{ if(!W) return; const e=W; W=PICK=null; e.classList.add("out"); setPause("solo",false); setTimeout(()=>e.remove(),300) };
const page=()=>{ if(!W){ W=document.createElement("div"); W.className="tzw so"; W.setAttribute("role","dialog"); W.setAttribute("aria-label","個人活動"); $("#stage").appendChild(W); setPause("solo",true); Promise.all(M.map(m=>wear(nowLook(m.id),m.id))).then(()=>{ if(W&&!PICK) (W.dataset.p==="inv"&&X().inv?invites:all)() }) } PICK=null; return W };
const weekN=()=>Math.floor((S.day-(window.DEBUT_DAY||0))/7)+1, head=(t,s,e)=>`<header><button class="tzx" aria-label="關閉">‹</button><h1>${t}</h1><span>${s}</span><em>${e||""}</em></header>`;
window.soloOpen=()=>{ if(!can()) return; X().inv?invites():all() };
const whenOf=(k,day)=>{ const J=JOB[k]; return J.wd!=null?`每週${wd(day)} ${J.when},共 ${WEEKS} 週`:`${md(day)}(${wd(day)})${J.when}` };
function invites(){ const I=X().inv; if(!I){ all(); return } page(); W.dataset.p="inv"; const left=I.items.filter(it=>I.ans[it.k]==null).length;
  W.innerHTML=head("這次的邀約",`出道後第 ${weekN()} 週 ・ ${md(I.by)}(${wd(I.by)})前回覆`,`${I.items.length} 封`)+`<div class="soiv n${I.items.length}">${I.items.map(it=>{ const J=JOB[it.k], a=I.ans[it.k], tw=twin(I,it);
    return `<div class="${a===1?"yes":a===0?"no":""}"><div class="bg" style="background-image:url(${seasonUrl(J.bg)})">${body(J.id,nowLook(J.id))}<u>${J.n}</u>${tw?`<s>同一天</s>`:""}</div><div class="c"><b>${byId(J.id).n} ・ ${J.t}</b><span>${whenOf(it.k,it.day)}</span><q>${esc(F(TX[it.k].ask[it.v]))}</q></div><div class="bb"><button data-n="${it.k}" aria-pressed="${a===0}" class="n${a===0?" on":""}">先不要</button><button data-y="${it.k}" aria-pressed="${a===1}" class="y${a===1?" on":""}">接下</button></div></div>` }).join("")}</div>
    <footer><p>${I.items.some(it=>twin(I,it))?"標著「同一天」的兩份工作,只能選一份。":"不接也不會扣任何東西,之後還會再來。"}</p>${X().jobs.length||X().mem.length?`<button class="tzsub">她們的活動</button>`:""}<button class="tzpub" ${left?"disabled":""}>${left?`還有 ${left} 封沒選`:"送出回覆"}</button></footer>`;
  const set=(k,v)=>{ const it=I.items.find(q=>q.k===k), tw=twin(I,it); I.ans[k]=v; if(v&&tw&&I.ans[tw.k]!==0){ const had=I.ans[tw.k]===1; I.ans[tw.k]=0; if(had) toast2(`同一天只能選一份,${byId(JOB[tw.k].id).n}的先不接`) } save(true); invites() };
  W.querySelector(".tzx").onclick=closeWall; W.querySelector(".tzpub").onclick=send; const s=W.querySelector(".tzsub"); if(s) s.onclick=all;
  W.querySelectorAll("[data-y]").forEach(b=>b.onclick=()=>set(b.dataset.y,1)); W.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>set(b.dataset.n,0)) }
const line2=id=>{ const t=X(), k=jobOf(id), J=JOB[k], e=t.jobs.find(q=>q.k===k), m=t.mem.filter(q=>q.k===k).at(-1);
  if(e) return [J.t,e.next===S.day?`今天 ${hm(J.from)}`:J.wd!=null?`${md(e.next)}・第 ${e.n+1}/${WEEKS} 集`:`${md(e.next)}(${wd(e.next)})`]; if(m) return [J.t,m.seen?"可以再看一次":"有新的紀念"]; return ["還沒有個人活動",""] };
function all(){ page(); W.dataset.p="all"; const t=X();
  W.innerHTML=head("她們各自的活動",`出道後第 ${weekN()} 週`)+`<div class="tzps">${M.map(m=>{ const k=jobOf(m.id), e=t.jobs.find(q=>q.k===k), L=t.mem.filter(q=>q.k===k), [a,b]=line2(m.id), hot=e?.next===S.day&&state(e)&&!state(e).off||L.some(q=>!q.seen);
    return `<button class="tzpn sop${hot?" now":""}" data-m="${m.id}" ${e||L.length?"":"disabled"} style="background-image:url(${seasonUrl(JOB[k].bg)})">${body(m.id,nowLook(m.id))}<b>${m.n}<span class="sobar" role="img" aria-label="個人人氣 ${Math.round(popOf(m.id))}"><i style="width:${popOf(m.id).toFixed(0)}%"></i></span><small>${a}</small><small>${b||"&nbsp;"}</small></b></button>` }).join("")}</div>
    <footer><p>黃色那條是個人人氣,接過的活動越多越高,不會往下掉。</p>${t.inv?`<button class="tzpub">看邀約</button>`:""}</footer>`;
  W.querySelector(".tzx").onclick=closeWall; const p=W.querySelector(".tzpub"); if(p) p.onclick=invites; W.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>sheet(b.dataset.m)) }
const memName=m=>`${JOB[m.k].t}${m.p==="first"?"・第一集":m.p==="end"?"・最後一集":""}`;
function sheet(id){ const t=X(), k=jobOf(id), J=JOB[k], e=t.jobs.find(q=>q.k===k), L=t.mem.filter(q=>q.k===k).reverse(), st=e&&e.next===S.day?state(e):null; W.querySelector(".tzd")?.remove(); PICK=document.createElement("div"); PICK.className="tzd";
  PICK.innerHTML=`<div class="tzdc"><header><b>${byId(id).n}</b><span>${e?`${J.t} ・ ${e.next===S.day?"今天":`${md(e.next)}(${wd(e.next)})`} ${hm(J.from)}${J.wd!=null?` ・ 第 ${e.n+1} / ${WEEKS} 集`:""}`:"現在沒有進行中的活動"}</span></header>
    ${L.length?`<div class="tzdays som">${L.map(m=>`<button data-u="${m.u}" class="${m.seen?"":"on"}"><b>${dateOf(m.day).getFullYear()}.${md(m.day).replace("/",".")}</b><i>${memName(m)}</i><small>${m.seen?"":"新"}</small></button>`).join("")}</div>`:`<p class="tzfix">第一次做完以後,這裡會留下紀念畫面。</p>`}
    <footer><p>${e?"那段時間她不在公司和宿舍。想看的話可以跟去。":"點開可以再看一次。"}</p><button class="tzno">返回</button>${e?`<button class="tzok" ${st&&!st.off?"":"disabled"}>${st?st.t:"那天可以跟去"}</button>`:""}</footer></div>`;
  W.appendChild(PICK); const shut=()=>{ PICK?.remove(); PICK=null }; PICK.onclick=q=>{ if(q.target===PICK) shut() }; PICK.querySelector(".tzno").onclick=shut; const ok=PICK.querySelector(".tzok"); if(ok) ok.onclick=()=>follow(k);
  PICK.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>{ const m=t.mem.find(q=>q.u===+b.dataset.u), nw=!m.seen; closeWall(); reveal(m,nw) }) }
/* ---------- 紀念畫面 ---------- */
const USERS=["晚風轉播站","單推也推全團","雨天的應援棒","第三排靠走道","副歌循環中","今天有吃飯","貼紙收藏家","末班車上的人"];
function fansOf(m){ const src=TX[m.k].fan, r=rng(seedOf(m.day,"solofan",m.u)), s0=Math.floor(r()*src.length), L=[]; for(let j=0;j<m.n;j++) L.push({day:m.day+Math.floor(j/2),user:USERS[(m.u*3+j)%USERS.length],text:src[(s0+j)%src.length],likes:Math.round((60+r()*500)*(1+(+S.stats?.fans||0)/40))}); return L }
const _fp=window.fanPosts; window.fanPosts=()=>{ const L=_fp?.()||[], o=(S.solo?.mem||[]).flatMap(m=>fansOf(m).filter(p=>p.day<=S.day)); return o.length?[...L,...o].sort((a,b)=>b.day-a.day):L };
const talkOk=id=>!V&&!String(S.where?.[id]||"外出").startsWith("外出")&&!window.sickIs?.(id)&&!/睡覺|補眠/.test(blockAt().b.n)&&!window.promoAtTv?.();
async function reveal(m,fresh,ride){ const J=JOB[m.k], P=byId(J.id), T=TX[m.k], [h,q]=(m.v&&T.mem2?.[m.p])||T.mem[m.p], bg=seasonUrl(J.bg); m.seen=1; save(true); const home=()=>!!ride&&!V&&S.solo.back?.k===m.k&&S.solo.back.day===S.day&&S.min<S.solo.back.to, ok=()=>home()||talkOk(J.id);   // 跟去的那天,看完可以一起回宿舍聊
  await wear(m.look,J.id); const im=new Image(); im.src=bg; await Promise.race([im.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  closeReveal(); const D=dateOf(m.day), el=RV=document.createElement("div"); el.className=`tzv so${fresh?" fresh seen":""}`; el.setAttribute("role","dialog"); el.style.setProperty("--c",P.c);
  el.innerHTML=`<div class="bk" style="background-image:url(${bg})"></div><div class="im" style="background-image:url(${bg})">${body(J.id,m.look)}</div>
    <div class="tx"><small>${D.getFullYear()}.${D.getMonth()+1}.${D.getDate()} ・ ${memName(m)}</small><h2>${P.n}</h2><h3>${esc(h)}</h3><q>「${esc(q)}」</q><ul>${fansOf(m).filter(p=>p.day<=S.day).map(p=>`<li><b>${esc(p.user)}</b>${esc(p.text)}</li>`).join("")}</ul>
      <div class="bt">${m.talked?"":`<button class="sotk" ${ok()?"":"disabled"}>${home()?"一起回宿舍聊聊":ok()?"跟她說說話":"她現在不方便"}</button>`}<button class="bk2">看她們的活動</button></div></div>`;
  $("#stage").appendChild(el); setPause("soloshow",true); if(fresh) window.feedback?.("l");
  el.querySelector(".bk2").onclick=()=>{ closeReveal(); all() }; const tk=el.querySelector(".sotk"); if(tk) tk.onclick=()=>{ if(ok()) talkTo(m,home()) } }
const closeReveal=()=>{ if(!RV) return; const e=RV; RV=null; e.classList.add("out"); setPause("soloshow",false); setTimeout(()=>e.remove(),300) };
function talkTo(m,ride){ const J=JOB[m.k], x=TX[m.k].talk[m.p][m.v]; closeReveal(); m.talked=1; if(ride){ window.spendTime?.(PAD,"回宿舍"); S.solo.back=null } save(true); const night=S.min>=1140||S.min<360;
  window.visitScene?.("living",{sn:fillScene({code:`solo-talk-${m.k}-${m.p}-${m.v}`,type:"promo",who:[J.id],member:J.id,nodes:{start:{L:x.L,C:x.C.map(c=>({...c,to:J.id}))}}}),who:[J.id],n:"宿舍客廳",sub:J.t,bg:seasonUrl(`assets/bg/living_${night?"night":S.min>=1020?"evening":"day"}.webp`),done:()=>{ window.spendTime?.(20,"跟她說說話"); save(true) }}) }
const _tb=window.teaseBack;
window.teaseBack=()=>{ if(RV){ closeReveal(); return true } if(W){ if(PICK){ PICK.remove(); PICK=null } else closeWall(); return true } return _tb?.()||false };
/* ---------- 每天 ---------- */
const _ds=window.timelineOnDayStart;
window.timelineOnDayStart=()=>{ _ds?.(); try{ roll(); const L=(S.solo?.jobs||[]).filter(e=>jobToday(JOB[e.k].id)); if(S.debuted&&L.length) setTimeout(()=>toast2(`${L.map(e=>`${byId(JOB[e.k].id).n}今天 ${hm(JOB[e.k].from)} ${JOB[e.k].t}`).join("、")}・可以跟去`),1800) }catch(e){ window.logErr?.("個人活動",e) } };
window.SOLO={JOB,WEEKS,X,roll,settle,draft,blocked,follow,send,all,invites,reveal,popOf,sheet};
})();
