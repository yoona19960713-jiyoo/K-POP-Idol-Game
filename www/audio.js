/* =====================================================================
   聲音系統(2026-10-26,參考 audio-design 技能)
   - 三條匯流排:音樂、音效、語音 → 總音量;滑桿 0~100 依人耳感受換算(平方曲線)
   - 背景音樂依「目前畫面」自動切換:標題、地圖(白天/夜晚)、各設施、拜訪地點、事件、回憶(CG)、演唱會
     換場景時 1.5 秒淡入淡出;同一個場景有好幾首時輪流放、不連續重複同一首
   - 代表可以在手機「音樂」替每個地方換一首(musicbox.js 的 bgmPick),沒換的照舊
   - 語音播放時音樂自動壓低(之後的角色語音用);音效每次播放音高隨機 ±4%,不會像機關槍
   - 地圖的場景:清晨 dawn、上午與下午 map_day、晚上(18 點起)與深夜 map_night(清晨沒有曲子時用 map_night)
   - 曲目清單:assets/bgm/list.json({"場景代號":["檔名.m4a",…]});沒有清單就安靜,不影響遊戲
   ===================================================================== */
(()=>{
const KEY="kpopGame.audio", FADE=1.5;
const cfg={master:90,music:70,sfx:80,voice:100}; try{ Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||"{}")) }catch(e){window.logErr?.("audio",e)}
let AC=null, unlocked=false, LIST=null, curScene="", want="";
const bus={};
const gainOf=v=>{ const x=Math.max(0,Math.min(100,+v||0))/100; return x*x };
function ctx(){ if(AC) return AC;
  AC=new (window.AudioContext||window.webkitAudioContext)();
  bus.master=AC.createGain(); bus.master.connect(AC.destination);
  for(const k of ["music","sfx","voice"]){ bus[k]=AC.createGain(); bus[k].connect(bus.master) }
  bus.duck=AC.createGain(); bus.duck.connect(bus.music);   // 語音播放時壓低音樂
  apply(); IDLE(()=>{ try{ revPrep(); nbPrep() }catch(e){window.logErr?.("audio",e)} }); return AC }
/* 2.0 第七個大腦:標題畫面閒著時先把音訊準備好(瀏覽器允許先建立、按第一下時才出聲),按「開始」那一下就不用當場建立 */
const IDLE=window.requestIdleCallback?(f=>requestIdleCallback(f,{timeout:800})):(f=>setTimeout(()=>f({timeRemaining:()=>8}),40));
window.audioWarm=()=>IDLE(()=>{ try{ ctx() }catch(e){window.logErr?.("audio",e)} });
function apply(){ if(!AC) return; const t=AC.currentTime; bus.master.gain.setTargetAtTime(gainOf(cfg.master),t,.05);
  for(const k of ["music","sfx","voice"]) bus[k].gain.setTargetAtTime(gainOf(cfg[k]),t,.05) }
window.audioCtx=()=>{ try{ ctx(); return {ctx:AC,sfx:bus.sfx} }catch(e){ return null } };

/* ---------- 背景音樂:兩個播放器交替淡入淡出 ---------- */
const P=[0,1].map(()=>{ const a=new Audio(); a.preload="auto"; return {a,g:null} });
let cur=0, curTrack="", curOv="", curPool=[];   // curOv:代表在手機「音樂」替這個地方選的曲子(musicbox.js),沒選就是空的
/* 清單裡的曲子只有檔名;代表選的歌是完整路徑,而且比背景音樂大聲(-14 對 -18 LUFS),放小聲一點 */
const srcOf=f=>/[:/]/.test(f)?f:"assets/bgm/"+f, volOf=f=>/[:/]/.test(f)?.62:1;
function wire(p){ if(p.g) return; const s=AC.createMediaElementSource(p.a); p.g=AC.createGain(); p.g.gain.value=0; s.connect(p.g); p.g.connect(bus.duck);
  p.a.onended=()=>{ if(P[cur]===p) nextTrack() };
  p.a.onerror=()=>{ if(P[cur]===p&&curOv&&curTrack===curOv&&p.a.getAttribute("src")){ curTrack=""; window.bgmPickBad?.(curOv) } };   // 選的歌讀不到(沒網路):回到這個地方原本的音樂
  /* 2026-11-01:曲子快結束時(淡入淡出的長度之前)就交叉淡入下一首;只有一首時就接回自己的開頭,不會有空白 */
  p.a.ontimeupdate=()=>{ const d=p.a.duration; if(P[cur]!==p||!curTrack||!isFinite(d)||d<FADE*4||p.xf) return; if(p.a.currentTime>d-FADE-.3){ p.xf=1; nextTrack() } } }
