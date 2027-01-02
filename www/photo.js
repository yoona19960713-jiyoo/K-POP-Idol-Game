"use strict";
/* =====================================================================
   拍照(2027-01-02,使用者同意的「拍照和小卡」;小卡在 cards.js,文字在 photo_text.js)
   選成員、衣服、髮型、場景、表情 → 拍一張,放進手機「相簿 → 照片」;可以存到真的手機當桌布,也可以設成遊戲裡手機的桌布。
   ・入口:手機「相簿 → 照片 → 拍照」、衣櫃裡造型卡片的「拍照」。出道前就能拍;後台、舞台等工作的場景出道以後才有。
   ・不花行動、不花時間、不加分。拍完她會說一句話。
   ・站位:在取景框裡拖她移動,兩指(滑鼠滾輪)放大縮小,拖背景換角度。
   資料:S.photos=[{i 編號, d 第幾天, m 幾分, f 尺寸, b 背景檔名(已經是當季的那張)或 #色紙, x 背景左右 0–1, l 背景虛化 0–2, z 色調, g 光影, r 邊框,
        w:[[誰, 造型代號, 表情, 左右, 頭頂高度, 身高(都以畫面為 1), 髮型, 髮色],…], q:[誰,哪一類,第幾句]}],最多 200 張。
        只存「怎麼拍」(一張約 150 字),不佔雲端;小圖放在這台裝置(IDB 的 pho:編號),大張看的時候再合成。髮型也記著,之後換髮型照片不會跟著變。
   立繪不走 DYN(那條會把 12 種表情全部做好放在記憶體):這裡只讀要用的那一張和一個表情。
   ===================================================================== */
