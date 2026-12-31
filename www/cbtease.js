"use strict";
/* =====================================================================
   回歸預告日程(2026-12-26 使用者選「先出道前,再做回歸」):企劃室定好回歸日以後出現,回歸前 16 天起可以公開,一共 11 次。
   日程表 → 五個人的概念照(誰先、穿哪一套、在哪裡拍)→ 曲目表 → 試聽 12 秒 → 兩支 MV 預告 → 前一晚的直播。
   - 和出道預告(tease.js)同一套畫面與決定卡片;入口:手機最下面那一條、企劃室「排預告日程」
   - 沒有懲罰:不公開也不會怎樣;全部公開完,話題度(S.hype)一共 +10,和出道預告一樣
   資料:S.cbt={cb:回歸日, n:第幾次回歸, list:[{k,id,opt,look,bg,t0,day,cap}], when:{"concept#2":回歸前幾天}, done}
        日期存「回歸前幾天」,回歸日改了,排好的日程會跟著移;取消回歸日時留著,下次定日期接著用
   文字:cbtease_text.js(window.CBTEASE_TEXT)
   ===================================================================== */
(()=>{
const {shell,closeCard,card,fill:F,scene:fillScene,md,wd}=window.TEASE.ui, TX=window.CBTEASE_TEXT;
const SPAN=16, HYPE=10/11, SEC=12;
/* [種類, 建議在回歸前幾天] */
const PLAN=[["plan",16],["concept",14],["concept",13],["concept",12],["concept",11],["concept",10],["track",8],["snip",6],["mv",5],["mv",3],["live",1]];
const KIND={
  plan:{n:"日程表",t:1,q:"公開日程表,請誰來說?",sub:""},
  concept:{n:"概念照",t:5,q:"下一位,放誰的概念照?",sub:"穿哪一套?",from:1080,to:1410},
  track:{n:"曲目表",t:1,q:"曲目表,請誰介紹?",sub:"公開的內容"},
  snip:{n:"試聽片段",t:1,q:`試聽 ${SEC} 秒,請誰來放?`,sub:"放哪一段?"},
  mv:{n:"MV 預告",t:2,q:"MV 預告,放哪一段?",sub:"從哪裡開始?",from:1080,to:1410},
  live:{n:"倒數直播",t:1,q:"回歸前一晚,誰主持?",sub:"聊什麼?",from:1140,to:1380}};
const SCENE=[["photo","攝影棚","assets/bg/photo_evening.webp"],["stage","舞台","assets/bg/ev_stage.webp"],["street","街頭","assets/bg/street_evening.webp"],["river","漢江","assets/bg/river_evening.webp"],["roof","頂樓","assets/bg/roof_night.webp"]];
const TOPIC=[["day","最近的事"],["secret","新歌的祕密"],["qa","回答留言"]];
const WALLBG="assets/bg/ev_showcase.webp", bgOf=k=>seasonUrl((SCENE.find(s=>s[0]===k)||SCENE[0])[2]);
/* ---------- 狀態 ---------- */
const X=()=>S.cbt;
function ensure(){ const cb=S.comeback; let t=S.cbt;
  if(t&&!t.done&&cb==null&&S.promo?.kind==="comeback"&&S.promo.start>=t.cb){ t.done=1; return t }   // 回歸了:留著可以回頭看
  if(cb!=null){ if(!t||t.done) t=S.cbt={cb,n:Math.max(1,(S.promoHist||[]).length),list:[],when:{}}; t.cb=cb } return t }
const dd=()=>X().cb-S.day, open_=()=>{ ensure(); return S.comeback!=null&&!!X()&&!X().done }, active=()=>open_()&&dd()>=1&&dd()<=SPAN;
const cnt=k=>X().list.filter(e=>e.k===k).length, shown=id=>X().list.some(e=>e.k==="concept"&&e.id===id), today=()=>X().list.some(e=>e.day===S.day);
window.cbTeaseSync=ensure; window.cbTeaseCan=()=>{ const t=ensure(); return !!t&&(open_()||t.list.length>0) };
const inn=()=>{ const h=window.mileHolidayOf?.(S.day), ids=M.map(m=>m.id).filter(id=>!window.sickIs?.(id)); return h?.stay?.length?ids.filter(id=>h.stay.includes(id)):h?[]:ids };   // 連假回家的人不在
/* 還沒公開的排出日期(一天一件;直播固定在前一晚) */
function plan(when){ const t=X(), used={}, out=[]; for(const [k,o] of PLAN){ used[k]=(used[k]||0)+1; if(used[k]>cnt(k)){ const key=`${k}#${used[k]}`; out.push({k,key,want:t.cb-(when?.[key]??o)}) } }
  const last=out.find(x=>x.k==="live"); out.sort((a,b)=>a.want-b.want); let d=Math.max(S.day+(today()?1:0),t.cb-SPAN)-1;
  for(const x of out){ if(x===last){ x.day=t.cb-1; continue } x.day=Math.max(x.want,d+1); d=x.day }
  return out.filter(x=>x===last?x.day>=S.day:x.day<t.cb-1).sort((a,b)=>a.day-b.day) }
const upcoming=()=>open_()?plan(X().when):[];
function move(key,day){ const U=upcoming(), it=U.find(x=>x.key===key), W=Object.fromEntries(U.map(x=>[x.key,x.day])); if(!it||it.k==="live") return null;
  const o=U.find(x=>x.day===day&&x!==it); if(o?.k==="live") return null; if(o) W[o.key]=it.day; W[key]=day;
  for(const k of new Set([it.k,o?.k])){ const ks=U.filter(x=>x.k===k).map(x=>x.key).sort(), ds=ks.map(q=>W[q]).sort((a,b)=>a-b); ks.forEach((q,i)=>W[q]=ds[i]) }
  const off=Object.fromEntries(Object.entries(W).map(([q,v])=>[q,X().cb-v])), P=plan(off); return P.length===U.length&&P.every(x=>W[x.key]===x.day)?off:null }
/* 現在能不能公開;"" = 可以 */
function why(k){ const K=KIND[k]; if(!open_()) return "已經回歸了"; if(cnt(k)>=K.t) return "已經公開了"; if(dd()>SPAN) return `${md(X().cb-SPAN)} 起`; if(dd()<1) return "今天回歸"; if(today()) return "今天已經公開過了";
  if(k==="live"&&dd()>1) return `${md(X().cb-1)} 晚上`; if(k==="live"&&!inn().length) return "今天大家放假";
  if(K.from&&S.min<K.from) return `今天 ${hm(K.from)} 起`; if(K.to&&S.min>=K.to) return "今天來不及了"; return "" }
const slotName=u=>u.k==="concept"?`第 ${u.key.split("#")[1]} 位`:u.k==="mv"?`MV 預告 ${u.key.split("#")[1]}`:KIND[u.k].n;
const nthOf=e=>X().list.filter(q=>q.k===e.k).indexOf(e)+1;
const entryName=e=>e.k==="concept"?`${byId(e.id).n}・概念照`:e.k==="mv"?`MV 預告 ${nthOf(e)}`:KIND[e.k].n;
const title=()=>`第 ${X().n} 次回歸`;
const pickN=L=>L[(Math.max(1,X().n)-1)%L.length];
/* 新歌:企劃室現在那一首主打;和上一張一樣就是還沒準備好 */
function song(){ const A=window.SONGS_API; if(!A) return null; const L=A.albums?.()||[], cur=L.find(a=>a.current)||(X()?.done?L.at(-1):null); if(!cur) return null; return cur.tracks.find(t=>t.id===cur.title)||cur.tracks.find(t=>!t.inst)||null }
const songName=()=>{ const n=song()?.name; return n&&n!=="未命名"?`〈${n}〉`:"新歌" };
const trackNames=()=>{ const A=window.SONGS_API, cur=(A?.albums?.()||[]).find(a=>a.current); return (cur?.tracks||[]).filter(t=>!t.inst).map(t=>({n:t.name&&t.name!=="未命名"?t.name:"還沒取名",main:t.id===cur.title})) };
/* 試聽、MV 可以從哪裡開始 */
function points(){ const T=song(); let L=null; try{ L=T&&window.songTimeline?.(T) }catch(e){} const secs=L?.secs||[], ch=secs.filter(s=>s.chorus), v=secs.find((s,i)=>!s.chorus&&s.lines>0);
  const line=s=>s&&L.ev.find(e=>e.si===s.si&&e.zh)?.zh||"";
  return {intro:{n:"開頭",t0:0,line:""},verse:{n:"第一段",t0:v?.t0||0,line:line(v)},chorus:{n:"副歌",t0:ch[0]?.t0||0,line:line(ch[0])},end:{n:"最後一次副歌",t0:ch.at(-1)?.t0||0,line:line(ch.at(-1))}} }
/* ---------- 造型 ---------- */
const slotOfMid=mid=>Object.keys(WMEM).find(s=>WMEM[s]===mid);
function looksOf(mid){ const key=`a${(S.promoHist||[]).length+1}`, sl=slotOfMid(mid), rank=l=>(l.album===key?0:4)+(l.occasion==="寫真"?0:1);
  return Object.values(ITEMS).filter(l=>l&&(!l.kind||l.kind==="look")&&!l.deleted&&["寫真","打歌舞台"].includes(l.occasion)&&l.members?.[sl]?.sprites).sort((a,b)=>rank(a)-rank(b)||(b.updatedAt||0)-(a.updatedAt||0)).slice(0,8) }
const dyn=(code,mid)=>window.DYN?.[code+"@"+mid];
async function wear(code,mid,ms=5000){ if(!code) return; window.needDyn?.(code,mid,true); for(let t=0;t<ms&&!dyn(code,mid);t+=120) await new Promise(r=>setTimeout(r,120)) }
const body=(mid,code)=>spr(mid,code||null,"smile");
/* ---------- 手機最下面那一條:回歸前 16 天起,左邊回歸預告、右邊音源榜 ---------- */
window.cbTeaseDockHTML=()=>{ ensure(); if(!active()) return ""; const ch=window.chartDockHTML?.()||"", u=upcoming()[0], ok=u&&u.day===S.day&&!why(u.k);
  return `<div class="cbdocks"><button class="pdock pchw tzdock" data-app="cbtease" aria-label="回歸預告日程"><span class="t"><small>回歸預告</small><b>D-${dd()}</b></span>${ok?`<i class="dot" aria-label="今天可以公開"></i>`:""}</button>${ch}</div>` };
/* ---------- 日程(整頁) ---------- */
let W=null, PICK=null, RV=null, SEL=null, STOP=null;
const closeWall=()=>{ if(!W) return; const e=W; W=null; PICK=null; e.classList.add("out"); setPause("cbwall",false); setTimeout(()=>e.remove(),300) };
window.cbTeaseOpen=()=>{ if(!window.cbTeaseCan()) return; if(!W){ W=document.createElement("div"); W.className="tzw cb"; W.setAttribute("role","dialog"); W.setAttribute("aria-label","回歸預告日程"); $("#stage").appendChild(W); setPause("cbwall",true) } PICK=null; wall();
  const miss=X().list.filter(e=>e.k==="concept"&&e.look&&!dyn(e.look,e.id)); if(miss.length) Promise.all(miss.map(e=>wear(e.look,e.id))).then(()=>{ if(W&&!PICK) wall() }) };
function art(e){ if(e.k==="concept") return {img:bgOf(e.bg),who:e.id,look:e.look}; if(e.k==="live") return {img:"assets/bg/practice_night.webp",who:e.id,look:lookOf(e.id)}; if(e.k==="mv") return {img:e.opt==="chorus"?WALLBG:"assets/bg/ev_stage.webp",five:1}; return {img:seasonUrl(e.k==="snip"?"assets/bg/studio_night.webp":"assets/bg/planning_day.webp"),who:e.id,look:lookOf(e.id)} }
/* 沒有影片的 MV 預告:五個人站在一起,穿各自概念照那一套 */
const lookOf=id=>X().list.find(q=>q.k==="concept"&&q.id===id)?.look||null;
const fig=a=>a.five?`<div class="cb5">${["hy","tr","ys","he","hr"].map(id=>`<img src="${body(id,lookOf(id))}" alt="">`).join("")}</div>`:a.who?`<img src="${body(a.who,a.look)}" alt="">`:"";
const free=()=>{ if(!V) return true; toast2("先離開這個房間,再決定要公開什麼"); return false };
function wall(){ const t=X(), L=t.list, U=upcoming(), can=active()&&!today()&&U.length, due=U[0]?.day===S.day&&!why(U[0].k)?U[0]:null, D=dd();
  const cons=[...L.filter(e=>e.k==="concept").map(e=>({e})),...U.filter(u=>u.k==="concept").map(u=>({u}))]; while(cons.length<5) cons.push({});
  const rest=[...L.filter(e=>e.k!=="concept").map(e=>({e,day:e.day})),...U.filter(u=>u.k!=="concept").map(u=>({u,day:u.day}))].sort((a,b)=>a.day-b.day);
  W.innerHTML=`<header><button class="tzx" aria-label="關閉">‹</button><h1>回歸預告日程</h1><span>已公開 ${L.length} / 11 ・ ${title()} ${esc(songName())}</span><em>${t.done||D<=0?md(t.cb):`D-${D}`}</em></header>
    <div class="tzps">${cons.map(({e,u},i)=>e?`<button class="tzpn cbp" data-e="${L.indexOf(e)}" style="background-image:url(${bgOf(e.bg)});--c:${byId(e.id).c}">${fig(art(e))}<i>${md(e.day)}</i><b>${byId(e.id).n}<small>已公開</small></b></button>`
      :`<button class="tzpn seal${u&&u===due?" now":""}" ${u?`data-u="${u.key}"`:"disabled"}><i>${u?md(u.day):""}</i><u>?</u><b>第 ${i+1} 位<small>${u?u===due?"今天可以公開":"預定":t.done?"這次沒有公開":"還沒排進日程"}</small></b></button>`).join("")}</div>
    <div class="tzts" style="grid-template-columns:repeat(${rest.length+1},1fr)">${rest.map(({e,u})=>{ if(!e) return `<button class="tzt${u===due?" now":""}" data-u="${u.key}"><b>${md(u.day)}</b><span>${slotName(u)}</span></button>`; const a=art(e);
      return `<button class="tzt done" data-e="${L.indexOf(e)}" style="background-image:url(${a.img})">${fig(a)}<b>${md(e.day)}</b><span>${entryName(e)}</span></button>` }).join("")}<button class="tzt goal${window.coverHas?.(t.n+1)?" cov":""}" data-cover ${window.coverHas?.(t.n+1)?`data-cov="${t.n+1}" style="background-image:url(${coverURL(t.n+1)})"`:""}><b>${md(t.cb)}</b><span>${window.coverHas?.(t.n+1)?"回歸日":"回歸日・做封面"}</span></button></div>
    <footer><p>${t.done?"點開可以再看一次。":D>SPAN?`${md(t.cb-SPAN)} 起可以開始公開。現在可以先把日期排好。`:today()?"今天公開過了,明天再繼續。":L.length+U.length<11?`剩下的日子排不下全部,還有 ${11-L.length-U.length} 件不在表上。不公開也沒有關係。`:"點一格可以換日期;公開過的,點開能再看一次。"}</p>${t.done?"":`<button class="tzpub" ${can?"":"disabled"}>${due?`公開${slotName(due)}`:"今天要公開什麼?"}</button>`}</footer>`;
  W.querySelector(".tzx").onclick=closeWall; W.querySelector("[data-cover]").onclick=()=>window.coverOpen?.(t.n+1,()=>{ if(W&&!PICK) wall() }); const p=W.querySelector(".tzpub"); if(p) p.onclick=()=>{ if(!free()) return; if(due){ SEL={k:due.k}; detail() } else choose() };
  W.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>reveal(L[+b.dataset.e],false)); W.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>pick(b.dataset.u)) }