const FALL={dawn:"map_night",practice:"map_day",recording:"practice",office:"map_day",wardrobe:"office",stage:"practice",dorm:"map_night",dorm_night:"dorm",outside:"map_day",event:"map_day",memory:"dorm",love:"memory",film:"memory",recall:"memory",concert:"event",title:"map_day",map_night:"map_day",map_day:"title"};
/* 2027-01-01(第七份外部評語):回憶的兩首前 30 秒差很多(12~23 秒差 8 LU)。一個人或兩人的戀愛紀念、成為戀人的短動畫用安靜的第 1 首,五個人的回憶用有拍子的第 2 首 */
/* 陪伴模式(stay.js)會放一兩個小時:安靜的曲子輪流放。stay_ear 是泰梨耳機裡的;stay_off 沒有曲子 */
const MIX={stay_day:["dorm_1.m4a","outside_1.m4a","dorm_2.m4a","office_1.m4a","wardrobe_1.m4a","dawn_1.m4a"],stay_night:["dorm_night_1.m4a","map_night_1.m4a","dorm_night_2.m4a","map_night_2.m4a","memory_1.m4a"],stay_ear:["recording_1.m4a","memory_1.m4a","dawn_1.m4a"]};
const OWN={}, ONLY={love:"memory_1.m4a",film:"memory_1.m4a",recall:"memory_2.m4a"};
function pool(k){ if(k==="stay_off") return []; if(MIX[k]){ const has=new Set(Object.values(LIST||{}).flat()), L=MIX[k].filter(f=>has.has(f)); if(L.length) return OWN[k]?.length===L.length?OWN[k]:OWN[k]=L; k="dorm" } if(ONLY[k]&&LIST?.memory?.includes(ONLY[k])) return OWN[k]=OWN[k]||[ONLY[k]]; const seen=new Set(); while(k&&!seen.has(k)){ seen.add(k); const L=LIST?.[k]; if(L?.length) return L; k=FALL[k] } return [] }
function pick(L){ const c=L.filter(f=>f!==curTrack); return (c.length?c:L)[Math.floor(Math.random()*(c.length?c.length:L.length))] }
/* 2026-12-23:在地圖和房間之間進進出出時,每次都從頭放會一直聽到同樣的前奏。被打斷的曲子記住放到哪裡,十分鐘內回來就接著放;
   標題、大事件、回憶每次都從頭 */
const POS={}, LASTOF={}, FRESH=new Set(["title","event","memory","love","film","recall","concert"]);
function resume(k,L){ if(FRESH.has(k)) return [pick(L),0]; const f=LASTOF[k], p=POS[f]; return f&&L.includes(f)&&p&&Date.now()-p.at<6e5?[f,p.t]:[pick(L),0] }
function play(file,from=0){ ctx(); const nx=P[1-cur], old=P[cur]; wire(nx); wire(old); LASTOF[curScene]=file;
  nx.xf=0; nx.a.src=srcOf(file); nx.a.currentTime=from; nx.a.play().catch(()=>{});
  const t=AC.currentTime; nx.g.gain.cancelScheduledValues(t); nx.g.gain.setValueAtTime(0,t); nx.g.gain.linearRampToValueAtTime(volOf(file),t+FADE);
  old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(old.g.gain.value,t); old.g.gain.linearRampToValueAtTime(0,t+FADE);
  setTimeout(()=>{ if(P[cur]!==old) old.a.pause() },FADE*1000+150); cur=1-cur; curTrack=file }
