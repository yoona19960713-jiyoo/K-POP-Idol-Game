"use strict";
/* =====================================================================
   自製團綜《五個人的星期五》(2027-01-02,使用者同意「照你的建議」的自製綜藝;玩法細節是 Claude 定的)
   現實裡的團綜:團體在自己的頻道拍、成員自己提企劃、播出前看初剪、播出後看留言。
   以前出道後的週五下午只有一小段「自製內容拍攝」(season.js 的 ssn-shoot-1),現在隔週可以拍成完整的一集:
   ① 企劃會:星期一起(手機「行程」)。三個人各提一個企劃,代表選一個、再決定誰跟誰一組。沒選上的下次照樣在。
   ② 跟拍:星期五 13:00~17:00(手機「行程」,或走進攝影棚)。兩次現場選擇,加上分組,決定這一集留下哪三幕。還沒開企劃會也可以當天決定。
   ③ 初剪:隔天起到播出前。提企劃的人會想剪掉其中一幕,可以照她說的,也可以先問她為什麼;再選開頭放哪一幕。有三集(variety_text.js 的 firm)勸過一次她還是想剪,就照她的意思,不扣東西。沒看也沒關係,她們自己剪(照她說的剪掉)。
   ④ 播出:下個星期五 18:00。先看一集剪好的節目(film):精采預告 → 片頭 → 規則卡 → 三幕(字幕、心裡話、計數板、三段放大)→ 單獨採訪 → 片尾和下一次誰想提企劃。
      用的就是跟拍時她們真的說的話,照代表的選擇剪;剪掉的那一幕變成「(中略)」。看完是觀眾的留言、她們一起看的反應。之後隨時可以再看。
   2026-2027 參考的現實團綜(使用者 1/2 14:38「可以參考很多現實偶像拍攝的團綜」):TIME TO TWICE(卡拉 OK 對決、露營、角色扮演公司)、GOING SEVENTEEN(推理、捉迷藏、辯論、沒有流程的旅行、前後集互相接梗)、
   1,2,3 IVE(角色交換、罰則)、LENIVERSE(照成員平常說的話想企劃)。只學形式,內容都是她們自己的。
   選歌那一週(回歸前 22~28 天)不拍,讓給選歌會議(2027-01-02 使用者同意)。
   不變成任務:不放進「代表的待辦」,不評分、不比集數;沒開會、沒去拍、有人生病,什麼都不扣,企劃留到下一次。一個月最多兩集。
   加分很小:跟拍那天大家心情 +5、同組兩人默契 +3;播出時粉絲多一點點;第一次看播出,提企劃的人好感多一點。
   接其他玩法:收工合照放進手機相簿(photo.js)、播出那天她的 STARLOG、粉絲站的留言、宣傳期默契採訪會考(fresh.js)、綜藝服(衣櫃的「綜藝」)。
   文字都在 variety_text.js(加一集不用改這裡)。
   資料:S.variety={plan:{id,cast}, run:{a,b} 正在拍的選擇, told:上次群組說的日子, hi:上次提醒的日子,
     eps:[{id, n 第幾集, shot, air 哪天播, cast, c1, c2, of:{成員:那天穿的}, keep:null 還沒回|0 剪掉|1 留著, open:c1|mid|last, on:真的播出那天, v 觀看(萬), seen}]}
   ===================================================================== */