(()=>{
const TX=window.PHOTO_TEXT, IDS=["ys","tr","hy","he","hr"], MAX=200, err=e=>window.logErr?.("拍照",e);
const FMT={p:[1080,2340,"直式桌布"],s:[1440,1440,"方形"],l:[1920,1080,"橫式"]};
const T4=["dawn","day","evening","night"], TN={dawn:"清晨",day:"白天",evening:"傍晚",night:"夜晚"};
/* 場景:[檔名, 名字, 有哪些時段(不寫=四個), 什麼時候才有] */
const SCENE=[["宿舍",[["living","客廳"],["kitchen","廚房"],["roof","頂樓"],["bed_ys","藝瑟的房間"],["bed_tr","泰梨的房間"],["bed_hy","日和的房間"],["bed_he","夏恩的房間"],["bed_hr","河嵐的房間"]]],
  ["公司",[["practice","練習室"],["photo","攝影棚"],["studio","錄音室"],["vocal","聲樂室"],["styling","造型室"],["lobby","大廳"],["office","辦公室"]]],
  ["外面",[["river","漢江邊"],["street","街道",["day","evening"]],["cafe","咖啡廳",["day","evening"]],["store","便利商店"],["market","市場",["day","evening"]],["mart","超市",["day","evening"]],["court","體育館",["dawn","day"]],["karaoke","卡拉 OK",["night"]]]],
  ["工作",[["backstage","後台",null,"debut"],["fansign","簽售會場",["day","evening"],"debut"],["radio","廣播電台",["day","night"],"debut"],["van","保母車",null,"debut"],["airport","機場",["day","evening"],"debut"],["ev_showcase","Showcase",[],"debut"],["ev_stage","打歌舞台",[],"debut"],["ev_festival","年末舞台",[],"fest"],["ev_awards","頒獎典禮",[],"award"],["concert_backstage","演唱會後台",[],"concert"],["concert_gate","演唱會場外",[],"concert"]]],
  ["色紙",[["#cream","米白"],["#sky","天藍"],["#pink","粉紅"],["#lilac","淡紫"],["#red","紅"],["#black","黑"]]]];
const PAPER={cream:["#FDF8EE","#E3D2B8"],sky:["#DCEBF6","#8DB2D0"],pink:["#FCE4EA","#E2A0B3"],lilac:["#EDE4F7","#AB94CF"],red:["#CF2C48","#5A0E20"],black:["#4A4450","#121015"]};
const ALL=SCENE.flatMap(([,L])=>L), sceneOf=b=>ALL.find(s=>s[0]===b)||ALL.find(s=>!s[0].startsWith("#")&&(b===s[0]||T4.some(t=>b===`${s[0]}_${t}`||b.startsWith(`${s[0]}_${t}_`))));
const open_={debut:()=>!!S.debuted,fest:()=>!!S.festYear,award:()=>(S.stats?.awards||[]).some(a=>(a.got||[]).length),concert:()=>(S.concerts||[]).length>0};
const can=s=>!s[3]||open_[s[3]]();
const fileOf=(k,t)=>{ const s=ALL.find(x=>x[0]===k); if(k[0]==="#"||s?.[2]?.length===0) return k; const L=s?.[2]||T4; if(!L.includes(t)) t=L.includes("evening")?"evening":L[0]; return window.seasonUrl(`assets/bg/${k}_${t}.webp`).slice(10,-5) };
const timeOf=b=>T4.find(t=>new RegExp(`_${t}(_|$)`).test(b))||null;
const BLUR=[["0","清楚"],["1","淡淡的"],["2","很模糊"]], TONE=[["none","原色"],["cream","奶油"],["film","底片"],["cool","清冷"],["rose","玫瑰"],["night","夜藍"],["bw","黑白"]], FX=[["none","不加"],["bokeh","光斑"],["petal","花瓣"],["snow","雪"],["rain","雨"]], FR=[["none","不加"],["date","日期"],["white","白邊"]];
const EX=[["neutral","平靜"],["smile","微笑"],["laugh","大笑"],["shy","害羞"],["wink","眨眼"],["pout","嘟嘴"],["serious","認真"],["moved","感動"],["surprise","驚訝"],["tired","想睡"],["sad","難過"],["angry","生氣"]];
/* 鏡頭:[頭頂高度, 身高],照尺寸不同。直式把頭放低一點,當桌布時不會被時鐘蓋住 */
const SHOT={p:{full:[.25,.7],half:[.25,1.5],near:[.24,2.15]},s:{full:[.08,.86],half:[.1,1.75],near:[.1,2.7]},l:{full:[.08,.87],half:[.1,1.95],near:[.1,3]}}, SN={full:"全身",half:"半身",near:"特寫"};
const SPREAD={1:[.5],2:[.33,.67],3:[.5,.24,.76],4:[.38,.62,.15,.85],5:[.5,.3,.7,.12,.88]};
const slotOfMid=mid=>Object.keys(WMEM||{}).find(s=>WMEM[s]===mid), cmOf=id=>(byId(id).cm||165)/168;
const spriteOf=(id,o)=>{ const l=o&&ITEMS?.[o]; return l&&!l.deleted&&l.members?.[slotOfMid(id)]?.sprites?l.members[slotOfMid(id)]:null };
const mk=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return c }, free=c=>{ if(c){ if(c.close) c.close(); else c.width=c.height=0 } };
const raw=async u=>{ const r=await fetch(u); if(!r.ok) throw new Error("圖片讀不到 "+r.status); return r.blob() };

/* ---------- 一個人:衣服 + 一個表情 + 指定的髮型 → 一張圖 ---------- */
const HAIRED=new Map();   // 換好髮型的半成品(這次拍照用,最多 8 張)
const keep=async(k,f)=>{ if(HAIRED.has(k)) return HAIRED.get(k); const p=f(); HAIRED.set(k,p); while(HAIRED.size>8) HAIRED.delete(HAIRED.keys().next().value); try{ const b=await p; if(!b) HAIRED.delete(k); return b }catch(e){ HAIRED.delete(k); throw e } };
const needOf=(id,h,from,bare)=>{ if(!h||!window.hairPlain) return null; const q=window.hairPlain(id,{s:h.s||null,c:h.c||""},from,bare); return q&&(q.c||(q.s!=null&&q.s!==from))?q:null };
async function person(id,o,e,h,maxH){ const mm=spriteOf(id,o), hk=h?`${h.s||""}|${h.c||""}`:""; let base, patch=null;
  if(o&&!mm) throw new Error("衣櫃裡沒有這套");
  if(mm){ await window.galBareLoad?.(); const from=mm.hs||"0", bare=!!window.hairBare?.(mm), nd=needOf(id,h,from,bare), pose=ITEMS[o]?.pose, get=async r=>{ const u=await getBlob(r,true); if(!u) throw new Error("衣服的圖讀不到"); return raw(u) };
    const ex=x=>mm.faces?mm.faces[x]:mm.sprites[x], e2=e==="neutral"||ex(e)?e:(EXPR_FB[e]||[]).find(ex)||"neutral", x=async()=>({pose,bare:bare?await window.hairBareGet(mm):null});
    if(!mm.faces&&e2!=="neutral"){ base=await get(mm.sprites[e2]); if(nd) base=await keep(`${o}|${id}|${hk}|${e2}`,async()=>window.hairFull(base,id,e2,from,nd,await x())) }
    else { const b0=await get(mm.sprites.neutral); base=nd?await keep(`${o}|${id}|${hk}`,async()=>window.hairFull(b0,id,"neutral",from,nd,await x())):b0;
      if(e2!=="neutral"){ const pu=await get(mm.faces[e2]); if(nd&&base){ const bm=await createImageBitmap(b0), size=[bm.width,bm.height]; bm.close?.(); base=await window.hairFace(base,pu,mm.fat,id,e2,from,size,nd) } else patch=[pu,mm.fat] } } }
  else { const nd=needOf(id,h,"0",true), b0=await raw(`assets/chara/${byId(id).f}_${e}.webp`); base=nd?await keep(`-|${id}|${hk}|${e}`,async()=>window.hairFull(b0,id,e,"0",nd,{bare:id==="ys"&&nd.s!=null&&nd.s!=="0"?await raw("assets/hair/yeseul_b.webp"):null})):b0 }
  if(!base) throw new Error("髮型做不出來");
  const im=await createImageBitmap(base), k=maxH&&im.height>maxH?maxH/im.height:1, c=mk(Math.round(im.width*k),Math.round(im.height*k)), g=c.getContext("2d"); g.imageSmoothingQuality="high"; g.drawImage(im,0,0,c.width,c.height); im.close?.();
  if(patch){ const p=await createImageBitmap(patch[0]); g.drawImage(p,patch[1][0]*k,patch[1][1]*k,p.width*k,p.height*k); p.close?.() } return c }

/* ---------- 背景 ---------- */
const BGI=new Map();   // 讀好的背景原圖(最近 3 張)
const bgImg=k=>{ if(!BGI.has(k)){ const p=(async()=>createImageBitmap(await raw(`assets/bg/${k}.webp`)))(); BGI.set(k,p); p.catch(()=>BGI.delete(k)); while(BGI.size>3){ const [a,q]=BGI.entries().next().value; BGI.delete(a); q.then(free).catch(()=>{}) } } return BGI.get(k) };
async function backdrop(P,W,H){ const c=mk(W,H), g=c.getContext("2d"); g.imageSmoothingQuality="high";
  if(P.b[0]==="#"){ const [a,b]=PAPER[P.b.slice(1)]||PAPER.cream, q=g.createRadialGradient(W*(.3+.4*P.x),H*.34,0,W*.5,H*.5,Math.hypot(W,H)*.62); q.addColorStop(0,a); q.addColorStop(1,b); g.fillStyle=q; g.fillRect(0,0,W,H);
    const f=g.createLinearGradient(0,H*.8,0,H); f.addColorStop(0,"rgba(255,255,255,0)"); f.addColorStop(1,"rgba(255,255,255,.16)"); g.fillStyle=f; g.fillRect(0,H*.8,W,H*.2); return c }
  const im=await bgImg(P.b), k=Math.max(W/im.width,H/im.height)*1.04, w=im.width*k, h=im.height*k, r=[0,.006,.016][P.l||0]*Math.min(W,H)*(W<H?1.3:1);
  if(r<1){ g.drawImage(im,(W-w)*P.x,(H-h)*.5,w,h); return c }
  /* 虛化:先縮小再模糊,手機上快很多,看起來一樣 */
  const q=Math.min(1,3/r), s=mk(Math.ceil(W*q),Math.ceil(H*q)), x=s.getContext("2d"); x.imageSmoothingQuality="high"; x.filter=`blur(${r*q}px)`; const pad=r*3*q; x.drawImage(im,(W-w)*P.x*q-pad,(H-h)*.5*q-pad,w*q+pad*2,h*q+pad*2); g.drawImage(s,0,0,W,H); free(s); return c }
/* 場景的光:背景中間的平均顏色。人物稍微染上這個顏色、暗的地方跟著暗一點,才像真的站在那裡 */
function lightOf(bg){ const c=mk(12,12), g=c.getContext("2d",{willReadFrequently:true}); g.drawImage(bg,0,0,12,12); const D=g.getImageData(0,0,12,12).data; let r=0,G=0,b=0,n=0; for(let i=0;i<D.length;i+=4){ r+=D[i]; G+=D[i+1]; b+=D[i+2]; n++ } r/=n; G/=n; b/=n; free(c);
  const mx=Math.max(r,G,b,1), L=(r*.3+G*.59+b*.11)/255, a=.16+.2*(1-L), dim=1-.24*Math.max(0,.62-L)/.62; return [r,G,b].map(v=>Math.round(255*dim*(1-a+a*v/mx))) }
function lit(im,rgb){ const c=mk(im.width,im.height), g=c.getContext("2d"); g.drawImage(im,0,0); g.globalCompositeOperation="multiply"; g.fillStyle=`rgb(${rgb})`; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation="destination-in"; g.drawImage(im,0,0); return c }

/* ---------- 合成:bg 背景、F 每個人的圖(沒有就跳過) ---------- */
/* 白邊會蓋住四周:人跟著縮進框裡,腳才不會被切掉。回傳 [縮放, 往下移(以高為 1)] */
const inner=(P,W,H)=>{ if(P.r!=="white") return [1,0]; const U=Math.min(W,H); return [1-U*.215/H,U*.045/H] };
function paint(c,P,bg,F){ const W=c.width, H=c.height, g=c.getContext("2d"), U=Math.min(W,H); g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.filter="none"; g.globalCompositeOperation="source-over"; g.imageSmoothingQuality="high"; g.drawImage(bg,0,0,W,H);
  sprinkle(g,P,W,H,0); const [k,dy]=inner(P,W,H);
  P.w.forEach((w,i)=>{ const im=F[i]; if(!im) return; const [id,,,x,y,s]=w, cm=cmOf(id), h=s*cm*H*k, wd=im.width*h/im.height, top=((y+s-s*cm)*k+dy)*H, X=W/2+(x-.5)*W*k, feet=top+h*.985;
    if(feet<H*1.04){ g.save(); for(const [a,rx,ry,bl] of [[.2,.19,.02,.02],[.42,.12,.009,.006]]){ g.fillStyle=`rgba(18,8,14,${a})`; g.filter=`blur(${Math.max(1,bl*h*.6)}px)`; g.beginPath(); g.ellipse(X,feet,h*rx,h*ry,0,0,7); g.fill() } g.restore() }
    g.drawImage(im,X-wd/2,top,wd,h) });
  sprinkle(g,P,W,H,1);
  const lay=(op,col,a=1)=>{ g.globalCompositeOperation=op; g.globalAlpha=a; g.fillStyle=col; g.fillRect(0,0,W,H); g.globalCompositeOperation="source-over"; g.globalAlpha=1 };
  if(P.z==="cream"){ lay("soft-light","#FFE9CC",.5); lay("screen","#3A2A1C",.35) } else if(P.z==="film"){ lay("saturation","#808080",.22); lay("soft-light","#E8B878",.4); lay("lighten","#2B2028",.7) }
  else if(P.z==="cool"){ lay("saturation","#808080",.25); lay("soft-light","#BFD6EE",.5) } else if(P.z==="rose"){ lay("soft-light","#F08AA6",.5); lay("screen","#3E1220",.3) }
  else if(P.z==="night"){ lay("multiply","#9FB0E4",.5); lay("soft-light","#33509C",.35) } else if(P.z==="bw"){ lay("saturation","#808080"); lay("soft-light","#8A8A8A",.3) }
  if(P.b[0]!=="#"){ const v=g.createRadialGradient(W/2,H*.46,U*.42,W/2,H*.5,Math.hypot(W,H)*.56); v.addColorStop(0,"rgba(20,8,16,0)"); v.addColorStop(1,"rgba(20,8,16,.24)"); g.fillStyle=v; g.fillRect(0,0,W,H) }
  const dt=dateOf(P.d??S.day), yy=dt.getFullYear(), mo=dt.getMonth()+1, dd=dt.getDate(), cs=document.documentElement;
  if(P.r==="white"){ const b=U*.045, B=U*.17; g.fillStyle="#FBF9F5"; g.fillRect(0,0,W,b); g.fillRect(0,0,b,H); g.fillRect(W-b,0,b,H); g.fillRect(0,H-B,W,B); g.fillStyle="#5B4A52"; g.textAlign="center"; g.textBaseline="middle"; g.font=`400 ${Math.round(U*.05)}px ${getComputedStyle(cs).getPropertyValue("--sans")||"sans-serif"}`; g.fillText(`${yy}.${mo}.${dd}`,W/2,H-B*.52) }
  else if(P.r==="date"){ g.textAlign="right"; g.textBaseline="alphabetic"; g.font=`600 ${Math.round(U*.04)}px Archivo,monospace`; try{ g.letterSpacing=U*.006+"px" }catch(e){} g.shadowColor="rgba(255,90,20,.75)"; g.shadowBlur=U*.014; g.strokeStyle="rgba(150,40,0,.5)"; g.lineWidth=U*.0035; g.fillStyle="#FFA23E"; const dt_=`'${String(yy).slice(2)} ${mo} ${dd}`; g.strokeText(dt_,W-U*.055,H-U*(H>W*1.5?.16:.055)); g.fillText(dt_,W-U*.055,H-U*(H>W*1.5?.16:.055)); g.shadowBlur=0; try{ g.letterSpacing="0px" }catch(e){} } }
/* 光影:後面一層(front=0)、前面一層(front=1),位置照這張照片的編號固定 */
function sprinkle(g,P,W,H,front){ if(!P.g||P.g==="none") return; const r=rng(seedOf(P.g,front,P.i||"new")), U=Math.min(W,H), N={bokeh:[16,6],petal:[16,8],snow:[90,26],rain:[110,30]}[P.g]?.[front]||0, k=Math.sqrt(W*H)/U; g.save();
  for(let i=0;i<N*k;i++){ const x=r()*W, y=r()*H, a=r(), b=r();
    if(P.g==="bokeh"){ const R=U*(front?.03+.06*a:.02+.045*a), q=g.createRadialGradient(x,y,R*.2,x,y,R), c=["255,236,196","255,206,220","255,255,255"][Math.floor(b*3)], o=front?.16:.34; q.addColorStop(0,`rgba(${c},${o})`); q.addColorStop(.82,`rgba(${c},${o*1.15})`); q.addColorStop(1,`rgba(${c},0)`); g.globalCompositeOperation="screen"; g.fillStyle=q; g.beginPath(); g.arc(x,y,R,0,7); g.fill() }
    else if(P.g==="petal"){ const R=U*(front?.021+.02*a:.011+.012*a), q=g.createLinearGradient(0,-R,0,R); g.save(); g.translate(x,y); g.rotate(b*7); g.scale(.42+.4*a,1); if(front) g.filter=`blur(${U*.0022}px)`; q.addColorStop(0,"rgba(255,232,238,.95)"); q.addColorStop(.6,"rgba(255,204,218,.95)"); q.addColorStop(1,"rgba(244,158,182,.95)"); g.fillStyle=q;
      g.beginPath(); g.moveTo(0,R); g.bezierCurveTo(R*.75,R*.5,R*1.05,-R*.55,R*.3,-R); g.quadraticCurveTo(R*.1,-R*.92,0,-R*.7); g.quadraticCurveTo(-R*.1,-R*.92,-R*.3,-R); g.bezierCurveTo(-R*1.05,-R*.55,-R*.75,R*.5,0,R); g.fill(); g.restore() }
    else if(P.g==="snow"){ const R=U*(front?.006+.012*a*a:.0022+.005*a), q=g.createRadialGradient(x,y,0,x,y,R); q.addColorStop(0,"rgba(255,255,255,.95)"); q.addColorStop(.45,"rgba(255,255,255,.7)"); q.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=q; g.beginPath(); g.arc(x,y,R,0,7); g.fill() }
    else { const L=U*(front?.09:.055)*(1+a); g.strokeStyle=`rgba(222,234,250,${front?.34:.26})`; g.lineWidth=Math.max(1,U*(front?.0026:.0016)); g.beginPath(); g.moveTo(x,y); g.lineTo(x-L*.12,y+L); g.stroke() } }
  g.restore() }
/* 從存好的排法直接合成一張;回傳 canvas。小卡(cards.js)也用這個 */
async function render(P,W,H){ const c=mk(W,H), bg=await backdrop(P,W,H), rgb=lightOf(bg), F=[]; try{
    for(const w of P.w){ const im=await person(w[0],w[1],w[2],{s:w[6],c:w[7]},Math.min(2960,Math.round(w[5]*H*1.05))); F.push(lit(im,rgb)); free(im) }
    if(P.r==="white"||P.r==="date") try{ await document.fonts.load("600 40px Archivo","0123456789'") }catch(e){} paint(c,P,bg,F); return c } finally{ free(bg); F.forEach(free) } }
const toBlob=(c,t="image/webp",q=.9)=>new Promise(r=>c.toBlob(r,t,q));
window.PHOTO={render,person,backdrop,lightOf,lit,drop:()=>{ if(W) return; HAIRED.clear(); for(const q of BGI.values()) q.then(free).catch(()=>{}); BGI.clear() },toBlob,mk,free,PAPER,fileOf,FMT,SCENE,can,state:()=>({R,SEL,TAB,busy:BUSY,ready:!!W&&!BUSY&&!LOAD.size})};

/* ---------- 相簿裡的照片 ---------- */
const list=()=>S.photos=S.photos||[], rec=i=>list().find(p=>p.i===i), TH={}, TB={};
/* 大張:記住最近 2 張 */
const BIGS=new Map();
async function bigURL(P){ if(BIGS.has(P.i)) return BIGS.get(P.i); const [W,H]=FMT[P.f]||FMT.p, c=await render(P,W,H), b=await toBlob(c,"image/webp",.93); free(c); const u=URL.createObjectURL(b); BIGS.set(P.i,u); while(BIGS.size>3){ const [k,v]=BIGS.entries().next().value; BIGS.delete(k); if(v!==WALLU) setTimeout(()=>URL.revokeObjectURL(v),30000) } return u }
async function thumb(P,from){ if(TH[P.i]) return TH[P.i]; if(TB[P.i]) return TB[P.i]; return TB[P.i]=(async()=>{ let b=from?null:await IDB.get("pho:"+P.i);
    if(!(b instanceof Blob)){ const [W,H]=FMT[P.f]||FMT.p, k=480/Math.max(W,H)*(P.f==="p"?1.25:1), w=Math.round(W*k), h=Math.round(H*k), c=mk(w,h); let src=from; if(!src) src=await render(P,Math.round(w*1.6),Math.round(h*1.6)); const g=c.getContext("2d"); g.imageSmoothingQuality="high"; g.drawImage(src,0,0,w,h); if(!from) free(src); b=await toBlob(c,"image/webp",.84); free(c); await IDB.set("pho:"+P.i,b) }
    return TH[P.i]=URL.createObjectURL(b) })().finally(()=>{ delete TB[P.i] }) }
/* 畫面上等著圖的地方(一次做一張,看得到的才做) */
let Q=Promise.resolve(); const fill=(el,P)=>{ Q=Q.then(async()=>{ if(!el.isConnected) return; try{ const u=await thumb(P); if(el.isConnected){ el.style.backgroundImage=`url(${u})`; el.classList.remove("wait") } }catch(e){ if(el.isConnected){ el.classList.remove("wait"); el.classList.add("gone"); el.textContent="這張現在看不到" } } }) };
const ymd=d=>{ const t=dateOf(d); return `${t.getFullYear()}.${t.getMonth()+1}.${t.getDate()}` };

/* ---------- 手機相簿的三頁:紀念(cg.js)、照片、小卡(cards.js) ---------- */
let SEG="cg"; window.albumSeg=k=>{ if(k) SEG=k; return SEG };
const segs=()=>`<div class="mutabs alseg" role="tablist">${[["cg","紀念"],["pho","照片"],["card","小卡"]].map(([k,n])=>`<button role="tab" data-seg="${k}" aria-selected="${SEG===k}">${n}${k==="card"&&SEG!==k&&window.cardsNew?.()?`<i></i>`:""}</button>`).join("")}</div>`;
const _h=window.cgAlbumHTML, _b=window.cgAlbumBind, _n=window.cgNewCount, _o=window.cgAlbumOpen;
window.cgNewCount=()=>(_n?.()||0)+(window.cardsNew?.()?1:0);
window.cgAlbumOpen=()=>{ _o?.(); SEG=window.cardsNew?.()&&!(S.cgNew||[]).length?"card":"cg" };
window.cgAlbumHTML=()=>{ if(SEG==="cg") return _h().replace('<div class="cgchips">',segs()+'<div class="cgchips">');
  const L=list(); return `<div class="phead"><button class="pback" data-go="home">‹</button><b>相簿</b><span>${SEG==="pho"&&L.length?L.length+" 張":""}</span></div>${segs()}${SEG==="card"?`<div class="pscroll phcards">${window.cardsPhoneHTML?.()||""}</div>`
    :`<div class="pscroll phscroll"><button class="phnew" data-cam><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.4 6.4l1.3-2h4.6l1.3 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5.4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"/><circle cx="12" cy="12.8" r="3.6"/></svg>拍照</button>${L.length?`<div class="phgrid">${L.map(p=>`<button class="phth wait ${p.f}" data-ph="${p.i}" aria-label="${esc(p.w.map(w=>byId(w[0]).n).join("、"))},${ymd(p.d)}"></button>`).join("")}</div>`:`<p class="pempty">選一個人、一套衣服、一個地方,<br>幫她拍第一張照片。</p>`}</div>`}` };
window.cgAlbumBind=(B,re)=>{ B.querySelectorAll("[data-seg]").forEach(b=>b.onclick=()=>{ SEG=b.dataset.seg; re() }); if(SEG==="cg") return _b(B,re); if(SEG==="card") return window.cardsPhoneBind?.(B,re);
  B.querySelector("[data-cam]").onclick=()=>window.cameraOpen({done:re}); let io=null; const E=[...B.querySelectorAll("[data-ph]")];
  if(window.IntersectionObserver){ io=new IntersectionObserver(es=>es.forEach(x=>{ if(!x.isIntersecting) return; io.unobserve(x.target); const P=rec(x.target.dataset.ph); if(P) fill(x.target,P) }),{root:B.querySelector(".pscroll"),rootMargin:"200px"}) }
  E.forEach(e=>{ const P=rec(e.dataset.ph); if(TH[P.i]){ e.style.backgroundImage=`url(${TH[P.i]})`; e.classList.remove("wait") } else if(io) io.observe(e); else fill(e,P); e.onclick=()=>view(P.i,{done:re}) }) };

/* ---------- 看一張:她說的話、存到手機、設桌布、刪掉 ---------- */
let VW=null;
function shutV(f){ if(!VW) return; const e=VW; VW=null; e.classList.add("out"); setPause("phv",false); setTimeout(()=>e.remove(),220); f?.() }
const lineOf=P=>{ const q=P.q, l=q&&TX.SNAP[q[0]]?.[q[1]]?.[q[2]]; return l?[q[0],...l]:null };
function view(i,{fresh,done}={}){ const P=rec(i); if(!P) return; if(VW) shutV(); const L=lineOf(P), nm=P.w.map(w=>byId(w[0]).n).join("、"), sc=sceneOf(P.b);
  const e=VW=document.createElement("div"); e.className="phv"+(fresh?" fresh":""); e.setAttribute("role","dialog"); e.setAttribute("aria-label","照片");
  e.innerHTML=`<div class="phvl ${P.f}"><div class="phpic"><img alt="${esc(nm)}"></div></div><div class="phvr"><button class="cvx" aria-label="關閉">✕</button>
      ${L?`<div class="phsay" style="--c:${byId(L[0]).c}"><i class="pface" style="--c:${byId(L[0]).c};background-image:url(${spr(L[0],null,L[2])})"></i><p><b>${esc(byId(L[0]).n)}</b>${esc(L[1])}</p></div>`:""}
      <p class="phinfo">${ymd(P.d)}${sc&&P.b[0]!=="#"?`・${esc(sc[1])}`:""}<br>${esc(nm)}</p>
      <div class="phbt"><button class="cvok" data-save>存到手機</button><button class="cvs" data-wall>${S.phone?.wall==="pho"&&S.phone.wallP===P.i?"已經是桌布":"設成遊戲裡的桌布"}</button>${fresh?`<button class="cvs" data-again>再拍一張</button>`:""}<button class="phdel" data-del>刪掉這張</button></div></div>`;
  $("#stage").appendChild(e); setPause("phv",true); const im=e.querySelector("img"); thumb(P).then(u=>{ if(!im.src) im.src=u }).catch(()=>{});
  bigURL(P).then(u=>{ if(VW===e){ im.src=u; e.dataset.ready=1 } }).catch(x=>{ err(x); if(VW===e&&!im.src) e.querySelector(".phpic").innerHTML=`<p>這張要用的衣服現在讀不到,<br>有網路的時候再打開一次。</p>` });
  const out=()=>shutV(()=>{ done?.(); if(fresh) shut() }); e.querySelector(".cvx").onclick=out; BACKV=out;
  const ag=e.querySelector("[data-again]"); if(ag) ag.onclick=()=>shutV();
  e.querySelector("[data-save]").onclick=async b=>{ const t=b.currentTarget; t.disabled=true; try{ await window.saveImage?.(await bigURL(P),`完美女團_${nm}_${ymd(P.d)}_${P.i}`,true) }catch(x){ err(x); toast2("這張要用的衣服現在讀不到,有網路的時候再試一次") } t.disabled=false };
  e.querySelector("[data-wall]").onclick=b=>{ const p=window.phoneData(); p.wall="pho"; p.wallP=P.i; p.wallSet=true; save(); b.currentTarget.textContent="已經是桌布"; toast2("打開手機就看得到了"); WALLU=""; wallGo() };
  let sure=0; e.querySelector("[data-del]").onclick=b=>{ if(!sure){ sure=1; b.currentTarget.textContent="真的要刪掉嗎?再按一次"; return } S.photos=list().filter(x=>x.i!==P.i); IDB.del("pho:"+P.i); delete TH[P.i]; if(S.phone?.wall==="pho"&&S.phone.wallP===P.i){ S.phone.wall="title"; S.phone.wallSet=false; WALLU="" } save(true); toast2("刪掉了"); if(fresh) shutV(); else out() } }
let BACKV=null;

/* ---------- 遊戲裡手機的桌布 ---------- */
let WALLU="", WBUSY=false;
async function wallGo(){ const p=S.phone; if(p?.wall!=="pho"||WBUSY) return; const P=rec(p.wallP), c=window.cardWall?.(p.wallP); if(!P&&!c) return; WBUSY=true;
  try{ const u=c?await c:await bigURL(P); WALLU=u; document.querySelectorAll(".pwall.pho").forEach(e=>{ e.style.backgroundImage=`url(${u})` }) }catch(e){ err(e); if(P) try{ const u=await thumb(P); document.querySelectorAll(".pwall.pho").forEach(x=>{ x.style.backgroundImage=`url(${u})` }) }catch(q){} } WBUSY=false }
window.photoWall={has:()=>!!(S.phone?.wallP&&(rec(S.phone.wallP)||window.cardWall?.(S.phone.wallP,1))),html:()=>{ const P=rec(S.phone.wallP), f=P?P.f:"c"; if(!WALLU) setTimeout(wallGo,0); const bg=WALLU||TH[S.phone.wallP]; return (f==="p"?"":`<div class="pwall pho blur"${bg?` style="background-image:url(${bg})"`:""}></div>`)+`<div class="pwall pho ${f}"${bg?` style="background-image:url(${bg})"`:""}></div>` },reset:()=>{ WALLU="" }};

/* ---------- 相機 ---------- */
let W=null, R=null, SEL=null, TAB="who", BG=null, DONE=null, BUSY=false, TIME=null, CAT="all", CNT=60, LAST=null, seq=0, raf=0, FAV=false, COLR=""; const LOAD=new Map(), FIG={};   // FIG[成員]={key, raw 讀好的圖, im 打過光的, w 用的設定}
const PV=p=>{ const [a,b]=FMT[p], k=1000/Math.max(a,b); return [Math.round(a*k),Math.round(b*k)] };
const hairNow=id=>{ const h=window.HAIR?.get?.(id); return [h?.s||"",h?.c||""] };
const wearNow_=id=>{ let o=null; try{ o=outfitAt(id,S.where?.[id]||"living",S.slot) }catch(e){} return spriteOf(id,o)?o:"" };
const nowT=()=>({0:"dawn",1:"day",2:"day",3:"evening",4:"night"}[S.slot]||"day");
const put=(id,o)=>{ const [y,s]=SHOT[R.f][R.sh]; return [id,o??wearNow_(id),"smile",.5,y,s,...hairNow(id)] };
/* 直式放三個人以上:半身排成前後兩排,後面的頭才不會被擋住。每格 [左右, 往下移] */
const ROW2={3:[[.5,0],[.25,.1],[.76,.1]],4:[[.33,0],[.7,0],[.17,.13],[.85,.13]],5:[[.5,0],[.17,.012],[.83,.012],[.33,.14],[.69,.14]]};
const spread=()=>{ const n=R.w.length, T=R.f==="p"&&R.sh==="half"&&ROW2[n], X=SPREAD[n]||SPREAD[5], k=R.f==="p"&&n>1?1.12:1; R.w.forEach((w,i)=>{ fit(w); if(T){ w[3]=T[i][0]; w[4]=+(w[4]-.03+T[i][1]).toFixed(3); w[5]=n>3?1.1:1.25 } else w[3]=+(.5+(X[i]-.5)*k).toFixed(3) }) };
const fit=w=>{ const [y,s]=SHOT[R.f][R.sh]; w[4]=y; w[5]=s };
/* 第 1 個人是最早選的;畫的時候最後選的在最前面。剛排開時中間的人要在前面,所以倒過來放 */
const fresh=(id,o)=>{ const T=nowT(); TIME=T; R={f:"p",sh:"half",b:fileOf("river",T),x:.5,l:1,z:"none",g:"none",r:"none",w:[]}; R.w=[put(id,o)]; SEL=id };
function shut(){ if(!W) return; const e=W; W=null; cancelAnimationFrame(raf); raf=0; LAST=R; for(const k in FIG){ free(FIG[k].raw); free(FIG[k].im); delete FIG[k] } LOAD.clear(); free(BG?.c); BG=null; HAIRED.clear(); for(const q of BGI.values()) q.then(free).catch(()=>{}); BGI.clear(); e.classList.add("out"); setPause("cam",false); setTimeout(()=>{ free(e.querySelector("canvas")); e.remove() },220); const f=DONE; DONE=null; f?.() }
window.cameraOpen=({id,of,done}={})=>{ if(W) shut(); DONE=done||null; if(LAST&&!of&&LAST.w.every(w=>!w[1]||spriteOf(w[0],w[1]))){ R=LAST; SEL=R.w.some(w=>w[0]===SEL)?SEL:R.w[0][0] } else fresh(id||"ys",of); TIME=timeOf(R.b)||TIME||nowT(); TAB=of?"bg":"who"; CAT="all"; FAV=false; COLR="";
  W=document.createElement("div"); W.className="cvw phw"; W.setAttribute("role","dialog"); W.setAttribute("aria-label","拍照");
  W.innerHTML=`<div class="cvl phl"><div class="phf"><canvas></canvas><i class="cvm" hidden></i><span class="cvb" hidden></span></div></div>
    <div class="cvr"><header><nav role="tablist">${[["who","人物"],["wear","衣服"],["hair","髮型"],["bg","場景"],["fx","效果"]].map(([k,t])=>`<button role="tab" data-t="${k}">${t}</button>`).join("")}</nav><button class="cvx" aria-label="關閉">✕</button></header><div class="cvp"></div>
    <footer><span class="phfav"></span><p></p><button class="phshot" aria-label="拍照"><i></i></button></footer></div>`;
  $("#stage").appendChild(W); setPause("cam",true); W.querySelector(".cvx").onclick=shut; W.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ TAB=b.dataset.t; panel() }); W.querySelector(".phshot").onclick=snap; hands(W.querySelector(".phf")); size(); panel(); sync() };