const keep=()=>{ const a=P[cur].a, d=a.duration; if(!curTrack) return; if(isFinite(d)&&a.currentTime<d-15) POS[curTrack]={t:Math.max(0,a.currentTime-.5),at:Date.now()}; else delete POS[curTrack] };
function silence(){ if(!AC) return; const p=P[cur]; if(!p.g) return; const t=AC.currentTime; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value,t); p.g.gain.linearRampToValueAtTime(0,t+FADE);
  setTimeout(()=>{ if(!curTrack) p.a.pause() },FADE*1000+150); curTrack="" }
function nextTrack(){ delete POS[curTrack]; const L=curPool; if(L.length) play(pick(L)); else silence() }
function setScene(k){ const ov=window.bgmPick?.(k)||""; const was=curPool, now=ov?[ov]:pool(k==="dorm"&&dark()?"dorm_night":k); if(k===curScene&&ov===curOv&&(ov||now===was||!now.length&&!was.length)) return; curScene=k; curOv=ov; curPool=now; window.BGM_SCENE=k;
  if(!LIST||!unlocked) return;
  if(k!=="film"&&now.length&&curTrack&&(now===was||now.includes(curTrack))) return;   // 短動畫每次都從頭放,畫面和音樂才對得上。同一組曲目(例如設施沒有自己的歌、退回地圖曲)、或剛好正在放這一首,就繼續放
  keep(); now.length?play(...resume(k,now)):silence() }
window.bgmNow=()=>({scene:curScene,track:curTrack,t:P[cur].a.currentTime,paused:P[cur].a.paused,err:P[cur].a.error?.code||0});   // 測試用
window.bgm=setScene;
/* 目前畫面 → 場景代號 */
const ROOM={practice:"practice",studio:"recording",office:"office",styling:"wardrobe",living:"dorm",kitchen:"dorm",bedroom:"dorm",out:"outside",river:"outside",store:"outside",tvroom:"stage"};
const dark=window.bgmDark=()=>typeof SLOTS!=="undefined"&&typeof S!=="undefined"&&["evening","night"].includes(SLOTS[S.slot]?.light);   // 晚上(18 點起)和深夜
function resolve(){ const on=s=>{ const e=document.querySelector(s); return !!(e&&e.offsetParent!==null) };
  if(document.querySelector("#exitv")) return "exit";
  if(document.querySelector("#spv,.mvv,.mvp,.c2ed.songplay,#c2tap,.tzv.play,.tpw")||window.musicBoxOn?.()||window.worksPlaying?.()) return "song";   // 2026-11-01:舞台預覽、動態 MV、排舞模式在播歌,背景音樂淡出   // 離開遊戲的動畫:音樂淡出(沒有這個場景的曲目)
  const sy=window.staySound?.(); if(sy) return sy;
  const vr=window.varietySound?.(); if(vr) return vr;   // 團綜播出(variety.js)
  if(document.querySelector("#title:not(.out):not(.leaving)")) return "title";
  if(document.querySelector("#cnView")) return "concert";
  if(document.querySelector(".cine.lf")) return "film";   // 成為戀人的短動畫,接著顯示 CG 時同一首繼續放
  const cgv=document.querySelector("#cgView"); if(cgv) return cgv.classList.contains("lovecg")?"love":"recall";
  if(document.querySelector(".bigev:not(.out):not(.calm)")) return "event";   // .calm:每週整理、宣傳期結算、日記、相簿這類看數字和重看的卡片,沿用底下場景的音樂
  if(document.querySelector("#songFac:not(.hide)")) return document.querySelector("#songFac.th-studio")?"recording":document.querySelector("#songFac.th-dance")?"practice":"office";
  if(document.querySelector("#facility:not(.hide)")) return "wardrobe";
  if(document.querySelector("#stageFac:not(.hide)")) return "stage";
  const v=typeof V!=="undefined"?V:null;   // game.js 的全域變數(不在 window 上)
  if(document.querySelector("#visit.on")) return v?.room==="river"&&dark()&&!S.bgmSel?.outside?"map_night":ROOM[v?.room]||(String(v?.room||"").startsWith("bed")?"dorm":"map_day");
  if(document.querySelector("#tvRoom:not(.hide)")) return "stage";   // 2026-12-27:打歌日待在電視台待機室(promoday.js)
  return dark()?"map_night":typeof SLOTS!=="undefined"&&typeof S!=="undefined"&&SLOTS[S.slot]?.light==="dawn"?"dawn":"map_day" }   // 2026-11-01:清晨有自己的曲子(dawn),沒有就用晚上的
