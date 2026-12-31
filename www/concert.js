"use strict";
/* =====================================================================
   演唱會(2026-10-25 起)
   第一期:出道一週年的「首場演唱會」大事件(一個月前宣布,當天全螢幕演出、後台、結算)。
   第二期(2026-10-26 第一部分):首場辦完後,企劃室多一個「演唱會」分頁自己辦:標題、場館(預估人數與售罄)、日期(4~12 週後的週末,
   不撞打歌期,兩場至少隔 90 天)、歌單(發行過的歌 6~10 首排順序、兩段個人舞台、安可固定粉絲之歌);前三週每週一次彩排
   (去探班看彩排劇情 +25%、交給她們 +18%,起始 25%);演出照玩家的歌單;結算依完成度、心情、歌單給 S/A/B 評價。
   第二部分(2026-10-26):演唱會造型(造型室「演唱會」類、處理成遊戲立繪的;沒有那套的成員改用她自己的其他演唱會造型)
   與台上身影(唱歌時五人站在舞台上,個人舞台只留那一位)、演出後 STARLOG 自動發文、相簿「回憶」每場一張紀念卡(cg.js)。第三期:海外巡迴。
   演出畫面:場館舞台背景(從觀眾席看,台上是逆光的小人影)+ 手燈海(canvas)+ 舞台光束 + 大螢幕特寫(成員臉部)。
   美術還沒到時用現有的事件背景代替(CONCERT_ART 裡的 fallback)。
   ===================================================================== */