(()=>{
const T=window.VARIETY_TEXT, IDS=["ys","tr","hy","he","hr"], EPS=Object.fromEntries(T.EP.map(e=>[e.id,e])), START=780, END=1020, AIR=1080, GAP=14;
const err=e=>window.logErr?.("團綜",e), nm=id=>byId(id)?.n||"", X=()=>{ const o=S.variety=S.variety||{}; o.eps=o.eps||[]; return o };
const wdOf=d=>dateOf(d).getDay(), md=d=>{ const t=dateOf(d); return `${t.getMonth()+1}/${t.getDate()}` };
/* ---------- 什麼時候可以拍 ---------- */
const friOf=d=>{ const w=wdOf(d); return w>=1&&w<=5?d+5-w:null };
const last=()=>S.variety?.eps?.at(-1)||null;
const okFri=f=>{ if(f==null||!S.debuted) return false; const p=window.seasonPhase?.(f); return !!p&&["normal","rec"].includes(p.k)&&!window.mileHoliday?.(f)&&!window.occBlocks?.(f,[])&&(!last()||f-last().shot>=GAP) };
const left=()=>{ const had=new Set((S.variety?.eps||[]).map(e=>e.id)); return T.EP.filter(e=>!had.has(e.id)) };
const offers=()=>{ const by=new Set(); return left().filter(e=>!by.has(e.by)&&by.add(e.by)).slice(0,3) };   // 一個人一次提一個
const planOf=()=>{ const p=S.variety?.plan; return p&&EPS[p.id]&&left().some(e=>e.id===p.id)?p:null };
const week=()=>{ const f=friOf(S.day); return f!=null&&left().length&&okFri(f)&&!(f===S.day&&S.min>=END)?f:null };
const away=()=>IDS.filter(id=>!byId(id)||window.sickIs?.(id)||window.soloToday?.(id));
const live=()=>week()===S.day&&S.min>=START-30&&S.min<END;
/* season.js:團綜要拍(或剛拍完)的那個週五,不演平常那段「自製內容拍攝」 */
window.varietyToday=()=>{ try{ return !!S.debuted&&(last()?.shot===S.day||week()===S.day&&!!planOf()) }catch(e){ return false } };

/* ---------- 一集裡留下來的三幕 ---------- */
const clipsOf=(e,all)=>{ const C=EPS[e.id].clip; return [{k:"c1",...C[e.c1]},{k:"mid",...C.mid[e.cast]},...(!all&&e.keep===0?[]:[{k:"last",...C.last}])] };
const openOf=e=>{ const L=clipsOf(e); return L.find(c=>c.k===e.open)||L[0] };
const bgOf_=e=>seasonArt("bg",EPS[e.id].pid,"day");
const vText=v=>v>=100?`${Math.round(v)} 萬`:`${Math.round(v*10)/10} 萬`;
/* 觀眾的留言:開頭那一幕排最前面;剪掉的那一幕會有人發現 */
function fansOf(e){ const E=EPS[e.id], o=openOf(e), r=rng(seedOf(e.shot,"variety",e.id)), k=1+(+S.stats?.fans||0)/60, U=i=>T.USERS[(e.n*3+i)%T.USERS.length];
  const at={c1:150+r()*90|0,mid:470+r()*200|0,last:880+r()*160|0}, tm=c=>({k:c.k,at:`${at[c.k]/60|0}:${pad(at[c.k]%60)}`,text:c.c});
  const L=[tm(o),...clipsOf(e).filter(c=>c.k!==o.k).map(tm),...(e.keep===0?[E.gone]:[]),...[0,1].map(i=>T.ANY[(e.n*2+i)%T.ANY.length].replaceAll("{t}",o.cap.replace(/[「」]/g,"")).replaceAll("{n}",nm(E.by)))];
  return L.map((x,i)=>({day:e.on,user:U(i),...(x.k?x:{text:x}),likes:Math.round((i?60+r()*260:520+r()*400)*k)})) }
{ const f=window.fanPosts; window.fanPosts=()=>{ const L=f?.()||[], o=(S.variety?.eps||[]).filter(e=>e.on!=null&&EPS[e.id]).slice(-3).flatMap(e=>fansOf(e).slice(0,2)); return o.length?[...L,...o].sort((a,b)=>b.day-a.day):L } }

/* ---------- 每天早上:星期一群組說一聲;到了播出時間就播 ---------- */
function morning(){ if(wdOf(S.day)!==1||planOf()||week()==null) return; const o=X(); if(o.told!=null&&S.day-o.told<GAP) return; o.told=S.day;
  const id=offers()[0].by; window.phoneSay?.("group",[[id,T.CALL[id],"smile"]]); window.toastDay?.("這週五可以拍團綜・手機的「行程」開企劃會"); save("auto") }
const due=e=>e.on==null&&(S.day>e.air||S.day===e.air&&S.min>=AIR);
function onAir(e){ const E=EPS[e.id], r=rng(seedOf(e.air,"views",e.id)), fans=+S.stats?.fans||0; if(e.keep==null) e.keep=0; e.open=openOf(e).k; e.on=e.air; e.v=Math.max(2.4,fans*(.28+r()*.14));
  if(S.stats) S.stats.fans=fans+clamp(fans*.004,.2,2); for(const id of IDS) if(S.m[id]) S.m[id].mood=clamp(S.m[id].mood+3,0,100);
  const o=openOf(e), t=dateOf(e.shot); window.phonePost?.({id:E.by,lines:[[E.by,E.post]],code:`variety-${e.id}`,snap:{id:E.by,bg:bgOf_(e),of:e.of?.[E.by]||undefined,e:o.w.includes(E.by)?o.e:"smile",d:`${t.getFullYear()}.${t.getMonth()+1}.${t.getDate()}`}});
  toast2(`團綜第 ${e.n} 集播出了・手機的「行程」可以看`); save(true) }
function tick(){ if(!S.variety) return; const e=S.variety.eps?.find(due); if(e&&EPS[e.id]) onAir(e);
  const p=planOf(); if(p&&S.variety.hi!==S.day&&S.min>=START&&S.min<END&&week()===S.day&&!away().length&&!(typeof V!=="undefined"&&V)){ S.variety.hi=S.day; toast2(`今天下午拍團綜〈${EPS[p.id].t}〉・手機的「行程」可以過去`) } }
{ const d=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ d?.(); try{ morning() }catch(e){ err(e) } } }
{ const t=window.promoDayTick; window.promoDayTick=()=>{ t?.(); try{ tick() }catch(e){ err(e) } } }

/* ---------- 手機「行程」 ---------- */
function rows(){ if(!S.debuted) return []; const R=[], o=S.variety, f=week(), p=planOf(), L=o?.eps||[], go=k=>"vr:"+k;
  if(f!=null){ const E=p&&EPS[p.id], A=f===S.day?away():[], on=live();
    R.push({t:f===S.day?"13:00":md(f),n:E?`團綜〈${E.t}〉`:"團綜・這週五拍什麼",sub:A.length?`${A.map(nm).join("、")}今天不行,企劃留到下次`:E?`${E.n}・${nm(E.by)}的企劃`:`${offers().map(e=>nm(e.by)).join("、")}有想法`,st:on?"now":"",
      go:go(on?"shoot":"plan"),btn:A.length?{t:"下次再拍",off:1}:on?{t:"去拍攝"}:E?{t:"看企劃"}:{t:"開企劃會"}}) }
  for(const e of L) if(e.on==null&&S.day>e.shot) R.push({t:md(e.air),n:`團綜第 ${e.n} 集〈${EPS[e.id].t}〉`,sub:e.keep==null?`${nm(EPS[e.id].by)}想跟你說初剪的事`:"18:00 播出",st:"",go:go("cut:"+e.id),btn:{t:e.keep==null?"看初剪":"再看初剪"}});
  const nw=L.find(e=>e.on!=null&&!e.seen); if(nw) R.push({t:md(nw.on),n:`團綜第 ${nw.n} 集〈${EPS[nw.id].t}〉`,sub:`播出了・觀看 ${vText(nw.v)}`,st:"now",go:go("air:"+nw.id),btn:{t:"一起看"}});
  else if(L.some(e=>e.on!=null)) R.push({t:"",n:`《${T.NAME}》`,sub:`播過 ${L.filter(e=>e.on!=null).length} 集`,st:"",go:go("all"),btn:{t:"重看"}});
  return R }
{ const it=window.promoItin; window.promoItin=()=>{ const b=it?.()||null; try{ const R=rows(); if(!R.length) return b; return b?{...b,rows:[...b.rows,...R]}:{head:"自製團綜",rows:R} }catch(e){ err(e); return b } } }
{ const g=window.promoGo; window.promoGo=k=>{ if(!String(k).startsWith("vr:")) return g?.(k); try{ window.closePhone?.(); const [a,id]=k.slice(3).split(":"), e=id&&(S.variety?.eps||[]).find(x=>x.id===id);
  if(a==="plan") plan(); else if(a==="shoot") shoot(); else if(a==="cut"&&e) cut(e); else if(a==="air"&&e) air(e); else if(a==="all") all() }catch(e){ err(e) } } }
/* 走進攝影棚也能開始(選單多一個選項,game.js 的 menu) */
{ const a=window.dormOpts, b=window.dormBind; window.dormOpts=()=>{ let s=a?.()||""; try{ if(V?.pid==="photo"&&!V.scene&&live()&&!away().length){ const p=planOf(); s+=`<button class="vopt" data-variety>${p?`出發去拍〈${EPS[p.id].t}〉`:"一起想今天團綜拍什麼"}<small>${p?EPS[p.id].n+"・":""}拍到傍晚</small></button>` } }catch(e){ err(e) } return s };
  window.dormBind=()=>{ b?.(); const x=$("#vopts [data-variety]"); if(x) x.onclick=()=>{ leave(); shoot() } } }

/* ---------- 跟拍 ---------- */
const INIT={c1:"a",c2:"a"};
window.varietyChoice=a=>{ try{ const o=X(); (o.run=o.run||{...INIT})[a.k]=a.v }catch(e){ err(e) } };
/* cap 大字幕、pd 製作組的小字幕、in 她的心裡話、hud 計數板 */
window.varietyCap=t=>{ const w=document.querySelector("#vrCam"); if(!w) return; const k=t.slice(0,t.indexOf(":")), [a,b]=t.slice(k.length+1).split("|"), c=w.querySelector(".vr-"+k); if(!c) return;
  if(k==="hud"){ c.innerHTML=`<small>${esc(a)}</small><b>${esc(b)}</b>`; c.classList.add("has") }
  else if(k==="in"){ const im=document.querySelector(`#vppl img[data-id="${a}"]`); if(!im) return; const r=im.getBoundingClientRect(), v=w.getBoundingClientRect(); c.textContent=`(${b})`; c.style.setProperty("--c",byId(a).c); c.style.left=clamp((r.left+r.width/2-v.left)/v.width*100,13,87)+"%" }
  else c.textContent=a;
  c.classList.remove("on"); void c.offsetWidth; c.classList.add("on");
  if(k==="cap"){ window.sfx?.("vrcap"); if(!RMQD.matches) $("#vppl")?.animate([{scale:1},{scale:1.045,offset:.25},{scale:1}],{duration:420,easing:"ease-out"}) } else if(k==="in") window.sfx?.("vrin") };
/* ["@","if:集"]:那一集拍過才留下一條(接前面集數的梗) */
const gag=L=>{ const had=new Set((S.variety?.eps||[]).map(e=>e.id)), o=[]; for(let i=0;i<L.length;i++){ const x=L[i]; if(x[0]==="@"&&x[1].startsWith("if:")){ if(!had.has(x[1].slice(3))) i++; continue } o.push(x) } return o };
function scene(E,cast){ const ch=(C,k,next)=>["a","b"].map(v=>({t:C[v].t,s:C[v].s,to:C[v].to,g:2,r:C[v].r,next,vr:{k,v}}));
  return {code:`variety-${E.id}`,type:"promo",who:IDS,member:E.by,nodes:{start:{L:gag(E.L),C:ch(E.C1,"c1","mid")},mid:{L:gag([...E.mid[cast],...E.L2]),C:ch(E.C2,"c2","fin")},fin:{L:E.fin,C:[]}}} }
/* 攝影機的框、集名、綜藝字幕:只有跟拍的時候有,離開就收掉 */
function frame(E,n){ document.getElementById("vrCam")?.remove(); const v=$("#visit"); if(!v) return; const el=document.createElement("div"); el.id="vrCam"; el.setAttribute("aria-hidden","true"); el.innerHTML=`<div class="vr-tl"><span class="rec">REC</span><span class="vr-hud"></span></div><p class="vr-cap"></p><p class="vr-pd"></p><p class="vr-in"></p>`; v.appendChild(el);
  const ob=new MutationObserver(()=>{ if(!v.classList.contains("on")){ ob.disconnect(); el.remove() } }); ob.observe(v,{attributes:true,attributeFilter:["class"]}) }
function shoot(){ if(!live()){ toast2(week()===S.day?"星期五 12:30 到 17:00 可以去拍攝":"現在沒有要拍的團綜"); return } const A=away(); if(A.length){ toast2(`${A.map(nm).join("、")}今天不行,企劃留到下次`); return }
  if(typeof V!=="undefined"&&V){ toast2("先離開這個房間,再過去"); return } const p=planOf(); if(!p){ plan(true); return }
  slate(EPS[p.id],p) }
/* 開拍前的規則卡:按「開拍」才過去 */
function slate(E,p){ const n=X().eps.length+1, B=page(T.NAME,`第 ${n} 集 ・ ${E.n}`,seasonArt("bg",E.pid,"day"));
  B.innerHTML=`<div class="vr-slate"><div class="vr-sl">${logo()}<span class="vr-kd">${esc(E.kind)}</span><h2>${esc(E.t)}</h2></div><div class="vr-card vr-sc">${ruleHTML(E)}<div class="vr-who">${IDS.map(id=>face(id,id===E.by?"laugh":"smile")).join("")}</div><button class="vr-go" data-roll>開拍</button></div></div>`;
  B.querySelector("[data-roll]").onclick=()=>{ window.sfx?.("shutter"); AFTER=()=>roll(E,p); shut() } }
const ruleHTML=E=>`<h3>今天的規則</h3><p class="vr-big">${esc(E.rule)}</p><dl class="vr-rl">${E.card.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
const logo=()=>`<span class="vr-logo" aria-label="${esc(T.NAME)}"><i>${IDS.map(id=>`<u style="--c:${byId(id).c}"></u>`).join("")}</i><small>五個人的</small><b>星期五</b></span>`;
function roll(E,p){ const o=X(), n=o.eps.length+1; if(typeof V!=="undefined"&&V) return; o.run={...INIT};
  window.visitScene?.(E.pid,{vr:E.id,sn:scene(E,p.cast),who:[...IDS],n:`${T.NAME}・第 ${n} 集`,sub:`〈${E.t}〉 ${E.n}`,bg:seasonArt("bg",E.pid,"day"),done:()=>wrap(E,p,n)}); frame(E,n) }
function wrap(E,p,n){ const o=X(), run=o.run||INIT, of={}; if(o.eps.some(e=>e.id===E.id)) return; for(const id of IDS){ const c=$(`#vppl img[data-id="${id}"]`)?.dataset.of; if(c) of[id]=c }
  const e={id:E.id,n,shot:S.day,air:S.day+7,cast:p.cast,c1:run.c1,c2:run.c2,of,keep:null,open:null,on:null,v:0,seen:0}; o.eps.push(e); o.plan=null; o.run=null; document.getElementById("vrCam")?.remove();
  for(const id of IDS) S.m[id].mood=clamp(S.m[id].mood+5,0,100); IDS.forEach((id,j)=>setTimeout(()=>fx(id,"心情 +5"),j*200)); window.addBond?.(castOf(e).b,3);
  const shot=album(e); window.spendTime?.(Math.max(60,END-S.min),"團綜拍攝"); save(true); toast2(shot?"拍完了・收工合照放進手機相簿,初剪明天看":"拍完了・初剪明天可以看") }
