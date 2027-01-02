"use strict";
/* =====================================================================
   專輯小卡(2027-01-02,使用者同意的「拍照和小卡」;合成照片的部分在 photo.js,文字在 photo_text.js)
   每張專輯發行以後,公司會送來一箱:5 本,每本 2 張。一張專輯有 10 款(五個人的概念照、五個人的自拍),
   ・不收錢、不花行動、不花時間、不加分,沒有期限。舊存檔已經發行的專輯也各有一箱。
   ・一箱一定是 6–8 款,所以重複的張數剛好等於還沒有的款數,每一款最多重複一張:重複的拿去和成員換,一定收得齊。
   ・最後一本多夾一張成員偷放的拍立得(寫給代表的,不能換)。
   ・入口:手機「相簿 → 小卡」。拆到一半關掉,下次從那一本接著拆。
   資料:S.cards[第幾張]={ d:[10 張的款式,照拆開的順序], o:拆到第幾本, w:一起拆的人, day, t:[[換到的款式, 拿出去的款式, 跟誰換],…],
        p:{款式:照片的排法(格式和 S.photos 的一張相同)}, z:拍立得的排法, q:拍立得是誰 }。款式 0–4 是概念照、5–9 是自拍,都照藝瑟、泰梨、日和、夏恩、河嵐的順序。
        照片只存排法,不佔雲端;合成好的圖放在這台裝置(IDB 的 card:第幾張:款式:排法的記號)。出道專輯用現成的成員預告照,前三張專輯的自拍用 STARLOG 的照片。
   S.cardSeen:看過小卡頁時已經發行幾張(有新的才亮點);S.cardTold:提醒過幾張。
   ===================================================================== */
