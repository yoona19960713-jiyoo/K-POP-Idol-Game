"use strict";
/* =====================================================================
   她們的作品和意見(2027-01-02,玩法點子第 2 組;使用者 1/2 10:49 選「照清單做,先不做新歌」)
   清單:Claude Doc「她們的作品和意見:玩法內容清單」。第一批:試聽會、作品本、開始新的一張。
   ① 試聽會:出道後、宣傳期以外,定了回歸日就能在企劃室開;回歸前第四週的週一、週三下午走進錄音室也會開。
      四首:她們的作品最多兩首(上次沒選上、改過的先來,再一首新的),其他是公司製作團隊的。
      五個人的意見照 songs.js 算出來的真數字:藝瑟 現場穩定、泰梨 和上一張主打差多少、日和 編舞強度、夏恩 Rap 句數、河嵐 高音。
      決定方式三種:匿名投票(五個人加代表)、請藝瑟主持(提一個折衷)、代表直接決定;最後每首都還能改成主打、收錄曲、下次再說。
   ② 選好的自動放進企劃室(曲風、情緒、製作團隊、段落、建議分配),之後照樣能改。現在桌上還沒發行的歌不會動;
      發行過的歌收掉(專輯紀錄裡都在),可以放回來。評分公式不動,成員寫的歌不加分也不扣分。
   ③ 作品本:沒選上的她留著,下次改好再拿來(最多再兩次),之後留在作品本,代表隨時能拿出來用。
   不扣分:意見沒被採用、歌沒被選上,心情和好感都不會少;被選上的人好感多一點。試聽會不開也沒關係。
   資料:S.works={ cand:{n:第幾張, L:[{d:公司歌代號}|{w:作品代號,v:第幾版}]}, held:{n,day,how,main,b:[收錄]}, used:{公司歌代號:第幾張},
        book:{作品代號:{v,day:第一次拿來那天, miss:沒選上幾次, n:上次拿來是第幾張, in:{n,as} 收進哪一張}}, auto:在錄音室自動打開的那天 }
        歌曲本身帶 T.by=[寫的人]、T.co=[一起改的人]、T.work=作品代號(存在企劃和專輯紀錄裡,製作名單用)
   ---- 第二批(提案、找誰一起改、手稿、後續)----
   ④ 提案:宣傳期結束三天後、試聽會之前,會有一個人帶著作品來找代表(「她有話想說」)。一張專輯最多一個人。代表可以請她繼續寫、請一個人一起改、先留著、先聽聽看再回。
      請人一起改:HELP[那個人] 會真的改到分配或編舞強度,隔兩三天去找寫的人,會看到她們一起改。先留著:這次試聽會不拿來,下一次照樣來。
   ⑤ 手稿:作品本裡每首三頁。劃掉的句子一開始就看得到;旁邊的字要有人一起改過;定稿要收進專輯或改到第三版。
   ⑥ 沒選上的,試聽會三天後她會再提一次(AFTER)。
   ⑦ 試聽片段:WORKS_TEXT.CLIP 有列的歌,試聽會和作品本可以按「聽一段」。
   資料:S.works.idea={n:第幾張,w,id,d:哪天說的,ch:go|mate|hold,h:請誰}, book[w].h:請誰一起改, book[w].hold:哪一張先不拿來, book[w].lost:[沒選上的日子]
   ===================================================================== */
