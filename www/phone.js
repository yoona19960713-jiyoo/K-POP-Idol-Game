"use strict";
/* =====================================================================
   遊戲內手機:訊息、團體聊天室、行程、社群(STARLOG)、設定(桌布)
   - 訊息與團體聊天:製作者模式的「訊息」「群組聊天」片段;有選項時在聊天室裡回覆,回覆方式影響信任與心情
   - 社群:「社群」片段變成成員的貼文與粉絲反應
   - 行程:今天每位成員各時段的預定位置,以及這一週的公司行事曆
   看手機不花行動,打開時時間暫停
   ===================================================================== */
(()=>{
const EXN={neutral:1,smile:1,laugh:1,sad:1,angry:1,shy:1};
const GROUP_NAME_=()=>S.groupName?`${S.groupName} ♡ 宿舍群組`:"我們的宿舍群組 ♡";   // 團名 6/17 才決定
function ph(){ if(!S.phone){ S.phone={threads:{},pend:{},feed:[],read:{},wall:"title"};
    // 舊版的訊息搬進聊天室
    for(const x of [...(S.msgs||[])].reverse()){ (S.phone.threads[x.id]=S.phone.threads[x.id]||[]).push({w:x.id,t:x.t,when:x.when}) } }
  return S.phone }
const stamp=()=>({day:S.day,slot:S.slot,hm:hm()});
const whenTxt=x=>x?.day==null?(x?.when||""):x.day===S.day?x.hm:`${x.day===S.day-1?"昨天":`第 ${x.day+1} 天`} ${x.hm}`;
const face=(id,cls="")=>{const m=byId(id); return `<span class="pface ${cls}" style="--c:${m.c};background-image:url(${spr(id,null,"smile")})"></span>`};
const stripQ=t=>String(t||"").replace(/^「|」$/g,"");
const unreadOf=k=>{const p=ph(), n=(p.threads[k]||[]).length; return Math.max(0,n-(p.read[k]||0))};
function recount(){ const p=ph(); let n=0; for(const k of Object.keys(p.threads)) n+=unreadOf(k); n+=p.feed.filter(f=>!f.seen).length; S.unread=n; renderHud() }

/* ---------- 時段切換時:收到訊息、群組、社群貼文 ---------- */
function okSnip(sn){ return (!window.SNFIT||SNFIT.ok(sn))&&(!sn.sl?.length||sn.sl.includes(S.slot))&&dateOk(sn)&&stageOk(sn)&&(!sn.period||sn.period===periodNow())&&(S.seen[sn.code]==null||S.day-S.seen[sn.code]>=(sn.cd||4))&&sn.nodes?.start }
function pushLines(key,lines){ const p=ph(), t=p.threads[key]=p.threads[key]||[], st=stamp();
  for(const l of lines||[]) if(l&&l[1]&&l[0]!=="@") t.push({w:l[0]||"",t:window.SNFIT?SNFIT.words(l[1]):l[1],e:EXN[l[2]]?l[2]:"",...st});
  if(t.length>80) t.splice(0,t.length-80) }
/* 其他模組送來的訊息(真人化:生日、週年、邀約):lines=[[說話者,內容,表情]],key 是成員代號或 "group" */
window.phoneSay=(key,lines)=>{ pushLines(key,lines); recount() };
/* 內容庫的片段當訊息傳來(深夜訊息用;有選項的話可以回)。那個人已經有一則等你回的就不傳 */
window.phoneSnip=(key,sn)=>{ const p=ph(); if(p.pend[key]) return false; S.seen[sn.code]=S.day; pushLines(key,sn.nodes.start.L); if(sn.nodes.start.C?.length&&snipBy(sn.code)) p.pend[key]={code:sn.code,node:"start"}; recount(); return true };
/* 其他模組發的貼文(例如演唱會後):o={id,lines,sc?,img?(完整路徑),big?,code?} */
window.phonePost=o=>{ const p=ph(), r=Math.random, pop=Math.max(5,(S.m[o.id]?.trust||10)), k=o.big?6:1;
  p.feed.unshift({code:o.code||("post-"+S.day+"-"+o.id),id:o.id,sc:o.sc||"",lines:o.lines||[],likes:Math.round((800+r()*2200)*(1+pop/40)*k),cm:Math.round((40+r()*260)*(1+pop/60)*k),...stamp(),seen:false,choice:null,
    ...(o.img?{photo:null,img:o.img}:{}),...(o.snap?{photo:null,snap:o.snap}:{}),...(o.cov?{photo:null,cov:o.cov}:{}),...(o.lyr?{photo:null,lyr:o.lyr}:{})});   // lyr:手寫歌詞(works_echo.js 的作品代號)
  p.feed=p.feed.slice(0,40); if(!o.img&&!o.snap&&!o.cov&&!o.lyr) fillPhotos(); recount(); save?.(true) };
/* 1.1 第 3 輪:代表幫她拍的照片(拍 STARLOG 活動)。存的是「地點的背景+她那天穿的造型+表情」,顯示時才疊起來,不佔存檔空間 */
const snapHTML=(sn,big)=>`<span class="snapimg${big?" big":""}" style="background-image:url(${sn.bg});--bx:${sn.x??50}%"><img src="${spr(sn.id,sn.of||null,sn.e||"smile")}" alt="" style="--sx:${sn.sx??50}%"><i class="snapd">${esc(sn.d||"")}</i></span>`;
window.snapHTML=snapHTML;
window.phoneIncoming=r=>{
  const p=ph();
  // 個人訊息
  if(r()<.55){ const m=M[Math.floor(r()*5)];
    if(!p.pend[m.id]&&!window.sickIs?.(m.id)){ /* 她生病那天的訊息由 sick.js 傳 */ const cs=snips().filter(sn=>sn.type==="msg"&&(sn.member||sn.who?.[0])===m.id&&okSnip(sn)); const sn=pickW(cs,r);
      if(sn){ S.seen[sn.code]=S.day; pushLines(m.id,sn.nodes.start.L); if(sn.nodes.start.C?.length) p.pend[m.id]={code:sn.code,node:"start"} }
      else { const pool=(MSG[m.id]||[]).filter(x=>x[1].includes(S.slot)); if(pool.length) pushLines(m.id,[[m.id,pool[Math.floor(r()*pool.length)][0]]]) } } }
  // 團體聊天室
  if(r()<.28&&!p.pend.group){ const cs=snips().filter(sn=>sn.type==="group"&&okSnip(sn)); const sn=pickW(cs,r);
    if(sn){ S.seen[sn.code]=S.day; pushLines("group",sn.nodes.start.L); if(window.addBond) addBond([...new Set((sn.nodes.start.L||[]).map(l=>l[0]))],.8,true); if(sn.nodes.start.C?.length) p.pend.group={code:sn.code,node:"start"} } }
  // 社群貼文
  if(r()<.3){ const cs=snips().filter(sn=>sn.type==="social"&&okSnip(sn)); const sn=pickW(cs,r);
    if(sn){ S.seen[sn.code]=S.day; const id=sn.member||sn.who?.[0]; const pop=Math.max(5,(S.m[id]?.trust||10));
      p.feed.unshift({code:sn.code,id,sc:sn.sc||"",lines:sn.nodes.start.L||[],likes:Math.round((800+r()*2200)*(1+pop/40)),cm:Math.round((40+r()*260)*(1+pop/60)),...stamp(),seen:false,
        choice:sn.nodes.start.C?.length?"start":null}); p.feed=p.feed.slice(0,40); fillPhotos() } }
  recount();
};

/* ---------- 手機外殼 ---------- */
let APP="home", CHAT=null;
function shell(){
  const el=$("#phone"); if(el.dataset.v==="2") return; el.dataset.v="2"; el.className="phone2";
  el.innerHTML=`<div class="pdev" role="dialog" aria-label="手機"><div class="pscreen" id="pScreen">
      <div class="pstat"><b id="pTime"></b><i class="island"></i><span class="psig"><i></i><i></i><i></i><i></i></span><span class="pbat"><i id="pBat"></i></span></div>
      <div class="pbody" id="pBody"></div><div class="pfx" id="pFx"></div>
      <button class="phome" id="pHome" aria-label="回到主畫面"></button></div></div>
    <button class="pclose" id="pClose">收起手機</button>`;
  $("#pHome").onclick=()=>{ if(APP==="home") close(); else {APP="home";CHAT=null;render()} };
  $("#pClose").onclick=close; el.onclick=e=>{if(e.target===el) close()};
}
function open(){ shell(); APP="home"; CHAT=null; $("#phone").classList.add("on"); setPause("phone",true); render() }
function close(){ window.musicBoxStop?.(); $("#phone").classList.remove("on"); setPause("phone",false); save() }
function status(){ $("#pTime").textContent=hm(); const b=Math.max(8,Math.round(100-(S.min-360)/1440*88)); const e=$("#pBat"); e.style.width=b+"%"; e.classList.toggle("low",b<25) }   // 電量跟著一天的時間慢慢下降
function pfx(t,c){ if(window.realMode?.()&&/[+\-−]\s*\d/.test(t)) return; const e=document.createElement("span"); e.style.setProperty("--c",c||"#E85C8A"); e.textContent=t; $("#pFx").appendChild(e); setTimeout(()=>e.remove(),2400)}
/* 桌布:合照是橫的,直接鋪滿只會剩中間一人,所以用「完整合照 + 同一張模糊放大當底」;場景類照樣鋪滿 */
const WALLS={title:"assets/bg/title.webp",group:"assets/bg/group_photo.webp",styling:"assets/bg/styling_evening.webp",night:"assets/scene/map_night.webp",portrait:"assets/bg/wall_group.webp"};
const FIT={title:"group",group:"group"};
const wallHTML=k=>{ if(k==="pho"&&window.photoWall?.has()) return window.photoWall.html(); const src=WALLS[k]||WALLS.title; return FIT[k]==="group"
  ?`<div class="pwall blur" style="background-image:url(${src})"></div><div class="pwall fit${k==="title"?" low":""}" style="background-image:url(${src})"></div>`
  :k==="portrait"?`<div class="pwall dark"></div><div class="pwall portrait" style="background-image:url(${src})"></div>`
  :`<div class="pwall" style="background-image:url(${src})"></div>`};
/* 從主畫面點開 App:從那顆圖示的位置展開(0.2 秒,只動 transform 和 opacity)。換頁內的重畫、回主畫面不動 */
function appIn(B,ic){ if(!ic||APP==="home"||APP==="album"||!B.animate) return; const b=B.getBoundingClientRect(), i=ic.getBoundingClientRect(), calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  B.style.transformOrigin=`${(i.left+i.width/2-b.left)/b.width*100}% ${(i.top+i.height/2-b.top)/b.height*100}%`;
  B.animate(calm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:"scale(.94)"},{opacity:1,transform:"none"}],{duration:200,easing:"cubic-bezier(.23,1,.32,1)"}) }
