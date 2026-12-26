"use strict";
/* =====================================================================
   出道前 53 天的預熱(2016/11/21 公布出道日 → 2017/01/12):13 次公開,代表決定先讓誰亮相、公開什麼、哪一天公開。
   企劃:「出道前 53 天預熱企劃」(使用者 2026-12-23 同意:13 次、1/5 露出副歌幾秒、街頭表演先做成劇情)
   - 手機最下面那一條(teaseDockHTML)→ 出道預告日程(teaseOpen,整頁;每一格可以改日期)→ 決定卡片
   - 成員公開:先出一整頁的正式預告照(reveal),公開過的都能從日程再看一次(2026-12-26 使用者同意)
   - 沒有懲罰:選誰、選哪張,人數都一樣;跳過不公開,人數不會往下掉
   - 等她們的人:公司自己的宣傳慢慢帶來 2 萬人,每次公開 +3,000 人;話題度(S.hype)全部公開完 = 10
   資料:S.tease={list:[{k,id,opt,day,cap}], when:{"member#4":自己排的日期}(沒排過就沒有), given(已經加進粉絲的人數,萬), end}
   文字:tease_text.js(window.TEASE_TEXT);沒有的用這裡的 DEF
   ===================================================================== */
(()=>{
const A=Math.round((new Date(2016,10,21)-START)/864e5), Z=window.DEBUT_DAY??366;
const dayN=(m,d)=>Math.round((new Date(m>6?2016:2017,m-1,d)-START)/864e5);
const REST={[dayN(12,21)]:"泰梨生日",[dayN(12,25)]:"聖誕節",[dayN(1,1)]:"新年"};   // 這三天留給她們自己的劇情
const EACH=.3, BASE=2, HYPE=10/13;
/* 建議的順序與日期。at:時間(分);gate:要等到哪一天 */
const PLAN=[["member",11,25],["member",11,29],["member",12,3],["member",12,7],["member",12,11],["practice1",12,14],["busking",12,17],["live1",12,22],["concept",12,27],["concept",12,30],["practice2",1,5],["tracklist",1,9],["live2",1,12]].map(([k,m,d])=>({k,day:dayN(m,d)}));
const KIND={
  member:{n:"成員公開",t:5,q:"下一位,讓誰亮相?",sub:"第一張照片,用哪一張?"},
  practice1:{n:"練習影片",t:1,q:"練習影片,拍誰?",sub:"拍哪一種練習?",from:540,to:1320},
  busking:{n:"街頭表演",t:1,q:"街頭表演,什麼時候去?",sub:"弘大的街上,第一次在路人面前跳"},
  live1:{n:"Spotlight Live",t:1,q:"第一次直播,誰主持?",sub:"聊什麼?",from:1140,to:1380},
  concept:{n:"概念預告",t:2,q:"概念預告,先放哪一種?",sub:"用哪個畫面?",from:1080,to:1410},
  practice2:{n:"主打歌練習影片",t:1,q:"主打歌的練習影片,露多少?",sub:"歌還沒公開,粉絲會第一次看到這支舞",gate:dayN(1,2),from:1080,to:1410},
  tracklist:{n:"曲目表",t:1,q:"曲目表,請誰介紹?",sub:"公開的內容",gate:dayN(1,2)},
  live2:{n:"出道前夜直播",t:1,q:"出道前一晚,誰主持?",sub:"聊什麼?",gate:dayN(1,12),from:1140,to:1380}};
const NEED_ALL=new Set(["busking","live1","concept","practice2","tracklist"]);   // 先讓五個人都亮相(剩不到 18 天就不再要求)
const CAP={ys:["練習室的自拍","抱著兔子","後台的燈泡前"],tr:["錄音室,戴著耳機","便利商店的冰棒","下雨的窗邊"],hy:["把桿前的照片","咖啡廳的抹茶","漢江的夕陽"],he:["廚房裡","化妝間的飛吻","公園的晴天"],hr:["抱著吉他","濟州的海邊","橘子"]};
const OPT={
  practice1:[["dance","舞蹈","assets/bg/practice_day.webp"],["vocal","聲樂","assets/bg/practice_dawn.webp"],["rest","練習空檔","assets/bg/practice_evening.webp"]],
  practice2:[["chorus","露出副歌幾秒","assets/bg/practice_evening.webp"],["feet","只拍腳步和背影","assets/bg/practice_night.webp"]],
  busking:[["day","下午","assets/bg/street_day_winter.webp",780,1020],["evening","傍晚","assets/bg/street_evening_winter.webp",1020,1200]],
  live1:[["talk","最近的事","assets/bg/living_night.webp"],["food","吃的","assets/bg/living_night.webp"],["song","喜歡的歌","assets/bg/living_night.webp"]],
  live2:[["letter","給明天的一封信","assets/bg/practice_night.webp"],["qa","回答留言","assets/bg/practice_night.webp"],["song","清唱一小段","assets/bg/practice_night.webp"]],
  poster:[["1","五個人的合照","assets/bg/wall_group.webp"],["2","舞台上的站位","assets/bg/group_photo.webp"]],
  mv:[["1","紅色的舞台","assets/bg/title.webp"],["2","沒有人的舞台","assets/bg/ev_stage.webp"],["3","上台前的後台","assets/bg/backstage_evening.webp"]]};
const TYPE_N={poster:"概念海報",mv:"MV 片段"};
/* ---------- 墊著用的句子(tease_text.js 沒寫到的才用) ---------- */
const LEAD="ys", n_=t=>["",t];
const DEF_FAN=["第一次看到她們,就想再看一次。","出道日先記到行事曆了。","五個人我都還認不完,可是都喜歡。","一月十三日快點來。"];
const DEF_NODES={
  practice1:id=>[n_("(錄影的紅燈亮起來。她對著鏡子站好,深呼吸了一次。)"),[id,"……這樣有拍到嗎?","shy"],n_("(你比了一個 OK。音樂開始以後,她就忘了鏡頭。)")],
  practice2_chorus:()=>[n_("(副歌只放八秒。五個人同時轉身,練習室的地板輕輕震了一下。)"),["ys","停!就到這裡。剩下的,出道那天再給大家看。","smile"]],
  practice2_feet:()=>[n_("(鏡頭放得很低,只拍到五雙鞋和鏡子裡的背影。)"),["hy","這樣反而更想看吧?","laugh"]],
  busking:()=>[n_("(街上的人比想像中多。喇叭打開的時候,有幾個人停下腳步。)"),["hr","……有人在看我們。真的有人在看!","surprise"],["ys","站好位置。我們開始囉。","serious"],n_("(一首歌的時間,圍著的人從三個變成三十個。)")],
  live1:id=>[n_("(直播的燈亮了。右上角的觀看人數一直在跳。)"),[id,"大家好……聽得到嗎?我們在宿舍喔。","smile"]],
  live2:id=>[n_("(出道前一晚。五個人擠在同一張沙發上,對著一支手機。)"),[id,"明天見。……這三個字,我們等了好久。","moved"]],
  concept:()=>[n_("(螢幕上排著好幾個版本。五個人站在你後面,沒有人出聲。)"),["he","就是這個。看起來……真的要出道了耶。","moved"]]};
const T=k=>(window.TEASE_TEXT||{})[k];
const VAR_FB={出道曲:"主打歌",團名:"我們"};
const F=t=>{ let s=String(t??""); try{ s=fillVars({nodes:{start:{L:[["",s]],C:[]}}}).nodes.start.L[0][1] }catch(e){} s=s.replace(/ ?未命名 ?/g,"主打歌");   /* 歌還沒取名 */
  return s.replace(/\{([^{}\s]{1,8})\}/g,(m,k)=>VAR_FB[k]??m) };
const fillScene=sn=>{ const L=a=>(a||[]).map(l=>[l[0],F(l[1]),...l.slice(2)]), nodes={}; for(const [k,n] of Object.entries(sn.nodes)) nodes[k]={...n,L:L(n.L),C:(n.C||[]).map(c=>({...c,t:F(c.t),...(c.r?{r:L(c.r)}:{})}))}; return {...sn,sc:F(sn.sc||""),nodes} };
/* ---------- 狀態 ---------- */
const X=()=>{ const t=S.tease=S.tease||{list:[],given:0}; return t };
const active=()=>S.day>=A&&S.day<Z&&!S.debuted&&(S.day>A||S.mile?.debut_announce!=null);
const cnt=k=>X().list.filter(e=>e.k===k).length, shown=id=>X().list.some(e=>e.k==="member"&&e.id===id);
const pubs=()=>X().list.filter(e=>!e.skip), today=()=>X().list.some(e=>e.day===S.day);
/* 人數:每天重算「到今天應該有多少」,只補差額,所以跳過幾天、從中間接上的存檔都會對 */
function sync(){ if(S.day<A||(S.debuted&&!S.tease)) return; const t=X(); if(t.end) return;
  const want=BASE*Math.min(1,(S.day-A)/(Z-A))+EACH*pubs().length, add=want-(t.given||0);
  if(add>1e-6){ S.stats=S.stats||{fans:0,wins:0,winsByYear:{},firstWin:false,awards:[]}; S.stats.fans=(+S.stats.fans||0)+add; t.given=want }
  if(S.day>=Z) t.end=1 }
/* 還沒公開的排出日期:自己排過的照自己的(when),其他照建議;今天已經公開過就從明天排,跳過三個留白的日子,一天一件 */
function plan(when){ const used={}, out=[]; for(const p of PLAN){ used[p.k]=(used[p.k]||0)+1; if(used[p.k]>cnt(p.k)){ const key=`${p.k}#${used[p.k]}`; out.push({...p,key,want:when?.[key]??p.day}) } }
  const last=out.find(x=>x.k==="live2"), mem=out.filter(x=>x.k==="member").map(x=>x.want), late=Z-18;   // 剩不到 18 天,就不用等五個人都亮相
  if(mem.length) for(const x of out){ const after=NEED_ALL.has(x.k)?Math.max(...mem):x.k==="practice1"&&cnt("member")===0?Math.min(...mem):null; if(after!=null&&x.want<late) x.want=Math.max(x.want,Math.min(late,after+.5)) }
  out.sort((x,y)=>x.want-y.want);
  let d=S.day+(today()?1:0)-1;
  for(const x of out){ if(x===last) continue; let e=Math.max(Math.ceil(x.want),d+1,KIND[x.k].gate||0); while(REST[e]) e++; x.day=e; d=e }
  return out.filter(x=>x.day<Z&&(x===last||x.day<dayN(1,12))) }
const upcoming=()=>plan(X().when);
/* 把一件換到另一天;那天已經有別的,兩件就對調。排不進去回傳 null */
function move(key,day){ const U=upcoming(), it=U.find(x=>x.key===key), W=Object.fromEntries(U.map(x=>[x.key,x.day])); if(!it||it.k==="live2") return null;
  const o=U.find(x=>x.day===day&&x!==it); if(o?.k==="live2") return null; if(o) W[o.key]=it.day; W[key]=day;
  for(const k of new Set([it.k,o?.k])){ const ks=U.filter(x=>x.k===k).map(x=>x.key).sort(), ds=ks.map(q=>W[q]).sort((x,y)=>x-y); ks.forEach((q,i)=>W[q]=ds[i]) }   // 同一種的照日期先後編號
  const P=plan(W); return P.length===U.length&&P.every(x=>W[x.key]===x.day)?W:null }
/* 現在能不能公開這一種;回傳 "" = 可以,不然是原因 */
function why(k){ const K=KIND[k]; if(cnt(k)>=K.t) return "已經公開了"; if(REST[S.day]) return `今天是${REST[S.day]}`; if(today()) return "今天已經公開過了";
  if(K.gate&&S.day<K.gate) return `${md(K.gate)} 以後`; if(k==="practice1"&&!M.some(m=>shown(m.id))&&Z-S.day>18) return "先讓一位成員亮相";
  if(NEED_ALL.has(k)&&Z-S.day>18&&cnt("member")<5) return "先讓五個人都亮相";
  const hrs=k==="busking"?[OPT.busking[0][3],OPT.busking[1][4]]:K.from?[K.from,K.to]:null;
  if(hrs&&S.min<hrs[0]) return `今天 ${hm(hrs[0])} 起`; if(hrs&&S.min>=hrs[1]) return "今天來不及了"; return "" }
const md=d=>{ const x=dateOf(d); return `${x.getMonth()+1}/${x.getDate()}` };
const ppl=w=>w>=1?`${(Math.round(w*10)/10).toString()} 萬人`:`${(Math.round(w*100)*100).toLocaleString()} 人`;
const waiting=()=>ppl(+S.stats?.fans||0);
const entryName=e=>e.k==="member"?`${byId(e.id).n}・成員公開`:e.k==="concept"?TYPE_N[e.type]:KIND[e.k].n;
/* ---------- 手機:最下面那一條、出道預告頁 ---------- */
const dockTxt=()=>{ if(REST[S.day]) return `今天是${REST[S.day]}`; if(today()) return "今天公開過了"; const U=upcoming(); if(!U.length) return "都公開了,等出道";
  const u=U[0]; if(u.day>S.day) return `${md(u.day)} ${KIND[u.k].n}`; const w=why(u.k); return w?`${KIND[u.k].n}・${w}`:"今天可以公開" };
window.teaseDockHTML=()=>{ if(!active()) return ""; sync();
  return `<button class="pdock pchw tzdock" data-app="tease" aria-label="出道預告"><span class="t"><small>出道預告</small><b>${esc(dockTxt())}</b></span><span class="r"><b>D-${Z-S.day}</b><i>${waiting()}</i></span></button>` };
/* ---------- 出道預告日程(整頁) ---------- */
const EN={ys:"YESEUL",tr:"TAERI",hy:"HIYORI",he:"HAEUN",hr:"HARAM"};
const TAG={ys:"等很久了吧?……我也是。",tr:"臉看完了?接下來,請聽。",hy:"還沒見面,可是已經喜歡大家了!",he:"這次,換我自己跟大家打招呼。",hr:"最後一排也聽得到喔。我保證!"};   // 正式預告照上的那一句
const photo=(id,small)=>`assets/tease/${id}${small?"_s":""}.webp`;
const WD="日一二三四五六", wd=d=>WD[dateOf(d).getDay()];
let W=null, PICK=null, RV=null;
const slotName=u=>u.k==="member"?`第 ${u.key.split("#")[1]} 位`:KIND[u.k].n;
const closeWall=()=>{ if(!W) return; const e=W; W=null; PICK=null; e.classList.add("out"); setPause("tzwall",false); setTimeout(()=>e.remove(),300) };
/* 公開過的那一件,當時選的畫面 */
function entryArt(e){ if(e.k==="member"||e.k==="tracklist") return {img:photo(e.id,1)};
  const r=OPT[e.k==="concept"?e.type:e.k]?.find(o=>o[0]===e.opt), room=e.k==="live1"&&T(e.t)?.room;
  return {img:seasonUrl(room?`assets/bg/${room}_night.webp`:r?.[2]||"assets/bg/wall_group.webp"),who:e.k==="practice2"?(e.opt==="feet"?"tr":"hy"):["practice1","live1","live2"].includes(e.k)?e.id:"",feet:e.k==="practice2"&&e.opt==="feet"} }
const artHTML=a=>a.who?`<img class="${a.feet?"feet":""}" src="${spr(a.who,null,"smile")}" alt="">`:"";
window.teaseOpen=()=>{ if(!active()&&!X().list.length) return; sync(); if(!W){ W=document.createElement("div"); W.className="tzw"; W.setAttribute("role","dialog"); W.setAttribute("aria-label","出道預告日程"); $("#stage").appendChild(W); setPause("tzwall",true) } PICK=null; wall() };
function wall(){ const L=X().list, U=upcoming(), can=active()&&!today()&&!REST[S.day]&&U.length, due=U[0]?.day===S.day&&!why(U[0].k)?U[0]:null;
  const mem=[...L.filter(e=>e.k==="member").map(e=>({e})),...U.filter(u=>u.k==="member").map(u=>({u}))]; while(mem.length<5) mem.push({});
  const rest=[...L.filter(e=>e.k!=="member").map(e=>({e,day:e.day})),...U.filter(u=>u.k!=="member").map(u=>({u,day:u.day}))].sort((x,y)=>x.day-y.day);
  const st=u=>u===due?"今天可以公開":"預定";
  W.innerHTML=`<header><button class="tzx" aria-label="關閉">‹</button><h1>出道預告日程</h1><span>已公開 ${pubs().length} / 13 ・ ${waiting()}在等她們</span><em>D-${Math.max(0,Z-S.day)}</em></header>
    <div class="tzps">${mem.map(({e,u},i)=>e?`<button class="tzpn" data-e="${L.indexOf(e)}" style="background-image:url(${photo(e.id,1)});--c:${byId(e.id).c}"><i>${md(e.day)}</i><b>${byId(e.id).n}<small>已公開</small></b></button>`
      :`<button class="tzpn seal${u&&u===due?" now":""}" ${u?`data-u="${u.key}"`:"disabled"}><i>${u?md(u.day):""}</i><u>?</u><b>第 ${i+1} 位<small>${u?st(u):"還沒排進日程"}</small></b></button>`).join("")}</div>
    <div class="tzts" style="grid-template-columns:repeat(${Math.max(1,rest.length)},1fr)">${rest.map(({e,u})=>{ if(!e) return `<button class="tzt${u===due?" now":""}" data-u="${u.key}"><b>${md(u.day)}</b><span>${KIND[u.k].n.replace(/主打歌(?=練習)|前夜(?=直播)/,"$&<br>")}</span></button>`;
      const a=e.skip?null:entryArt(e); return `<button class="tzt done" ${a?`data-e="${L.indexOf(e)}" style="background-image:url(${a.img})"`:"disabled"}>${a?artHTML(a):""}<b>${md(e.day)}</b><span>${e.skip?"這次沒去":esc(entryName(e)).replace(/主打歌(?=練習)|前夜(?=直播)/,"$&<br>")}</span></button>` }).join("")}</div>
    <footer><p>${REST[S.day]?`今天是${REST[S.day]},留給她們自己。`:today()?"今天公開過了,明天再繼續。":"點一格可以換日期;公開過的,點開能再看一次。"}</p><button class="tzpub" ${can?"":"disabled"}>${due?`公開${due.k==="member"?slotName(due):KIND[due.k].n}`:"今天要公開什麼?"}</button></footer>`;
  W.querySelector(".tzx").onclick=closeWall;
  W.querySelector(".tzpub").onclick=()=>{ if(!free()) return; if(due){ SEL={k:due.k}; detail() } else choose() };
  W.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>reveal(L[+b.dataset.e],false)); W.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>pick(b.dataset.u)) }