(()=>{
const TX=window.WORKS_TEXT, IDS=["ys","tr","hy","he","hr"], A=()=>window.SONGS_API, DEMO=Object.fromEntries(TX.DEMO.map(d=>[d.id,d]));
const err=e=>window.logErr?.("試聽會",e), nm=id=>byId(id)?.n||"";
const X=()=>{ const o=S.works=S.works||{}; o.book=o.book||{}; o.used=o.used||{}; return o };
const albN=()=>(S.promoHist||[]).length+1, held=()=>S.works?.held?.n===albN();
const can=()=>!!S.debuted&&!window.promoInfo?.()?.active&&!!A(), ready=()=>can()&&S.comeback!=null&&!held();
const R=(...k)=>rng(seedOf(albN(),"works",...k)), shuf=(L,r)=>{ const a=[...L]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a };
const rot=(L,i)=>L[((i%L.length)+L.length)%L.length];

/* ---------- 歌:把文字裡的設定變成企劃室的一首 ---------- */
const infoOf=c=>{ const w=c.w&&TX.WORK[c.w], d=w||DEMO[c.d]; if(!d) return null; const vs=w?w.v.slice(0,c.v+1):[], last=vs.at(-1)||{};
  const h=w&&S.works?.book?.[c.w]?.h, H=h&&TX.HELP[h];
  return {...d,w,h,key:c.w||c.d,c:Math.min(5,d.c+(H?.c||0)),ops:[...(last.ops||[]),...(H?.ops||[])],chg:last.chg||H?.chg||"",ver:last,p:[...vs].reverse().find(x=>x.p)?.p||d.p,co:[...new Set([...(h?[h]:[]),...(last.w||[])])],k:[].concat(d.k)} };
function build(c){ const a=A(), d=infoOf(c), T=a.newTrack(d.n,d.g[0]); T.g=[d.g[0],d.g[1]||"",d.g[2]||""]; T.mood=d.mo; T.prod=d.p; T.choreo=d.c;
  for(const [op,x] of d.ops) if(op==="soft") T.secs.forEach(s=>s.lines.forEach(l=>{ if(l.t==="high"){ l.t="main"; l.d=3 } })); else if(op==="easy") T.secs.forEach(s=>s.lines.forEach(l=>l.d=Math.min(l.d,x)));
  a.suggest(T); const each=(f,g)=>T.secs.forEach(s=>s.lines.forEach(l=>{ if(f(l,s)) g(l,s) }));
  for(const [op,...v] of d.ops){ if(op==="t") each(l=>l.t===v[0],l=>l.who=v.slice(1)); else if(op==="cho") each((l,s)=>s.chorus&&l.t==="main"&&l.who.length===1,l=>l.who=[v[0]]);
    else if(op==="rap2") each((l,s)=>l.t==="rap"&&s.n!=="主歌一",(l,s)=>{ if(s.lines.filter(x=>x.t==="rap").indexOf(l)%2===(s.lines.filter(x=>x.t==="rap").length>1?1:0)) l.who=[v[0]] });
    else if(op==="all") each((l,s)=>s.n===v[0]&&l.t!=="high",l=>l.who=[...IDS]);
    else if(op==="add"){ const s=T.secs.find(s=>s.n===v[0]); s?.lines.push({t:v[1],s:4,d:v[2],k:false,who:[v[3]]}) } }
  /* 指定的句子給了她以後,有人變得太少:從唱最多的人那裡分一般句過去 */
  for(let i=0;i<8;i++){ const sec=Object.fromEntries(IDS.map(id=>[id,0])); each(()=>true,l=>l.who.forEach(id=>sec[id]+=l.s/l.who.length)); const lo=IDS.reduce((a,b)=>sec[b]<sec[a]?b:a), hi=IDS.filter(id=>T.secs.some(s=>s.lines.some(l=>l.t==="main"&&l.who.length===1&&l.who[0]===id))).reduce((a,b)=>!a||sec[b]>sec[a]?b:a,null);
    if(!hi||sec[lo]>=16||sec[hi]-sec[lo]<12) break; T.secs.flatMap(s=>s.lines).find(l=>l.t==="main"&&l.who.length===1&&l.who[0]===hi).who=[lo] }
  let n=0; each(l=>l.k,l=>l.zh=d.k[n++]||""); if(d.k[1]){ const l=T.secs.find(s=>s.n==="主歌一")?.lines[0]; if(l) l.zh=d.k[1] }
  if(d.w){ T.by=[d.by]; if(d.co.length) T.co=[...d.co]; T.work=c.w } else T.demo=c.d; return T }

/* ---------- 這次的四首 ---------- */
function cands(){ const o=X(), n=albN(); if(o.cand?.n===n&&o.cand.L.every(infoOf)) return o.cand.L;
  const B=o.book, back=TX.ORDER.filter(k=>B[k]&&!B[k].in&&B[k].miss>0&&B[k].miss<3&&B[k].n<n).sort((a,b)=>B[a].n-B[b].n), fresh=TX.ORDER.filter(k=>!B[k]||!B[k].in&&!B[k].miss&&B[k].hold!==n).sort((a,b)=>(o.idea?.n===n&&o.idea.w===b)-(o.idea?.n===n&&o.idea.w===a));
  const W=[...back.slice(0,1),...fresh.slice(0,1)]; for(const k of [...back.slice(1),...(back.length?[]:[])]) if(W.length<2) W.push(k);
  const mo=dateOf(S.comeback??S.day).getMonth()+1, yr=Math.max(2015,Math.min(2022,dateOf(S.comeback??S.day).getFullYear()))-2015, G=A().GENRES, hot=mo>=5&&mo<=9;
  const r=R("demo"), pool=shuf(TX.DEMO.filter(d=>!d.su||hot),r).sort((a,b)=>(o.used[a.id]||0)-(o.used[b.id]||0)||(TX.CLIP.includes(b.id)-TX.CLIP.includes(a.id))||((G[b.g[0]].tr[yr]>=50)-(G[a.g[0]].tr[yr]>=50)));
  const g1=W.map(k=>TX.WORK[k].g[0]), pick=[]; for(const d of pool){ if(W.length+pick.length>=4) break; if([...g1,...pick.map(x=>x.g[0])].includes(d.g[0])) continue; pick.push(d) }
  const L=shuf([...W.map(w=>({w,v:B[w]?.miss?Math.min(B[w].miss,TX.WORK[w].v.length-1):0})),...pick.map(d=>({d:d.id}))],R("ord")); o.cand={n,L}; return L }

/* ---------- 她們的意見 ---------- */
const famOf=g=>A().GENRES[g]?.f;
function lastTitle(){ const L=(A().R.archive||[]).at(-1); return L?.tracks.find(t=>t.id===L.title)||null }
function analyse(L){ const a=A(), prev=lastTitle(), pg=prev?.g?.[0], r=R("like"), y=a.R.year, m=a.R.month;
  const dt=S.comeback!=null?dateOf(S.comeback):null; if(dt){ a.R.year=dt.getFullYear(); a.R.month=dt.getMonth()+1 }   // 照回歸那個月的流行度算;算完放回去
  const songs=L.map(c=>{ const T=build(c), C=a.computeTrack(T), all=T.secs.flatMap(s=>s.lines); return {c,d:infoOf(c),T,C,h:all.filter(l=>l.t==="high").length,r:all.filter(l=>l.t==="rap").length} }); a.R.year=y; a.R.month=m;
  const val={ys:s=>s.C.live+s.C.fairness*.1,tr:s=>(famOf(s.T.g[0])!==famOf(pg)?20:0)+(s.T.g[0]!==pg?10:0)+(s.T.g.includes(pg)?0:5)+s.T.g.filter(Boolean).length,hy:s=>s.T.choreo*10,he:s=>s.r*10,hr:s=>s.h*10+Math.max(0,...s.T.secs.flatMap(x=>x.lines).filter(l=>l.t==="high").map(l=>l.d))};
  const pref={}; for(const id of IDS){ const V=songs.map(s=>val[id](s)), lo=Math.min(...V), hi=Math.max(...V);
    pref[id]=songs.map((s,i)=>(hi>lo?(V[i]-lo)/(hi-lo):.5)+s.C.score/250+r()*.3+(s.d.by===id?(id==="tr"?-.6:.45):s.d.co?.includes(id)?.2:0));   // 泰梨不投自己的歌
    const o=[0,1,2,3].filter(i=>i<songs.length).sort((x,y)=>pref[id][y]-pref[id][x]); songs.forEach((s,i)=>{ (s.lv=s.lv||{})[id]=i===o[0]?"up":i===o.at(-1)?"down":"mid" });
    /* 說「最」的話要和數字對得上:沒有 Rap、沒有高音的歌不能說有;有很多的不能說沒有 */
    songs.forEach((s,i)=>{ if(s.lv[id]==="up"&&(id==="he"&&!s.r||id==="hr"&&!s.h||id==="tr"&&s.T.g[0]===pg||id==="hy"&&s.T.choreo<3)||s.lv[id]==="down"&&(id==="he"&&s.r>0||id==="hr"&&V[i]>lo||id==="hy"&&s.T.choreo>=4||id==="tr"&&!(famOf(s.T.g[0])===famOf(pg))||id==="ys"&&s.C.live>=92)) s.lv[id]="mid" }) }
  const n=albN(), G=a.GENRES; for(const id of IDS){ const c={up:n,mid:n*2,down:n}; for(const s of songs){ const k=s.lv[id], q=rot(TX.SAY[id][k],c[k]++);
      const own=s.d.by===id?(s.d.ver.say||s.d.own):s.d.sp?.[0]===id&&k!=="down"?s.d.sp.slice(1):null, e=own||q;
      (s.say=s.say||{})[id]=[e[0].replace(/\{h\}/g,s.h).replace(/\{r\}/g,s.r).replace(/\{g\}/g,G[s.T.g[0]]?.n||"").replace(/\{pg\}/g,G[pg]?.n||"別的曲風"),e[1]] } }
  return {songs,pref} }
const fav=(Z,id)=>Z.pref[id].indexOf(Math.max(...Z.pref[id]));
/* 投票:一人一票;同票時看代表投的那一首,再看大家整體喜歡多少 */
function vote(Z,me){ const t=Z.songs.map(()=>0); for(const id of IDS) t[fav(Z,id)]++; t[me]++; const sum=i=>IDS.reduce((x,id)=>x+Z.pref[id][i],0);
  const o=t.map((_,i)=>i).sort((a,b)=>t[b]-t[a]||(b===me)-(a===me)||sum(b)-sum(a)); return {t,o} }
/* 藝瑟主持:整體最喜歡的當主打;最喜歡的歌離主打最遠的那個人,她那首當收錄曲 */
function lead(Z){ const sum=Z.songs.map((_,i)=>IDS.reduce((x,id)=>x+Z.pref[id][i],0)), a=sum.indexOf(Math.max(...sum));
  const L=IDS.filter(id=>id!=="ys"&&fav(Z,id)!==a).sort((x,y)=>(Z.pref[y][fav(Z,y)]-Z.pref[y][a])-(Z.pref[x][fav(Z,x)]-Z.pref[x][a])); return {a,m:L[0]||null,b:L[0]?fav(Z,L[0]):null} }

/* ---------- 定案 ---------- */
function commit(Z,as,how){ hush(); const o=X(), n=albN(), mi=as.indexOf("main"), b=as.map((x,i)=>x==="b"?i:-1).filter(i=>i>=0), use=[...(mi>=0?[mi]:[]),...b];
  if(!use.length) return null; A().addTracks(use.map(i=>Z.songs[i].T),mi>=0?Z.songs[mi].T:null);
  Z.songs.forEach((s,i)=>{ if(s.c.d){ o.used[s.c.d]=n; return } const w=s.c.w, B=o.book[w]=o.book[w]||{v:0,day:S.day,miss:0}; B.v=s.c.v; B.n=n; if(as[i]==="main"||as[i]==="b") B.in={n,as:as[i]}; else { B.miss++; (B.lost=B.lost||[]).push(S.day) } });
  const won=[...new Set(use.map(i=>Z.songs[i].d.by).filter(Boolean))]; for(const id of won){ const m=S.m[id]; if(m){ m.mood=clamp(m.mood+6,0,100); window.applyGain?.(id,{s:"陪著",g:2,to:id},()=>{}) } }
  o.held={n,day:S.day,how,main:mi>=0?Z.songs[mi].d.key:null,b:b.map(i=>Z.songs[i].d.key)}; window.spendTime?.(60,"試聽會"); save(true); return {mi,b,won} }
/* 定案以後她們說的話:寫的人先說,再來是最喜歡的歌落選的人;最多四句 */
function after(Z,as,why){ const out=[]; if(why) out.push(...why.r);
  Z.songs.forEach((s,i)=>{ if(!s.d.w) return; const e=as[i]==="main"?s.d.win:as[i]==="b"?s.d.bwin:rot(s.d.lose,Math.min(2,s.c.v)); out.push([s.d.by,...e]) });
  const said=new Set(out.map(x=>x[0])); for(const id of shuf(IDS,R("let"))) if(out.length<4&&!said.has(id)&&!["main","b"].includes(as[fav(Z,id)])&&Z.songs[fav(Z,id)].d.by!==id){ out.push([id,...TX.LET[id]]); said.add(id) }
  return out.slice(0,4) }

/* ---------- 第二批:提案、請人一起改、沒選上的後續(都用「記得你」演,按鈕寫「她有話想說」) ---------- */
const promoEnd=()=>window.promoInfo?.()?.end??null;
const nextIdea=()=>{ const o=X(), n=albN(); if(o.idea?.n===n) return o.idea.w; return TX.ORDER.find(k=>!o.book[k])||null };
const ideaOpen=w=>{ if(!can()||held()||S.works?.cand?.n===albN()||!TX.IDEA[w]||S.works?.idea?.n===albN()) return null; const e=promoEnd(); return e!=null&&S.day>=e+3&&nextIdea()===w?e+3:null };
const clip=k=>TX.CLIP.includes(k);
function ideaNodes(w){ const I=TX.IDEA[w], W=TX.WORK[w], id=W.by, c=(t,s,ch,r,next)=>({t,s,to:id,g:2,...(ch?{wk:{w,...ch}}:{}),...(r?{r}:{}),...(next?{next}:{})});
  const help=id==="tr"?"陪著":"出手幫忙";   // 泰梨不喜歡別人「出手幫忙」
  const three=[c("「妳繼續寫。寫完第一個放給我聽。」","鼓勵",{ch:"go"},I.go), c("「要不要找一個人一起改?」",help,null,null,"who"), c("「先留著,不急。妳想拿來的時候再拿來。」","陪著",{ch:"hold"},I.hold)];
  return {start:{L:I.L,C:[...three,c("「現在就聽聽看。」","陪著",{ch:"hear"},null,"hear")]}, hear:{L:[["",`(〈${W.n}〉)`],...W.k.map(t=>["",`(「${t}」)`]),...I.hear],C:three}, who:{L:I.mate,C:IDS.filter(x=>x!==id).map(x=>c(`「${nm(x)}。」`,help,{ch:"mate",h:x},I.pick[x]))}} }
/* game.js 的 choose:選了怎麼回她;「現在就聽聽看」真的放那 20 秒,回她的時候停 */
window.worksChoice=a=>{ try{ if(a.echo) return window.echoChoice?.(a); if(a.ch==="hear"){ if(clip(a.w)&&AK!==a.w) hearClip(a.w); return } hush(); const o=X(), n=albN(), B=o.book[a.w]=o.book[a.w]||{v:0,day:S.day,miss:0}; o.idea={n,w:a.w,id:TX.WORK[a.w].by,d:S.day,ch:a.ch,...(a.h?{h:a.h}:{})}; if(a.h) B.h=a.h; if(a.ch==="hold") B.hold=n }catch(e){ err(e) } };
const mateDay=(w,h)=>{ const i=S.works?.idea; return i&&i.n===albN()&&i.w===w&&i.h===h&&!held()&&S.day>=i.d+2?i.d+2:null };
const lostOf=id=>Object.entries(S.works?.book||{}).filter(([k])=>TX.WORK[k]?.by===id).flatMap(([k,b])=>(b.lost||[]).map(d=>[d,k])).sort((a,b)=>a[0]-b[0]);
const pairOf=(w,h)=>TX.PAIR[w+"|"+h]||TX.PAIR[TX.WORK[w].by+"|"+h];
const named=(L,w)=>L?.map(([a,t,e])=>[a,t.replace(/\{n\}/g,TX.WORK[w]?`〈${TX.WORK[w].n}〉`:"那首"),...(e?[e]:[])]);
const nodesOf=(x,id,w)=>({start:{L:named(x.L,w),C:(x.C||[]).map(([t,s,r])=>({t,s,to:r?.find(l=>l[0])?.[0]||id,g:2,...(r?{r:named(r,w)}:{})}))}});
{ const add=(code,id,who,when,x,nodes)=>WX_SNIPS.push({code,type:"recall",member:id,who,stage:"*",room:"",hour:[9,24],period:"",wait:[0,1e9],get sc(){ return x()?.sc||"" },need:{when},get nodes(){ return nodes() }});
  for(const w of TX.ORDER){ const id=TX.WORK[w].by; add("wk-idea-"+w,id,[id],()=>ideaOpen(w),()=>TX.IDEA[w],()=>TX.IDEA[w]?ideaNodes(w):{});
    for(const h of IDS) if(h!==id) add(`wk-pair-${w}-${h}`,id,[id,h],()=>pairOf(w,h)&&S.where?.[h]===S.where?.[id]&&!window.sickIs?.(h)?mateDay(w,h):null,()=>pairOf(w,h),()=>pairOf(w,h)?nodesOf(pairOf(w,h),id,w):{}) }
  for(const id of IDS) for(let i=0;i<6;i++) add(`wk-after-${id}-${i}`,id,[id],()=>{ const d=lostOf(id)[i]?.[0]; return d!=null&&TX.AFTER[id]?.[i]&&S.day>=d+3&&S.day<=d+21?d+3:null },()=>TX.AFTER[id]?.[i],()=>TX.AFTER[id]?.[i]?nodesOf(TX.AFTER[id][i],id,lostOf(id)[i]?.[1]):{});
  /* 還沒回她就離開的,不算演過 */
  const p=window.weekStorySync; window.weekStorySync=()=>{ p?.(); const d=S.recall?.done; if(d) for(const w of TX.ORDER) if(d["wk-idea-"+w]!=null&&!S.works?.book?.[w]) delete d["wk-idea-"+w] } }
window.worksIdeaWho=()=>{ try{ const w=TX.ORDER.find(k=>ideaOpen(k)!=null); return w?TX.WORK[w].by:null }catch(e){ return null } };
window.worksIdeaTodo=()=>{ try{ const w=TX.ORDER.find(k=>ideaOpen(k)!=null); return w?`${nm(TX.WORK[w].by)}好像有東西想給你聽`:"" }catch(e){ return "" } };

/* ---------- 試聽片段 ---------- */
let AU=null, AK="";
const vol=()=>{ let c={}; try{ c=JSON.parse(localStorage.getItem("kpopGame.audio")||"{}") }catch(e){} const g=v=>(Math.max(0,Math.min(100,v))/100)**2; return g(c.master??90)*g(c.music??70) };
const mark=()=>document.querySelectorAll("#wkRoom [data-clip]").forEach(b=>{ const on=b.dataset.clip===AK; b.setAttribute("aria-pressed",on); b.textContent=on?"停止":"聽一段" });
const hush=()=>{ AK=""; if(AU){ AU.pause(); AU.removeAttribute("src"); AU.load() } mark() };
window.worksPlaying=()=>!!AK;
function hearClip(k){ if(AK===k){ hush(); return } if(!AU){ AU=new Audio(); AU.preload="auto"; AU.onended=hush; AU.onerror=()=>{ if(AU.getAttribute("src")){ hush(); toast2("這一段現在讀不到") } } }
  AK=k; AU.volume=vol(); AU.src=`assets/song/clip/${k}.m4a`; AU.play().catch(()=>{ if(AK===k) hush() }); mark() }
const clipBtn=k=>clip(k)?`<button class="wk-play" data-clip="${k}" aria-pressed="${AK===k}">${AK===k?"停止":"聽一段"}</button>`:"";
document.addEventListener("visibilitychange",()=>{ if(document.hidden&&AK) hush() });

/* ============================== 畫面 ============================== */
const fig=(id,e)=>`<span class="pface" style="--c:${byId(id).c};background-image:url(${spr(id,null,e||"smile")})"></span>`;
const talk=([id,t,e],c="")=>`<div class="wk-say ${c}">${fig(id,e)}<p><b style="color:color-mix(in srgb,${byId(id).c} 66%,#2E2420)">${nm(id)}</b>${esc(t)}</p></div>`;
const byLine=d=>d.w?`${nm(d.by)}寫的${d.co.length?`・和${d.co.length>3?"大家":d.co.map(nm).join("、")}一起改`:""}`:`${A().PRODS[d.p].n}`;
window.worksBy=T=>T.by?`作詞 ${[...T.by].map(nm).join("、")}`:"";
let CLOSE=null;
function room(title,sub,cb){ document.getElementById("wkRoom")?.remove(); const el=document.createElement("section"); el.id="wkRoom"; el.className="fac-wrap hide"; const src=seasonArt("bg","studio",SLOTS[S.slot].light);
  el.innerHTML=`<div class="fac-bg" style="background-image:url(${src})"></div><div class="fac-veil"></div><header class="fac-head"><div class="fac-title"><small>${sub}</small><b>${title}</b></div><button class="fac-close">離開</button></header><div class="wk-body"></div>`;
  $("#stage").appendChild(el); setPause("works",true); CLOSE=()=>{ CLOSE=null; hush(); el.remove(); setPause("works",false); cb?.() }; el.querySelector(".fac-close").onclick=()=>CLOSE?.();
  /* 下面還有沒看到的:邊緣淡掉,滑到底就恢復 */
  const B=el.querySelector(".wk-body"), edge=()=>B.querySelectorAll(".wk-talk,.wk-card,.wk-rows").forEach(x=>x.classList.toggle("more",x.scrollHeight-x.clientHeight-x.scrollTop>6));
  new MutationObserver(()=>requestAnimationFrame(edge)).observe(B,{childList:true}); B.addEventListener("scroll",edge,{capture:true,passive:true}); B.addEventListener("click",e=>{ const c=e.target.closest("[data-clip]"); if(c) hearClip(c.dataset.clip) });
  window.facShow?facShow(el,src):el.classList.remove("hide"); return B }
window.worksBack=()=>{ if(!document.getElementById("wkRoom")||!CLOSE) return false; CLOSE(); return true };

function openMeeting(cb){ if(!ready()){ toast2(held()?"這次的試聽會開過了":"定了回歸日就能開試聽會"); cb?.(); return } const Z=analyse(cands()), n=albN(), B=room("試聽會","COMPANY ・ 3F ・ RECORDING",()=>{ cb?.(); if(!document.querySelector("#songFac")?.classList.contains("hide")) A().render() }); save(true);
  let sel=0, step="hear", as=null, how="", head=[], why=null; const AS={main:"主打",b:"收錄曲",no:"下次再說"};
  const names=()=>`<div class="wk-list" role="tablist" aria-label="試聽曲">${Z.songs.map((s,i)=>`<button class="wk-tape${i===sel?" on":""}" data-i="${i}" role="tab" aria-selected="${i===sel}"><small>${s.d.w?`<i style="background:${byId(s.d.by).c}"></i>${nm(s.d.by)}的作品`:"公司的歌"}</small><b>${esc(s.d.n)}</b><span>${A().GENRES[s.T.g[0]].n}</span></button>`).join("")}</div>`;
  const card=s=>`<div class="wk-card"><div class="wk-h"><h3>${esc(s.d.n)}</h3>${clipBtn(s.d.key)}</div><p class="wk-by">${byLine(s.d)}・${s.T.g.filter(Boolean).map(g=>A().GENRES[g].n).join(" × ")}・${s.T.mood}</p><dl><div><dt>高音</dt><dd>${s.h||"沒有"}${s.h?" 句":""}</dd></div><div><dt>Rap</dt><dd>${s.r||"沒有"}${s.r?" 句":""}</dd></div><div><dt>編舞</dt><dd>${s.T.choreo}/5</dd></div><div><dt>現場</dt><dd>${s.C.live>=92?"很穩":s.C.live>=78?"要多練":"很吃力"}</dd></div></dl>${s.d.w&&s.d.chg?`<p class="wk-chg"><b>這次改了</b>${s.d.chg}</p>`:""}<p class="wk-d">${s.d.d}</p><blockquote>${s.d.k.map(esc).join("<br>")}</blockquote></div>`;
  const order=s=>{ const k={up:0,mid:1,down:2}; return [...IDS].sort((a,b)=>(s.d.by===b)-(s.d.by===a)||k[s.lv[a]]-k[s.lv[b]]) }, TAG={up:"最喜歡",down:"沒那麼喜歡"};
  function hear(){ const s=Z.songs[sel]; B.innerHTML=`${names()}<div class="wk-main">${card(s)}<div class="wk-talk">${order(s).map(id=>talk([id,...s.say[id]],s.lv[id]).replace("</b>",`</b>${s.d.by!==id&&TAG[s.lv[id]]?`<em>${TAG[s.lv[id]]}</em>`:""}`)).join("")}</div></div>
      <div class="wk-foot"><span>主打怎麼決定?</span><button class="pbtn" data-how="vote">匿名投票</button><button class="pbtn" data-how="lead">請藝瑟主持</button><button class="pbtn pri" data-how="me">我選〈${esc(s.d.n)}〉</button></div>`;
    B.querySelectorAll("[data-how]").forEach(b=>b.onclick=()=>{ how=b.dataset.how; why=null; if(how==="vote"){ step="ballot"; draw(); return } decide(sel) }) }
  function ballot(){ B.innerHTML=`<div class="wk-mid"><h3>你的那一票,投給哪一首?</h3><p class="wk-d">六個人,一人一票。只公開票數,不說是誰投的。</p><div class="wk-bal">${Z.songs.map((s,i)=>`<button data-v="${i}"><b>${esc(s.d.n)}</b><small>${s.d.w?nm(s.d.by)+"的作品":"公司的歌"}</small></button>`).join("")}</div></div><div class="wk-foot"><button class="pbtn" data-bk>再聽一次</button></div>`;
    B.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>decide(+b.dataset.v)); B.querySelector("[data-bk]").onclick=()=>{ step="hear"; draw() } }
  function decide(i){ as=Z.songs.map(()=>"no"); Z.v=null;
    if(how==="vote"){ const v=vote(Z,i); Z.v=v.t; as[v.o[0]]="main"; if(v.t[v.o[1]]>0) as[v.o[1]]="b"; head=[rot(TX.VOTE,n)] }
    else if(how==="lead"){ const l=lead(Z); as[l.a]="main"; if(l.b!=null) as[l.b]="b"; const q=l.b!=null?rot(TX.LEAD,n):TX.LEAD1[0]; head=[[q[0],q[1].replace(/\{a\}/g,Z.songs[l.a].d.n).replace(/\{b\}/g,l.b!=null?Z.songs[l.b].d.n:"").replace(/\{m\}/g,nm(l.m)),q[2]]] }
    else { as[i]="main"; head=[] } step="set"; draw() }
  function set(){ const main=as.indexOf("main"), keep=A().R.tracks.filter(t=>!A().oldTracks().includes(t)&&String(t.name||"").trim()), old=A().oldTracks().map(t=>t.name).filter(Boolean);
    B.innerHTML=`<div class="wk-set"><div class="wk-rows">${Z.songs.map((s,i)=>`<div class="wk-row"><div><b>${esc(s.d.n)}</b><small>${Z.v?`${Z.v[i]} 票・`:""}${byLine(s.d)}</small></div><span class="wk-seg" role="group" aria-label="${esc(s.d.n)}">${Object.entries(AS).map(([k,t])=>`<button data-s="${i}-${k}" aria-pressed="${as[i]===k}" class="${as[i]===k?"on":""}">${k==="no"&&!s.d.w?"還給公司":t}</button>`).join("")}</span></div>`).join("")}</div>
      <div class="wk-talk">${head.map(x=>talk(x)).join("")}${how==="me"?`<p class="wk-q">跟她們說一句理由</p>${TX.WHY.map((w,i)=>`<button class="wk-why${why===w?" on":""}" data-w="${i}" aria-pressed="${why===w}">${w.t}</button>`).join("")}`:""}
        <p class="wk-note">${old.length?`上一張的 ${old.length===1?`〈${esc(old[0])}〉`:old.length+" 首"}會從桌上收掉,專輯紀錄裡都還在。`:""}${keep.length?`你自己企劃的 ${keep.length} 首會留著。`:""}選好的會放進企劃室,之後都能改。</p></div></div>
      <div class="wk-foot"><button class="pbtn" data-bk>再聽一次</button><button class="pbtn pri" data-ok ${as.some(x=>x!=="no")?"":"disabled"}>${main>=0?`就這樣,主打〈${esc(Z.songs[main].d.n)}〉`:"就這樣,主打先不定"}</button></div>`;
    B.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{ const [i,k]=b.dataset.s.split("-"); if(k==="main"){ const j=as.indexOf("main"); if(j>=0&&j!==+i) as[j]="b" } as[+i]=k; set() });
    B.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ why=TX.WHY[+b.dataset.w]; set() }); B.querySelector("[data-bk]").onclick=()=>{ step="hear"; draw() };
    B.querySelector("[data-ok]").onclick=()=>{ const r=commit(Z,as,how); if(!r) return; step="end"; draw() } }
  function end(){ const L=after(Z,as,why), mi=as.indexOf("main"), lose=Z.songs.filter((s,i)=>s.d.w&&as[i]==="no"); B.innerHTML=`<div class="wk-mid wk-end"><small>這次的主打</small><h2>${mi>=0?`〈${esc(Z.songs[mi].d.n)}〉`:"還沒定"}</h2>${as.includes("b")?`<p class="wk-by">收錄曲 ${Z.songs.filter((s,i)=>as[i]==="b").map(s=>`〈${esc(s.d.n)}〉`).join("")}</p>`:""}<div class="wk-talk">${L.map(x=>talk(x)).join("")}</div>${lose.length?`<p class="wk-note">${lose.map(s=>`〈${esc(s.d.n)}〉`).join("")}留在作品本裡。</p>`:""}</div>
      <div class="wk-foot"><button class="pbtn pri" data-go>到企劃室繼續</button></div>`; B.querySelector("[data-go]").onclick=()=>{ const at=document.querySelector("#songFac:not(.hide)"); CLOSE?.(); if(!at&&!(typeof V!=="undefined"&&V)) A().open("planning") };
    if(typeof V!=="undefined"&&V) B.querySelector("[data-go]").textContent="回錄音室" }
  function draw(){ ({hear,ballot,set,end})[step](); B.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ if(sel!==+b.dataset.i) hush(); sel=+b.dataset.i; draw() }) }
  draw(); toast2(rot(TX.OPEN,n)[1]) }

