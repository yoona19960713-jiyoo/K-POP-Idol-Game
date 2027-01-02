"use strict";
/* =====================================================================
   宣傳期的新鮮感(2027-01-02,使用者同意的第 3 組:「第二次宣傳期之後文字容易重複」)
   1. 默契採訪:廣播、雜誌的主持人考代表兩題。只考存檔裡真的看過的片段、便條、旗標,和最近真的發生的事;湊不到兩題就照平常的場景。
      答對:她知道你記得(關係 +2);答錯:大家互虧打圓場,什麼都不扣。答對的很久才會再考;答錯的隔一陣子會再給一次機會。
   2. 名場面:結尾鏡頭瘋傳(ending.js)以後,偶爾變成名場面:隔天群組在聊、待機室裡有人在學、廣播問起、簽售會請她再做一次,很久以後又有人提起。
      五個人輪流,20 天內最多一個。只從好的結尾來,失誤不會變成名場面。
   3. 同業串場:待機室有人敲門(stage.js 的同期女團);藝瑟和黑鑽裡以前的同伴分四段慢慢重逢(第三段在便利商店)。
   4. 簽售會、廣播、雜誌、綜藝:以前每個人只有一段、照日子固定輪;現在先演沒看過的,都看過才從最久沒看的開始。
   文字都在 fresh_text.js。沒跟去、沒看到都不扣任何東西;中途按「返回」的就當還沒演。
   資料:S.fresh={qa:{題目:{d 哪天,ok}}, quiz 上次採訪, mom:[{d,id,ex,of,see:{chat,tease,radio,sign:哪天},back:上次提起}], tv 待機室上次用掉的日子,
     peer 上次同業, seen:{同業代號:哪天}, re 藝瑟重逢演到第幾段, reAt 哪天, told 便利商店提示的日子, watch 上次看打歌的日子}
   ===================================================================== */