const free=()=>{ if(!V) return true; toast2("先離開這個房間,再決定要公開什麼"); return false };
/* 換日期:只有排得進去的日子可以按;那天已經有別的就對調 */
function pick(key){ const U=upcoming(), u=U.find(x=>x.key===key); if(!u) return; W.querySelector(".tzd")?.remove(); PICK=document.createElement("div"); PICK.className="tzd";
  const fix=u.k==="live2", w=why(u.k), days=[]; if(!fix) for(let d=S.day;d<dayN(1,12);d++) days.push(d);
  PICK.innerHTML=`<div class="tzdc"><header><b>${u.k==="member"?`${slotName(u)}成員`:KIND[u.k].n}</b><span>${fix?"出道前一晚,日期固定":`預定 ${md(u.day)}(${wd(u.day)})`}</span></header>
    ${fix?`<p class="tzfix">1 月 12 日晚上七點以後,可以從這裡開始直播。</p>`:`<div class="tzdays">${days.map(d=>{ const o=U.find(x=>x.day===d&&x!==u), on=d===u.day; return `<button data-d="${d}" class="${on?"on":""}" ${on||move(key,d)?"":"disabled"}><b>${md(d)}</b><i>${wd(d)}</i><small>${REST[d]||(on?"現在":o?`和${slotName(o)}對調`:"")}</small></button>` }).join("")}</div>`}
    <footer><p>${w&&w!=="已經公開了"?`今天還不能公開:${w}`:"往左右滑,選新的日期。"}</p><button class="tzno">返回</button><button class="tzok" ${w||!active()?"disabled":""}>今天就公開</button></footer></div>`;
  W.appendChild(PICK); const shut=()=>{ PICK?.remove(); PICK=null };
  PICK.onclick=e=>{ if(e.target===PICK) shut() }; PICK.querySelector(".tzno").onclick=shut; PICK.querySelector(".tzok").onclick=()=>{ if(!free()) return; shut(); SEL={k:u.k}; detail() };
  PICK.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ const d=+b.dataset.d; if(d===u.day){ shut(); return } const o=U.find(x=>x.day===d), nw=move(key,d); if(!nw) return; X().when=nw; save(true); wall(); toast2(o?`對調了:${slotName(u)}改到 ${md(d)}`:`${slotName(u)}改到 ${md(d)}`) });
  const on=PICK.querySelector(".tzdays .on"); if(on) on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.clientWidth/2+on.offsetWidth/2 }
