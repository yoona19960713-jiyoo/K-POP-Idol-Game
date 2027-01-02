"use strict";
/* =====================================================================
   手機「音樂」(2026-12-31,使用者選的三項之一:手機音樂與影片重看)
   ・音樂:聽她們的歌(有定案音檔的);每個地方的背景音樂可以自己換一首(原本的曲子或她們的歌),沒換的照舊。
   ・影片:MV、打歌舞台、成為戀人的短動畫,隨時重看。只是入口,播放都用原本的(mvplay.js、stageplay.js、loverfilm.js)。
   ・不花行動、不加分;收起手機就停止播放。想讓一首歌一直放著,就設成那個地方的背景音樂。
   資料:S.bgmSel={地方代號:"song:歌曲代號" 或 背景音樂的檔名}。audio.js 換場景時問 bgmPick(場景)
   ===================================================================== */
(()=>{
/* 可以換的地方(標題、事件、回憶、演唱會照舊)。宿舍分白天和晚上 */
const PLACES=[["dawn","清晨的街上"],["map_day","白天的街上"],["map_night","晚上的街上"],["dorm","宿舍的白天"],["dorm_night","宿舍的晚上"],["practice","練習室"],["recording","錄音室"],["office","企劃室和辦公室"],["wardrobe","造型室"],["outside","外出的地方"],["stage","打歌待機室"]];
const BGM_N={title:"主畫面",dawn:"清晨",map_day:"白天的街",map_night:"晚上的街",dorm:"宿舍",dorm_night:"宿舍的晚上",practice:"練習室",recording:"錄音室",office:"辦公室",wardrobe:"造型室",outside:"外出",event:"大日子",memory:"回憶",stage:"待機室",concert:"演唱會"};
const POSTER={mv:{tmvdsymiw0:"assets/mv/tmvdsymiw0_p.webp",tmvdsymiw1:"assets/mv/tmvdsymiw1_p.webp"},stage:{tmvdsymiw0:"assets/stage/chase_p.webp"}};
const I={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M8 5.4v13.2l10.6-6.6z"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 5.6v12.8M15.4 5.6v12.8"/></svg>',next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5l6.5 6.5-6.5 6.5"/></svg>',ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.6 4.6L19 7.4"/></svg>',lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.6" y="10.6" width="12.8" height="9" rx="2"/><path d="M8.4 10.6V8.2a3.6 3.6 0 0 1 7.2 0v2.4"/></svg>'};
/* ---------- 歌 ---------- */
const albums=()=>{ try{ return (window.SONGS_API?.albums?.()||[]).slice().reverse() }catch(e){ return [] } };
const track=id=>window.SONGS_API?.track?.(id)||null, has=T=>!!window.songHasAudio?.(T), nameOf=T=>T?.name||"未命名";
const out=A=>(S.promoHist||[]).length>=A.n;   // 已經發行
let BGMS=[]; fetch("assets/bgm/list.json",{cache:"no-store"}).then(r=>r.ok?r.json():{}).then(j=>{ BGMS=Object.entries(j||{}).flatMap(([k,L])=>(L||[]).map((f,i)=>({v:f,n:(BGM_N[k]||k)+(L.length>1?` ${i+1}`:"")}))) }).catch(()=>{});
const labelOf=v=>{ if(!v) return "照原本"; if(v.startsWith("song:")){ const T=track(v.slice(5)); return T?`〈${nameOf(T)}〉`:"照原本" } return BGMS.find(b=>b.v===v)?.n||"照原本" };
/* ---------- 背景音樂:audio.js 每秒問一次,要馬上回答,所以歌的網址先查好 ---------- */
const URLS={}, WAIT={}, BAD={};
const keyOf=k=>k==="dorm"&&window.bgmDark?.()?"dorm_night":k;
window.bgmPick=k=>{ const v=typeof S!=="undefined"&&S?.bgmSel?.[keyOf(k)]; if(!v) return ""; if(!v.startsWith("song:")) return BGMS.some(b=>b.v===v)?v:"";
  if(BAD[v]>Date.now()) return ""; if(URLS[v]) return URLS[v];
  const T=track(v.slice(5)); if(T&&has(T)&&!WAIT[v]) WAIT[v]=window.songAudioURL(T).then(u=>{ if(u) URLS[v]=u }).catch(()=>{}).finally(()=>{ delete WAIT[v] }); return "" };
window.bgmPickBad=u=>{ for(const [v,x] of Object.entries(URLS)) if(x===u) BAD[v]=Date.now()+6e4 };   // 讀不到:一分鐘內先用原本的
/* ---------- 播放(手機開著的時候) ---------- */
let AU=null, NOW=null, PLAY=false, raf=0;
const vol=()=>{ let c={}; try{ c=JSON.parse(localStorage.getItem("kpopGame.audio")||"{}") }catch(e){} const g=v=>(Math.max(0,Math.min(100,v))/100)**2; return g(c.master??90)*g(c.music??70) };
const stop=()=>{ NOW=null; PLAY=false; cancelAnimationFrame(raf); if(AU){ AU.pause(); AU.removeAttribute("src"); AU.load() } };
window.musicBoxStop=stop; window.musicBoxOn=()=>PLAY;
async function play(v){ if(NOW===v&&AU){ if(PLAY){ AU.pause(); PLAY=false } else { PLAY=true; AU.play().catch(()=>{ PLAY=false; paint() }) } paint(); return }   // 暫停時進度條不再每一格重算(paint 會畫一次)
  const song=v.startsWith("song:"), T=song?track(v.slice(5)):null; NOW=v; PLAY=true; paint();
  const u=song?(URLS[v]||await window.songAudioURL(T).catch(()=>null)):"assets/bgm/"+v; if(NOW!==v) return; if(!u){ stop(); paint(); toast2("這首歌現在讀不到"); return } if(song) URLS[v]=u;
  if(!AU){ AU=new Audio(); AU.preload="auto"; AU.onended=()=>{ const n=nextSong(); PLAY=false; if(n) play(n); else paint() }; AU.onerror=()=>{ if(!AU.getAttribute("src")) return; stop(); paint(); toast2("這首歌現在讀不到") } }
  AU.volume=vol(); AU.src=u; AU.play().catch(()=>{ if(NOW===v){ PLAY=false; paint() } }); cancelAnimationFrame(raf); tick() }
const nextSong=()=>{ if(!NOW?.startsWith("song:")) return null; const id=NOW.slice(5), A=albums().find(a=>a.tracks.some(t=>t.id===id)), L=(A?.tracks||[]).filter(has), i=L.findIndex(t=>t.id===id); return L[i+1]?"song:"+L[i+1].id:null };
const tick=()=>{ cancelAnimationFrame(raf); raf=PLAY?requestAnimationFrame(tick):0; const b=document.querySelector("#muBar"); if(b&&AU?.duration) b.style.transform=`scaleX(${(AU.currentTime/AU.duration).toFixed(4)})` };
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&PLAY&&AU){ AU.pause(); PLAY=false; paint() } });
/* ---------- 畫面 ---------- */
let TAB="song", SUB=null, HOST=null, HOME=null, STAGE_LOOK={}, FILE={};
const PALS=[["#8E1C3C","#2A0A18"],["#3E4F8C","#121833"],["#8A5A2E","#2B1A0C"],["#2F6B57","#0D211A"],["#6B3F7E","#1F1028"]];
/* 專輯封面:做過五人封面就用那張(cover.js),還沒做的是一片素色的唱片 */
const art=(A,cls="")=>{ const u=A&&window.coverURL?.(A.n), p=PALS[((A?.n||1)-1)%PALS.length]; return u?`<span class="muart ${cls}" style="background-image:url(${u})"></span>`:`<span class="muart cd ${cls}" style="--a:${p[0]};--b:${p[1]}"><i></i></span>` };
const albOf=id=>albums().find(a=>a.tracks.some(t=>t.id===id));
const nowBar=()=>{ if(!NOW) return ""; const song=NOW.startsWith("song:"), A=song?albOf(NOW.slice(5)):null;
  return `<div class="munow"><i class="mub"><u id="muBar"></u></i>${song?art(A,"sm"):`<span class="muart cd sm" style="--a:#7A6A86;--b:#2A2233"><i></i></span>`}<b>${esc(labelOf(NOW).replace(/[〈〉]/g,""))}</b>
    ${song&&!SUB?`<button class="muset" data-setbg="${esc(NOW)}">設成背景</button>`:""}<button class="mupp" data-play="${esc(NOW)}" aria-label="${PLAY?"暫停":"播放"}">${PLAY?I.pause:I.play}</button></div>` };
