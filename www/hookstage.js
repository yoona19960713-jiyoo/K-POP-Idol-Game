"use strict";
/* =====================================================================
   副歌高光舞台(2027-01-02,使用者同意「先做一首給我看」)
   還沒有完整音檔的歌,舞台以前整首沒有聲音。現在唱到副歌時放真的歌聲,前後是同一首歌的伴奏,
   畫面切成特寫、兩人、五人、全景,配大字歌詞、場燈和粉絲的喊聲,唱完接結尾鏡頭。歌的設定在 hookstage_songs.js。
   ・只管演出,不碰分數。這首歌有了完整音檔就完全不介入(of 回傳 null)。
   ・精華版:只演最後一次副歌(前面最多 16 秒)。整首:每次副歌都唱,其他段落放伴奏。
   ・聲音檔讀不到:回到以前的樣子(無聲的時間軸),不影響打歌。
   ・只有「舞台」視角有特寫;俯視、直拍只聽得到歌聲、看得到字幕。
   效能(A55):特寫的圖開場時先畫好(只畫上半身);播放時只改 transform 和 opacity;特寫蓋滿時後面的舞台不畫。
   ===================================================================== */
(()=>{
const IDS=["ys","tr","hy","he","hr"], cl=(v,a,b)=>Math.max(a,Math.min(b,v)), ez=x=>1-Math.pow(1-cl(x,0,1),3), DIR="assets/stage/hook/";
const of=T=>T&&!T.inst&&!window.songHasAudio?.(T)&&window.HOOK_SONGS?.[T.work||T.demo]||null;
/* 每次副歌:t0~t1 是歌曲的秒數,f0 是從聲音檔第幾秒開始放,a 是副歌那一段的開頭 */
function wins(H,L,seg){ const ch=L.secs.filter(s=>s.chorus), out=[]; if(!ch.length) return out;
  const add=(s,lead,f)=>out.push({si:s.si,a:s.t0,f0:f,t0:s.t0-(H.a-f),t1:s.t0+H.end-H.a});
  if(seg){ const s=ch.find(s=>s.t0>=seg[0]-.01&&s.t0<seg[1])||ch.at(-1); add(s,0,cl(H.a-(s.t0-seg[0]),0,H.a)); return out }
  let end=0; ch.forEach((s,i)=>{ if(s.t0<end-.01) return; const room=s.t0-end; add(s,room,H.in.find(f=>H.a-f<=room+.01)??H.a); const w=out.at(-1), nx=ch[i+1]; if(nx&&w.t1>nx.t0) w.t1=nx.t0; end=w.t1 }); return out }
/* 精華版的範圍:最後一次副歌 */
const segs=(H,L)=>{ const ch=L.secs.filter(s=>s.chorus), z=ch.find(s=>/最後/.test(s.n))||ch.at(-1); if(!z) return null; const f=H.in.find(f=>H.a-f<=z.t0+.01)??H.a; return [[z.t0-(H.a-f),z.t0+H.end-H.a]] };

/* ---------- 聲音:介面和 <audio> 一樣,stageplay.js 不用分兩種 ---------- */
const CACHE={};
async function load(H){ const c=window.audioCtx?.()?.ctx; if(!c) return null; if(CACHE.k===H.src) return CACHE.b; const r=await fetch(DIR+H.src); if(!r.ok) throw new Error("副歌聲音讀不到:"+H.src);
  const b=await c.decodeAudioData(await r.arrayBuffer()); CACHE.k=H.src; CACHE.b=b; return b }
/* 音量照「音樂」的滑桿走;預設值(總音量 90、音樂 70)時是原音量,和有完整音檔的歌差不多大聲 */
const vol=()=>{ let c={}; try{ c=JSON.parse(localStorage.getItem("kpopGame.audio")||"{}") }catch(e){} const g=v=>(cl(+v||0,0,100)/100)**2; return Math.min(1,g(c.master??90)*g(c.music??70)/(.81*.49)) };
function player(H,buf,W,total){ const c=window.audioCtx().ctx, out=c.createGain(); out.gain.value=vol(); out.connect(c.destination);
  let pos=0, p0=0, on=false, N=[], ref=null, chk=0, rdy=null; const cur=()=>on?pos+(performance.now()-p0)/1000:pos;
  const kill=(s=.05)=>{ const t=c.currentTime; for(const [n,g] of N){ try{ g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0,t,s/3); n.stop(t+s*2) }catch(e){} } N=[]; ref=null };
  /* 放一段:at 歌曲第幾秒開始、off 檔案第幾秒、len 長度、fi/fo 淡入淡出 */
  const put=(now,T0,at,off,len,fi,fo,loop)=>{ const skip=Math.max(0,T0-at); if(skip>=len-.02) return; const n=c.createBufferSource(), g=c.createGain(), t=now+Math.max(0,at-T0), end=t+len-skip; n.buffer=buf; n.connect(g); g.connect(out);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(1,t+(skip?.03:fi)); if(fo){ g.gain.setValueAtTime(1,Math.max(t+(skip?.03:fi),end-fo)); g.gain.linearRampToValueAtTime(0,end) }
    if(loop){ n.loop=true; n.loopStart=H.bed[0]; n.loopEnd=H.bed[0]+H.bed[1]; const m=H.bed[1]; n.start(t,H.bed[0]+(((off+skip)%m)+m)%m) } else n.start(t,off+skip); n.stop(end+.05); N.push([n,g]) };
  const run=()=>{ kill(.03); const lat=cl(c.outputLatency||0,0,.25), now=c.currentTime+.04, T0=cur()+.04+lat; ref=[now,T0]; let e=0;
    for(const w of W){ if(w.t0-e>.05) put(now,T0,e,e-w.a,w.t0-e+.02,.3,w.f0?.03:.3,true); const full=w.t1>=w.a+H.end-H.a-.05; put(now,T0,w.t0,w.f0,w.t1-w.t0+(full?2.4:.02),.02,full?0:.1); e=w.t1 }
    if(total-e>.1) put(now,T0,e,e-(W.at(-1)?.a||0),total-e,.6,Math.min(2.5,total-e),true) };
  return {hook:true,get readyState(){ return 0 },get currentTime(){ const t=cur(), n=performance.now(); if(on&&n-chk>400){ chk=n; if(c.state==="running"){ const d=ref&&ref[1]+(c.currentTime-ref[0])-cl(c.outputLatency||0,0,.25)-t; if(d==null||Math.abs(d)>.08) run() } else if(c.state==="suspended") c.resume?.().catch?.(()=>{}) } return t },
    set currentTime(t){ pos=t; p0=performance.now(); if(on) run() },
    play(){ if(!on){ on=true; p0=performance.now(); out.gain.value=vol(); c.resume?.().catch?.(()=>{}); run() } return Promise.resolve() },
    /* 唱到最後一拍才停的:殘響留著,和結尾鏡頭接在一起;再叫一次(關掉舞台)就真的停 */
    pause(){ const t=cur(), tail=on&&W.some(w=>Math.abs(w.t1-t)<.3); pos=t; if(on||N.length) tail?setTimeout(kill,2600):kill(.12); on=false },
    addEventListener(_,f){ rdy=f }, ready(){ rdy?.(); rdy=null }, state:()=>({on,nodes:N.length,ctx:c.state,vol:out.gain.value}) } }

/* ---------- 畫面 ---------- */
const mk=(w,h)=>{ const c=document.createElement("canvas"); c.width=Math.round(w); c.height=Math.round(h); return c };
const div=(c,h="")=>{ const d=document.createElement("div"); d.className=c; d.innerHTML=h; return d };
/* 特寫用的上半身:裁上面四成多,打上兩邊的舞台光,下面暗下去 */
function bust(img,col,c2,px){ const iw=img.naturalWidth, ih=img.naturalHeight, ch=ih*.43, k=Math.min(1,px/ch), P=34*k, w=iw*k, h=ch*k, c=mk(w+P*2,h+P), x=c.getContext("2d");
  x.shadowColor=col; x.shadowBlur=30*k; x.drawImage(img,0,0,iw,ch,P,P,w,h); x.shadowBlur=0; x.shadowColor="transparent"; x.globalCompositeOperation="source-atop";
  const g=(x0,y0,x1,y1,...s)=>{ const q=x.createLinearGradient(x0,y0,x1,y1); s.forEach(([o,f])=>q.addColorStop(o,f)); x.fillStyle=q; x.fillRect(0,0,c.width,c.height) }, hex=(h,a)=>h+Math.round(a*255).toString(16).padStart(2,"0");
  g(0,0,c.width*.34,c.height*.12,[0,hex(col,.5)],[1,hex(col,0)]); g(c.width,0,c.width*.62,c.height*.14,[0,hex(c2,.46)],[1,hex(c2,0)]); g(0,c.height*.3,0,c.height,[0,"#12081c00"],[1,"#12081c9c"]); return c }
/* 一道光:先畫成小圖(邊緣是糊的),播放時只轉它;模糊的背景也先畫好,手機不用每一格重算 */
function beam(col){ const c=mk(96,320), x=c.getContext("2d"), g=x.createLinearGradient(0,0,0,320); g.addColorStop(0,"#ffffffb0"); g.addColorStop(.2,col+"70"); g.addColorStop(.92,col+"00"); x.filter="blur(4px)"; x.fillStyle=g; x.beginPath(); x.moveTo(44,-6); x.lineTo(52,-6); x.lineTo(88,326); x.lineTo(8,326); x.fill(); return c }
function soft(im,W,H,dark){ const c=mk(W/2,H/2), x=c.getContext("2d"); x.filter=`blur(3px) saturate(1.15) brightness(${dark?.14:.56})`; const k=Math.max(c.width/im.naturalWidth,c.height/im.naturalHeight), w=im.naturalWidth*k, h=im.naturalHeight*k; x.drawImage(im,(c.width-w)/2,(c.height-h)*.26,w,h); return c }
/* 前面的觀眾:一排頭和手燈,兩層交錯上下動 */
function crowd(W,H,col,stick,seed,k){ const c=mk(W*k,H*k), x=c.getContext("2d"); x.scale(k,k); let s=seed; const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=-8;i<W+20;i+=26+r()*16){ const y=H*(.5+r()*.16), lx=i+13*(r()<.5?-1:1), ly=y-20-r()*16; if(stick){ const h=34+r()*8, w=h*stick.naturalWidth/stick.naturalHeight; x.save(); x.translate(lx,ly); x.rotate((r()-.5)*.5); x.shadowColor=col; x.shadowBlur=14; x.drawImage(stick,-w/2,-h*.55,w,h); x.restore() }
      else { x.save(); x.translate(lx,ly); x.rotate((r()-.5)*.5); x.strokeStyle=col; x.lineWidth=4; x.lineCap="round"; x.shadowColor=col; x.shadowBlur=12; x.beginPath(); x.moveTo(0,7); x.lineTo(0,-9); x.stroke(); x.strokeStyle="#ffffffd0"; x.lineWidth=1.6; x.shadowBlur=0; x.stroke(); x.restore() }
    x.fillStyle="#08040e"; x.beginPath(); x.ellipse(lx,ly+20,3.2,16,0,0,7); x.fill(); x.beginPath(); x.ellipse(i,y+12,10+r()*2,12+r()*2,0,0,7); x.fill(); x.beginPath(); x.ellipse(i,y+36,20,18,0,0,7); x.fill() } return c }