/* ---------- 作品本 ---------- */
function openBook(){ const o=X(), L=TX.ORDER.filter(k=>o.book[k]); if(!L.length){ toast2("作品本還是空的"); return } const B=room("她們的作品本","COMPANY ・ 3F ・ RECORDING",()=>{ if(!document.querySelector("#songFac")?.classList.contains("hide")) A().render() }); let sel=L.find(k=>!o.book[k].in)||L[0];
  const stat=b=>b.in?`收在${window.albumName?.("a"+b.in.n,true)||"專輯"}・${b.in.as==="main"?"主打":"收錄曲"}`:b.miss>=3?"她先收好了":!b.miss?(b.hold===albN()?"先留著,下一次她會拿來":"她還在寫,試聽會會拿來"):"下次她會改好再來";
  /* 手稿的三頁:劃掉的、旁邊的字、定稿 */
  let pg=null; const PG=["劃掉的句子","旁邊的字","定稿"], open=(b,d)=>[true,!!(b.h||d.co.length),!!b.in||b.v>=2];
  const page=(w,b,d,i,ok)=>{ const Q=TX.MS[sel]; if(!ok) return `<p class="wk-note">${i===1?"還沒有人在旁邊寫字。有人一起改,就會多一頁。":"還沒定下來。收進專輯,或是改到第三版,就看得到。"}</p>`;
    if(i===0) return `<ul class="wk-cut">${Q.cut.map(t=>`<li><s>${esc(t)}</s></li>`).join("")}<li>${esc(w.k[0])}</li></ul>`;
    if(i===1) return `<ul class="wk-memo">${[...(b.h?[[b.h,TX.HELP[b.h].note]]:[]),...Q.note.filter(x=>x[0]!==b.h&&d.ver.w?.length)].map(([id,t])=>`<li style="--c:${byId(id).c}"><b>${nm(id)}</b>${esc(t)}</li>`).join("")}</ul>`;
    return `<blockquote>${Q.fin.map(esc).join("<br>")}</blockquote>` };
  const draw=()=>{ const b=o.book[sel], w=TX.WORK[sel], d=infoOf({w:sel,v:b.v}), OK=open(b,d), P=pg??OK.lastIndexOf(true);
    B.innerHTML=`<div class="wk-list">${L.map(k=>`<button class="wk-tape${k===sel?" on":""}" data-k="${k}" aria-pressed="${k===sel}"><small><i style="background:${byId(TX.WORK[k].by).c}"></i>${nm(TX.WORK[k].by)}</small><b>${esc(TX.WORK[k].n)}</b><span>${o.book[k].in?"已收錄":"留著"}</span></button>`).join("")}</div>
      <div class="wk-main"><div class="wk-card wk-ms"><div class="wk-seg" role="tablist" aria-label="手稿">${PG.map((t,i)=>`<button data-pg="${i}" role="tab" aria-selected="${i===P}" class="${i===P?"on":""}${OK[i]?"":" off"}">${t}</button>`).join("")}</div>${page(w,b,d,P,OK[P])}</div>
      <div class="wk-talk"><div class="wk-h"><p class="wk-q">${byLine(d)}<small>${stat(b)}</small></p>${clipBtn(sel)}</div><ol class="wk-his"><li><b>第一版</b><small>${window.fmtGameDay?.(b.day)||""} ${b.n?"拿來試聽":"拿來給你看"}</small></li>${b.h?`<li><b>一起改</b><small>${TX.HELP[b.h].chg}</small></li>`:""}${w.v.slice(1,b.v+1).map((v,i)=>`<li><b>第${["二","三"][i]}版</b><small>${v.chg}</small></li>`).join("")}</ol>${b.in||b.miss?talk([w.by,...(b.in?(b.in.as==="main"?w.win:w.bwin):rot(w.lose,Math.min(2,Math.max(0,b.miss-1))))]):`<p class="wk-d">${w.d}</p>`}</div></div>
      <div class="wk-foot">${!b.in&&can()?`<button class="pbtn pri" data-use>放進現在這一張</button>`:`<span>${b.in?"":"宣傳期結束後可以拿出來用"}</span>`}</div>`;
    B.querySelectorAll("[data-k]").forEach(x=>x.onclick=()=>{ if(sel!==x.dataset.k) hush(); sel=x.dataset.k; pg=null; draw() }); B.querySelectorAll("[data-pg]").forEach(x=>x.onclick=()=>{ pg=+x.dataset.pg; draw() });
    const u=B.querySelector("[data-use]"); if(u) u.onclick=()=>{ A().addTracks([build({w:sel,v:b.v})],null); b.in={n:albN(),as:"b"}; const m=S.m[w.by]; m.mood=clamp(m.mood+6,0,100); window.applyGain?.(w.by,{s:"陪著",g:2,to:w.by},()=>{}); if(o.cand?.n===albN()&&!held()&&o.cand.L.some(c=>c.w===sel)) o.cand=null; save(true); toast2(`〈${w.n}〉放進企劃室了`); draw() } };
  draw() }

