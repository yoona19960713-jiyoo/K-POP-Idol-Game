"use strict";
/* =====================================================================
   養成:好感度(只升不降)、成員之間的團隊默契、能力成長、出道倒數與月評
   出道日固定 2017.01.13(改版 1.0;舊版是 2017.07.13);回歸日由玩家在企劃室決定
   ===================================================================== */
(()=>{
/* ---------- 好感度:點數制,階段門檻越後面越高 ---------- */
const pk=(a,b)=>[a,b].sort().join("-");
const capOf=(id,k)=>k==="kor"?100:(({ys:["vocal","dance"],tr:["rap","dance"],hy:["dance","expr"],he:["expr","vocal"],hr:["vocal"]})[id]||[]).includes(k)?99:95;
const XP_STAGE=[["戒備",0],["信任",1000],["夥伴",4800],["心動",12000],["戀人",20000],["親密",30000]];
const STAGE_RANK=["戒備","信任","夥伴","心動","戀人","親密","多人親密"];
window.STAGE_RANK=STAGE_RANK;
const DEBUT=new Date(2017,0,13);   // 2016.01.13 上任,一年後出道
const debutDay=Math.round((DEBUT-START)/864e5);
window.DEBUT_DAY=debutDay;
const debuted=()=>S.day>=debutDay;
const xpToTrust=x=>x<1000?x/40:x<4800?25+(x-1000)/152:x<12000?50+(x-4800)/288:Math.min(100,75+(x-12000)/320);
const trustToXp=t=>t<25?t*40:t<50?1000+(t-25)*152:t<75?4800+(t-50)*288:12000+(t-75)*320;
function migrate(){ for(const m of M){ const s=S.m[m.id]; if(s.xp==null) s.xp=Math.round(trustToXp(s.trust||0)); s.trust=Math.round(xpToTrust(s.xp)) }
  if(!S.bond){ S.bond={}; const base={"ys-tr":34,"ys-hy":40,"ys-he":44,"ys-hr":46,"tr-hy":28,"tr-he":32,"tr-hr":30,"hy-he":42,"hy-hr":38,"he-hr":48};
    for(const [k,v] of Object.entries(base)){ const [a,b]=k.split("-"); S.bond[pk(a,b)]=v } }
  else { // 舊版存檔可能有順序不同的重複鍵,合併成一個
    for(const k of Object.keys(S.bond)){ const [a,b]=k.split("-"), n=pk(a,b); if(n!==k){ S.bond[n]=Math.max(S.bond[n]||0,S.bond[k]); delete S.bond[k] } } }
  // 能力 v2:完美團體。起點已經是頂尖練習生,出道時是怪物新人,之後全方位 90、主項 99
  const START2={ys:{vocal:70,dance:70,rap:52,expr:74,kor:100},tr:{vocal:58,dance:72,rap:76,expr:70,kor:100},hy:{vocal:58,dance:78,rap:48,expr:72,kor:58},he:{vocal:62,dance:66,rap:60,expr:78,kor:100},hr:{vocal:78,dance:62,rap:50,expr:62,kor:100}};
  if(!S.skill||S.skillVer!==2){ const OLD={ys:{vocal:48,dance:46,rap:15,expr:56,kor:100},tr:{vocal:29,dance:58,rap:56,expr:54,kor:100},hy:{vocal:32,dance:64,rap:15,expr:52,kor:40},he:{vocal:36,dance:46,rap:34,expr:60,kor:100},hr:{vocal:58,dance:39,rap:15,expr:39,kor:100}};
    const prev=S.skill; S.skill={};
    for(const [id,b] of Object.entries(START2)) S.skill[id]=Object.fromEntries(Object.entries(b).map(([k,v])=>[k,Math.min(capOf(id,k),v+Math.max(0,(prev?.[id]?.[k]??OLD[id][k])-OLD[id][k]))]));   // 保留已經練出來的進步
    S.skillVer=2; S.evalSnap=JSON.parse(JSON.stringify(S.skill)) }
  if(!S.evalSnap) S.evalSnap=JSON.parse(JSON.stringify(S.skill)) }
/* 2026-12-29:戀人要她親口說過才算(confess.js 的場景設 <成員>Confess)。以前好感和心動夠了、出道日一到就自己變成戀人,沒有場景也不跳提示,五個人可能同一天一起變。
   舊存檔裡照舊規則已經是戀人、親密的,第一次讀到時記在 S.confessOld,不倒退。戀人滿 14 天才會到親密(舊存檔的不受限) */
const confessOld=()=>{ if(!S.confessOld){ const o={}; for(const m of M){ const s=S.m[m.id]; if(s&&(s.xp||0)>=20000&&(s.heart||0)>=70&&debuted()) o[m.id]=1 } S.confessOld=o } return S.confessOld };
const confessed=id=>!!confessOld()[id]||!!S.flags?.[id+"Confess"];
const loverDays=id=>confessOld()[id]?1e9:S.day-(S.flagAt?.[id+"Confess"]??S.day);
function baseStage(id){ const s=S.m[id]; if(!s) return "戒備"; let st="戒備"; confessOld();   // 先定下來:還沒出道的存檔這時候算出來是空的,出道那天才不會被當成「舊存檔本來就是戀人」
  for(const [n,v] of XP_STAGE){ if(s.xp>=v){ if(n==="心動"&&(s.heart||0)<30) break; if(n==="戀人"&&((s.heart||0)<70||!debuted()||!confessed(id))) break; if(n==="親密"&&((s.heart||0)<90||loverDays(id)<14)) break; st=n } } return st }
/* 多人親密:自己在親密階段,而且另一位也在親密階段的成員和她默契 80 以上 */
const multiPartners=id=>M.filter(o=>o.id!==id&&baseStage(o.id)==="親密"&&bondOf(id,o.id)>=80).map(o=>o.id);
window.multiPartners=multiPartners;
window.stageOfXp=id=>{ const st=baseStage(id); return st==="親密"&&multiPartners(id).length?"多人親密":st };
window.nextStageInfo=id=>{ const s=S.m[id], cur=stageOfXp(id);
  if(cur==="多人親密") return null;
  if(cur==="親密") return {name:"多人親密",p:Math.min(1,Math.max(...M.filter(o=>o.id!==id).map(o=>bondOf(id,o.id)))/80),extra:"需要另一位成員也到「親密」,而且和她默契 80 以上"};
  const i=XP_STAGE.findIndex(x=>x[0]===cur), nx=XP_STAGE[i+1]; if(!nx) return null;
  const from=XP_STAGE[i][1], need=nx[1], p=Math.max(0,Math.min(1,(s.xp-from)/(need-from)));
  const extra=nx[0]==="心動"&&(s.heart||0)<30?"還需要更多心動的時刻":nx[0]==="戀人"&&!debuted()?"出道之後":(nx[0]==="戀人"&&(s.heart||0)<70)||(nx[0]==="親密"&&(s.heart||0)<90)?"還需要更多心動的時刻":nx[0]==="戀人"&&s.xp>=need&&!confessed(id)?"她好像有話想對你說":nx[0]==="親密"&&s.xp>=need&&loverDays(id)<14?"再多相處一些日子":"";
  return {name:nx[0],p,extra} };
/* 選擇的效果:回錯方式不扣分;她最喜歡的回應方式額外加分 */
const bestStyle=id=>Object.entries(PREF[id]||{}).sort((a,b)=>b[1]-a[1])[0]?.[0];
/* 好感速度(2026-10-27 使用者要求心動快一點:平均照顧五人約 8~10 個月 → 6~8 個月) */
const XP_RATE=1.3;
/* c.mul:同一天重複同一種互動時的倍數(sameDay);小於 1 時不給心動 */
window.gainFromChoice=(id,c)=>{ const s=S.m[id]; if(!s) return {xp:0,heart:0};
  const p=(PREF[id]||{})[c.s]??1, g=+c.g||0, raw=Math.max(0,g)*Math.max(0,p), mul=c.mul??1; let xp=0, heart=0;   // 2026-12-29:兩個負的相乘會變成加分(對河嵐說重話,她難過了好感卻上升)
  if(raw>0){ xp=Math.round(Math.min(18,raw*5)); if(c.s&&c.s===bestStyle(id)) xp+=6; xp=Math.round(xp*XP_RATE*mul) }
  if(mul<1) return {xp,heart};
  const st=stageOfXp(id);
  if(STAGE_RANK.indexOf(st)>=2||s.xp>=4800){ if(c.heart) heart=Math.max(0,Math.min(2,+c.heart)); else if(WARM.includes(c.s)&&raw>=2) heart=1 }
  return {xp,heart} };
/* 2026-12-29:同一天對同一個人做同一種互動,好感第一次照常、第二次三成、第三次起不再增加(企劃「同一天一直找同一個人效果遞減」);隔天恢復,記在存檔裡,重開不會重來。對話、心情和花的時間都照舊 */
const SAME_DAY=[1,.3,0];
window.sameDay=(id,k)=>{ const o=S.gainN?.d===S.day?S.gainN:(S.gainN={d:S.day,n:{}}), key=id+"|"+k, n=o.n[key]||0; o.n[key]=n+1; return SAME_DAY[Math.min(n,SAME_DAY.length-1)] };
window.applyGain=(id,c,show)=>{ const s=S.m[id]; if(!s) return 0; window.missSeen?.(id); const before=stageOfXp(id), {xp,heart}=gainFromChoice(id,c);   // 冷落的心情(miss.js)
  s.xp=(s.xp||0)+xp; s.heart=Math.min(100,(s.heart||0)+heart); s.trust=Math.round(xpToTrust(s.xp));
  if(c.mood>0) s.mood=clamp(s.mood+(+c.mood),0,100); if(c.stress<0) s.stress=clamp(s.stress+(+c.stress),0,100);   // 只套用好的方向
  if(c.set){ S.flags[c.set]=(S.flags[c.set]||0)+1; const fa=S.flagAt=S.flagAt||{}; if(fa[c.set]==null) fa[c.set]=S.day; window.memRecord?.(c.set,id,c) }   // 1.1 第 2 輪:記得你要知道是哪一天設的
  const after=stageOfXp(id); (S.stageNow=S.stageNow||{})[id]=after; if(after!==before){ (S.stageAt=S.stageAt||{})[id+":"+after]=S.day }   // 擬真 ②:關係轉折的回想要知道哪天升上來的
  if(show){ if(xp) show(id,`好感 +${xp}`); if(heart) show(id,`心動 +${heart}`); if(after!==before) show(id,`關係進展:${after}`) }
  if(after!==before){ toast2(`${byId(id).n}和你的關係變成「${after}」了`); window.feedback?.("m") }
  return xp };

/* ---------- 團隊默契(每對成員,只會增加) ---------- */
/* 默契要代表經營(2026-12-29):她們自己待在一起、在群組聊天(auto)只會把默契帶到 60,已經超過的不會倒退;
   60 以上靠代表:走進去聽她們聊天、加入、多人的場景和活動、每月重點、指定搭檔(duo.js)。跨過 60、80、100 各有一段兩人劇情。 */
const BOND_AUTO=60, BOND_TH=[60,80,100];
window.addBond=(ids,v,auto)=>{ S.bond=S.bond||{}; const u=[...new Set(ids)].filter(id=>byId(id)); for(let i=0;i<u.length;i++) for(let j=i+1;j<u.length;j++){ const k=pk(u[i],u[j]), cur=S.bond[k]||30;
    let nv=Math.min(100,cur+v); if(auto) nv=Math.max(cur,Math.min(BOND_AUTO,nv)); S.bond[k]=nv;
    if(nv>cur) for(const t of BOND_TH) if(cur<t&&nv>=t) try{ window.duoReached?.(k,t) }catch(e){ window.logErr?.("兩人劇情",e) } } };
window.BOND_AUTO=BOND_AUTO;
window.bondOf=(a,b)=>S.bond?.[pk(a,b)]||30;
window.teamBond=()=>{ const v=Object.values(S.bond||{}); return v.length?v.reduce((a,b)=>a+b,0)/v.length:30 };

/* ---------- 能力成長 ---------- */
const SK={vocal:"唱功",dance:"舞蹈",rap:"Rap",expr:"表情管理",kor:"韓語"};
const MAIN={ys:["vocal","dance"],tr:["rap","dance"],hy:["dance","expr"],he:["expr","vocal"],hr:["vocal"]};
window.SKILL_NAMES=SK;
/* 改版 1.0 第 5 輪(2026-10-29):一年就出道(以前兩年),每天成長大約快一倍;主項再快一點,出道時主項約 90~95(整年模擬:r5_year.py) */
const GROW={rate:2.2,main:1.3};
/* 每個月的重點(2026-12-29 玩法評估第 1 項;使用者 12/29 同意照建議做)。以前不管代表做什麼,一年後的能力都一樣:陪練一次只多 0.07 分、月評的文字固定。
   現在出道前每次月評結束,代表決定下個月的重點(S.focus = {k: 舞蹈・聲樂・表情管理・休息調整, who: 想多陪的成員或 null}):
   ・重點那一項全員成長 ×1.35(其他照舊;這是分配,沒有哪一項被扣)。休息調整:每天壓力多 −2、心情 +1、五人默契 +0.1
   ・想多陪的成員:代表陪她練習時的成長 ×2
   ・下午的團體練習代表有到現場(那個時段進過她們在的練習室、聲樂室或錄音室):那一堂全員成長 ×1.5
   ・S.focusN 記這個月代表陪了幾個時段(join)、看了幾次團體練習(watch)、每人陪了幾個時段(c)、每人每項有多少進步是代表帶來的(rep);
     陪滿 FOCUS_GOAL 個時段,月評時算「做到了」:多一小段她們的反應、重點那一項再加一點。沒做到不會少任何東西
   ・出道那天把這一年換成出道宣傳期一開始的話題度(yearReview),最少是 0,不會比以前低 */
const FOCUS={dance:{n:"舞蹈",k:["dance"],d:"全員的舞蹈成長比較快"},vocal:{n:"聲樂",k:["vocal","rap"],d:"全員的唱功和 Rap 成長比較快"},expr:{n:"表情管理",k:["expr"],d:"全員的表情管理成長比較快"},rest:{n:"休息調整",k:[],d:"壓力每天多放掉一點,五個人的默契累積比較快"}};
const FOCUS_MUL=1.35, COACH_WHO=2, WATCH_MUL=1.5, FOCUS_GOAL=8;
window.FOCUS_INFO={FOCUS,FOCUS_GOAL};
const FN=()=>S.focusN=S.focusN||{join:0,watch:0,last:"",c:{},cl:{},rep:{}};
const focusOf=()=>S.day<debutDay&&S.focus&&FOCUS[S.focus.k]?S.focus:null;
function joinNow(id){ const f=FN(), key=S.day+":"+S.slot; if(f.last!==key){ f.last=key; f.join++ } if(id&&f.cl[id]!==key){ f.cl[id]=key; f.c[id]=(f.c[id]||0)+1 } }
function grow(id,k,v,src){ const s=S.skill[id]; if(!s||s[k]==null) return; const cap=capOf(id,k), T=window.GROW_TUNE||GROW, mul=(S.day<debutDay?T.rate:1.2)*(MAIN[id]?.includes(k)?T.main:1);   /* 出道後回到慢一點(打歌、演唱會的實戰經驗另外加) */
  const fm=focusOf()&&FOCUS[S.focus.k].k.includes(k)?FOCUS_MUL:1, was=s[k]; s[k]=Math.min(cap,s[k]+v*mul*fm*Math.max(0,1-s[k]/cap));
  const d=s[k]-was; if(d>0&&S.day<debutDay){ const part=src==="coach"?d:d-d/(fm*(src==="watch"?WATCH_MUL:1)); if(part>1e-6){ const o=FN().rep[id]=FN().rep[id]||{}; o[k]=Math.round(((o[k]||0)+part)*1e4)/1e4 } } }
const LESSON={1:[["dance",.08]],2:[["vocal",.08]],3:[["dance",.08]],4:[["vocal",.06],["rap",.06]],5:[["dance",.04],["expr",.04]],6:["weak"]};
function dailyRoutine(){ for(const m of M) for(const k of Object.keys(SK)) grow(m.id,k,MAIN[m.id].includes(k)?.07:.06) }
/* 下午的團體練習代表有沒有到現場:這個時段進過的房間裡,有三個人以上在的練習室、聲樂室或錄音室 */
const watching=()=>["practice","vocal","studio"].some(r=>(S.entered||[]).includes(r)&&M.filter(m=>S.where[m.id]===r).length>=3);
function slotGrowth(){ const wd=dateOf(S.day).getDay(), sl=S.slot, watch=sl===2&&!!LESSON[wd]&&S.day<debutDay&&watching();
  if(watch){ FN().watch++; joinNow() }
  if(sl===4){ dailyRoutine(); if(focusOf()?.k==="rest"){ for(const m of M){ const x=S.m[m.id]; x.stress=clamp(x.stress-2,0,100); x.mood=clamp(x.mood+1,0,100) } addBond(M.map(m=>m.id),.1) } }
  for(const m of M){ const w=S.where[m.id]||"";
    if(w==="practice"){grow(m.id,"dance",.03);grow(m.id,"expr",.015)}
    if(w==="studio"){grow(m.id,"vocal",.03);grow(m.id,"rap",.02)}
    if(w==="styling") grow(m.id,"expr",.012);
    if(m.id==="hy"&&!w.startsWith("bed_")) grow("hy","kor",.02);
    if(sl===2&&LESSON[wd]){ for(const L of LESSON[wd]){ if(L==="weak"){ const s=S.skill[m.id]; const k=["vocal","dance","rap","expr"].sort((a,b)=>s[a]-s[b])[0]; grow(m.id,k,.08*(watch?WATCH_MUL:1),watch?"watch":null) } else grow(m.id,L[0],L[1]*(watch?WATCH_MUL:1),watch?"watch":null) } } }
  // 一起在同一個地方的成員,默契慢慢累積
  const by={}; for(const m of M){ const w=S.where[m.id]; if(w&&!w.startsWith("bed_")&&!w.startsWith("外出")) (by[w]=by[w]||[]).push(m.id) }
  for(const ids of Object.values(by)) if(ids.length>1) addBond(ids,.04,true) }
/* 代表在練習室或錄音室陪練:選了好的回應,能力也跟著成長 */
window.coachGrowth=(id,place)=>{ const w=focusOf()?.who===id?COACH_WHO:1; if(S.day<debutDay) joinNow(id);
  if(place==="practice"){grow(id,"dance",.12*w,"coach");grow(id,"expr",.06*w,"coach")} else if(place==="studio"){grow(id,"vocal",.12*w,"coach");grow(id,"rap",.06*w,"coach")} };
/* 出道後:每一場打歌都是實戰經驗 */
window.growthOnShow=ids=>{ for(const id of ids){ grow(id,"vocal",.25); grow(id,"dance",.25); grow(id,"expr",.3); for(const k of MAIN[id]) grow(id,k,.15) } save(true) };
window.gameSkill=()=>S.skill;
window.growthGrow=(id,k,v)=>grow(id,k,v);   // 練習室練舞會小幅提升舞蹈

/* ---------- 月評:每月最後一個週六的下午 ---------- */
const isEvalDay=d=>{const x=new Date(d.getFullYear(),d.getMonth()+1,0); while(x.getDay()!==6) x.setDate(x.getDate()-1); if(x.getMonth()===11&&x.getDate()===31) x.setDate(30); return x.getDate()===d.getDate()};   // 12/31 是跨年夜:改到前一天(2016 年是 12/30 出道前最終評估)
window.isEvalDay=isEvalDay;
/* 2026-11-30(第十個大腦,使用者拍板 2B):出道後不再月評,能力變化改在宣傳期結算卡看;出道前碰到連假也不辦(2016 年沒有撞到,只是保險)。
   手機行程、評估日的壓力都看這一個 */
window.evalOn=day=>day<debutDay&&!window.mileHoliday?.(day)&&isEvalDay(dateOf(day));
window.SK_NAMES=SK;
/* 月評卡(2026-12-29):以前是固定一句「大家都很努力」。現在老師說的是這個月實際發生的事:重點那一項進步多少、代表陪了幾次、誰進步最多(其中多少是代表帶出來的)、
   建議下個月補什麼;看完由代表決定下個月的重點。這裡的話都是老師和成員說的,練習生期不寫打歌、一位、粉絲 */
const one=v=>(Math.round(v*10)/10).toFixed(1);
const TEACH={dance:["落點對上了。五個人站在一起,終於像一個團。","舞蹈有在往前走。落點再齊一點,會更好看。"],
  vocal:["合音站得住了。最高的那一句底下,現在有人接著。","聲音比上個月穩。換氣的位置,下個月再對一次。"],
  expr:["鏡頭掃過去,沒有人在發呆了。這是練出來的。","表情比上個月自然。體力掉下來的時候,眼神還要留著。"],
  rest:["這個月五個人的臉色好很多。休息也是練習的一部分。","這個月大家放鬆了一些,這樣很好。"]};
/* 做到這個月的重點時,她們多說的話(每人三句,照日期挑;不看關係階段,所以只講練習。語氣照 12/29 定案的五人說話方式:藝瑟會自己出糗、日和沉穩認真、夏恩愛比輸贏而且不要特別待遇) */
const FOCUS_HIT={ys:[["老師說「有人看著的練習不一樣」。我是隊長嘛,我早就知道了~","laugh"],["老師稱讚我們的時候,我第一個鼓掌……結果只有我一個人在拍。大家都在笑我啦。","laugh"],["被老師稱讚的時候,河嵐偷偷看了你一眼喔。……好啦,我也看了。","shy"]],
  tr:[["……這個月,拍子比較好抓。因為有人在聽。","shy"],["老師說我的動作變乾淨了。……Not bad,對吧。","smile"],["下個月也來。……我是說,練習的時候。","shy"]],
  hy:[["老師說我的指尖有在跳舞了。筆記本上的這一行目標,今天可以打勾。","smile"],["今天可能聽到的評語,我事先都查好了。……用上了八成。","smile"],["代表來看的日子,我會想再多做一次。謝謝你來。","smile"]],
  he:[["老師今天沒有先講我的臉耶,先講的是咬字。嘿嘿,這個我要記很久。","laugh"],["被你盯著練,比被老師盯著還緊張。不過不要放水喔,跟大家一樣就好。","smile"],["會不會被老師稱讚,我跟河嵐打了賭。我贏了!她要幫我提一個禮拜的水。","laugh"]],
  hr:[["代表你有沒有聽到!老師說我的高音「咻——」就上去了!是老師說的喔!","laugh"],["這個月我每天都最後一個走,有人看到了耶。……是你吧?","shy"],["交給我!下個月的重點也交給我!……是什麼來著?","laugh"]]};
const hitLine=id=>{ const L=FOCUS_HIT[id]; return [id,...L[Math.floor(rng(seedOf(S.day,"fhit",id))()*L.length)]] };
function monthlyEval(){
  const d=dateOf(S.day), F=focusOf(), f=FN(), ALL=M.map(m=>m.id), KS=["vocal","dance","rap","expr"], first=S.day<40, dd=debutDay-S.day;   /* 第一次月評是 1/30(第 17 天);舊存檔第一次看到這張卡時不說「第一次月評」 */
  const hit=!!F&&f.join>=FOCUS_GOAL;
  if(hit){ for(const m of M){ const x=S.m[m.id]; x.mood=clamp(x.mood+3,0,100); for(const k of FOCUS[F.k].k) grow(m.id,k,.5,"coach") } addBond(ALL,F.k==="rest"?1.5:1) }
  const dif=(id,k)=>{ const a=S.skill[id], b=S.evalSnap[id]||a; return a[k]-(b[k]??a[k]) }, avg=(ks,fn)=>ks.reduce((t,k)=>t+M.reduce((x,m)=>x+fn(m.id,k),0)/M.length,0)/ks.length;
  const rows=M.map(m=>{ const a=S.skill[m.id], b=S.evalSnap[m.id]||a; const diff=Object.keys(SK).map(k=>[k,a[k]-(b[k]||a[k])]).filter(([,v])=>v>.05).sort((x,y)=>y[1]-x[1]);
    const best=diff[0]; S.m[m.id].mood=clamp(S.m[m.id].mood+5,0,100); S.m[m.id].stress=clamp(S.m[m.id].stress-6,0,100);
    const praise=best?`${SK[best[0]]}進步最多`:"穩定維持", n=f.c[m.id]||0;
    return `<div class="ev-row" style="--c:${m.c}"><span class="pface" style="--c:${m.c};background-image:url(${spr(m.id,null,"smile")})"></span><div><b>${m.n}</b><small>${praise}</small>${n?`<em class="ev-tag">你陪了 ${n} 次</em>`:""}${F?.who===m.id?`<em class="ev-tag fcw">這個月多陪的人</em>`:""}
      <div class="ev-sk">${Object.keys(SK).filter(k=>!(k==="kor"&&a.kor>=100)).map(k=>`<span>${SK[k]} <em>${Math.round(a[k])}</em>${a[k]-(b[k]||a[k])>=.5?`<i>+${Math.round(a[k]-(b[k]||a[k]))}</i>`:""}</span>`).join("")}</div></div></div>` }).join("");
  /* 老師的評語 */
  const note=[], stressAvg=M.reduce((t,m)=>t+S.m[m.id].stress,0)/M.length;
  if(F){ const ks=FOCUS[F.k].k; note.push(ks.length?`這個月的重點是<b>${FOCUS[F.k].n}</b>:全團平均進步 ${one(avg(ks,dif))},其他項目平均 ${one(avg(KS.filter(k=>!ks.includes(k)),dif))}。`:`這個月的重點是<b>休息調整</b>:五個人的壓力平均 ${Math.round(stressAvg)},全團默契 ${Math.round(teamBond())}。`) }
  note.push(f.join?`這個月你陪了 <b>${f.join}</b> 次練習${f.watch?`,其中 ${f.watch} 次是下午的團體練習`:""}。${F&&!hit?`(陪滿 ${FOCUS_GOAL} 次,老師會看得出來。)`:""}`:"這個月你沒有到練習現場。");
  let bm=null; for(const m of M) for(const k of KS){ const v=dif(m.id,k); if(!bm||v>bm.v) bm={id:m.id,k,v} }
  if(bm&&bm.v>=.5){ const r=f.rep[bm.id]?.[bm.k]||0; note.push(`進步最多的是<b>${byId(bm.id).n}的${SK[bm.k]}</b>(+${one(bm.v)})${r>=.2?`,其中 ${one(Math.min(r,bm.v))} 是你這個月帶出來的`:""}。`) }
  /* 老師點名:這個月進步最少的那一位(不扣任何東西)。當天晚上她會自己留下來,代表可以去陪(after.js) */
  { const nm=window.afterEvalPick?.(dif); if(nm) note.push(`老師點了<b>${byId(nm.id).n}</b>的名:${nm.n}這個月進步得最少(+${one(nm.v)})。今天晚上,她大概會自己留下來。`) }
  const q=(F?TEACH[F.k][hit?0:1]:first?"這是第一次月評。接下來每個月,請代表替她們決定一個重點。":"從下個月開始,請代表替她們決定一個重點。")+(f.join?"":"代表有空的時候,來看一次下午的團體練習吧。有人看著,她們會不一樣。");
  note.push(`<span class="q">老師:「${q}」</span>`);
  const team={dance:avg(["dance"],(id,k)=>S.skill[id][k]),vocal:avg(["vocal","rap"],(id,k)=>S.skill[id][k]),expr:avg(["expr"],(id,k)=>S.skill[id][k])}, low=Object.entries(team).sort((x,y)=>x[1]-y[1])[0];
  const sug=stressAvg>=56?"rest":low[0];   /* 平常壓力在 40~55 之間來回,真的偏高才建議休息 */
  note.push(sug==="rest"?`老師建議下一個重點:<b>休息調整</b>(五個人的壓力都偏高)。`:`老師建議下一個重點:<b>${FOCUS[sug].n}</b>(全團平均 ${Math.round(low[1])},是三項裡最低的)。`);
  const who2=hit?[F.who&&byId(F.who)?F.who:bm?.id||"ys"]:[]; if(hit){ const o=ALL.filter(x=>x!==who2[0]); who2.push(o[Math.floor(rng(seedOf(S.day,"fhit2"))()*o.length)]) }
  const lines=who2.map(hitLine);
  (S.focusLog=S.focusLog||[]).push({day:S.day,k:F?.k||null,who:F?.who||null,join:f.join,watch:f.watch,hit});
  S.focusN=null; S.evalSnap=JSON.parse(JSON.stringify(S.skill)); save(true);
  const el=document.createElement("div"); el.className="evbox"; el.innerHTML=`<div class="evcard"><small>MONTHLY EVALUATION</small><h2>${d.getFullYear()} 年 ${d.getMonth()+1} 月 月評</h2>
    <p class="ev-lead">${dd>0?`距離出道還有 ${dd} 天。`:"出道後的第一次評估。"}老師們看完五個人的表演,心情和壓力都好了一些。</p>
    <div class="ev-note">${note.map(t=>`<p>${t}</p>`).join("")}</div>
    ${hit?`<p class="ev-hit">這個月的重點,做到了。</p><div class="evlines">${lines.map(([id,t,e])=>{const mm=byId(id);return `<div class="evl"><span class="pface" style="--c:${mm.c};background-image:url(${spr(id,null,e)})"></span><p><b style="color:${mm.c}">${mm.n}</b>${esc(t)}</p></div>`}).join("")}</div>`:""}
    ${rows}
    <button class="fbtn pri" id="evOk">${dd>0?"決定接下來的重點":"知道了"}</button></div>`;
  $("#stage").appendChild(el); setPause("eval",true);
  $("#evOk").onclick=()=>{ if(dd>0) pickFocus(el,sug); else { el.remove(); setPause("eval",false) } };
}
/* 決定接下來的重點:四選一,再選一位想多陪的成員(可以不選) */
function pickFocus(el,sug){ const dd=debutDay-S.day, last=dd<=20; let k=sug, who=S.focus?.who&&byId(S.focus.who)?S.focus.who:"";
  const card=el.querySelector(".evcard");
  const draw=()=>{ card.innerHTML=`<small>NEXT FOCUS</small><h2>${last?"出道前的重點":"下個月的重點"}</h2>
    <p class="ev-lead">選一項,這段時間全員在那一項進步得比較快,其他項目照平常進步。${last?"出道前剩下的日子,就照這個方向練。":`下次月評前陪練習滿 ${FOCUS_GOAL} 次(上午的個人課、下午的團體練習、晚上的自主練習,到場陪她們就算一次),老師會看得出來。`}</p>
    <div class="fc-grid">${Object.entries(FOCUS).map(([x,o])=>`<button class="fc-opt${x===k?" on":""}" data-fk="${x}"><b>${o.n}</b>${x===sug?`<i>老師建議</i>`:""}<span>${o.d}</span></button>`).join("")}</div>
    <h4 class="fc-h">想多陪的成員<em>你陪她練習的時候,她進步得更多</em></h4>
    <div class="fc-who">${M.map(m=>`<button class="fc-m${who===m.id?" on":""}" data-fw="${m.id}" style="--c:${m.c}"><span class="pface" style="--c:${m.c};background-image:url(${spr(m.id,null,"smile")})"></span>${m.n}</button>`).join("")}<button class="fc-m none${who?"":" on"}" data-fw="">不特別指定</button></div>
    <button class="fbtn pri" id="fcOk">就這樣安排</button>`;
    card.querySelectorAll("[data-fk]").forEach(b=>b.onclick=()=>{ k=b.dataset.fk; draw() });
    card.querySelectorAll("[data-fw]").forEach(b=>b.onclick=()=>{ who=b.dataset.fw; draw() });
    card.querySelector("#fcOk").onclick=()=>{ S.focus={k,who:who||null,day:S.day}; S.focusN=null; save(true); el.remove(); setPause("eval",false);
      toast2(`接下來的重點:${FOCUS[k].n}${who?`・多陪${byId(who).n}`:""}`); window.renderAll?.() } };
  card.scrollTop=0; draw() }
/* 手機行程、待辦用:這個月的重點和陪練習的次數(出道後、還沒決定過時回傳 null) */
window.focusNow=()=>{ const F=focusOf(); if(!F) return null; const f=FN(); return {k:F.k,n:FOCUS[F.k].n,who:F.who||null,join:f.join,watch:f.watch,goal:FOCUS_GOAL} };
/* 出道那天:這一年的回顧。陪練習的次數和做到的每月重點,換成出道宣傳期一開始的話題度(最多 +8;預告全部公開是 +10)。沒陪過也不會比以前低 */
window.yearReview=after=>{ if(S.yearRev||S.day!==debutDay){ after?.(); return } S.yearRev=1;
  const f=FN(), log=S.focusLog||[], hits=log.filter(x=>x.hit).length, months=log.filter(x=>x.k).length, join=log.reduce((t,x)=>t+(x.join||0),0)+f.join, watch=log.reduce((t,x)=>t+(x.watch||0),0)+f.watch;
  const bonus=Math.min(8,Math.round((hits*.5+Math.min(2.5,join/40))*2)/2); S.hype=(S.hype||0)+bonus; S.hypeCoach=bonus;   // hypeCoach:話題度裡陪練習帶來的那一份,計分板說明來源用(stage.js)
 
  const main=M.reduce((t,m)=>t+MAIN[m.id].reduce((x,k)=>x+S.skill[m.id][k],0)/MAIN[m.id].length,0)/M.length;
  S.yearRevInfo={join,watch,hits,months,bonus}; save(true);
  const lead=join?`從上任那天到今天,你陪了她們 ${join} 次練習${watch?`,其中 ${watch} 次是下午的團體練習`:""}${months?`;${months} 個月的重點裡,做到了 ${hits} 個`:""}。${bonus?`看過她們練習的人,都在等這一天:出道宣傳期一開始的話題度 +${bonus}。`:"這一年的練習,今天都帶上了舞台。"}`
    :"這一年,五個人把自己練到了今天。從現在起的每一個舞台,你都可以在台下看著她們。";
  window.showCard({tag:"THE YEAR ・ 2016.01.13 – 2017.01.13",bg:"assets/bg/ev_showcase.webp",title:"這一年",lead,
    stats:[["陪練習",`${join} 次`],["做到的每月重點",`${hits} 個`],["全團默契",`${Math.round(teamBond())}`],["主項平均",`${Math.round(main)}`]],ok:"往舞台走",after}) };
/* ---------- 掛進時段流程 ---------- */
/* 不是因為好感增加、而是日子到了才升上去的階段(戀人滿 14 天 → 親密):一樣記下哪一天、跳一次提示 */
function stageWatch(){ const now=S.stageNow=S.stageNow||{}; for(const m of M){ const cur=stageOfXp(m.id), prev=now[m.id]; now[m.id]=cur;
  if(prev&&prev!==cur&&STAGE_RANK.indexOf(cur)>STAGE_RANK.indexOf(prev)){ const SA=S.stageAt=S.stageAt||{}; if(SA[m.id+":"+cur]==null) SA[m.id+":"+cur]=S.day; toast2(`${m.n}和你的關係變成「${cur}」了`); window.feedback?.("m") } } }
window.growthOnSlotEnd=()=>{ migrate(); slotGrowth(); stageWatch();
  if(S.slot===4) setTimeout(()=>{ window.timelineOnDayEnd?.(S.day-1); window.timelineOnDayStart?.() },50);   // 深夜結束 → 新的一天
  // 下午結束(進入晚上)時,如果是月評日就舉行月評
  if(S.slot===2&&window.evalOn(S.day)&&S.lastEval!==S.day){ S.lastEval=S.day; setTimeout(monthlyEval,400) } };
window.growthInit=migrate;
window.debutText=()=>{ const dd=debutDay-S.day; return dd>0?`出道 D-${dd}`:dd===0?"今天出道":`出道第 ${-dd+1} 天` };
})();