every(1000,()=>{ try{ setScene(resolve()); ambTick() }catch(e){window.logErr?.("audio",e)} });
/* ---------- 環境音(2026-11-11 全面審視):不用素材檔,用雜訊加濾波即時合成 ----------
   下雨天的雨聲、下雪天的風聲、夏天夜晚的蟲鳴。在地圖上最清楚;進到建築物、房間、對話時像隔著窗戶(變悶、變小聲);
   標題、過場、演唱會、舞台、MV、回憶 CG、事件卡片時靜音。音量跟「音效」的滑桿走;選單可以關(kpopGame.amb)。聲音都是慢慢淡入淡出 */
const AMB={out:null,lp:null,rain:null,wind:null,bug:null,on:{rain:0,wind:0,bug:0},ready:false};
const ambOn=()=>{ try{ return localStorage.getItem("kpopGame.amb")!=="off" }catch(e){ return true } };
function ambBuild(){ if(AMB.ready||!AC||!bus.sfx) return; AMB.ready=true;
  const sr=AC.sampleRate, mk=(sec,fn)=>{ const b=AC.createBuffer(2,Math.floor(sr*sec),sr); for(let c=0;c<2;c++) fn(b.getChannelData(c),c); return b };
  const loop=(buf,rate=1)=>{ const s=AC.createBufferSource(); s.buffer=buf; s.loop=true; s.playbackRate.value=rate; return s };
  AMB.lp=AC.createBiquadFilter(); AMB.lp.type="lowpass"; AMB.lp.frequency.value=14000; AMB.out=AC.createGain(); AMB.out.gain.value=1; AMB.lp.connect(AMB.out); AMB.out.connect(bus.sfx);
  const noise=mk(5,d=>{ for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1 });
  { // 雨:細雨聲(高通+低通的雜訊)加上一點低沉的底
    const g=AC.createGain(); g.gain.value=0; const a=loop(noise), hp=AC.createBiquadFilter(), l1=AC.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=900; l1.type="lowpass"; l1.frequency.value=7500; a.connect(hp); hp.connect(l1); l1.connect(g);
    const b=loop(noise,.6), l2=AC.createBiquadFilter(), g2=AC.createGain(); l2.type="lowpass"; l2.frequency.value=320; g2.gain.value=.55; b.connect(l2); l2.connect(g2); g2.connect(g); g.connect(AMB.lp); a.start(); b.start(0,1.7); AMB.rain=g }
  { // 風:低頻雜訊,濾波頻率慢慢起伏
    const g=AC.createGain(); g.gain.value=0; const a=loop(noise,.5), bp=AC.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=380; bp.Q.value=.7; const lfo=AC.createOscillator(), lg=AC.createGain(); lfo.frequency.value=.09; lg.gain.value=170; lfo.connect(lg); lg.connect(bp.frequency);
    const l2=AC.createOscillator(), lg2=AC.createGain(), am=AC.createGain(); am.gain.value=.7; l2.frequency.value=.05; lg2.gain.value=.3; l2.connect(lg2); lg2.connect(am.gain); a.connect(bp); bp.connect(am); am.connect(g); g.connect(AMB.lp); a.start(0,.8); lfo.start(); l2.start(); AMB.wind=g }
  { // 夏夜的蟲鳴:高頻短促的鳴叫,一組一組;兩隻的音高、節奏稍微不同
    const chirp=mk(6,(d,c)=>{ const f=c?4350:4120, T=c?.62:.55; for(let i=0;i<d.length;i++){ const t=i/sr, ph=t%T; let e=0; for(let k=0;k<3;k++){ const x=ph-k*.045; if(x>=0&&x<.028) e=Math.sin(Math.PI*x/.028)**2 } const sw=.6+.4*Math.sin(2*Math.PI*t/6*(c?2:1)); d[i]=Math.sin(2*Math.PI*f*t)*e*sw*.5 } });
    const g=AC.createGain(); g.gain.value=0; const a=loop(chirp), hp=AC.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=3000; a.connect(hp); hp.connect(g); g.connect(AMB.lp); a.start(); AMB.bug=g } }