/* ---------- 企劃室的入口(songs.js 的「下一次回歸」上面) ---------- */
window.worksBox=()=>{ try{ if(!can()) return ""; const o=S.works, a=A(), old=a.oldTracks().length, nb=Object.keys(o?.book||{}).length, h=held(), cb=S.comeback!=null;
  return `<h4>選歌</h4><div class="relbox wk-box"><b>${h?"試聽會開過了":cb?"試聽會還沒開":"先定回歸日,再開試聽會"}</b><span>${h?(o.held.main?`主打選了〈${esc((TX.WORK[o.held.main]||DEMO[o.held.main]).n)}〉。之後想換,直接在這裡改就好。`:"收錄曲選好了,主打還沒定。"):cb?"四首歌、五個人的意見,由你決定。想自己企劃也可以不開。":"定了回歸日,她們會帶著自己的作品來。"}</span>
    <div class="prow">${cb&&!h?`<button class="pbtn pri" id="wkMeet">開試聽會</button>`:""}${old?`<button class="pbtn" id="wkNew">開始新的一張</button>`:a.R.undo?`<button class="pbtn ghost" id="wkUndo">放回剛才的曲目</button>`:""}${nb?`<button class="pbtn ghost" id="wkBook">作品本 ${nb}</button>`:""}${window.echoLeadBtn?.()||""}</div></div>` }catch(e){ err(e); return "" } };