/* =====================================================================
   時間軸:出道日、宣傳期(四週,打歌照日期)、回歸日(玩家自己決定)
   ===================================================================== */
(()=>{
const PROMO_LEN=28;
const SHOW_N=["SHOW PULSE","CHAMPION LIVE","COUNTDOWN","MUSIC STAGE","SHOW CORE","STAR STAGE"];
const WD_K={2:0,3:1,4:2,5:3,6:4,0:5};     // 週二~週日 對應六個節目
const promo=()=>S.promo&&S.day>=S.promo.start&&S.day<S.promo.start+PROMO_LEN?S.promo:null;
window.promoActive=()=>!!promo();
/* 某一天是宣傳期的第幾場(沒有打歌回傳 null) */
function showIdx(day,P){ const d=dateOf(day), k=WD_K[d.getDay()]; if(k==null) return null;
  const sd=dateOf(P.start), back=(sd.getDay()+5)%7;            // 宣傳期第一週的週二
  const w=Math.floor((day-(P.start-back))/7); return w*6+k }
window.promoToday=()=>{ const P=promo(); if(!P) return null; const i=showIdx(S.day,P);
  return {P,idx:i,show:i==null?null:(window.STAGE_SHOWS||SHOW_N)[i%6],week:Math.floor((S.day-P.start)/7)+1,dayN:S.day-P.start+1} };
/* 第 i 場在宣傳期的第幾週(跟手機行程、待機室橫幅同一種算法:從宣傳期第一天起每七天一週) */
window.promoWeekOfIdx=i=>{ const P=S.promo; if(!P||i==null) return null; const sd=dateOf(P.start), back=(sd.getDay()+5)%7, day=P.start-back+Math.floor(i/6)*7+i%6; return Math.max(1,Math.floor((day-P.start)/7)+1) };
window.promoFirstIdx=P=>{ for(let d=P.start;d<P.start+7;d++){ const i=showIdx(d,P); if(i!=null) return i } return 0 };
window.promoShowOn=day=>{ const P=S.promo; if(!P||day<P.start||day>=P.start+PROMO_LEN) return null; const i=showIdx(day,P); return i==null?null:(window.STAGE_SHOWS||SHOW_N)[i%6] };
window.promoInfo=()=>S.promo?{...S.promo,end:S.promo.start+PROMO_LEN-1,active:!!promo()}:null;
/* 回歸日:玩家在企劃室選;只提醒,不強制 */
window.setComeback=day=>{ S.comeback=day; save(true); toast2(`回歸日定在 ${fmtD(day)}`) };
const fmtD=day=>{const d=dateOf(day);return `${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}`};
window.fmtGameDay=fmtD;
/* 專輯(2026-10-29):每次發行(出道、回歸)就是一張,a1 = 出道;最後一個是企劃室正在準備的「下一張」 */
window.albumList=()=>{ const seen=new Set(), L=[];
  for(const p of [...(S.promoHist||[]),...(S.promo?[S.promo]:[])]){ if(!p?.n||seen.has(p.n)) continue; seen.add(p.n); L.push({key:"a"+p.n,n:p.n,name:p.release||p.title||"",title:p.title||"",kind:p.kind,start:p.start}) }
  L.sort((a,b)=>a.n-b.n); const nx=(L.at(-1)?.n||0)+1, sum=window.songSummary?.();
  L.push({key:"a"+nx,n:nx,name:sum?.release||"",title:sum?.title?.name||"",upcoming:true}); return L };
window.albumName=(k,short)=>{ const a=window.albumList().find(x=>x.key===k); if(!a) return k?"(已不存在的專輯)":"未分類";
  const head=a.n===1?"出道":`第 ${a.n-1} 次回歸`, nm=a.name?`〈${a.name}〉`:""; return short?`${head}${nm}${a.upcoming?"・準備中":""}`:`${head}${nm}${a.upcoming?"(準備中)":""}` };

function startPromo(kind){ const sum=window.songSummary?songSummary():null;
  S.promo={start:S.day,kind,title:sum?.title?.name||"出道曲",release:sum?.release||"",tracks:sum?.tracks||[],n:(S.promoHist||[]).length+1}; window.songsArchive?.(S.promo.n);   // 這張專輯存進專輯紀錄   // tracks:演唱會歌單可以選收錄曲
  S.promoHist=[...(S.promoHist||[]),{...S.promo}]; window.logEvent?.("promo",{title:S.promo.title}); save(true);
  try{ const t=sum?.title||{}; window.pubAdd?.("release",{n:S.promo.n,title:S.promo.title,release:S.promo.release,tracks:S.promo.tracks,center:t.center||null,killer:t.killer||null,kp:t.dance?.kp?.lead||null,hook:t.dance?.hookName||null}) }catch(e){}   // 擬真 ⑤:公開的決定
  window.stageNewPromo?.(S.promo) }
window.debutCard=after=>bigEvent("debut",after);
function bigEvent(kind,after){ setTimeout(()=>window.feedback?.("l"),600); if(kind==="debut") window.cgGroupUnlock?.("g_debut");
  const deb=kind==="debut", m=M, sum=window.songSummary?songSummary():null;
  const lines0=deb?[["ys","代表,你有看到嗎?我們……真的出道了。","moved"],["tr","……有人喊我的名字。很大聲。我聽到了。","shy"],["hy","一年間、ありがとうございました!啊,是謝謝代表!","laugh"],["he","下午還要去電視台,先吃飯!今天誰都不准說不餓。","smile"],["hr","唱到最高的那一句,我一眼就找到代表了!歌詞一個字都沒忘!","laugh"]]
    :[["he","又回到舞台上了!","laugh"],["ys","這一次也拜託你了,代表。","smile"],["hr","新歌我練到夢裡都在唱!","laugh"],["tr","……這次的舞台,我很有信心。","smile"],["hy","みんな、がんばろう!","laugh"]];
  const lines=window.eventLines?.(deb?"debut":"comeback",lines0)||lines0;   // 內容庫有這種事件的劇本就用(寫月評的那些 eventSnip 會擋掉),沒有才演上面內建的
  const el=document.createElement("div"); el.className="bigev";
  el.innerHTML=`<div class="bg-shot" style="background-image:url(assets/bg/ev_showcase.webp)"></div><div class="bg-veil"></div><div class="bigcard"><small>${deb?`DEBUT SHOWCASE ・ ${(d=>`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`)(dateOf(DEBUT_DAY))}`:"COMEBACK"}</small>
    <h2>${deb?`${esc(window.groupName?.()||"完美女團")},正式出道`:`${esc(window.groupName?.()||"完美女團")} 回歸`}</h2><p class="lead">${deb?"從代表上任那天算起,整整一年的練習生生活,在今天畫下句點。Showcase 的燈還沒全暗,台下的記者和第一批粉絲都還沒走。":"新的企劃、新的舞台。回歸 Showcase 的燈光再次亮起。"}${sum?.title?`主打歌〈${esc(sum.title.name)}〉`:""}今天起四週的打歌期開始了,電視台正式開放。</p>
    <div class="evlines">${lines.map(([id,t,e])=>{const mm=byId(id);return `<div class="evl"><span class="pface" style="--c:${mm.c};background-image:url(${spr(id,null,e)})"></span><p><b style="color:${mm.c}">${mm.n}</b>${esc(t)}</p></div>`}).join("")}</div>
    <button class="fbtn pri" id="bigOk">${deb?"一起走下去":"上台吧"}</button></div>`;
  $("#stage").appendChild(el); setPause("bigev",true);
  $("#bigOk").onclick=()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("bigev",false);
    for(const mm of m){ const s=S.m[mm.id]; s.mood=Math.min(100,s.mood+15); s.xp=(s.xp||0)+120 } addBond(M.map(x=>x.id),3); save(true); renderAll(); if(deb&&window.yearReview) window.yearReview(after); else after?.() };
}
/* 每天開始(清晨)時檢查:出道日、回歸日;每天結束時:沒去的打歌自動上台 */
window.timelineOnDayStart=()=>{
  if(S.day===DEBUT_DAY&&!S.debuted){ S.debuted=true; startPromo("debut") }   // 出道的過場與卡片在上午十點(mile.js debut_day)
  else if(S.comeback!=null&&S.day>=S.comeback&&!promo()&&S.day>=DEBUT_DAY){ S.comeback=null; startPromo("comeback"); setTimeout(()=>bigEvent("comeback"),600) } };
window.timelineOnDayEnd=day=>{ const P=S.promo; if(!P||day<P.start||day>=P.start+PROMO_LEN) return; const i=showIdx(day,P); if(i!=null) window.stageCatchUp?.(i+1,promoFirstIdx(P)) };
})();
window.gameState=()=>S;