/* ---------- 正式預告照、公開過的再看一次 ---------- */
async function reveal(e,fresh){ const mem=e.k==="member", m=byId(e.id), src=mem?photo(e.id):null, a=mem?null:entryArt(e), x=T(e.t)||{}, i=X().list.indexOf(e);
  if(a&&e.opt==="look"){ const c=await conceptShots(); if(c[0]) a.img=c[0].img }
  const im=new Image(); im.src=src||a.img; await Promise.race([im.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  closeReveal(); const D=dateOf(e.day), nth=X().list.filter(q=>q.k==="member").indexOf(e)+1, el=RV=document.createElement("div"); el.className=`tzv${fresh?" fresh":""}`; el.setAttribute("role","dialog"); if(m) el.style.setProperty("--c",m.c);
  const fans=fansOf(e,i).filter(p=>p.day<=S.day);
  el.innerHTML=`<div class="bk" style="background-image:url(${mem?photo(e.id,1):a.img})"></div><div class="im" style="background-image:url(${im.src})">${a?artHTML(a):""}</div>
    <div class="tx"><small>${esc(window.groupName?.()||"")} ・ ${D.getFullYear()}.${D.getMonth()+1}.${D.getDate()}${mem?` ・ 第 ${nth} 位`:""}</small><h2 class="${mem?"":"sm"}">${esc(mem?m.n:entryName(e))}</h2><h3>${mem?EN[e.id]:esc(e.cap||"")}</h3>
      <q>「${esc(mem?TAG[e.id]:F(x.post?.text||DEF_POST[e.k]))}」</q><ul ${fresh?"hidden":""}>${fans.map(p=>`<li><b>${esc(p.user)}</b>${esc(p.text)}</li>`).join("")}</ul>
      <div class="bt">${fresh?`<button class="see">看大家的反應</button>`:""}<button class="bk2" ${fresh?"hidden":""}>回到日程</button><span>2017.1.13 出道</span></div></div>`;
  $("#stage").appendChild(el); setPause("tzreveal",true); if(fresh) window.feedback?.("l");
  const see=el.querySelector(".see"), bk=el.querySelector(".bk2"); if(see) see.onclick=()=>{ see.remove(); bk.hidden=false; el.querySelector("ul").hidden=false; el.classList.add("seen") };
  bk.onclick=()=>{ closeReveal(); window.teaseOpen() } }
const closeReveal=()=>{ if(!RV) return; const e=RV; RV=null; e.classList.add("out"); setPause("tzreveal",false); setTimeout(()=>e.remove(),300) };
/* 返回鍵:一層一層關 */
window.teaseBack=()=>{ if(RV){ closeReveal(); window.teaseOpen(); return true } if(EL){ closeCard(); return true } if(PICK){ PICK.remove(); PICK=null; return true } if(W){ closeWall(); return true } return false };
/* ---------- 決定卡片 ---------- */
let EL=null, SEL=null;
const closeCard=()=>{ if(!EL) return; const e=EL; EL=null; e.classList.add("out"); setPause("tease",false); setTimeout(()=>e.remove(),300) };
function shell(title,sub,body,foot,dd=Z-S.day){ if(!EL){ EL=document.createElement("div"); EL.className="tzk"; EL.setAttribute("role","dialog"); $("#stage").appendChild(EL); setPause("tease",true) }
  EL.innerHTML=`<div class="tzc"><header><b>${title}</b><span>${sub}</span><em>D-${dd}</em></header><div class="tzb">${body}</div><footer>${foot}</footer></div>` }
function choose(){ const rec=upcoming()[0]?.k, ks=Object.keys(KIND);
  shell("今天要公開什麼?",`${pubs().length} / 13 已公開`,`<div class="tzkinds">${ks.map(k=>{ const w=why(k), K=KIND[k]; return `<button data-k="${k}" ${w?"disabled":""} class="${k===rec&&!w?"rec":""}"><b>${K.n}</b><small>${w||(k===rec?"建議今天":K.t>1?`${cnt(k)} / ${K.t}`:"可以公開")}</small></button>` }).join("")}</div>`,
    `<p>一天公開一次。跳過沒有關係,人數不會往下掉。</p><button class="tzno">改天再說</button>`);
  EL.querySelector(".tzno").onclick=closeCard; EL.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ SEL={k:b.dataset.k}; detail() }) }
