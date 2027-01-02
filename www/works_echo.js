"use strict";
/* =====================================================================
   她們的作品和意見・第三批(2027-01-02):回歸以後
   清單:Claude Doc「她們的作品和意見:玩法內容清單」;文字都在 works_echo_text.js
   ① 製作名單:手機「音樂」裡發行過的每一張都有。作詞、一起改的人、編舞、統籌寫上她們的名字,她寫的歌附一句她自己的話。
   ② 展示櫃:第一首她們寫的歌發行隔天,宿舍客廳多一個「裱起來的歌詞」(dorm.js 的物件 song)。
   ③ 電台:宣傳期的深夜廣播,這張有她們寫的歌就先聊那首,一次一首(fresh.js 的 freshPromo 前面)。
   ④ STARLOG:發行隔天她發一張手寫歌詞(兩首就分兩天);粉絲站也有人看到製作名單。
   ⑤ 日和的舞蹈段:試聽會兩天後(沒開試聽會就是回歸前 18 天),她來說想把主打沒人唱歌的那一段編成舞。
      答應以後,練習室的編舞畫面多一顆按鈕,一鍵放進去、再按一次換回原本的;放進去以後照樣能自己改。先留著:下一張她改短了再來問一次。
      放進去的是一段真的編舞(動作、隊形、焦點),動作從適合這首歌情緒的裡面挑編舞分最高的;練習室的評分照原本的算法。
   ⑥ 藝瑟的統籌:第二次回歸起,試聽會以前,她收齊五個人各一個要求。答應以後每張專輯都有五張紙條,企劃室「紙條」看得到做到了沒有(照真的曲目算)。
      發行隔天她在群組報告,做到的那個人好感多一點。做不到沒有任何扣分。
   資料:S.works.dance={n:第幾張問的, c:問過幾次, ch:yes|hold, mid:hy|all, d, on:練習室有按鈕, put:第一次放進編舞那天}
        S.works.lead={n, c, ch, d, on, n0:第一張有紙條的}、leadLog[第幾張]={ok:[做到的人], d, told}
        S.works.post[作品]=發文那天、air[作品]=電台聊過那天
        編舞裡:段落 by:"hy",T.dance.hy={i:第幾段, n:段名, old:原本那段, sig:放進去時的樣子}
   ===================================================================== */
(()=>{
const TX=window.WORKS_ECHO, WT=window.WORKS_TEXT, W=window.WORKS, IDS=["ys","tr","hy","he","hr"], A=()=>window.SONGS_API;
const err=e=>window.logErr?.("作品回響",e), nm=id=>byId(id)?.n||"", X=()=>{ const o=W.X(); o.post=o.post||{}; o.air=o.air||{}; o.leadLog=o.leadLog||{}; return o };
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v)), songN=w=>`〈${WT.WORK[w].n}〉`;

/* ---------- 已經發行的、她們寫的歌(照發行的順序) ---------- */
const relDay=n=>(S.promoHist||[]).find(p=>p.n===n)?.start??null;
const relSongs=()=>(A()?.R?.archive||[]).flatMap(a=>{ const d=relDay(a.n); return d==null||d>S.day?[]:a.tracks.filter(T=>T.work&&WT.WORK[T.work]).map(T=>({w:T.work,T,n:a.n,d,main:a.title===T.id})) }).sort((a,b)=>a.d-b.d||b.main-a.main);
window.echoFirst=()=>{ try{ return relSongs()[0]?.w||"tr1" }catch(e){ return "tr1" } };

/* ---------- 手寫歌詞:STARLOG 的圖、展示櫃的相框 ---------- */
window.worksSheet=(w,cls="")=>{ const d=WT.WORK[w], m=WT.MS[w]; if(!d||!m) return ""; const fr=cls==="fr";
  return `<span class="wk-sheet hw-${d.by} ${cls}" style="--c:${byId(d.by).c}"><b>${esc(d.n)}</b>${fr?"":`<s>${esc(m.cut[0])}</s>`}${m.fin.slice(0,fr?4:6).map(t=>`<i>${esc(t)}</i>`).join("")}<em>${esc(nm(d.by))}</em></span>` };

