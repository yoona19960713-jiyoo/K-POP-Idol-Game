"use strict";
/* =====================================================================
   陪伴模式(2027-01-02,使用者同意的建議「開著遊戲做自己的事,她在旁邊」;文字在 stay_text.js,樣式在 src/stay.css)
   ・安靜陪伴:不花行動和遊戲時間、不加分、不記次數和時數、沒有目標、中途離開沒有懲罰。之後加東西也不要變成任務或打卡。
   ・時間看手機的時鐘,不是遊戲時間:現實的晚上十一點,她就在她晚上十一點會在的地方、做那時候的事。衣服照代表替她選的(遊戲裡今天的那一套)。
   ・關係:還不熟時坐得遠一點、晚上在公共的房間;夥伴以上坐近、晚上在她自己的房間。
   ・五個人陪的方式不同:藝瑟幫你加熱水,坐久了會打瞌睡;泰梨戴耳機,可以借你一邊;日和照一回 25 分鐘、休息 5 分鐘,專心時不說話;
     夏恩坐不住,會離開一下再帶東西回來;河嵐忍著不說話,把橘子一顆一顆放過來。
   ・發生什麼只看坐了幾分鐘(stayAt),不存檔。切出去再回來,接著現在的時間。
   省電(手機會開一兩個小時):畫面是靜止的圖,背景、桌子、人都先畫好;三分鐘沒碰就停掉所有連續動畫,只偶爾呼吸一次、抬頭一下;
     底下的地圖整個藏起來不畫;「調暗」幾乎全黑,OLED 最省;時鐘和人每幾分鐘移動一點點,不會烙印。
   螢幕常亮:App 用 KeepAwake 外掛(package.json),網頁版用 navigator.wakeLock;離開就關掉。
   ===================================================================== */
(()=>{
const TX=window.STAY_TEXT, P=window.PHOTO, err=e=>window.logErr?.("陪伴",e), KEY="kpopGame.stay";
const cfg={snd:"music",awake:true}; try{ Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||"{}")) }catch(e){ err(e) }
const keepCfg=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(cfg)) }catch(e){} };
let OFF=0; const now=()=>Date.now()+OFF, clock=(t=now())=>{ const d=new Date(t); return `${d.getHours()}:${pad(d.getMinutes())}` };
const partOf=(t=now())=>{ const h=new Date(t).getHours(); return h>=5&&h<8?"dawn":h>=8&&h<17?"day":h>=17&&h<22?"evening":"night" };
const slotOfReal=(t=now())=>({dawn:0,day:new Date(t).getHours()<12?1:2,evening:3,night:4}[partOf(t)]);
const bandOf=id=>{ const s=stageOf(id); return s==="戒備"||s==="信任"?"A":s==="夥伴"||s==="心動"?"B":"C" };
const sick=id=>!!window.sickIs?.(id);
function placeOf(id,t=now()){ if(sick(id)) return ["bed_"+id,"躺著休息",""]; const A=TX[id].at, p=partOf(t); return A[p]||A[bandOf(id)==="A"?"nightA":"nightB"] }
const roomN=r=>PL[r]?.n||"";
/* 遊戲剛好也在這個時段時,改問隔壁的時段:只看今天排好的那一套,不會替她換衣服、也不記進穿過的紀錄 */
const wearOf=(id,room)=>{ let o=null, s=slotOfReal(); if(s===S.slot&&s<4) s=s===0?1:s===3?2:3; try{ window.WEAR_PEEK=true; o=outfitAt(id,room,s) }catch(e){ err(e) } finally{ window.WEAR_PEEK=false } return o||"" };
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ICO={snd:{music:'<path d="M9.2 17.4V6.2l9.6-2v11"/><ellipse cx="6.9" cy="17.6" rx="2.6" ry="2.1"/><ellipse cx="16.5" cy="15.4" rx="2.6" ry="2.1"/>',rain:'<path d="M12 3.6c3.600 4.400 5.600 7.400 5.600 10.200a5.600 5.600 0 0 1-11.200 0c0-2.800 2-5.800 5.600-10.200z"/>',off:'<path d="M4.600 9.600v4.800h3.200l4.400 3.800V5.800L7.800 9.600z"/><path d="M16 9.600l4.400 4.800M20.400 9.600L16 14.400"/>'},
  dim:'<path d="M19.4 14.6A8 8 0 0 1 9.4 4.600a8 8 0 1 0 10 10z"/>',awake:'<circle cx="12" cy="12" r="4"/><path d="M12 3.400v2M12 18.600v2M3.400 12h2M18.600 12h2M5.900 5.900l1.400 1.400M16.700 16.700l1.400 1.400M18.100 5.900l-1.400 1.400M7.300 16.700l-1.400 1.400"/>',out:'<path d="M13.600 4.600H6.400v14.800h7.200M10.600 12h9.400M16.800 8.600L20.200 12l-3.400 3.400"/>',ear:'<path d="M4.800 15.400v-2.800a7.200 7.200 0 0 1 14.400 0v2.800"/><rect x="3.800" y="13.400" width="3.800" height="6" rx="1.600"/><rect x="16.400" y="13.400" width="3.800" height="6" rx="1.600"/>'};