function render(){ status(); const B=$("#pBody"); B.className="pbody app-"+APP;
  B.innerHTML=APP==="home"?home():APP==="news"?newsApp():APP==="fan"?fanApp():APP==="chats"?chats():APP==="chat"?chat():APP==="sched"?sched():APP==="star"?star():APP==="set"?settings():APP==="chart"&&window.chartAppHTML?chartAppHTML():APP==="album"&&window.cgAlbumHTML?cgAlbumHTML():"";
  bind(B); if(APP==="music"&&window.musicBind){ musicBind(B,()=>{APP="home";render()}); return } if(APP==="album"&&window.cgAlbumBind) cgAlbumBind(B,render); if(APP==="chart"&&window.chartAppBind) chartAppBind(B,render); if(APP==="chat"){const L=$("#pLog"); if(L) L.scrollTop=L.scrollHeight} }

/* ---------- 主畫面 ---------- */
function icon(k,n,svg,badge,grad){return `<button class="papp" data-app="${k}"><span class="pico" style="background:${grad}">${svg}${badge?`<i class="pbadge">${badge>99?"99+":badge}</i>`:""}</span><small>${n}</small></button>`}
function home(){ const p=ph(), d=dateOf(S.day), WDN=["日","一","二","三","四","五","六"];
  const msgN=Object.keys(p.threads).filter(k=>k!=="group").reduce((a,k)=>a+unreadOf(k),0), grpN=unreadOf("group"), feedN=p.feed.filter(f=>!f.seen).length;
  return `${wallHTML(curWall())}
    <button class="pgear" data-app="set" aria-label="設定"><svg viewBox="0 0 24 24"><path d="M18.98 9.87 L21.30 10.61 L21.30 13.39 L18.98 14.13 L18.45 15.43 L19.56 17.59 L17.59 19.56 L15.43 18.45 L14.13 18.98 L13.39 21.30 L10.61 21.30 L9.87 18.98 L8.57 18.45 L6.41 19.56 L4.44 17.59 L5.55 15.43 L5.02 14.13 L2.70 13.39 L2.70 10.61 L5.02 9.87 L5.55 8.57 L4.44 6.41 L6.41 4.44 L8.57 5.55 L9.87 5.02 L10.61 2.70 L13.39 2.70 L14.13 5.02 L15.43 5.55 L17.59 4.44 L19.56 6.41 L18.45 8.57Z"/><circle cx="12" cy="12" r="3.1"/></svg></button>
    <div class="pclock"><b>${hm()}</b><span>${d.getMonth()+1}月${d.getDate()}日 星期${WDN[d.getDay()]}・${SLOTS[S.slot].n}</span></div>
    <div class="pgrid">
      ${icon("chats","訊息",'<svg viewBox="0 0 24 24"><path d="M5.2 4.8h13.6a2.2 2.2 0 0 1 2.2 2.2v7.4a2.2 2.2 0 0 1-2.2 2.2h-7.6l-4.6 3.6v-3.6H5.2A2.2 2.2 0 0 1 3 14.4V7a2.2 2.2 0 0 1 2.2-2.2z"/><circle class="f" cx="8.2" cy="10.7" r="1.05"/><circle class="f" cx="12" cy="10.7" r="1.05"/><circle class="f" cx="15.8" cy="10.7" r="1.05"/></svg>',msgN,"linear-gradient(160deg,#FFB3CA 0%,#F0628F 52%,#C2306A 100%)")}
      ${icon("group","群組",'<svg viewBox="0 0 24 24"><path d="M3.6 6.2h10.2a1.8 1.8 0 0 1 1.8 1.8v5.2a1.8 1.8 0 0 1-1.8 1.8H8.4l-3.4 2.7v-2.7H3.6a1.8 1.8 0 0 1-1.8-1.8V8a1.8 1.8 0 0 1 1.8-1.8z"/><path d="M17.8 9.4h1.6a1.8 1.8 0 0 1 1.8 1.8v4.8a1.8 1.8 0 0 1-1.8 1.8h-.6v2.4l-3-2.4h-3.4"/><path class="f" d="M8.7 12.6c-1.9-1.2-2.6-2-2.6-2.9 0-.7.6-1.2 1.2-1.2.6 0 1 .3 1.4.8.4-.5.8-.8 1.4-.8.6 0 1.2.5 1.2 1.2 0 .9-.7 1.7-2.6 2.9z"/></svg>',grpN,"linear-gradient(160deg,#D2BDFF 0%,#9468E0 52%,#5E3AA6 100%)")}
      ${icon("sched","行程",`<svg viewBox="0 0 24 24"><rect x="3.6" y="5" width="16.8" height="15.4" rx="2.4"/><path d="M3.6 9.6h16.8M8.4 3.2v3.6M15.6 3.2v3.6"/><path class="f" d="M12 11.6l.85 2.15 2.15.85-2.15.85L12 17.6l-.85-2.15-2.15-.85 2.15-.85z"/></svg>`,0,"linear-gradient(160deg,#FFE4A8 0%,#F4AE4C 52%,#C9721E 100%)")}
      ${icon("star","STARLOG",'<svg viewBox="0 0 24 24"><path class="f" d="M12 2.6C12.8 9 15 11.2 21.4 12 15 12.8 12.8 15 12 21.4 11.2 15 9 12.8 2.6 12 9 11.2 11.2 9 12 2.6Z"/><path class="f" d="M19 2.8l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z"/></svg>',feedN,"linear-gradient(160deg,#ABF1E7 0%,#3FB7AE 52%,#1D767A 100%)")}
      ${icon("album","相簿",'<svg viewBox="0 0 24 24"><rect x="3.4" y="4.8" width="17.2" height="14.4" rx="2.4"/><path d="M3.8 16.6l4.8-4.4 3.6 3.1 3-2.5 5 4.2"/><path class="f" d="M15.6 7.4c-1.5-.9-2.1-1.6-2.1-2.3 0-.6.5-1 1-1 .5 0 .8.3 1.1.7.3-.4.6-.7 1.1-.7.5 0 1 .4 1 1 0 .7-.6 1.4-2.1 2.3z" transform="translate(-6.2 3.4)"/></svg>',window.cgNewCount?cgNewCount():0,"linear-gradient(160deg,#FFC6D4 0%,#E8566E 52%,#A3122B 100%)")}
      ${icon("music","音樂",'<svg viewBox="0 0 24 24"><path d="M9.2 17.4V6.2l9.6-2v11"/><path d="M9.2 9.6l9.6-2"/><ellipse class="f" cx="6.9" cy="17.6" rx="2.6" ry="2.1"/><ellipse class="f" cx="16.5" cy="15.4" rx="2.6" ry="2.1"/></svg>',0,"linear-gradient(160deg,#BFD2FF 0%,#5B7BE0 52%,#2F438F 100%)")}
      ${icon("news","新聞",'<svg viewBox="0 0 24 24"><rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2.2"/><path d="M6.6 8.6h6.2M6.6 12h10.8M6.6 15.2h10.8"/><rect class="f" x="14.4" y="7.6" width="3" height="2.4" rx=".5"/></svg>',0,"linear-gradient(160deg,#E3E7EE 0%,#8C97A8 52%,#4C5566 100%)")}
      ${icon("fan","粉絲站",'<svg viewBox="0 0 24 24"><path d="M12 20.2c-5.6-3.6-8.6-6.8-8.6-10.2a4.4 4.4 0 0 1 8.6-1.4 4.4 4.4 0 0 1 8.6 1.4c0 3.4-3 6.6-8.6 10.2z"/><path class="f" d="M12 9.6l.7 1.6 1.7.2-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.2z"/></svg>',window.fancBadge?.()||0,"linear-gradient(160deg,#FFD0DE 0%,#F0789E 52%,#B83A68 100%)")}
    </div>
    ${window.cbTeaseDockHTML?.()||window.chartDockHTML?.()||window.teaseDockHTML?.()||(S.day<3?`<div class="pdock"><span>看手機不花行動，時間會暫停</span></div>`:"")}`}   // 出道後這一條變成今天的音源榜名次,點了進「榜單」(chart.js)