/* ---------- ① 製作名單 ---------- */
const prodN=T=>A().PRODS[T.prod]?.n||"公司製作團隊";
window.creditsHTML=Al=>{ if(!Al) return ""; try{ const L=X().leadLog[Al.n], d=relDay(Al.n), who=ids=>ids.map(id=>`<b style="--c:${byId(id).c}">${nm(id)}</b>`).join("、"), row=(k,v)=>`<dt>${k}</dt><dd>${v}</dd>`;
  const song=(T,i)=>{ if(T.inst) return `<section><h5><i>${i+1}</i>${esc(T.name||"未命名")}</h5><dl>${row("作曲・編曲",esc(prodN(T)))}</dl></section>`;
    const by=(T.by||[]).filter(byId), h=S.works?.book?.[T.work]?.h, R={}; for(const id of T.co||[]){ if(!byId(id)) continue; const k=id===h?TX.HROLE[id]:TX.WROLE[T.work]?.[id]||TX.HROLE[id]; (R[k]=R[k]||[]).push(id) }
    const main=T.id===Al.title, hy=T.dance?.secs?.find(s=>s.by==="hy");
    return `<section><h5><i>${i+1}</i>${esc(T.name||"未命名")}${main?`<small>主打</small>`:""}</h5><dl>${by.length?row("作詞",who(by)):""}${Object.entries(R).map(([k,v])=>row(k,who(v))).join("")}${row(by.length?"作曲・編曲":"詞曲・編曲",esc(prodN(T)))}${T.dance?row("編舞","代表、公司編舞室"):main?row("編舞","公司編舞室"):""}${hy?row(esc(hy.n),who(["hy"])):""}</dl>${TX.NOTE[T.work]&&by.length?`<p class="crn hw-${by[0]}">${esc(TX.NOTE[T.work])}</p>`:""}</section>` };
  return `<div class="mucr"><header><b>${esc(Al.name||window.albumName?.("a"+Al.n,true)||"")}</b><small>${esc(window.albumName?.("a"+Al.n,true)?.replace(/〈.*$/,"")||"")}${d!=null?`・${window.fmtGameDay?.(d)||""}`:""}</small></header>${Al.tracks.map(song).join("")}<section class="crx"><dl>${row("企劃","代表")}${L?row("統籌",who(["ys"])):""}${row("演唱",esc(S.groupName||"五個人"))}</dl></section></div>` }catch(e){ err(e); return "" } };

/* ---------- ② 展示櫃 ---------- */
if(window.DORM_TEXT&&window.DORM){ const f=()=>window.echoFirst();
  DORM_TEXT.OBJ.song={t:TX.FRAME.t,pic:"frame",get L(){ const w=f(), b=WT.WORK[w].by; return [TX.FRAME.first[w],TX.FRAME.later[b],TX.FRAME.year[b]] },get lv(){ return TX.FRAME.lv[WT.WORK[f()].by] }};
  DORM.WHEN_OBJ.song=()=>{ const s=relSongs()[0]; return s&&S.day>s.d?s.d:null } }

/* ---------- ③ 電台 ---------- */
const fill=(L,o)=>L.map(([a,t,e])=>[a,t.replace(/\{(\w+)\}/g,(m,k)=>o[k]??m),...(e?[e]:[])]);
const nodeOf=(x,id,o={})=>({start:{L:fill(x.L,o),C:(x.C||[]).map(([t,s,r])=>({t,s,to:r.find(l=>l[0])?.[0]||id,g:2,r:fill(r,o)}))}});
const castOf=x=>[...new Set([...x.L,...(x.C||[]).flatMap(c=>c[2])].map(l=>l[0]).filter(Boolean))];
{ const p=window.freshPromo; window.freshPromo=(k,who)=>{ try{ if(k==="radio"&&S.promo){ const s=relSongs().find(s=>s.n===S.promo.n&&X().air[s.w]==null&&castOf(TX.RADIO[s.w]).every(i=>who.includes(i)));
    if(s){ const x=TX.RADIO[s.w], id=WT.WORK[s.w].by, c=castOf(x); return {sn:{code:"wk-air-"+s.w,type:"promo",who:c,member:id,nodes:nodeOf(x,id)},who:c,id,done:()=>{ X().air[s.w]=S.day }} } } }catch(e){ err(e) } return p?.(k,who)||null } }

