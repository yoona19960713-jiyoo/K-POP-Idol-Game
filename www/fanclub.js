"use strict";
/* =====================================================================
   粉絲文化(2026-12-26 使用者同意規劃,第一批):粉絲名公布(2017/2/14)的隔天起
   - 應援色和手燈:選一種顏色、一種手燈,之後可以再改。演唱會的團體歌、粉絲之歌、安可用這個顏色,個人舞台用那位成員的代表色;還沒選就和以前一樣
   - 應援口號:每首主打最多選三個地方,各挑一句;打歌轉播、舞台預覽、演唱會播到那裡會出現字。沒訂的歌,粉絲在前奏喊五個人的名字
   - 粉絲信:晚上八點到十點半,她偶爾拿著信在客廳(大約兩三週一封);那晚沒去,隔幾天還會在。看過的收進信盒
   - 生日應援:生日前兩天到後三天,陪她去看一個地方(每位三個,每年看一個,不重複)。宿舍的生日派對照舊
   沒有懲罰:不選、不訂、不去都不扣東西
   入口:手機「粉絲站」最上面那一排
   資料:S.fanc={color,stick,asked:選好的那天,chant:{歌曲代號:{地方:第幾句}},cday:{歌曲代號:哪天},let:{next,cur:{id,n},read:[{id,n,day}]},bday:[{id,k,y,day}]}
   文字:fanclub_text.js(window.FANCLUB_TEXT)
   ===================================================================== */