function pick(key){ const U=upcoming(), u=U.find(x=>x.key===key), cb=X().cb; if(!u) return; W.querySelector(".tzd")?.remove(); PICK=document.createElement("div"); PICK.className="tzd";
  const fix=u.k==="live", w=why(u.k), days=[]; if(!fix) for(let d=Math.max(S.day,cb-SPAN);d<cb-1;d++) days.push(d);
  PICK.innerHTML=`<div class="tzdc"><header><b>${u.k==="concept"?`${slotName(u)}的概念照`:slotName(u)}</b><span>${fix?"回歸前一晚,日期固定":`預定 ${md(u.day)}(${wd(u.day)})`}</span></header>
    ${fix?`<p class="tzfix">${md(cb-1)} 晚上七點以後,可以從這裡開始直播。</p>`:`<div class="tzdays">${days.map(d=>{ const o=U.find(x=>x.day===d&&x!==u), on=d===u.day; return `<button data-d="${d}" class="${on?"on":""}" ${on||move(key,d)?"":"disabled"}><b>${md(d)}</b><i>${wd(d)}</i><small>${on?"現在":o?`和${slotName(o)}對調`:""}</small></button>` }).join("")}</div>`}
    <footer><p>${w?`今天還不能公開:${w}`:"往左右滑,選新的日期。"}</p><button class="tzno">返回</button><button class="tzok" ${w?"disabled":""}>今天就公開</button></footer></div>`;
  W.appendChild(PICK); const shut=()=>{ PICK?.remove(); PICK=null };
  PICK.onclick=e=>{ if(e.target===PICK) shut() }; PICK.querySelector(".tzno").onclick=shut; PICK.querySelector(".tzok").onclick=()=>{ if(!free()) return; shut(); SEL={k:u.k}; detail() };
  PICK.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ const d=+b.dataset.d; if(d===u.day){ shut(); return } const o=U.find(x=>x.day===d), nw=move(key,d); if(!nw) return; X().when=nw; save(true); wall(); toast2(o?`對調了:${slotName(u)}改到 ${md(d)}`:`${slotName(u)}改到 ${md(d)}`) });
  const on=PICK.querySelector(".tzdays .on"); if(on) on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.clientWidth/2+on.offsetWidth/2 }