const castOf=e=>EPS[e.id].cast.o.find(c=>c.k===e.cast);
/* 收工合照:只存排法,和相機拍的一樣(photo.js) */
function album(e){ try{ const L=S.photos=S.photos||[]; if(L.length>=200||!window.PHOTO) return false; const b=bgOf_(e).slice(10,-5), by=EPS[e.id].by, ord=[...IDS.filter(i=>i!==by&&i!==e.cast),...(e.cast!==by?[e.cast]:[]),by], x=[.1,.9,.3,.7,.5], f=e.cast===by?[.1,.9,.3,.7,.5]:x;
  L.unshift({i:Date.now().toString(36),f:"l",b,x:.5,l:1,z:"none",g:"none",r:"date",w:ord.map((id,i)=>{ const h=window.HAIR?.get?.(id); return [id,e.of[id]||"",["smile","laugh","smile","laugh","laugh"][i],f[i],.1,1.28,h?.s||"",h?.c||""] }),d:S.day,m:Math.round(S.min),q:null}); return true }catch(x){ err(x); return false } }
/* 跟拍時穿的:綜藝服(有做好立繪的);沒有就是那個地點平常的衣服 */
{ const p=window.promoOutfit; window.promoOutfit=(mid,room)=>{ try{ const k=typeof V!=="undefined"&&V?.scene?.vr; if(k&&EPS[k]?.wear){ const c=window.occLook?.(mid,EPS[k].wear,S.day); if(c) return c } }catch(e){} return p?.(mid,room) } }