(()=>{
const {fill:F0,scene:fillScene,md}=window.TEASE.ui, TX=window.FANCLUB_TEXT;
const LET=[1200,1350], SPOTS=TX.spots, MAXC=3, NAMES=TX.spots[0].o[0];
const BD={ys:[8,14],tr:[12,21],hy:[2,9],he:[10,3],hr:[5,27]};   // 同 life.js
const PLACE={cafe:{room:"cafe",bg:"cafe"},board:{room:"street",bg:"street"},river:{room:"river",bg:"river"}};
const X=()=>{ const t=S.fanc=S.fanc||{}; t.chant=t.chant||{}; t.cday=t.cday||{}; t.let=t.let||{}; t.let.read=t.let.read||[]; t.bday=t.bday||[]; return t };
const day0=()=>window.mileDays?.fan_name??1e9;
const can=()=>!!S.debuted&&S.day>day0();
window.fancCan=can;
/* ---------- 應援色、手燈 ---------- */
const colorOf=()=>TX.colors.find(c=>c.k===S.fanc?.color)||null, stickOf=()=>TX.sticks.find(s=>s.k===S.fanc?.stick)||null;
window.fancColor=()=>colorOf();
const F=(t,v={})=>F0(String(t).replace(/\{(色|燈|歌名|名)\}/g,(m,k)=>v[k]??({色:colorOf()?.n,燈:stickOf()?.n}[k])??m));
const HANDLE='<rect x="42" y="96" width="16" height="70" rx="7" fill="#F6EDF2"/><rect x="42" y="118" width="16" height="6" fill="var(--c)"/><rect x="36" y="90" width="28" height="10" rx="5" fill="#fff"/>';
const GLOBE='<circle cx="50" cy="48" r="42" fill="var(--c)" fill-opacity=".34" stroke="#fff" stroke-opacity=".75" stroke-width="2"/>';
const HEAD={star:GLOBE+'<path d="M50 16l9.5 21.500 23.500 2.300-17.700 15.600 5.200 23L50 66.300 29.500 78.400l5.200-23L17 39.800l23.500-2.300z" fill="#fff"/>',
  rose:GLOBE+'<g fill="#fff"><circle cx="50" cy="30" r="15" opacity=".75"/><circle cx="68" cy="44" r="15" opacity=".75"/><circle cx="61" cy="65" r="15" opacity=".75"/><circle cx="39" cy="65" r="15" opacity=".75"/><circle cx="32" cy="44" r="15" opacity=".75"/><circle cx="50" cy="49" r="11"/></g>',
  ring:'<circle cx="50" cy="48" r="36" fill="none" stroke="var(--c)" stroke-width="13"/><circle cx="50" cy="48" r="36" fill="none" stroke="#fff" stroke-width="3"/><circle cx="50" cy="48" r="12" fill="#fff"/>'};
const stickSVG=(k,c)=>`<svg viewBox="0 0 100 170" aria-hidden="true" style="--c:${c}">${HANDLE}${HEAD[k]}</svg>`;
window.fancStick=()=>{ const c=colorOf(), s=stickOf(); return c&&s?stickSVG(s.k,c.c):"" };
/* ---------- 應援口號 ---------- */
const titles=()=>{ const seen=new Set(); return (window.SONGS_API?.albums?.()||[]).slice().reverse().map(a=>{ const L=(a.tracks||[]).filter(t=>!t.inst), T=L.find(t=>t.id===a.title)||L[0]; return T&&{T,now:!a.released} }).filter(x=>x&&!seen.has(x.T.id)&&seen.add(x.T.id)) };
const words=(T,s,i)=>F(s.o[i],{歌名:T.name||"主打歌"});
/* 每個地方在歌裡的時間:照這首歌的段落算(對過拍的歌就是音檔的時間) */
function spotTimes(L){ const q=L.secs, v=q.find(s=>/主歌/.test(s.n)), ch=q.filter(s=>s.chorus), a=ch[0], z=ch.find(s=>/最後/.test(s.n))||ch.at(-1), o={};
  if(q[0]) o.intro=[Math.min(1.2,q[0].t1*.2),0]; if(v) o.verse=[Math.max(0,v.t1-1.2),0]; if(a) o.pre=[Math.max(0,a.t0-2.2),0]; if(z&&z!==a) o.last=[z.t0,0]; else if(z) o.last=[Math.max(z.t0,z.t1-3),0];
  for(const k of Object.keys(o)) o[k][1]=o[k][0]+2.8; return o }
window.fancChants=(T,L)=>{ try{ if(!can()||!T||!L?.secs?.length||T.inst) return []; const C=S.fanc?.chant?.[T.id], P=spotTimes(L);
    if(!C||!Object.keys(C).length) return P.intro?[{t0:P.intro[0],t1:P.intro[1],k:"intro",text:NAMES}]:[];
    return SPOTS.filter(s=>C[s.k]!=null&&P[s.k]).map(s=>({t0:P[s.k][0],t1:P[s.k][1],k:s.k,text:words(T,s,C[s.k])})) }catch(e){ window.logErr?.("應援口號",e); return [] } };
/* 演唱會只有歌名:回傳這首歌要喊的幾句 */
window.fancChantOf=name=>{ if(!can()) return []; const T=(window.SONGS_API?.albums?.()||[]).flatMap(a=>a.tracks||[]).find(t=>!t.inst&&t.name===name), C=T&&S.fanc?.chant?.[T.id]; return C&&Object.keys(C).length?SPOTS.filter(s=>C[s.k]!=null).map(s=>words(T,s,C[s.k])):[NAMES] };
/* ---------- 粉絲信 ---------- */
const letter=(id,n)=>TX.letters[id][n], MILE=()=>Object.values(window.mileDays||{});
const quiet=()=>!!window.occAway?.()||!!window.mileHoliday?.(S.day)||MILE().includes(S.day)||S.concertNext?.day===S.day||(window.festOn?.()||[]).length>0||[1201,1202,1203,1231].includes((dateOf(S.day).getMonth()+1)*100+dateOf(S.day).getDate());
function roll(){ if(!can()) return; const t=X(), L=t.let; if(L.next==null) L.next=S.day+4+Math.floor(rng(seedOf(S.day,"fanlet"))()*4);
  if(L.cur||S.day<L.next) return; const cnt=id=>L.read.filter(x=>x.id===id).length, left=M.filter(m=>cnt(m.id)<TX.letters[m.id].length); if(!left.length) return;
  const min=Math.min(...left.map(m=>cnt(m.id))), P=left.filter(m=>cnt(m.id)===min&&(left.length===1||m.id!==L.read.at(-1)?.id)), r=rng(seedOf(S.day,"fanlet2")), id=(P.length?P:left)[Math.floor(r()*(P.length||left.length))].id; L.cur={id,n:cnt(id)} }
const letNow=()=>{ const c=S.fanc?.let?.cur; if(!c||!can()||S.min<LET[0]||S.min>=LET[1]||quiet()||window.sickIs?.(c.id)||window.soloToday?.(c.id)||window.promoAtTv?.()) return null; return window.lifeInvOn?.()&&S.life?.inv?.id===c.id?null:c };
window.fancKey=()=>{ const c=letNow(); return c?"fl"+c.id+c.n:"" };
let TOLD="";
window.fancWhere=()=>{ const c=letNow(); if(!c) return; S.where[c.id]="living"; if(S.doing) S.doing[c.id]="看粉絲的信"; const k=S.day+c.id; if(TOLD!==k){ TOLD=k; setTimeout(()=>{ if(!V&&S.fanc?.let?.cur===c) toast2(`${byId(c.id).n}拿著一封信,坐在宿舍客廳`) },500) } };
const sceneOf=(code,id,L,C)=>fillScene({code,type:"promo",who:[id],member:id,nodes:{start:{L,C}}});
/* 走進客廳(game.js 的 visit):她開口 → 信紙 → 她的反應、你的回應 */
window.fancScene=pid=>{ const c=letNow(); if(pid!=="living"||!c||!V?.present?.includes(c.id)) return null; const x=letter(c.id,c.n);
  return {play:done=>{ V.talked.add(c.id); play(sceneOf(`fanlet-${c.id}-${c.n}a`,c.id,x.a,[]),()=>paper(c.id,c.n,()=>{
    play(sceneOf(`fanlet-${c.id}-${c.n}b`,c.id,x.b,x.C.map(q=>({...q,to:c.id,set:`${c.id}FanLetter${c.n+1}`,tone:"溫暖",w:2}))),()=>{ const t=X().let; if(t.cur===c||t.cur?.id===c.id&&t.cur.n===c.n){ t.read.push({id:c.id,n:c.n,day:S.day}); t.cur=null; t.next=S.day+14+Math.floor(rng(seedOf(S.day,"fanlet3"))()*8);
        const s=S.m[c.id]; s.mood=clamp(s.mood+5,0,100); fx(c.id,"心情 +5"); if(c.n===0) window.phonePost?.({id:c.id,lines:[[c.id,F(TX.letterPost[c.id])]],code:`fanlet-${c.id}`}); toast2("信收進信盒了・手機的粉絲站可以再看"); window.spendTime?.(15,"念粉絲信") }
      save(true); done() }) },"念給我聽")) }} };
/* 信紙:念的時候、從信盒打開都用這一張 */
let PP=null;
function paper(id,n,then,btn){ closePaper(); const m=byId(id), x=letter(id,n), el=PP=document.createElement("div"); el.className="fclet"+(then?" live":""); el.setAttribute("role","dialog"); el.setAttribute("aria-label",`給${m.n}的信`); el.style.setProperty("--c",m.c);
  el.innerHTML=`<div class="pp"><small>給${m.n}</small>${x.t.map((l,i)=>`<p style="animation-delay:${then?(.35+i*.55).toFixed(2):0}s">${esc(F(l))}</p>`).join("")}<footer><small>一位 ${esc(F("{粉絲名}"))}</small><button class="fclb">${then?"聽她說":"收起來"}</button></footer></div>`;
  $("#stage").appendChild(el); setPause("fanpaper",true); const go=()=>{ if(PP!==el) return; closePaper(); then?.() }; el._go=go; el.querySelector(".fclb").onclick=e=>{ e.stopPropagation(); go() };
  el.onclick=e=>{ if(e.target!==el&&!el.classList.contains("live")) return; if(el.classList.contains("live")) el.classList.remove("live"); else if(!then) go() } }   // 念信時點一下:整封信直接出現
const closePaper=()=>{ if(!PP) return; const e=PP; PP=null; e.classList.add("out"); setPause("fanpaper",false); setTimeout(()=>e.remove(),260) };
/* ---------- 生日應援 ---------- */
const yr=d=>dateOf(d).getFullYear();
function bdayNow(){ if(!can()) return null; for(const m of M){ const [mm,dd]=BD[m.id]; for(let k=-2;k<=3;k++){ const x=dateOf(S.day-k); if(x.getMonth()+1!==mm||x.getDate()!==dd) continue; const day=S.day-k; if(day<=day0()) continue;
    const t=S.fanc?.bday||[], mine=t.filter(b=>b.id===m.id), done=mine.find(b=>b.y===yr(day)), left=Object.keys(PLACE).filter(p=>!mine.some(b=>b.k===p)); if(!left.length&&!done) continue; return {id:m.id,day,y:yr(day),done:done||null,left} } } return null }
const bdayWhy=b=>{ const id=b.id; if(b.done) return "今年去過了"; if(window.sickIs?.(id)) return "她今天不舒服"; if(window.occAway?.()) return "她現在不在國內"; if(window.soloToday?.(id)||window.promoAtTv?.()||S.concertNext?.day===S.day||MILE().includes(S.day)) return "她今天有工作"; const to=b.day===S.day?1020:1260; if(S.min<600) return "早上 10:00 起"; if(S.min>=to) return S.day<b.day+3?"明天再去":"時間太晚了"; if(V) return "先離開這個房間"; return "" };
function goBday(b,k){ const no=bdayWhy(b); if(no){ toast2(no); return } const x=TX.bday[b.id][k], P=PLACE[k], Q=TX.place[k]; closeWall(); window.closePhone?.();
  window.visitScene?.(P.room,{sn:sceneOf(`fanbday-${b.id}-${k}`,b.id,x.L,x.C.map(q=>({...q,to:b.id,set:`${b.id}Bday${k[0].toUpperCase()+k.slice(1)}`,tone:"溫暖",w:3}))),who:[b.id],n:Q.n,sub:`${byId(b.id).n}的生日應援`,bg:seasonArt("bg",P.bg,SLOTS[S.slot].light),done:()=>{
    X().bday.push({id:b.id,k,y:b.y,day:S.day}); const s=S.m[b.id]; s.mood=clamp(s.mood+8,0,100); fx(b.id,"心情 +8"); window.phonePost?.({id:b.id,lines:[[b.id,F(TX.bday[b.id].post)]],code:`fanbday-${b.id}-${b.y}`}); window.spendTime?.(90,Q.n); save(true) }}) }
/* ---------- 粉絲站的貼文 ---------- */
const USERS=["第三排靠走道","副歌循環中","今天有吃飯","手燈電池收藏家","單推也推全團","末班車上的人","貼紙收藏家","晚風轉播站"];
const post=(day,i,text)=>{ const r=rng(seedOf(day,"fancp",i)); return {day,user:USERS[(day+i*3)%USERS.length],text,likes:Math.round((60+r()*500)*(1+(+S.stats?.fans||0)/40))} };
const _fp=window.fanPosts; window.fanPosts=()=>{ const L=_fp?.()||[], t=S.fanc; if(!t||!can()) return L; const o=[];
  if(t.asked!=null&&colorOf()) TX.colorFans.forEach((x,i)=>o.push(post(t.asked+Math.floor(i/2),i,F(x))));
  for(const {T} of titles()) if(t.cday?.[T.id]!=null) TX.chantFans.forEach((x,i)=>o.push(post(t.cday[T.id]+i,i+5,F(x,{歌名:T.name}))));
  const D=day0(); for(const m of M) for(let y=yr(D);y<=yr(S.day);y++){ const d=Math.round((new Date(y,BD[m.id][0]-1,BD[m.id][1])-dateOf(0))/864e5); if(d>D&&d-2<=S.day&&S.day-d<400) TX.bdayFans.forEach((x,i)=>o.push(post(d-2+i,i+9+M.indexOf(m),F(x,{名:m.n})))) }
  const ok=o.filter(p=>p.day<=S.day); return ok.length?[...L,...ok].sort((a,b)=>b.day-a.day):L };
/* ---------- 手機「粉絲站」最上面那一排(phone.js) ---------- */
const newN=()=>!can()?0:(colorOf()?0:1)+((b=>b&&!bdayWhy(b)?1:0)(bdayNow()));
window.fancBadge=newN;
window.fancBar=()=>{ if(!can()) return ""; const b=bdayNow(), c=colorOf(), n=S.fanc?.let?.read?.length||0, ch=Object.keys(S.fanc?.chant||{}).length;
  const B=(k,t,s,dot,col)=>`<button data-fanc="${k}"${col?` style="--c:${col}"`:""}><b>${t}</b><small>${s}</small>${dot?`<i class="dot" aria-label="有新的內容"></i>`:""}</button>`;
  return `<div class="fcbar">${B("color","應援色",c?`${c.n}・${stickOf()?.n||""}`:"等你決定",!c,c?.c)}${B("chant","應援口號",c?ch?`${ch} 首歌`:"還沒訂":"先選應援色",0)}${B("box","信盒",n?`${n} 封信`:"還沒有信",0)}${b?B("bday",`${byId(b.id).n}生日`,b.done?"去過了":"應援開始了",!bdayWhy(b)):""}</div>` };
window.fancOpen=k=>{ if(!can()) return; if(k==="color"){ const lv=!colorOf()&&!V&&S.min>=1140&&S.min<1410&&!quiet()&&!window.promoAtTv?.(); lv?quarrel():pickColor() } else if(k==="chant") colorOf()?chants():pickColor(); else if(k==="box") box(); else if(k==="bday"){ const b=bdayNow(); if(b) bday(b) } };
/* ---------- 整頁 ---------- */
let W=null, PICK=null, AU=null, CV=null;
const stopAu=()=>{ if(!AU) return; const a=AU; AU=null; clearInterval(a.iv); try{ a.el?.pause() }catch(e){} };
const closeWall=()=>{ if(!W) return; stopAu(); const e=W; W=PICK=CV=null; e.classList.add("out"); setPause("fanclub",false); setTimeout(()=>e.remove(),300) };
const page=(cls,html,label)=>{ stopAu(); if(!W){ W=document.createElement("div"); W.setAttribute("role","dialog"); $("#stage").appendChild(W); setPause("fanclub",true) } PICK=CV=null; W.className="tzw fc "+cls; W.setAttribute("aria-label",label); W.innerHTML=html; W.querySelector(".tzx").onclick=closeWall; return W };
const head=(t,s)=>`<header><button class="tzx" aria-label="關閉">‹</button><h1>${t}</h1><span>${s}</span></header>`;
/* 晚上七點以後第一次選:五個人在客廳吵,演完接著選 */
function quarrel(){ window.closePhone?.(); const who=M.map(m=>m.id).filter(id=>!window.sickIs?.(id)&&!window.soloToday?.(id)), L=TX.colorScene.filter(l=>!l[0]||who.includes(l[0])); if(who.length<3){ pickColor(); return }
  let ok=false; window.visitScene?.("living",{sn:fillScene({code:"fanc-color",type:"event",who,member:who[0],nodes:{start:{L,C:[]}}}),who,n:"宿舍客廳",sub:"應援色會議",bg:seasonArt("bg","living",SLOTS[S.slot].light),done:()=>{ if(ok) return; ok=true; window.spendTime?.(30,"應援色會議"); save(true); setTimeout(pickColor,60) }}) }
let SEL=null;
function sea(c){ if(!CV?.isConnected) return; const w=CV.clientWidth, h=CV.clientHeight, k=Math.min(2,devicePixelRatio||1); if(!w) return; if(CV.width!==Math.round(w*k)){ CV.width=Math.round(w*k); CV.height=Math.round(h*k) } const x=CV.getContext("2d"), r=rng(7); x.setTransform(k,0,0,k,0,0); x.clearRect(0,0,w,h); x.globalCompositeOperation="lighter"; x.fillStyle=c;
  for(let i=0;i<620;i++){ const y=Math.pow(r(),.75); x.globalAlpha=.35+.5*y; x.beginPath(); x.arc(r()*w,y*h,1+y*3.1,0,6.283); x.fill() } }
function pickColor(){ window.closePhone?.(); const t=X(), had=colorOf(); SEL={c:t.color||"red",s:t.stick||"star"};
  page("fccol",`<div class="bk" style="background-image:url(assets/bg/concert_hall.webp)"></div><canvas></canvas>${head("應援色和手燈",had?"想換的話,現在也可以":"五個人都在等你決定")}<div class="big"></div><div class="pn"><h4>應援色</h4><div class="cs">${TX.colors.map(c=>`<button data-c="${c.k}"><b style="background:${c.c}"></b>${c.n}</button>`).join("")}</div><h4>手燈</h4><div class="ls">${TX.sticks.map(s=>`<button data-s="${s.k}"></button>`).join("")}</div><p></p><button class="tzpub">就決定是這個</button></div>`,"應援色和手燈");
  CV=W.querySelector("canvas"); let last="";
  const draw=()=>{ const c=TX.colors.find(q=>q.k===SEL.c), m=byId(c.by); W.style.setProperty("--c",c.c); W.querySelectorAll("[data-c]").forEach(b=>{ const on=b.dataset.c===SEL.c; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on) });
    W.querySelectorAll("[data-s]").forEach(b=>{ const s=TX.sticks.find(q=>q.k===b.dataset.s), on=s.k===SEL.s; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); b.innerHTML=stickSVG(s.k,c.c)+s.n }); W.querySelector(".big").innerHTML=stickSVG(SEL.s,c.c);
    W.querySelector(".pn p").innerHTML=last==="s"?esc(TX.sticks.find(q=>q.k===SEL.s).d):`<b>${m.n}</b>「${esc(c.q)}」`; sea(c.c) };
  W.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ SEL.c=b.dataset.c; last="c"; draw() }); W.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{ SEL.s=b.dataset.s; last="s"; draw() });
  W.querySelector(".tzpub").onclick=()=>{ const first=!colorOf(); t.color=SEL.c; t.stick=SEL.s; if(first){ t.asked=S.day; window.phonePost?.({id:TX.colorPost.id,lines:[[TX.colorPost.id,F(TX.colorPost.t)]],code:"fanc-color"}); window.phoneSay?.("group",TX.colorChat.map(l=>[l[0],F(l[1]),l[2]])) }
    save(true); window.feedback?.("m"); closeWall(); toast2(first?`應援色是${colorOf().n}・手燈是${stickOf().n}`:"換好了") };
  draw() }