function ambTick(){ if(!unlocked||!AC) return; const rain=!!window.stayRain?.(), stay=!!window.staySound?.(); if(!AMB.ready){ if(!ambOn()&&!rain) return; IDLE(()=>{ try{ ambBuild() }catch(e){ window.logErr?.("環境音",e) } }); return }
  const q=s=>document.querySelector(s), quiet=(stay?!rain:!ambOn())||document.hidden||q("#title,.cine,#exitv,#spv,.mvv,.mvp,.c2ed.songplay,#c2tap,#cnView,#cgView,.bigev:not(.out),#songFac:not(.hide),#facility:not(.hide),#stageFac:not(.hide)");
  let wx="clear", night=false, summer=false; try{ wx=typeof wxNow==="function"?wxNow():"clear"; night=SLOTS[S.slot]?.light==="night"; const mo=dateOf(S.day).getMonth()+1; summer=mo>=6&&mo<=9 }catch(e){}
  if(rain){ wx="rain"; summer=false }
  const indoor=stay||!!q("#visit.on")||(typeof view!=="undefined"&&view!=="map"), k=quiet?0:indoor?.45:1;
  const want={rain:rain?.11:wx==="rain"?.075*k:0, wind:wx==="snow"?.06*k:wx==="rain"?.02*k:0, bug:summer&&night&&wx==="clear"?.022*k:0};
  const t=AC.currentTime; for(const n of ["rain","wind","bug"]) if(Math.abs(want[n]-AMB.on[n])>.0005){ AMB.on[n]=want[n]; AMB[n].gain.cancelScheduledValues(t); AMB[n].gain.setTargetAtTime(want[n],t,1.2) }
  const fc=indoor?1500:14000; if(AMB.fc!==fc){ AMB.fc=fc; AMB.lp.frequency.setTargetAtTime(fc,t,.6) } }
window.ambDebug=()=>({ready:AMB.ready,on:{...AMB.on},fc:AMB.fc});
/* 第一次觸碰才能出聲(瀏覽器與 Android 的自動播放限制) */
const unlock=()=>{ if(unlocked) return; unlocked=true; try{ ctx(); AC.resume?.() }catch(e){window.logErr?.("audio",e)} const k=curScene; curScene=""; if(k) setScene(k) };
document.addEventListener("pointerdown",unlock,{once:false,passive:true});
/* App 切到背景時暫停音樂 */
document.addEventListener("visibilitychange",()=>{ if(!AC) return; const p=P[cur];
  if(document.hidden){ p.a.pause(); AC.suspend?.() } else { AC.resume?.(); if(curTrack) p.a.play().catch(()=>{}) } });
