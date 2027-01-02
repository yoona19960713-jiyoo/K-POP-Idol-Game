"use strict";
/* =====================================================================
   宣傳期跟一整天(2026-12-24,使用者 12/24 同意企劃與三點建議)
   以前打歌日成員早上 6:30 出門,到晚上回宿舍之前都找不到人(一天 36 分鐘裡有 21~31 分鐘是空的);進電視台早上 8 點就能上台、固定扣 3 小時。
   現在:
   - 電視台在打歌日是一個可以待著的地點(地圖的電視台 → 待機室畫面)。成員照階段做不同的事(promo.js 的 promoPhases:
     妝髮 → 彩排 → 午餐、待機 → 鏡頭彩排 → 準備上台 → 生放送 → 下台後),點她就聊那個階段的事;時間照常走,隨時可以回地圖再回來。
     打歌準備單在待機室隨時可以填。
   - 生放送照節目時間開始(週二~四 18:00、週五 17:00、週六 15:30、週日 15:40)。時間到了,在哪裡都能用手機看轉播(左上角的提示、手機行程);
     人在待機室才有「上台前打氣」(全員心情 +5,一天一次)和「下台後」那一段。看完時間來到一位發表之後(開始後 75 分),不再固定扣 3 小時。
     沒看的話,一位發表的時間一到,照當天的準備單(沒填就照上一場)上台,不扣任何東西。在不在場都不影響成績。
   - 保母車:去程(06:30)、去晚上行程的路上、回宿舍,各一段車上的小場景。
   - 出道日、回歸日當天(那天有音樂節目):上午 Showcase,下午進電視台打第一場。
   文字在 promoday_text.js(window.PROMODAY_TEXT);內容庫有 type promo、ev = wait_妝髮等代號 / van_go / van_back / van_next / huddle / lunch / after_win / after_lose 的片段就先演。
   資料:S.pday={day,shown,res,hello,note,talk:{階段:成員}}(每天重來);一天一次的事記在 S.promoGo.done(promo.js)。
   ===================================================================== */