/* ---------- ④ STARLOG、粉絲站 ---------- */
function posts(){ const o=X(); if(Object.values(o.post).includes(S.day)) return; const s=relSongs().find(s=>o.post[s.w]==null&&S.day>s.d&&S.day<=s.d+14); if(!s) return;
  const x=TX.POST[s.w], id=WT.WORK[s.w].by; o.post[s.w]=S.day; window.phonePost?.({id,lines:[[id,x.t],...x.cm],code:"wk-post-"+s.w,lyr:s.w,big:s.main}) }
function fans(){ return relSongs().flatMap((s,i)=>{ const r=rng(seedOf(s.d,"echo",s.w)), by=nm(WT.WORK[s.w].by), L=[[1,TX.FANG[i%TX.FANG.length]],[2,TX.FAN[s.w][0]],[4,TX.FAN[s.w][1]]];
    return L.map(([d,t],j)=>({day:s.d+d,user:TX.FUSER[(i*3+j)%TX.FUSER.length],text:t.replace(/\{n\}/g,songN(s.w)).replace(/\{m\}/g,by),likes:Math.round((150+r()*800)*(1+(+S.stats?.fans||0)/40))})) }).filter(p=>p.day<=S.day) }
{ const p=window.fanPosts; window.fanPosts=()=>{ const L=p?.()||[]; let o=[]; try{ o=fans() }catch(e){ err(e) } return o.length?[...L,...o].sort((a,b)=>b.day-a.day):L } }

/* ---------- ⑤ 日和的舞蹈段 ---------- */
const titleNew=()=>{ const a=A(), T=a?.R?.tracks?.find(t=>t.id===a.R.title); return T&&!T.inst&&String(T.name||"").trim()&&!a.oldTracks().includes(T)?T:null };
/* 幾乎沒人唱歌的那一段:舞蹈段、後副歌,沒有就間奏。抒情歌沒有這種段落,日和就不提(站著唱也是練習) */
const gapOf=T=>{ const C=window.CHOREO; if(!C||!T) return null; const SI=C.secInfo(T), f=g=>SI.find(g), si=f(s=>/舞蹈段|^後副歌/.test(s.n))||f(s=>/間奏/.test(s.n)); return si||null };
const SOLO="spin", GRP={狂野:["power","popping","unison"],自信:["unison","power","footwork"],清涼:["footwork","jump","unison"],甜蜜:["jump","spin","unison"],神祕:["canon","mirror","unison"],悲傷:["wave","canon","spin"],療癒:["wave","canon","spin"]};
/* 三段:日和自己先跳八拍,大家一起,最後照代表說的(她站中間、或五個人輪流)。動作和收尾挑編舞分最高的 */
function makeSec(T,mid){ const C=window.CHOREO, si=gapOf(T), nb=si.beats, q=v=>Math.round(v*2)/2, a=nb>=20?8:q(nb/4), c=nb>=20?q(nb-8):q(nb*3/4), rest=IDS.filter(x=>x!=="hy"), pos=(f,o)=>C.place(f,o), L=GRP[T.mood]||GRP.自信, D0=C.getD(T)||C.suggest(T);
  const mk=(g,z,f2,f3)=>({n:si.n,by:"hy",f:"v",pos:pos("v",["hy","tr","hr","ys","he"]),mv:g,focus:"hy",
    cues:[{b:0,len:a,mv:SOLO,who:["hy"],focus:"hy"},{b:0,len:a,mv:"freeze",who:rest,focus:"hy"},{b:a,len:c-a,mv:g,who:"all",focus:"he"},
      ...(mid==="all"?["tr","hr","ys","he","hy"].map((id,i)=>{ const s=q((nb-c)/5*i); return {b:c+s,len:Math.max(.5,q((nb-c)/5)),mv:z,who:"all",focus:id} }):[{b:c,len:nb-c,mv:z,who:"all",focus:"hy"}])],
    forms:[{b:a,walk:Math.min(4,a),f:f2,pos:pos(f2,["he","hy","ys","tr","hr"])},{b:c,walk:Math.min(4,c-a),f:f3,pos:pos(f3,mid==="all"?["tr","hr","ys","he","hy"]:["hy","tr","hr","ys","he"])}]});
  let best=null; for(const g of L) for(const z of L) if(z!==g) for(const f3 of mid==="all"?["line","circle"]:["pyramid","diamond"]){ const s=mk(g,z,g===L[0]?"two":"w",f3), secs=D0.secs.map((x,i)=>i===si.i?s:x), e=window.choreoEval({...T,dance:{...D0,secs}}); const v=e.score-e.walks.filter(w=>w.sec===si.i).length*4; if(!best||v>best.v) best={v,s} }
  return {i:si.i,s:best.s} }