/* ---------- 訊息列表 ---------- */
function head(title,back="home",right=""){return `<div class="phead"><button class="pback" data-go="${back}">‹</button><b>${title}</b><span>${right}</span></div>`}
function chats(){ const p=ph();
  const rows=M.map(m=>{const t=p.threads[m.id]||[], last=t[t.length-1]; return {m,last,u:unreadOf(m.id),pend:!!p.pend[m.id],ts:last?(last.day||0)*10+(last.slot||0):-1}}).sort((a,b)=>b.ts-a.ts);
  return head("訊息")+`<div class="plist">${rows.map(({m,last,u,pend})=>`<button class="prow" data-chat="${m.id}">${face(m.id)}<div class="pmid"><b>${m.n}</b><small>${last?esc(last.w==="me"?"你:"+last.t:last.t):"還沒有訊息"}</small></div>
      <div class="pright"><small>${last?whenTxt(last):""}</small>${u?`<i class="pdot">${u}</i>`:pend?`<i class="preply">待回覆</i>`:""}</div></button>`).join("")}</div>`}

/* ---------- 聊天室(個人與群組) ---------- */
function bubbles(t,isGroup){ let lastW=null, lastDay=null;
  return t.map(x=>{ let h=""; if(x.day!=null&&x.day!==lastDay){lastDay=x.day; h+=`<div class="pday">${x.day===S.day?"今天":`第 ${x.day+1} 天`}</div>`}
    const me=x.w==="me", m=byId(x.w), show=!me&&isGroup&&x.w!==lastW; lastW=x.w;
    if(!x.w) return h+`<div class="psys">${esc(x.t)}</div>`;
    return h+`<div class="pb ${me?"me":"them"}" style="--c:${m?.c||"#E85C8A"}">${!me&&x.w!==t[t.indexOf(x)-1]?.w?face(x.w,"sm"):`<span class="pgap"></span>`}
      <div>${show?`<small class="pwho" style="color:${m.c}">${m.n}</small>`:""}<p>${esc(x.t)}</p></div><time>${x.hm||""}</time></div>` }).join("") }