(()=>{
const TX=window.PROMODAY_TEXT||{};
const IDS=["ys","tr","hy","he","hr"], TVP="外出:電視台", CD=4;
const hm2=m=>{ m=((Math.floor(m)%1440)+1440)%1440; return `${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}` };
const PH=()=>{ try{ return window.promoPhases?.(S.day)||null }catch(e){ return null } };
const done=k=>!!window.promoDone?.(k), mark=k=>{ window.promoMark?.(k); save(true) };
const light=()=>SLOTS[S.slot]?.light||"day";
const N=t=>["",t];
function day(){ if(!S.pday||S.pday.day!==S.day){ let shown=0; try{ shown=window.stageDoneToday?.()?1:0 }catch(e){} S.pday={day:S.day,shown,talk:{}} } return S.pday }
const curPhase=P=>{ let c=null; for(const p of P.list) if(S.min>=p.at) c=p; return c&&S.min<P.leave?c:null };
/* 現在在待機室的人:進電視台之後、離開之前;生放送那 75 分鐘在台上(生病在宿舍休息的不算) */
const atTv=P=>P&&S.min>=P.arrive&&S.min<P.leave;
const present=P=>{ if(!atTv(P)) return []; const p=curPhase(P); if(p?.k==="live") return []; return M.filter(m=>!String(S.where[m.id]||"").startsWith("bed_")&&!window.sickIs?.(m.id)) };
const txKey=(P,p)=>P?.first&&p?.k==="makeup"?"touch":p?.k;   // 出道日、回歸日下午才進電視台:第一個階段用「補妝」那一組文字
const showSub=P=>{ const T=window.promoToday?.(), i=T?.idx; return `${P.show}${i!=null?`・〈${T.P.title||""}〉第 ${i-(window.promoFirstIdx?.(T.P)||0)+1} 場`:""}` };

/* ---------- 片段:內容庫優先,沒有用內建的(同一格兩段輪流,隔 4 天才會再演;都看過就用一句短的) ---------- */
const fromLib=(ev,id)=>{ try{ const P=window.scriptsPool, K=window.scriptsPick; if(!P||!K) return null; return K(P({types:["promo"],ev,member:id}))||null }catch(e){ window.logErr?.("跟一整天",e); return null } };
const speakers=sn=>[...new Set(Object.values(sn.nodes||{}).flatMap(n=>[...(n.L||[]),...(n.C||[]).flatMap(c=>c.r||[])].map(l=>l[0])))].filter(x=>IDS.includes(x));
const mk=(code,id,x)=>({code,type:"promo",who:x.who||[id],member:id,nodes:{start:{L:x.L,C:(x.C||[]).map(([t,s,r,to])=>({t,s,to:to||id,g:2,r}))}}});
function pickOf(list,prefix,id){ const L=(list||[]).map((x,i)=>({x,code:`${prefix}-${i+1}`}));
  const fresh=L.filter(o=>S.seen[o.code]==null), cool=L.filter(o=>S.seen[o.code]!=null&&S.day-S.seen[o.code]>=CD).sort((a,b)=>S.seen[a.code]-S.seen[b.code]);
  const o=fresh[0]||cool[0]; return o?mk(o.code,id,o.x):null }
const rot=(k,n=5)=>IDS[Math.abs(S.day*7+k)%n];
const focusOf=(k,ids)=>{ const f=rot(k); return ids.includes(f)?f:ids[0] };
/* 在待機室演一段:背景用待機室的四個時段;演完扣時間 */
function roomScene(sn,who,sub,cost,after,n){ if(V||!sn) return;
  window.visitScene?.("tvroom",{sn,who,n:n||"電視台・待機室",sub,bg:`assets/bg/backstage_${light()}.webp`,done:()=>{ try{ after?.() }catch(e){ window.logErr?.("跟一整天",e) } window.spendTime?.(cost,"待機室"); save(true) }}) }

/* ---------- 點成員:聊這個階段的事 ---------- */
function talkTo(id){ const P=PH(), p=P&&curPhase(P); if(!p||V||!present(P).some(m=>m.id===id)) return;
  const dn=window.promoDownOf?.(id);
  if(dn){ if(dn.day===S.day){ window.promoComfortNow?.(); return }   // 今天台上失誤的她:安慰(promo.js)
    const cs=window.promoTalk?.(id,"tvroom"); if(cs){ roomScene({...cs,who:[id]},[id],`${p.n}・${hm2(S.min)}`,15); return } }   /* 昨天沒在場的那場:今天在待機室找她,也是安慰 */
  const d=day(), key=p.k+":"+id, m=byId(id), sub=`${p.n}・${hm2(S.min)}`;
  let sn=window.weekStoryAtTv?.(id,p.k)||null, cost=15;   // 一週支線:下台後她來找你(weekstory.js)
  const tk=txKey(P,p);
  if(!sn&&!d.talk[key]){ const lib=fromLib("wait_"+tk,id); sn=lib?{...lib,who:[id]}:pickOf(TX.WAIT?.[tk]?.[id],`pd-${tk}-${id}`,id) }
  if(!sn){ const t=TX.SHORT?.[tk]?.[id]||`(${m.n}正忙著,對你點了點頭。)`; sn={code:`pd-short-${tk}-${id}`,type:"promo",who:[id],member:id,demoLine:1,nodes:{start:{L:[N(t)],C:[]}}}; cost=5 }
  d.talk[key]=1; S.lastTalk={id,day:S.day}; window.missSeen?.(id);
  roomScene(sn,[id],sub,cost) }
/* ---------- 一天一次的三段:午餐、上台前打氣、下台後 ---------- */
function groupScene(kind){ const P=PH(), p=P&&curPhase(P), ids=present(P).map(m=>m.id); if(!p||V||!ids.length||done(kind)) return;
  let ev=kind, list, cost=15, after=null, lead;
  if(kind==="lunch"){ lead=focusOf(2,ids); list=TX.LUNCH; cost=30 }
  else if(kind==="huddle"){ lead=focusOf(4,ids); list=TX.HUDDLE; cost=10; if(P.first&&window.promoInfo?.()?.kind==="debut"&&TX.HUDDLE_DEBUT&&ids.includes("ys")){ list=TX.HUDDLE_DEBUT; lead="ys"; ev="huddle_debut" }
    after=()=>{ for(const x of ids){ const s=S.m[x]; if(s) s.mood=clamp(s.mood+5,0,100) } ids.forEach((x,j)=>setTimeout(()=>fx(x,"心情 +5"),j*200)) } }
  else if(kind==="after"){ const win=!!day().res?.win; ev=win?"after_win":"after_lose"; lead=focusOf(1,ids); list=win?TX.AFTER?.win:TX.AFTER?.lose }
  else return;
  const lib=fromLib(ev,lead)||fromLib(ev,"all"), x=(list||{})[lead]||Object.values(list||{})[0];
  const sn=lib||(x?mk(`pd-${ev}-${lead}`,lead,x):null); if(!sn) return;
  const spk=speakers(sn).filter(i=>ids.includes(i)), who=spk.length?spk:[lead];
  mark(kind); roomScene(sn,who,`${p.n}・${hm2(S.min)}`,cost,()=>{ after?.(); window.applyGain?.(lead,{s:"陪著",g:1,to:lead},()=>{}) }) }

/* 名場面、同業串場(fresh.js) */
const freshGo=()=>{ const P=PH(), p=P&&curPhase(P); if(p&&!V) window.freshTvGo?.(p,present(P).map(m=>m.id),(sn,who,cost,after,n)=>roomScene(sn,who,`${p.n}・${hm2(S.min)}`,cost,after,n)) };

/* ---------- 保母車 ---------- */
const vanWin=(P,kind)=>kind==="go"?[(P.first?P.arrive-30:390)-30,P.arrive]:kind==="next"?(P.ex?[P.live+75,P.ex.at]:null):[(P.ex?P.ex.at+P.ex.dur:P.leave)-15,P.back];
let AFTER_VISIT=null;   // 對話關掉之後接著做的事(進待機室、接著去簽售會)
window.promoVan=kind=>{ const P=PH(); if(!P||V){ if(!P) toast2("今天沒有這個行程"); return } const w=vanWin(P,kind), k="van_"+kind;
  if(!w||done(k)){ toast2(done(k)?"這一趟已經一起搭過了":"今天沒有這一趟"); return }
  if(S.min<w[0]){ toast2(`${hm2(w[0])} 以後才能一起搭車`); return } if(S.min>=w[1]){ toast2("保母車已經開走了"); return }
  window.closePhone?.();
  const ids=M.map(m=>m.id).filter(id=>!window.sickIs?.(id)); if(!ids.length) return;
  const fk=kind==="go"&&P.first?(window.promoInfo?.()?.kind==="debut"?"debut":"comeback"):"";   // 出道日、回歸日:Showcase 結束後下午去電視台,用那天專用的一段
  const lead=fk?(ids.includes("ys")?"ys":ids[0]):focusOf(kind==="go"?0:kind==="back"?3:6,ids), ev=fk?"van_first_"+fk:"van_"+kind;
  const lib=fromLib(ev,lead)||fromLib(ev,"all");
  const sn=lib||pickOf(fk?[TX.VAN?.first?.[fk]].filter(Boolean):kind==="next"?[TX.VAN?.next?.[lead]].filter(Boolean):TX.VAN?.[kind]?.[lead],`pd-${ev}-${lead}`,lead)
    ||{code:`pd-short-${ev}`,type:"promo",who:[lead],member:lead,demoLine:1,nodes:{start:{L:[N(TX.VAN_SHORT?.[fk?"first":kind]||"(車裡很安靜,只有導航的聲音。)")],C:[]}}};
  const spk=speakers(sn).filter(i=>ids.includes(i)), who=spk.length?spk:[lead];
  const to=kind==="go"?"往電視台":kind==="next"?`往${P.ex?.n||"下一個行程"}`:"回宿舍";
  mark(k);
  window.visitScene?.("van",{sn,who,n:"保母車",sub:`${SLOTS[S.slot].n}・${hm2(S.min)}・${to}`,bg:seasonArt("bg","van",light()),done:()=>{
    const add=Math.max(10,w[1]-S.min), used=window.spendTime?.(add,"保母車")||0; if(used) toast2(`保母車・${to}・${fmtMin(used)}`);
    if(kind==="go") AFTER_VISIT=()=>open(); else { close(true); if(kind==="next"&&P.ex) AFTER_VISIT=()=>window.promoGo?.(P.ex.k) }
    save(true) }}) };

/* ---------- 生放送:時間到才上台;在哪裡都能看轉播 ---------- */
window.promoLiveGate=()=>{ const P=PH(); if(!P) return null; const now=window.gameState().min; return {at:P.live,now,open:now>=P.live&&now<P.live+75,t:hm2(P.live),endT:hm2(P.live+75)} };
window.promoAtTv=()=>!!TV;
window.promoWatchLive=()=>{ const P=PH(); if(!P||V) return; if(day().shown){ toast2("今天的打歌已經結束了"); return }
  if(S.min<P.live){ toast2(`生放送 ${hm2(P.live)} 開始`); return } if(S.min>=P.live+75) return;
  window.closePhone?.(); (window.stageGoConfirm||window.openStageRoom)?.() };
/* 上台算完結果(stage.js → growth.js onShowResult):記下今天這場;自己看的那場,時間來到一位發表之後 */
window.promoDayOnResult=r=>{ try{ const T=window.promoToday?.(); if(!T||T.idx!==r.i) return; const d=day(); d.shown=1; d.res={win:!!r.win,grade:r.grade||"",show:r.sh?.n||""}; pill() }catch(e){ window.logErr?.("跟一整天",e) } };
window.promoLiveSpend=()=>{ const P=PH(); if(!P) return window.spendTime?.(180,"打歌")||0; return window.spendTime?.(Math.max(0,P.live+75-S.min),"打歌")||0 };
function autoShow(P){ const T=window.promoToday?.(); if(!T||T.idx==null) return; const d=day();
  try{ window.stageCatchUp?.(T.idx+1,window.promoFirstIdx?.(T.P)||0) }catch(e){ window.logErr?.("跟一整天",e) }
  d.shown=1; const r=d.res; if(r) toast("生放送結束",`《${r.show||P.show}》・${r.win?"拿下一位!":`第二名・評價 ${r.grade}`}`); save(true); renderAll() }

/* ---------- 左上角的提示:保母車要出發了、生放送開始了 ---------- */
function pillState(){ const P=PH(); if(!P||TV||V) return null; const now=S.min, d=day();
  if(!d.shown&&now>=P.live&&now<P.live+75) return {k:"live",t:"生放送中",s:`《${P.show}》・看轉播`,live:1};
  for(const kind of ["go","back"]){ const w=vanWin(P,kind); if(w&&now>=w[0]&&now<w[1]&&!done("van_"+kind)) return {k:"van:"+kind,t:kind==="go"?`保母車 ${hm2(P.first?P.arrive-30:390)} 出發`:"保母車・回宿舍",s:"一起搭車"} }
  return null }
let PILL_K="";
function pill(){ let el=document.getElementById("pdPill"); const st=pillState(), key=st?st.k+"|"+st.t:"";
  if(key===PILL_K&&(el||!st)) return; PILL_K=key;
  if(!st){ el?.remove(); return }
  if(!el){ el=document.createElement("button"); el.id="pdPill"; el.className="pd-pill"; $("#stage").appendChild(el) }
  el.classList.toggle("live",!!st.live); el.innerHTML=`<i></i><b>${esc(st.t)}</b><span>${esc(st.s)}</span>`;
  el.onclick=()=>{ if(st.k==="live") window.promoWatchLive(); else window.promoVan(st.k.slice(4)) } }
/* 時鐘每走一次(game.js tick):今天的提示、生放送開始的通知、沒看的那場自動上台 */
window.promoDayTick=()=>{ const P=PH(); if(!P){ if(PILL_K) pill(); return } const d=day(), now=S.min;
  if(!d.hello){ d.hello=1; if(now<P.arrive) setTimeout(()=>{ if(PH()&&!V) toast("今天有打歌",`《${P.show}》・${P.first?"上午 Showcase":"06:30 保母車出發"}・${hm2(P.live)} 生放送`) },2600) }
  if(!d.shown&&now>=P.live&&now<P.live+75&&!d.note){ d.note=1; toast("生放送開始",`《${P.show}》・${TV?"待機室的螢幕亮了":"可以用手機看轉播"}`); window.feedback?.("s"); if(TV) render() }
  if(!d.shown&&now>=P.live+75) autoShow(P);
  pill() };

/* ---------- 地圖上的電視台 ---------- */
window.tvPin=()=>{ const P=PH(); if(!P) return null; const now=S.min, p=curPhase(P), ppl=present(P);
  if(now<P.arrive) return {sub:`${hm2(P.arrive)} 進待機室`,ppl:[]};
  if(now>=P.leave) return {sub:"今天的錄影結束了",ppl:[]};
  if(p?.k==="live") return {sub:`生放送中・${esc(P.show)}`,ppl:[]};
  return {sub:`${p?.n||""}・${ppl.length} 人在待機室`,ppl} };

/* ---------- 待機室畫面 ---------- */
let TV=null;
const XS=[20,30,40,50,60];
function open(){ const P=PH(); if(!P){ window.openStageRoom?.(); return } if(V) return;
  if(!TV){ const el=document.createElement("div"); el.id="tvRoom"; el.className="scene pd-room hide";
    el.innerHTML=`<div class="art" id="tvRoomArt"></div><div class="pd-vg"></div><div class="pd-figs"></div><div class="pd-note"></div><aside class="pd-pan"></aside><button class="pd-back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>地圖</button>`;
    $("#inside").after(el); TV={el}; el.querySelector(".pd-back").onclick=()=>close();
    requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove("hide"))) }
  render(); pill(); window.renderAll?.() }