const sigOf=s=>JSON.stringify([s.cues,s.forms,s.pos,s.mv,s.focus]);
const hyIn=T=>{ const h=T?.dance?.hy, s=h&&T.dance.secs?.[h.i]; return s?.by==="hy"&&s.n===h.n?s:null };
function putHy(T){ const C=window.CHOREO, o=X(), {i,s}=makeSec(T,o.dance?.mid||"hy"); if(!T.dance) T.dance=C.suggest(T); const D=C.getD(T); D.hy={i,n:s.n,old:JSON.parse(JSON.stringify(D.secs[i])),sig:sigOf(s)}; D.secs[i]=s; if(o.dance&&o.dance.put==null) o.dance.put=S.day; return i }
function takeHy(T){ const D=window.CHOREO.getD(T), h=D.hy; D.secs[h.i]=h.old; delete D.hy; return h.i }
window.echoDanceBtn=T=>{ try{ const a=A(); if(!S.works?.dance?.on||T.id!==a.R.title||T.inst||!gapOf(T)) return ""; const on=!!hyIn(T); return `<button class="pbtn${on?" dr-hy on":" dr-hy"}" id="dHy" aria-pressed="${on}">${T.dance?"日和的舞蹈段":"建議版,加上日和的舞蹈段"}</button>` }catch(e){ err(e); return "" } };
window.echoDanceBind=(B,T,done,sel)=>{ const b=B.querySelector("#dHy"); if(b) b.onclick=()=>{ try{ const s=hyIn(T); if(s&&sigOf(s)!==T.dance.hy.sig&&!confirm("這一段你改過了。換回原本的編舞,改過的會不見,要換嗎?")) return;
    const i=s?takeHy(T):putHy(T); sel?.(i); toast2(s?"換回原本的編舞了":`日和的舞蹈段放進「${T.dance.secs[i].n}」了`); done() }catch(e){ err(e) } } };
function danceDay(step){ if(!W.can()||S.comeback==null||S.comeback-S.day<3) return null; const o=S.works?.dance, n=W.albN(), T=titleNew(); if(!T||!gapOf(T)) return null;
  if(step==="first"?o:!(o?.ch==="hold"&&o.c===1&&o.n<n)) return null; const d=W.held()?S.works.held.day+2:S.comeback-18; return S.day>=d?d:null }
const dOpt=([t,r],s,ch,mid)=>({t,s,to:"hy",g:2,wk:{echo:"dance",ch,...(mid?{mid}:{})},r});
function danceNodes(step){ const x=TX.DANCE[step], T=titleNew(), o={n:`〈${T?.name||""}〉`}, F=TX.DANCE.first, C=[dOpt(F.mid,"鼓勵","yes","hy"),dOpt(F.all,"鼓勵","yes","all"),dOpt(x.hold,"陪著","hold")];
  return {start:{L:fill(x.L,o),C:[...C,{t:TX.DANCE.show[0],s:"陪著",to:"hy",g:2,next:"show"}]},show:{L:TX.DANCE.show[1],C}} }

/* ---------- ⑥ 藝瑟的統籌 ---------- */
const leadOn=()=>!!S.works?.lead?.on;
function leadDay(step){ if(!W.can()||S.comeback==null||W.held()||S.comeback-S.day<10) return null; const o=S.works?.lead, n=W.albN(), i=S.works?.idea; if(n<3) return null;
  if(step==="first"?o:!(o?.ch==="hold"&&o.c===1&&o.n<n)) return null; const e=W.promoEnd(); if(e==null) return null; const d=i?.n===n?Math.max(e+3,i.d+2):e+3; return S.day>=d?d:null }
function leadNodes(step){ const x=TX.LEAD[step], opt=([t,r],s,ch)=>({t,s,to:"ys",g:2,wk:{echo:"lead",ch},r}), C=[opt(x.yes,"鼓勵","yes"),opt(x.hold,"陪著","hold")];
  return {start:{L:x.L,C:[...C,{t:TX.LEAD.own[0],s:"陪著",to:"ys",g:2,next:"own"}]},own:{L:TX.LEAD.own[1],C}} }