function chat(){ const p=ph(), k=CHAT, g=k==="group", t=p.threads[k]||[], pend=p.pend[k];
  p.read[k]=t.length; recount();
  let opts=""; if(pend){ const sn=snipBy(pend.code), n=sn?.nodes?.[pend.node]; if(n?.C?.length) opts=`<div class="popts">${n.C.map((c,i)=>`<button data-rep="${i}">${esc(stripQ(c.t))}</button>`).join("")}</div>` }
  return head(g?GROUP_NAME_():byId(k).n,"chats",g?"6 人":"")+`<div class="plog" id="pLog">${t.length?bubbles(t,g):`<p class="pempty">${g?"群組裡還很安靜。":"還沒有訊息。時段切換時她可能會傳訊息來。"}</p>`}
    ${pend?`<div class="ptyping" id="pTyping" hidden><i></i><i></i><i></i></div>`:""}</div>${opts||`<div class="pinput"><span>${pend?"":"沒有需要回覆的訊息"}</span></div>`}`}
const snipBy=code=>SCRIPTS[code]||WX_SNIPS.find(s=>s.code===code);   // 直接用代號查,不用每次複製整個內容庫
async function reply(i){ const p=ph(), k=CHAT, pend=p.pend[k]; if(!pend) return; const sn=snipBy(pend.code), n=sn?.nodes?.[pend.node], c=n?.C?.[i]; if(!c) return;
  const to=c.to&&byId(c.to)?c.to:(k==="group"?(sn.who?.[0]||"ys"):k);
  pushLines(k,[["me",stripQ(c.t)]]); delete p.pend[k]; window.spendTime?.(3,"回訊息");
  const before=S.m[to]?.xp||0; applyChoice({...c,to}); const dt=(S.m[to]?.xp||0)-before;
  if(dt>0) pfx(`${byId(to).n} 好感 +${dt}`,byId(to).c);
  render(); const typing=()=>{const e=$("#pTyping"); if(e){e.hidden=false; $("#pLog").scrollTop=1e9}};
  const next=c.next&&sn.nodes[c.next];
  const lines=[...(c.r||[]),...(next?.L||[])];
  for(const l of lines){ typing(); await new Promise(r=>setTimeout(r,650+Math.min(1400,String(l[1]||"").length*35))); if(APP!=="chat"||CHAT!==k) {pushLines(k,[l]); continue} pushLines(k,[l]); p.read[k]=(p.threads[k]||[]).length; render() }
  if(next?.C?.length) p.pend[k]={code:sn.code,node:c.next};
  save(); recount(); if(APP==="chat"&&CHAT===k) render() }

