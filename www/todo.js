"use strict";
/* =====================================================================
   代表的待辦、出道曲的提醒與保底、她這週想做的事(2026-12-29,玩法評估第 2 項;使用者 12/29 同意照建議做)
   以前:沒進過企劃室也能出道,歌叫〈未命名〉、歌詞沒分配,21 場全輸,事前沒有任何提醒;手機「行程」只有她們的行程,沒有代表該做的事。
   ・待辦(手機「行程」最上面,最多三條):製作進度的缺口、這個月陪練習的進度、今天的打歌、還沒排的回歸日、她這週想做的事。只是列出來,不做不會怎樣。
   ・提醒:錄出道曲的前一天(歌名、分配)、拍 MV 的前一天(編舞)、出道前 30、14、7、3、1 天,還有缺的話藝瑟在群組說一聲,一個時間點只說一次。
   ・保底:出道日(和回歸日)一早,主打歌還沒取名或還有沒分配的句子,公司的製作團隊代為完成:
     歌名用專輯名,沒分配的句子照定位分給合適的人(代表已經分好的句子不動),並在群組和提醒裡說明。這是補上去,不是扣分。
   ・她這週想做的事:每位成員每週一件(「邀她做…」裡她現在的關係做得到的活動,自己專屬的優先)。這週陪她做了,好感和心情多一點;沒做不會少。
     記在 S.wish = {wk, k:{成員:活動}, done:{成員:哪一天}, n:累計幾次}
   ===================================================================== */