async function detail(){ const k=SEL.k, K=KIND[k]; let left=[], right=[];
  if(!EL) shell(K.q,K.n,"","");   // 從日程直接進來:先有卡片,下面找概念照時才等得到
  const mem=(ok,no)=>M.map(m=>({v:m.id,n:m.n,c:m.c,face:1,off:!ok(m.id),no}));
  if(k==="member") left=mem(id=>!shown(id),"已公開");
  else if(k==="practice1") left=mem(id=>(shown(id)||Z-S.day<=18)&&!window.sickIs?.(id),"還不行");
  else if(["live1","live2","tracklist"].includes(k)) left=mem(id=>!window.sickIs?.(id),"在休息");
  else if(k==="concept"){ const did=X().list.filter(e=>e.k==="concept").map(e=>e.type); left=["poster","mv"].map(v=>({v,n:TYPE_N[v],off:did.includes(v),no:"已公開"})) }
  if(left.length&&!left.some(x=>x.v===SEL.a&&!x.off)) SEL.a=left.find(x=>!x.off)?.v;
  if(k==="member") right=[1,2,3].map(i=>({v:String(i),n:CAP[SEL.a][i-1],img:`assets/starlog/${SEL.a}_selfie${i}.webp`}));
  else if(k==="concept"){ right=OPT[SEL.a].map(([v,n,img])=>({v,n,img})); if(SEL.a==="poster"){ const im=await conceptShots(); if(!EL||SEL.k!==k) return; right=[...im,...right].slice(0,3) } }
  else if(OPT[k]) right=OPT[k].map(([v,n,img,a,z])=>({v,n:a?`${n} ${hm(a)}~${hm(z)}`:n,img:k==="live1"&&T(`live1_${SEL.a}`)?.room?`assets/bg/${T(`live1_${SEL.a}`).room}_night.webp`:img,who:["practice1","live1","live2"].includes(k)?SEL.a:"",off:a&&(S.min<a||S.min>=z)}));
  if(k==="practice2"){ right[0].who="hy"; right[1].who="tr"; right[1].feet=1 }
  if(right.length&&!right.some(x=>x.v===SEL.b&&!x.off)) SEL.b=right.find(x=>!x.off)?.v;
  const tr=k==="tracklist"?(()=>{ const s=window.songSummary?.(), L=(s?.tracks||[]).filter(Boolean).map(t=>t==="未命名"?"主打歌(還沒取名)":t); return `<ol class="tztr">${(L.length?L:["主打歌(還沒取名)"]).map((t,i)=>`<li><b>${i+1}</b>${esc(t)}${i===0?" <i>主打</i>":""}</li>`).join("")}</ol>` })():"";
  shell(K.q,`${K.n}${k==="member"?` ・ 第 ${cnt(k)+1} 位`:""}`,`${left.length?`<div class="tzl">${left.map(x=>`<button data-a="${x.v}" class="${x.v===SEL.a?"on":""}" ${x.off?"disabled":""}>${x.face?`<i style="--c:${x.c};background-image:url(${spr(x.v,null,"smile")})"></i>`:""}<span>${x.n}${x.off?`<small>${x.no}</small>`:""}</span></button>`).join("")}</div>`:""}
    <div class="tzr"><p>${K.sub}</p>${tr}<div class="tzp">${right.map(x=>`<button data-b="${x.v}" class="${x.v===SEL.b?"on":""}" ${x.off?"disabled":""}><span class="im" style="background-image:url(${seasonUrl(x.img)})">${x.who?`<img class="${x.feet?"feet":""}" src="${spr(x.who,null,"smile")}" alt="">`:""}</span><small>${esc(x.n)}</small></button>`).join("")}</div></div>`,
    `<p>${k==="busking"?"不去也沒關係,她們會把力氣留給出道日。":"選誰、選哪個,人數都一樣。不同的是大家的留言,和她的反應。"}</p><button class="tzno">返回</button>${k==="busking"?`<button class="tzsk">這次不去</button>`:""}<button class="tzok" ${(left.length&&!SEL.a)||(right.length&&!SEL.b)?"disabled":""}>公開</button>`);
  EL.querySelector(".tzno").onclick=choose; const sk=EL.querySelector(".tzsk"); if(sk) sk.onclick=()=>publish(true); EL.querySelector(".tzok").onclick=()=>publish(false);
  EL.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ SEL.a=b.dataset.a; SEL.b=null; detail() }); EL.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{ SEL.b=b.dataset.b; detail() });
  SEL.right=right }