const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;

/* ---------- 聲音:audio.js 每秒問一次要放哪一組 ---------- */
let W=null, ME=null;
const SND={music:"音樂",rain:"雨聲",off:"安靜"};
window.staySound=()=>!ME?null:ME.ear?"stay_ear":cfg.snd!=="music"?"stay_off":["dawn","day"].includes(ME.part)?"stay_day":"stay_night";
window.stayRain=()=>!!ME&&!ME.ear&&cfg.snd==="rain";

/* ---------- 螢幕常亮 ---------- */
let WL=null;
async function awake(on){ const K=window.Capacitor?.isNativePlatform?.()&&window.Capacitor?.Plugins?.KeepAwake;
  try{ if(K){ await (on?K.keepAwake():K.allowSleep()); return } }catch(e){ err(e) }
  try{ if(on&&!WL&&navigator.wakeLock&&!document.hidden){ const l=await navigator.wakeLock.request("screen"); if(!ME||!cfg.awake){ l.release(); return } WL=l; l.addEventListener("release",()=>{ if(WL===l) WL=null }) } else if(!on&&WL){ const l=WL; WL=null; await l.release() } }catch(e){ /* 省電模式或瀏覽器不讓開:照系統的設定休眠 */ } }

/* ---------- 選人 ---------- */
let K=null;
const shutPick=()=>{ if(!K) return; const e=K; K=null; e.classList.add("out"); setPause("staypick",false); setTimeout(()=>e.remove(),240) };
window.stayPick=()=>{ if(K||W) return; const p=partOf(); K=document.createElement("div"); K.className="stp"; K.setAttribute("role","dialog"); K.setAttribute("aria-label","陪伴");
  K.innerHTML=`<i class="stpb" style="background-image:url(${window.seasonUrl(`assets/bg/living_${p}.webp`)})"></i><header><div><b>今天想讓誰坐在旁邊?</b><p>你忙你的,她做她的。遊戲時間會停著,想離開隨時可以。</p></div><time>${clock()}</time><button class="stx" aria-label="關閉">✕</button></header>
    <div class="stpl">${M.map(m=>{ const [r,d]=placeOf(m.id); return `<button data-id="${m.id}" style="--c:${m.c}"><i style="background-image:url(${spr(m.id,wearOf(m.id,r)||null,sick(m.id)?"tired":"smile")})"></i><span><b>${m.n}</b><small>${esc(roomN(r))}</small><small>${esc(d)}</small></span></button>` }).join("")}</div>`;
  $("#stage").appendChild(K); setPause("staypick",true); K.querySelector(".stx").onclick=shutPick;
  K.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{ const id=b.dataset.id; window.stayOpen(id); setTimeout(shutPick,420) }) };