window.cameraBack=()=>{ if(VW){ BACKV?.(); return true } if(!W) return false; shut(); return true };
function size(){ const f=W.querySelector(".phf"), c=f.querySelector("canvas"), [w,h]=PV(R.f); c.width=w; c.height=h; W.dataset.f=R.f; f.style.aspectRatio=`${w}/${h}` }
/* 需要的東西讀好再畫:背景、每個人。讀到一半先看舊的 */
function sync(){ if(!W) return; const me=W, [w,h]=PV(R.f), bk=[R.b,R.l,Math.round(R.x*60),R.f].join("|");
  if(BG?.want!==bk){ (BG=BG||{}).want=bk; backdrop(R,w,h).then(c=>{ if(W!==me||BG.want!==bk){ free(c); return } const was=BG.c; BG.c=c; BG.key=bk; free(was); const L=String(lightOf(c)); if(L!==BG.light){ BG.light=L; for(const k in FIG){ free(FIG[k].im); FIG[k].im=lit(FIG[k].raw,BG.light) } } draw() }).catch(e=>{ if(W!==me) return; BG.want=null; err(e); toast2("這個場景現在讀不到,先換別的") }) }
  for(const q of R.w){ const id=q[0], key=[q[1],q[2],q[6],q[7]].join("|"); if(FIG[id]?.key===key||LOAD.get(id)===key) continue; LOAD.set(id,key); const snapW=[...q];
    person(id,q[1],q[2],{s:q[6],c:q[7]},2000).then(c=>{ if(W!==me||LOAD.get(id)!==key){ free(c); return } LOAD.delete(id); const o=FIG[id]; FIG[id]={key,raw:c,im:lit(c,BG?.light||"255,255,255"),w:snapW}; if(o){ free(o.raw); free(o.im) } draw(); badge() })
      .catch(e=>{ if(W!==me||LOAD.get(id)!==key) return; LOAD.delete(id); const cur=R.w.find(x=>x[0]===id), ok=FIG[id]?.w; const wore=q[1]; if(cur){ if(ok) for(const i of [1,2,6,7]) cur[i]=ok[i]; else if(cur[1]){ cur[1]=""; cur[6]=""; cur[7]="" } }
        toast2(wore?`「${ITEMS[wore]?.name||"這套"}」現在下載不到,有網路的時候再試`:"現在讀不到,等一下再試"); if(!ok&&!wore) err(e); sync(); panel(); badge() }) }
  draw(); badge() }