const CHECK={
  each:({T,ln})=>{ const no=IDS.filter(id=>!ln(T).some(l=>l.who.length===1&&l.who[0]===id)); return [!no.length,no.length?`還沒有:${no.map(nm).join("、")}`:"五個人都有"] },
  live:({C})=>[C.live>=92,`現場${C.live>=92?"很穩":C.live>=78?"要多練":"很吃力"}`],
  genre:({T,G})=>{ const L=(A().R.archive||[]).at(-1), p=L?.tracks.find(t=>t.id===L.title)?.g?.[0]; return [T.g[0]!==p,`這次是「${G[T.g[0]]?.n||""}」${p?`,上次是「${G[p]?.n||""}」`:""}`] },
  mood:({T,L})=>{ const o=L.filter(t=>t!==T), x=o.find(t=>t.mood!==T.mood); return [!!x,x?`〈${x.name||"未命名"}〉是${x.mood}`:o.length?`全部都是${T.mood}`:"還沒有收錄曲"] },
  hard:({T})=>[T.choreo>=4,`編舞強度 ${T.choreo}`],
  hook:({T})=>{ const h=(T.dance?.kp?.name||T.dance?.hook?.name||"").trim(); return [!!h,h?`「${h}」`:"還沒有名字"] },
  rap:({T,ln})=>{ const r=ln(T).filter(l=>l.t==="rap"), n=r.filter(l=>l.who.includes("he")).length; return [n>0,n?`有 ${n} 句`:r.length?"Rap 都在別人那裡":"主打沒有 Rap"] },
  all:({L,ln})=>{ const x=L.find(t=>ln(t).some(l=>l.who.length===5)); return [!!x,x?`〈${x.name||"未命名"}〉有`:"還沒有"] },
  high:({L,ln})=>{ const n=L.flatMap(ln).filter(l=>l.t==="high"&&l.who.includes("hr")).length; return [n>0,n?`有 ${n} 句`:"還沒有"] },
  soft:({L,ln})=>{ const x=L.find(t=>!ln(t).some(l=>l.t==="high")); return [!!x,x?`〈${x.name||"未命名"}〉沒有高音`:"每一首都有高音"] } };
function notes(){ const a=A(), n=W.albN(), n0=S.works?.lead?.n0??n, old=a.oldTracks(), L=a.vocalTracks().filter(t=>!old.includes(t)), T=L.find(t=>t.id===a.R.title)||null, ln=t=>t.secs.flatMap(s=>s.lines);
  const o=T&&{T,L,ln,C:a.computeTrack(T),G:a.GENRES}; return IDS.map(id=>{ const q=TX.NOTES[id][(n-n0)%2], [ok,now]=o?CHECK[q.k](o):[false,""]; return {id,...q,ok,now} }) }
window.echoLeadBtn=()=>{ try{ if(!leadOn()||!W.can()) return ""; const k=notes().filter(x=>x.ok).length; return `<button class="pbtn ghost" id="wkLead">紙條 ${k}/5</button>` }catch(e){ err(e); return "" } };
window.echoLeadOpen=()=>{ const L=notes(), k=L.filter(x=>x.ok).length, B=W.room("藝瑟收來的紙條","COMPANY ・ 3F ・ PLANNING",()=>{ if(!document.querySelector("#songFac")?.classList.contains("hide")) A().render() }), none=L.every(x=>!x.now), s=TX.SIDE[k===5?"all":k?"some":"none"];
  B.innerHTML=`<div class="wk-slips">${L.map((x,i)=>`<article class="wk-slip${x.ok?" ok":""}" style="--c:${byId(x.id).c};--r:${[-1.2,.8,-.5,1.1,-.9][i]}deg"><p class="hw-${x.id}">${esc(x.t)}</p><div><strong>${x.ok?"✓ 做到了":"還沒"}<b>${nm(x.id)}</b></strong><span>${esc(none?"歌還沒選":x.now)}</span>${x.ok?"":`<small>${esc(x.how)}</small>`}</div></article>`).join("")}</div>${W.talk(["ys",s[0].replace("{k}",5-k),s[1]])}` };