/* ---------- 畫面:背景、她、桌子都先畫成一張,之後只換哪一張看得見 ---------- */
const DPR=()=>Math.min(2.5,window.devicePixelRatio||1);
const SIT={A:[2.12,.115],B:[2.42,.085],C:[2.66,.06]};   // 還不熟坐遠一點:[身高, 頭頂高度](以畫面高為 1)
const EDGE=.77;   // 桌子遠的那一邊在畫面的哪裡
async function backGo(me){ const f=window.seasonUrl(`assets/bg/${me.room}_${me.part}.webp`).slice(10,-5), k=Math.min(1.6,DPR()), w=Math.round(me.w*k), h=Math.round(me.h*k), c=await P.backdrop({b:f,x:.5,l:1},w,h); if(W!==me.el){ P.free(c); return } 
  c.className="stbg"; me.light=P.lightOf(c); const old=me.bg; me.bg=c; me.el.querySelector(".stb").appendChild(c); if(old){ c.animate([{opacity:0},{opacity:1}],{duration:1800}); setTimeout(()=>{ old.remove(); P.free(old) },1900) } desk(me) }
/* 木紋一列一列放大,看起來是往前延伸的桌面;顏色跟著房間的光 */
async function desk(me){ const im=await (me.wood=me.wood||(async()=>{ const i=new Image(); i.src="assets/ui/walnut.webp"; await i.decode(); return i })()); if(W!==me.el) return;
  const c=me.el.querySelector(".stdesk canvas"), k=Math.min(2,DPR()), w=c.width=Math.round(me.w*k), h=c.height=Math.round(me.h*(1-EDGE)*k), g=c.getContext("2d"), N=im.naturalWidth;
  for(let y=0;y<h;y++){ const z=1/(.34+y/h), sw=Math.min(N,N*.5*z), v=(N*3-z*N*.9)%N; g.drawImage(im,(N-sw)/2,v,sw,1,0,y,w,1.5) }
  const [r,G,b]=me.light; g.globalCompositeOperation="soft-light"; g.fillStyle="rgba(255,214,160,.75)"; g.fillRect(0,0,w,h); g.globalCompositeOperation="multiply"; g.fillStyle=`rgb(${r},${G},${b})`; g.fillRect(0,0,w,h); g.globalCompositeOperation="source-over";
  let q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,`rgba(${r},${G},${b},.34)`); q.addColorStop(.5,`rgba(${r},${G},${b},.05)`); q.addColorStop(1,"rgba(12,6,8,.5)"); g.fillStyle=q; g.fillRect(0,0,w,h);
  q=g.createRadialGradient(w*.56,0,0,w*.56,0,w*.2); q.addColorStop(0,"rgba(14,6,8,.55)"); q.addColorStop(1,"rgba(14,6,8,0)"); g.save(); g.scale(1,.55); g.fillStyle=q; g.fillRect(0,0,w,h*2); g.restore();
  g.fillStyle=`rgba(255,240,220,${.16+.2*(r+G+b)/765})`; g.fillRect(0,0,w,Math.max(1,k*1.2));
  for(const k2 of Object.keys(me.fig)) relit(me,k2);
  me.el.style.setProperty("--lit",`rgb(${r},${G},${b})`) }
/* 她的一個表情:只留桌子上面看得到的那一半。「down」是低頭看桌上的樣子(平常的臉加上閉眼小塊) */
const relit=(me,e)=>{ const f=me.fig[e]; if(!f?.raw||f.lit===String(me.light)) return; const n=P.lit(f.raw,me.light||[255,255,255]), g=f.c.getContext("2d"); g.clearRect(0,0,f.c.width,f.c.height); g.drawImage(n,0,0); P.free(n); f.lit=String(me.light) };
async function face(me,e){ if(me.fig[e]) return me.fig[e].job; const f=me.fig[e]={}; return f.job=(async()=>{ const base=e==="down"?"neutral":e, H=Math.round(Math.min(2600,me.h*DPR()*me.sit[0])), hr=window.HAIR?.get?.(me.id)||{}, h={s:hr.s||"",c:hr.c||""}; let im;
    try{ im=await P.person(me.id,me.of,base,h,H) }catch(x){ if(!me.of) throw x; me.of=""; im=await P.person(me.id,"",base,h,H) }   // 衣服現在讀不到:基本服裝
    if(W!==me.el){ P.free(im); return null }
    if(e==="down"){ const o=OVL[byId(me.id).f], b=OVL_IMG[byId(me.id).f+"|blink"]; if(o&&b){ const [x,y,w,hh]=b.naturalWidth>=o.W*.98?[0,0,o.W,o.H]:o.blink, k=im.height/o.H, dx=(im.width-o.W*k)/2; im.getContext("2d").drawImage(b,x*k+dx,y*k,w*k,hh*k) } }
    const raw=P.mk(im.width,Math.round(im.height*.42)); raw.getContext("2d").drawImage(im,0,0); P.free(im); f.raw=raw; f.c=P.mk(raw.width,raw.height); f.c.dataset.e=e; f.lit=""; relit(me,e); me.el.querySelector(".sthb").appendChild(f.c); return f })().catch(x=>{ err(x); delete me.fig[e]; return null }) }