let bT=0; function badge(){ if(!W) return; const b=W.querySelector(".cvb"), on=LOAD.size>0; W.querySelector(".phshot").disabled=on||BUSY; clearTimeout(bT); if(!on){ b.hidden=true; return } const n=[...LOAD.keys()].map(i=>byId(i).n).join("、"); bT=setTimeout(()=>{ if(W&&LOAD.size){ b.textContent=`${n}在換衣服…`; b.hidden=false; bT=setTimeout(()=>{ if(W&&LOAD.size) b.textContent="還在下載這套衣服,也可以先換別套" },9000) } },400) }
const draw=()=>{ if(!raf) raf=requestAnimationFrame(()=>{ raf=0; if(!W||!BG?.c) return; const P={...R,d:S.day}; paint(W.querySelector("canvas"),P,BG.c,R.w.map(q=>FIG[q[0]]?.im)); W.dataset.ready=++seq; mark() }) };
function mark(){ const m=W.querySelector(".cvm"), q=R.w.find(x=>x[0]===SEL); m.hidden=!q||R.w.length<2; if(!q) return; const [k,dy]=inner(R,...PV(R.f)); m.style.left=(.5+(q[3]-.5)*k)*100+"%"; m.style.top=Math.max(1.5,((q[4]+q[5]*(1-cmOf(q[0])))*k+dy)*100-(R.f==="p"?2.4:4))+"%"; m.style.setProperty("--c",byId(q[0]).c) }
/* 手勢:拖人移動、兩指(滾輪)縮放、拖背景換角度、點人選她 */
function hands(f){ const P=new Map(); let mode=null, st=null, moved=false; const ratio=()=>{ const q=f.getBoundingClientRect(); return [q,q.width,q.height] };
  const at=e=>{ const [q,w,h]=ratio(), [k,dy]=inner(R,w,h), x=.5+((e.clientX-q.left)/w-.5)/k, y=((e.clientY-q.top)/h-dy)/k, a=h/w; let hit=null; for(const r of R.w) if(Math.abs(x-r[3])<r[5]*.11*a+.02&&y>r[4]-.02&&y<r[4]+r[5]) hit=r; return hit };
  const gap=()=>{ const [a,b]=[...P.values()]; return Math.hypot(a[0]-b[0],a[1]-b[1]) };
  const zoom=(q,s)=>{ const k=Math.max(.3,Math.min(4,s)), head=.12; q[4]=+(q[4]+(q[5]-k)*head*.5).toFixed(3); q[5]=+k.toFixed(3); q[4]=Math.max(-.35,Math.min(.85,q[4])) };
  f.onpointerdown=e=>{ if(BUSY) return; try{ f.setPointerCapture(e.pointerId) }catch(x){} P.set(e.pointerId,[e.clientX,e.clientY]); if(P.size===1){ const h=at(e); moved=false; if(h&&h[0]!==SEL){ SEL=h[0]; panel(); mark() } mode=h?"who":"bg"; const q=h||R.w.find(x=>x[0]===SEL); st={x:e.clientX,y:e.clientY,q,ox:q[3],oy:q[4],bx:R.x} } else if(P.size===2){ const q=R.w.find(x=>x[0]===SEL); mode="zoom"; st={q,g:gap(),s:q[5]} } };
  f.onpointermove=e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId,[e.clientX,e.clientY]); const [,w,h]=ratio(); if(mode==="zoom"&&P.size===2){ zoom(st.q,st.s*gap()/Math.max(20,st.g)); draw(); return } if(P.size>1||!st) return; const dx=(e.clientX-st.x)/w, dy=(e.clientY-st.y)/h; if(!moved&&Math.hypot(dx*w,dy*h)<5) return; moved=true;
    if(mode==="who"){ st.q[3]=+Math.max(-.05,Math.min(1.05,st.ox+dx)).toFixed(3); st.q[4]=+Math.max(-.35,Math.min(.85,st.oy+dy)).toFixed(3); draw() } else if(mode==="bg"&&R.b[0]!=="#"){ R.x=+Math.max(0,Math.min(1,st.bx-dx*(R.f==="p"?.45:1.4))).toFixed(3); sync() } };
  const up=e=>{ P.delete(e.pointerId); if(P.size===1){ mode=null; st=null } if(!P.size) mode=null }; f.onpointerup=up; f.onpointercancel=up;
  f.addEventListener("wheel",e=>{ e.preventDefault(); const q=R.w.find(x=>x[0]===SEL); zoom(q,q[5]*(e.deltaY<0?1.06:.943)); draw() },{passive:false}) }