function songs(){ const L=albums(), any=L.some(A=>A.tracks.some(has));
  return `${L.map(A=>{ const T=A.tracks.filter(t=>has(t)||out(A)); if(!T.length&&out(A)) return ""; const n=window.albumName?.("a"+A.n)||A.name||"", mk=!!window.coverOpen, cv=window.coverHas?.(A.n);
      return `<section class="mualb"><div class="muh"><button class="mucv" data-cover="${A.n}" ${mk?"":"disabled"} aria-label="${cv?"看封面":"做封面"}">${art(A)}</button><div><b>${esc(n.replace(/〈.*$/,""))}</b><span>${esc(A.name||"還沒取名")}</span>${mk||out(A)?`<p class="mulks">${mk?`<button class="mulk" data-cover="${A.n}">${cv?"看封面":"做五人封面"}</button>`:""}${out(A)&&window.creditsHTML?`<button class="mulk" data-cred="${A.n}">製作名單</button>`:""}</p>`:""}</div></div>
        ${T.map(t=>{ const on=NOW==="song:"+t.id, ok=has(t); return `<button class="murow${on?" on":""}" ${ok?`data-play="song:${esc(t.id)}"`:"disabled"}><span class="ic">${on&&PLAY?I.pause:I.play}</span><b>${esc(nameOf(t))}</b><small>${ok?t.id===A.title?"主打":"":"還沒有音檔"}</small></button>` }).join("")}</section>` }).join("")}${any?"":`<p class="pempty">歌錄好以後,會放在這裡。</p>`}
    <h4>背景音樂</h4><div class="mulist">${PLACES.map(([k,n])=>{ const v=S.bgmSel?.[k]; return `<button class="mupl${v?" set":""}" data-place="${k}"><b>${n}</b><small>${esc(labelOf(v))}</small>${I.next}</button>` }).join("")}</div>` }