/* ============================== 畫面 ============================== */
let W=null, POLL=0, AFTER=null;
function shut(){ if(!W) return; const e=W, f=AFTER; W=AFTER=FILM=null; clearInterval(POLL); e.classList.add("out"); setPause("variety",false); setTimeout(()=>e.remove(),220); f?.() }
window.varietyBack=()=>{ if(!W) return false; if(FILM){ FILM.end(); return true } shut(); return true };
function page(title,sub,bg){ if(W) shut(); FILM=null; W=document.createElement("section"); W.className="vrw"; W.setAttribute("role","dialog"); W.setAttribute("aria-label",title);
  W.innerHTML=`<div class="vr-bg" style="background-image:url(${bg})"></div><header><b>${esc(title)}</b><span>${esc(sub)}</span><button class="vr-x">離開</button></header><div class="vr-b"></div>`; $("#stage").appendChild(W); setPause("variety",true); W.querySelector(".vr-x").onclick=shut; const me=W; let n=0;
  const edge=()=>me.querySelectorAll(".vr-sc").forEach(x=>x.classList.toggle("more",x.scrollHeight-x.clientHeight-x.scrollTop>6)), B=W.querySelector(".vr-b"); new MutationObserver(()=>requestAnimationFrame(edge)).observe(B,{childList:true}); B.addEventListener("scroll",edge,{capture:true,passive:true});
  POLL=setInterval(()=>{ if(++n>30){ clearInterval(POLL); return } me.querySelectorAll("img[data-s]").forEach(im=>{ const [id,of,e]=im.dataset.s.split("|"), u=spr(id,of||null,e); if(im.getAttribute("src")!==u) im.src=u }) },400);   // 衣服比畫面晚讀好:到了就換上
  return B }