(()=>{
const TX=window.PHOTO_TEXT, IDS=["ys","tr","hy","he","hr"], CW=720, CH=1112, PACK=5, err=e=>window.logErr?.("小卡",e);
const PALS=[["#8E1C3C","#2A0A18"],["#3E4F8C","#121833"],["#8A5A2E","#2B1A0C"],["#2F6B57","#0D211A"],["#6B3F7E","#1F1028"]];   // 沒有封面時的顏色,和手機「音樂」一樣
const rel=()=>(S.promoHist||[]).map((p,i)=>({...p,n:i+1})).filter(p=>p.start!=null&&p.start<=S.day);
const box=n=>S.cards?.[n]||null, kindOf=n=>n===1?"出道專輯":`第 ${n-1} 次回歸`, nameOf=n=>{ const a=window.albumList?.().find(x=>x.n===n); return a?.name||a?.title||kindOf(n) };
const whoOf=i=>IDS[i%5], verOf=i=>i<5?"概念照":"自拍", label=i=>`${byId(whoOf(i)).n}・${verOf(i)}`;
/* 她平常怎麼叫另一個人 */
const callOf=(a,b)=>{ const n=byId(b).n; if(a==="hr"||(a==="hy"&&b!=="hr")||(a==="he"&&b==="ys")) return n+"歐尼"; return a==="hy"?n+"醬":n };
const say=(a,t,b)=>t.replace(/\{X\}/g,b?callOf(a,b):"");
const backOf=(n,i)=>{ const A=i<5, L=TX.BACK[whoOf(i)][A?"c":"s"]; return L[n<=6?n-1:A?1+(n-2)%5:3+(n-1)%3] };
/* 現在手上有什麼:{款式:張數} */
function have(n){ const b=box(n), H={}; if(!b) return H; b.d.slice(0,b.o*2).forEach(i=>H[i]=(H[i]||0)+1); for(const [g,a] of b.t||[]){ H[a]--; H[g]=(H[g]||0)+1 } return H }
const kinds=n=>Object.values(have(n)).filter(x=>x>0).length, done=n=>(box(n)?.o||0)>=PACK;
/* 沒有的那一款在誰手上:大多是別的成員,偶爾是她自己留著 */
const holder=(n,i)=>{ const r=rng(seedOf("hold",n,i)), me=whoOf(i); if(r()<.25) return me; const L=IDS.filter(x=>x!==me); return L[Math.floor(r()*L.length)] };

/* ---------- 一箱的內容(第一次打開時決定,之後不變) ---------- */
const pick=(L,r)=>L[Math.floor(r()*L.length)], shuf=(L,r)=>{ const a=[...L]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a };
function draw(n){ const r=rng(seedOf("box",n,rel()[n-1]?.title||"")), all=shuf([0,1,2,3,4,5,6,7,8,9],r), u=all.slice(0,6+Math.floor(r()*3)), L=[...u,...shuf(u,r).slice(0,10-u.length)];
  for(let k=0;k<200;k++){ const a=shuf(L,r); if([0,2,4,6,8].every(i=>a[i]!==a[i+1])) return a } const a=u.concat(L.slice(u.length)); return a }   // 同一本的兩張不會一樣
const slotOfMid=mid=>Object.keys(WMEM||{}).find(s=>WMEM[s]===mid), looks=(id,occ)=>(typeof wLooks==="function"?wLooks():[]).filter(l=>occ.includes(l.occasion)&&l.members?.[slotOfMid(id)]?.sprites);
const hair=id=>{ const h=window.HAIR?.get?.(id); return [h?.s||"",h?.c||""] };
const COVBG={photo:()=>window.PHOTO.fileOf("photo","evening"),stage:()=>"ev_stage",street:()=>window.PHOTO.fileOf("street","evening"),river:()=>window.PHOTO.fileOf("river","evening"),roof:()=>window.PHOTO.fileOf("roof","night"),dome:()=>"concert_dome",red:()=>"#red",cream:()=>"#cream",blue:()=>"#sky",pink:()=>"#pink",black:()=>"#black"};
function recipes(n){ const r=rng(seedOf("cards",n)), out={}, used=new Set(Object.values(S.cards||{}).flatMap(b=>Object.values(b.p||{}).map(p=>p.w[0][0]+p.w[0][1]))), F=window.PHOTO.fileOf;
  const P=(b,l,z,id,of,e,y,s,g)=>({i:`c${n}${id}`,b,x:+(.25+r()*.5).toFixed(2),l,z,g:g||"none",r:"none",w:[[id,of||"",e,.5,y,+s.toFixed(2),...hair(id)]]});
  if(n>1){ /* 概念照:這次的封面排過就照封面的衣服、背景、色調;沒有就挑這張專輯的衣服 */
    const cv=S.cover?.[n], occ=["寫真","打歌舞台"], fine=l=>IDS.every(id=>l.members?.[slotOfMid(id)]?.sprites), fresh=(L,id)=>{ const a=L.filter(l=>!used.has(id+l.code)); return a.length?a:L };
    const mine=looks("ys",occ).filter(l=>l.album==="a"+n&&fine(l)), all=mine.length?mine:fresh(looks("ys",occ).filter(l=>fine(l)&&(!l.album||l.album==="a"+n)),"ys"), grp=all.length?pick(all.filter(l=>l.occasion==="寫真").length&&r()<.6?all.filter(l=>l.occasion==="寫真"):all,r):null;
    const bg=cv?(COVBG[cv.bg]||COVBG.photo)():pick(["#cream","#sky","#pink","#lilac","#red",F("photo","evening"),F("photo","day"),"ev_stage",F("roof","night"),F("street","evening")],r), tone=cv?.tone||pick(["none","none","film","cream","cool","bw"],r), ex=shuf(["smile","serious","neutral","wink","smile"],r);
    IDS.forEach((id,k)=>{ const of=cv?.m?.[id]?.of, l=of&&ITEMS?.[of]?.members?.[slotOfMid(id)]?.sprites?ITEMS[of]:grp||pick(fresh(looks(id,occ),id),r); out[k]=P(bg,bg[0]==="#"?0:1,tone,id,l?.code,ex[k],.075,1.86+r()*.16) }) }
  if(n>3) IDS.forEach((id,k)=>{ const L=looks(id,["日常・外出","日常・居家"]), a=L.filter(l=>!used.has(id+l.code)), l=pick(a.length?a:L,r), home=l?.occasion==="日常・居家", T=pick(["day","evening"],r), b=F(home||!l?pick(["bed_"+id,"living","kitchen"],r):pick(["cafe","river","street","practice"],r),T); out[5+k]=P(b,1,pick(["none","film","cream"],r),id,l?.code,pick(["smile","laugh","wink","pout","shy"],r),.13,2.5+r()*.3) });
  return out }
function polaroid(n){ const id=["ys","he","tr","hr","hy"][(n-1)%5], r=rng(seedOf("pola",n)), l=pick(looks(id,["練習","日常・居家"]),r); return [id,{i:"z"+n,b:window.PHOTO.fileOf(l?.occasion==="練習"?"practice":"living","evening"),x:.5,l:1,z:"film",g:"none",r:"none",w:[[id,l?.code||"",pick(["smile","laugh","wink"],r),.5,.13,2.7,...hair(id)]]}] }
function make(n,w){ const [q,z]=polaroid(n); return (S.cards=S.cards||{})[n]={d:draw(n),o:0,w:w||"",day:S.day,t:[],p:recipes(n),z,q} }
const noteOf=n=>TX.NOTE[box(n).q][Math.min(1,Object.entries(S.cards).filter(([k,b])=>+k<n&&b.q===box(n).q).length)];

/* ---------- 圖:出道的概念照、前三張的自拍是現成的;其他照排法合成,一次一張 ---------- */
const URLS=new Map(), BUSY=new Map(); let Q=Promise.resolve();
const fixed=(n,i)=>i<5?(n===1?`assets/tease/${whoOf(i)}.webp`:""):i<10&&n<=3?`assets/starlog/${TX.SELF[whoOf(i)][n-1]}.webp`:"";
/* 編號帶著排法的記號:重新開始或換存檔以後,同一張專輯的卡不一樣,不會拿到上一輪的圖 */
const keyOf=(n,i)=>{ const B=box(n); return `${n}:${i}:${seedOf(JSON.stringify((i==="z"?B?.z:B?.p?.[i])||0)).toString(36)}` };
window.cardKeys=()=>new Set(Object.entries(S.cards||{}).flatMap(([n,B])=>["z",...(B.p||[]).keys()].map(i=>keyOf(+n,i))));   // 存檔裡的卡用得到的圖(photo.js 清舊圖用)
const ready=(n,i)=>fixed(n,i)||URLS.get(keyOf(n,i))||"";
function cardURL(n,i){ const u=ready(n,i), k=keyOf(n,i); if(u) return Promise.resolve(u); if(BUSY.has(k)) return BUSY.get(k);
  const p=(async()=>{ let b=await IDB.get("card:"+k).catch(()=>null);
    if(!(b instanceof Blob)) b=await (Q=Q.catch(()=>{}).then(async()=>{ const B=box(n), P=i==="z"?B.z:B.p[i]; if(!P) throw new Error("沒有這一款的排法"); const c=await window.PHOTO.render(fixWear(P),CW,i==="z"?CW:CH), q=await window.PHOTO.toBlob(c); window.PHOTO.free(c); await IDB.set("card:"+k,q).catch(()=>{}); return q }));
    const u2=URL.createObjectURL(b); URLS.set(k,u2); return u2 })(); BUSY.set(k,p); p.catch(()=>{}).finally(()=>BUSY.delete(k)); return p }
/* 那套衣服後來從衣櫃刪掉了:換一套同類的(排法本身不改) */
const fixWear=P=>{ const [id,of]=P.w[0]; if(!of||!ITEMS?.[of]?.deleted) return P; const l=looks(id,[ITEMS[of].occasion])[0]; return {...P,w:[[id,l?.code||"",...P.w[0].slice(2)]]} };
/* 畫面上等圖的地方:<i data-ci="第幾張:款式">。讀不到的時候留著她的顏色和名字 */
const img=(n,i)=>{ const u=ready(n,i), id=i==="z"?box(n).q:whoOf(i); return `<i class="cdimg${u?"":" wait"}" data-ci="${n}:${i}" style="--c:${byId(id).c}${u?`;background-image:url(${u})`:""}"><em>${byId(id).n}</em></i>` };
const fill=root=>root.querySelectorAll(".cdimg.wait").forEach(e=>{ const [n,i]=e.dataset.ci.split(":"); cardURL(+n,i==="z"?i:+i).then(u=>{ e.style.backgroundImage=`url(${u})`; e.classList.remove("wait") }).catch(x=>{ e.classList.remove("wait"); e.classList.add("gone"); if(!LATE){ LATE=1; err(x); toast2("有幾張小卡的衣服還沒下載到,有網路的時候會自己補上") } }) }); let LATE=0;

/* ---------- 卡片的兩面 ---------- */
const back=(n,i)=>`<span class="cdb" style="--c:${byId(whoOf(i)).c}"><b>${byId(whoOf(i)).n}</b><q>${esc(backOf(n,i))}</q><small>${esc(window.groupName?.()||"")}<br>${esc(nameOf(n))}</small></span>`;
const card=(n,i,on)=>`<span class="cdc${on?" on":""}"><span class="cdi"><span class="cdf">${img(n,i)}</span><span class="cds"><b>${esc((window.groupName?.()||"").slice(0,8))}</b></span></span></span>`;
const cover=(n,cls="")=>{ const u=window.coverURL?.(n), p=PALS[(n-1)%PALS.length]; return `<span class="cdcov ${cls}${nameOf(n).length>10?" long":""}" ${window.coverHas?.(n)?`data-cov="${n}"`:""} style="${u?`background-image:url(${u})`:`--a:${p[0]};--b:${p[1]}`}"><b>${esc(nameOf(n))}</b><small>${esc(window.groupName?.()||"")}</small></span>` };

/* ---------- 大畫面:拆、收藏本、看一張 ---------- */
let W=null, N=1, MODE="", DONE=null, LAST_={};
const shut=()=>{ if(!W) return; const e=W; W=null; BIG=null; e.classList.add("out"); setPause("cards",false); setTimeout(()=>e.remove(),220); const f=DONE; DONE=null; f?.() };
function frame(mode,html){ MODE=mode; const b=W.querySelector(".cdbody"); W.dataset.mode=mode; b.innerHTML=html; fill(b); W.querySelector(".cdx").onclick=shut; return b }
function open(n,done){ if(W) shut(); N=n; DONE=done||null; W=document.createElement("div"); W.className="cdw"; W.setAttribute("role","dialog"); W.setAttribute("aria-label","專輯小卡"); const T={0:"dawn",1:"day",2:"day",3:"evening",4:"night"}[S.slot]||"day";
  W.innerHTML=`<i class="cdbg" style="background-image:url(assets/bg/${window.PHOTO.fileOf("office",T)}.webp)"></i><div class="cdbody"></div><button class="cdx" aria-label="關閉">✕</button>`; $("#stage").appendChild(W); setPause("cards",true); LATE=0; window.coverURL?.(n);
  const b=box(n); if(!b) who(); else if(b.o<PACK) packs(); else book() }
window.cardsOpen=open;

/* ---------- 跟誰一起拆 ---------- */
const free_=()=>{ if(S.slot<1||S.slot>3||window.promoAtTv?.()||window.occAway?.()) return []; try{ if(/睡覺|補眠/.test(blockAt().b.n)) return [] }catch(e){} return IDS.filter(id=>!window.sickIs?.(id)&&!window.soloToday?.(id)&&!String(S.where?.[id]||"外出").startsWith("外出")) };
function who(){ const L=free_(), b=frame("who",`<div class="cdhead"><span class="cdstack">${cover(N)}${"<i></i>".repeat(3)}</span><div><small>${kindOf(N)}</small><h3>${esc(nameOf(N))}</h3><p>公司送來五本樣品,每本有兩張小卡。</p>
    ${L.length?`<h5>跟誰一起拆?</h5><div class="cdwho">${L.map(id=>`<button data-w="${id}" style="--c:${byId(id).c}"><i style="background-image:url(${spr(id,null,"smile")})"></i>${byId(id).n}</button>`).join("")}</div>`:`<p class="cdno">${S.slot===4||S.slot===0?"這個時間大家都在休息。":"大家現在都在忙。"}</p>`}<button class="cdgo${L.length?" alt":""}" data-w="">${L.length?"自己拆":"自己先拆"}</button></div></div>`);
  b.querySelectorAll("[data-w]").forEach(x=>x.onclick=()=>{ make(N,x.dataset.w); save(true); window.feedback?.("l"); packs() }) }

/* ---------- 一本一本拆 ---------- */
let P_={}; // 這一本的狀態:開了沒、翻了哪幾張
const line=(k,b)=>{ const w=box(N).w; if(!w) return; const L=TX.OPEN[w][k], j=L.length>1?(LAST_[w+k]??Math.floor(Math.random()*L.length)):0; LAST_[w+k]=(j+1)%L.length; const [t,e]=L[j%L.length]; talk(w,say(w,t,b),e) };
function talk(w,t,e){ const s=W?.querySelector(".cdsay"); if(!s) return; s.innerHTML=`<b style="color:color-mix(in srgb,${byId(w).c} 62%,#fff)">${byId(w).n}</b><span>${esc(t)}</span>`; s.classList.remove("in"); void s.offsetWidth; s.classList.add("in"); const im=W.querySelector(".cdgirl"); if(im){ im.dataset.e=e; im.src=spr(w,im.dataset.of||null,e) } }
function packs(){ const b=box(N), w=b.w; let of=""; if(w) try{ of=outfitAt(w,S.where?.[w]||"office",S.slot)||"" }catch(e){}
  const want=of; if(w&&of&&!window.DYN?.[of+"@"+w]){ window.needDyn?.(of,w); of="" }   // 現在這套還沒讀好:先用平常的她,讀好再換上
  if(w&&want&&!of){ const me=W; let k=0; const t=setInterval(()=>{ const im=W===me&&W.querySelector(".cdgirl"); if(!im||++k>40){ clearInterval(t); return } if(window.DYN?.[want+"@"+w]){ clearInterval(t); im.dataset.of=want; im.src=spr(w,want,im.dataset.e||"smile") } },300) }
  for(const i of [...new Set(b.d.slice(b.o*2))]) cardURL(N,i).catch(()=>{}); cardURL(N,"z").catch(()=>{});
  const B=frame("pack",`${w?`<img class="cdgirl" data-of="${esc(of)}" alt="${byId(w).n}" src="${spr(w,of||null,"smile")}"><p class="cdsay" aria-live="polite"></p>`:""}<div class="cdtable${w?"":" solo"}"><div class="cdtop"><b>${esc(nameOf(N))}</b><span class="cddots">${"<i></i>".repeat(PACK)}</span><button class="cdall">一次看完</button></div><div class="cdplay"></div><div class="cdfoot"></div></div>`);
  B.querySelector(".cdall").onclick=()=>{ b.o=PACK; save(true); window.feedback?.("m"); book(1) }; if(w&&!b.o) line("hi"); else if(w) talk(w,say(w,TX.OPEN[w].hi[0][0]),"smile"); next() }
const foot=(t,f)=>{ const e=W.querySelector(".cdfoot"); e.innerHTML=t?`<button class="cdgo">${t}</button>`:""; if(t) e.querySelector("button").onclick=f };
function dots(){ W.querySelectorAll(".cddots i").forEach((e,i)=>e.className=i<box(N).o?"ok":i===box(N).o?"now":"") }
function next(){ if(!W) return; const b=box(N); dots(); if(b.o>=PACK){ extra(); return } P_={f:0}; const p=W.querySelector(".cdplay"); p.className="cdplay"; p.innerHTML=`<button class="cdalb" aria-label="拆開第 ${b.o+1} 本">${cover(N,"big")}<u></u></button>`; p.querySelector(".cdalb").onclick=tear; foot(`拆第 ${b.o+1} 本`,tear) }
/* 撕開封膜 → 兩張蓋著的卡 */
function tear(){ const b=box(N), p=W.querySelector(".cdplay"), a=p.querySelector(".cdalb"); if(!a||a.classList.contains("go")) return; a.classList.add("go"); window.sfx?.("wrap"); window.feedback?.("s"); foot(""); const two=b.d.slice(b.o*2,b.o*2+2), had=have(N); b.o++; save("auto");   // 先記下來:拆到一半關掉,這一本也算拿到了
  setTimeout(()=>{ if(!W||MODE!=="pack") return; p.classList.add("two"); p.innerHTML=two.map(i=>`<button class="cdflip" data-i="${i}" aria-label="翻開小卡">${card(N,i)}<small></small></button>`).join(""); fill(p);
    p.querySelectorAll(".cdflip").forEach(c=>c.onclick=()=>{ const i=+c.dataset.i, o=c.querySelector(".cdc"); if(o.classList.contains("on")) return; o.classList.add("on"); window.sfx?.("card"); const dup=!!had[i], id=whoOf(i), w=b.w; c.querySelector("small").innerHTML=`${esc(label(i))}${dup?"<em>重複</em>":""}`; c.setAttribute("aria-label",label(i)); window.feedback?.(dup?"s":"m");
      if(w) line(dup?"du":id===w?"me":"ot",id); if(++P_.f===2) setTimeout(()=>{ if(W&&MODE==="pack") foot(b.o<PACK?"下一本":"裡面還有一張",next) },350) }); foot("兩張都翻開",()=>p.querySelectorAll(".cdflip").forEach((c,k)=>setTimeout(()=>c.click(),k*420))) },430) }
/* 最後一本夾的拍立得 */
function extra(){ const b=box(N), p=W.querySelector(".cdplay"); p.className="cdplay one"; dots(); W.querySelector(".cdall").hidden=true; p.innerHTML=`<button class="cdpol" aria-label="翻開拍立得"><span class="cdpi"><span class="cdpf">${img(N,"z")}</span><span class="cdpb">${esc(noteOf(N)).replace(/\n/g,"<br>")}<small>${byId(b.q).n}</small></span></span></button>`; fill(p); window.feedback?.("m"); if(b.w) line(b.w===b.q?"pm":"po",b.q);
  const k=p.querySelector(".cdpol"), turn=()=>{ window.sfx?.("card"); k.classList.toggle("on"); foot("放進收藏本",()=>{ window.feedback?.("m"); book(1) }) }; k.onclick=turn; foot("看背面",turn) }

/* ---------- 收藏本 ---------- */
function book(say_){ const b=box(N), H=have(N), miss=10-kinds(N), L=rel().filter(p=>done(p.n)).map(p=>p.n), at=L.indexOf(N);
  const B=frame("book",`<aside>${cover(N)}<small>${kindOf(N)}</small><h3>${esc(nameOf(N))}</h3><p>${miss?`${kinds(N)} 款・重複的可以換`:"十款都在這裡了"}</p><button class="cdpola" data-i="z" aria-label="${byId(b.q).n}的拍立得">${img(N,"z")}</button>${L.length>1?`<nav><button data-go="-1" ${at<1?"disabled":""} aria-label="上一張專輯">‹</button><span>${at+1} / ${L.length}</span><button data-go="1" ${at>=L.length-1?"disabled":""} aria-label="下一張專輯">›</button></nav>`:""}</aside>
    <div class="cdgrid">${IDS.map(id=>`<b style="color:color-mix(in srgb,${byId(id).c} 72%,#2A1F30)">${byId(id).n}</b>`).join("")}${[0,1,2,3,4,5,6,7,8,9].map(i=>{ const c=H[i]||0, h=c?"":holder(N,i); return `<button class="cdp${c?"":" no"}" data-i="${i}" style="--c:${byId(whoOf(i)).c}" aria-label="${label(i)}${c?c>1?",有兩張":"":`,${byId(h).n}有`}">${c?`${img(N,i)}${c>1?`<u>×2</u>`:""}`:`<i class="cdface" style="--c:${byId(h).c};background-image:url(${spr(h,null,"smile")})"></i><span>${byId(h).n}有</span><em>換</em>`}</button>` }).join("")}</div>`);
  if(say_&&b.w){ const [t,e]=TX.OPEN[b.w].end[0]; pop(b.w,t,e) }
  B.querySelectorAll("[data-go]").forEach(x=>x.onclick=()=>{ N=L[at+ +x.dataset.go]; book() }); B.querySelectorAll("[data-i]").forEach(x=>x.onclick=()=>{ const i=x.dataset.i; if(i==="z") big("z"); else if(x.classList.contains("no")) swap(+i); else big(+i) }) }
/* 角落說一句話 */
function pop(w,t,e,right){ W.querySelector(".cdpop")?.remove(); const d=document.createElement("div"); d.className="cdpop"+(right?" r":""); d.style.setProperty("--c",byId(w).c); d.setAttribute("aria-live","polite"); d.innerHTML=`<i class="pface" style="--c:${byId(w).c};background-image:url(${spr(w,null,e||"smile")})"></i><p><b>${byId(w).n}</b>${esc(t)}</p>`; W.appendChild(d); d.onclick=()=>d.remove(); setTimeout(()=>{ d.classList.add("out"); setTimeout(()=>d.remove(),300) },5200) }

/* ---------- 跟她換:選一張重複的給她 ---------- */
let BIG=null; const closeBig=()=>{ if(!BIG) return false; BIG.remove(); BIG=null; return true };
function swap(i){ closeBig(); const h=holder(N,i), H=have(N), D=Object.keys(H).filter(k=>H[k]>1).map(Number); if(!D.length) return; const d=BIG=document.createElement("div"); d.className="cdsw"; d.setAttribute("role","dialog"); d.setAttribute("aria-label",`跟${byId(h).n}換`);
  d.innerHTML=`<div class="cdswb"><button class="cdsx" aria-label="關閉">✕</button><div class="cdget">${img(N,i)}<b>${esc(label(i))}</b><span>${byId(h).n}有這張</span></div><div class="cdgive"><h4>哪一張跟${byId(h).n}換?</h4><div>${D.map(k=>`<button data-k="${k}">${img(N,k)}<small>${esc(label(k))}</small></button>`).join("")}</div></div></div>`; W.appendChild(d); fill(d); d.onclick=e=>{ if(e.target===d) closeBig() }; d.querySelector(".cdsx").onclick=closeBig;
  d.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ const k=+b.dataset.k, B=box(N); if(!(have(N)[k]>1)||have(N)[i]) return; (B.t=B.t||[]).push([i,k,h]); save(true); window.feedback?.("l"); closeBig(); const own=whoOf(i)===h, L=TX.SWAP[h][own?"me":"ot"], t=L[(B.t.length-1)%L.length]; book(); const c=W.querySelector(`.cdp[data-i="${i}"]`); c?.classList.add("new"); pop(h,say(h,t,whoOf(i)),own?"shy":"smile",i===5||i===6||i===7) }) }