function pickBg(){ const [,n]=PLACES.find(p=>p[0]===SUB.k), cur=S.bgmSel?.[SUB.k]||"", row=(v,t,s)=>`<button class="murow pk${cur===v?" on":""}" data-pick="${esc(v)}" aria-pressed="${cur===v}"><span class="ic">${cur===v?I.ok:""}</span><b>${esc(t)}</b><small>${s||""}</small></button>`;
  const L=albums().flatMap(A=>A.tracks.filter(has));
  return `<p class="mutip">點一首就換上,同時放給你聽。</p>${row("","照原本","")}${L.length?`<h4>她們的歌</h4>${L.map(T=>row("song:"+T.id,nameOf(T))).join("")}`:""}<h4>原本的曲子</h4>${BGMS.filter(b=>!/^(event|concert)/.test(b.v)).map(b=>row(b.v,b.n)).join("")}` }
function setBg(){ return `<p class="mutip">${esc(labelOf(SUB.v))}要放在哪些地方?可以選好幾個。</p>${PLACES.map(([k,n])=>{ const on=S.bgmSel?.[k]===SUB.v; return `<button class="murow pk${on?" on":""}" data-at="${k}" aria-pressed="${on}"><span class="ic">${on?I.ok:""}</span><b>${n}</b><small>${on?"":esc(S.bgmSel?.[k]?labelOf(S.bgmSel[k]):"")}</small></button>` }).join("")}` }
function films(){ const L=albums().flatMap(A=>A.tracks.filter(t=>!t.inst&&has(t)).map(t=>({A,t}))), card=(attr,img,t,s)=>`<button class="muvid" ${attr}><span class="th" style="background-image:url(${img})"><i>${I.play}</i></span><b>${esc(t)}</b>${s?`<small>${esc(s)}</small>`:""}</button>`;
  const lov=M.filter(m=>window.loverFilmHas?.(m.id)), got=lov.filter(m=>S.cg?.[m.id]?.["戀人"]!=null), soon=A=>out(A)?"":"・還沒公開";
  return `${L.length?`<h4>MV</h4><div class="muvs">${L.map(({A,t})=>card(`data-mv="${esc(t.id)}"`,POSTER.mv[t.id]||"assets/bg/ev_showcase.webp",nameOf(t),((FILE[t.id]?"":"・動態 MV")+soon(A)).slice(1))).join("")}</div>
    <h4>打歌舞台</h4><div class="muvs">${L.map(({A,t})=>card(`data-stage="${esc(t.id)}"`,STAGE_LOOK[t.id]?POSTER.stage[t.id]||"assets/bg/ev_stage.webp":"assets/bg/ev_stage.webp",nameOf(t),(STAGE_LOOK[t.id]?"整首舞台影片":out(A)?"舞台":"彩排")+soon(A))).join("")}</div>`:""}
    <h4>短動畫</h4>${got.length?`<div class="muvs">${got.map(m=>card(`data-film="${m.id}"`,`assets/cg/film_${m.id}_a.webp`,window.loverFilmScript(m.id).shots.at(-1).title.big,m.n)).join("")}</div>`:""}${got.length<lov.length?`<p class="mulock">${I.lock}成為戀人的那一天,短動畫會收在這裡。</p>`:""}` }