/* =====================================================================
   成績與年度事件:一位紀錄、粉絲數、宣傳期結算、第一個一位、年末頒獎與歌謠祭
   ===================================================================== */
(()=>{
const st=()=>{ S.stats=S.stats||{fans:0,wins:0,winsByYear:{},firstWin:false,awards:[]}; return S.stats };
const yr=()=>dateOf(S.day).getFullYear();
window.fansNow=()=>+st().fans||0;   // 打歌一位計分用(stage.js)
window.fansText=()=>{ const f=st().fans; return f>=10000?`${(f/10000).toFixed(1)} 億`:f>=10?`${Math.round(f)} 萬`:f>=1?`${Math.round(f*10)/10} 萬`:f>0?`${(Math.round(f*100)*100).toLocaleString()} 人`:"還沒有粉絲" };
/* 待機室每一場打歌的結果 */
/* 長期平衡(2026-11-15,2.0 第 2 包之二)。以前不管成績如何,每次回歸都固定多 75~80 萬粉絲(沒拿一位每場也 +1~4 萬),知名度很快到頂,
   準備普通的團到第三年也會場場一位、年年大賞。現在粉絲跟著成績走:沒拿一位的場次漲得少、結算看一位次數與歌的分數;對手每年變強 1%;頒獎門檻重訂。
   數字用 測試腳本/balance.mjs 的多年模擬定的(一年發行 2 次、各 400 次):
     準備普通  2017~2019 幾乎沒有一位,2020 年起本賞,大賞大約在第 4~5 年(一年發行 3 次的話第 3 年)
     準備良好  2017 年新人獎+本賞(一位約 8 次),2018 年大賞(95%)
     準備非常好 2017 年一位約 32 次、年底大賞(98%;只發行 1 次的話拿不到,要到 2018~2019 年)
   這裡沒有懲罰:粉絲只會多不會少,只是多得快或慢。 */
/* 2026-11-25(第九個大腦,使用者拍板):大賞門檻收緊(一位 20→30 次、粉絲 300→420 萬)。balance.mjs 500 次模擬:
     準備良好、一年發行 3 次:出道那年大賞 67% → 19%(第二年累計 100%);一年 2 次:第二年累計 99% → 80%
     準備非常好:一年 3 次出道那年仍 100%;一年 2 次 99% → 63%。準備普通不變(第三年起)。新人獎、本賞、女子團體獎不變 */
/* 2026-11-30(第十個大腦,使用者拍板 3B):第二年起準備良好幾乎場場一位(約 9 成)→ 對手改成「名氣越大,同週撞上的越強」:
     對手強度 = 1 + 6.5% × 知名度(粉絲 420 萬滿)+ 每年 0.5%。balance.mjs 一年發行 3 次、500 次模擬(72 場的一位次數中位數):
     準備良好  2017 20 次(28%)、2018~2021 51/50/50/48 次(約 7 成),大賞第二年起 100%
     準備非常好 2017 53 次(74%)、2018~2021 67/66/66/65 次(約 9 成)
     準備普通  2019 年起每年 14~17 次、本賞;大賞拿不到。新人獎、本賞、女子團體獎、大賞門檻不變 */
const BAL={loseBase:.7,loseMax:1.8,loseDiv:200,settleBase:6,bonsang:5,best:12,daesang:30,daesangFans:420,rivalGrow:.005,rivalFame:.065};
window.BALANCE=BAL;
window.onShowResult=r=>{ const s=st(), promo=window.promoActive?.(); if(!promo) return null;   // 練習模式不算
  let first=false;
  if(r.win){ window.logEvent?.("win",{show:r.sh?.n||"音樂節目",song:S.promo?.title||""}); s.wins++; s.winsByYear[yr()]=(s.winsByYear[yr()]||0)+1; s.fans+=3+Math.min(6,(r.views||0)/80); if(!s.firstWin){ s.firstWin=true; first=true; window.cgGroupUnlock?.("g_firstwin"); for(const m of M){S.m[m.id].xp+=200; S.m[m.id].mood=Math.min(100,S.m[m.id].mood+20)} addBond(M.map(x=>x.id),4) } }
  else s.fans+=BAL.loseBase+Math.min(BAL.loseMax,(r.views||0)/BAL.loseDiv);
  S.promo.wins=(S.promo.wins||0)+(r.win?1:0); S.promo.shows=(S.promo.shows||0)+1; window.promoDayOnResult?.(r); if(!r.auto){ if(window.promoLiveSpend) promoLiveSpend(); else window.spendTime?.(180,"打歌") } save(true);   // 2026-12-24 跟一整天:自己看的那場,時間來到一位發表之後(以前固定扣 3 小時)
  if(first&&r.auto) setTimeout(()=>window.showCard({tag:"FIRST WIN",bg:"assets/bg/ev_stage.webp",title:"第一個一位!",lead:`你不在電視台的那天,${window.groupName?.()||"完美女團"}在《${r.sh?.n||"音樂節目"}》拿下了出道後的第一個一位。一回到宿舍,五個人就衝過來抱住你。`,
    lines:(L0=>(window.feedback?.("l"),window.eventLines?.("first_win",L0)||L0))([["he","代表……我們拿到一位了!真的拿到了!","sad"],["hr","代表!!我們是一位!!我安可的時候都唱破音了!!","laugh"],["ys","念感謝名單的時候,第一個就念了你。……你有看轉播吧?","moved"],["hy","獎盃,好重!大家輪流抱回來的!","laugh"],["tr","……下次,你要在台下看。","shy"]]),ok:"抱緊她們"}),1500);
  return first?[["he","代表……我們拿到一位了,真的嗎?","sad"],["ys","不要哭啦,夏恩……(她自己也哭了)","sad"],["hr","代表!代表!!我們是一位!!","laugh"],["tr","……這是我這輩子最開心的一天。","shy"],["hy","代表、本當にありがとう……謝謝你。","laugh"]]:null };
/* 2026-11-30(第十個大腦,使用者拍板 3B):連勝變成看得見的紀錄(新聞、粉絲站、獎盃牆):
   三冠王=同一首歌在同一個節目連續三週一位;大滿貫=同一首歌在全部音樂節目都拿過一位;一週全殺=同一週的音樂節目全拿一位;大賞連霸=連續兩年以上大賞 */
const recAdd=(k,o)=>{ const s=st(); (s.rec=s.rec||[]).push({k,day:S.day,...o}); window.pubAdd?.(k,o) };
window.recordsList=()=>[...(st().rec||[])];
const _osr=window.onShowResult;
window.onShowResult=r=>{ const out=_osr(r);
  try{ const P=S.promo; if(!P||!window.promoActive?.()) return out;
    const sh=r.sh?.n||"音樂節目", nSh=(window.STAGE_SHOWS||[]).length||6, wk=Math.floor((+r.i||0)/nSh), R=P.rec=P.rec||{run:{},won:{},wk:{}}, t=P.title||"主打歌";
    R.run[sh]=r.win?(R.run[sh]||0)+1:0;
    if(r.win){ R.won[sh]=1; R.wk[wk]=(R.wk[wk]||0)+1;
      if(R.run[sh]===3){ recAdd("crown3",{title:t,show:sh}); setTimeout(()=>toast2(`三冠王!〈${t}〉在《${sh}》連續三週一位`),2600) }
      if(!R.slam&&Object.keys(R.won).length>=nSh){ R.slam=1; recAdd("slam",{title:t}); setTimeout(()=>toast2(`大滿貫!〈${t}〉在全部 ${nSh} 個音樂節目都拿過一位`),5000) }
      if(R.wk[wk]===nSh){ recAdd("allkill",{title:t,week:wk+1}); setTimeout(()=>toast2(`一週全殺!這週 ${nSh} 個音樂節目〈${t}〉全拿一位`),7400) } }
    save(true) }catch(e){ window.logErr?.("紀錄",e) }
  return out };
/* 一次只顯示一張事件卡,其他的排隊 */
const CQ=[];
function card(o){ if(document.querySelector(".bigev:not(.out)")){ CQ.push(o); if(CQ.length===1) waitNext(); return } showCardNow(o) }
function waitNext(){ const t=setInterval(()=>{ if(!document.querySelector(".bigev:not(.out)")&&CQ.length){ const o=CQ.shift(); showCardNow(o); if(!CQ.length) clearInterval(t) } else if(!CQ.length) clearInterval(t) },400) }
function showCardNow(o){ const el=document.createElement("div"); el.className="bigev"+(o.calm?" calm":"");
  el.innerHTML=`<div class="bg-shot"${o.bg?` style="background-image:url(${o.bg})"`:""}></div><div class="bg-veil"></div><div class="bigcard"><small>${o.tag}</small><h2>${o.title}</h2><p class="lead">${o.lead}</p>
    ${o.stats?`<div class="evstats">${o.stats.map(([n,v])=>`<div><b>${v}</b><span>${n}</span></div>`).join("")}</div>`:""}
    ${o.html||""}
    ${o.lines?`<div class="evlines${o.cols?" two":""}">${o.lines.map(([id,t,e])=>{const mm=byId(id);return `<div class="evl"><span class="pface" style="--c:${mm.c};background-image:url(${spr(id,null,e)})"></span><p><b style="color:${mm.c}">${mm.n}</b>${esc(t)}</p></div>`}).join("")}</div>`:""}
    <button class="fbtn pri cardOk">${o.ok||"繼續"}</button></div>`;
  $("#stage").appendChild(el); setPause("card",true);
  el.querySelector(".cardOk").onclick=()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("card",false); o.after?.(); save(true); renderAll() } }
window.showCard=card;
/* 宣傳期結算 */
function settle(P){ const s=st(), w=P.wins||0, n=P.shows||0, sum=window.songSummary?songSummary():null;
  const gain=Math.round(BAL.settleBase+w*4+Math.max(0,(sum?.title?.score||60)-70)/4); s.fans+=gain; P.settled=true;
  for(const m of M){ S.m[m.id].xp+=150+w*20; S.m[m.id].stress=Math.max(0,S.m[m.id].stress-15) } addBond(M.map(x=>x.id),2);
  /* 2026-11-30(2B):出道後沒有月評,這次宣傳期(從上一次月評或結算算起)每個人進步最多的兩項放在結算卡 */
  const SKN=window.SK_NAMES||{}, snap=S.evalSnap||{}, grow=M.map(m=>{ const a=S.skill?.[m.id]||{}, b=snap[m.id]||a;
    const up=Object.keys(SKN).filter(k=>!(k==="kor"&&a.kor>=100)).map(k=>[k,(a[k]||0)-(b[k]??a[k]??0)]).filter(([,v])=>v>=.5).sort((x,y)=>y[1]-x[1]).slice(0,2);
    return `<div style="--c:${m.c}"><b>${esc(m.n)}</b><span>${up.length?up.map(([k,v])=>`${SKN[k]} +${Math.round(v)}`).join("<br>"):"穩定維持"}</span></div>` }).join("");
  if(S.skill) S.evalSnap=JSON.parse(JSON.stringify(S.skill));
  const rank=w>=12?"打歌節目全面制霸":w>=6?"音源與打歌雙雙登頂":w>=1?"拿下了一位":"每一場都留下了好舞台";
  card({tag:`${P.kind==="debut"?"DEBUT":"COMEBACK"} RESULT`,calm:1,bg:"assets/bg/ev_stage.webp",title:`〈${esc(P.title)}〉宣傳期結算`,
    lead:`四週的${P.kind==="debut"?"出道":"回歸"}活動結束了:${rank}。公司為大家準備了慶功宴,成員們的壓力都放下了一些。下一次回歸日可以到 2F 企劃室決定。`,
    stats:[["一位",`${w} 次`],["完成打歌",`${n} 場`],["新增粉絲",`+${gain} 萬`],["粉絲總數",fansText()]],html:`<h4 class="evgh">這次宣傳期的成長</h4><div class="evgrow">${grow}</div>`,ok:"慶功宴乾杯"}) }
/* 年末:12/2 亞洲音樂大獎、12/31 年末歌謠大祭典 */
function awards(y=yr()){ const s=st(), w=s.winsByYear[y]||0, debutYear=dateOf(DEBUT_DAY).getFullYear()===y;
  const got=[]; if(debutYear) got.push("最佳新人獎"); if(w>=BAL.bonsang) got.push("年度本賞"); if(w>=BAL.best) got.push("最佳女子團體獎"); if(w>=BAL.daesang&&s.fans>=BAL.daesangFans) got.push("年度大賞・年度歌手");
  const firstDaesang=got.some(g=>g.includes("大賞"))&&!s.awards.some(a=>(a.got||[]).some(g=>g.includes("大賞")));
  const hasDae=a=>(a?.got||[]).some(g=>g.includes("大賞")); let streak=0;   // 2026-11-30(3B):大賞連霸
  if(got.some(g=>g.includes("大賞"))){ streak=1; for(let yy=y-1;hasDae(s.awards.find(a=>a.y===yy));yy--) streak++ }
  if(streak>=2) recAdd("dae",{n:streak,y});
  s.awards.push({y,got}); for(const m of M) S.m[m.id].xp+=got.length*80; if(firstDaesang) window.cgGroupUnlock?.("g_daesang");
  card({tag:`ASIA MUSIC AWARDS ・ ${y}`,bg:"assets/bg/ev_awards.webp",title:got.length?`拿下 ${got.length} 個獎`:s.awards.length>1?"又站上了頒獎典禮":"第一次站上頒獎典禮",
    lead:got.length?`今年的${window.groupName?.()||"完美女團"}拿下了:${got.join("、")}。${got.some(g=>g.includes("大賞"))?(debutYear?"出道第一年就拿下大賞,整個會場都在喊她們的名字。":firstDaesang?"第一次拿下大賞,整個會場都在喊她們的名字。":streak>=2?`大賞 ${streak} 連霸,整個會場都在喊她們的名字。`:"又一次站上大賞的舞台,整個會場都在喊她們的名字。"):""}`:"這一年雖然沒有拿獎,但能站在這個舞台上表演,已經是很多團體夢寐以求的事。",
    stats:[["今年一位",`${w} 次`],["粉絲總數",fansText()]],
    lines:got.length?[["ys","代表……這座獎,是我們六個人一起拿的。","sad"],["hr","我要把獎盃帶回濟州給奶奶看!","laugh"]]:[["he","明年,我們一定會拿到。","smile"]],ok:"一起拍張照"}) }
function festival(y=yr()){ window.cgGroupUnlock?.("g_newyear");
  card({tag:`YEAR-END FESTIVAL ・ ${y}`,bg:"assets/bg/ev_festival.webp",title:"年末歌謠大祭典",lead:"年末歌謠祭的舞台一結束,五個人沒有回宿舍,套上羽絨外套就拉著你跑到下雪的漢江邊——她們說,今年的倒數,想跟代表一起數。",
    lines:[["tr","……新年快樂,代表。明年也請多指教。","shy"],["hy","来年もよろしくね!明年也要在一起喔!","laugh"]],ok:"新年快樂"}) }
window.yearAwards=awards; window.yearFestival=festival;
const _ds=window.timelineOnDayStart;
window.timelineOnDayStart=()=>{ _ds?.(); if(S.day<DEBUT_DAY) return;
  const P=S.promo; if(P&&!P.settled&&S.day>=P.start+28) setTimeout(()=>settle(P),900);
  /* 12/2 頒獎典禮、12/31 歌謠祭:2026-12-26 起改成晚上先演典禮的場景再出卡片(occasion.js 的 occTick;以前一早六點就跳卡片) */
  if(S.day===DEBUT_DAY+365) window.cgGroupUnlock?.("g_anniv1") };
})();

