"use strict";
/* =====================================================================
   五人封面(2026-12-31,使用者選的三項之一:出道、回歸的封面自己排)
   每張專輯一張:背景、站位、每個人的衣服和表情、色調、字 → 合成一張正方形的封面。
   ・入口:企劃室「專輯封面」、手機「音樂」、回歸預告日程最後一格。
   ・會出現在:手機「音樂」、STARLOG(出道、回歸前 10 天起公開一次)、粉絲站、相簿的「回憶」、大廳獎盃牆、回歸預告日程。
   ・怎麼排都對,不加分也不扣分;不做也沒關係。公開以後還是可以改。
   資料:S.cover[第幾張]={bg,ly,tone,tx,tc,order:[站位順序],m:{成員:{of:衣服代號,e:表情}},rev,day,pub:公開日}
        只存「怎麼排」,不佔雲端;合成好的圖放在這台裝置(IDB 的 cover:第幾張:rev),別台打開時照排法再合成一次。
   ===================================================================== */
(()=>{
const IDS=["ys","tr","hy","he","hr"], SZ=1080;
const BG=[["photo","攝影棚",{img:"photo_evening"}],["stage","舞台",{img:"ev_stage"}],["street","街頭",{img:"street_evening"}],["river","漢江",{img:"river_evening"}],["roof","頂樓",{img:"roof_night"}],["dome","巨蛋",{img:"concert_dome"}],
  ["red","紅",{g:["#C2233F","#4A0A1B"]}],["cream","米白",{g:["#FBF4E8","#DCCBB2"]}],["blue","天藍",{g:["#CFE3F2","#7FA3C4"]}],["pink","粉",{g:["#FBDDE4","#DE93A9"]}],["black","黑",{g:["#3B3640","#0E0B11"]}]];
/* 站位:每格是 [左右, 頭頂的高度, 身高(都以封面邊長為 1), 前後]。第 1 格是最顯眼的位置 */
const LY={line:["並排",[[.5,.2,1.5,5],[.3,.215,1.46,4],[.7,.215,1.46,3],[.11,.235,1.42,2],[.89,.235,1.42,1]]],
  v:["V 字",[[.5,.25,1.95,5],[.27,.19,1.62,4],[.73,.19,1.62,3],[.09,.16,1.36,2],[.91,.16,1.36,1]]],
  two:["前後兩排",[[.5,.35,1.7,5],[.19,.33,1.66,4],[.81,.33,1.66,3],[.35,.1,1.5,2],[.65,.1,1.5,1]]],
  full:["全身",[[.5,.17,.72,5],[.32,.155,.7,4],[.68,.155,.7,3],[.14,.165,.69,2],[.86,.165,.69,1]]],
  strip:["五格特寫",[[.5,.3,2.1,3],[.3,.2,2.1,2],[.7,.2,2.1,4],[.1,.34,2.1,1],[.9,.34,2.1,5]]]};
const TONE=[["none","原色"],["bw","黑白"],["film","底片"],["night","夜藍"],["rose","玫瑰"]];
const TX=[["corner","角落"],["big","大字"],["top","上方"],["off","不放字"]], TC=[["w","白","#FFFFFF"],["g","金","#F2D28E"],["r","紅","#D4213F"],["k","黑","#1B141C"]];
const EX=[["neutral","平靜"],["smile","微笑"],["laugh","大笑"],["serious","認真"],["wink","眨眼"],["shy","害羞"],["pout","嘟嘴"]];
/* ---------- 專輯 ---------- */
const albums=()=>{ try{ return window.SONGS_API?.albums?.()||[] }catch(e){ return [] } }, alb=n=>albums().find(a=>a.n===n)||null;
const hist=n=>(S.promoHist||[])[n-1]||null, relDay=n=>hist(n)?.start??(n===1?window.DEBUT_DAY:S.comeback??null);
const nowN=()=>(albums().find(a=>a.current)||albums().at(-1))?.n||1;
const recOf=n=>S.cover?.[n]||null;
const head=n=>n===1?"出道專輯":`第 ${n-1} 次回歸`;
/* ---------- 衣服 ---------- */
const slotOfMid=mid=>Object.keys(WMEM||{}).find(s=>WMEM[s]===mid);
function looksOf(n,mid){ const sl=slotOfMid(mid), rank=l=>(l.album==="a"+n?0:4)+(l.occasion==="寫真"?0:1);
  return Object.values(ITEMS||{}).filter(l=>l&&(!l.kind||l.kind==="look")&&!l.deleted&&["寫真","打歌舞台"].includes(l.occasion)&&l.members?.[sl]?.sprites).sort((a,b)=>rank(a)-rank(b)||(b.updatedAt||0)-(a.updatedAt||0)).slice(0,16) }
/* 打歌舞台、寫真的立繪在背景合成;等不到就先用平常的她(回傳 false,這次的圖不存) */
async function urlOf(id,of,e){ if(!of||!ITEMS?.[of]) return [spr(id,null,e),!of]; const k=of+"@"+id; window.needDyn?.(of,id,true);
  for(let i=0;i<60;i++){ const d=window.DYN?.[k]; if(d?.[e]) return [d[e],true]; if(d?.neutral&&i>=40) return [d.neutral,false]; await new Promise(r=>setTimeout(r,120)) }
  return [window.DYN?.[k]?.neutral||spr(id,null,e),false] }
const IMG=new Map();   // 讀好、縮好的圖(只留最近 12 張)
async function pic(u,h){ const k=u+"|"+(h||0); if(IMG.has(k)){ const p=IMG.get(k); IMG.delete(k); IMG.set(k,p); return p }
  const p=(async()=>{ const im=new Image(); im.decoding="async"; im.src=u; await im.decode(); if(!h||im.naturalHeight<=h) return im;
    try{ return await createImageBitmap(im,{resizeWidth:Math.round(im.naturalWidth*h/im.naturalHeight),resizeHeight:h,resizeQuality:"high"}) }catch(e){ return im } })();
  IMG.set(k,p); p.catch(()=>IMG.delete(k)); while(IMG.size>12){ const [a,b]=IMG.entries().next().value; IMG.delete(a); b.then(x=>x.close?.()).catch(()=>{}) } return p }
/* ---------- 合成 ---------- */
const mk=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return c };
const fam=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim()||"serif";
async function draw(c,r,n){ const W=c.width, x0=(BG.find(b=>b[0]===r.bg)||BG[0])[2], slots=(LY[r.ly]||LY.line)[1], strip=r.ly==="strip"; let ok=true;
  const figH=Math.round(Math.max(...slots.map(s=>s[2]))*W);
  const [bg,...F]=await Promise.all([x0.img?pic(seasonUrl(`assets/bg/${x0.img}.webp`)):null,...r.order.map(async id=>{ const m=r.m[id]||{}, [u,o]=await urlOf(id,m.of,m.e||"smile"); if(!o) ok=false; return pic(u,Math.min(2300,figH)) })]);
  const t=mk(W,W), g=t.getContext("2d"); g.imageSmoothingQuality="high";
  const back=()=>{ if(bg){ const w=bg.naturalWidth||bg.width, h=bg.naturalHeight||bg.height, k=Math.max(W/w,W/h)*1.06; g.filter=r.ly==="full"?"none":`blur(${Math.round(W*.0045)}px)`; g.drawImage(bg,(W-w*k)/2,(W-h*k)*(r.ly==="full"?1:.4),w*k,h*k); g.filter="none"; g.fillStyle="rgba(12,6,16,.16)"; g.fillRect(0,0,W,W) }
    else { const q=g.createRadialGradient(W*.5,W*.34,W*.05,W*.5,W*.5,W*.86); q.addColorStop(0,x0.g[0]); q.addColorStop(1,x0.g[1]); g.fillStyle=q; g.fillRect(0,0,W,W) } };
  back();
  const L=slots.map((s,i)=>({s,i,id:r.order[i],im:F[i]})).sort((a,b)=>a.s[3]-b.s[3]);
  for(const {s,i,id,im} of L){ const [x,y0,h]=s, y=y0+(r.tx==="top"&&!strip?.06:0), cm=(byId(id).cm||165)/168, k=strip?1:cm, H=h*k*W, w=im.width*H/im.height, top=(strip?y:y+(h-h*k)*(r.ly==="full"?1:.35))*W, left=x*W-w/2;
    g.save();
    if(strip){ const sw=W/5, sx=Math.round((x-.1)*W); g.beginPath(); g.rect(sx,0,Math.ceil(sw),W); g.clip(); const c1=byId(id).c, q=g.createLinearGradient(0,0,0,W); q.addColorStop(0,"rgba(255,255,255,.10)"); q.addColorStop(1,c1+"55"); g.fillStyle=q; g.fillRect(sx,0,sw+1,W) }
    else if(r.ly==="full"){ g.fillStyle="rgba(8,4,10,.42)"; g.filter=`blur(${Math.round(W*.008)}px)`; g.beginPath(); g.ellipse(x*W,top+H*.985,w*.4,W*.013,0,0,7); g.fill(); g.filter="none" }
    if(!strip&&r.ly!=="full"){ g.shadowColor="rgba(10,4,14,.34)"; g.shadowBlur=W*.03 }
    g.drawImage(im,left,top,w,H); g.restore();
  }
  if(strip){ g.fillStyle="rgba(255,255,255,.85)"; for(let i=1;i<5;i++) g.fillRect(Math.round(W*i/5)-W*.0015,0,W*.003,W) }
  /* 色調 */
  const lay=(op,col,a=1)=>{ g.globalCompositeOperation=op; g.globalAlpha=a; g.fillStyle=col; g.fillRect(0,0,W,W); g.globalCompositeOperation="source-over"; g.globalAlpha=1 };
  if(r.tone==="bw"){ lay("saturation","#808080"); lay("soft-light","#7A7A7A",.4) } else if(r.tone==="film"){ lay("saturation","#808080",.28); lay("soft-light","#E8B878",.5); lay("lighten","#2B2028",.8) }
  else if(r.tone==="night"){ lay("multiply","#8FA3DE",.6); lay("soft-light","#2E4C9C",.45) } else if(r.tone==="rose"){ lay("soft-light","#E8547C",.55); lay("screen","#5A1A2E",.3) }
  /* 字 */
  if(r.tx!=="off"){ const A=alb(n), nm=(A?.name&&A.name!=="未命名"?A.name:"")||A?.tracks?.find(t=>t.id===A.title)?.name||"", gp=window.groupName?.()||"完美女團", col=(TC.find(q=>q[0]===r.tc)||TC[0])[2], dark=r.tc!=="k"&&!(r.tc==="r"&&["cream","blue","pink"].includes(r.bg)), top=r.tx==="top";
    const q=g.createLinearGradient(0,top?0:W,0,top?W*.24:W*(r.tx==="big"?.6:.7)), sh=dark?"14,6,18":"255,250,244"; q.addColorStop(0,`rgba(${sh},.62)`); q.addColorStop(1,`rgba(${sh},0)`); g.fillStyle=q; g.fillRect(0,0,W,W);
    g.fillStyle=col; g.textBaseline="alphabetic"; const font=(px,w,f)=>g.font=`${w} ${px}px ${fam(f)}`, put=(s,px,w,f,x,y,al,max,sp)=>{ font(px,w,f); try{ g.letterSpacing=(sp||0)+"px" }catch(e){} g.textAlign=al; const m=g.measureText(s).width; if(m>max){ px=Math.floor(px*max/m); font(px,w,f) } g.fillText(s,x,y); return px };
    try{ await Promise.all([`600 80px ${fam("--serif")}`,`600 40px ${fam("--num")}`].map(f=>document.fonts.load(f,nm+gp))) }catch(e){}
    if(r.tx==="big"){ put(nm,W*.17,600,"--serif",W/2,W*.9,"center",W*.88,W*.006); put(gp,W*.03,600,"--sans",W/2,W*.955,"center",W*.8,W*.008) }
    else if(top){ put(gp,W*.028,600,"--sans",W/2,W*.062,"center",W*.8,W*.008); put(nm,W*.07,600,"--serif",W/2,W*.135,"center",W*.88,W*.004) }
    else { put(gp,W*.028,600,"--sans",W*.055,W*.88,"left",W*.8,W*.004); put(nm,W*.068,600,"--serif",W*.053,W*.948,"left",W*.86,W*.002) } }
  c.getContext("2d").drawImage(t,0,0); t.width=t.height=0; return ok }
/* ---------- 成品:這台裝置存一份 ---------- */
const URLS={}, BUSY={}, keyOf=(n,r)=>`cover:${n}:${r.rev}`;
const blobOf=async(n,r)=>{ const c=mk(SZ,SZ), ok=await draw(c,r,n), b=await new Promise(q=>c.toBlob(q,"image/webp",.9)); c.width=c.height=0; return [b,ok] };
function load(n,r){ const k=keyOf(n,r); if(URLS[k]||BUSY[k]) return; BUSY[k]=(async()=>{ let b=await IDB.get(k).catch(()=>null);
    if(!(b instanceof Blob)){ let ok; [b,ok]=await blobOf(n,r); if(b&&ok) await IDB.set(k,b).catch(()=>{}) }
    if(b){ URLS[k]=URL.createObjectURL(b); fillAll(n) } })().catch(e=>window.logErr?.("封面",e)).finally(()=>{ delete BUSY[k] }) }
window.coverHas=n=>!!recOf(n);
window.coverURL=n=>{ const r=recOf(n); if(!r) return ""; const u=URLS[keyOf(n,r)]; if(!u) load(n,r); return u||"" };
/* 畫面上等著封面的地方:圖好了就補上 */
function fillAll(n){ const u=window.coverURL(n); document.querySelectorAll(`[data-cov="${n}"]`).forEach(e=>{ if(e.tagName==="IMG") e.src=u; else e.style.backgroundImage=`url(${u})` }); window.musicBoxPaint?.() }
/* ---------- 編輯 ---------- */
let W=null, R=null, N=1, TAB="bg", SEL="ys", SWAP=null, DONE=null, seq=0, dirty=false;
const fresh=n=>{ const old=recOf(n-1), T=window.SONGS_API?.track?.(alb(n)?.title), order=[T?.center,...IDS].filter((id,i,a)=>IDS.includes(id)&&a.indexOf(id)===i);
  return {bg:"photo",ly:old?"line":"v",tone:"none",tx:"corner",tc:"w",order,m:Object.fromEntries(IDS.map(id=>[id,{of:looksOf(n,id)[0]?.code||"",e:"smile"}]))} };
const shut=()=>{ if(!W) return; const e=W; W=null; seq++; SWAP=null; e.classList.add("out"); setPause("cover",false); setTimeout(()=>{ e.querySelectorAll("canvas").forEach(c=>c.width=c.height=0); e.remove() },260); const f=DONE; DONE=null; f?.() };
window.coverOpen=(n,done)=>{ n=n||nowN(); if(!alb(n)) return; if(W) shut(); N=n; DONE=done||null; const r=recOf(n); R=r?JSON.parse(JSON.stringify(r)):fresh(n); dirty=!r; TAB="bg"; SEL=R.order[0];
  W=document.createElement("div"); W.className="cvw"; W.setAttribute("role","dialog"); W.setAttribute("aria-label","專輯封面");
  W.innerHTML=`<div class="cvl"><div class="cvsq"><canvas width="720" height="720"></canvas><i class="cvm" hidden></i><span class="cvb" hidden>準備衣服…</span></div></div>
    <div class="cvr"><header><div><b>${esc(alb(n).name||"還沒取名")}</b><small>${head(n)}</small></div><button class="cvx" aria-label="關閉">✕</button></header><nav role="tablist">${[["bg","背景"],["ly","站位"],["mem","成員"],["tx","色調和字"]].map(([k,t])=>`<button role="tab" data-t="${k}">${t}</button>`).join("")}</nav><div class="cvp"></div>
    <footer><p></p><button class="cvs" data-dl>存成圖片</button><button class="cvok">完成</button></footer></div>`;
  $("#stage").appendChild(W); setPause("cover",true);
  W.querySelector(".cvx").onclick=shut; W.querySelector(".cvok").onclick=done_; W.querySelector("[data-dl]").onclick=async e=>{ const b=e.currentTarget; b.disabled=true; try{ const [x]=await blobOf(N,R), u=URL.createObjectURL(x); await window.saveImage?.(u,`完美女團_封面_${alb(N)?.name||N}`,true); URL.revokeObjectURL(u) }catch(q){ window.logErr?.("封面",q); toast2("存圖失敗") } b.disabled=false };
  W.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ TAB=b.dataset.t; SWAP=null; panel() }); W.querySelector("canvas").onclick=tap; panel(); render() };