/* ---------- 行程 ---------- */
const placeName=k=>k.startsWith("外出:")?k.slice(3):k.startsWith("bed_")?"自己房間":(PL[k]?.n||k);
function whereAt(m,slot){ const w=WHERE[m.id][slot], r=rng(seedOf(S.day,slot,m.id));
  const ok=Object.fromEntries(Object.entries(w).filter(([k])=>k.startsWith("外出")||PL[k==="bedroom"?"bed_"+m.id:k].open.includes(slot)));
  let k=pickKey(Object.keys(ok).length?ok:{practice:1},r); if(k==="bedroom") k="bed_"+m.id; return k }
const WEEK=[["日","休假日・上午補眠、下午放假","rest"],["一","上午 個人課・下午 團體練習(舞蹈)",""],["二","上午 個人課・下午 團體練習(聲樂)",""],["三","上午 個人課・下午 團體練習(舞蹈)",""],["四","上午 個人課・下午 錄音",""],["五","上午 個人課・下午 評估",""],["六","上午 個人課・下午 補強最弱的項目",""]];
function sched(){ const d=dateOf(S.day);
  const lastSat=(()=>{const x=new Date(d.getFullYear(),d.getMonth()+1,0); while(x.getDay()!==6) x.setDate(x.getDate()-1); return x.getDate()})();
  const days=[...Array(7)].map((_,i)=>{const day=S.day+i, x=dateOf(day); const w=WEEK[x.getDay()]; const eva=window.evalOn?window.evalOn(day):(x.getDay()===6&&x.getDate()===lastSat);
    const show=window.promoShowOn?.(day), deb=day===window.DEBUT_DAY, cb=S.comeback===day, pw=window.promoWeekText?.(day);   // 1.2 第 2 包:宣傳期的簽售會、廣播、週一行程、春節停播
    const txt=deb?"<em>出道日</em>・Showcase":cb?"<em>回歸日</em>・回歸 Showcase":pw?pw.html:show?`<em>打歌</em>・${show}`:eva?"<em>月評</em>・全天 月末評估":day>=(window.DEBUT_DAY??1e9)?window.seasonDayText?.(day)||w[1].replace("下午 評估","下午 團體練習(舞蹈)"):w[1];   // 出道後沒有評估
    return `<div class="pcal${i===0?" today":""}${w[2]==="rest"&&!show?" rest":""}${pw?.stop?" stop":""}${eva||show||deb||cb?" eva":""}"><b>${x.getMonth()+1}/${x.getDate()}<small>週${w[0]}</small></b><span>${txt}</span></div>`}).join("");
  const P=window.promoInfo?.(), dd=(window.DEBUT_DAY||0)-S.day;
  const notice=dd>0?`<b>出道企劃進行中・${debutText()}</b><p>${fmtGameDay(window.DEBUT_DAY)} 出道。歌曲在製作中心 3F 企劃室、造型在公司 1F 造型室準備,每月最後一個週六有月評。</p>${(F=>F?`<p class="pfocus"><b>這個月的重點:${esc(F.n)}</b>${F.who?`・多陪${esc(byId(F.who)?.n||"")}`:""}・已經陪練習 ${F.join}/${F.goal} 次</p>`:"")(window.focusNow?.())}`
    :P?.active?`<b>${P.kind==="debut"?"出道":"回歸"}宣傳期進行中</b><p>〈${esc(P.title)}〉打歌到 ${fmtGameDay(P.end)}。沒去電視台的那天,會用上一場的準備單自動上台。</p>${(()=>{ const h=[...Array(7)].map((_,i)=>S.day+i).filter(d=>window.promoHoliday?.(d)); if(!h.length) return ""; const o=window.mileHolidayOf?.(h[0]); return `<p><b>${esc(o?.n||"連假")} ${fmtGameDay(h[0]).slice(5)}~${fmtGameDay(h.at(-1)).slice(5)} 打歌停播</b>(各台播節日特輯)。${o?.stay?.length&&o.stay.length<5?`${M.filter(m=>!o.stay.includes(m.id)).map(m=>m.n).join("、")}回家過節,其他人在宿舍休息。`:""}</p>` })()}`
    :window.seasonNotice?.()?window.seasonNotice()
    :S.comeback!=null?`<b>回歸日 ${fmtGameDay(S.comeback)}</b><p>還有 ${S.comeback-S.day} 天,企劃室和造型室可以開始準備了。</p>`
    :`<b>空白期</b><p>到 2F 企劃室決定下一次的回歸日。</p>`;
  const fansLine=dd<=0&&window.fansText?`<p class="pfans">粉絲 ${fansText()}・一位 ${S.stats?.wins||0} 次${(S.stats?.awards||[]).flatMap(a=>a.got).length?`・獎項 ${(S.stats.awards||[]).flatMap(a=>a.got).length} 座`:""}</p>`:"";
  const {nx}=blockAt(), wd=dateOf(S.day).getDay();   // 作息表(改版 1.0):現在在哪、在做什麼;下一段幾點做什麼
  const IT=window.promoItin?.();   // 1.2 第 2 包:宣傳期的今天的行程(跟去)
  const itin=IT?`<h4>今天的行程 <small>${esc(IT.head)}</small></h4><div class="pit">${IT.rows.map(r=>`<div class="r ${r.st||""}"><span class="t">${r.t||""}</span><span class="d"></span><span class="x"><b>${esc(r.n)}</b><small>${r.sub||""}</small></span>${r.btn?`<button class="go${r.btn.off?" off":""}" ${r.btn.off?"disabled":`data-promo-go="${r.go}"`}>${esc(r.btn.t)}</button>`:"<span></span>"}</div>`).join("")}</div>`:"";
  const TD=window.todoList?.()||[], todo=TD.length?`<h4>代表的待辦</h4><div class="ptodo">${TD.map(x=>`<div class="ptd"><b>${esc(x.t)}</b><small>${esc(x.go||"")}</small></div>`).join("")}</div>`:"";   // 2026-12-29:代表該做的事(todo.js),最多三條
  return head("行程")+`<div class="pscroll">${window.goalsPhone?.()||""}${todo}${itin}<h4>今天的成員動向 <small>現在 ${hm()}</small></h4>
    <div class="pnow">${M.map(m=>`<div class="pnr">${face(m.id,"sm")}<span class="pn1"><b>${esc(m.n)}</b><em>${esc(placeName(S.where[m.id]))}・${esc(S.doing?.[m.id]||"")}</em></span><span class="pn2">${nx?`${hm(nx.at)} ${esc(window.sickIs?.(m.id)?"在房間休息":doingOf(nx,m.id,"",wd))}`:""}</span></div>`).join("")}</div>
    <h4>這一週</h4><div class="pweek">${days}</div>
    <h4>公司公告</h4><div class="pnote">${notice}${fansLine}</div></div>`}