/* ---------- 看一張:點卡片翻面,存到手機、設桌布 ---------- */
function big(i){ closeBig(); const z=i==="z", b=box(N), id=z?b.q:whoOf(i), key=`c:${N}:${i}`, d=BIG=document.createElement("div"); d.className="cdbig"; d.setAttribute("role","dialog"); d.setAttribute("aria-label",z?byId(id).n+"的拍立得":label(i));
  const on=S.phone?.wall==="pho"&&S.phone.wallP===key;
  d.innerHTML=`<div class="cdbl">${z?`<button class="cdpol" aria-label="翻面"><span class="cdpi"><span class="cdpf">${img(N,"z")}</span><span class="cdpb">${esc(noteOf(N)).replace(/\n/g,"<br>")}<small>${byId(id).n}</small></span></span></button>`:`<button class="cdone" aria-label="翻面"><span class="cdi"><span class="cdf">${img(N,i)}<u></u></span>${back(N,i)}</span></button>`}</div>
    <div class="phvr"><button class="cvx" aria-label="關閉">✕</button><div><h3 style="--c:${byId(id).c}">${byId(id).n}</h3><p class="phinfo">${esc(nameOf(N))}<br>${z?"偷偷夾在最後一本裡的拍立得":verOf(i)}</p></div><div class="phbt"><button class="cvs" data-turn>翻到背面</button><button class="cvs" data-save>存到手機</button><button class="cvs" data-wall>${on?"已經是桌布":"設成遊戲裡的桌布"}</button></div></div>`;
  W.appendChild(d); fill(d); const c=d.querySelector(".cdone,.cdpol"), t=d.querySelector("[data-turn]"), turn=()=>{ window.sfx?.("card"); c.classList.toggle("on"); t.textContent=c.classList.contains("on")?"翻回正面":"翻到背面" }; c.onclick=turn; t.onclick=turn; d.querySelector(".cvx").onclick=closeBig;
  /* 手指滑過去,卡面會反光 */
  c.onpointermove=e=>{ const q=c.getBoundingClientRect(), x=(e.clientX-q.left)/q.width, y=(e.clientY-q.top)/q.height; c.style.setProperty("--mx",(x*100).toFixed(0)+"%"); c.style.setProperty("--ry",((x-.5)*14).toFixed(1)+"deg"); c.style.setProperty("--rx",((.5-y)*10).toFixed(1)+"deg"); c.classList.add("tilt") }; c.onpointerleave=c.onpointercancel=()=>{ c.classList.remove("tilt"); c.style.setProperty("--rx","0deg"); c.style.setProperty("--ry","0deg") };
  d.querySelector("[data-save]").onclick=async e=>{ const q=e.currentTarget; q.disabled=true; try{ await window.saveImage?.(await cardURL(N,i),`完美女團_小卡_${nameOf(N)}_${z?byId(id).n+"拍立得":label(i)}`,true) }catch(x){ err(x); toast2("這張現在讀不到,等一下再試") } q.disabled=false };
  d.querySelector("[data-wall]").onclick=e=>{ const p=window.phoneData(); p.wall="pho"; p.wallP=key; p.wallSet=true; save(); window.photoWall.reset(); e.currentTarget.textContent="已經是桌布"; toast2("打開手機就看得到了") } }