/* 概念照拍攝做好的寫真(衣櫃 a1 專輯):有就放在最前面 */
async function conceptShots(){ try{ const code=window.findLook?.({occ:"寫真",album:"a1"}); if(!code) return []; const im=await window.lookImages(code), g=im.ys||Object.values(im)[0]; if(!g) return [];
  return [{v:"look",n:"概念照",img:typeof g==="string"?g:URL.createObjectURL(g)}] }catch(e){ return [] } }
/* ---------- 公開 ---------- */
function publish(skip){ const {k,a,b,right}=SEL, t=X(); if(why(k)) { closeCard(); return }
  const e={k,day:S.day}, inWall=!!W, o=right?.find(x=>x.v===b); if(skip) e.skip=1; else { if(k==="concept") e.type=a; else if(a) e.id=a; if(b) e.opt=b; e.cap=(o?.n||"").replace(/ \d+:\d+~.*$/,"")+(e.id&&k!=="member"?`・${byId(e.id).n}`:""); if(k==="tracklist") e.cap=`${byId(a).n}介紹` }
  const nth=cnt("member"); t.list.push(e); closeCard(); if(k!=="tracklist"&&!skip) closeWall();
  if(skip){ window.phoneSay?.(LEAD,T("busking_skip")||[[LEAD,"嗯,那我們把力氣留到出道那天。大家都說好。","smile"]]); save(true); if(inWall) wall(); return }
  sync(); S.hype=(S.hype||0)+HYPE;
  const key=k==="member"?`member_${a}`:k==="practice2"?`practice2_${b}`:k==="busking"?`busking_${b}`:k==="concept"?`concept_${a}`:`${k}_${a}`, x=T(key)||{};
  e.t=key; const img=k==="member"?o.img:b==="look"?"assets/bg/wall_group.webp":seasonUrl(o?.img);
  const pid=x.post?.id||a&&byId(a)?.id||LEAD, ptxt=k==="member"?x.post?.[b]:x.post?.text;
  const D0=dateOf(S.day), snap=["practice1","live1","live2"].includes(k)||(k==="practice2"&&b==="chorus")?{id:pid,bg:img,e:"smile",d:`${D0.getFullYear()}.${D0.getMonth()+1}.${D0.getDate()}`}:null;   // 影片、直播的貼文:她站在那個地方的畫面
  const post=()=>window.phonePost?.({id:pid,lines:[[pid,F(ptxt||DEF_POST[k])]],code:`tease-${key}`,...(snap?{snap}:img?{img}:{})});
  const lines=(r,id)=>r.map(l=>Array.isArray(l)?[l[0],F(l[1]),l[2]]:[id,F(l),"smile"]);
  const react=()=>{ const w=nth===0?"first":nth===4?"last":"mid", r=k==="member"?x.react?.[w]||DEF_REACT[w]:x.react||(k==="tracklist"?DEF_REACT.track:null);
    if(r){ const L=lines(r,a), one=new Set(L.map(l=>l[0])).size===1; window.phoneSay?.(one?L[0][0]:"group",L) }
    if(k==="member"&&(nth===1||nth===3)){ const W=t.wait=t.wait||[], P=M.map(m=>m.id).filter(id=>!shown(id)&&!W.includes(id)&&T(`member_${id}`)?.react?.waiting), id=P[S.day%Math.max(1,P.length)]; if(id){ W.push(id); window.phoneSay?.(id,lines(T(`member_${id}`).react.waiting,id)) } } };   // 還沒輪到的人,等得有點急
  const done=()=>{ post(); react(); save(true); toast2(`公開了・等她們的人 +3,000`) };
  const all=M.map(m=>m.id).filter(id=>!window.sickIs?.(id));
  if(k==="member"){ done(); reveal(e,true); return }
  if(k==="tracklist"){ done(); if(inWall) wall(); return }
  let nodes=x.nodes?JSON.parse(JSON.stringify(x.nodes)):{start:{L:(DEF_NODES[k==="practice2"?key:k])(a),C:[]}};
  const sc=x.open?.[b]||x.sc||"";   // 開頭旁白:依拍哪一種練習換
  if(x.topic?.[b]) nodes.start.L=[...nodes.start.L,...x.topic[b]];
  const spk=[...new Set(Object.values(nodes).flatMap(n=>[...(n.L||[]),...(n.C||[]).flatMap(c=>c.r||[])].map(l=>l[0])))].filter(id=>all.includes(id)), inn=(x.who||[]).filter(id=>all.includes(id)), who=inn.length?inn:spk.length?spk:all.slice(0,3);
  const light=SLOTS[S.slot]?.light||"day", at={practice1:["practice",`assets/bg/practice_${light}.webp`,60],practice2:["practice","assets/bg/practice_night.webp",60],busking:["street",img,120],live1:[x.room||"living",o.img,60],live2:["practice",o.img,60],concept:["practice","assets/bg/practice_night.webp",40]}[k];
  save(true);
  window.visitScene?.(at[0],{sn:fillScene({code:`tease-${key}`,type:"event",who,member:who[0],sc,nodes}),who,n:k==="busking"?"弘大街頭":KIND[k].n,sub:`出道預告 ・ D-${Z-S.day}`,bg:seasonUrl(at[1]),done:()=>{ window.spendTime?.(at[2],KIND[k].n); for(const id of all){ const s=S.m[id]; if(s) s.mood=clamp(s.mood+3,0,100) } done() }}) }