function close(quiet){ if(!TV) return; const el=TV.el; TV=null; el.classList.add("hide"); setTimeout(()=>el.remove(),quiet?0:450); pill(); if(!quiet) window.renderAll?.() }
window.openTvRoom=open; window.closeTvRoom=()=>close();
window.tvRoomBack=()=>{ if(!TV) return false; close(); return true };
let SIG="";
function render(){ if(!TV) return; const P=PH(); if(!P){ close(); return }
  if(AFTER_VISIT&&!V){ const f=AFTER_VISIT; AFTER_VISIT=null; setTimeout(f,80) }
  const el=TV.el, p=curPhase(P), ppl=present(P), d=day(), now=S.min, ok=!!window.stagePlanOk?.();
  const DO=TX.DOING?.[txKey(P,p)]||{}, isDown=id=>!!window.promoDownOf?.(id);
  const src=Object.fromEntries(ppl.map(m=>[m.id,spr(m.id,outfitAt(m.id,"tvroom",S.slot),isDown(m.id)?"sad":DO[m.id]?.[1]||"neutral")]));   // 造型立繪讀好以後網址會變,要跟著重畫
  const fb=window.freshTvBtns?.(p,ppl.map(m=>m.id))||[];   // 名場面、同業(fresh.js)
  const sig=[S.day,p?.k||"",light(),IDS.map(i=>window.weekStoryAtTv?.(i,p?.k)?1:0).join(""),d.shown,d.res?1:0,ok?1:0,fb.join(),done("lunch"),done("huddle"),done("after"),done("van_next"),done("van_back"),now<P.arrive?0:now>=P.leave?2:1,now>=vanWin(P,"back")[0]?1:0,IDS.map(i=>isDown(i)?1:0).join(""),ppl.map(m=>src[m.id]).join(",")].join("|");
  if(sig===SIG&&el.dataset.ok) return; SIG=sig; el.dataset.ok="1";
  el.querySelector("#tvRoomArt").style.backgroundImage=`url(assets/bg/backstage_${light()}.webp)`;
  el.querySelector(".pd-figs").innerHTML=ppl.map(m=>{ const i=IDS.indexOf(m.id), h=61*m.cm/168, b=11+(i%2?3:0), down=isDown(m.id);
    return `<img class="pd-f" alt="" src="${src[m.id]}" style="left:${XS[i]}%;bottom:${b}%;height:${h}%">
      <button class="pd-hit" data-m="${m.id}" style="left:${XS[i]}%;bottom:${b}%;height:${h}%" aria-label="${m.n}"></button>
      <span class="pd-nm${down?" down":""}" style="left:${XS[i]}%;bottom:${i%2?17:9}%;--c:${m.c}"><b>${m.n}</b><small>${esc(down?"低著頭":window.weekStoryAtTv?.(m.id,p?.k)?"在找你":DO[m.id]?.[0]||p?.n||"")}</small></span>` }).join("");
  const note=now<P.arrive?`她們還在路上,${hm2(P.arrive)} 才會進待機室。`:now>=P.leave?"今天的錄影結束了,待機室的燈關了一半。":p?.k==="live"?(d.shown?"台上還在進行後半段的節目,她們等一下就回來。":"五個人都上台了。牆上的螢幕正在播現場。"):!ppl.length?"待機室裡沒有人。":"";
  const ne=el.querySelector(".pd-note"); ne.textContent=note; ne.hidden=!note;
  const rows=P.list.filter(x=>x.k!=="after").map(x=>{ const nx=P.list[P.list.indexOf(x)+1], end=nx?nx.at:P.leave, st=now>=end?"done":now>=x.at?"now":""; return `<div class="r ${st}"><b>${hm2(x.at)}</b><i></i><span>${x.n}</span></div>` }).join("");
  const B=[];   // 這個階段能做的事
  if(p?.k==="lunch"&&ppl.length&&!done("lunch")) B.push(["lunch","一起吃午餐","約 30 分"]);
  if(p?.k==="ready"&&ppl.length&&!done("huddle")) B.push(["huddle","上台前打氣",window.realMode?.()?"讓大家打起精神":"全員心情 +5"]);
  if(p?.k==="live"&&!d.shown) B.push(["live","看轉播","生放送開始了",1]);
  if(p?.k==="after"&&ppl.length){ if(d.res&&!done("after")&&!IDS.some(i=>window.promoDownOf?.(i))) B.push(["after","跟大家說說話","下台後"]);
    if(P.ex&&!done("van_next")) B.push(["van:next","跟她們上車",`${P.ex.n} ${hm2(P.ex.at)}`]);
    if(!P.ex&&!done("van_back")&&now>=vanWin(P,"back")[0]) B.push(["van:back","一起搭車回宿舍",""]) }
  B.push(...fb);
  const res=d.res, plan=d.shown?`<div class="pd-res${res?.win?" win":""}">${res?(res.win?"今天:一位!":`今天:第二名・評價 ${esc(res.grade)}`):"今天的打歌結束了"}</div>`
    :`<button class="pd-bt sub" data-do="plan"><b>打歌準備單</b><small class="${ok?"ok":"no"}">${ok?"已確認":"還沒確認"}</small></button>`;
  el.querySelector(".pd-pan").innerHTML=`<h3>電視台・待機室<small>${esc(showSub(P))}</small></h3><div class="pd-rows">${rows}</div>
    ${B.map(([k,t,s,hot])=>`<button class="pd-bt${hot?" glow":""}" data-do="${k}"><b>${t}</b>${s?`<small>${esc(s)}</small>`:""}</button>`).join("")}${plan}`;
  el.querySelectorAll(".pd-hit").forEach(b=>b.onclick=()=>talkTo(b.dataset.m));
  el.querySelectorAll("[data-do]").forEach(b=>b.onclick=()=>{ const k=b.dataset.do;
    if(k==="plan") window.openStageRoom?.(); else if(k==="live") window.promoWatchLive(); else if(k.startsWith("van:")) window.promoVan(k.slice(4)); else if(k==="fresh") freshGo(); else groupScene(k) }) }
/* game.js 的 renderAll 每次重畫都會叫(換階段、對話關掉、設施關掉) */
window.tvRoomRender=()=>{ try{ if(AFTER_VISIT&&!V&&!TV){ const f=AFTER_VISIT; AFTER_VISIT=null; setTimeout(f,80) } if(TV) render(); pill() }catch(e){ window.logErr?.("跟一整天",e) } };
})();