window.cardWall=(key,chk)=>{ const m=/^c:(\d+):(\d|z)$/.exec(key||""); if(!m||!box(+m[1])) return chk?false:null; return chk?true:cardURL(+m[1],m[2]==="z"?"z":+m[2]) };
window.cardsBack=()=>{ if(!W) return false; if(!closeBig()) shut(); return true };

/* ---------- 手機相簿「小卡」、提醒 ---------- */
window.cardsNew=()=>rel().some(p=>!box(p.n)&&p.n>(S.cardSeen||0));
window.cardsPhoneHTML=()=>{ const L=rel().reverse(); if(!L.length) return `<p class="cdempty">${S.debuted?"這張專輯還沒發行。":"出道專輯發行以後,"}<br>公司會送來五本,裡面有小卡。</p>`;
  return L.map(p=>{ const b=box(p.n), k=kinds(p.n), t=!b?"還沒拆":b.o<PACK?`拆到第 ${b.o} 本`:k<10?`${k} 款・重複的可以換`:"十款都有了"; return `<button class="cdalbum" data-n="${p.n}">${cover(p.n)}<span><b>${esc(nameOf(p.n))}</b><small>${kindOf(p.n)}</small><em class="${b&&b.o>=PACK?"":"go"}">${t}</em></span></button>` }).join("") };
window.cardsPhoneBind=(B,re)=>{ const n=rel().length; if((S.cardSeen||0)<n){ S.cardSeen=n; save("auto") } B.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>open(+b.dataset.n,re)) };
{ const d=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ d?.(); try{ const n=rel().length; if(n>(S.cardTold||0)){ S.cardTold=n; if(!box(n)) window.toastDay?.(`《${nameOf(n)}》送到公司了・手機的相簿可以拆小卡`) } }catch(e){ err(e) } } }
window.CARDS={say,have,box,holder,rel,draw,recipes,cardURL,state:()=>({N,MODE,big:!!BIG})};
})();