/* ---------- 決定卡片 ---------- */
function choose(){ const rec=upcoming()[0]?.k; shell("今天要公開什麼?",`${X().list.length} / 11 已公開`,`<div class="tzkinds c3">${Object.keys(KIND).map(k=>{ const w=why(k), K=KIND[k]; return `<button data-k="${k}" ${w?"disabled":""} class="${k===rec&&!w?"rec":""}"><b>${K.n}</b><small>${w||(k===rec?"建議今天":K.t>1?`${cnt(k)} / ${K.t}`:"可以公開")}</small></button>` }).join("")}</div>`,
    `<p>一天公開一次。跳過沒有關係,不會少掉什麼。</p><button class="tzno">改天再說</button>`,dd());
  card().querySelector(".tzno").onclick=closeCard; card().querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ SEL={k:b.dataset.k}; detail() }) }
function detail(){ const k=SEL.k, K=KIND[k], P=points(), can=k==="concept"?M.map(m=>m.id).filter(id=>!shown(id)):k==="live"?inn():M.map(m=>m.id).filter(id=>!window.sickIs?.(id));
  const left=k==="mv"?[]:M.map(m=>({v:m.id,n:m.n,c:m.c,off:!can.includes(m.id),no:k==="concept"?"已公開":"不在"}));
  if(left.length&&!can.includes(SEL.a)) SEL.a=can[0];
  let right=[], extra="";
  if(k==="concept"){ const L=looksOf(SEL.a), prev=X().list.filter(e=>e.k==="concept").at(-1);
    right=L.length?L.map(l=>({v:l.code,n:l.name||l.code,ref:l.members[slotOfMid(SEL.a)].img})):[{v:"",n:"平常的她",img:bgOf(SEL.c),who:SEL.a}];
    if(!right.some(x=>x.v===SEL.b)) SEL.b=(right.find(x=>x.v===prev?.look)||right[0]).v; SEL.c=SEL.c||prev?.bg||"photo";
    extra=`<div class="cbsc"><span>在哪裡拍?</span>${SCENE.map(([v,n])=>`<button data-c="${v}" class="${v===SEL.c?"on":""}">${n}</button>`).join("")}</div>` }
  else if(k==="snip"||k==="mv"){ const used=X().list.filter(e=>e.k==="mv").map(e=>e.opt), T=song(); right=(k==="snip"?["intro","verse","chorus"]:["intro","chorus","end"]).map(v=>({v,n:P[v].n,img:k==="snip"?`assets/bg/studio_${v==="intro"?"day":v==="verse"?"evening":"night"}.webp`:v==="chorus"?WALLBG:v==="end"?"assets/bg/ev_stage.webp":"assets/bg/backstage_evening.webp",off:k==="mv"&&used.includes(v)}));
    if(!right.some(x=>x.v===SEL.b&&!x.off)) SEL.b=k==="snip"?"chorus":right.find(x=>!x.off).v;
    if(!T||!window.songHasAudio?.(T)) extra=`<p class="cbnote">${esc(songName())}還沒有音檔,這次會先公開畫面${k==="snip"&&P[SEL.b].line?"和歌詞":""}。</p>` }
  else if(k==="live"){ right=TOPIC.map(([v,n])=>({v,n,img:"assets/bg/practice_night.webp",who:SEL.a})); if(!SEL.b) SEL.b="day" }
  else if(k==="track"){ const L=trackNames(); extra=L.length?`<ol class="tztr">${L.map((t,i)=>`<li><b>${i+1}</b>${esc(t.n)}${t.main?" <i>主打</i>":""}</li>`).join("")}</ol>`:`<p class="cbnote">企劃室還沒有新的歌,公開時只會說「曲目表準備中」。</p>` }
  else extra=`<ol class="tztr cbl">${upcoming().filter(u=>u.k!=="plan").map(u=>`<li><b>${md(u.day)}</b>${slotName(u)}${u.k==="concept"?"的概念照":""}</li>`).join("")}<li><b>${md(X().cb)}</b>回歸</li></ol>`;
  shell(K.q,`${K.n}${K.t>1?` ・ 第 ${cnt(k)+1} ${k==="mv"?"支":"位"}`:""}`,`${left.length?`<div class="tzl">${left.map(x=>`<button data-a="${x.v}" class="${x.v===SEL.a?"on":""}" ${x.off?"disabled":""}><i style="--c:${x.c};background-image:url(${spr(x.v,null,"smile")})"></i><span>${x.n}${x.off?`<small>${x.no}</small>`:""}</span></button>`).join("")}</div>`:""}
    <div class="tzr">${K.sub?`<p>${K.sub}</p>`:""}${k==="concept"?"":extra}${right.length?`<div class="tzp${k==="concept"?" roll":""}">${right.map(x=>`<button data-b="${esc(x.v)}" class="${x.v===SEL.b?"on":""}" ${x.off?"disabled":""}><span class="im" ${x.ref?`data-ref="${esc(x.ref)}"`:`style="background-image:url(${seasonUrl(x.img)})"`}>${x.who?`<img src="${spr(x.who,null,"smile")}" alt="">`:""}</span><small>${esc(x.n)}</small></button>`).join("")}</div>`:""}${k==="concept"?extra:""}</div>`,
    `<p>${k==="concept"?"沒有喜歡的衣服,可以先到造型室準備。":"選誰、選哪個,都沒有對錯。"}</p><button class="tzno">返回</button><button class="tzok">公開</button>`,dd());
  const E=card(), roll=E.querySelector(".roll"); if(roll&&SEL.sx!=null) roll.scrollLeft=SEL.sx;
  E.querySelector(".tzno").onclick=choose; E.querySelector(".tzok").onclick=publish;
  E.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ SEL.a=b.dataset.a; SEL.sx=0; if(k!=="live") SEL.b=null; detail() });
  E.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{ SEL.b=b.dataset.b; if(k==="concept"){ E.querySelectorAll("[data-b]").forEach(q=>q.classList.toggle("on",q===b)) } else detail() });
  E.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ SEL.c=b.dataset.c; E.querySelectorAll("[data-c]").forEach(q=>q.classList.toggle("on",q===b)); if(!SEL.b){ SEL.sx=0; detail() } });
  (async()=>{ for(const im of E.querySelectorAll("[data-ref]")){ if(!im.isConnected) return; try{ const u=await getBlob(im.dataset.ref); if(u) im.style.backgroundImage=`url(${u})` }catch(e){} } })() }   // 造型圖一張一張讀,雲端的第一次要下載