let Z=1;
async function show(me,e){ me.want=e; const f=await face(me,e); if(!f||W!==me.el||me.want!==e||me.cur===e) return; const old=me.fig[me.cur]; me.cur=e; f.c.style.zIndex=++Z; f.c.classList.add("on");
  if(old){ const a=f.c.animate([{opacity:0},{opacity:1}],{duration:e==="down"||old.c.dataset.e==="down"?170:260,easing:"ease-out"}); a.onfinish=()=>{ if(me.cur===e) for(const x of Object.values(me.fig)) if(x.c&&x!==f) x.c.classList.remove("on") } }
  /* 用不到的表情放掉,只留最近五張 */
  f.at=++Z; const L=Object.entries(me.fig).filter(([k,x])=>x.c&&!["down","neutral","smile",e,me.cur].includes(k)).sort((a,b)=>a[1].at-b[1].at); while(L.length>2){ const [k,x]=L.shift(); x.c.remove(); P.free(x.c); P.free(x.raw); delete me.fig[k] } }

/* ---------- 桌上的東西 ---------- */
const ART=k=>`assets/dorm/${k}.webp`;
const HERS={book:'<img class="bk" src="'+ART("lyric")+'" alt="">',pages:'<img class="pg a" src="'+ART("score")+'" alt=""><img class="pg b" src="'+ART("score")+'" alt=""><img class="pn" src="'+ART("pen")+'" alt="">',album:'<img class="al" src="'+ART("album")+'" alt=""><img class="pn" src="'+ART("pen")+'" alt="">',box:'<img class="bx" src="'+ART("tangerine")+'" alt="">'};
const ink=t=>esc(t).replace(/~~(.+?)~~/g,"<s>$1</s>").replace(/\n/g,"<br>");
const slip=(el,id,t,cls="")=>{ if(!t){ el.innerHTML=""; el.dataset.t=""; return } if(el.dataset.t===t) return; el.dataset.t=t; el.innerHTML=`<p class="hw-${id} ${cls}">${ink(t)}</p>`; if(!RM.matches) el.firstChild.animate([{opacity:0,translate:"0 -14%"},{opacity:1,translate:"0 0"}],{duration:700,easing:"ease-out"}) };

/* 坐了 t 分鐘時是什麼樣子(只看時間,不存檔;自動檢查也用這個) */
window.stayAt=(id,t,{night=true,ill=false}={})=>{ const X=TX[id], o={note:"",things:[],away:false,doze:false,focus:false,card:null}; if(ill) return o;
  for(const [m,s,th] of X.note) if(t>=m){ o.note=s; o.noteAt=m; if(th) o.things.push(th) }
  if(X.away?.some(([a,b])=>t>=a&&t<b)){ o.away=true; o.note=X.awayNote }
  if(id==="ys"&&night&&t>=40&&t<50) o.doze=true;
  if(id==="hy"){ const c=t%30, n=Math.floor(t/30)+1; o.focus=c<25; o.card={n,focus:o.focus,left:(o.focus?25:30)-c} }
  return o };

function table(me,o){ const el=me.el; slip(el.querySelector(".stnote"),me.id,o.note);
  const C=el.querySelector(".stcard"); if(o.card&&me.cardKey!==o.card.n+"|"+o.card.focus){ me.cardKey=o.card.n+"|"+o.card.focus; slip(C,me.id,`${o.card.focus?`第 ${o.card.n} 回`:"休息"}\n到 ${clock(now()+Math.round(o.card.left*6e4))}`) }
  const k=o.things.join(); if(me.things!==k){ me.things=k; const n={}; el.querySelector(".stmine").innerHTML=o.things.map(x=>{ n[x]=(n[x]||0)+1; return `<span class="sm-${x} n${n[x]}"><img src="${ART(x)}" alt="">${x==="mug"?'<i class="ststm"></i><i class="ststm b"></i>':""}</span>` }).join("") } }