/* ---------- 選項 ---------- */
const chips=(k,L,on,ex)=>`<div class="cvc">${L.map(([v,t])=>`<button data-${k}="${v}" aria-pressed="${String(on)===String(v)}">${ex?ex(v):""}${t}</button>`).join("")}</div>`;
const CATS=[["all","全部"],["日常・外出","外出"],["日常・居家","居家"],["日常・睡衣","睡衣"],["練習","練習"],["打歌舞台","打歌"],["寫真","寫真"],["節日","節日"],["綜藝","綜藝"],["演唱會","演唱會"],["頒獎典禮","頒獎"],["機場","機場"]], occ=l=>l.occasion==="日常"?"日常・外出":l.occasion;
const looks=id=>{ const sl=slotOfMid(id), n=wearNow_(id); return (typeof wLooks==="function"?wLooks():[]).filter(l=>l.members?.[sl]?.sprites).sort((a,b)=>(b.code===n)-(a.code===n)||(b.updatedAt||0)-(a.updatedAt||0)) };
/* 最愛排前面;最愛、色系的篩選和衣櫃用同一套(wardrobe.js 的 WTONE) */
const sift=(L,id)=>{ const T=window.WTONE; if(!T) return L; const F=T.favSet(), t=new Map(); return L.filter(l=>(CAT==="all"||occ(l)===CAT)&&(!FAV||T.favHas(l,F))&&(!COLR||(t.set(l,T.hit(l,COLR,id)),t.get(l)))).sort((a,b)=>T.favHas(b,F)-T.favHas(a,F)||(COLR?t.get(b)-t.get(a):0)) };
const foot_=()=>{ const q=R.w.find(x=>x[0]===SEL); const on=TAB==="wear"&&!!ITEMS[q?.[1]], f=W.querySelector(".phfav"); f.innerHTML=on&&window.WTONE?window.WTONE.favBtn(q[1]):""; if(on) window.WTONE?.bindFav(f); W.querySelector("footer p").textContent=on?ITEMS[q[1]].name||"":TAB==="wear"?"":S.flags?.camTip?"":"在畫面上拖她移動,兩指放大縮小,拖背景換角度" };
function panel(){ if(!W) return; const P=W.querySelector(".cvp"), k=TAB+SEL+CAT+FAV+COLR, y=P.dataset.k===k?P.scrollTop:0; if(P.dataset.k!==k) CNT=60; P.onscroll=null; P.dataset.k=k; W.querySelectorAll("[data-t]").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===TAB)); const q=R.w.find(x=>x[0]===SEL), nm=byId(SEL).n, grp=()=>R.w.length>1&&!!ITEMS?.[q[1]]&&R.w.some(x=>x[1]!==q[1]&&spriteOf(x[0],q[1])); let h="";
  const row=`<div class="cvmb">${IDS.map(id=>{ const on=R.w.some(x=>x[0]===id); return `<button data-m="${id}" aria-pressed="${id===SEL}" class="${on?"in":""}" style="--c:${byId(id).c}"><i style="background-image:url(${spr(id,null,"smile")})"></i>${byId(id).n}</button>` }).join("")}</div>`;
  if(TAB==="who") h=`${row}<h5>${nm}的表情${R.w.length>1?`<button class="cvall" data-front>站到前面</button><button class="cvall" data-out>不入鏡</button>`:""}</h5><div class="cvc phex">${EX.map(([v,t])=>`<button data-e="${v}" aria-pressed="${q[2]===v}">${t}</button>`).join("")}</div><h5>鏡頭</h5>${chips("sh",Object.entries(SN),R.sh)}`;
  const lk=l=>`<button data-of="${esc(l.code)}" aria-pressed="${q[1]===l.code}"><i data-ref="${esc(l.members[slotOfMid(SEL)].img||"")}"></i><small>${esc(l.name||l.code)}</small></button>`;
  /* 挑衣服只換選到的那一格,不整頁重畫(捲了幾百套也不會頓) */
  const wear=b=>{ b.onclick=()=>{ q[1]=b.dataset.of; P.querySelectorAll("[data-of]").forEach(x=>x.setAttribute("aria-pressed",x===b)); const a=P.querySelector("[data-all]"); if(a) a.hidden=!grp(); foot_(); sync() } };
  if(TAB==="wear"){ const L=looks(SEL), has=new Set(L.map(occ)), C=CATS.filter(([c])=>c==="all"||has.has(c)), V=(C.some(c=>c[0]===CAT)||(CAT="all"),sift(L,SEL)), T=window.WTONE;
    h=`${R.w.length>1?row:""}<div class="cvc phcat">${C.map(([v,t])=>`<button data-cat="${v}" aria-pressed="${CAT===v}">${t}</button>`).join("")}</div>${T?`<div class="phtn"><button data-ff aria-pressed="${FAV}" aria-label="只看最愛">${T.HEART}</button>${T.dots(COLR,"tn")}</div>`:""}<button class="cvall phgrp" data-all ${grp()?"":"hidden"}>大家都穿這套</button>
      <div class="phlk"><button data-rnd><i class="dice"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 7H7l8.600 10h4.200M3.600 17H7l2.300-2.700M13.300 9.700 15.600 7h4.200M17.600 4.600 20 7l-2.400 2.400M17.600 14.600 20 17l-2.400 2.400"/></svg></i><small>幫我挑</small></button>${CAT==="all"&&!FAV&&!COLR?`<button data-of="" aria-pressed="${!q[1]}"><i style="background-image:url(${spr(SEL,null,"neutral")})"></i><small>白 T</small></button>`:""}${V.slice(0,CNT).map(lk).join("")}</div>${V.length||!FAV&&!COLR?"":`<p class="cvtip">${FAV&&!(S.favLooks||[]).length?"選一套衣服,按下面的愛心,就會收在這裡。":"沒有符合的衣服。換一個分類或顏色試試。"}</p>`}`;
    if(V.length>CNT) P.onscroll=()=>{ if(P.scrollTop+P.clientHeight<=P.scrollHeight-400) return; const A=V.slice(CNT,CNT+60); CNT+=60; if(CNT>=V.length) P.onscroll=null;
      const box=P.querySelector(".phlk"), n=box.children.length; box.insertAdjacentHTML("beforeend",A.map(lk).join("")); const N=[...box.children].slice(n); N.forEach(wear); lazy(P,N) } }   // 衣服很多:一次先放 60 套,捲到底只接後面的,前面的不重畫
  if(TAB==="hair"){ const H=window.HAIR||{}, mm=spriteOf(SEL,q[1]), lock=mm&&(SEL==="ys"||((mm.hs||"0")!=="0"&&(SEL==="hy"||SEL==="he")))&&!window.hairBare?.(mm), now=hairNow(SEL), same=now[0]===(q[6]||"")&&now[1]===(q[7]||"");
    const CL=Object.entries(H.COLOR||{}), pk=H.PICKS?.[SEL]||[], sw=c=>`rgb(${c[3]})`; CL.sort((a,b)=>pk.includes(b[0])-pk.includes(a[0]));
    h=`${R.w.length>1?row:""}<h5>${nm}的髮型${same?"":`<button class="cvall" data-hnow>照她現在的</button>`}</h5>${lock?`<p class="cvtip">這套衣服只能換髮色。</p>`:`<div class="cvc">${(H.STYLE?.[SEL]||[]).map(([v,t])=>`<button data-hs="${v}" aria-pressed="${(q[6]||"0")===v}">${t}</button>`).join("")}</div>`}
      <h5>髮色</h5><div class="phhc"><button data-hc="" aria-pressed="${!q[7]}"><i class="orig"></i><small>原本</small></button>${CL.map(([k2,c])=>`<button data-hc="${k2}" aria-pressed="${q[7]===k2}"><i style="background:linear-gradient(145deg,${sw(c)} 20%,rgb(${c[2]}) 62%,rgb(${c[1]}))"></i><small>${c[0]}</small></button>`).join("")}</div>` }
  if(TAB==="bg"){ const cur=sceneOf(R.b)?.[0], s=ALL.find(x=>x[0]===cur), L=s?.[2]||T4, t=timeOf(R.b); h=`${cur?.[0]!=="#"&&L.length>1?`<div class="phtm">${chips("tm",T4.filter(x=>L.includes(x)).map(x=>[x,TN[x]]),t)}</div>`:""}
      ${SCENE.map(([g,A])=>{ const V=A.filter(can); return V.length?`<h5>${g}</h5><div class="phbg">${V.map(([k2,n])=>{ const i=ALL.findIndex(x=>x[0]===k2), p=PAPER[k2.slice(1)]; return `<button data-bg="${k2}" aria-pressed="${cur===k2}"><i style="${k2[0]==="#"?`background:linear-gradient(160deg,${p[0]},${p[1]})`:`background-position:${i%6*20}% ${Math.floor(i/6)*100/(ROWS-1)}%`}"></i>${n}</button>` }).join("")}</div>`:"" }).join("")}` }
  if(TAB==="fx") h=`<h5>尺寸</h5>${chips("f",Object.entries(FMT).map(([k2,v])=>[k2,v[2]]),R.f)}<h5>色調</h5>${chips("z",TONE,R.z)}<h5>光影</h5>${chips("g",FX,R.g)}${R.b[0]==="#"?"":`<h5>背景</h5>${chips("l",BLUR,R.l)}`}<h5>邊框</h5>${chips("r",FR,R.r)}`;
  P.innerHTML=h; P.scrollTop=y; foot_();
  const on=(s,f)=>P.querySelectorAll(s).forEach(b=>b.onclick=()=>{ f(b.dataset); panel(); sync() });
  P.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ const id=b.dataset.m; if(!R.w.some(x=>x[0]===id)){ R.w.push(put(id)); if(R.w.length>1&&R.sh==="near") R.sh="half"; spread() } SEL=id; CAT="all"; panel(); sync() });
  on("[data-e]",d=>q[2]=d.e); on("[data-sh]",d=>{ R.sh=d.sh; if(R.w.length>2) spread(); else R.w.forEach(fit) }); on("[data-front]",()=>{ R.w=[...R.w.filter(x=>x!==q),q] }); on("[data-out]",()=>{ R.w=R.w.filter(x=>x!==q); const o=FIG[SEL]; if(o){ free(o.raw); free(o.im); delete FIG[SEL] } LOAD.delete(SEL); SEL=R.w.at(-1)[0]; spread() });
  P.querySelectorAll("[data-of]").forEach(wear);
   on("[data-all]",()=>R.w.forEach(x=>{ if(spriteOf(x[0],q[1])) x[1]=q[1] })); on("[data-rnd]",()=>{ const V=(window.WTONE?sift(looks(SEL),SEL):looks(SEL)).filter(l=>l.code!==q[1]); if(V.length) q[1]=V[Math.floor(Math.random()*V.length)].code });
  on("[data-hs]",d=>q[6]=d.hs==="0"?"":d.hs); on("[data-hc]",d=>q[7]=d.hc); on("[data-hnow]",()=>{ [q[6],q[7]]=hairNow(SEL) });
  on("[data-bg]",d=>{ R.b=fileOf(d.bg,TIME||nowT()); R.x=.5 }); on("[data-tm]",d=>{ TIME=d.tm; R.b=fileOf(sceneOf(R.b)[0],TIME) });
  P.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{ R.f=b.dataset.f; spread(); size(); panel(); sync() }); on("[data-z]",d=>R.z=d.z); on("[data-g]",d=>R.g=d.g); on("[data-l]",d=>R.l=+d.l); on("[data-r]",d=>R.r=d.r);
  { const f=P.querySelector("[data-ff]"); if(f) f.onclick=()=>{ FAV=!FAV; panel(); P.scrollTop=0 } } P.querySelectorAll("[data-tn]").forEach(b=>b.onclick=()=>{ COLR=COLR===b.dataset.tn?"":b.dataset.tn; panel(); P.scrollTop=0 });
  P.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{ CAT=b.dataset.cat; panel(); P.scrollTop=0 }); const c=P.querySelector(".phcat [aria-pressed=true]"); if(c){ const r=c.parentElement; r.scrollLeft=c.offsetLeft-r.offsetLeft-(r.clientWidth-c.offsetWidth)/2 }
  lazy(P) }