async function view(el,host,{H,L,W,img,memOf,size}){ const still=matchMedia("(prefers-reduced-motion:reduce)").matches, [w0,h0]=size(), dpr=Math.min(3,devicePixelRatio||1);
  /* 誰唱哪一句:照錄音室的分配;休息、沒分到的由唱最多的人補 */
  const by={}; L.ev.forEach(e=>e.who.forEach(i=>by[i]=(by[i]||0)+e.t1-e.t0)); const most=[...IDS].sort((a,b)=>(by[b]||0)-(by[a]||0));
  const who=(w,k)=>{ if(k==="*") return [...IDS]; const C=L.ev.filter(e=>e.si===w.si), P=L.ev.filter(e=>e.si===w.si-1); const one=q=>{ const e=q==="k"?C.find(e=>e.k)||L.ev.find(e=>e.k):q[0]==="p"?P[Math.min(+q[1],P.length-1)]:C[Math.min(+q[1],C.length-1)]; return e?.who?.length?e.who:[most[0]] }; return k.split(" ").length>1?k.split(" ").map(q=>one(q)[0]):one(k) };
  const TL=W.map(w=>{ const G=f=>w.a+f-H.a, cuts=[]; let last=null; H.cuts.forEach(([f,k,p,e,m],i)=>{ let P=p?who(w,p):[]; if(k==="solo"){ P=[P.find(x=>x!==last)||P[0]]; last=P[0] } else last=null; if(k==="duo"&&P[0]===P[1]) P[1]=most.find(x=>x!==P[0]); cuts.push({t0:G(f),t1:G(H.cuts[i+1]?.[0]??H.end),k,P,e,m,i}) });
    return {w,cuts,lines:H.lines.map(([a,b,ko,zh,p])=>({t0:G(a),t1:G(b),ko,zh,who:who(w,p),k:p==="k"})),drop:H.drop.map(G),dark:G(H.dark)} });
  /* 要用的特寫圖先畫好(同一個人同一個表情只畫一次) */
  const need={}; TL.forEach(x=>x.cuts.forEach(c=>c.P.forEach(id=>{ if(c.k!=="wide") need[id+"|"+c.e]=[id,c.e] }))); const B={}, src={};
  await Promise.all(Object.entries(need).map(async([k,[id,e]])=>{ try{ src[k]=await img(id,e) }catch(x){ window.logErr?.("副歌特寫",x) } }));
  const draw=(k,px)=>{ const [id]=need[k], im=src[k]||Object.entries(src).find(([q])=>q.startsWith(id))?.[1]; return im?bust(im,memOf(id).c,H.c2,px):mk(4,4) };
  const back=div("hk-back",'<i class="bg"></i><i class="halo"></i><i class="bk"></i><i class="cone"></i>'), cam=div("hk-cut"), lit=div("hk-lit",'<i class="dim"></i>'), cf=div("hk-cf"), cr=div("hk-cr"), ly=div("hk-ly"), fl=div("hk-fl"); cam.prepend(back);
  const col=window.fancColor?.()?.c||"#FF8DB0"; let st=null; const su=window.fancStick?.(); if(su) try{ st=new Image(); st.src=su; await st.decode() }catch(e){ st=null }
  const C2=[[1,7],[2,91]].map(([,s])=>crowd(w0*1.04,h0*.3,col,st,s,Math.min(2,dpr))); cr.append(...C2);
  cf.innerHTML=Array.from({length:still?0:30},(_,i)=>`<i style="left:${(i*37%100)}%;--d:${(i*.13%1.3).toFixed(2)}s;--x:${(i*53%90)-45}px;--r:${(i*97%720)-360}deg;--t:${(2.4+i%5*.32).toFixed(2)}s;background:${[H.c1,H.c2,"#FFE2A0",col,"#fff"][i%5]}"></i>`).join("");
  host.append(lit,cr,cam,cf,ly,fl);
  try{ const im=new Image(); im.src="assets/bg/ev_stage.webp"; await im.decode(); [soft(im,w0*1.12,h0*1.12),soft(im,w0*1.12,h0*1.12,true)].forEach((c,i)=>{ c.className=i?"dk":""; back.querySelector(".bg").append(c) }) }catch(e){ window.logErr?.("副歌背景",e) }
  /* 每個鏡頭的元件:先建好、先藏著 */
  const px=h0*1.35*dpr, cards={}, card=(k,big)=>{ const key=k+(big?"b":""); if(!cards[key]){ cards[key]=draw(k,px) } return cards[key] };
  const clone=c=>{ const d=mk(c.width,c.height); d.getContext("2d").drawImage(c,0,0); return d };
  const shells={}; TL.forEach(x=>x.cuts.forEach(c=>{ if(c.k==="wide") return; c.r=c.k==="solo"&&c.i%2===1; const key=c.k+c.P.join("")+c.e+(c.m||"")+(c.r?"r":""); c.key=key; if(shells[key]) return;
    const d=div("hk-s "+c.k+(c.m?" "+c.m:"")+(c.r?" r":"")), sm=c.k==="five"?h0*1.0*dpr:px; d.style.setProperty("--c",memOf(c.P[0]).c);
    c.P.forEach(id=>{ const p=div("p"); p.style.setProperty("--c",memOf(id).c); const q=c.k==="five"?draw(id+"|"+c.e,sm):clone(card(id+"|"+c.e)); p.append(q); d.append(p) }); cam.append(d); shells[key]={d,ps:[...d.children],cs:[...d.querySelectorAll("canvas")]} }));
  for(const k in cards) cards[k].width=cards[k].height=0;
  const el4=[H.c1,H.c2,H.c1,H.c2].map(c=>{ const b=beam(c); b.className="bm"; lit.append(b); return b }), dim=lit.querySelector(".dim"), sw=["a","b"].map(k=>{ const c=beam("#FFE9F4"); c.className="sw "+k; back.querySelector(".halo").after(c); return c }), bg=back.querySelector(".bg"), bk=back.querySelector(".bk"), Y=(e,v)=>{ if(e._v!==v){ e._v=v; e.style.opacity=v } };
  let cut=null, line=null, fired=-1, on=false, cover=false, act=null; const bs=60/H.bpm;
  const setLine=(l,c,kept)=>{ line=l; ly.classList.remove("on"); if(!l) return; const n=l.ko.split(" "), dur=Math.min(1.6,(l.t1-l.t0)*.6); ly.className="hk-ly "+(c?.k==="solo"?(c.r?"r":"l"):"bot")+(kept?" kept":""); ly.style.setProperty("--c",l.who.length===1?memOf(l.who[0]).c:col);
    ly.innerHTML=`<small>${l.who.length>=5?"全員":l.who.map(i=>esc(memOf(i).n)).join("、")}${l.k&&l.who.length<5?"・killing part":""}</small><b lang="ko">${n.map((t,i)=>`<span style="animation-delay:${(i/n.length*dur).toFixed(2)}s">${esc(t)}</span>`).join(" ")}</b><em>${esc(l.zh)}</em>`; ly.classList.add("on") };
  const tick=(t,playing,stage)=>{ act=TL.find(x=>t>=x.w.t0-.01&&t<x.w.t1)||null; const live=!!act&&stage; if(live!==on){ on=live; el.classList.toggle("hkon",on); if(!on){ cut=null; line=null; ly.className="hk-ly"; Object.values(shells).forEach(s=>s.d.classList.remove("on")); cf.classList.remove("on") } }
    if(!on){ if(cover){ cover=false; el.classList.remove("hkcover") } return } el.classList.toggle("hkpause",!playing);
    const c=act.cuts.find(c=>t>=c.t0&&t<c.t1)||act.cuts.at(-1), l=act.lines.find(l=>t>=l.t0&&t<l.t1)||null, ph=((t-act.w.a)/bs%1+1)%1, beat=Math.exp(-5*ph), dt=t-c.t0, sway=Math.sin((t-act.w.a)*Math.PI/bs/2);
    if(c!==cut){ cut=c; Object.values(shells).forEach(s=>s.d.classList.remove("on")); const s=shells[c.key]; if(s) s.d.classList.add("on"); if(s){ back.style.setProperty("--c",memOf(c.P[0]).c); back.className="hk-back "+(c.m||"")+(c.r?" r":"") } const cv=!!s; if(cv!==cover){ cover=cv; el.classList.toggle("hkcover",cv) } if(line&&line===l) setLine(l,c,true) }
    if(l!==line) setLine(l,c);
    /* 燈光:前奏暗,節奏進來才亮;副歌那一下全開、閃一下、彩帶落下 */
    const d=act.drop.filter(x=>t>=x).at(-1), since=d==null?9:t-d; Y(dim,t<act.dark?(.74-.1*beat).toFixed(2):(.74*(1-ez((t-act.dark)/.35))*.5).toFixed(2)); Y(fl,still?0:(since<.4?.7*(1-since/.4)**2:0).toFixed(3));
    const fin=d===act.drop.at(-1); if(fin!==cf.classList.contains("on")) cf.classList.toggle("on",fin);
    if(c.k==="wide"){ const a=t<act.dark?.25:since<4?1:.6; el4.forEach((b,i)=>{ Y(b,(a*(.55+.45*beat)).toFixed(2)); b.style.transform=`rotate(${((i-1.5)*13+Math.sin(t*1.1+i*1.7)*17).toFixed(2)}deg)` });
      C2.forEach((q,i)=>q.style.transform=`translate3d(${i?-6:0}px,${(((i?Math.abs(sway):1-Math.abs(sway))-.5)*-12).toFixed(1)}px,0)`); Y(cr,t<act.dark?".5":"1"); return }
    const s=shells[c.key], q=ez(dt/.28), push=cl(dt/Math.max(1,c.t1-c.t0),0,1);
    bg.style.transform=`translate3d(${(-sway*5-push*10).toFixed(1)}px,0,0) scale(${(1.08+push*.05).toFixed(4)})`; bk.style.transform=`translate3d(${(push*26).toFixed(1)}px,${(-push*18).toFixed(1)}px,0)`; sw.forEach((b,i)=>{ b.style.transform=`rotate(${((i?-1:1)*(16+Math.sin(t*1.3+i)*20)).toFixed(2)}deg)`; Y(b,c.m==="dark"?0:(.5+.5*beat).toFixed(2)) });
    if(c.k==="five") s.ps.forEach((p,i)=>{ const z=ez((dt-i*bs/2)/.3); p.style.transform=`translate3d(0,${((1-z)*(i%2?103:-103)).toFixed(1)}%,0)`; s.cs[i].style.transform=`translate3d(-50%,${(-beat*3).toFixed(1)}px,0) scale(${(1+push*.07).toFixed(4)})` });
    else if(c.k==="duo") s.ps.forEach((p,i)=>{ const z=ez((dt-i*bs*1.5)/.25); p.style.transform=`translate3d(${((1-z)*(i?103:-103)).toFixed(1)}%,0,0)`; s.cs[i].style.transform=`translate3d(-50%,${(-beat*4).toFixed(1)}px,0) scale(${(1.02+push*.06).toFixed(4)})` });
    else s.cs[0].style.transform=`translate3d(calc(-50% + ${(sway*4).toFixed(1)}px),${(-beat*4).toFixed(1)}px,0) rotate(${(sway*.7).toFixed(2)}deg) scale(${((1.1-.1*q)*(1+push*.08)).toFixed(4)})` };
  return {tick,line:t=>{ const a=TL.find(x=>t>=x.w.t0&&t<x.w.t1); return a?a.lines.find(l=>t>=l.t0&&t<l.t1)||null:undefined },   // undefined:不在副歌這一段,用企劃的字
    cam:t=>{ if(!act||cut?.k!=="wide") return null; const d=act.drop.filter(x=>t>=x).at(-1), s=d==null?null:t-d, c=cut; return s!=null&&s<4?{z:1+.26*Math.exp(-3.2*s),y:.5,snap:s<.1}:{z:1+.12*cl((t-c.t0)/Math.max(1,c.t1-c.t0),0,1),y:.55} },
    shouts:W.flatMap(w=>(H.shout||[]).map(([a,b,x])=>({t0:w.a+a-H.a,t1:w.a+b-H.a,k:"hook",text:x})).filter(s=>s.t0>=w.t0&&s.t0<w.t1)),
    state:()=>({on,cover,cut:cut&&{k:cut.k,P:cut.P,e:cut.e},line:line?.zh||"",n:TL.length}), end:()=>host.querySelectorAll("canvas").forEach(c=>c.width=c.height=0) } }
window.HookStage={of,wins,segs,load,player,view};
})();