/* ---------- 一秒一次:照坐了多久安排 ---------- */
const mins=me=>(now()-me.t0)/6e4, rnd=(a,b)=>a+Math.random()*(b-a);
function step(first){ const me=ME; if(!me||!W) return; const t=now(), T=performance.now(), o=window.stayAt(me.id,mins(me),{night:["evening","night"].includes(me.part),ill:me.ill}), was=me.o||o; me.o=o;
  table(me,o);
  /* 時鐘一分鐘換一次,順便移動一點點(不烙印) */
  const c=clock(t); if(me.ck!==c){ me.ck=c; el(".stclk").textContent=c; el(".stdk time").textContent=c; const n=Math.floor(t/6e4); W.style.setProperty("--jx",[0,1,2,1,0,-1,-2,-1][n%8]+"px"); W.style.setProperty("--jy",[0,1,0,-1][n%4]+"px"); el(".stdk").style.justifyContent=["center","flex-start","center","flex-end"][n%4]; el(".stdk").style.alignItems=["center","flex-end","flex-start"][n%3];
    if(partOf(t)!==me.part){ me.part=partOf(t); backGo(me).catch(err) } }   // 外面的天色跟著真的時間變;人還在原來的房間
  W.classList.toggle("s-calm",T-me.touch>7000); const rest=T-me.touch>18e4; W.classList.toggle("s-rest",rest);
  if(o.away!==was.away||first){ el(".sther").classList.toggle("away",o.away); if(!o.away&&was.away){ show(me,"smile"); me.up=T+4200 } }
  if(o.away) return;
  W.classList.toggle("s-doze",o.doze); if(o.doze){ show(me,"down"); me.up=0; me.next=T+6e4; return }
  if(was.doze){ show(me,"surprise"); me.up=T+1800; me.then="shy"; return }
  if(me.ill) return;
  if(was.focus&&!o.focus){ show(me,"smile"); me.up=T+9000; return }
  if(me.up){ if(T>=me.up){ me.up=0; if(me.then){ show(me,me.then); me.then=""; me.up=T+2600 } else { show(me,"down"); me.next=T+rnd(45,110)*1000*(o.focus?2.4:me.id==="hy"?.4:1) } } return }
  if(T>=me.next){ const r=Math.random(), e=me.id==="hr"&&r<.14?"laugh":me.id==="tr"&&r<.3?"serious":r<.35?"smile":"neutral"; show(me,e); me.up=T+rnd(2600,5200) }
  if(T>=me.move){ me.move=T+rnd(5,9)*6e4; el(".sthp").style.translate=`${rnd(-1.6,1.6).toFixed(2)}cqw ${rnd(0,.7).toFixed(2)}cqw` }
  if(rest&&T>=me.breath&&!RM.matches){ me.breath=T+22000; el(".sthb").animate([{translate:"0 0"},{translate:"0 -.28cqw"},{translate:"0 0"}],{duration:4600,easing:"ease-in-out"}) } }
const el=s=>W.querySelector(s);
every(1000,()=>{ if(ME) step() });