/* ---- 擬真第一階段 ①(2026-11-09):決定記憶 ----
   選項設旗標(set)時,同時記下一筆記憶 S.memx[旗標]:哪天、哪個時段、在哪、當時在場的人(who)、知道的人(knows = 在場的人 + 選項 tell 指定的人)、
   感覺 tone(溫暖、心動、好笑、心疼、驕傲)、重要程度 w(1~3,沒寫時有心動的選擇算 2)、細節 vars(之後提起時填進台詞)、來自哪段內容 src。
   同一個旗標再設一次只加次數 n。舊存檔的旗標(成員代號開頭的,例如 trChaseVerse、grpBackstageHands)開檔時一次轉成記憶:
   日期用 S.flagAt,知道的人 = 那位成員(grp = 五個人),conv:1 標記是轉換來的。只有記憶,不會自己傳開 ---- */
(()=>{
const MEM_ID=/^(ys|tr|hy|he|hr|grp)[A-Z]/, ALL=()=>M.map(m=>m.id);
/* 2026-11-09 ⑦ 舊旗標校對(W-P-20261109-01-⑦-1 A 表):assets/data/mem_meta.json = 每個旗標的 tone、w,和不合命名規則的舊旗標改名對照(alias)。
   舊內容的選項沒有寫 tone、w 時照表;舊存檔轉成的記憶照表補;不合規則的舊旗標另外用新名字記一份,新內容的 need.mem 就能用 */
window.MEM_META=null; window.MEM_ALIAS={};
fetch("assets/data/mem_meta.json").then(r=>r.ok?r.json():null).then(o=>{ if(!o) return; window.MEM_META=o.meta||{}; window.MEM_ALIAS=o.alias||{}; try{ window.memEnsure?.() }catch(e){} }).catch(e=>window.logErr?.("記憶表",e));
window.memRecord=(k,id,c={})=>{ try{ const al=window.MEM_ALIAS?.[k]; if(al){ S.flags[al]=(S.flags[al]||0)+1; const fa=S.flagAt=S.flagAt||{}; if(fa[al]==null) fa[al]=S.day; k=al }
  const mt=window.MEM_META?.[k]; if(mt&&c.tone==null&&c.w==null) c={...c,tone:mt[0],w:mt[1]};
  const X=S.memx=S.memx||{}; if(X[k]){ X[k].n=(X[k].n||1)+1; return X[k] }
  const pres=(typeof V!=="undefined"&&V?.present?.length)?[...V.present]:[id], who=[...new Set([id,...pres])].filter(x=>byId(x));
  const tell=(Array.isArray(c.tell)?c.tell:c.tell?[c.tell]:[]).filter(x=>byId(x));
  return X[k]={day:S.day,slot:S.slot,room:(typeof V!=="undefined"&&(V?.room||V?.pid))||S.where?.[id]||null,who,knows:c.secret?[...who]:[...new Set([...who,...tell])],...(c.secret?{secret:true}:{}),
    tone:c.tone||null,w:Math.max(1,Math.min(3,+c.w||(+c.heart>0?2:1))),vars:c.memv||null,src:(typeof D!=="undefined"&&D?.sn?.code)||null,said:String(c.t||"").slice(0,40)||null,n:1} }catch(e){ window.logErr?.("記憶",e) } };
window.memEnsure=()=>{ const X=S.memx=S.memx||{}, fa=S.flagAt=S.flagAt||{}, AL=window.MEM_ALIAS||{}, MT=window.MEM_META||{}; let n=0;
  for(const [a,b] of Object.entries(AL)) if(S.flags?.[a]&&!S.flags[b]){ S.flags[b]=S.flags[a]; if(fa[b]==null&&fa[a]!=null) fa[b]=fa[a] }   // 不合規則的舊旗標:用新名字也記一份
  for(const k of Object.keys(S.flags||{})){ if(X[k]||!MEM_ID.test(k)) continue; const p=k.match(MEM_ID)[1], who=p==="grp"?ALL():[p], mt=MT[k];
    X[k]={day:fa[k]??S.day,slot:null,room:null,who,knows:[...who],tone:mt?.[0]||null,w:mt?.[1]||1,vars:null,src:null,n:+S.flags[k]||1,conv:1}; n++ }
  for(const [k,m] of Object.entries(X)){ const mt=MT[k]; if(m.conv&&mt&&!m.metaOk){ m.tone=mt[0]; m.w=mt[1]; m.metaOk=1 } }   // 轉換來的記憶照 ⑦ 的表補感覺與重要程度
  const SA=S.stageAt=S.stageAt||{}, SI=S.stageAtInit=S.stageAtInit||{}; for(const m of M){ const st=stageOf(m.id), kk=m.id+":"+st; if(SA[kk]==null){ SA[kk]=S.day; SI[kk]=1 } }   // 舊存檔:現在的階段從今天算(相簿不列這筆)
  return n };
window.memKnows=(k,id)=>!!S.memx?.[k]?.knows?.includes(id);   // 這位成員知道這件事嗎(回想、日記用)
window.memTell=(k,ids)=>{ const m=S.memx?.[k]; if(!m) return; for(const x of [].concat(ids)) if(byId(x)&&!m.knows.includes(x)) m.knows.push(x) };
})();

