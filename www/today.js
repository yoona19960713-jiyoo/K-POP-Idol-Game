"use strict";
/* =====================================================================
   今天有什麼新鮮事(2027-01-02;使用者看過設計後選「照設計全部做」)
   地圖右下角一行字,說她們今天發生了什麼;點開最多三件,點哪一件就去那裡;收起來剩「今天」兩個字,當天隨時能再打開。
   ・不是待辦:沒有打勾、數字、紅點、期限,不記看過幾件,不加分也不扣分。之後加東西也不要變成任務。
   ・每個時段挑一次,之後那個時段就不換(不會看完一件又補一件)。只有「正在聊天」跟著她們,聊完就不見。
   ・同一種事不連兩天放第一行(工作邀約收到那天例外);沒有別的就第一行說天氣。沒事的日子只有天氣那一句。
   ・和「你不在場時」(game.js renderNews)同一個位置:那張卡在的時候這一行先讓開。
   ・早上不急的提醒改放這裡,不跳通知:別的程式呼叫 todayTell(種類,{w:成員}),只算當天。
     種類:box 展示櫃、invite 工作邀約、variety 團綜企劃會、fan 生日應援。
   加一種:cands() 加一行 [種類,分數,誰,句子,去哪裡],句子寫在 today_text.js。
   去哪裡(go):"at:成員" 她在的那棟、"sp:地點"、"app:手機的 App"、"solo" 工作邀約;空的就只是說一聲。
   資料:S.today={day, slot 挑好的時段, L:[{k,w,t,go}], led 今天第一行出現過的種類, prev 昨天的, add 今早送來的, wore {成員:造型}, shut 收起來了, last {種類:最近一次出現的那天}}
   ===================================================================== */