/* ---------- 公開 ---------- */
function publish(){ const {k,a,b,c}=SEL, t=X(); if(why(k)){ closeCard(); return } const P=points(), inWall=!!W;
  const e={k,day:S.day}; if(k==="mv"){ e.id=nthNext(k)===1?"ys":pickN(["hr","tr"]) } else e.id=a;
  if(k==="concept"){ e.look=b||null; e.bg=c; e.cap=[ITEMS[b]?.name,SCENE.find(s=>s[0]===c)[1]].filter(Boolean).join("・") }
  else if(k==="snip"||k==="mv"){ e.opt=b; e.t0=P[b].t0; e.cap=`${songName()} ${P[b].n}`; e.line=P[b].line; e.song=song()?.id||null }
  else if(k==="live"){ e.opt=b; e.cap=`${TOPIC.find(x=>x[0]===b)[1]}・${byId(a).n}` } else { e.cap=k==="track"?(trackNames().map(x=>x.n).join("、")||"曲目表準備中"):`${md(t.cb)} 回歸` }
  t.list.push(e); closeCard(); S.hype=(S.hype||0)+HYPE;
  const D0=dateOf(S.day), pk=k==="mv"?`mv${nthOf(e)}`:k, ptxt=pickN(TX.post[pk]?.[e.id]||TX.post.plan.ys), a0=art(e);
  e.txt=ptxt;
  const post=()=>window.phonePost?.({id:e.id,lines:[[e.id,F(ptxt)]],code:`cbtease-${t.n}-${k}-${nthOf(e)}`,...(["concept","live"].includes(k)?{snap:{id:e.id,bg:a0.img,of:e.look||undefined,e:"smile",d:`${D0.getFullYear()}.${D0.getMonth()+1}.${D0.getDate()}`}}:{img:a0.img})});
  const say=L=>window.phoneSay?.(new Set(L.map(l=>l[0])).size===1?L[0][0]:"group",L);
  const after=()=>{ post(); if(k==="concept"){ const n=cnt("concept"); say(TX.react[e.id][n===1?"first":n===5?"last":"mid"]) } else if(TX.group[k]) say(pickN(TX.group[k])); save(true); toast2("公開了") };
  if(k!=="live"){ after(); if(k==="plan"||k==="track"){ if(inWall) wall(); return } closeWall(); reveal(e,true); return }
  closeWall(); const x=TX.live[a], ok=inn(), who=x.who.filter(id=>ok.includes(id)), keep=L=>L.filter(l=>!l[0]||who.includes(l[0]));   // 搭檔今天不在,就不演搭檔那幾句
  const full=who.length===x.who.length, nodes={start:{L:full?x.L:keep(x.L).filter(l=>l[0]),C:x.C.map(q=>({...q,next:"b"}))},b:{L:keep(x.topic[b]),C:[]}}; save(true);
  window.visitScene?.("practice",{sn:fillScene({code:`cbtease-live-${a}`,type:"event",who,member:a,sc:x.sc,nodes}),who,n:KIND.live.n,sub:"回歸預告 ・ D-1",bg:seasonUrl("assets/bg/practice_night.webp"),done:()=>{ window.spendTime?.(60,KIND.live.n); for(const id of ok){ const s=S.m[id]; if(s) s.mood=clamp(s.mood+3,0,100) } after() }}) }