/* 點封面上的人:站位頁點兩個人互換,其他頁直接改她的衣服和表情 */
function tap(e){ const q=e.currentTarget.getBoundingClientRect(), x=(e.clientX-q.left)/q.width, y=(e.clientY-q.top)/q.height, sl=LY[R.ly][1], hit=(s)=>{ const w=s[2]*(R.ly==="strip"?.05:.12); return Math.abs(x-s[0])<=w&&y>=s[1]-.02 };
  let i=sl.map((s,k)=>[k,s]).filter(([,s])=>hit(s)).sort((a,b)=>b[1][3]-a[1][3])[0]?.[0]; if(i==null) i=sl.map((s,k)=>[k,Math.abs(s[0]-x)]).sort((a,b)=>a[1]-b[1])[0][0];
  if(TAB==="ly"){ if(SWAP==null) SWAP=i; else { if(SWAP!==i){ [R.order[SWAP],R.order[i]]=[R.order[i],R.order[SWAP]]; dirty=true; render() } SWAP=null } panel() } else { SEL=R.order[i]; TAB="mem"; panel() } }
function mark(){ const m=W.querySelector(".cvm"), i=TAB==="ly"?SWAP:TAB==="mem"?R.order.indexOf(SEL):null, s=i==null?null:LY[R.ly][1][i]; m.hidden=!s; if(s){ m.style.left=s[0]*100+"%"; m.style.top=Math.max(1.5,(s[1]+(R.ly==="strip"?0:s[2]*(1-(byId(R.order[i]).cm||165)/168)*(R.ly==="full"?1:.35)))*100-4)+"%"; m.style.setProperty("--c",byId(R.order[i]).c) } }
const chips=(k,L,on,ex)=>`<div class="cvc">${L.map(([v,t])=>`<button data-${k}="${v}" aria-pressed="${on===v}">${ex?ex(v):""}${t}</button>`).join("")}</div>`;
function panel(){ const P=W.querySelector(".cvp"), keep=P.querySelector(".cvlk")?.scrollLeft||0, same=P.dataset.k===TAB+SEL; P.dataset.k=TAB+SEL; W.querySelectorAll("[data-t]").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===TAB)); let h="";
  if(TAB==="bg") h=`<div class="cvbg">${BG.map(([k,n,b])=>`<button data-bg="${k}" aria-pressed="${R.bg===k}"><i style="${b.img?`background-image:url(${seasonUrl(`assets/bg/${b.img}.webp`)})`:`background:linear-gradient(160deg,${b.g[0]},${b.g[1]})`}"></i>${n}</button>`).join("")}</div>`;
  if(TAB==="ly") h=`<div class="cvly">${Object.entries(LY).map(([k,[n,s]])=>`<button data-ly="${k}" aria-pressed="${R.ly===k}"><i class="${k}">${s.map(q=>k==="strip"?`<u style="left:${(q[0]-.1)*100}%"></u>`:`<u style="left:${q[0]*100}%;top:${q[1]*100}%;height:${Math.min(100-q[1]*100,q[2]*100)}%;width:${q[2]*19}%;z-index:${q[3]}"></u>`).join("")}</i>${n}</button>`).join("")}</div><p class="cvtip">${SWAP==null?"點左邊封面上的兩個人,可以互換位置。":`再點一個人,和${byId(R.order[SWAP]).n}互換。`}</p>`;
  if(TAB==="mem"){ const L=looksOf(N,SEL), cur=R.m[SEL], lk=ITEMS?.[cur.of], grp=lk?.type==="group"&&IDS.every(id=>lk.members?.[slotOfMid(id)]?.sprites)&&IDS.some(id=>R.m[id].of!==cur.of);
    h=`<div class="cvmb">${IDS.map(id=>`<button data-m="${id}" aria-pressed="${id===SEL}" style="--c:${byId(id).c}"><i style="background-image:url(${spr(id,null,"smile")})"></i>${byId(id).n}</button>`).join("")}</div>
      <h5>表情</h5>${chips("e",EX,cur.e)}<h5>衣服${grp?`<button class="cvall" data-all>五個人都穿這套</button>`:""}</h5><div class="cvlk">${L.map(l=>`<button data-of="${esc(l.code)}" aria-pressed="${cur.of===l.code}"><i data-ref="${esc(l.members[slotOfMid(SEL)].img||"")}"></i><small>${esc(l.name||l.code)}</small></button>`).join("")}<button data-of="" aria-pressed="${!cur.of}"><i style="background-image:url(${spr(SEL,null,"smile")})"></i><small>平常的她</small></button></div>` }
  if(TAB==="tx") h=`<h5>色調</h5>${chips("tone",TONE,R.tone)}<h5>專輯名和團名</h5>${chips("tx",TX,R.tx)}${R.tx==="off"?"":`<h5>字的顏色</h5>${chips("tc",TC,R.tc,v=>`<s style="background:${TC.find(q=>q[0]===v)[2]}"></s>`)}`}`;
  P.innerHTML=h; if(same&&keep) P.querySelector(".cvlk").scrollLeft=keep; mark();
  const rel=relDay(N), c=recOf(N); W.querySelector("footer p").textContent=c?.pub!=null?"已經公開了,改了會一起換掉。":rel!=null&&S.day<rel-10?`${hd(rel-10)} 起會公開在 STARLOG。`:rel==null?"定好回歸日以後,會在 10 天前公開。":"";
  const on=(s,f)=>P.querySelectorAll(s).forEach(b=>b.onclick=()=>{ f(b.dataset); dirty=true; panel(); render() });
  on("[data-bg]",d=>R.bg=d.bg); on("[data-ly]",d=>{ R.ly=d.ly; SWAP=null }); on("[data-e]",d=>R.m[SEL].e=d.e); on("[data-of]",d=>R.m[SEL].of=d.of); on("[data-all]",()=>IDS.forEach(id=>R.m[id].of=R.m[SEL].of)); on("[data-tone]",d=>R.tone=d.tone); on("[data-tx]",d=>R.tx=d.tx); on("[data-tc]",d=>R.tc=d.tc);
  P.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ SEL=b.dataset.m; panel() });
  P.querySelectorAll("i[data-ref]").forEach(i=>{ if(i.dataset.ref) getThumb(i.dataset.ref).then(u=>{ if(u&&i.isConnected) i.style.backgroundImage=`url(${u})` }).catch(()=>{}) }) }