/* ---------- STARLOG(社群) ---------- */
/* 貼文配圖:照片清單在 assets/starlog.js。依貼文情境與台詞的關鍵字挑;沒命中就從她自己的自拍與物品照隨機。
   挑好寫進 feed 項目的 photo(存檔保留,不會換來換去);舊貼文第一次顯示時補挑。只有清單裡有的照片才會被挑。 */
const SLP=()=>window.STARLOG_PHOTOS||[];
const slSrc=k=>`assets/starlog/${k}.webp`;
function slHash(t){ let h=2166136261; for(const ch of String(t)) h=Math.imul(h^ch.charCodeAt(0),16777619); return h>>>0 }
function pickPhoto(f,recent){ const L=SLP(); if(!L.length) return null;
  const mine=L.filter(x=>x.who===f.id), own=(f.lines||[]).filter(l=>l[0]===f.id||!byId(l[0])).map(l=>l[1]).join(" ");
  const seed=slHash(`${f.code}|${f.day}|${f.slot}`), txt=`${f.sc||""} ${own}`;
  const pool=L.filter(x=>x.who===f.id||x.who==="grp");
  const score=x=>x.tags.reduce((a,t)=>a+(txt.includes(t)?1+(t.length>1?.5:0):0),0);
  let cand;
  if(/直播|開播|Live|LIVE|V ?LIVE/.test(txt)) cand=mine.filter(x=>x.kind==="selfie");
  if(!cand?.length){ const sc=pool.map(x=>[x,score(x)]).filter(([,v])=>v>0);
    if(sc.length){ const best=Math.max(...sc.map(([,v])=>v)); cand=sc.filter(([,v])=>v>=best-.5).map(([x])=>x) } }
  if(!cand?.length) cand=mine.length?mine:pool;
  if(!cand.length) return null;
  const fresh=cand.filter(x=>!recent.includes(x.key)); if(fresh.length) cand=fresh;
  return cand[seed%cand.length].key }
/* 新貼文與舊貼文補圖(由舊到新,避開前兩則剛用過的) */
function fillPhotos(){ const p=ph(); if(!SLP().length) return false; let ch=false;
  for(let i=p.feed.length-1;i>=0;i--){ const f=p.feed[i]; if(f.photo!==undefined&&(f.photo===null||SLP().some(x=>x.key===f.photo))) continue;
    f.photo=pickPhoto(f,[p.feed[i+1]?.photo,p.feed[i+2]?.photo].filter(Boolean)); ch=true }
  return ch }
function viewPhoto(i){ const f=ph().feed[i]; if(!f?.photo&&!f?.img&&!f?.snap&&!f?.cov&&!f?.lyr) return; const m=byId(f.id)||M[0], src=f.lyr?"assets/bg/photo_day.webp":f.cov?window.coverURL?.(f.cov)||"":f.snap?f.snap.bg:(f.img||slSrc(f.photo));
  document.getElementById("slView")?.remove();
  const el=document.createElement("div"); el.id="slView"; el.className="slview"; el.style.setProperty("--c",m.c);
  el.innerHTML=`<div class="slbg" style="background-image:url(${src})"></div>
    <figure>${f.lyr?window.worksSheet?.(f.lyr,"big")||"":f.snap?snapHTML(f.snap,1):`<img src="${src}" alt="">`}<figcaption>${face(m.id,"sm")}<div><b>${esc(m.n)}</b><small>@perfect_${m.f} ・ ${whenTxt(f)}</small></div><span>♡ ${f.likes.toLocaleString()}</span></figcaption></figure>
    <button class="slx" aria-label="關閉">✕</button>`;
  const close=()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),300) };
  el.onclick=close; $("#stage").appendChild(el) }