window.worksBind=B=>{ const on=(q,f)=>{ const b=B.querySelector(q); if(b) b.onclick=()=>{ try{ f() }catch(e){ err(e) } } };
  on("#wkMeet",()=>openMeeting()); on("#wkLead",()=>window.echoLeadOpen?.()); on("#wkBook",openBook); on("#wkNew",()=>{ if(A().startNew()){ A().render(); toast2("上一張的歌收進專輯紀錄了,可以開始新的一張") } });
  on("#wkUndo",()=>{ if(A().undoNew()){ A().render(); toast2("放回剛才的曲目了") } }) };
window.worksTodo=()=>{ try{ if(!ready()) return ""; const a=A(), L=a.vocalTracks(); return L.length&&L.length===a.oldTracks().filter(t=>!t.inst).length?"回歸的歌還沒選:可以開試聽會":"" }catch(e){ return "" } };
/* 選歌週的對話(season.js):試聽會開過就不演「還在選」的那兩段;兩段輪流,哪一段在週一看是第幾次回歸 */
window.worksPick=(code,wd)=>{ if(held()) return false; const odd=albN()%2===0; return (code==="ssn-pick-1")===((wd===1)===odd) };
/* 選歌週的週一、週三下午走進錄音室:先演選歌會議的對話,再開試聽會;離開了沒決定的話,同一天不再自動打開 */
const studioNow=()=>{ if(!ready()||S.works?.auto===S.day) return false; const p=window.seasonPhase?.(S.day), b=blockAt().b, wd=dateOf(S.day).getDay(); return p?.k==="pick"&&b.ssn&&b.wdn?.[wd]==="選歌會議"&&IDS.every(id=>V?.present?.includes(id)) };
{ const a=window.afterScene; window.afterScene=pid=>{ let go=false; try{ go=pid==="studio"&&studioNow() }catch(e){ err(e) } const o=a?.(pid); if(!go) return o;
  return {play:done=>{ const meet=()=>{ try{ X().auto=S.day; openMeeting(done) }catch(e){ err(e); done() } }; o?o.play(meet):meet() }} } }
window.WORKS={room,talk,promoEnd,X,can,ready,held,cands,infoOf,build,analyse,vote,lead,commit,after,openMeeting,openBook,fav,albN,ideaOpen,hearClip,hush};
})();