const DEF_POST={member:"大家好,第一次見面。以後請多多指教。",practice1:"今天的練習,放一點點給大家看。",practice2:"再等一下下。出道那天,全部給大家看。",busking:"今天停下來看我們的人,謝謝你們。",live1:"第一次直播!謝謝大家來。",live2:"明天見。",concept:"這是我們準備了好久的樣子。",tracklist:"這些歌,每一首都想快點唱給大家聽。"};
const DEF_REACT={first:["第一個是我……?我的手到現在還在抖。","留言我看了三遍了。"],mid:["換我了!剛剛大家圍著我的手機一起看。","有人說期待我們,我好開心。"],last:["終於輪到我了。等得好急喔。","五個人都到齊了。"],track:["曲目表公開了。大家都在猜每一首歌是什麼樣子。","好想現在就唱給他們聽。"]};
/* ---------- 粉絲站:公開之後才開始有人留言 ---------- */
const USERS=["等一月十三日","剛好滑到她們","五人五色","先存起來再說","深夜循環中","路過就停下來了","行事曆畫圈","新團觀察中"];
/* 一次公開的留言:當天兩則、隔天兩則 */
function fansOf(e,i){ const src=T(e.t)?.fan||DEF_FAN, r=rng(seedOf(e.day,"tease",i)), s0=Math.floor(r()*src.length), n=Math.min(src.length,T(e.t)?.fan?4:2), out=[];
  for(let j=0;j<n;j++){ const day=e.day+Math.floor(j/2), likes=Math.round(20+r()*160+i*25); out.push({day,user:USERS[(i*3+j)%USERS.length],text:F(src[(s0+j)%src.length]),likes}) } return out }
const _fp=window.fanPosts;
window.fanPosts=()=>{ const L=_fp?.()||[], out=[]; for(const [i,e] of (S.tease?.list||[]).entries()) if(!e.skip) out.push(...fansOf(e,i).filter(p=>p.day<=S.day));
  return out.length?[...L,...out].sort((x,y)=>y.day-x.day):L };
/* ---------- 每天:補人數;建議日提醒一次 ---------- */
const _ds=window.timelineOnDayStart;
window.timelineOnDayStart=()=>{ _ds?.(); try{ sync(); if(active()&&!REST[S.day]){ const u=upcoming()[0], K=u&&KIND[u.k]; if(u&&u.day===S.day) setTimeout(()=>toast2(`今天可以公開「${K.n}」${K.from?`(${hm(K.from)} 起)`:""}・手機最下面`),1500) } }catch(e){ window.logErr?.("出道預告",e) } };
window.TEASE={A,Z,PLAN,KIND,why,upcoming,move,active,sync,choose,ui:{shell,closeCard,card:()=>EL,fill:F,scene:fillScene,md,wd}};   // ui:回歸預告(cbtease.js)共用決定卡片
})();