const face=(id,e)=>`<span class="pface" style="--c:${byId(id).c};background-image:url(${spr(id,null,e||"smile")})"></span>`;
const talk=([id,t,e])=>id?`<div class="vr-say" style="--c:${byId(id).c}">${face(id,e)}<p><b>${nm(id)}</b>${esc(t)}</p></div>`:`<p class="vr-nar">${esc(t)}</p>`;
/* 一幕的畫面:地點、畫面上的人、綜藝大字 */
const shotHTML=(bg,c,of,cls="")=>`<span class="vr-shot n${c.w.length} ${cls}" style="background-image:url(${bg})">${c.w.map((id,i)=>{ const o=of?.[id]||"", x=i&&c.w.length>1&&["surprise","pout","sad"].includes(c.e)?"smile":c.e; return `<img data-s="${id}|${o}|${x}" src="${spr(id,o||null,x)}" alt="${nm(id)}">` }).join("")}<em>${esc(c.cap)}</em></span>`;
const look=E=>Object.fromEntries(IDS.map(id=>{ let c=""; try{ c=(E.wear&&window.occLook?.(id,E.wear,S.day))||outfitAt(id,E.pid,2)||"" }catch(e){} return [id,c] }));

/* ① 企劃會 */
function plan(now){ const f=week(); if(f==null){ toast2("這週沒有要拍團綜"); return } const O=offers(), p0=planOf(); let sel=EPS[p0?.id]&&O.some(e=>e.id===p0.id)?p0.id:O[0].id, cast=p0?.cast||null;
  const B=page("團綜企劃會",now?"今天下午就拍":f===S.day?"今天下午拍":`${md(f)} 星期五拍`,seasonArt("bg","meeting",SLOTS[S.slot].light));
  function draw(){ const E=EPS[sel], c=E.cast.o.find(x=>x.k===cast); B.innerHTML=`<div class="vr-plan"><div class="vr-of" role="tablist" aria-label="企劃">${O.map(e=>`<button role="tab" data-e="${e.id}" aria-selected="${e.id===sel}" style="--c:${byId(e.by).c}">${face(e.by,e.pitch[0][2])}<span><small>${nm(e.by)} ・ ${e.kind}</small><b>${esc(e.t)}</b></span></button>`).join("")}</div>
      <div class="vr-card vr-sc"><h2>${esc(E.t)}</h2><p class="vr-rule">${esc(E.rule)}<small>${E.n}</small></p><dl class="vr-rl">${E.card.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>${E.pitch.map(talk).join("")}<h3>其他人怎麼說</h3>${E.say.map(talk).join("")}</div>
      <div class="vr-card vr-sc vr-cast"><h3>${esc(E.cast.q)}</h3><div class="vr-two">${E.cast.o.map(x=>`<button data-c="${x.k}" aria-pressed="${x.k===cast}">${face(x.k,"smile")}<b>${x.t}</b></button>`).join("")}</div><div class="vr-re">${c?c.r.map(talk).join(""):""}</div>
      <button class="vr-go" data-ok ${c?"":"disabled"}>${c?(now?"就拍這個,出發":"就拍這個"):"先選一個人"}</button></div></div>`;
    B.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{ if(sel===b.dataset.e) return; sel=b.dataset.e; cast=null; draw() }); B.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ cast=b.dataset.c; draw() });
    B.querySelector("[data-ok]").onclick=()=>{ X().plan={id:sel,cast}; save(true); if(now){ AFTER=()=>setTimeout(shoot,0); shut() } else done_() } }
  function done_(){ const E=EPS[sel], L=O.filter(e=>e.id!==sel); B.innerHTML=`<div class="vr-set">${shotHTML(seasonArt("bg",E.pid,"day"),{w:[E.by],e:E.pitch[1][2],cap:E.t},look(E),"big")}<div class="vr-card"><h3>${f===S.day?"今天":md(f)+" 星期五"} 13:00,${E.n}</h3><p class="vr-nar">到時候從手機的「行程」過去。17:00 以前到都可以。</p>${L.length?`<h3>沒選上的,留到下次</h3>${L.map(e=>talk([e.by,...e.lose])).join("")}`:""}<button class="vr-go" data-bye>知道了</button></div></div>`; B.querySelector("[data-bye]").onclick=shut }
  draw() }