const nthNext=k=>cnt(k)+1;
/* ---------- 公開的畫面(也用來再看一次) ---------- */
async function reveal(e,fresh){ const con=e.k==="concept", m=byId(e.id), a=art(e); if(a.look) await wear(a.look,e.id); if(e.k==="mv") await Promise.all(M.map(q=>wear(lookOf(q.id),q.id,3000)));
  const T=e.song?window.SONGS_API?.track?.(e.song):null; let au=null, vid=null; try{ if(e.k==="mv"&&T) vid=await window.mvFileOf?.(T); if(!vid&&T&&(e.k==="snip"||e.k==="mv")) au=await window.songAudioURL?.(T) }catch(q){ window.logErr?.("回歸預告",q) }
  const im=new Image(); im.src=a.img; await Promise.race([im.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  closeReveal(); const D=dateOf(e.day), el=RV=document.createElement("div"), wide=e.k==="mv", snd=!!(vid||au); el.className=`tzv cb${fresh?" fresh":""}${wide?" wide":""}`; el.setAttribute("role","dialog"); el.style.setProperty("--c",m.c);
  const fans=fansOf(e,X().list.indexOf(e)).filter(p=>p.day<=S.day);
  el.innerHTML=`<div class="bk" style="background-image:url(${a.img})"></div><div class="im${con?" con":""}" style="background-image:url(${a.img})">${vid?`<video src="${vid}" playsinline preload="auto"></video>`:fig(a)}</div>
    <div class="tx"><small>${esc(window.groupName?.()||"")} ・ ${title()} ・ ${D.getFullYear()}.${D.getMonth()+1}.${D.getDate()}${con?` ・ 第 ${nthOf(e)} 位`:""}</small><h2 class="${con?"":"sm"}">${con?m.n:entryName(e)}</h2><h3>${esc(e.cap||"")}</h3>
      <q>「${esc(e.line||F(e.txt||""))}」</q>${snd?`<div class="cbbar"><i></i></div>`:""}<ul ${fresh?"hidden":""}>${fans.map(p=>`<li><b>${esc(p.user)}</b>${esc(p.text)}</li>`).join("")}</ul>
      <div class="bt">${snd?`<button class="pl">${wide?"播放":`聽 ${SEC} 秒`}</button>`:""}${fresh?`<button class="see">看大家的反應</button>`:""}<button class="bk2" ${fresh?"hidden":""}>回到日程</button><span>${md(X().cb)} 回歸</span></div></div>`;
  $("#stage").appendChild(el); setPause("cbreveal",true); if(fresh) window.feedback?.("l");
  const see=el.querySelector(".see"), bk=el.querySelector(".bk2"), pl=el.querySelector(".pl"), bar=el.querySelector(".cbbar i"); if(see) see.onclick=()=>{ see.remove(); bk.hidden=false; el.querySelector("ul").hidden=false; el.classList.add("seen") };
  bk.onclick=()=>{ closeReveal(); window.cbTeaseOpen() };
  if(snd){ const md_=vid?el.querySelector("video"):new Audio(au), t0=+e.t0||0; let raf=0;
    const stop=()=>{ cancelAnimationFrame(raf); md_.pause(); el.classList.remove("play"); if(pl) pl.textContent=wide?"再看一次":"再聽一次" };
    const tick=()=>{ const p=(md_.currentTime-t0)/SEC; bar.style.transform=`scaleX(${Math.max(0,Math.min(1,p))})`; md_.volume=Math.max(0,Math.min(1,p<.1?p*10:(1-p)*8)); if(p>=1||md_.ended){ stop(); return } raf=requestAnimationFrame(tick) };
    const go=()=>{ if(el.classList.contains("play")){ stop(); return } md_.volume=0; md_.currentTime=t0; el.classList.add("play"); pl.textContent="停止"; md_.play().then(()=>{ if(RV!==el||!el.classList.contains("play")){ md_.pause(); return } raf=requestAnimationFrame(tick) }).catch(stop) };
    STOP=stop; if(vid) md_.currentTime=t0; pl.onclick=go; if(fresh) setTimeout(()=>{ if(RV===el&&!el.classList.contains("play")) go() },900) } }
const closeReveal=()=>{ if(!RV) return; STOP?.(); STOP=null; const e=RV; RV=null; e.classList.add("out"); setPause("cbreveal",false); setTimeout(()=>e.remove(),300) };
const _tb=window.teaseBack;
window.teaseBack=()=>{ if(RV){ closeReveal(); window.cbTeaseOpen(); return true } if(W&&!card()){ if(PICK){ PICK.remove(); PICK=null } else closeWall(); return true } return _tb?.()||false };
/* ---------- 粉絲站 ---------- */
const USERS=["鬧鐘設五個","冰箱上的日程表","應援棒充電中","第一排的夢","收錄曲派","截圖專用帳號","今天也在倒數","坐過站的人"];
function fansOf(e,i){ const src=TX.fan[e.k]||TX.fan.plan, t=X(), r=rng(seedOf(e.day,"cbtease",i)), s0=(Math.floor(r()*src.length)+(e.k==="concept"?i*3:0))%src.length, out=[];
  for(let j=0;j<4;j++){ const likes=Math.round((60+r()*500)*(1+(+S.stats?.fans||0)/40)); out.push({day:e.day+Math.floor(j/2),user:USERS[(i*3+j)%USERS.length],text:src[(s0+j)%src.length],likes}) } return out }
const _fp=window.fanPosts;
window.fanPosts=()=>{ const L=_fp?.()||[], out=(S.cbt?.list||[]).flatMap((e,i)=>fansOf(e,i).filter(p=>p.day<=S.day)); return out.length?[...L,...out].sort((a,b)=>b.day-a.day):L };
/* ---------- 每天:建議日提醒一次 ---------- */
const _ds=window.timelineOnDayStart;
window.timelineOnDayStart=()=>{ _ds?.(); try{ ensure(); if(active()){ const u=upcoming()[0], K=u&&KIND[u.k]; if(u&&u.day===S.day) window.toastDay(`今天可以公開「${u.k==="concept"?`${slotName(u)}的概念照`:slotName(u)}」${K.from?`(${hm(K.from)} 起)`:""}・手機最下面`) } }catch(e){ window.logErr?.("回歸預告",e) } };
window.CBTEASE={PLAN,KIND,why,upcoming,move,ensure,active,choose,points};
})();