/* ---------- 她說話、看她一眼 ---------- */
let sayT=0; const LASTL={};
const linesOf=(id,k)=>{ const X=TX[id][k], b=bandOf(id); return b==="C"?[...X.C,...X.C,...X.B]:X[b] };
function say(x,narr){ if(!W||!x) return; const s=el(".stsay"); s.innerHTML=narr?`<p class="n">${esc(x)}</p>`:`<p><b>${byId(ME.id).n}</b>${esc(x[0])}</p>`; s.classList.add("on"); clearTimeout(sayT); const me=W; sayT=setTimeout(()=>{ if(W===me) s.classList.remove("on") },2600+String(narr?x:x[0]).length*130) }
function pickL(id,k){ const L=linesOf(id,k), c=L.filter(x=>x[0]!==LASTL[id+k]), x=(c.length?c:L)[Math.floor(Math.random()*(c.length||L.length))]; LASTL[id+k]=x[0]; return x }
function look(){ const me=ME, o=me.o, T=performance.now(); if(!me.cur||o.away) return; if(o.doze){ say("(她睡著了。)",true); return } if(me.ill){ say(TX[me.id].sick); return }
  if(o.focus){ show(me,"neutral"); me.up=T+1500; if(T-(me.said||-1e9)>6e4){ me.said=T; say(TX.hy.hush,true) } return }
  /* 不是每次都說話:隔兩分鐘才會再開口,其他時候只是抬頭笑一下 */
  if(T-(me.said||-1e9)>12e4){ me.said=T; const x=pickL(me.id,"tap"); show(me,x[1]); me.up=T+4800; say(x) } else { show(me,Math.random()<.7?"smile":"neutral"); me.up=T+3000 } }

/* ---------- 進來、離開 ---------- */
const sndBtn=()=>{ const b=el("[data-b=snd]"); b.innerHTML=`${svg(ICO.snd[cfg.snd])}<small>${SND[cfg.snd]}</small>` };
const awBtn=()=>{ const b=el("[data-b=awake]"); b.setAttribute("aria-pressed",cfg.awake); b.innerHTML=`${svg(ICO.awake)}<small>${cfg.awake?"螢幕常亮":"會自動關"}</small>` };
window.stayOpen=async id=>{ if(W||!byId(id)) return; const t=now(), [room,doing,prop]=placeOf(id,t), st=$("#stage"), T=performance.now(), ill=sick(id);
  W=document.createElement("div"); W.className="stay"; W.dataset.m=id; W.setAttribute("role","dialog"); W.setAttribute("aria-label",`${byId(id).n}在旁邊`); W.style.setProperty("--c",byId(id).c);
  const me=ME={id,el:W,room,part:partOf(t),t0:t,w:st.clientWidth,h:st.clientHeight,sit:SIT[bandOf(id)],of:wearOf(id,room),ill,fig:{},light:null,touch:T,next:T+rnd(25,50)*1000,move:T+4e5,breath:T,up:0};
  W.innerHTML=`<div class="stb"></div><div class="sther"><div class="sthp"><div class="sthb"></div></div></div><button class="sthit" aria-label="看看${byId(id).n}"></button>
    <div class="stdesk"><canvas></canvas><div class="sthers">${HERS[prop]||""}${id==="hy"&&!ill?`<img class="mt" src="${ART("metronome")}" alt="">`:""}</div><div class="stmine"></div><div class="stcard"></div><div class="stnote"></div></div>
    <div class="stdimv"></div><div class="stui top"><div class="stt"><time class="stclk"></time><span>${byId(id).n}・${esc(roomN(room))}<br>${esc(doing)}</span></div>
      <div class="stbt"><button data-b="snd" aria-label="聲音"></button><button data-b="dim">${svg(ICO.dim)}<small>調暗</small></button><button data-b="awake" aria-label="螢幕常亮"></button><button data-b="out">${svg(ICO.out)}<small>離開</small></button></div></div>
    ${id==="tr"&&!ill?`<button class="stear stui" aria-pressed="false">${svg(ICO.ear)}<span>借她一邊耳機</span></button>`:""}<div class="stsay" aria-live="polite"></div><div class="stdk" hidden><time></time></div>`;
  W.style.setProperty("--sh",me.sit[0]*byId(id).cm/168); W.style.setProperty("--sy",me.sit[1]+me.sit[0]*(1-byId(id).cm/168)); W.style.setProperty("--ch",me.h+"px");
  st.appendChild(W); setPause("stay",true); sndBtn(); awBtn(); if(cfg.awake) awake(true);
  const here=W; setTimeout(()=>{ if(W===here) st.classList.add("staying") },700);   // 淡入完,底下的地圖就不用畫了
  /* 收起來的按鈕,第一下只是叫出來,不會誤按 */
  W.addEventListener("pointerdown",()=>{ me.calmAt=W.classList.contains("s-calm"); me.touch=performance.now(); W.classList.remove("s-calm","s-rest") },true);
  W.addEventListener("click",e=>{ if(me.calmAt&&e.target.closest(".stui button,.stear")){ me.calmAt=false; e.stopPropagation(); e.preventDefault() } },true);
  el(".sthit").onclick=look; el("[data-b=snd]").onclick=()=>{ cfg.snd={music:"rain",rain:"off",off:"music"}[cfg.snd]; if(me.ear) ear(); keepCfg(); sndBtn() };
  el("[data-b=awake]").onclick=()=>{ cfg.awake=!cfg.awake; keepCfg(); awBtn(); awake(cfg.awake) };
  el("[data-b=dim]").onclick=()=>{ el(".stdk").hidden=false; W.classList.add("s-dark") }; el(".stdk").onclick=()=>{ W.classList.remove("s-dark"); el(".stdk").hidden=true };
  el("[data-b=out]").onclick=()=>leave(); const E=el(".stear"), ear=()=>{ me.ear=!me.ear; E.setAttribute("aria-pressed",me.ear); E.lastChild.textContent=me.ear?"還給她":"借她一邊耳機" }; if(E) E.onclick=ear;
  step(true); try{ await backGo(me); if(W!==here) return; await show(me,ill?"tired":"neutral") }catch(e){ err(e) } if(W!==here) return; W.classList.add("in"); if(!me.cur){ toast2("這個房間現在讀不到,等一下再試"); leave(true); return }
  const h=ill?TX[id].sick:pickL(id,"hi"); await sleep(500); if(W!==here) return; show(me,h[1]); say(h); me.said=performance.now()-6e4; me.up=performance.now()+4600; if(!ill){ await sleep(1200); if(W===here) face(me,"down") } };