fetch("assets/bgm/list.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{ LIST=j&&typeof j==="object"?j:null; note(); const k=curScene; curScene=""; if(k) setScene(k) }).catch(()=>{ LIST=null; note() });

/* ---------- 語音(之後的角色語音):播放時音樂壓低到 35% ---------- */
window.voice=url=>{ try{ ctx(); const a=new Audio(url), s=AC.createMediaElementSource(a); s.connect(bus.voice);
  const t=AC.currentTime; bus.duck.gain.setTargetAtTime(.35,t,.08);
  a.onended=a.onerror=()=>{ bus.duck.gain.setTargetAtTime(1,AC.currentTime,.25) }; a.play().catch(()=>{ bus.duck.gain.setTargetAtTime(1,AC.currentTime,.25) }); return a }catch(e){ return null } };
/* ---------- 音效(2026-10-27)----------
   還沒有音效檔:先用程式即時合成(柔和的鈴聲、木琴、空氣聲,音量偏小、不刺耳),跟著「音效」音量。
   之後有檔案時:放 assets/sfx/名稱.m4a,並在 assets/sfx/list.json 寫 ["名稱",…],有列的就改播檔案(沒列的不去抓,不會一直 404)。
   名稱:tap 一般按鈕、tab 分頁、on/off 開關、open/close 打開關閉畫面、select 對話選項、notify 手機新訊息、
         chime 中等好事(關係升階等)、sparkle 大事(解鎖回憶、出道、拿一位、演唱會)、shutter 拍照、error 不能做、
         start 標題按開始、welcome 成員迎接、bye 晚安字卡 */
const BUF={}; let SFXL=null, lastSfx=0;
fetch("assets/sfx/list.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{ SFXL=Array.isArray(j)?new Set(j):null }).catch(()=>{});
let REV=null, REVJOB=false;
/* 回音(2.0 第七個大腦):以前第一次播有回音的音效時才當場算 1.3 秒 × 2 聲道(每個取樣都算一次次方),按「開始」那一下會停住;
   現在建立音訊後在背景空檔分 10 段算(衰減曲線先算 513 點再內插),聲音一樣。還沒算好的那一聲先不加回音 */
function revPrep(){ if(REV||REVJOB||!AC) return; REVJOB=true;
  try{ const sr=AC.sampleRate, len=Math.floor(sr*1.3), b=AC.createBuffer(2,len,sr), d0=b.getChannelData(0), d1=b.getChannelData(1), N=512, T=new Float32Array(N+1);
    for(let k=0;k<=N;k++) T[k]=Math.pow(1-k/N,3.4);
    let i=0; const CH=Math.ceil(len/10);
    const run=()=>{ const end=Math.min(len,i+CH);
      for(;i<end;i++){ const x=i*N/len, k=x|0, e=T[k]+(T[k+1]-T[k])*(x-k); d0[i]=(Math.random()*2-1)*e; d1[i]=(Math.random()*2-1)*e }
      if(i<len){ IDLE(run); return }
      const cv=AC.createConvolver(); cv.buffer=b; const g=AC.createGain(); g.gain.value=.2; cv.connect(g); g.connect(bus.sfx); REV=cv };
    IDLE(run) }catch(e){ window.logErr?.("audio",e) } }
function reverb(){ if(!REV) revPrep(); return REV }
function tone(out,{f,type="sine",t=0,a=.004,d=.25,g=.1,f2,rev=0}){ const now=AC.currentTime+t, o=AC.createOscillator(), v=AC.createGain();
  o.type=type; o.frequency.setValueAtTime(f,now); if(f2) o.frequency.exponentialRampToValueAtTime(f2,now+d*.8);
  v.gain.setValueAtTime(0,now); v.gain.linearRampToValueAtTime(g,now+a); v.gain.exponentialRampToValueAtTime(.0001,now+a+d);
  o.connect(v); v.connect(out); if(rev){ const cv=reverb(); if(cv){ const r=AC.createGain(); r.gain.value=rev; v.connect(r); r.connect(cv) } } o.start(now); o.stop(now+a+d+.05) }
const bell=(o,f,t,g,d)=>{ tone(o,{f,t,g,d,rev:.7}); tone(o,{f:f*2.01,t,g:g*.32,d:d*.55,rev:.6}); tone(o,{f:f*3.03,t,g:g*.1,d:d*.3,rev:.4}) };
let NB=null;
function nbPrep(){ if(NB||!AC) return; const len=AC.sampleRate; NB=AC.createBuffer(1,len,AC.sampleRate); const x=NB.getChannelData(0); for(let i=0;i<len;i++) x[i]=Math.random()*2-1 }
function noise(out,{t=0,d=.15,g=.06,type="highpass",f=2000,f2,q=.8,lp=12000}){ const now=AC.currentTime+t;
  nbPrep();
  const s=AC.createBufferSource(); s.buffer=NB; s.loop=true; const fl=AC.createBiquadFilter(); fl.type=type; fl.frequency.setValueAtTime(f,now); fl.Q.value=q;
  if(f2) fl.frequency.exponentialRampToValueAtTime(f2,now+d); const l=AC.createBiquadFilter(); l.type="lowpass"; l.frequency.value=lp;
  const v=AC.createGain(); v.gain.setValueAtTime(0,now); v.gain.linearRampToValueAtTime(g,now+.01); v.gain.exponentialRampToValueAtTime(.0001,now+d);
  s.connect(fl); fl.connect(l); l.connect(v); v.connect(out); s.start(now,Math.random()*.5); s.stop(now+d+.05) }
const N={C5:523.25,E5:659.25,G5:783.99,A5:880,C6:1046.5,D6:1174.66,E6:1318.51,G6:1567.98,A6:1760,B6:1975.53,C7:2093,E7:2637};
const SYN={
  tap:o=>{ tone(o,{f:1500,f2:1100,d:.04,g:.045}); noise(o,{d:.018,g:.012,f:3500}) },
  tab:o=>{ tone(o,{f:1760,f2:1480,type:"triangle",d:.055,g:.04}) },
  on:o=>{ tone(o,{f:880,d:.06,g:.045}); tone(o,{f:1320,t:.055,d:.08,g:.045}) },
  off:o=>{ tone(o,{f:1320,d:.06,g:.04}); tone(o,{f:880,t:.055,d:.08,g:.04}) },
  open:o=>{ noise(o,{type:"bandpass",f:700,f2:3200,d:.22,g:.035,q:1.1}); bell(o,N.E6,.03,.045,.45); bell(o,N.B6,.1,.035,.55) },
  close:o=>{ noise(o,{type:"bandpass",f:2600,f2:700,d:.18,g:.028,q:1.1}); bell(o,N.E6,.02,.03,.32) },
  select:o=>{ tone(o,{f:N.E5,type:"triangle",d:.2,g:.06,rev:.3}); tone(o,{f:N.E6,d:.12,g:.025,rev:.3}) },
  notify:o=>{ bell(o,N.G6,0,.05,.5); bell(o,N.C7,.12,.05,.7) },
  chime:o=>{ bell(o,N.C6,0,.045,.6); bell(o,N.E6,.09,.045,.6); bell(o,N.G6,.18,.045,.9) },
  sparkle:o=>{ [N.C6,N.E6,N.G6,N.C7,N.E7].forEach((f,i)=>bell(o,f,i*.07,.042,1.0)); noise(o,{t:.05,d:.7,g:.012,f:6500}) },
  shutter:o=>{ noise(o,{d:.04,g:.11,f:1800}); noise(o,{t:.065,d:.08,g:.07,f:3000}); tone(o,{f:190,d:.03,g:.04,type:"square"}) },
  error:o=>{ tone(o,{f:330,f2:290,type:"triangle",d:.12,g:.05}); tone(o,{f:262,t:.11,d:.16,g:.045,type:"triangle"}) },
  start:o=>{ noise(o,{type:"bandpass",f:500,f2:5200,d:.5,g:.04,q:.9}); bell(o,N.G5,.05,.045,.9); bell(o,N.D6,.13,.04,.9); bell(o,N.G6,.21,.04,1.2) },
  welcome:o=>{ bell(o,N.C6,0,.04,.7); bell(o,N.E6,.13,.04,.7); bell(o,N.A6,.26,.038,1.1) },
  /* 團綜(variety.js):字幕跳出來、三段放大、心裡話、片頭、倒帶 */
  vrcap:o=>{ tone(o,{f:420,f2:980,type:"triangle",d:.11,g:.07}); noise(o,{d:.05,g:.02,f:2600}) },
  vrzoom:o=>{ [0,.16,.32].forEach((t,i)=>{ tone(o,{f:150+i*38,f2:70,type:"triangle",t,d:.16,g:.13}); noise(o,{t,d:.05,g:.035,f:900,lp:5000}) }) },
  vrin:o=>{ tone(o,{f:N.E6,d:.1,g:.03,rev:.4}); tone(o,{f:N.B6,t:.07,d:.16,g:.026,rev:.5}) },
  vrtitle:o=>{ [N.C5,N.E5,N.G5,N.C6,N.E6].forEach((f,i)=>{ tone(o,{f,type:"triangle",t:i*.16,d:.16,g:.06,rev:.3}) }); noise(o,{t:.8,type:"bandpass",f:700,f2:5200,d:.3,g:.05}); bell(o,N.C6,.96,.07,1); bell(o,N.G6,.96,.06,1.1); tone(o,{f:130,f2:65,t:.96,d:.3,g:.12}) },
  bye:o=>{ bell(o,N.G5,0,.035,1.1); bell(o,N.E5,.22,.032,1.2); bell(o,N.C5,.44,.03,1.6) },
};
/* 生活音效(2027-01-02,使用者同意):便條、封膜、展示櫃。短錄音(freesound 的 CC0,做法在 tools/素材處理/生活音效.py),沒有人聲 */
const SOFT={peel:.5,stick:.5,wood:.35,wrap:.5,card:.45};
/* 深夜(23:00 到清晨 6:00):她們說話的提示音低一點、小聲一點,按鈕的聲音也放輕,像怕吵醒隔壁房 */
const HUSH=new Set(["tap","tab","on","off","open","close","select",...Object.keys(SOFT)]);
const late=window.lateNight=()=>{ try{ return S.slot===4&&!document.querySelector("#title,#cnView") }catch(e){ return false } };
window.sfx=async(name,vol=SOFT[name]||1)=>{ try{ if(HUSH.has(name)&&late()) vol*=.5; ctx(); if(AC.state==="suspended") AC.resume?.(); if(name!=="tap") lastSfx=performance.now();
    if(SFXL?.has(name)){ if(!(name in BUF)) BUF[name]=fetch("assets/sfx/"+name+".m4a").then(r=>r.ok?r.arrayBuffer():null).then(b=>b?AC.decodeAudioData(b):null).catch(()=>null);
      const b=await BUF[name]; if(!b) return; const s=AC.createBufferSource(), g=AC.createGain(); s.buffer=b; s.playbackRate.value=.96+Math.random()*.08; g.gain.value=vol; s.connect(g); g.connect(bus.sfx); s.start(); return }
    const f=SYN[name]; if(!f) return; let o=bus.sfx; if(vol!==1){ o=AC.createGain(); o.gain.value=vol; o.connect(bus.sfx) } f(o) }catch(e){window.logErr?.("audio",e)} };
/* 一般按鈕的輕點聲:同一下點擊如果已經有更具體的音效(打開、關閉、選項…)就不再響 */
window.sfxTap=(ts=performance.now())=>{ setTimeout(()=>{ if(lastSfx<ts-2) window.sfx("tap") },0) };

/* ---------- 選單裡的音量 ---------- */
function note(){ const n=$("#bgmNote"); if(!n) return; const c=LIST?Object.values(LIST).reduce((a,L)=>a+(L?.length||0),0):0;
  n.textContent=c?`背景音樂:已放入 ${c} 首,依畫面自動切換。`:"背景音樂:還沒有曲目(照「音樂生成清單」生成後放進 assets/bgm)。" }
for(const [id,k] of [["volMaster","master"],["volMusic","music"],["volSfx","sfx"],["volVoice","voice"]]){ const el=document.getElementById(id); if(!el) continue;
  el.value=cfg[k]; el.oninput=()=>{ cfg[k]=+el.value; try{ ctx() }catch(e){window.logErr?.("audio",e)} apply(); localStorage.setItem(KEY,JSON.stringify(cfg)) } }
note();
})();