/* ---- 擬真第一階段 ⑥(2026-11-09):成員日記、我們的相簿、每週整理 ----
   日記:她知道的、重要程度 2 以上的記憶,一筆一篇(專屬日記 need.mem 優先,沒有就挑同感覺的通用日記,再沒有用內建的一句);挑到哪篇記在 S.diaryPick,之後不會變。
   到心動階段她才讓代表看,之前只看得到封面和日期(使用者 11/09 定案)。保密的事只會寫在當時在場的人自己的日記裡。
   相簿:全部的記憶依時間排,加上關係轉折;「最有故事的時刻」用固定規則挑:每位成員的第一筆、重要程度 3、心動。
   每週整理:週日 21:00 以後,畫面空著時一張卡片(週句型 weekly,沒有就用內建的),一週一次 ---- */
(()=>{
const TONE_C={溫暖:"#E8A13C",心動:"#E85C8A",好笑:"#4FAF83",心疼:"#7A8FD6",驕傲:"#C9A227"};
const DIARY_FB={溫暖:"在{mem.room}的那件事,一整天都還記得。想記下來,以後翻到的時候也能想起來。",
  心動:"這頁不給任何人看。在{mem.room}的時候,心跳快得連自己都嚇一跳。……就先寫到這裡。",
  好笑:"想到在{mem.room}的那件事就忍不住笑。今天就記這個,當作獎勵自己。",
  心疼:"今天有點難過,可是有人在。在{mem.room}的時候,代表沒有走開。我想記住這件事。",
  驕傲:"今天的自己,我想好好記住。在{mem.room}的時候,我做到了。"};   // 2026-11-25(⑦ K-11):舊存檔的記憶填成「那裡」時,「那裡那時候」不通順,改成「在那裡的時候」
const WEEKLY_FB={open:"一週又過去了。",best:"這週最亮的一刻,是和{member}在{mem.room}的時候。",work:"這週的工作:{work}。",member:"{member}這週好像特別有精神。",close:"下週也一起加油吧。"};
const rk=s=>(window.STAGE_RANK||[]).indexOf(s), canRead=id=>rk(stageOf(id))>=rk("心動");
const fmt=d=>{ const t=dateOf(d); return `${t.getFullYear()} 年 ${t.getMonth()+1} 月 ${t.getDate()} 日` };
const fillOne=(t,k)=>k&&window.memFill?window.memFill({code:"_",nodes:{start:{L:[["",t]],C:[]}}},k).nodes.start.L[0][1]:t;
function diaryList(id){ const X=S.memx||{}, P=S.diaryPick=S.diaryPick||{}, out=[], lib=snips().filter(sn=>sn.type==="diary"&&sn.member===id), bd=window.DAILY?.bandOf?.(stageOf(id));
  for(const [k,m] of Object.entries(X)){ if((m.w||1)<2||!m.knows?.includes(id)||(m.secret&&!m.who?.includes(id))) continue;
    const pk=id+":"+k; let sn=P[pk]&&lib.find(x=>x.code===P[pk]);
    if(!sn){ const own=lib.filter(x=>x.need?.mem===k), gen=lib.filter(x=>!x.need?.mem&&(!m.tone||x.tone===m.tone)&&(!x.band||x.band==="*"||x.band===bd)), L=own.length?own:gen;
      if(L.length){ sn=L[Math.floor(rng(seedOf(m.day,k,id))()*L.length)]; P[pk]=sn.code } }
    const raw=sn?.text||sn?.nodes?.start?.L?.[0]?.[1]||DIARY_FB[m.tone]||DIARY_FB.溫暖;
    out.push({day:m.day,tone:m.tone,text:fillOne(raw,k),k}) }
  return out.sort((a,b)=>b.day-a.day) }
function panel(tag,title,html,cls=""){ const el=document.createElement("div"); el.className="bigev memp calm";
  el.innerHTML=`<div class="bg-veil"></div><div class="bigcard memcard ${cls}"><small>${tag}</small><h2>${title}</h2>${html}<button class="fbtn pri cardOk">闔上</button></div>`;
  $("#stage").appendChild(el); setPause("card",true); el.querySelector(".cardOk").onclick=()=>{ el.classList.add("out"); setPause("card",false); setTimeout(()=>el.remove(),500) }; return el }
const closeDrawer=()=>{ $("#drawer")?.classList.remove("on"); setPause("drawer",false) };
window.memPanel=(...a)=>{ closeDrawer(); return panel(...a) };   // 五個人的默契(duo.js)
window.diaryOpen=id=>{ try{ closeDrawer(); const m=byId(id), L=diaryList(id);
  const html=!L.length?`<p class="lead">還是空白的。和她一起留下一些回憶吧。</p>`
    :canRead(id)?`<div class="dlist">${L.map(e=>`<div class="dent" style="--tc:${TONE_C[e.tone]||m.c}"><b>${fmt(e.day)}</b>${e.tone?`<i>${e.tone}</i>`:""}<p>${esc(e.text)}</p></div>`).join("")}</div>`
    :`<p class="lead">「這本……還不能給你看。」</p><div class="dcover" style="--c:${m.c}"><span>${esc(m.n)}</span><em>DIARY</em></div><div class="ddates">${L.map(e=>`<span>${fmt(e.day)}</span>`).join("")}</div><p class="dnote">到心動的時候,她才會讓你翻開。</p>`;
  panel("DIARY",`${esc(m.n)}的日記`,html,"diary") }catch(e){ window.logErr?.("日記",e) } };
function stars(){ const X=S.memx||{}, first={}; for(const [k,m] of Object.entries(X)) for(const id of m.who||[]) if(!first[id]||X[first[id]].day>m.day) first[id]=k; return new Set(Object.values(first)) }
window.albumOpen=()=>{ try{ closeDrawer(); const X=S.memx||{}, F=stars(), SI=S.stageAtInit||{};
  const ev=Object.entries(X).map(([k,m])=>({day:m.day,k,m,score:(m.w||1)*2+(F.has(k)?2:0)+(m.tone==="心動"?1:0)}));
  for(const [kk,d] of Object.entries(S.stageAt||{})){ if(SI[kk]) continue; const [id,st]=kk.split(":"); if(!byId(id)||!["信任","夥伴","心動","戀人"].includes(st)) continue; ev.push({day:d,turn:[id,st],score:st==="心動"||st==="戀人"?6:3}) }
  if(!ev.length){ panel("ALBUM","我們的相簿",`<p class="lead">還沒有照片。一起做的決定,都會留在這裡。</p>`,"album"); return }
  const face=id=>{ const m=byId(id); return m?`<span class="aface" style="--c:${m.c}" title="${m.n}">${m.n[0]}</span>`:"" };
  const row=e=>e.turn?`<div class="aent turn"><b>${fmt(e.day)}</b><p>${face(e.turn[0])}${esc(byId(e.turn[0]).n)}和你的關係,變成了「${e.turn[1]}」。</p></div>`
    :`<div class="aent" style="--tc:${TONE_C[e.m.tone]||"#B9A6C9"}"><b>${fmt(e.day)}${e.m.w>=3||F.has(e.k)?" ★":""}</b><p>${(e.m.who||[]).map(face).join("")}${e.m.room?`<small>${esc(PL[e.m.room]?.n||"")}${e.m.slot!=null?"・"+SLOTS[e.m.slot].n:""}</small>`:""}${e.m.said?`「${esc(e.m.said)}」`:esc((e.m.who||[]).map(i=>byId(i)?.n).filter(Boolean).join("、"))+"記得的那件事"}</p></div>`;
  const top=[...ev].sort((a,b)=>b.score-a.score||b.day-a.day).slice(0,5), all=[...ev].sort((a,b)=>b.day-a.day);
  let html=`<h4>最有故事的時刻</h4>${top.map(row).join("")}`, ym="";
  { const nowD=dateOf(S.day), ys=[...new Set(ev.map(e=>dateOf(e.day).getFullYear()))].filter(y=>y<nowD.getFullYear()||nowD.getMonth()===11).sort((a,b)=>b-a);   // 年終相簿:每一年的五個瞬間
    for(const y of ys){ const T=ev.filter(e=>dateOf(e.day).getFullYear()===y).sort((a,b)=>b.score-a.score||a.day-b.day).slice(0,5).sort((a,b)=>a.day-b.day); if(T.length) html+=`<h4>${y} 年的${["","一","兩","三","四","五"][T.length]}個瞬間</h4>${T.map(row).join("")}` } }
  html+=`<h4>全部</h4>`;
  for(const e of all){ const t=dateOf(e.day), y=`${t.getFullYear()} 年 ${t.getMonth()+1} 月`; if(y!==ym){ ym=y; html+=`<h5>${y}</h5>` } html+=row(e) }
  panel("ALBUM","我們的相簿",`<div class="alb">${html}</div>`,"album") }catch(e){ window.logErr?.("相簿",e) } };
function wline(part,vars,k){ const L=snips().filter(sn=>sn.type==="weekly"&&sn.part===part), r=rng(seedOf(S.day,"weekly",part));
  let t=L.length?(L[Math.floor(r()*L.length)].text||WEEKLY_FB[part]):WEEKLY_FB[part]; t=t.replace(/\{member\}/g,vars.member||"大家").replace(/\{work\}/g,vars.work||"練習"); return esc(fillOne(t,k)) }
function weeklyCheck(){ try{ if(paused()||(typeof V!=="undefined"&&V)||(typeof D!=="undefined"&&D)) return; if(dateOf(S.day).getDay()!==0||S.min<21*60) return;
  const W=S.weekly=S.weekly||{}; if(W.last===S.day||document.querySelector(".bigev:not(.out),.cine,#welc,#exitv")) return; W.last=S.day;
  const X=Object.entries(S.memx||{}).filter(([k,m])=>S.day-m.day>=0&&S.day-m.day<7).sort((a,b)=>(b[1].w||1)-(a[1].w||1)||b[1].day-a[1].day), best=X[0];
  const work=[...new Set((S.evLog||[]).filter(e=>S.day-e.day>=0&&S.day-e.day<7).map(e=>({win:"拿下一位",concert:"演唱會",promo:"打歌"}[e.k])).filter(Boolean))].join("、")||(S.debuted?"練習與行程":"練習");
  const bm=best?byId(best[1].who?.[0]):null, mm=M[Math.floor(rng(seedOf(S.day,"weeklym"))()*M.length)];
  const lead=[wline("open",{}),best?wline("best",{member:bm?.n},best[0]):"",window.weekStoryWeek?.()||"",wline("work",{work}),wline("member",{member:mm.n}),wline("close",{})].filter(Boolean).join("<br>");
  const gname=typeof STORY_VARS!=="undefined"&&STORY_VARS["團名"]?.()||"我們";
  window.showCard?.({tag:"WEEKLY",calm:1,title:`這週的${/^[A-Za-z0-9]/.test(String(gname))?" ":""}${esc(String(gname))}`,lead}) }catch(e){ window.logErr?.("每週整理",e) } }
window.weeklyCheck=weeklyCheck;
every(2000,weeklyCheck);
})();