/* 貼文下面的留言串:[["me",你的留言],[成員,她的回覆,表情],["",旁白]…]。舊存檔只有一則留言(reply)和她的回覆(r),照樣顯示 */
const cmtsOf=f=>(f.cmts||[...(f.reply?[["me",f.reply]]:[]),...(f.r||[])]).filter(l=>l&&l[1]&&l[0]!=="@");
/* 在貼文留言(2026-12-26):跟回訊息一樣,先顯示這個選項的回覆(r),再接下一段(next)的句子和下一輪選項。
   以前只顯示 r:只寫 next 的選項按了她完全沒回,第二輪和第二輪裡會記住的選項都演不到 */
function comment(i,j){ const f=ph().feed[i], sn=f&&snipBy(f.code), n=sn?.nodes?.[f.choice], c=n?.C?.[j]; if(!c) return false; window.spendTime?.(2,"留言");
  const to=c.to&&byId(c.to)?c.to:f.id, before=S.m[to]?.xp||0; applyChoice({...c,to}); const dt=(S.m[to]?.xp||0)-before; if(dt>0) pfx(`${byId(to).n} 好感 +${dt}`,byId(to).c);
  const next=c.next&&sn.nodes[c.next], T=f.cmts=cmtsOf(f); delete f.reply; delete f.r; T.push(["me",stripQ(c.t)]);
  for(const l of [...(c.r||[]),...(next?.L||[])]){ const z=T[T.length-1]; if(!l||!l[1]||l[0]==="@"||(z[0]===l[0]&&z[1]===l[1])) continue; T.push(l) }   // r 和下一段開頭寫了同一句時只顯示一次
  f.choice=next?.C?.length?c.next:null; save(); return true }
window.phoneComment=(i,j)=>{ const ok=comment(i,j); if(ok&&$("#phone")?.classList.contains("on")) render(); return ok };   // 測試用
const SVG_LIKE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4C6.2 16.6 3 13.4 3 9.5A4.8 4.8 0 0 1 12 7.1a4.8 4.8 0 0 1 9 2.4c0 3.9-3.2 7.1-9 10.9z"/></svg>',
  SVG_CM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.2c-5 0-9 3.3-9 7.5 0 2.4 1.3 4.5 3.4 5.9l-.7 3 3.5-1.8c.9.2 1.8.4 2.8.4 5 0 9-3.3 9-7.5s-4-7.5-9-7.5z"/></svg>';
function star(){ const p=ph(); p.feed.forEach(f=>f.seen=true); if(fillPhotos()) save(); recount();
  const era=dateOf(S.day).getFullYear()>=2020?"粉絲通訊":"STARLOG";
  return head(era,"home","").replace('class="phead"','class="phead slhead"')+`<div class="pscroll feed">${p.feed.length?p.feed.map((f,i)=>{const m=byId(f.id)||M[0];
    const ln=(f.lines||[]).filter(l=>l[1]&&l[0]!=="@"), own=l=>l[0]===f.id||!byId(l[0]);   // 她自己的話放照片上面,別人的留言放按讚那一排下面
    const says=l=>`<p class="pfan"><b style="--c:${byId(l[0]).c}">${byId(l[0]).n}</b> ${esc(l[1])}</p>`;
    return `<article class="ppost"><header>${face(m.id,"sm")}<b>${m.n}</b><small>@perfect_${m.f}</small><time>${f.day===S.day||f.day==null?whenTxt(f):whenTxt(f).replace(/ [\d:]+$/,"")}</time></header>
      ${f.sc?`<p class="psc">${esc(f.sc)}</p>`:""}${ln.filter(own).map(l=>`<p>${esc(l[1])}</p>`).join("")}
      ${f.lyr?`<button class="pphoto lyr" data-photo="${i}" aria-label="放大歌詞">${window.worksSheet?.(f.lyr)||""}</button>`:f.snap?`<button class="pphoto snap" data-photo="${i}" aria-label="放大照片">${snapHTML(f.snap)}</button>`:f.cov?`<button class="pphoto cov" data-photo="${i}" aria-label="放大封面"><img data-cov="${f.cov}" ${window.coverURL?.(f.cov)?`src="${coverURL(f.cov)}"`:""} alt=""></button>`:f.img||f.photo?`<button class="pphoto" data-photo="${i}" aria-label="放大照片"><img src="${f.img||slSrc(f.photo)}" alt="" loading="lazy"></button>`:""}
      <footer><button class="plike${f.liked?" on":""}" data-like="${i}" aria-pressed="${!!f.liked}" aria-label="按讚">${SVG_LIKE}<span>${f.likes.toLocaleString()}</span></button><span class="pcm">${SVG_CM}${f.cm.toLocaleString()}</span></footer>
      ${ln.filter(l=>!own(l)).map(says).join("")}${cmtsOf(f).map(l=>l[0]==="me"?`<p class="pmy"><b>你:</b>${esc(l[1])}</p>`:byId(l[0])?says(l):`<p class="pfan psc">${esc(l[1])}</p>`).join("")}
      ${f.choice?(()=>{const sn=snipBy(f.code),n=sn?.nodes?.[f.choice]; return n?.C?.length?`<div class="popts in">${n.C.map((c,j)=>`<button data-cmt="${i}:${j}">${esc(stripQ(c.t))}</button>`).join("")}</div>`:""})():""}</article>`}).join("")
    :`<p class="pempty">還沒有貼文。成員會不定時發文或開直播。</p>`}</div>`}