/* 衣服小圖:捲到的才讀 */
let IO=null; function lazy(P,add){ if(!add){ IO?.disconnect(); IO=null } const E=(add?add.map(b=>b.querySelector("i[data-ref]")):[...P.querySelectorAll("i[data-ref]")]).filter(e=>e?.dataset.ref); if(!E.length) return; const go=e=>getThumb(e.dataset.ref).then(u=>{ if(u&&e.isConnected) e.style.backgroundImage=`url(${u})` }).catch(()=>{});
  if(!window.IntersectionObserver){ E.slice(0,40).forEach(go); return } IO=IO||new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ IO.unobserve(x.target); go(x.target) } }),{root:P,rootMargin:"160px"}); E.forEach(e=>IO.observe(e)) }
const ROWS=Math.ceil(ALL.filter(s=>s[0][0]!=="#").length/6);

/* ---------- 按快門 ---------- */
const bond=id=>Math.max(0,(window.STAGE_RANK||[]).indexOf(window.stageOfXp?.(id)||"戒備"));
function say(w){ const ids=w.map(x=>x[0]), id=ids[Math.floor(Math.random()*ids.length)], near=w.length===1&&w[0][5]>=(R.f==="p"?2:2.5), k=w.length>1?"G":near&&Math.random()<.6?"C":bond(id)>=2?"B":"A", L=TX.SNAP[id][k], last=S.photos?.[0]?.q; let i=Math.floor(Math.random()*L.length); if(last&&last[0]===id&&last[1]===k&&last[2]===i) i=(i+1)%L.length; return [id,k,i] }
async function snap(){ if(!W||BUSY||LOAD.size) return; if(list().length>=MAX){ toast2(`相簿放滿 ${MAX} 張了,先刪掉幾張再拍`); return }
  BUSY=true; badge(); const me=W, P=JSON.parse(JSON.stringify(R)); delete P.sh; P.i=Date.now().toString(36); P.d=S.day; P.m=Math.round(S.min); P.q=say(P.w); const fl=document.createElement("i"); fl.className="phflash"; me.querySelector(".phf").appendChild(fl); window.feedback?.("m"); setTimeout(()=>fl.remove(),500);
  try{ const [w,h]=FMT[P.f], c=await render(P,w,h), b=await toBlob(c,"image/webp",.93); await thumb(P,c); free(c); BIGS.set(P.i,URL.createObjectURL(b)); list().unshift(P); (S.flags=S.flags||{}).camTip=1; save(true); BUSY=false; if(W===me){ badge(); panel(); view(P.i,{fresh:1}) } }
  catch(e){ BUSY=false; err(e); toast2("這張沒有拍成,再按一次看看"); badge() } }
window.photoView=view;

/* 這台裝置上留著的小圖:照片、小卡已經不在存檔裡的(重新開始、換存檔、換雲端進度)清掉。刪錯也沒關係,看的時候會照排法再做 */
const tidy=window.photoTidy=async()=>{ if(W||window.SANDBOX||document.querySelector("#otherTab")) return 0; const K=await IDB.keys(), C=window.cardKeys?.()||null, mine=new Set(list().map(p=>p.i)); let n=0;
  for(const k of K){ if(typeof k!=="string") continue; if(k.startsWith("pho:")?!mine.has(k.slice(4)):k.startsWith("card:")&&C&&!C.has(k.slice(5))){ await IDB.del(k); n++ } } return n };
setTimeout(()=>(window.requestIdleCallback||(f=>f()))(()=>tidy().catch(err)),90000);
})();