(()=>{
const T=window.TODAY_TEXT, BD={ys:[8,14],tr:[12,21],hy:[2,9],he:[10,3],hr:[5,27]};   // 同 life.js
const MAX=3, err=e=>window.logErr?.("今天的新鮮事",e), nm=id=>byId(id)?.n||"";
function X(){ let o=S.today; if(!o||o.day!==S.day) o=S.today={day:S.day,slot:-1,L:[],led:[],prev:o?.day===S.day-1?o.led||[]:[],add:[],wore:{},shut:0,last:o?.last||{}}; return o }
window.todayTell=(k,d={})=>{ try{ const o=X(); if(!o.add.some(a=>a.k===k&&a.w===d.w)) o.add.push({k,...d}); o.slot=-1 }catch(e){ err(e) } };
window.todayWore=(id,of)=>{ try{ X().wore[id]=of }catch(e){ err(e) } };   // 自動搭配挑到從來沒穿過的(game.js wearNow)
const fill=(t,w,p)=>t.replaceAll("{n}",nm(w)).replaceAll("{p}",p||"").replaceAll("{era}",dateOf(S.day).getFullYear()>=2020?"粉絲通訊":"STARLOG");
const one=(L,k)=>L[Math.floor(rng(seedOf(S.day,"today",k))()*L.length)];
const inTown=id=>{ const w=S.where?.[id]; return !!w&&!w.startsWith("外出")&&!!PL[w]&&!window.sickIs?.(id) };
const spot=pid=>SPOTS.some(s=>s.id===spotOf(pid))?"sp:"+spotOf(pid):"";

/* ---------- 有哪些事 ----------(她帶著作品來:手機的待辦裡一直有,這裡三天才提一次) */
function cands(o){ const C=[], add=(k,v,w,t,go)=>{ if(t) C.push({k,v,w,t,go}) }, say=(k,w)=>fill(one(T[k],k),w);
  for(const a of o.add){ if(a.k==="invite") add("invite",S.solo?.inv?200:0,"",say("invite"),"solo"); if(a.k==="variety"&&byId(a.w)) add("variety",72,a.w,say("variety",a.w),"app:sched");
    if(a.k==="fan"&&byId(a.w)) add("fan",75,a.w,say("fan",a.w),"app:fan"); if(a.k==="box") add("box",68,"",say("box"),"sp:dorm") }
  const d=dateOf(S.day), b=M.find(m=>BD[m.id]?.[0]===d.getMonth()+1&&BD[m.id][1]===d.getDate()); if(b) add("bday",90,b.id,say("bday",b.id),inTown(b.id)?"at:"+b.id:"");
  const h=window.mileHolidayOf?.(S.day); if(h&&window.mileHolidayOf(S.day-1)?.k!==h.k) add("hol",80,"",T.hol[h.k],"");
  if(wxNow()==="snow"&&firstSnow()) add("sky",95,"",T.snow1[0],"");
  const N=window.dormNews?.()||{}; if(byId(N.back)) add("note",62,N.back,say("back",N.back),"sp:dorm"); else if(byId(N.note)) add("note",50,N.note,say("note",N.note),"sp:dorm");
  const iw=window.worksIdeaWho?.(); if(byId(iw)&&inTown(iw)&&S.slot<4&&S.day%3===0) add("idea",70,iw,say(window.worksIdeaKind?.(iw)||"idea",iw),"at:"+iw);
  const f=S.phone?.feed?.[0]; if(f&&!f.seen&&byId(f.id)&&(f.day===S.day||f.day===S.day-1&&f.slot===4)) add("feed",42,f.id,say(f.slot===4?"feedNight":"feed",f.id),"app:star");
  if(S.slot<4){ if(S.day>=7) for(const m of M) { if(!inTown(m.id)) continue; const of=outfitAt(m.id,S.where[m.id],S.slot); if(of&&of===o.wore[m.id]) add("wore",42,m.id,say("wore",m.id),"at:"+m.id) }
    for(const m of M){ const k=window.wishOf?.(m.id); if(k&&T.wish[k]&&inTown(m.id)&&!window.soloToday?.(m.id)&&rng(seedOf(S.day,"todaywish",m.id))()<.14) add("wish",45,m.id,fill(T.wish[k],m.id),"at:"+m.id) } }
  const r=rng(seedOf(S.day,"todaypick")); for(const c of C) c.v+=r()*12-(c.v<80&&S.day-(o.last[c.k]??-9)<=2&&o.last[c.k]!==S.day?16:0);   // 前兩天說過的種類往後排
  return C.sort((a,b)=>b.v-a.v) }
function firstSnow(){ const y=dateOf(S.day), from=S.day-Math.round((y-new Date(y.getMonth()<6?y.getFullYear()-1:y.getFullYear(),10,1))/864e5); if(from<0) return false; for(let d=from;d<S.day;d++) if(weatherOf(d)==="snow") return false; return true }
function quiet(){ const d=dateOf(S.day), on=new Set([wxNow(),{春:"spring",夏:"summer",秋:"autumn",冬:"winter"}[seasonOf(d)],["am","am","pm","eve","night"][S.slot],...(d.getDay()===0?["sun"]:[])]);
  const L=T.quiet.filter(([w])=>w.split(" ").every(x=>on.has(x))), far=L.filter(x=>x[0].split(" ").length>2); const P=far.length?[...L,...far]:L; return P.length?one(P,"quiet"+S.slot)[1]:"今天沒有什麼特別的事。" }
/* 每個時段挑一次 */
function pick(){ const o=X(); if(o.slot===S.slot) return o; o.slot=S.slot; const C=cands(o), L=[];
  for(const pass of [0,1]) for(const c of C){ if(L.length>=MAX) break; if(L.includes(c)||L.some(x=>x.k===c.k)||!pass&&c.w&&L.some(x=>x.w===c.w)) continue; L.push(c) }
  L.sort((a,b)=>b.v-a.v); const i=L.findIndex(c=>c.k==="invite"||!o.prev.includes(c.k));
  if(i>0) L.unshift(...L.splice(i,1)); else if(i<0) L.unshift({k:"sky0",t:quiet()});
  o.L=L.slice(0,MAX).map(({k,w,t,go})=>({k,w:w||"",t,go:go||""})); if(!o.led.includes(o.L[0].k)) o.led.push(o.L[0].k); for(const c of o.L) o.last[c.k]=S.day; return o }
/* 現在畫面上的:正在聊天的兩個人排第二;整天沒事時排第一 */
function list(){ const o=pick(), L=[...o.L]; let e=null; try{ e=window.ovhAt&&OVH.live() }catch(x){ err(x) }
  if(e&&PL[e.room]){ const c={k:"ovh",w:e.a,w2:e.b,t:fill(one(T[S.min>=1260?"ovhNight":"ovh"],"ovh"+e.room),"",PL[e.room].n),go:spot(e.room)};
    if(L[0].k==="sky0"&&!o.prev.includes("ovh")){ L[0]=c; if(!o.led.includes("ovh")) o.led.push("ovh") } else L.splice(1,0,c) }
  return L.slice(0,MAX) }
window.todayList=list;

/* ---------- 畫面 ---------- */
let OPEN=false, SIG="", WANT=false;
const face=id=>id?`<span class="pface" style="--c:${byId(id).c};background-image:url(${spr(id,null,"smile")})"></span>`:"";
const faces=c=>c.w||c.w2?`<span class="tdf">${face(c.w)}${face(c.w2)}</span>`:"";
const WXN={rain:"雨",snow:"雪",clear:"晴"};
window.todayRender=ok=>{ try{ WANT=ok; const el=$("#today"); if(!el) return; if(!ok||view!=="map"||S.day<1){ OPEN=false; if(SIG!=="off"){ SIG="off"; el.className="today hide"; el.innerHTML="" } return }
  const o=X(), L=list(), d=dateOf(S.day), mode=OPEN?"open":o.shut?"tab":"line", sig=mode+S.day+"|"+JSON.stringify(L); if(sig===SIG) return; SIG=sig; el.className="today "+mode;
  el.innerHTML=OPEN?`<header><b>今天</b><small>${d.getMonth()+1} 月 ${d.getDate()} 日・${WXN[wxNow()]||""}</small><button class="tdx">收起來</button></header><ul>${L.map((c,i)=>`<li>${c.go?`<button data-i="${i}">${faces(c)}<span>${esc(c.t)}</span></button>`:`<p>${faces(c)}<span>${esc(c.t)}</span></p>`}</li>`).join("")}</ul>`
    :o.shut?`<button class="tdo" aria-expanded="false" aria-label="今天有什麼新鮮事"><b>今天</b></button>`:`<button class="tdo" aria-expanded="false"><b>今天</b>${faces(L[0])}<span>${esc(L[0].t)}</span></button>`;
  const q=s=>el.querySelector(s); if(q(".tdo")) q(".tdo").onclick=()=>{ OPEN=true; todayRender(true); }; if(q(".tdx")) q(".tdx").onclick=shut;
  el.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ OPEN=false; o.shut=1; go(L[+b.dataset.i].go); window.todayRender(WANT&&view==="map") }) }catch(e){ err(e) } };
function shut(){ OPEN=false; X().shut=1; window.todayRender(WANT); save() }
window.todayBack=()=>{ if(!OPEN||view!=="map") return false; shut(); return true };
function go(g){ const [k,v]=g.split(":"); if(k==="solo"){ window.soloOpen?.(); return } if(k==="app"){ window.phoneGo?.(v); return }
  const p=k==="at"?(inTown(v)?spotOf(S.where[v]):""):v, s=SPOTS.find(x=>x.id===p); if(!s){ if(k==="at") toast2(`${nm(v)}現在不在附近`); return }
  if(s.kind==="place"&&!PL[s.id].open.includes(S.slot)){ toast2(`${s.n}:${openText(PL[s.id])}`); return } openSpot(s.id) }
window.todayGo=go;
/* 新的一天:各個程式的早上檢查都跑完以後再挑(這個檔要排在它們後面載入) */
{ const d=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ d?.(); try{ X().slot=-1; if(WANT) window.todayRender(true) }catch(e){ err(e) } } }
})();