/* 應援口號 */
let SONG=null;
function chants(id){ window.closePhone?.(); const L=titles(); if(!L.length){ toast2("還沒有主打歌"); return } const x=L.find(q=>q.T.id===(id||SONG))||L[0], T=x.T, t=X(); SONG=T.id; const C=t.chant[T.id]||{}, TL=window.songTimeline?.(T), P=TL?spotTimes(TL):{}, n=Object.keys(C).length, mm=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`, au=!!window.songHasAudio?.(T);
  page("fcch",`<div class="bk" style="background-image:url(assets/bg/ev_stage.webp)"></div>${head(`〈${esc(T.name||"主打歌")}〉的應援口號`,`最多選三個地方 ・ ${n} / ${MAXC}`)}
    <div class="ch">${SPOTS.map(s=>`<button data-k="${s.k}" class="${C[s.k]!=null?"on":""}" ${P[s.k]?"":"disabled"}><small>${s.n}${P[s.k]&&au?` ・ ${mm(P[s.k][0])}`:""}</small><b>${C[s.k]!=null?esc(words(T,s,C[s.k])):"還沒有口號"}</b></button>`).join("")}</div>
    <footer>${L.length>1?`<div class="sg">${L.slice(0,12).map(q=>`<button data-t="${esc(q.T.id)}" class="${q.T.id===T.id?"on":""}">${esc(q.T.name||"未命名")}</button>`).join("")}</div>`:`<p>${n?"打歌轉播和演唱會播到這裡,就會出現大家喊的字。":"沒訂的話,粉絲會喊五個人的名字。"}</p>`}<button class="tzpub">完成</button></footer>`,"應援口號");
  W.style.setProperty("--c",colorOf()?.c||"#FF3B5C"); W.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>spot(T,b.dataset.k,P,au)); W.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>chants(b.dataset.t)); W.querySelector(".tzpub").onclick=closeWall }
function spot(T,k,P,au){ const s=SPOTS.find(q=>q.k===k), t=X(), C=t.chant[T.id]||{}, full=C[k]==null&&Object.keys(C).length>=MAXC; if(full){ toast2("已經選了三個地方,先拿掉一個"); return }
  let sel=C[k]??null; PICK=document.createElement("div"); PICK.className="tzd";
  PICK.innerHTML=`<div class="tzdc"><header><b>${s.n}</b><span>〈${esc(T.name||"主打歌")}〉</span></header><div class="fcop">${s.o.map((o,i)=>`<button data-i="${i}">${esc(words(T,s,i))}</button>`).join("")}</div><div class="fcsay" aria-live="polite"></div><footer><p></p>${au?`<button class="tzls">聽這一段</button>`:""}${C[k]!=null?`<button class="tzrm">拿掉</button>`:""}<button class="tzno">返回</button><button class="tzok">就喊這句</button></footer></div>`;
  W.appendChild(PICK); const q=x=>PICK.querySelector(x), shut=()=>{ stopAu(); PICK?.remove(); PICK=null }, draw=()=>{ PICK.querySelectorAll("[data-i]").forEach(b=>{ const on=+b.dataset.i===sel; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on) }); q(".tzok").disabled=sel==null; if(q(".tzls")) q(".tzls").disabled=sel==null };
  PICK.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ sel=+b.dataset.i; draw() }); PICK.onclick=e=>{ if(e.target===PICK) shut() }; q(".tzno").onclick=shut;
  q(".tzok").onclick=()=>{ const first=t.cday[T.id]==null; (t.chant[T.id]=t.chant[T.id]||{})[k]=sel; if(first){ t.cday[T.id]=S.day; window.phoneSay?.("group",TX.chantChat.map(l=>[l[0],F(l[1],{歌名:T.name||"主打歌"}),l[2]])) } save(true); shut(); chants(T.id) };
  const rm=q(".tzrm"); if(rm) rm.onclick=()=>{ delete t.chant[T.id][k]; if(!Object.keys(t.chant[T.id]).length) delete t.chant[T.id]; save(true); shut(); chants(T.id) };
  const ls=q(".tzls"); if(ls) ls.onclick=async()=>{ if(AU){ stopAu(); ls.textContent="聽這一段"; return } const me=AU={el:null,iv:0}, [t0,t1]=P[k], from=Math.max(0,t0-5); ls.textContent="停止"; const say=q(".fcsay"), end=()=>{ if(AU===me) stopAu(); ls.textContent="聽這一段"; say.classList.remove("on") };
    try{ const u=await window.songAudioURL(T); if(AU!==me) return; const a=me.el=new Audio(); a.preload="auto"; a.src=u; a.onerror=end; await new Promise(r=>{ if(a.readyState>=1) r(); else a.addEventListener("loadedmetadata",r,{once:true}) }); if(AU!==me) return; a.currentTime=from; await a.play(); if(AU!==me){ a.pause(); return }
      me.iv=setInterval(()=>{ if(AU!==me){ clearInterval(me.iv); return } const c=a.currentTime, on=c>=t0&&c<t1; if(on&&sel!=null) say.textContent=words(T,s,sel); say.classList.toggle("on",on); if(c>=t1+2||a.ended) end() },120) }catch(e){ end() } };
  draw() }
/* 信盒、去過的生日應援 */
function box(){ window.closePhone?.(); const t=X(), R=[...t.let.read].reverse(), B=[...t.bday].reverse(), dt=d=>{ const x=dateOf(d); return `${x.getFullYear()}.${x.getMonth()+1}.${x.getDate()}` };
  page("fcbox",`${head("信盒",R.length?`她們念給你聽過的 ${R.length} 封信`:"")}<div class="bx">${R.length?R.map(r=>`<button data-l="${r.id}-${r.n}" style="--c:${byId(r.id).c}"><small>${dt(r.day)}</small><b>給${byId(r.id).n}</b><span>${esc(letter(r.id,r.n).t[0])}</span></button>`).join(""):`<p class="em">晚上八點以後,偶爾會有人拿著信坐在宿舍客廳。<br>去找她,她會念給你聽。</p>`}</div>
    <footer><p>${B.length?"一起去看過:"+B.slice(0,4).map(b=>`${yr(b.day)} ${byId(b.id).n}的${TX.place[b.k].n}`).join("、"):"信看過以後會留在這裡,隨時可以再打開。"}</p></footer>`,"信盒");
  W.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{ const [id,n]=b.dataset.l.split("-"); paper(id,+n,null) }) }
/* 生日應援 */
function bday(b){ window.closePhone?.(); const m=byId(b.id), T=TX.bday[b.id], [mm,dd]=BD[b.id], seen=k=>S.fanc?.bday?.some(x=>x.id===b.id&&x.k===k), light=SLOTS[S.slot].light; let sel=b.done?b.done.k:b.left[0];
  page("fcbd",`${head(`${m.n}生日快樂`,`${mm}/${dd} ・ 粉絲準備的應援`)}<div class="bd">${Object.keys(PLACE).map(k=>`<button data-p="${k}" ${b.done||seen(k)?"disabled":""} style="background-image:url(${seasonArt("bg",PLACE[k].bg,light)})"><b>${TX.place[k].n}<small>${seen(k)?"去過了":T.sub[k]}</small></b></button>`).join("")}</div><footer><p></p><button class="tzpub"></button></footer>`,`${m.n}的生日應援`);
  W.style.setProperty("--c",m.c); const draw=()=>{ const no=bdayWhy(b); W.querySelectorAll("[data-p]").forEach(q=>{ const on=q.dataset.p===sel; q.classList.toggle("on",on); q.setAttribute("aria-pressed",on) }); W.querySelector("footer p").textContent=b.done?"今年一起去過了。明年,粉絲還會再準備。":"可以陪她偷偷去看其中一個。沒有去的,明年還有機會。"; const p=W.querySelector(".tzpub"); p.disabled=!!no; p.textContent=no||`陪她去・${TX.place[sel].d}` };
  W.querySelectorAll("[data-p]").forEach(q=>q.onclick=()=>{ sel=q.dataset.p; draw() }); W.querySelector(".tzpub").onclick=()=>goBday(b,sel); draw() }
const _tb=window.teaseBack;
window.teaseBack=()=>{ if(PP){ PP._go(); return true } if(W){ if(PICK){ stopAu(); PICK.remove(); PICK=null } else closeWall(); return true } return _tb?.()||false };
/* ---------- 每天 ---------- */
const _ds=window.timelineOnDayStart;
window.timelineOnDayStart=()=>{ _ds?.(); try{ if(!can()) return; roll(); const b=bdayNow(); if(S.day===day0()+1&&!colorOf()) setTimeout(()=>toast2("應援色等你決定・手機的粉絲站"),2200); else if(b&&!b.done&&(S.day===b.day-2||S.day===b.day+1)) setTimeout(()=>toast2(`粉絲準備了${byId(b.id).n}的生日應援・手機的粉絲站`),2200) }catch(e){ window.logErr?.("粉絲文化",e) } };
window.FANC={X,roll,letNow,bdayNow,bdayWhy,goBday,spotTimes,titles,pickColor,chants,box,bday,paper};
})();