(()=>{
const T=window.FRESH_TEXT, IDS=["ys","tr","hy","he","hr"], N=t=>["",t];
const err=e=>window.logErr?.("宣傳期新鮮感",e);
const X=()=>{ const o=S.fresh=S.fresh||{}; o.qa=o.qa||{}; o.mom=o.mom||[]; o.seen=o.seen||{}; return o };
const ago=(d,never=9999)=>d==null?never:S.day-d;
const R=(...k)=>rng(seedOf(S.day,"fresh",...k)), pickR=(L,r)=>L[Math.floor(r()*L.length)];
const shuf=(L,r)=>{ const a=[...L]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a };
const spk=L=>[...new Set((L||[]).map(l=>l[0]).filter(Boolean))], ord=L=>IDS.filter(i=>L.includes(i));
/* ---------- 看過什麼:seen:片段 / flag:旗標 / dorm:冰箱便條 ---------- */
const sawOne=k=>{ const i=k.indexOf(":"), a=k.slice(0,i), b=k.slice(i+1);
  return a==="seen"?S.seen?.[b]!=null:a==="flag"?S.flagAt?.[b]!=null||!!S.flags?.[b]:a==="dorm"?!!(S.dorm?.saw?.[b]||S.dorm?.notes?.some(n=>n.i===b&&n.v)):false };
const saw=by=>String(by).split("|").some(sawOne);

/* ============================== 1. 默契採訪 ============================== */
/* 存檔裡現成的兩種題目:最近看的那場結尾停在誰身上、最近一次五個人一起做了什麼 */
function dynQ(who){ const D=T.QUIZ.dyn, L=[], w=X().watch, e=w!=null&&ago(w)<=5?(S.endLog||[]).find(x=>x.day===w):null;
  if(e&&who.includes(e.id)) L.push({id:"dyn-end",cd:20,m:e.id,q:D.end.q,a:byId(e.id).n+"。",x:who.filter(i=>i!==e.id).map(i=>byId(i).n+"。"),ok:[[e.id,...D.end.ok[e.id]]],no:[[e.id,...D.end.no[e.id]]]});
  const A=window.DAILY?.acts||{}, all=(S.actLog||[]).filter(a=>a.all&&A[a.k]?.n&&ago(a.d)<=60), last=all.at(-1);
  if(last&&all.filter(a=>a.d===last.d).length===1){ const n=A[last.k].n, rest=["movie","boardgame","cook","chores"].map(k=>A[k]?.n).filter(t=>t&&t!==n).map(t=>t+"。");
    if(rest.length>1) L.push({id:"dyn-act",cd:45,m:D.act.ok[0],q:D.act.q,a:n+"。",x:rest,ok:[D.act.ok],no:[[D.act.no[0],D.act.no[1].replace("{答案}",n),D.act.no[2]]]}) }
  const vr=window.varietyQuiz?.(who); if(vr) L.push(vr);   // 最近播出的團綜是誰的企劃(variety.js)
  return L }
function quizList(who){ const qa=X().qa; return [...T.QUIZ.Q.filter(q=>saw(q.by)),...dynQ(who)].filter(q=>{ const h=qa[q.id]; return [q.m,...spk(q.ok),...spk(q.no)].every(i=>who.includes(i))&&(!h||ago(h.d)>=(q.cd||(h.ok?200:20))) }) }
function quizSn(k,who){ const x=X(), Z=T.QUIZ, L=quizList(who), r=R("quiz",k), key=new Map(L.map(q=>[q,(x.qa[q.id]?(x.qa[q.id].ok?2:1):0)+r()*.9]));   // 沒考過的先,再來是上次答錯的
  L.sort((a,b)=>key.get(a)-key.get(b)); const q1=L[0], cast=q=>[q.m,...spk(q.ok),...spk(q.no)];
  const q2=q1&&L.find(q=>q.m!==q1.m&&new Set([...cast(q1),...cast(q)]).size<=4); if(!q2) return null;
  const on=ord([...cast(q1),...cast(q2)]), lead=pickR(on,r), end=pickR(on,r);
  const ask=q=>[...(x.qa[q.id]&&!x.qa[q.id].ok&&!q.cd?[N(Z.again)]:[]),N(`(「${q.q}」)`)];
  const C=(q,nx)=>shuf([[q.a,1],...shuf(q.x,r).slice(0,2).map(t=>[t,0])],r).map(([t,ok])=>({t:`「${t}」`,to:q.m,g:ok?2:0,r:ok?q.ok:q.no,next:nx(ok),qa:{id:q.id,ok}}));
  const nodes={start:{L:[N(x.quiz==null?Z.first[k]:pickR(Z.open[k],r)),[lead,...pickR(Z.lead[lead],r)],...ask(q1)],C:C(q1,ok=>"b"+ok)}};
  for(const a of [0,1]) nodes["b"+a]={L:[N(pickR(Z.next,r)),...ask(q2)],C:C(q2,ok=>"e"+(a+ok))};
  for(const s of [0,1,2]) nodes["e"+s]={L:[[end,...Z.end[s][end]],N(Z.out[k])],C:[]};
  return {code:`fresh-quiz-${k}`,type:"promo",who:on,member:q1.m,nodes} }
/* game.js 的 choose:選了答案就記下來(中途返回會跟著存檔一起還原) */
window.freshQa=a=>{ try{ const x=X(); x.qa[a.id]={d:S.day,ok:a.ok?1:0}; x.quiz=S.day }catch(e){ err(e) } };

/* ============================== 2. 名場面 ============================== */
const exName=m=>T.EXP[m.ex==="sig"?({tr:"shy_sig",hy:"laugh_sig",hr:"laugh_sig",he:"wink_sig",ys:"smile"})[m.id]:m.ex]||T.EXP.smile;
const exFace=m=>m.ex==="wink"?"wink":(window.ENDING?.EX[m.ex]?.f||[[window.ENDING?.SIG[m.id]||"smile"]]).at(-1)[0];
const agoText=d=>{ const n=ago(d); return n<75?"前陣子":n<330?"幾個月前":n<700?"去年":"好久以前" };
const fillM=(L,m)=>L.map(l=>[l[0],l[1].replaceAll("{ex}",exName(m)).replaceAll("{ago}",agoText(m.d)),...(l[2]?[l[2]==="#"?exFace(m):l[2]]:[])]);
const snapOf=m=>{ const t=dateOf(m.d); return {id:m.id,bg:"assets/bg/ev_stage.webp",of:m.of||undefined,e:exFace(m),d:`${t.getFullYear()}.${t.getMonth()+1}.${t.getDate()}`} };
window.freshOnEnding=e=>{ try{ if(!e.v||S.day-e.day>1) return; const x=X(); if(x.mom.some(m=>e.day-m.d<(m.id===e.id?120:20))) return;
  if(rng(seedOf(e.day,"mom",e.id))()>=.6) return; x.mom.push({d:e.day,id:e.id,ex:e.ex,of:e.of,see:{}}); if(x.mom.length>12) x.mom.shift() }catch(z){ err(z) } };
const momFor=(k,a,b,who)=>X().mom.slice().reverse().find(m=>m.see[k]==null&&ago(m.d)>=a&&ago(m.d)<=b&&T.MOM[m.id][k].who.every(i=>who.includes(i)));
const momBack=who=>X().mom.find(m=>{ const b=T.MOM[m.id].back; return ago(m.d)>=(b.min||45)&&ago(m.back)>=120&&b.who.every(i=>who.includes(i)) });
function momSn(k,m){ const f=T.MOM[m.id][k]; return {sn:{code:`fresh-mom-${k}-${m.id}`,type:"promo",who:f.who,member:m.id,nodes:{start:{L:fillM(f.L,m),C:(f.C||[]).map(([t,s,r])=>({t,s,to:r.find(l=>l[0])?.[0]||m.id,g:2,r:fillM(r,m)}))}}},who:ord(f.who),snap:snapOf(m),id:m.id,done:()=>{ if(k==="back") m.back=S.day; else m.see[k]=S.day }} }
function momChat(){ const m=X().mom.at(-1); if(!m||m.see.chat!=null||ago(m.d)!==1) return; m.see.chat=S.day;
  window.phoneSay?.("group",fillM(T.MOM[m.id].chat,m)); window.toastDay?.(`群組在聊${byId(m.id).n}昨天的結尾鏡頭`) }
/* 那天的截圖:演這段的時候放在畫面角落,對話關掉就收起來 */
function snapCard(s){ document.getElementById("frSnap")?.remove(); const v=$("#visit"); if(!s||!v||!window.snapHTML) return;
  const el=document.createElement("figure"); el.id="frSnap"; el.innerHTML=window.snapHTML(s); v.appendChild(el);
  const ob=new MutationObserver(()=>{ if(!v.classList.contains("on")){ ob.disconnect(); el.remove() } }); ob.observe(v,{attributes:true,attributeFilter:["class"]}) }
window.freshSnap=snapCard;

/* ---------- 跟去行程(promo.js 的 promoGo)先問這裡:{sn,who,id,snap,done};沒有就照原本的 ---------- */
window.freshPromo=(k,who)=>{ try{ const x=X(); let m;
  if(k==="radio"&&(m=momFor("radio",1,21,who))) return momSn("radio",m);
  if(k==="fansign"){ if((m=momFor("sign",1,25,who))) return momSn("sign",m); if((m=momBack(who))) return momSn("back",m) }
  if((k==="radio"||k==="magazine")&&ago(x.quiz)>=10){ const sn=quizSn(k,who); if(sn) return {sn,who:sn.who,id:sn.member} }
  }catch(e){ err(e) } return null };
/* 內建場景:從今天的焦點成員開始,先演沒看過的;都看過就挑最久沒看的 */
window.freshScene=(k,who,focus,base)=>{ try{ const i0=Math.max(0,IDS.indexOf(focus)), L=[];
  for(const v of [0,1,2,3]) for(let j=0;j<5;j++){ const id=IDS[(i0+j)%5], x=who.includes(id)?(v?T.EXTRA[k]?.[id]?.[v-1]:base?.[id]&&{L:base[id]}):null; if(x) L.push({id,x,code:`promo-${k}-${id}`+(v?`-${v+1}`:"")}) }
  const o=L.find(o=>S.seen[o.code]==null)||L.sort((a,b)=>S.seen[a.code]-S.seen[b.code])[0]; if(!o) return null;
  return {id:o.id,sn:{code:o.code,type:"promo",who:[o.id],member:o.id,nodes:{start:{L:o.x.L,C:(o.x.C||[]).map(([t,s,r])=>({t,s,to:o.id,g:2,r}))}}}} }catch(e){ err(e); return null } };

/* ============================== 3. 同業串場 ============================== */
const trust=id=>window.DAILY.rank(stageOf(id))>=1;
const weekNo=()=>{ const P=window.promoInfo?.()||S.promo; return P?Math.floor((S.day-P.start)/7)+1:0 };
const reDue=(step,who,gap=8)=>{ const x=X(), f=T.RE[step]; return (x.re||0)===step&&f&&trust("ys")&&(step>0||weekNo()>=2)&&ago(x.reAt)>=gap&&f.who.every(i=>who.includes(i))?f:null };
const linesOf=f=>f.L.map(l=>Array.isArray(l)?l:S.seen?.[l.seen]!=null?l.l:l.or);
const snOf=f=>({code:`fresh-peer-${f.id}`,type:"promo",who:f.who,member:f.who[0],nodes:{start:{L:linesOf(f),C:(f.C||[]).map(([to,t,s,r])=>({t,s,to,g:2,r}))}}});
function active(g){ const r=(window.stageRivalList?.()||[]).find(r=>r.n===g), d=ymdOf(dateOf(S.day)); return !!r&&(!r.from||d>=r.from)&&(!r.to||d<=r.to) }
function peerNow(who){ const x=X(); if(ago(x.peer)<6) return null; const P=S.promo; let wk=null; try{ wk=window.stageRivalsAt?.(P.start)?.[weekNo()-1]?.n }catch(e){}
  const L=T.PEER.filter(p=>active(p.g)&&(!p.need||saw(p.need))&&p.who.every(i=>who.includes(i))), sc=p=>(x.seen[p.id]==null?0:1000+x.seen[p.id])+(p.g===wk?0:10)+T.PEER.indexOf(p)*.1;
  return L.filter(p=>ago(x.seen[p.id])>=90).sort((a,b)=>sc(a)-sc(b))[0]||null }
/* 待機室現在有什麼事:一天最多一件(名場面 → 重逢 → 同業) */
function tvNow(p,who){ const x=X(); if(!p||x.tv===S.day||S.promo==null) return null;
  if(p.k==="after"){ const f=reDue(3,who); return f&&!IDS.some(i=>window.promoDownOf?.(i))?{k:"re",f}:null }
  if(!["lunch","cam","ready"].includes(p.k)) return null;
  const m=momFor("tease",1,21,who); if(m) return {k:"mom",m};
  for(const s of [0,1]){ const f=reDue(s,who); if(f) return {k:"re",f} }
  const f=peerNow(who); return f?{k:"peer",f}:null }
/* promoday.js 的待機室:按鈕 [代號,標題,小字] */
window.freshTvBtns=(p,ids)=>{ try{ const o=tvNow(p,ids); if(!o) return []; if(o.k==="mom") return [["fresh","她們在模仿"+byId(o.m.id).n,""]];
  const b=o.f.b||["有人在敲門",""]; return [["fresh",b[0],b[1]]] }catch(e){ err(e); return [] } };
window.freshTvGo=(p,ids,room)=>{ try{ const o=tvNow(p,ids); if(!o) return; const x=X();
  if(o.k==="mom"){ const s=momSn("tease",o.m); room(s.sn,s.who,15,()=>{ s.done(); x.tv=S.day }); snapCard(s.snap); return }
  room(snOf(o.f),ord(o.f.who),15,()=>{ const y=X(); y.tv=S.day; if(o.k==="re"){ y.re=T.RE.indexOf(o.f)+1; y.reAt=S.day } else { y.seen[o.f.id]=S.day; y.peer=S.day } },o.f.n) }catch(e){ err(e) } };
/* 重逢第三段:宣傳期的晚上,藝瑟在便利商店 */
const busy=id=>!!(window.sickIs?.(id)||window.recallBusy?.(id)||window.soloToday?.(id)||window.seasonBusy?.(id));
function storeNow(){ if(!S.fresh||(S.fresh.re||0)!==2||S.slot<3||!S.promo) return null; const P=window.promoInfo?.(); if(!P?.active||window.promoHoliday?.(S.day)||S.promoGo?.done?.fresh_store) return null;
  const n=blockAt().b?.n; if(n!=="宿舍時間"&&n!=="自由時間") return null; return !busy("ys")&&PL.store?.open.includes(S.slot)?reDue(2,["ys"]):null }
{ const w=window.afterWhere; window.afterWhere=()=>{ w?.(); try{ if(storeNow()){ S.where.ys="store"; if(S.doing) S.doing.ys="在便利商店"; const x=X(); if(ago(x.told)>=3){ x.told=S.day; setTimeout(()=>{ if(typeof V==="undefined"||!V) toast2("藝瑟去了便利商店") },900) } } }catch(e){ err(e) } } }
{ const k=window.afterKey; window.afterKey=()=>{ let s=k?.()||""; try{ if(storeNow()) s+="|fr-store" }catch(e){} return s } }
{ const a=window.afterScene; window.afterScene=pid=>{ const o=a?.(pid); if(o) return o; try{ const f=pid==="store"&&storeNow(); if(!f||!V?.present?.includes("ys")) return null;
  return {play:done=>{ const keep=[...V.present]; if(keep.length>1){ V.present=["ys"]; drawPeople() } V.talked.add("ys");
    play(snOf(f),()=>{ const x=X(); x.re=3; x.reAt=S.day; window.spendTime?.(20,"便利商店"); save(true); if(V&&keep.length>1){ V.present=keep; drawPeople() } done() },"") }} }catch(e){ err(e); return null } } }

/* ---------- 每天早上;看過的打歌 ---------- */
{ const d=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ d?.(); try{ if(S.fresh) momChat() }catch(e){ err(e) } } }
{ const r0=window.promoDayOnResult; window.promoDayOnResult=r=>{ r0?.(r); try{ if(!r.auto) X().watch=S.day }catch(e){ err(e) } } }
window.FRESH={X,saw,quizList,quizSn,momSn,momFor,momBack,tvNow,peerNow,storeNow,reDue,snOf,active,exName};
})();