/* 發行那天記下做到幾張;隔天她在群組報告 */
{ const p=window.songsArchive; window.songsArchive=n=>{ try{ if(typeof S!=="undefined"&&S&&leadOn()&&n===W.albN()&&!X().leadLog[n]&&titleNew()) X().leadLog[n]={ok:notes().filter(x=>x.ok).map(x=>x.id),k:notes().map(x=>x.k),d:S.day} }catch(e){ err(e) } return p?.(n) } }
function report(){ const o=X(), L=Object.values(o.leadLog).find(x=>!x.told&&S.day>x.d); if(!L) return; L.told=S.day; if(S.day>L.d+10) return; const k=L.ok.length, s=TX.SUM[k===5?"all":k>=3?"most":k?"some":"none"];
  window.phoneSay?.("group",[["ys",s[0].replace("{k}",k),s[1]],...L.ok.map(id=>{ const q=TX.NOTES[id].find(q=>L.k.includes(q.k)); return [id,...q.done] })]); for(const id of L.ok) window.applyGain?.(id,{s:"陪著",g:1,to:id},()=>{}); window.toastDay?.("藝瑟在群組交了統籌報告") }

/* ---------- 對話:她有話想說 ---------- */
window.echoChoice=a=>{ try{ const o=X(), n=W.albN(), q=o[a.echo]||{c:0}; o[a.echo]={...q,n,c:q.c+1,ch:a.ch,d:S.day,...(a.mid?{mid:a.mid}:{}),on:q.on||a.ch==="yes"||q.c>=1}; if(a.echo==="lead"&&o.lead.on&&o.lead.n0==null) o.lead.n0=n }catch(e){ err(e) } };
const near=(a,b)=>S.where?.[a]===S.where?.[b]&&!window.sickIs?.(b);
const add=(code,id,who,when,sc,nodes)=>WX_SNIPS.push({code,type:"recall",member:id,who,stage:"*",room:"",hour:[9,24],period:"",wait:[0,1e9],sc,need:{when},get nodes(){ try{ return nodes() }catch(e){ err(e); return {} } }});
for(const k of ["first","again"]){ add("wk-dance-"+k,"hy",["hy"],()=>danceDay(k),TX.DANCE[k].sc,()=>danceNodes(k)); add("wk-lead-"+k,"ys",["ys"],()=>leadDay(k),TX.LEAD[k].sc,()=>leadNodes(k)) }
add("wk-dance-after","hy",["hy","he"],()=>{ const d=S.works?.dance?.put; return d!=null&&S.day>=d+2&&S.day<=d+40&&near("hy","he")?d+2:null },TX.DANCE.after.sc,()=>nodeOf(TX.DANCE.after,"hy"));
add("wk-lead-mid","ys",["ys","tr"],()=>{ const o=S.works?.lead; return o?.ch==="yes"&&o.n0===W.albN()&&W.can()&&S.day>=o.d+2&&near("ys","tr")?o.d+2:null },TX.LEAD.mid.sc,()=>nodeOf(TX.LEAD.mid,"ys"));
/* 還沒回她就離開的,不算演過 */
{ const p=window.weekStorySync; window.weekStorySync=()=>{ p?.(); const d=S.recall?.done; if(!d) return; for(const k of ["dance","lead"]){ const c=S.works?.[k]?.c||0; if(d[`wk-${k}-first`]!=null&&c<1) delete d[`wk-${k}-first`]; if(d[`wk-${k}-again`]!=null&&c<2) delete d[`wk-${k}-again`] } } }
const openOf=()=>leadDay("first")!=null||leadDay("again")!=null?"ys":danceDay("first")!=null||danceDay("again")!=null?"hy":null;
{ const w=window.worksIdeaWho, t=window.worksIdeaTodo; window.worksIdeaWho=()=>{ const r=w?.(); if(r) return r; try{ return openOf() }catch(e){ err(e); return null } };
  window.worksIdeaKind=id=>{ try{ return w?.()===id?"idea":id==="hy"?"idea_dance":"idea_lead" }catch(e){ return "idea" } };
  window.worksIdeaTodo=()=>{ const r=t?.(); if(r) return r; try{ const id=openOf(); return id==="hy"?"日和好像編了一段舞":id==="ys"?"藝瑟在收大家的紙條":"" }catch(e){ err(e); return "" } } }
{ const d=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ d?.(); try{ if(S.debuted&&A()){ posts(); report() } }catch(e){ err(e) } } }
window.ECHO={relSongs,notes,CHECK,gapOf,makeSec,putHy,takeHy,hyIn,titleNew,danceDay,leadDay,fans,posts,report,castOf};
})();