(()=>{
const DEBUT=()=>window.DEBUT_DAY;
const VENUES={
  hall:{n:"星環 Live Hall",cap:3000,art:"assets/bg/concert_hall.webp",fb:"assets/bg/ev_stage.webp",sb:47,sh:15},
  arena:{n:"漢江體育館",cap:12000,art:"assets/bg/concert_arena.webp",fb:"assets/bg/ev_festival.webp",sb:39,sh:13},
  dome:{n:"首爾巨蛋",cap:25000,art:"assets/bg/concert_dome.webp",fb:"assets/bg/ev_festival.webp",sb:50,sh:11}};   // sb/sh:台上身影的腳底高度與身高(對齊各場館圖的舞台)
const ART={backstage:["assets/bg/concert_backstage.webp","assets/bg/backstage_night.webp"],gate:["assets/bg/concert_gate.webp","assets/bg/ev_showcase.webp"],
  firstCG:["assets/cg/concert_first.webp",null]};
const SOLO={ys:"月光之下",tr:"NO MERCY",hy:"Swan",he:"初戀日記",hr:"濟州的風"};
const FAN_SONG="寫給星星的信";
const LIGHT=["#FF2E63","#B565FF","#FFC75F","#4FC3F7","#FF8FB3","#7CF29C"];   // 每首歌換一種手燈色;應援色是緋紅
const ok=src=>new Promise(r=>{ if(!src) return r(false); const i=new Image(); i.src=src; i.decode().then(()=>r(true),()=>r(false)) });   // 2026-12-25:解碼好才算好,放上去那一格不用當場解
/* 台上小人(2026-12-25,A55 自測燈亮時停 266ms):畫面上只有一兩百點高,以前卻拿 2900 點高的全身圖,五張在燈亮那一格同時解碼。
   先在背景縮成剛好大小的 2 倍(看起來一樣銳利),燈亮時只要畫五張小圖。縮圖做不出來就用原圖 */
const FIT=new Map();
const fitFig=(u,h)=>{ const k=h+"|"+u; let o=FIT.get(k); if(o) return o; o={url:null}; FIT.set(k,o);
  o.p=(async()=>{ try{ const b=await (await fetch(u)).blob(), im=new Image(); im.src=u; await new Promise((ok,no)=>{ if(im.complete&&im.naturalHeight) return ok(); im.onload=ok; im.onerror=no });
      if(im.naturalHeight<=h) throw 0;
      const w=Math.max(1,Math.round(im.naturalWidth*h/im.naturalHeight)), bmp=await createImageBitmap(b,{resizeWidth:w,resizeHeight:h,resizeQuality:"high"}), c=document.createElement("canvas"); c.width=w; c.height=h;
      c.getContext("2d").drawImage(bmp,0,0); bmp.close?.(); const out=await new Promise(r=>c.toBlob(r,"image/png")); o.made=!!out; o.url=out?URL.createObjectURL(out):u }catch(e){ o.url=u } return o.url })();
  return o };
const fitClear=()=>{ const L=[...FIT.values()]; FIT.clear(); setTimeout(()=>L.forEach(o=>o.p.then(u=>{ if(u.startsWith("blob:")&&o.made) URL.revokeObjectURL(u) })),2000) };
const pick=async([a,b])=>(await ok(a))?a:b;
const st=()=>{ S.concerts=S.concerts||[]; return S.concerts };
const fansMan=()=>S.stats?.fans||0;   // 粉絲數,單位「萬」
const nextSat=day=>{ let d=day; while(dateOf(d).getDay()!==6) d++; return d };
const fmt=day=>{const d=dateOf(day); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`};
const venueFor=f=>f*40>=VENUES.dome.cap*.9?"dome":f*40>=VENUES.arena.cap*.7?"arena":"hall";

/* ---- 排程:出道一週年前約一個月宣布首場演唱會(定在週年當天或之後的第一個週六,避開打歌期) ---- */
function scheduleFirst(){
  if(S.concertNext||st().length||!S.debuted) return;
  const ann=DEBUT()+365; if(S.day<ann-30) return;
  let day=nextSat(Math.max(ann,S.day+14));
  const P=S.promo; if(P&&day>=P.start&&day<P.start+28) day=nextSat(P.start+28);
  const v=venueFor(fansMan());
  S.concertNext={day,venue:v,title:"PERFECT DAY",first:true,announced:S.day}; save(true);
  setTimeout(()=>announce(S.concertNext),700) }
async function announce(c){
  if(!c.first) return announce2(c);
  const V0=VENUES[c.venue], gate=await pick(ART.gate), el=document.createElement("div"); el.className="bigev";
  el.innerHTML=`<div class="bg-shot" style="background-image:url(${gate})"></div><div class="bg-veil"></div><div class="bigcard"><small>1ST CONCERT ・ ${fmt(c.day)}</small>
    <h2>首場演唱會〈${esc(c.title)}〉決定了</h2><p class="lead">出道一週年,${esc(window.groupName?.()||"完美女團")}的第一場單獨演唱會定在 ${fmt(c.day)},場地是 ${V0.n}(${V0.cap.toLocaleString()} 席)。消息一公布,粉絲的應援已經開始了。</p>
    <div class="evlines">${[["ys","第一場演唱會……我想讓每一位粉絲都記得這一天。","smile"],["hr","我要準備一首只有吉他的歌!代表要來聽喔!","laugh"],["tr","……一定會是最好的舞台。","smile"]].map(([id,t,e])=>{const m=byId(id);return `<div class="evl"><span class="pface" style="--c:${m.c};background-image:url(${spr(id,null,e)})"></span><p><b style="color:${m.c}">${m.n}</b>${esc(t)}</p></div>`}).join("")}</div>
    <button class="fbtn pri" id="cnOk">開始準備</button></div>`;
  $("#stage").appendChild(el); setPause("bigev",true);
  $("#cnOk").onclick=()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("bigev",false); renderAll() } }

/* ---- 當天:清晨宣布「今晚是演唱會」,按下去開始演出 ---- */
function concertDay(){ const c=S.concertNext; if(!c||S.day<c.day) return; setTimeout(()=>dayCard(c),700) }
async function dayCard(c){
  if($("#cnView")||$(".bigev")){ setTimeout(()=>dayCard(c),1500); return }
  const V0=VENUES[c.venue], gate=await pick(ART.gate), el=document.createElement("div"); el.className="bigev";
  el.innerHTML=`<div class="bg-shot" style="background-image:url(${gate})"></div><div class="bg-veil"></div><div class="bigcard"><small>${c.first?"1ST CONCERT":"CONCERT"} ・ ${V0.n}</small>
    <h2>今晚,〈${esc(c.title)}〉</h2><p class="lead">場館外從中午就排起了長長的人龍,${V0.cap.toLocaleString()} 個座位的手燈都已經準備好。後台,五個人正在做最後的確認。</p>
    <button class="fbtn pri" id="cnGo">前往會場</button></div>`;
  $("#stage").appendChild(el); setPause("bigev",true);
  $("#cnGo").onclick=()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("bigev",false); runConcert(c) } }

/* ---- 歌單:發行過的主打歌(新到舊)+ 兩段個人舞台 + MC + 安可(粉絲之歌) ---- */
function setlist(c){
  if(c.list?.length){ const half=Math.ceil(c.list.length/2), L=[{k:"vcr"}];
    c.list.slice(0,half).forEach(t=>L.push({k:"song",t})); L.push({k:"mc",who:["ys","he","hr"]});
    (c.solos||[]).forEach(id=>L.push({k:"solo",id,t:SOLO[id]})); c.list.slice(half).forEach(t=>L.push({k:"song",t}));
    L.push({k:"mc",who:["tr","hy"]},{k:"encore"},{k:"song",t:FAN_SONG,fan:true},{k:"end"}); return L }
  const titles=[...new Set((S.promoHist||[]).map(p=>p.title).filter(Boolean))].reverse(); if(!titles.length) titles.push("出道曲");
  const r=rng(seedOf(c.day,"setlist")), solos=[...M].sort(()=>r()-.5).slice(0,2);
  const L=[{k:"vcr"},{k:"song",t:titles[0]}];
  titles.slice(1,4).forEach(t=>L.push({k:"song",t}));
  L.push({k:"mc",who:["ys","he","hr"]});
  solos.forEach(m=>L.push({k:"solo",id:m.id,t:SOLO[m.id]}));
  if(titles.length>1) L.push({k:"song",t:titles[1]});
  L.push({k:"mc",who:["tr","hy"]},{k:"encore"},{k:"song",t:FAN_SONG,fan:true},{k:"end"});
  return L }
const MC2={ys:"今天來到這裡的每一位,謝謝你們。每一次看到這片手燈,都覺得我們好幸運。",he:"大家今天吃飽了嗎?等一下要喊大聲一點喔,我們會聽得到的!",
  hr:"下一首,要大家一起唱!不會唱的就跟著揮手燈!",tr:"……今天的舞台,是我們練了好幾個禮拜的。希望你們喜歡。",hy:"みなさん、今日も本当にありがとう!下次也一定要再來喔!"};
const MC={ys:"今天來到這裡的每一位,謝謝你們。一年前的我們,連做夢都不敢想有這麼多的手燈。",he:"我剛剛偷看了一下……真的是一整片的紅色海洋!大家今天吃飽了嗎?",
  hr:"下一首,是我們第一次在大家面前唱的歌,要一起大聲唱喔!",tr:"……說實話,剛剛上台前有點緊張。但現在,只想再多唱一首。",hy:"みなさん、ありがとう!一年間、本当にありがとうございました!"};

/* 1.2 第 3 包(2026-11-04):唱到有自己打歌服的歌,換成那首的打歌服(企劃室/待機室「〈歌名〉的打歌服」的第 1 套,stage.js 的 stageSongLooks);
   沒有就穿這場演唱會的造型。前後兩首穿的不一樣時,中間放一段換裝的 VCR。個人舞台、MC 穿當下那套 */
/* 2026-12-26:第一首穿演唱會造型開場,之後才換各首的打歌服;安可換安可的造型。都沒有的就穿前一首那套,台上不會空著
   (以前首場和「不指定」的演唱會,安可換裝之後台上一個人都沒有) */
function dressed(c,L0){
  const trackOf=t=>(window.SONGS_API?.albums?.()||[]).flatMap(a=>a.tracks||[]).find(x=>!x.inst&&x.name===t)||null;
  /* 2026-12-26(使用者選的「極光」):第一段 MC 之後換上標籤有「後半場」的造型,個人舞台和沒有自己打歌服的歌都穿它;沒有這種造型就照舊 */
  const late=lateLook(c); let half=false;
  const songLooks=t=>{ const T=trackOf(t), R=T?(window.stageSongLooks?.(T)||[]):[]; return Object.fromEntries(M.map(m=>[m.id,R.find(code=>hasLook(code,m.id))||half&&late||lookFor(c,m.id)||anyStage(m.id)])) };
  const L=[]; let prevL=null;
  for(const s of L0){ if(s.k==="mc") half=true;
    if(s.k==="solo"&&half&&late&&prevL&&M.some(m=>prevL[m.id]!==late)){ s.looks=Object.fromEntries(M.map(m=>[m.id,late])); L.push({k:"vcr2"}); prevL=s.looks }
    if(s.k==="song"&&!s.fan){ const own=songLooks(s.t); s.looks=prevL?own:Object.fromEntries(M.map(m=>[m.id,lookFor(c,m.id)||own[m.id]])); if(prevL&&JSON.stringify(prevL)!==JSON.stringify(s.looks)) L.push({k:"vcr2"}); prevL=s.looks }
    else if(s.k==="song"&&s.fan){ s.looks=Object.fromEntries(M.map(m=>[m.id,lookFor(c,m.id,true)||prevL?.[m.id]||anyStage(m.id)])); if(prevL&&JSON.stringify(prevL)!==JSON.stringify(s.looks)) L.push({k:"vcr2"}); prevL=s.looks }
    L.push(s) }
  return L }

/* ---- 演出畫面 ---- */
async function runConcert(c){
  const V0=VENUES[c.venue], bg=await pick([V0.art,V0.fb]), L0=setlist(c);
  const L=dressed(c,L0);
  let cur=L.find(x=>x.looks)?.looks||Object.fromEntries(M.map(m=>[m.id,lookFor(c,m.id)]));
  const el=document.createElement("div"); el.id="cnView"; el.className="cnview";
  const figIds=M.map(m=>m.id).filter(id=>lookFor(c,id)||L.some(x=>x.looks?.[id])), real=bg===V0.art;
  el.innerHTML=`<div class="cnbg" style="background-image:url(${bg})"></div>${figIds.length?`<div class="cnstage" style="--sb:${real?V0.sb:44}%;--sh:${real?V0.sh:22}%">${figIds.map(id=>`<img class="cnfig" data-id="${id}" alt="">`).join("")}</div>`:""}<div class="cnbeams"></div><div class="cnsticks">${"<canvas></canvas>".repeat(6)}</div>
    <div class="cnscreen"><span></span></div><div class="cntitle"><small></small><b></b></div><div class="cnline"><span class="pface"></span><p></p></div><div class="cnstick" aria-hidden="true"></div><div class="cnchant" aria-live="polite"></div>
    <div class="cnconf"></div><button class="cnskip">略過 ›</button><p class="cntap">點一下畫面繼續</p>`;
  $("#stage").appendChild(el); setPause("concert",true);
  /* 觀眾席手燈(2026-12-22 健檢重做):以前每一格重畫一千多顆,演唱會的負擔幾乎都在這裡。
     改成分 6 層(遠近 2 × 節奏 3),每層只畫一次,擺動交給瀏覽器移動整層;畫面大小或顏色變了才重畫 */
  const STK=[...el.querySelectorAll(".cnsticks canvas")], dotsL=STK.map(()=>[]); let col=LIGHT[0], stW=0, stH=0;
  const FC=window.fancColor?.()||null, near=[], stURL=FC?window.fancStick?.():"", nearI=stURL?new Image():null;   // 最前排的人手上拿的就是選好的那支手燈(個人舞台換成她的代表色,只留光點)
  let stTok=0;
  const paintSticks=()=>{ const me=++stTok, box=STK[0].parentNode, w=box.clientWidth, vis=box.clientHeight, dpr=Math.min(2,devicePixelRatio||1), fresh=w!==stW||vis!==stH; if(!w||!vis) return; const h=vis/.62;   // 這一層只蓋畫面下面 62%
    if(w!==stW||vis!==stH){ stW=w; stH=vis; dotsL.forEach(d=>d.length=0); near.length=0; for(let i=0,m=Math.round(w/46);i<m;i++) near.push([(i+.5+(Math.random()-.5)*.7)*w/m,vis*(.9+Math.random()*.16),vis*(.2+Math.random()*.1),(Math.random()-.5)*.6,3+i%3]); const n=Math.round(w*h/260);
      for(let i=0;i<n;i++){ const y=Math.pow(Math.random(),.7); dotsL[(y>.5?3:0)+Math.floor(Math.random()*3)].push([Math.random()*w,h*(.42+y*.58)-(h-vis),y]) } }
    const one=(c,k)=>{ const x=c.getContext("2d"); if(fresh||!c._ok){ c.width=Math.round(w*dpr); c.height=Math.round(vis*dpr); c._ok=1 } else { x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,c.width,c.height) } x.setTransform(dpr,0,0,dpr,0,0); x.globalCompositeOperation="lighter"; x.fillStyle=col;
      for(const [px,py,y] of dotsL[k]){ x.globalAlpha=.35+.45*y; x.beginPath(); x.arc(px,py,1+(.4+y*1.1)*1.6,0,6.283); x.fill() }
      if(k>2&&nearI?.naturalWidth&&col===FC?.c){ x.globalCompositeOperation="source-over"; x.globalAlpha=1; for(const [nx,ny,nh,ro,l] of near) if(l===k){ x.save(); x.translate(nx,ny+nh*.5); x.rotate(ro); const nw=nh*nearI.naturalWidth/nearI.naturalHeight; x.drawImage(nearI,-nw/2,-nh,nw,nh); x.restore() } } };
    if(fresh) STK.forEach(one); else { let k=0; const nx=()=>{ if(me!==stTok||!el.isConnected) return; one(STK[k],k); if(++k<STK.length) requestAnimationFrame(nx) }; nx() } };   // 2026-12-25:換歌換顏色時一格畫一層(6 格、0.1 秒),以前六層擠在同一格
  const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const sways=still?[]:STK.map((c,k)=>{ const amp=(k<3?.68:1.22)*4, ph=k*2.1, N=24;   // 5.24 秒一輪:上下擺兩次、左右晃一次
    return c.animate(Array.from({length:N+1},(_,i)=>{ const a=i/N*6.2832; return {transform:`translate3d(${(Math.cos(a+ph)*2).toFixed(2)}px,${(Math.sin(a*2+ph)*amp).toFixed(2)}px,0)`} }),{duration:5236,iterations:Infinity}) });
  const wave=v=>sways.forEach(a=>a.updatePlaybackRate(v));
  const stRO=new ResizeObserver(paintSticks); stRO.observe(STK[0].parentNode);
  const $c=s=>el.querySelector(s), T=$c(".cntitle"), LN=$c(".cnline"), SCR=$c(".cnscreen");
  /* 粉絲文化(fanclub.js):選過應援色就用它(個人舞台用她的代表色),安可時亮出手燈;每首歌底下喊應援口號 */
  const ST=$c(".cnstick"), CH=$c(".cnchant"); if(FC){ if(stURL){ ST.innerHTML=`<img src="${stURL}" alt="">`; nearI.onload=()=>{ if(el.isConnected) paintSticks() }; nearI.src=stURL } el.style.setProperty("--fan",FC.c) } let chT=[];
  /* 背景照片裡的觀眾席原本是粉紅色的燈:選過應援色就把下半部染成現在的顏色(同一張圖畫一次,放在背景裡一起動;換顏色才重畫) */
  const TB=FC?document.createElement("canvas"):null, TI=FC?new Image():null; let tintC="";
  const tint=()=>{ if(!TB||!TI.naturalWidth||tintC===col||!el.isConnected) return; const B=$c(".cnbg"), w=B?.clientWidth, h=B?.clientHeight; if(!w||!h) return; tintC=col; const k=Math.min(1.5,devicePixelRatio||1), x=TB.getContext("2d"); TB.width=Math.round(w*k); TB.height=Math.round(h*k);
    const W=TB.width, H=TB.height, [px,py]=getComputedStyle(B).backgroundPosition.split(" ").map(v=>(parseFloat(v)||0)/100), s=Math.max(W/TI.naturalWidth,H/TI.naturalHeight), iw=TI.naturalWidth*s, ih=TI.naturalHeight*s; x.drawImage(TI,(W-iw)*px,(H-ih)*py,iw,ih); x.globalCompositeOperation="color"; x.fillStyle=col; x.fillRect(0,0,W,H);
    x.globalCompositeOperation="destination-in"; const g=x.createLinearGradient(0,H*.5,0,H*.68); g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(0,0,0,.92)"); x.fillStyle=g; x.fillRect(0,0,W,H) };
  if(TB){ col=FC.c; TB.className="cntint"; $c(".cnbg").appendChild(TB); TI.onload=tint; TI.src=bg }
  const hush=()=>{ chT.forEach(clearTimeout); chT=[]; CH.classList.remove("on"); ST.classList.remove("on") };
  const shout=L=>L.forEach((t,k)=>{ const n=L.length, at=700+k*3400/n; chT.push(setTimeout(()=>{ CH.textContent=t; CH.classList.remove("on"); void CH.offsetWidth; CH.classList.add("on") },at),setTimeout(()=>CH.classList.remove("on"),at+3400/n-160)) });
  let i=0, timer=0, skip=false; const songs=[];
  let sayN=0, scrN=0;   // 2026-12-25:大螢幕與頭像的圖先解碼好才出現(解好馬上放);等的時候換了下一段就不放
  const say=async(id,text,ex="smile")=>{ const me=++sayN; await decodeURL(spr(id,null,ex)); if(me!==sayN) return; const m=byId(id); LN.querySelector(".pface").style.cssText=`--c:${m.c};background-image:url(${spr(id,null,ex)})`; LN.querySelector("p").innerHTML=`<b style="color:${m.c}">${m.n}</b>${esc(text)}`; LN.classList.add("on") };
  const screen=async id=>{ const me=++scrN; if(!id){ SCR.classList.remove("on"); return } await decodeURL(spr(id,null,"smile")); if(me!==scrN) return; const m=byId(id); SCR.querySelector("span").style.backgroundImage=`url(${spr(id,null,"smile")})`; SCR.style.setProperty("--c",m.c); SCR.classList.add("on") };
  const STG=$c(".cnstage"), figs=[...el.querySelectorAll(".cnfig")];
  const figH=()=>Math.ceil(((STG?.clientHeight||0)*1.2*(devicePixelRatio||1)*2)/16)*16||320;   // 個人舞台放大到 120%
  const figFit=(id,looks)=>fitFig(spr(id,looks[id]||lookFor(c,id),"smile"),figH());
  /* 2026-12-26(實機看到:安可時只有藝瑟換好,其他四人還穿著上一套):造型圖第一次用時要從雲端或硬碟讀,以前一位一位排隊,上台時還沒讀到就畫白 T 或舊的那套。
     現在五個人同時讀;「換裝中」和開場 VCR 等圖都好了才開燈(最多多等 6 秒);還沒好的人先不換,一好馬上換上 */
  const codeOf=(id,looks)=>looks[id]||lookFor(c,id), dynOk=(id,looks)=>{ const co=codeOf(id,looks); if(!co) return true; const k=co+"@"+id, d=window.DYN?.[k]; if(!d?.smile) spr(id,co,"smile"); return !!d&&(!!d.smile||!window.dynBusy?.(k)) };
  const ready=async(looks,max)=>{ const t=performance.now(), ids=figIds.filter(id=>looks[id]); while(el.isConnected&&ids.filter(id=>!dynOk(id,looks)).length&&performance.now()-t<max) await new Promise(r=>setTimeout(r,120)) };
  const setFig=f=>{ const id=f.dataset.id, code=codeOf(id,cur); if(!dynOk(id,cur)){ if(f._w!==code){ f._w=code; ready({[id]:code},8000).then(()=>{ if(f._w!==code) return; f._w=null; if(codeOf(id,cur)!==code) return; if(dynOk(id,cur)) setFig(f); else if(!f.getAttribute("src")) f.src=spr(id,code,"smile") }) } return } f._w=null;
    const o=figFit(id,cur); f._o=o; const put=u=>{ if(f._o===o&&f.getAttribute("src")!==u) f.src=u }; if(o.url) put(o.url); else o.p.then(put) };
  const warmFigs=async looks=>{ await ready(looks,20000); for(const f of figs) if(dynOk(f.dataset.id,looks)) await figFit(f.dataset.id,looks).p };   // 一張一張縮,不搶
  warmFigs(cur); figs.forEach(setFig);
  const stage=(on,solo)=>{ if(!STG) return; figs.forEach(f=>{ setFig(f); f.hidden=!!solo&&f.dataset.id!==solo||!cur[f.dataset.id]&&!lookFor(c,f.dataset.id) }); STG.classList.toggle("solo",!!solo&&figs.some(f=>f.dataset.id===solo)); STG.classList.toggle("on",on&&(!solo||figs.some(f=>f.dataset.id===solo))) };
  const hold=ms=>{ const at=i; timer=setTimeout(async()=>{ await Promise.race([warmFigs(L.slice(i).find(x=>x.looks)?.looks||cur),new Promise(r=>setTimeout(r,6000))]); if(i===at&&!skip&&el.isConnected) step() },ms) };   // 等下一套衣服的圖好了才開燈;等的時候點了畫面就直接往下走
  const step=()=>{ clearTimeout(timer); if(i>=L.length) return finish(); const s=L[i++]; sayN++; LN.classList.remove("on"); T.classList.remove("on"); el.classList.remove("dark","encore"); hush();
    if(s.looks) cur=s.looks;
    { const nx=L.slice(i).find(x=>x.looks); if(nx&&nx.looks!==cur) setTimeout(()=>warmFigs(nx.looks),1600) }   // 下一套打歌服的小圖先備好
    stage(s.k==="song"||s.k==="solo"||s.k==="mc"||s.k==="end",s.k==="solo"?s.id:null);
    if(s.k==="vcr2"){ el.classList.add("dark"); screen(null); wave(.3); T.querySelector("small").textContent="VCR"; T.querySelector("b").textContent="換裝中……"; T.classList.add("on"); hold(2600); return }
    if(s.k==="vcr"){ el.classList.add("dark"); T.querySelector("small").textContent=`PERFECT GIRL GROUP ${c.first?"1ST ":""}CONCERT`; T.querySelector("b").textContent=`〈${c.title}〉`; T.classList.add("on","big"); wave(.3); hold(3200); return }
    T.classList.remove("big");
    if(s.k==="song"||s.k==="solo"){ col=FC?(s.k==="solo"?byId(s.id).c:FC.c):s.fan?"#FF2E63":LIGHT[songs.length%LIGHT.length]; paintSticks(); tint(); songs.push(s); wave(s.fan?.6:1.2);
      el.style.setProperty("--beam",col); T.querySelector("small").textContent=s.k==="solo"?`SOLO STAGE ・ ${byId(s.id).n}`:s.fan?"ENCORE ・ 粉絲之歌":`SONG ${songs.filter(x=>x.k==="song"&&!x.fan).length}`;   // 個人舞台不算進團體歌的編號
      T.querySelector("b").textContent=`〈${s.t}〉`; T.classList.add("on"); if(s.k==="song"&&!s.fan) shout(window.fancChantOf?.(s.t)||[]);
      const focus=s.k==="solo"?s.id:M[(songs.length*2)%M.length].id; setTimeout(()=>screen(focus),900);
      if(s.fan) setTimeout(()=>say("ys","這首歌,要送給一路陪著我們的你們。","smile"),1200);
      timer=setTimeout(()=>{screen(null);step()},s.fan?6000:4400); return }
    if(s.k==="mc"){ screen(null); wave(.4); let j=0; const nx=()=>{ if(j>=s.who.length){ step(); return } const id=s.who[j++]; say(id,FC&&c.first&&id==="he"?window.FANCLUB_TEXT.seaLine.replace("{色}",FC.n):(c.first?MC:MC2)[id],"smile"); timer=setTimeout(nx,3600) }; LN.onclick=e=>{e.stopPropagation(); clearTimeout(timer); nx()}; nx(); return }
    if(s.k==="encore"){ el.classList.add("dark","encore"); wave(2); col=FC?FC.c:"#FF2E63"; paintSticks(); tint(); if(FC) ST.classList.add("on"); T.querySelector("small").textContent="燈暗了,台下的手燈卻沒有一支熄滅"; T.querySelector("b").textContent="安可!安可!"; T.classList.add("on"); timer=setTimeout(step,3600); return }
    if(s.k==="end"){ el.classList.add("finale"); wave(.8); T.querySelector("small").textContent="THANK YOU"; T.querySelector("b").textContent=`${window.groupName?.()||"完美女團"},謝謝大家!`; T.classList.add("on"); timer=setTimeout(step,3800) } };
  el.onclick=e=>{ if(e.target.closest(".cnskip")) return; step() };
  $c(".cnskip").onclick=e=>{ e.stopPropagation(); skip=true; i=L.length; step() };
  step();
  async function finish(){ hush(); if(TB){ TI.onload=null; TB.width=TB.height=0 } stRO.disconnect(); stTok++; sayN++; scrN++; fitClear();
    if(c.bench){ el.remove(); setPause("concert",false); return }   // 2026-11-30:效能自測(bench.js)只看畫面,不結算、不加粉絲
    const G=c.first?null:grade(c), att=Math.min(V0.cap,Math.round(fansMan()*40)), sold=att>=V0.cap, gain=Math.max(2,Math.round(att/500*(sold?1.3:1)*(G?G.mult:1)));
    const res={day:c.day,venue:c.venue,title:c.title,att,sold,gain,songs:songs.length,first:!!c.first,...(G?{grade:G.g,score:G.score}:{})};
    st().push(res); window.logEvent?.("concert",{title:c.title,venue:V0.n}); post(c,res,V0); S.concertNext=null; S.stats=S.stats||{fans:0,wins:0,winsByYear:{},firstWin:false,awards:[]}; S.stats.fans+=gain;
    for(const m of M){ const s=S.m[m.id]; s.mood=Math.min(100,s.mood+20); s.xp=(s.xp||0)+150 } window.addBond?.(M.map(x=>x.id),4); save(true);
    const cg=c.first?await pick(ART.firstCG):null;
    const close=()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("concert",false); backstage(c,()=>result(res)) };
    if(cg){ el.innerHTML=`<div class="cnbg" style="background-image:url(${cg});animation:none"></div><div class="cncap"><small>MEMORY ・ 首場演唱會</small><h2>「謝幕,和一整片的手燈海」</h2><p>五個人牽著手,對著看不到盡頭的光海,深深地鞠了一躬。</p></div><button class="cnskip" style="opacity:1">繼續 ›</button>`;
      S.cgExtra=[...new Set([...(S.cgExtra||[]),"concert_first"])]; save(true); el.onclick=close }
    else close() } }

/* ---- 後台:一段固定劇情(全員在場),用對話畫面演出 ---- */
async function backstage(c,done){
  const bg=await pick(ART.backstage);
  const sn0={code:"concert-backstage-"+c.day,type:"event",who:M.map(m=>m.id),member:"ys",
    sc:"演出結束後的後台,花束堆滿了整張桌子,外面還聽得到粉絲在喊她們的名字。",nodes:{start:{L:[
      ["hr","代表!你有看到嗎?最後那首,台下全部的人都在唱!","laugh"],["he","我哭到妝都花了……不准拍照喔。","shy"],
      ["hy","手燈の海、本当にきれいだった……代表,謝謝你讓我們站上那裡。","smile"],["tr","……我第一次覺得,舞台結束的時候會捨不得。","shy"],
      ["ys","代表,一年前你說會讓我們站上最好的舞台。","smile"],["ys","今天,我們真的站上去了。","laugh"]],
    C:[{t:"「這只是開始。下一次,我們去更大的場館。」",s:"陪著",to:"ys",g:2,r:[["ys","……嗯。我們說好了。","shy"],["hr","耶——巨蛋!我們要去巨蛋!","laugh"]]},
       {t:"「妳們今天,是我見過最耀眼的舞台。」",s:"鼓勵",to:"he",g:2,r:[["he","代表……你這樣說,我又要哭了啦。","shy"],["tr","……謝謝。我會記住這句話。","smile"]]}]}}};
  if(!c.first) sn0.nodes.start={L:[   // 2026-12-29:以前每一場都演第一場的「一年前你說…」
      ["hr","呼……腿還在抖,可是我還想再唱一首!","laugh"],["he","妳先喝水。大家都先喝水,花等一下再拆。","smile"],
      ["hy","今天,我有看到上次也來的粉絲。她拿一樣的牌子!","smile"],["tr","……她們唱得比上次大聲。耳機都擋不住。","shy"],
      ["ys","代表,第一場的時候,我只記得緊張。","smile"],["ys","今天我有好好看每一個人的臉。連最後一排都看了。","moved"]],
    C:[{t:"「最後一排的人,一定也看到妳了。」",s:"鼓勵",to:"ys",g:2,r:[["ys","……那就好。我揮了很久的手耶。","shy"],["hr","我也有揮!手好痠喔!","laugh"]]},
       {t:"「先坐下。水和毛巾我都拿來了。」",s:"陪著",to:"he",g:2,r:[["he","代表今天搶了我的工作耶。……謝謝。","smile"],["tr","……我的那瓶,不要冰的。","neutral"]]}]};
  const sn=window.eventSnip?.("concert_backstage",sn0)||sn0;   // 內容庫有事件劇本就用,沒有才用這段內建的
  scenePlay(sn,bg,c.first?"首場演唱會・後台":"演唱會・後台",VENUES[c.venue].n,done) }
function scenePlay(sn,bg,title,sub,done){
  if(V){ done?.(); return }
  V={pid:"concert",room:"concert",present:sn.who.filter(id=>byId(id)),talked:new Set(sn.who),summoned:null,event:true}; logLines=[]; setBack();
  $("#vbg").style.backgroundImage=`url(${bg})`; $("#vtitle").textContent=title; $("#vsub").textContent=sub;
  drawPeople(); visitIn(bg); setPause("visit",true); $("#vopts").innerHTML="";
  play(sn,()=>{ $("#visit").classList.remove("on"); $("#vlog").classList.remove("on"); setPause("visit",false); V=null; save(true); renderAll(); done?.() }) }
function result(r){
  const V0=VENUES[r.venue], el=document.createElement("div"); el.className="bigev";
  el.innerHTML=`<div class="bg-shot" style="background-image:url(${V0.art}),url(${V0.fb})"></div><div class="bg-veil"></div><div class="bigcard"><small>CONCERT REPORT ・ ${fmt(r.day)}</small>
    <h2>〈${esc(r.title)}〉<span class="nw">圓滿落幕</span></h2>${r.grade?`<div class="cgrow"><span class="cgrade g${r.grade}">${r.grade}</span><b>演出評價 ${r.score} 分</b><small>彩排完成度、成員心情、歌單安排</small></div>`:""}<p class="lead">${V0.n}・${r.att.toLocaleString()} 名觀眾${r.sold?"・<b>全場售罄</b>":""}・共 ${r.songs} 首歌。演唱會的影片在網路上被轉傳,粉絲增加了 <b>${r.gain} 萬</b>。五個人的心情和默契都大大提升了。</p>
    <button class="fbtn pri" id="cnDone">收進回憶</button></div>`;
  $("#stage").appendChild(el); setPause("bigev",true); window.feedback?.(r.grade==="S"||r.first?"l":"m");
  $("#cnDone").onclick=()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("bigev",false); renderAll() } }

/* =====================================================================
   第二期:企劃室「演唱會」分頁(玩家自己辦)
   ===================================================================== */
const GAP=90, AHEAD_MIN=28, AHEAD_MAX=84, REH=[21,14,7];
window.concertVenue=k=>VENUES[k]?{n:VENUES[k].n,cap:VENUES[k].cap,art:VENUES[k].art}:null;
/* 演唱會造型:造型室「演唱會」類、已經處理成遊戲立繪(sprites)的造型 */
const slotOf=mid=>Object.keys(WMEM||{}).find(k=>WMEM[k]===mid);
const hasLook=(code,mid)=>{ const l=ITEMS?.[code], s=slotOf(mid); return !!(l&&!l.deleted&&s&&l.members?.[s]?.sprites) };
const looksOf=occ=>Object.values(ITEMS||{}).filter(l=>l&&!l.deleted&&l.occasion===occ&&M.some(m=>hasLook(l.code,m.id))).sort((a,b)=>M.filter(m=>hasLook(b.code,m.id)).length-M.filter(m=>hasLook(a.code,m.id)).length);
const concertLooks=()=>looksOf("演唱會");
/* 2026-12-26:沒有指定造型時自動挑當季的:只給這一季的 → 四季都能穿的 → 水炸彈音樂節的(夏天才會輪到)。
   名字或標籤有「安可」的造型留給安可,有「後半場」的留給後半場(只有它的時候才拿來開場) */
const isEnc=l=>/安可/.test([l.name,...(l.tags||[])].join(" ")), isLate=l=>/後半場/.test([l.name,...(l.tags||[])].join(" ")), isFest=l=>/水炸彈/.test((l.name||"")+(l.concept||""));
const seasonLooks=c=>{ const s=seasonOf(dateOf(c.day??S.day)), rank=l=>isFest(l)?2:l.seasons?.length?0:1;
  return concertLooks().filter(l=>!l.seasons?.length||l.seasons.includes(s)).sort((a,b)=>rank(a)-rank(b)) };
const mainLook=c=>(c.look&&concertLooks().find(l=>l.code===c.look))||seasonLooks(c).find(l=>!isEnc(l)&&!isLate(l))||seasonLooks(c).find(l=>!isEnc(l))||null;
const lateLook=c=>{ const main=mainLook(c); return seasonLooks(c).find(l=>isLate(l)&&l!==main&&M.every(m=>hasLook(l.code,m.id)))?.code||null };   // 五個人的立繪都做好才會換,不會有人換、有人沒換
const lookFor=(c,mid,enc)=>{ const fit=seasonLooks(c), main=mainLook(c), own=fit.filter(l=>!isEnc(l)).sort((a,b)=>isLate(a)-isLate(b));
  return [...(enc?fit.filter(isEnc):[]),...(main?[main]:[]),...own].find(l=>hasLook(l.code,mid))?.code||null };
const anyStage=mid=>looksOf("打歌舞台").find(l=>hasLook(l.code,mid))?.code||null;   // 一套演唱會造型都沒有時,至少穿打歌服上台
const unlocked=()=>st().length>0;
const SUGGEST=["STARLIGHT","OUR TIME","FOREVER YOUNG","SCARLET NIGHT","HELLO, AGAIN"];
const songPool=()=>{ const out=[]; for(const p of [...(S.promoHist||[])].reverse()) for(const t of [p.title,...(p.tracks||[])]) if(t&&!out.includes(t)) out.push(t); return out.length?out:["出道曲"] };
const busy=day=>{ const P=window.promoInfo?.(); if(P&&day>=P.start&&day<=P.end) return true; return S.comeback!=null&&day>=S.comeback&&day<S.comeback+28 };
const earliest=()=>Math.max(S.day+AHEAD_MIN,(st().slice(-1)[0]?.day??-1e9)+GAP);
const planDays=()=>{ const out=[]; for(let d=earliest();d<=S.day+AHEAD_MAX;d++){ const w=dateOf(d).getDay(); if((w===6||w===0)&&!busy(d)) out.push(d) } return out };
const wk=d=>"日一二三四五六"[dateOf(d).getDay()];
const fmtS=d=>{const x=dateOf(d); return `${x.getMonth()+1}/${x.getDate()}`};
const minSongs=()=>Math.min(6,songPool().length);
let DR=null;   // 企劃中的草稿
function draft(days){ if(!DR){ const pool=songPool(), r=rng(seedOf(S.day,"concertDraft"));
    DR={title:"",venue:venueFor(fansMan()),day:days[0],list:pool.slice(0,Math.min(8,pool.length)),solos:[...M].sort(()=>r()-.5).slice(0,2).map(m=>m.id),look:""} }
  if(!days.includes(DR.day)) DR.day=days[0]; return DR }
function grade(c){ const ready=Math.min(100,c.ready??25), mood=M.reduce((a,m)=>a+(S.m[m.id]?.mood??60),0)/M.length,
    n=(c.list||[]).length, sl=Math.min(100,56+Math.min(n,8)*5-(n>9?6:0)+((c.solos||[]).length===2?4:0));
  const score=Math.round(ready*.45+mood*.25+sl*.30), g=score>=85?"S":score>=70?"A":"B";
  return {g,score,mult:{S:1.3,A:1,B:.8}[g]} }
window.concertPlanRender=(B,rerender)=>{
  const c=S.concertNext, fans=fansMan(), demand=Math.round(fans*40);
  if(c){ const V0=VENUES[c.venue];
    B.innerHTML=`<div class="pdesk cplan"><div class="pcol paper"><h3>${c.first?"首場演唱會":"下一場演唱會"}</h3><p class="cpt">〈${esc(c.title)}〉</p>
      <p class="psub">${fmt(c.day)}(週${wk(c.day)})・${V0.n}(${V0.cap.toLocaleString()} 席)・還有 ${Math.max(0,c.day-S.day)} 天${mainLook(c)?`・造型〈${esc(mainLook(c).name||"未命名")}〉`:""}</p>
      ${c.first?`<p class="psub">首場演唱會的歌單由公司安排,當天直接演出。</p>`:`<h4>彩排完成度</h4><div class="cbar"><i style="width:${Math.min(100,c.ready??25)}%"></i></div><p class="psub">${Math.min(100,c.ready??25)}%・演出前三週每週一次彩排(已進行 ${(c.rehDone||[]).length}/3)</p>
      <button class="fbtn" id="cpCancel">取消這場</button>`}</div>
      <div class="pcol paper"><h4>歌單</h4><ol class="csl ro">${setlist(c).filter(s=>s.k==="song"||s.k==="solo").map(s=>`<li><b>${esc(s.t)}</b>${s.k==="solo"?`<small>個人舞台・${byId(s.id).n}</small>`:s.fan?"<small>安可</small>":""}</li>`).join("")}</ol></div></div>`;
    B.querySelector("#cpCancel")?.addEventListener("click",()=>{ if(!confirm("確定取消這場演唱會嗎?")) return; S.concertNext=null; save(true); toast2("演唱會取消了,可以重新企劃"); rerender() }); return }
  if(!unlocked()){ B.innerHTML=`<div class="pdesk cplan"><div class="pcol paper"><h3>演唱會</h3><p class="psub">首場演唱會〈PERFECT DAY〉會在出道一週年由公司安排。辦完之後,就可以在這裡自己企劃下一場:場館、日期、歌單都由你決定。</p></div></div>`; return }
  const days=planDays();
  if(!days.length){ const e=earliest(); B.innerHTML=`<div class="pdesk cplan"><div class="pcol paper"><h3>演唱會企劃</h3><p class="psub">兩場演唱會至少要隔三個月,而且要選 4~12 週後、不撞打歌期的週末。下一場最早可以辦在 ${fmt(e)},${fmt(e-AHEAD_MAX)} 起可以開始企劃。</p></div></div>`; return }
  const D=draft(days), pool=songPool(), mn=minSongs(), okN=D.list.length>=mn&&D.list.length<=10, title=D.title.trim()||SUGGEST[0], auto=mainLook({day:D.day}), enc=seasonLooks(D).find(isEnc);
  B.innerHTML=`<div class="pdesk cplan">
    <div class="pcol paper"><h3>演唱會企劃</h3>
      <input class="pin-in big" id="cpTitle" value="${esc(D.title)}" placeholder="演唱會標題(例如 ${esc(SUGGEST[0])})" maxlength="24">
      <div class="pchips">${SUGGEST.map(t=>`<button class="pchip" data-ct="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      <h4>場館<small>粉絲 ${window.fansText?.()||""}・想來的人約 ${demand.toLocaleString()} 人</small></h4>
      <div class="cvens">${Object.entries(VENUES).map(([k,v])=>{ const fill=Math.min(100,Math.round(demand/v.cap*100));
        return `<button class="cven${D.venue===k?" on":""}" data-cv="${k}"><b>${v.n}</b><small>${v.cap.toLocaleString()} 席・預估 ${fill}%${fill>=100?"・可能售罄":""}</small></button>` }).join("")}</div>
      <h4>日期<small>4~12 週後的週末</small></h4>
      <div class="pchips cdays">${days.map(d=>`<button class="pchip${d===D.day?" on":""}" data-cd="${d}">${fmtS(d)}<small>週${wk(d)}</small></button>`).join("")}</div></div>
    <div class="pcol paper"><h4>歌單<small>${D.list.length} 首(${mn}~10 首)</small></h4>
      <ol class="csl">${D.list.map((t,i)=>`<li><b>${esc(t)}</b><button data-up="${i}" aria-label="往前">↑</button><button data-dn="${i}" aria-label="往後">↓</button><button data-rm="${i}" aria-label="拿掉">×</button></li>`).join("")}</ol>
      ${pool.some(t=>!D.list.includes(t))?`<div class="pchips">${pool.filter(t=>!D.list.includes(t)).map(t=>`<button class="pchip" data-add="${esc(t)}">+ ${esc(t)}</button>`).join("")}</div>`:""}
      <h4>個人舞台<small>選兩位</small></h4>
      <div class="pchips">${M.map(m=>`<button class="pchip${D.solos.includes(m.id)?" on":""}" data-so="${m.id}">${m.n}<small>〈${SOLO[m.id]}〉</small></button>`).join("")}</div>
      <h4>演唱會造型<small>造型室「演唱會」類</small></h4>
      ${concertLooks().length?`<div class="pchips">${[["","自動"],...concertLooks().filter(l=>!isEnc(l)||l.code===D.look).map(l=>[l.code,l.name||"未命名"])].map(([k,n])=>`<button class="pchip${(D.look||"")===k?" on":""}" data-lk="${esc(k)}">${esc(n)}<small>${k?`${M.filter(m=>hasLook(k,m.id)).length}/5 人`:esc(auto?.name||"當季的造型")}</small></button>`).join("")}</div>
        <p class="psub">開場穿這套,沒有專屬打歌服的歌也穿它;缺這套的成員穿她自己的其他造型。${enc?`安可換上〈${esc(enc.name||"未命名")}〉。`:""}</p>`:`<p class="psub">造型室還沒有處理成遊戲立繪的「演唱會」造型。有的話,開場時台上會換成那套造型。</p>`}
      <p class="psub">安可固定是粉絲之歌〈${FAN_SONG}〉。決定之後,演出前三週每週一次彩排。</p>
      <button class="fbtn pri" id="cpGo" ${okN&&D.solos.length===2?"":"disabled"}>決定舉辦〈${esc(title)}〉</button></div></div>`;
  const q=s=>B.querySelectorAll(s);
  B.querySelector("#cpTitle").oninput=e=>{ D.title=e.target.value; const b=B.querySelector("#cpGo"); if(b) b.textContent=`決定舉辦〈${D.title.trim()||SUGGEST[0]}〉` };
  q("[data-ct]").forEach(b=>b.onclick=()=>{ D.title=b.dataset.ct; rerender() });
  q("[data-cv]").forEach(b=>b.onclick=()=>{ D.venue=b.dataset.cv; rerender() });
  q("[data-cd]").forEach(b=>b.onclick=()=>{ D.day=+b.dataset.cd; rerender() });
  q("[data-up]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.up; if(i>0) [D.list[i-1],D.list[i]]=[D.list[i],D.list[i-1]]; rerender() });
  q("[data-dn]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.dn; if(i<D.list.length-1) [D.list[i+1],D.list[i]]=[D.list[i],D.list[i+1]]; rerender() });
  q("[data-rm]").forEach(b=>b.onclick=()=>{ D.list.splice(+b.dataset.rm,1); rerender() });
  q("[data-add]").forEach(b=>b.onclick=()=>{ if(D.list.length<10) D.list.push(b.dataset.add); else toast2("歌單最多 10 首"); rerender() });
  q("[data-lk]").forEach(b=>b.onclick=()=>{ D.look=b.dataset.lk; rerender() });
  q("[data-so]").forEach(b=>b.onclick=()=>{ const id=b.dataset.so; D.solos=D.solos.includes(id)?D.solos.filter(x=>x!==id):[...D.solos.slice(-1),id]; rerender() });
  B.querySelector("#cpGo").onclick=()=>{ if(S.concertNext) return;
    S.concertNext={day:D.day,venue:D.venue,title:D.title.trim()||SUGGEST[0],list:[...D.list],solos:[...D.solos],look:D.look||"",first:false,announced:S.day,ready:25,rehDone:[]};
    DR=null; save(true); rerender(); setTimeout(()=>announce(S.concertNext),300) } };
/* 演出後 STARLOG 自動發文(配這場的場館照片),另一位成員在底下留言 */
const POST={ys:"〈{t}〉,謝謝今天來到{v}的每一位。那片手燈海,我會一直記得。",he:"〈{t}〉結束了!大家回家路上小心喔~今天真的好幸福💗",
  hr:"〈{t}〉辛苦了!!!下次還要一起大聲唱!!",tr:"〈{t}〉。……今天的舞台,謝謝你們。",hy:"〈{t}〉ありがとう!{v}、本当に最高でした!"};
const REPLY={ys:"大家今天都好棒。",he:"最後的安可我哭了啦……",hr:"我喉嚨啞了但是好開心!!",tr:"……下一場,會更好。",hy:"みんな、おつかれさま!"};
function post(c,res,V0){ const ids=M.map(m=>m.id), a=ids[st().length%5], b=ids[(st().length+2)%5], fill=t=>t.replace("{t}",c.title).replace("{v}",V0.n);
  window.phonePost?.({id:a,lines:[[a,fill(POST[a])],[b,REPLY[b]]],img:V0.art,big:true,code:"concert-post-"+c.day}) }
async function announce2(c){
  const V0=VENUES[c.venue], gate=await pick(ART.gate), el=document.createElement("div"); el.className="bigev";
  const lines=[["he","又要辦演唱會了!這次要準備什麼驚喜好呢?","laugh"],["ys","〈"+c.title+"〉……我會讓它比上一場更好。","smile"],["hr","代表,彩排的時候要來看喔!","laugh"]];
  el.innerHTML=`<div class="bg-shot" style="background-image:url(${gate})"></div><div class="bg-veil"></div><div class="bigcard"><small>CONCERT ・ ${fmt(c.day)}</small>
    <h2>演唱會〈${esc(c.title)}〉決定了</h2><p class="lead">${esc(window.groupName?.()||"完美女團")}的演唱會定在 ${fmt(c.day)},場地是 ${V0.n}(${V0.cap.toLocaleString()} 席)。從現在起,演出前三週每週會有一次彩排。</p>
    <div class="evlines">${lines.map(([id,t,e])=>{const m=byId(id);return `<div class="evl"><span class="pface" style="--c:${m.c};background-image:url(${spr(id,null,e)})"></span><p><b style="color:${m.c}">${m.n}</b>${esc(t)}</p></div>`}).join("")}</div>
    <button class="fbtn pri" id="cnOk">開始準備</button></div>`;
  $("#stage").appendChild(el); setPause("bigev",true);
  $("#cnOk").onclick=()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("bigev",false); renderAll() } }
/* 彩排:演出前 21、14、7 天的清晨。去探班(看彩排劇情)+25%,交給她們 +18% */
function rehearsal(){ const c=S.concertNext; if(!c||c.first) return; const left=c.day-S.day; if(!REH.includes(left)||(c.rehDone||[]).includes(left)) return;
  c.rehDone=[...(c.rehDone||[]),left]; save(true); setTimeout(()=>rehCard(c,left),900) }
async function rehCard(c,left){
  if($("#cnView")||$(".bigev:not(.out)")||document.querySelector("#visit.on")){ setTimeout(()=>rehCard(c,left),1500); return }
  const V0=VENUES[c.venue], bg=await pick([seasonArt("bg","practice","day"),"assets/bg/ev_stage.webp"]), el=document.createElement("div"); el.className="bigev";
  el.innerHTML=`<div class="bg-shot" style="background-image:url(${bg})"></div><div class="bg-veil"></div><div class="bigcard"><small>REHEARSAL ・ 演唱會前 ${left/7} 週</small>
    <h2>〈${esc(c.title)}〉彩排</h2><p class="lead">今天是 ${V0.n} 演唱會的彩排,五個人從早上就在練習室裡跑整場流程。目前完成度 ${Math.min(100,c.ready??25)}%。</p>
    <div class="cbtns"><button class="fbtn" id="rhSkip">交給她們練</button><button class="fbtn pri" id="rhGo">去探班</button></div></div>`;
  $("#stage").appendChild(el); setPause("bigev",true);
  const done=add=>{ c.ready=Math.min(100,(c.ready??25)+add); el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("bigev",false); save(true) };
  $("#rhSkip").onclick=()=>{ done(18); toast2(`彩排完成度 ${c.ready}%`); renderAll() };
  $("#rhGo").onclick=()=>{ done(25);
    const sn0={code:"concert-rehearsal-"+S.day,type:"event",who:M.map(m=>m.id),member:"ys",sc:"練習室的鏡子前,五個人正在跑演唱會的流程,音響裡放著〈"+c.title+"〉的歌單。",nodes:{start:{L:[
      ["tr","第三首換位的地方,日和,妳慢了半拍。","neutral"],["hy","ごめん!再來一次!","shy"],["hr","代表來了!代表你看,我們新加的那段舞!","laugh"],["he","大家先喝水啦,休息五分鐘。","smile"],["ys","代表,你覺得哪一段最需要再加強?","smile"]],
      C:[{t:"「換位那段再對一次,其他都很好。」",s:"鼓勵",to:"tr",g:2,r:[["tr","……嗯,我也這麼覺得。","smile"]]},{t:"「先休息吧,大家都練很久了。」",s:"安慰",to:"he",g:2,r:[["he","對嘛!代表最懂了!","laugh"]]}]}}};
    const sn=window.eventSnip?.("concert_rehearsal",sn0)||sn0; scenePlay(sn,bg,"演唱會彩排",`${V0.n}・完成度 ${c.ready}%`,()=>{ toast2(`彩排完成度 ${c.ready}%`) }) } }

/* ---- 接上每天開始的檢查 ---- */
const prev=window.timelineOnDayStart;
window.timelineOnDayStart=()=>{ prev?.(); try{ scheduleFirst(); rehearsal(); concertDay() }catch(e){ console.error(e) } };
window.concertUnlocked=unlocked;
window.concertDress=c=>{ let cur=null; return dressed(c,setlist(c)).map(s=>({...s,looks:cur=s.looks||cur})).filter(s=>s.k==="song"||c.solo&&s.k==="solo").map(s=>({t:s.t,fan:!!s.fan,looks:s.looks})) };   // 2026-12-26:自動檢查用,看每首歌(solo:1 連個人舞台)穿哪套
window.concertBench=()=>{ try{ runConcert({bench:true,first:true,title:"效能自測",venue:"arena",look:concertLooks()[0]?.code||null}) }catch(e){ window.logErr?.("效能自測",e) } };   // 2026-11-30:一鍵效能自測
})();