/* ③ 初剪 */
function cut(e){ if(e.on!=null){ air(e); return } const E=EPS[e.id], B=page(`第 ${e.n} 集 初剪`,`〈${E.t}〉 ${md(e.air)} 18:00 播出`,bgOf_(e)); let why=false, held=false, said=null, op=e.open;
  function draw(){ const L=clipsOf(e,true), gone=e.keep===0, pick=e.keep!=null, me=["me"];
    B.innerHTML=`<div class="vr-cut"><div class="vr-3">${L.map((c,i)=>{ const x=c.k==="last"&&gone; return `<button data-o="${c.k}" aria-pressed="${op===c.k}" ${!pick||x?"disabled":""} class="${x?"gone":""}">${shotHTML(bgOf_(e),c,e.of)}<small>${x?"剪掉了":op===c.k?"開頭放這一幕":`第 ${i+1} 幕`}</small></button>` }).join("")}</div>
      <div class="vr-card vr-sc vr-ask">${talk([E.by,...E.ask])}${why?`<p class="vr-me">「為什麼想剪掉?」</p>${talk([E.by,...E.why])}`:""}${held?`<p class="vr-me">${E.keep[0]}</p>${talk([E.by,...E.keep[1]])}`:""}${said!=null?`<p class="vr-me">${said?E.keep[0]:held?"「好,那就剪掉。」":"「好,剪掉。」"}</p>${talk([E.by,...(said?E.keep[1]:held?E.firm:E.cut)])}`:""}
      <div class="vr-bt">${!pick?`<button data-k="0">${held?"「好,那就剪掉。」":"「好,剪掉。」"}</button>${held?"":why?`<button data-k="1">${E.keep[0]}</button>`:`<button data-w>「為什麼想剪掉?」</button>`}`:`<p class="vr-q">${op?"她們說好。下週五播出。":"開頭要放哪一幕?點左邊選一個。"}</p><button class="vr-go" data-ok ${op?"":"disabled"}>就這樣播</button>`}</div></div></div>`;
    B.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ op=b.dataset.o; draw() }); const w=B.querySelector("[data-w]"); if(w) w.onclick=()=>{ why=true; draw() };
    B.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ if(+b.dataset.k&&E.firm){ held=true; draw(); return } said=+b.dataset.k; e.keep=said; if(op==="last"&&!said) op=null; window.applyGain?.(E.by,{s:"陪著",g:2,to:E.by},(i,t)=>fx(i,t)); save(true); draw() });
    const sc=B.querySelector(".vr-ask"); sc.scrollTop=sc.scrollHeight;   // 字放大時,她剛說的話和按鈕要直接看得到
    const ok=B.querySelector("[data-ok]"); if(ok) ok.onclick=()=>{ e.open=op; save(true); shut(); toast2(`〈${E.t}〉${md(e.air)} 18:00 播出`) } }
  draw() }