/* ---------- 擬真第一階段 ⑤:新聞、粉絲站(只寫公開的事:發行、center、KEY POINT、一位、演唱會、出道)---------- */
const ymd=d=>{ const t=dateOf(d); return `${t.getFullYear()}.${t.getMonth()+1}.${t.getDate()}` };
function newsApp(){ const L=(window.pubList?.()||[]).map(x=>({x,n:window.newsOf?.(x)})).filter(o=>o.n);
  return head("新聞")+`<div class="pscroll pnews">${L.length?L.map(({x,n})=>`<article class="pnewsi"><small>${ymd(x.day)}</small><h5>${esc(n.head)}</h5>${n.body?`<p>${esc(n.body)}。</p>`:""}</article>`).join(""):`<p class="pempty">出道之後,媒體就會開始寫她們的消息。</p>`}</div>` }
function fanApp(){ const L=window.fanPosts?.()||[];
  return head("粉絲站")+(window.fancBar?.()||"")+`<div class="pscroll pfans">${L.length?L.slice(0,60).map(p=>`<article class="pfanp${p.recap?" recap":""}"><header><b>${esc(p.user)}</b><small>${ymd(p.day)}</small></header><p>${esc(p.text)}</p>${p.snap?`<div class="pphoto fsnap">${snapHTML(p.snap)}</div>`:""}<footer>♡ ${p.likes.toLocaleString()}</footer></article>`).join(""):`<p class="pempty">還沒有粉絲。出道之後,這裡會熱鬧起來。</p>`}</div>` }

/* ---------- 設定 ---------- */
function settings(){ const p=ph();
  return head("設定")+`<div class="pscroll"><h4>桌布</h4><div class="pwalls">${Object.entries({title:"完美女團",group:"紅黑舞台",styling:"造型室的傍晚",night:"夜晚的街區",...(HAS_PORTRAIT?{portrait:"直式合照"}:{}),...(window.photoWall?.has()?{pho:"我選的照片"}:{})}).map(([k,n])=>`<button class="pwal${curWall()===k?" on":""}" data-wall="${k}">${wallHTML(k)}<small>${n}</small></button>`).join("")}</div>
    <h4>關於</h4><div class="pnote"><b>完美女團 ・ 公司配發手機</b><p>她們的訊息、群組聊天和社群貼文都會出現在這裡。</p></div></div>`}

function bind(B){
  B.querySelectorAll("[data-app]").forEach(b=>b.onclick=()=>{ const a=b.dataset.app; if(a==="tease"){ close(); window.teaseOpen?.(); return } if(a==="cbtease"){ close(); window.cbTeaseOpen?.(); return } if(a==="solo"){ close(); window.soloOpen?.(); return } if(a==="group"){APP="chat";CHAT="group"} else APP=a; if(a==="album") window.cgAlbumOpen?.(); if(a==="music") window.musicBoxOpen?.(); appIn($("#pBody"),b); render() });
  B.querySelectorAll("[data-promo-go]").forEach(b=>b.onclick=()=>{ const k=b.dataset.promoGo; if(k==="tv"){ close(); (window.openTvRoom||window.openStageRoom)?.() } else if(k==="live") window.promoWatchLive?.(); else if(k.startsWith("van:")) window.promoVan?.(k.slice(4)); else window.promoGo?.(k) });   // 1.2 第 2 包:跟去
  B.querySelectorAll("[data-goal-open]").forEach(b=>b.onclick=()=>{ close(); window.goalsOpen?.() });   // 年度目標(goals.js)
  B.querySelectorAll("[data-fanc]").forEach(b=>b.onclick=()=>{ close(); window.fancOpen?.(b.dataset.fanc) });   // 粉絲文化(fanclub.js)
  B.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{APP=b.dataset.go;CHAT=null;render()});
  B.querySelectorAll("[data-chat]").forEach(b=>b.onclick=()=>{APP="chat";CHAT=b.dataset.chat;render()});
  B.querySelectorAll("[data-rep]").forEach(b=>b.onclick=()=>{B.querySelectorAll("[data-rep]").forEach(x=>x.disabled=true); reply(+b.dataset.rep)});
  B.querySelectorAll("[data-wall]").forEach(b=>b.onclick=()=>{const p=ph(); p.wall=b.dataset.wall; p.wallSet=true; save(); render()});
  B.querySelectorAll("[data-photo]").forEach(b=>b.onclick=()=>viewPhoto(+b.dataset.photo));
  B.querySelectorAll("[data-like]").forEach(b=>b.onclick=()=>{const f=ph().feed[+b.dataset.like]; if(f.liked) return; f.liked=true; f.likes++; save();
    b.classList.add("on","pop"); b.setAttribute("aria-pressed","true"); b.querySelector("span").textContent=f.likes.toLocaleString() });   // 只換這一顆:整頁重畫會跳回最上面
  B.querySelectorAll("[data-cmt]").forEach(b=>b.onclick=()=>{ const [i,j]=b.dataset.cmt.split(":").map(Number); const y=B.querySelector(".feed")?.scrollTop||0; if(comment(i,j)){ render(); const f=B.querySelector(".feed"); if(f) f.scrollTop=y } });
}
every(2000,()=>{ if($("#phone")?.classList.contains("on")) status() });
/* 有直式合照(assets/bg/wall_group.webp)時才出現在選項裡,並自動當預設桌布 */
let HAS_PORTRAIT=false; { const im=new Image(); im.onload=()=>{HAS_PORTRAIT=true}; im.src=WALLS.portrait }
window.phoneData=()=>ph();   // 相機設桌布用(photo.js)
function curWall(){ const p=ph(); if(p.wall==="pho"&&!window.photoWall?.has()) return HAS_PORTRAIT?"portrait":"title"; return !p.wallSet&&HAS_PORTRAIT?"portrait":(p.wall||"title") }
window.openPhone=open; window.phoneGo=a=>{ open(); APP=a; render() };   // 直接打開某個 App(today.js)
 window.closePhone=()=>{ if($("#phone")?.classList.contains("on")) close() };
})();