/* 有 MV 檔案的、有整首舞台影片而且衣櫃裡有那一套的:先查好再寫在卡片上 */
let PROBED=""; async function probe(){ const L=albums().flatMap(A=>A.tracks).filter(t=>!t.inst&&has(t)), k=L.map(t=>t.id).join()+Object.keys(ITEMS||{}).length; if(k===PROBED) return; PROBED=k;
  for(const t of L){ FILE[t.id]=!!await window.mvFileOf?.(t); const F=window.StageFilm?.lookOf, c=F?await new Promise(ok=>{ const v=F(t,()=>ok(F(t))); if(v!=null) ok(v); else setTimeout(()=>ok(""),4000) }):"";   // 影片清單第一次問時還沒讀到
     STAGE_LOOK[t.id]=c&&ITEMS?.[c]&&!ITEMS[c].deleted?c:"" } if(TAB==="film"&&!SUB) paint() }
function paint(){ const B=HOST; if(!B?.isConnected||!B.classList.contains("app-music")) return; const key=TAB+(SUB?.t||"")+(SUB?.k||""), old=B.querySelector(".pscroll"), y=B.dataset.mk===key?old?.scrollTop||0:0;
  if(SUB?.from!=null&&B.dataset.mk!==key) SUB.y=old?.scrollTop||0;
  const back=B._y; B._y=0; B.dataset.mk=key;
  B.innerHTML=`<div class="phead"><button class="pback" data-back aria-label="返回">‹</button><b>${SUB?.t==="pick"?PLACES.find(p=>p[0]===SUB.k)[1]:SUB?.t==="at"?"設成背景音樂":SUB?.t==="cred"?"製作名單":"音樂"}</b><span></span></div>
    ${SUB?"":`<div class="mutabs" role="tablist"><button role="tab" aria-selected="${TAB==="song"}" data-tab="song">音樂</button><button role="tab" aria-selected="${TAB==="film"}" data-tab="film">影片</button></div>`}
    <div class="pscroll muscroll">${SUB?.t==="pick"?pickBg():SUB?.t==="at"?setBg():SUB?.t==="cred"?window.creditsHTML(albums().find(a=>a.n===SUB.k)):TAB==="film"?films():songs()}</div>${nowBar()}`;
  B.querySelector(".pscroll").scrollTop=back||y; wire(B); tick() }
function setSel(k,v){ const o=S.bgmSel=S.bgmSel||{}; if(v) o[k]=v; else delete o[k]; save() }
const over=f=>{ stop(); paint(); f() };   // 看影片前先停掉手機的音樂
function wire(B){ const all=(s,f)=>B.querySelectorAll(s).forEach(b=>b.onclick=()=>f(b.dataset,b));
  B.querySelector("[data-back]").onclick=()=>{ if(SUB){ const y=SUB.y; SUB=null; B._y=y; paint() } else HOME() };
  all("[data-tab]",d=>{ TAB=d.tab; paint(); if(TAB==="film") probe() }); all("[data-play]",d=>play(d.play));
  all("[data-cred]",d=>{ SUB={t:"cred",k:+d.cred,from:1}; paint() }); all("[data-place]",d=>{ SUB={t:"pick",k:d.place,from:1}; paint() }); all("[data-setbg]",d=>{ SUB={t:"at",v:d.setbg,from:1}; paint() });
  all("[data-pick]",d=>{ setSel(SUB.k,d.pick); if(d.pick){ if(NOW!==d.pick||!PLAY) play(d.pick); else paint() } else { stop(); paint() } });
  all("[data-at]",d=>{ setSel(d.at,S.bgmSel?.[d.at]===SUB.v?"":SUB.v); paint() });
  all("[data-cover]",d=>over(()=>window.coverOpen(+d.cover,paint)));
  all("[data-mv]",d=>over(()=>window.openMV?.(track(d.mv))));
  all("[data-stage]",d=>over(()=>{ const c=STAGE_LOOK[d.stage]; window.openStagePlay?.(track(d.stage),{note:"手機重看",...(c?{looks:Object.fromEntries(M.map(m=>[m.id,c]))}:{})}) }));
  all("[data-film]",d=>over(()=>window.loverFilm?.(d.film))) }
window.musicHTML=()=>""; window.musicBind=(B,home)=>{ HOST=B; HOME=home; paint(); if(TAB==="film") probe() };
window.musicBoxOpen=()=>{ TAB="song"; SUB=null };
window.musicBoxPaint=()=>paint();
window.MUSICBOX={PLACES,labelOf,now:()=>({v:NOW,on:PLAY,t:AU?.currentTime||0,src:AU?.src||""}),stage:STAGE_LOOK};   // 測試用
})();