/* ④ 剪好的一集:全部用跟拍時她們說過的話,照代表的選擇和初剪 */
function cuts(e){ const E=EPS[e.id], op=openOf(e), B=[], hud={v:null};
  const C0=E.clip, CL={mid:C0.mid[e.cast],last:C0.last}, named=t=>IDS.map(i=>[t.indexOf(nm(i)),i]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0])[0]?.[1];   // 旁白說到誰就拍誰;有大字幕的那一下用那一幕的表情
  const sec=(k,L)=>{ let cap="", pd="", inn="", pv=null; for(const [id,t,x] of L){ if(id==="@"){ const i=t.indexOf(":"), a=t.slice(0,i), b=t.slice(i+1); if(a==="cap") cap=b; else if(a==="pd") pd=b; else if(a==="hud") hud.v=b.split("|"); else if(a==="in"){ const [m,y]=b.split("|"); inn=y; B.push({sec:k,who:[m],e:"serious",inn,hud:hud.v,cap,pd}); cap=pd=inn="" } continue }
      const say=id&&id!=="me", pk=!id&&cap&&CL[k], sb=pk?pk.w[0]:id==="me"?x:!id&&named(t)||pv||E.by; B.push({sec:k,who:say?[id,...(pv&&pv!==id&&B.length%2===0?[pv]:[])]:[sb],id,t,e:say?x:pk?pk.e:"neutral",cap,pd,hud:hud.v}); pv=say?id:sb; cap=pd="" }
    if(cap||pd) B.push({sec:k,who:[pv||E.by],e:"surprise",cap,pd,hud:hud.v}) };
  const say=C=>/^[((]/.test(C.t)&&!C.t.includes("「")?["",C.t]:["me",C.t.replace(/^\(小聲\)/,"").replace(/[「」]/g,""),C.to], iv=k=>{ const v=E.iv[k]; B.push({sec:"iv",iv:v[0],who:[v[1][0]],id:v[1][0],t:v[1][1],e:v[1][2]}) };
  B.push({sec:"cold",who:op.w,e:op.e,cap:op.cap,tag:"今天的精采畫面"},{sec:"title"},{sec:"rule"});
  hud.v=null; sec("c1",[...gag(E.L).slice(0,6).filter(x=>x[0]==="@"&&/^(hud|pd|cap)/.test(x[1])).slice(0,2),gag(E.L).filter(x=>x[0]&&x[0]!=="@").slice(0,1)[0],say(E.C1[e.c1]),...E.C1[e.c1].r]);
  sec("mid",gag(E.mid[e.cast])); iv(e.cast);
  if(e.keep===0){ hud.v=null; B.push({sec:"cut",who:[E.by],e:"smile",pd:"(中略)"}) } else { sec("last",gag(E.L2)); sec("last",[say(E.C2[e.c2]),...E.C2[e.c2].r]); iv("by") }
  sec("fin",e.keep===0?E.fin.filter(x=>x[0]!=="@"):E.fin); B.push({sec:"end"}); return B }
function film(e,done){ const E=EPS[e.id], B=cuts(e), bg=bgOf_(e), f=document.createElement("div"), me=W; if(!me) return; f.className="vr-film"; f.setAttribute("role","button"); f.tabIndex=0; f.setAttribute("aria-label","下一個畫面"); let i=-1, tm=0, hold=false, over=false;
  const src=b=>(b.who||[]).map((id,j)=>spr(id,e.of?.[id]||null,j?"smile":b.e)); for(const u of new Set(B.flatMap(src))){ const im=new Image(); im.decoding="async"; im.src=u }
  f.innerHTML=`<div class="vf-bg"></div><div class="vf-p"></div><div class="vf-x"></div><div class="vf-top"><span class="vr-hud"></span><span class="vf-bug">${esc(T.NAME)}</span></div><div class="vf-ct"><button data-pa aria-pressed="false">暫停</button><button data-skip>跳過</button></div><div class="vf-bar">${B.map(()=>"<i></i>").join("")}</div>`;
  const q=x=>f.querySelector(x), bar=[...f.querySelectorAll(".vf-bar i")];
  const end=()=>{ if(over) return; over=true; clearTimeout(tm); FILM=null; f.remove(); done() };
  const arm=b=>{ clearTimeout(tm); if(!hold&&b.sec!=="end") tm=setTimeout(next,b.sec==="title"?3200:b.sec==="rule"?4200:clamp(1300+((b.t||"").length+(b.cap||b.pd||b.inn||"").length)*85+(b.iv?900:0),1900,4800)) };
  function next(){ if(over||W!==me) { clearTimeout(tm); return } if(++i>=B.length){ end(); return } draw(B[i]); arm(B[i]) }
  function draw(b){ bar.forEach((x,j)=>x.classList.toggle("on",j<=i)); const hit=b.cap&&["surprise","laugh","moved","shy"].includes(b.e)&&b.sec!=="cold", sz=b.iv?"iv":["a","b","c"][i%3]; f.dataset.sec=b.sec; f.dataset.sz=b.who?sz:""; f.classList.toggle("dimmed",!b.who); q(".vf-bg").style.cssText=`background-image:url(${bg});transform-origin:${[50,22,78,35,64][i%5]}% ${[42,55,48][i%3]}%`;
    q(".vf-p").innerHTML=b.who?`<div class="vf-z n${b.who.length} ${hit?"hit":""}">${src(b).map((u,j)=>`<img src="${u}" alt="${nm(b.who[j])}">`).join("")}</div>`:"";
    const H=q(".vr-hud"); H.classList.toggle("has",!!b.hud&&!b.iv); if(b.hud){ const h=`<small>${esc(b.hud[0])}</small><b>${esc(b.hud[1])}</b>`; if(H.innerHTML!==h){ H.innerHTML=h; H.classList.remove("on"); void H.offsetWidth; H.classList.add("on") } }
    const X=q(".vf-x"), c=b.id&&byId(b.id)?byId(b.id).c:"#FFE04A";
    if(b.sec==="title"){ X.innerHTML=`<div class="vf-op">${IDS.map((id,j)=>`<span style="--c:${byId(id).c};--i:${j}"><img src="${spr(id,e.of?.[id]||null,"smile")}" alt=""><b>${nm(id)}</b></span>`).join("")}</div><div class="vf-tt">${logo()}<p>第 ${e.n} 集 <b>${esc(E.t)}</b></p></div>`; window.sfx?.("vrtitle"); return }
    if(b.sec==="rule"){ X.innerHTML=`<div class="vf-rule"><span class="vr-kd">${esc(E.kind)}</span>${ruleHTML(E)}</div>`; window.sfx?.("vrcap"); return }
    if(b.sec==="end"){ const N=offers().filter(x=>!planOf()||x.id===planOf().id); X.innerHTML=`<div class="vf-end">${logo()}<dl><div><dt>企劃</dt><dd>${nm(E.by)}</dd></div><div><dt>開頭那一幕</dt><dd>${esc(openOf(e).cap)}</dd></div><div><dt>製作</dt><dd>代表</dd></div></dl>${N.length?`<p class="vf-nx">${N.map(x=>face(x.by,"wink")).join("")}<span>${planOf()?`下一集是${nm(N[0].by)}的企劃`:`下一次,${N.map(x=>nm(x.by)).join("、")}已經舉手了`}</span></p>`:`<p class="vf-nx"><span>謝謝大家的星期五</span></p>`}<button class="vr-go" data-fin>看留言</button></div>`; q("[data-fin]").onclick=x=>{ x.stopPropagation(); end() }; return }
    X.innerHTML=`${b.tag?`<span class="vf-tag">${esc(b.tag)}</span>`:""}${b.iv?`<span class="vf-q">Q. ${esc(b.iv)}</span>`:""}${b.cap?`<p class="vr-cap vf-cap">${esc(b.cap)}</p>`:""}${b.pd?`<p class="vr-pd vf-pd">${esc(b.pd)}</p>`:""}${b.inn?`<p class="vf-in" style="--c:${byId(b.who[0]).c}">(${esc(b.inn)})</p>`:""}${b.t?(b.id?`<p class="vf-say" style="--c:${c}"><b>${b.id==="me"?"代表":nm(b.id)}</b>${esc(b.t)}</p>`:`<p class="vf-nar">${esc(b.t.replace(/^[((]|[))]$/g,""))}</p>`):""}`;
    if(hit) window.sfx?.("vrzoom"); else if(b.cap) window.sfx?.("vrcap"); else if(b.inn) window.sfx?.("vrin") }
  f.onclick=next; f.onkeydown=x=>{ if(x.target===f&&(x.key==="Enter"||x.key===" ")){ x.preventDefault(); next() } };
  q("[data-skip]").onclick=x=>{ x.stopPropagation(); end() }; q("[data-pa]").onclick=x=>{ x.stopPropagation(); hold=!hold; x.target.textContent=hold?"繼續":"暫停"; x.target.setAttribute("aria-pressed",hold); hold?clearTimeout(tm):arm(B[i]) };
  me.appendChild(f); FILM={end,next,B,i:()=>i}; next(); f.focus({preventScroll:true}) }
let FILM=null; window.varietySound=()=>FILM?"map_day":null;

/* 播出、重看 */
function air(e,back){ const E=EPS[e.id], first=!e.seen, L=clipsOf(e), B=page(`第 ${e.n} 集〈${E.t}〉`,`${md(e.on)} 播出 ・ 觀看 ${vText(e.v)}`,bgOf_(e)); let cur=openOf(e);
  if(first){ e.seen=1; window.applyGain?.(E.by,{s:"陪著",g:2,to:E.by},(i,t)=>fx(i,t)); save(true) } if(back) AFTER=back;
  const O=[openOf(e),...L.filter(c=>c.k!==openOf(e).k)];
  function draw(){ B.innerHTML=`<div class="vr-air"><div class="vr-tv"><div class="vr-pv">${shotHTML(bgOf_(e),cur,e.of,"big")}<button data-play aria-label="播放這一集">播放</button></div><div class="vr-3">${O.map((c,i)=>`<button data-p="${c.k}" aria-pressed="${c.k===cur.k}" aria-label="${esc(c.cap)}">${i?`第 ${i+1} 幕`:"開頭"}</button>`).join("")}</div></div>
      <div class="vr-card vr-sc"><h3>她們一起看</h3>${E.air.map(talk).join("")}<h3>留言</h3><ul class="vr-cm">${fansOf(e).map(c=>`<li><small>${esc(c.user)}</small><p>${c.at?`<button data-t="${c.k}" aria-label="看這一幕">${c.at}</button>`:""}${esc(c.text)}</p><span>♡ ${c.likes.toLocaleString()}</span></li>`).join("")}</ul></div></div>`;
    B.querySelector("[data-play]").onclick=()=>film(e,()=>{});
    B.querySelectorAll("[data-p],[data-t]").forEach(b=>b.onclick=()=>{ const q=B.querySelector(".vr-sc").scrollTop; cur=L.find(c=>c.k===(b.dataset.p||b.dataset.t)); draw(); B.querySelector(".vr-sc").scrollTop=q }) }
  draw(); if(first) film(e,()=>{}) }
function all(){ const L=(S.variety?.eps||[]).filter(e=>e.on!=null).reverse(); if(!L.length) return; const B=page(T.NAME,left().length?`播過 ${L.length} 集`:"五個人的企劃都播完了",bgOf_(L[0]));
  B.innerHTML=`<div class="vr-all vr-sc">${L.map(e=>`<button data-a="${e.id}"><span class="vr-ep">${e.n}</span>${shotHTML(bgOf_(e),openOf(e),e.of)}<b>第 ${e.n} 集〈${esc(EPS[e.id].t)}〉</b><small>${nm(EPS[e.id].by)}的企劃 ・ ${md(e.on)} ・ 觀看 ${vText(e.v)}</small></button>`).join("")}</div>`;
  B.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>air(L.find(e=>e.id===b.dataset.a),()=>setTimeout(all,0))) }

/* 宣傳期的默契採訪(fresh.js):最近看過的那一集是誰提的 */
window.varietyQuiz=who=>{ const e=(S.variety?.eps||[]).filter(e=>e.seen&&S.day-e.on<=75).at(-1), by=e&&EPS[e.id]?.by; if(!by||!who.includes(by)||who.length<3) return null;
  return {id:"dyn-variety-"+e.id,cd:45,m:by,q:T.QUIZ.q,a:nm(by)+"。",x:who.filter(i=>i!==by).map(i=>nm(i)+"。"),ok:[[by,...T.QUIZ.ok[by]]],no:[[by,...T.QUIZ.no[by]]]} };
window.VARIETY={EPS,X,week,offers,planOf,live,rows,plan,shoot,cut,air,all,clipsOf,openOf,fansOf,okFri,tick,state:()=>!!W,film:()=>FILM,cuts};
})();