function leave(quick){ const me=ME; if(!me) return; if(!quick&&!me.bye&&me.cur&&!me.o?.away&&!me.o?.doze&&!me.ill&&mins(me)>=1){ me.bye=true; W.classList.remove("s-dark"); el(".stdk").hidden=true; const x=pickL(me.id,"bye"); show(me,x[1]); say(x); me.up=performance.now()+1e5; setTimeout(()=>{ if(ME===me) leave(true) },2600); return }   // 再按一次就直接離開
  const e=W; W=ME=null; clearTimeout(sayT); awake(false); $("#stage").classList.remove("staying"); setPause("stay",false); e.classList.add("out");
  setTimeout(()=>{ e.remove(); for(const f of Object.values(me.fig)){ P.free(f.c); P.free(f.raw) } P.free(me.bg); P.free(e.querySelector(".stdesk canvas")); P.drop() },420) }
window.stayBack=()=>{ if(W){ if(W.classList.contains("s-dark")) el(".stdk").click(); else leave(); return true } if(K){ shutPick(); return true } return false };
document.addEventListener("visibilitychange",()=>{ if(!ME||document.hidden) return; if(cfg.awake) awake(true); const me=ME; me.touch=performance.now(); step(); if(me.cur&&!me.ill&&!me.o.away&&!me.o.doze){ show(me,"smile"); me.up=performance.now()+3000 } });
window.addEventListener("resize",()=>{ const me=ME; if(!me) return; clearTimeout(me.rs); me.rs=setTimeout(()=>{ if(ME!==me) return; const s=$("#stage"); if(Math.abs(s.clientHeight-me.h)<2&&Math.abs(s.clientWidth-me.w)<2) return; me.w=s.clientWidth; me.h=s.clientHeight; W.style.setProperty("--ch",me.h+"px"); backGo(me).catch(err) },300) });
document.querySelector("#stayBtn")?.addEventListener("click",()=>window.stayPick());
window.stayState=()=>ME&&{id:ME.id,room:ME.room,part:ME.part,cur:ME.cur,o:ME.o,ear:!!ME.ear,of:ME.of,figs:Object.keys(ME.fig),ready:W.classList.contains("in"),min:mins(ME)};
window.stayTest={wear:id=>wearOf(id,placeOf(id)[0]),skew:ms=>{ OFF+=ms; if(ME) step() },at:(h,m=0)=>{ const d=new Date(); d.setHours(h,m,0,0); OFF=d-Date.now() },rest:()=>{ if(ME){ ME.touch-=2e5; step() } }};   // 自動檢查用:把時鐘往前撥
})();