(()=>{
const DEB=()=>window.DEBUT_DAY??366, dd=()=>DEB()-S.day, st=()=>S.todo=S.todo||{told:{}};
const title=()=>{ const A=window.SONGS_API, R=A?.R; return R?.tracks?.find(x=>x.id===R.title&&!x.inst)||A?.vocalTracks?.()[0]||R?.tracks?.[0]||null };
const emptySec=T=>T.secs.flatMap(s=>s.lines).filter(l=>!(l.who||[]).length).reduce((x,l)=>x+(+l.s||0),0);
/* 主打歌的製作進度 */
function prod(){ const T=title(); if(!T) return null; const ds=window.choreoSummary?.(T)||{has:false}, e=Math.round(emptySec(T));
  return {T,named:!!String(T.name||"").trim(),empty:e,dance:!!ds.has,prof:ds.has?Math.round(+ds.prof||0):null} }
window.prodStatus=prod;
const gaps=p=>[...(p.named?[]:["歌名"]),...(p.empty?["歌詞的分配"]:[]),...(p.dance?[]:["編舞"])];

/* ---------- 她這週想做的事 ---------- */
const weekOf=day=>Math.floor((day+((dateOf(0).getDay()+6)%7))/7);   // 週一到週日算一週
function wishes(){ const wk=weekOf(S.day), w=S.wish=S.wish||{wk:-1,k:{},done:{},n:0};
  if(w.wk!==wk){ w.wk=wk; w.k={}; w.done={};
    for(const m of M){ const L=Object.keys(window.DAILY?.ACTS||{}).filter(k=>window.actCanEver?.(k,m.id)); if(!L.length) continue;
      const own=L.filter(k=>DAILY.ACTS[k].who===m.id), P=[...own,...own,...L], r=rng(seedOf(wk,"wish",m.id)); w.k[m.id]=P[Math.floor(r()*P.length)] } }
  return w }
window.wishOf=id=>{ try{ const w=wishes(); return w.k[id]&&w.done[id]==null?w.k[id]:null }catch(e){ return null } };
function wishCheck(){ const w=wishes(), wk=w.wk, L=S.actLog||[];
  for(const m of M){ const k=w.k[m.id]; if(!k||w.done[m.id]!=null) continue;
    const e=L.find(x=>x.k===k&&(x.id===m.id||x.all)&&weekOf(x.d)===wk); if(!e) continue;
    w.done[m.id]=S.day; w.n=(w.n||0)+1; const s=S.m[m.id]; s.mood=clamp(s.mood+5,0,100); window.applyGain?.(m.id,{s:"陪著",g:2,to:m.id},()=>{});
    toast2(`${m.n}這週想做的事,你陪她做了`); save("auto") } }
const sp=window.spendTime;
window.spendTime=(min,why)=>{ const out=sp(min,why); if(why==="活動") try{ wishCheck() }catch(e){ window.logErr?.("想做的事",e) } return out };

/* ---------- 待辦(最多三條) ---------- */
window.todoList=()=>{ try{ const out=[], p=prod(), d=dd(), add=(t,go)=>out.push({t,go});
  if(d>0){
    if(p){ const g=gaps(p).filter(k=>d<=(k==="編舞"?150:240));   // 缺好幾樣時寫成一條,才不會把一週支線和她想做的事擠掉
      if(g.length>1) add(`出道曲的${g.join("、")}還沒定`,"製作中心 3F 企劃室"+(g.includes("編舞")?"、公司 4F 練習室":""));
      else if(g[0]==="歌名") add("出道曲還沒取名","製作中心 3F 企劃室"); else if(g[0]==="編舞") add("出道曲還沒有編舞","公司 4F 練習室"); else if(g[0]) add(`出道曲還有 ${p.empty} 秒的歌詞沒分配`,"製作中心 3F 企劃室");
      if(d<=30&&p.dance&&p.prof<60) add(`出道曲的編舞熟練度 ${p.prof}%`,"到練習室帶全員練習") }
    const ws=window.weekStoryTodo?.(); if(ws?.now) add(ws.t,ws.go);   // 一週支線的預告(weekstory.js)
    const F=window.focusNow?.(); if(F&&F.join<F.goal) add(`這個月的重點「${F.n}」:已經陪練習 ${F.join}/${F.goal} 次`,"上午、下午、晚上到場陪她們"); if(ws&&!ws.now) add(ws.t,ws.go) }
  else { const pt=window.promoToday?.();
    if(pt?.show) add(`今天有《${pt.show}》的打歌`,"到電視台跟去");
    else if(!window.promoActive?.()&&S.comeback==null) add("還沒決定下一次回歸日","製作中心 3F 企劃室");
    else if(!window.promoActive?.()&&S.comeback!=null&&p){ const wt=window.worksTodo?.(); if(wt) add(wt,"製作中心 3F 企劃室"); const g=wt?[]:gaps(p); if(g.length) add(`回歸還有 ${S.comeback-S.day} 天:主打歌的${g.join("、")}還沒定`,g.includes("編舞")&&g.length===1?"公司 4F 練習室":"製作中心 3F 企劃室") } }
  { const it=window.worksIdeaTodo?.(); if(it) add(it,"找她聊聊") }   // 她帶著作品來(works.js)
  const w=wishes(), left=M.filter(m=>w.k[m.id]&&w.done[m.id]==null);
  for(let i=0;i<left.length&&out.length<3;i++){ const m=left[(S.day+i)%left.length], a=DAILY.ACTS[w.k[m.id]]; add(`${m.n}這週想:${a.menu}`,a.t) }
  return out.slice(0,3) }catch(e){ window.logErr?.("待辦",e); return [] } };

/* ---------- 出道前的提醒:藝瑟在群組說一聲 ---------- */
const mileDay=k=>{ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(window.DAILY?.MILESTONES?.[k]?.date||""); return m?Math.round((new Date(+m[1],+m[2]-1,+m[3])-dateOf(0))/864e5):null };
function remind(){ const d=dd(), p=prod(); if(d<=0||!p) return; const told=st().told, song=[...(p.named?[]:["歌名"]),...(p.empty?["每個人唱哪一句"]:[])];
  const say=(key,text,toast)=>{ if(told[key]) return; told[key]=S.day; window.phoneSay?.("group",[["ys",text]]); window.toastDay?.(toast) };
  if(S.day+1===mileDay("debut_song")&&song.length) return say("song","代表~明天要錄出道曲了。"+song.join("和")+",企劃室那邊還空著喔。我先帶大家開嗓,等你!",`明天錄出道曲:${song.join("、")}還沒定(製作中心 3F 企劃室)`);
  if(S.day+1===mileDay("concept_shoot")&&!p.dance) return say("dance","代表~明天要拍 MV 了,可是我們還沒有編舞耶。總不能五個人站著揮手吧?……其實我有想過。",`明天拍 MV:出道曲還沒有編舞(公司 4F 練習室)`);
  const g=gaps(p); if([30,14,7,3,1].includes(d)&&g.length) say("d"+d,`代表,離出道剩 ${d} 天。出道曲的${g.join("、")}還沒定下來。我是隊長嘛,該催的還是要催!`,`離出道剩 ${d} 天:出道曲的${g.join("、")}還沒定`) }

/* ---------- 保底:發行那天一早,主打歌還缺的部分由公司的製作團隊補上 ---------- */
function fallback(kind){ const A=window.SONGS_API, T=title(); if(!A||!T) return null; const did=[];
  if(!String(T.name||"").trim()){ T.name=String(A.R.name||"").trim()||(kind==="debut"?"Debut":"Comeback"); did.push("歌名") }
  if(emptySec(T)>0){ const C=JSON.parse(JSON.stringify(T)); A.suggest(C);   // 照定位試排一次,只拿來補空的句子;代表分好的不動
    T.secs.forEach((s,i)=>s.lines.forEach((l,j)=>{ if(!(l.who||[]).length) l.who=[...(C.secs[i]?.lines[j]?.who||[])] })); did.push("歌詞的分配") }
  if(!did.length) return null; A.save?.("auto"); st().fallback={day:S.day,kind,did,name:T.name};
  window.phoneSay?.("group",[["ys",kind==="debut"?`代表,出道曲的${did.join("和")},公司的製作團隊昨天晚上幫我們定下來了。歌叫〈${T.name}〉。下一次,要你親自來喔。`:`代表,這次主打歌的${did.join("和")},公司的製作團隊先幫我們定下來了。歌叫〈${T.name}〉。`]]);
  window.toastDay?.(`主打歌〈${T.name}〉還沒完成的${did.join("、")},公司的製作團隊代為完成了`); save("auto"); return did }
window.todoFallback=fallback;

const ds=window.timelineOnDayStart;
window.timelineOnDayStart=()=>{
  try{ const D=DEB(); if(S.day===D&&!S.debuted) fallback("debut"); else if(S.comeback!=null&&S.day>=S.comeback&&!window.promoActive?.()&&S.day>=D) fallback("comeback") }catch(e){ window.logErr?.("主打歌保底",e) }
  ds?.();
  try{ remind(); wishes() }catch(e){ window.logErr?.("待辦提醒",e) } };
})();