const hd=d=>{ const t=dateOf(d); return `${t.getMonth()+1}/${t.getDate()}` };
async function render(){ const me=++seq, w=W, c=mk(720,720), t=setTimeout(()=>{ if(seq===me&&w===W) w.querySelector(".cvb").hidden=false },500);
  try{ await draw(c,JSON.parse(JSON.stringify(R)),N) }catch(e){ window.logErr?.("封面",e) } clearTimeout(t); if(seq===me&&w===W){ w.querySelector("canvas").getContext("2d").drawImage(c,0,0); w.querySelector(".cvb").hidden=true; w.dataset.ready=me } c.width=c.height=0 }
function done_(){ if(dirty){ const old=recOf(N); (S.cover=S.cover||{})[N]={...R,rev:Date.now(),day:old?.day??S.day,...(old?.pub!=null?{pub:old.pub}:{})}; const said=publish(N); save(true); window.coverURL(N); window.feedback?.("m"); toast2(said?"封面公開了":"封面存好了") } shut() }
window.coverBack=()=>{ if(!W) return false; if(SWAP!=null){ SWAP=null; panel() } else shut(); return true };
/* ---------- 公開:出道、回歸前 10 天起,一張一次 ---------- */
const SAY={ys:"封面出來了!挑照片的時候,大家都只看自己。……我也是。",he:"封面公開!旁邊的人一直逗我笑,這是第三十七張才成功的。",tr:"封面。……猜猜看,拍的時候我在想什麼。",hr:"封面出來啦!奶奶說要印出來貼冰箱。我說奶奶,拿專輯貼就好了啦!",hy:"できました!封面公開了。拍之前,我對著鏡子練了三天表情。謝謝攝影師一直等我。"};
function publish(n){ const c=recOf(n), rel=relDay(n); if(!c||c.pub!=null||rel==null||S.day<rel-10||S.day>rel+28) return false; c.pub=S.day;
  const id=["ys","he","tr","hr","hy"][(n-1)%5]; window.phonePost?.({id,lines:[[id,SAY[id]]],code:`cover-${n}`,cov:n,big:1}); return true }
