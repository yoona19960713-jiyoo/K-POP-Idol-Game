"use strict";
/* =====================================================================
   打歌舞台影片(2026-12-27)
   有些歌的某幾段做了真的舞台影片(人物、舞蹈、燈光、運鏡都在影片裡)。唱到那一段時,
   影片蓋在舞台上播,字幕、節目角標、KEY POINT 仍是遊戲自己的;播完淡回原本的舞台。
   ・清單:assets/stage/list.json = {歌曲代號:[{src,t0,t1,look,y}]};t0~t1 是歌曲的秒數,影片第 0 秒對到 t0。src 是檔名,也可以是完整的 https 網址。
   ・影片裡的衣服是固定的:五個人都穿 look 那一套,而且是「舞台」視角才播。其他情況維持原本的舞台。
   ・影片沒有聲音,跟著歌走:差一點點不動、差多了稍微調速度、差很多才跳。
   ・載入失敗、裝置播不動時,這一場就不再用影片,不影響原本的舞台。
   ===================================================================== */
(()=>{
const FADE=.28;            // 秒:淡入淡出(要和 index.html 的 .sp2-film 一樣)
const LEAD=4;              // 秒:提早多久把第一格準備好
const SRC=/^(https:\/\/[\w./%-]+\/)?[\w-]+\.mp4$/;   // 檔名(放在 assets/stage/)或完整的 https 網址
let LIST=null;
const list=()=>LIST||(LIST=fetch("assets/stage/list.json",{cache:"no-cache"}).then(r=>r.ok?r.json():{}).catch(()=>{ LIST=null; return {} }));

/* 這首歌、這五套衣服,可以播哪幾段 */
async function clipsOf(T,looks,ids){ const L=(await list())[T.id]; return Array.isArray(L)?L.filter(c=>c&&c.t1>c.t0&&SRC.test(c.src)&&ids.every(id=>looks[id]?.code===c.look)):[] }

/* host:放影片的格子;onCover(true/false):影片完全蓋住舞台時,原本的舞台可以先不畫;
   again():暫停時沒有每一幀,影片準備好或淡入完成要請舞台再畫一次 */
function make(host,clips,{onCover,again}){
  let cur=null, dead=false, covered=false;
  const cover=on=>{ if(on!==covered){ covered=on; onCover(on) } };
  const drop=()=>{ if(!cur) return; const {v,tm}=cur; cur=null; clearTimeout(tm); v.onerror=v.onseeked=v.onloadeddata=null; v.pause(); v.removeAttribute("src"); v.load(); v.remove(); cover(false) };
  const fail=(why,e)=>{ if(dead) return; dead=true; drop(); window.logErr?.("舞台影片",e||new Error(why)) };
  const load=c=>{ drop(); const v=document.createElement("video"); v.className="sp2-film"; v.muted=true; v.defaultMuted=true; v.playsInline=true; v.preload="auto"; v.setAttribute("aria-hidden","true");
    v.onerror=()=>fail("影片載入失敗:"+c.src); v.onseeked=v.onloadeddata=()=>again(); v.src=c.src.startsWith("https:")?c.src:"assets/stage/"+c.src; host.appendChild(v); cur={c,v,on:false,tm:0,g:0} };
  /* 手機的音樂時間是一跳一跳的,差距要先平均再看;影片放得穩比分秒不差重要,換速度本身就會頓一下,差超過 0.07 秒才換 */
  const rate=(v,r)=>{ if(v.playbackRate!==r) v.playbackRate=r };
  /* 淡入完成才蓋住舞台;淡出一開始就要把舞台放回來 */
  const show=on=>{ if(!cur||cur.on===on) return; cur.on=on; cur.v.classList.toggle("on",on); clearTimeout(cur.tm); const me=cur;
    if(on) cur.tm=setTimeout(()=>{ if(cur===me) cover(true) },FADE*1000+40); else { cover(false); cur.tm=setTimeout(()=>{ if(cur===me&&!me.on) me.v.pause() },FADE*1000+40) } };
  /* 每一幀呼叫:t 歌曲秒數、playing 正在播、ok 這個視角要不要影片 */
  const tick=(t,playing,ok)=>{ if(dead) return;
    const c=clips.find(x=>t>=x.t0-LEAD&&t<x.t1); if(!c){ if(cur?.on) show(false); else if(cur&&performance.now()-cur.last>1000) drop(); return }
    if(cur?.c!==c) load(c); cur.last=performance.now(); if(!ok){ show(false); return }
    const v=cur.v, inside=t>=c.t0, end=t>=c.t1-FADE; if(v.readyState<1) return;
    const want=Math.min(Math.max(0,t-c.t0),(v.duration||1e9)-.02), gap=want-v.currentTime;
    if(playing&&inside){ if(v.paused&&!v.ended) v.play().catch(()=>{});
      if(!v.seeking){ if(Math.abs(gap)>.35){ v.currentTime=want; cur.g=0; rate(v,1) }
        else { cur.g+=(gap-cur.g)*.06; const g=Math.abs(cur.g); if(g>.07) rate(v,cur.g>0?1.04:.96); else if(g<.02) rate(v,1) } } }
    else { if(!v.paused) v.pause(); if(!v.seeking&&Math.abs(gap)>.03) v.currentTime=want }
    if(end||!inside) show(false);
    else if(!cur.on&&v.readyState>=2&&!v.seeking&&Math.abs(gap)<.25) show(true) };   // 畫面真的好了、時間也對了才淡入
  return {tick,end:drop,state:()=>({dead,covered,on:!!cur?.on,src:cur?.c.src||"",t0:cur?.c.t0,v:cur?.v||null})} }

/* 這首歌的影片要穿哪一套(待機室的說明用,stage.js):清單還沒讀到先回 null,讀好時叫一次 done;沒有影片是 "" */
let WANT=null;
const lookOf=(T,done)=>{ if(WANT) return WANT[T?.id]||""; list().then(L=>{ if(!LIST) return; WANT=Object.fromEntries(Object.entries(L).map(([k,a])=>[k,(Array.isArray(a)?a.find(c=>c&&c.t1>c.t0&&SRC.test(c.src))?.look:"")||""])); done?.() }); return null };

window.StageFilm={clipsOf,make,lookOf};
})();