/* ---- 擬真第一階段 ⑤(2026-11-09):世界的記憶 ----
   粉絲與媒體只知道公開的事:出道、每次發行(主打歌、專輯、center、KEY POINT 領舞)、音樂節目一位、演唱會。
   S.pubx 記發行與一位(growth.js startPromo、stage.js);舊存檔的發行從 S.promoHist、演唱會從 S.concerts 補。手機的「新聞」「粉絲站」照這些組句子;
   粉絲站每 30 天有一篇「回顧整理文」,提起兩個月以前的公開決定(口氣正面,沒有懲罰) ---- */
(()=>{
window.pubAdd=(k,d)=>{ try{ (S.pubx=S.pubx||[]).push({k,day:S.day,...d}); save(true) }catch(e){ window.logErr?.("世界的記憶",e) } };
const nm=id=>byId(id)?.n||"", G=()=>{ const g=typeof STORY_VARS!=="undefined"&&STORY_VARS["團名"]?.(); return g?String(g):"她們" };
const sp=(a,b)=>/[A-Za-z0-9]$/.test(a)||/^[A-Za-z0-9]/.test(b)?a+" "+b:a+b;
const venue=k=>{ try{ return window.concertVenue?.(k)?.n||k||"" }catch(e){ return k||"" } };
window.pubList=()=>{ const L=[...(S.pubx||[])], rel=new Set(L.filter(x=>x.k==="release").map(x=>x.n));
  for(const p of S.promoHist||[]) if(p.start!=null&&!rel.has(p.n)) L.push({k:"release",day:p.start,n:p.n,title:p.title,release:p.release,tracks:p.tracks});
  for(const c of S.concerts||[]) if(c.day!=null) L.push({k:"concert",day:c.day,ctitle:c.title,venue:c.venue,att:c.att,sold:c.sold});
  if(S.debuted&&typeof DEBUT_DAY!=="undefined"&&S.day>=DEBUT_DAY&&!L.some(x=>x.k==="debut"||(x.k==="release"&&x.n===1))) L.push({k:"debut",day:DEBUT_DAY});   // 出道的發行已經寫了,就不再另外列
  return L.filter(x=>x.day<=S.day).sort((a,b)=>b.day-a.day) };
/* ⑦ 寫的句型(type news、fan,kind 對應公開紀錄):有就用,沒有用內建的。變數:{團名}{歌名}{專輯}{center}{kp}{hook}{收錄2}{收錄3}{座數}{演唱會}{場館}{觀眾}{ago} */
const PUBK={release:x=>true,center:x=>!!x.center,kp:x=>!!(x.kp&&x.hook),tracks:x=>(x.tracks?.length||0)>=3,win:x=>true,concert:x=>true,debut:x=>true,chart10:x=>true,chart1:x=>true,rerun:x=>true,sales:x=>true,mv:x=>true,crown3:x=>!!x.show,slam:x=>true,allkill:x=>true,dae:x=>(x.n||0)>=2};   // crown3~dae:連勝紀錄(2026-11-30)   // chart10~mv:榜單(chart.js,2.0 第 2 包)
const fanNm=x=>{ const v=typeof STORY_VARS!=="undefined"&&STORY_VARS["粉絲名"]?.(); return v&&x.day>=(typeof DEBUT_DAY!=="undefined"?DEBUT_DAY+32:0)?String(v):null };   // 粉絲名 2017/02/14 才公布:之前的紀錄不用
const pubVars=x=>({節目:x.show||"",連霸:x.n?String(x.n):"",團名:G(),粉絲名:fanNm(x),歌名:x.title||"主打歌",專輯:x.release||x.title||"",center:nm(x.center),kp:nm(x.kp),hook:x.hook||"",收錄2:x.tracks?.[1]||"",收錄3:x.tracks?.[2]||"",座數:String(x.wins||1),名次:x.rank?String(x.rank):"",初動:x.units?String(x.units):"",觀看:x.views?String(x.views):"",第幾天:x.dn?String(x.dn):"",演唱會:x.ctitle||"",場館:venue(x.venue),觀眾:x.att?Number(x.att).toLocaleString():"",ago:agoTxt(x.day)});
const fillPub=(t,x)=>{ const V0=pubVars(x); return String(t||"").replace(/\{([^{}\s]{1,8})\}/g,(m,k)=>V0[k]!=null&&V0[k]!==""?V0[k]:m).replace(/([A-Za-z0-9])([\u3400-\u9fff])/g,"$1 $2").replace(/([\u3400-\u9fff])([A-Za-z0-9])/g,"$1 $2") };
/* only:這句只給某位成員(center 是她、或 KEY POINT 是她領舞時才挑,而且優先);用了 {粉絲名} 的句子,粉絲名公布以前不挑 */
const libPick=(type,kinds,x,r)=>{ const V0=pubVars(x); const ok=sn=>{ if(sn.only&&!((sn.kind==="center"&&x.center===sn.only)||(sn.kind==="kp"&&x.kp===sn.only))) return false;
    for(const m of ((sn.text||"")+(sn.head||"")).matchAll(/\{([^{}\s]{1,8})\}/g)) if(V0[m[1]]==null||V0[m[1]]==="") return false;   // 用到的變數這筆紀錄沒有(例如舊的發行沒記專輯、粉絲名還沒公布)就不挑這句
    return true };
  const L=snips().filter(sn=>sn.type===type&&kinds.includes(sn.kind)&&PUBK[sn.kind]?.(x)&&ok(sn)); if(!L.length) return null;
  const own=L.filter(sn=>sn.only); const P=own.length&&r()<.7?own:L; return P[Math.floor(r()*P.length)] };
window.newsOf=x=>{ const g=G();
  { const sn=libPick("news",x.k==="release"?["release"]:[x.k],x,rng(seedOf(x.day,x.k,"news"))); if(sn) return {head:fillPub(sn.head||sn.nodes?.start?.L?.[0]?.[1],x),body:fillPub(sn.text||"",x).replace(/。$/,"")} }
  if(x.k==="release") return {head:sp(g,`${x.n>1?"回歸":"出道"}!${x.release?`《${x.release}》`:""}主打歌〈${x.title||"主打歌"}〉公開`),
    body:[x.center?`由${nm(x.center)}擔任 center`:"",x.kp&&x.hook?`${nm(x.kp)}領舞的「${x.hook}」一公開就被大量轉傳`:"",x.tracks?.length>1?`這張共收錄 ${x.tracks.length} 首歌`:""].filter(Boolean).join(",")};
  if(x.k==="win") return {head:sp(g,`〈${x.title||"主打歌"}〉拿下音樂節目一位`),body:`這是她們的第 ${x.wins||1} 座一位`};
  if(x.k==="concert") return {head:sp(g,sp(`演唱會《${x.ctitle||"演唱會"}》在${venue(x.venue)}`,"圓滿落幕")),body:[x.att?`${Number(x.att).toLocaleString()} 名觀眾到場`:"",x.sold?"門票全數售完":""].filter(Boolean).join(",")};
  if(x.k==="debut") return {head:sp(g,"正式出道"),body:"五位成員在出道舞台上,第一次聽見台下喊出她們的名字"};
  if(x.k==="crown3") return {head:sp(g,`〈${x.title||"主打歌"}〉在《${x.show||"音樂節目"}》拿下三冠王`),body:"同一個節目連續三週一位"};
  if(x.k==="slam") return {head:sp(g,`〈${x.title||"主打歌"}〉達成音樂節目大滿貫`),body:"全部的音樂節目都拿過一位"};
  if(x.k==="allkill") return {head:sp(g,`〈${x.title||"主打歌"}〉一週全殺`),body:"這一週的音樂節目全部一位"};
  if(x.k==="dae") return {head:sp(g,`${x.y||""} 年度大賞 ${x.n||2} 連霸`),body:`連續 ${x.n||2} 年拿下年度大賞`};
  return window.chartNews?.(x)||null };
const USERS=["每天都在聽","練習生時期就入坑","日和的腔調守護會","泰梨的饒舌筆記","河嵐的高音計數器","夏恩的便當粉","藝瑟隊長我愛妳","五人五色","手燈收藏家","深夜循環中"];
const agoTxt=d=>{ const dd=S.day-d; return dd<330?`${Math.max(2,Math.round(dd/30))} 個月前`:`${Math.max(1,Math.round(dd/365))} 年前` };
function fanText(x,r){ const pick=a=>a.filter(Boolean)[Math.floor(r()*a.filter(Boolean).length)];
  { const sn=libPick("fan",x.k==="release"?["release","center","kp","tracks"]:[x.k],x,r); if(sn&&r()<.8) return fillPub(sn.text||sn.nodes?.start?.L?.[0]?.[1],x) }
  if(x.k==="release") return pick([`〈${x.title}〉已經循環第 ${30+Math.floor(r()*170)} 次了。`,x.center&&`讓${nm(x.center)}站 center 的決定,真的太對了。`,x.kp&&x.hook&&`${nm(x.kp)}的「${x.hook}」我已經看了一百遍。`,x.tracks?.length>2&&`《${x.release||x.title}》的收錄曲順序很有心,〈${x.tracks[1]}〉接〈${x.tracks[2]}〉那裡直接哭。`]);
  if(x.k==="win") return pick([`一位!!!〈${x.title||"主打歌"}〉一位!!!`,`第 ${x.wins||1} 座一位,我們一起做到了。`]);
  if(x.k==="concert") return pick([`《${x.ctitle}》的安可,我會記一輩子。`,`從看台往下看,《${x.ctitle}》的手燈海真的好漂亮。`]);
  if(x.k==="debut") return "出道舞台第一次喊應援口號,喊到聲音都啞了。";
  if(x.k==="crown3") return pick([`《${x.show}》三冠王!〈${x.title}〉連三週一位,這首歌會被記住的。`,`三週都在《${x.show}》看她們拿獎盃,今年最幸福的三週。`]);
  if(x.k==="slam") return pick([`大滿貫!!〈${x.title}〉每個節目都拿過一位了。`,`六個節目的一位全收集完成,〈${x.title}〉是真的神曲。`]);
  if(x.k==="allkill") return pick([`一週全殺……這週每天都在看她們拿一位。`,`〈${x.title}〉一週全殺,我的手燈要沒電了。`]);
  if(x.k==="dae") return pick([`大賞 ${x.n} 連霸,我們的女孩真的是這個時代的女團。`,`連續 ${x.n} 年大賞,第一次拿的時候她們哭成那樣,現在還是哭了。`]);
  return window.chartFan?.(x,r)||"" }
function recapText(x){ const a=agoTxt(x.day);
  { const L=snips().filter(sn=>sn.type==="fan"&&sn.kind==="recap"&&(!sn.on||sn.on===x.k)&&(!sn.needc||x.center)); if(L.length){ const sn=L[Math.floor(rng(seedOf(x.day,"recapl"))()*L.length)]; return "【整理】"+fillPub(sn.text||sn.nodes?.start?.L?.[0]?.[1],x).replace(/^【整理】/,"") } }
  if(x.k==="release"&&x.center) return `【整理】回頭看 ${a}的〈${x.title}〉:讓${nm(x.center)}站 center,那時候有人意外,現在大家都說是神來一筆。`;
  if(x.k==="release"&&x.kp&&x.hook) return `【整理】${a}的〈${x.title}〉,${nm(x.kp)}領舞的「${x.hook}」到現在還是挑戰影片的固定曲目。`;
  if(x.k==="release") return `【整理】${a}的〈${x.title}〉,現在聽還是會起雞皮疙瘩。`;
  if(x.k==="concert") return `【整理】${a}的《${x.ctitle}》,那天的歌單現在看還是排得好好。`;
  if(x.k==="win") return `【整理】${a},〈${x.title||"主打歌"}〉拿到一位的那個安可舞台,誰能忘。`;
  if(x.k==="crown3") return `【整理】${a},〈${x.title}〉在《${x.show}》連三週一位,那是第一座三冠王。`;
  if(x.k==="slam") return `【整理】${a},〈${x.title}〉把所有音樂節目的一位都拿到了。`;
  if(x.k==="allkill") return `【整理】${a},〈${x.title}〉一週全殺的那一週,每天都是慶功宴。`;
  if(x.k==="dae") return `【整理】${a},大賞 ${x.n} 連霸的那個晚上。`;
  { const c=window.chartRecap?.(x,a); if(c) return c }
  return `【整理】${a},她們正式出道的那天。` }
window.fanPosts=()=>{ const P=window.pubList(), out=[], fans=+(S.stats?.fans||0);
  for(const x of P.slice(0,40)){ const r=rng(seedOf(x.day,x.k,x.n||x.wins||0,"fan")), n=1+Math.floor(r()*2);
    const used=new Set(); for(let i=0;i<n;i++){ let t=fanText(x,r); for(let j=0;j<4&&used.has(t);j++) t=fanText(x,r); if(t&&!used.has(t)){ used.add(t); out.push({day:Math.min(S.day,x.day+i),user:USERS[Math.floor(r()*USERS.length)],text:t,likes:Math.round((40+r()*600)*(1+fans/40))}) } } }   // 同一筆公開紀錄的兩篇不會一樣
  const old=P.filter(x=>S.day-x.day>=60);
  if(old.length){ const r=rng(seedOf(Math.floor(S.day/30),"recap")), x=old[Math.floor(r()*old.length)]; out.push({day:S.day-(S.day%30),user:USERS[Math.floor(r()*USERS.length)],text:recapText(x),likes:Math.round((300+r()*900)*(1+fans/40)),recap:true}) }
  const seen=new Set(); return out.filter(p=>{ const k=p.day+p.text; if(seen.has(k)) return false; seen.add(k); return true }).sort((a,b)=>b.day-a.day||(b.recap?1:0)-(a.recap?1:0)) };
})();