const every_=()=>{ for(const n of Object.keys(S.cover||{})) publish(+n) };
const _ds=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ _ds?.(); try{ every_() }catch(e){ window.logErr?.("封面",e) } };
const USERS=["封面收藏控","一張一張買齊","放大三倍看","桌布換不完","等快遞的人","五人都是本命"];
function fans(n){ const c=recOf(n); if(c?.pub==null) return []; const r=rng(seedOf(c.pub,"cover",n)), top=byId(c.order[0]).n, rel=relDay(n), wait=rel!=null&&c.pub<rel;
  const L=[c.ly==="strip"?"五個人五格,所以我要買五張。很合理。":`${top}站在最前面,這張封面我可以看一整天。`,{bw:"黑白的封面!這次的概念完全猜不到。",film:"這個色調好像舊照片,聽歌的時候想一直看著它。",night:"夜晚的顏色好美。應該很適合戴耳機一個人聽。",rose:"整張都是玫瑰的顏色,實體一定更好看。"}[c.tone]||"五個人的表情都不一樣,我放大看了五次。","先設成桌布了。拿到專輯再設一次。",...(wait?[n===1?"封面都出來了,是真的要出道了。":"看到封面才有要回歸的感覺。日子怎麼過這麼慢。"]:[])];
  return L.map((t,i)=>({day:c.pub+Math.floor(i/2),user:USERS[(n+i)%USERS.length],text:t,likes:Math.round((120+r()*700)*(1+(+S.stats?.fans||0)/40))})).filter(p=>p.day<=S.day) }
const _fp=window.fanPosts; window.fanPosts=()=>{ const L=_fp?.()||[], o=Object.keys(S.cover||{}).flatMap(n=>fans(+n)); return o.length?[...L,...o].sort((a,b)=>b.day-a.day):L };
window.COVER={BG,LY,TONE,TX,TC,EX,nowN,publish,state:()=>({R,TAB,SEL,SWAP,ready:W?.dataset.ready||0}),draw};   // 測試用
})();
