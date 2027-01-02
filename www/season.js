"use strict";
/* =====================================================================
   出道後的平日(2026-12-30,玩法評估第 5 項第一批;清單:Claude Doc「出道後的平日:會變的日常安排」)
   以前:宣傳期一結束就回到練習生的作息表(06:00 起床、上午個人課、下午團體練習到 18:00、週六照練),不排回歸的話將近 300 天沒有變化。
   只改「出道之後、不在宣傳期」的日子;出道前、宣傳期、週日、連假、出國、典禮、個人活動都照舊(那些安排優先)。
   ・階段(window.seasonPhase):從回歸日往回算,自動進行
       rest   休息週    宣傳期結束後 7 天(晚起、下午只看舞台影片、週六放假、壓力照假日往下)
       normal 平常      還沒定回歸日,或離回歸超過 28 天
       pick   選歌週    回歸前 28~22 天(週一、週三下午在錄音室開選歌會議)
       rec    錄音週    回歸前 21~15 天(下午在錄音室和聲樂室輪流錄音;晚上泰梨、河嵐多半留在錄音室)
       camp   編舞集訓  回歸前 14~8 天(下午練到 20:00,週六也練)
       final  最後一週  回歸前 7~1 天(前 5、4 天整天外出拍 MV,可以從手機行程跟去;前 2、1 天下午總彩排)
   ・平日的作息(window.seasonBlocks,game.js 的 blockAt 在宣傳期之後、練習生作息之前問):07:00 起床、07:30 晨間運動、08:30 早餐、
     09:30 個人行程(每個人常待的房間和練習生的「個人課」一樣)、13:00~17:00 團體練習(週五在攝影棚拍自製內容)、17:00 粉絲時間(宿舍客廳)、
     晚上照舊;週六下午起放假(SAT_OFF)。
   ・不扣分:下午那一段結束時,她如果不在練習生作息那天會待的房間(練習室或錄音室),那個房間本來會給的成長照樣補給她(comp)。
     所以能力和主打歌編舞的熟練度只會一樣或更多。
   ・每個階段開始那天群組有一句通知;各階段有她們自己的對話(SC,十二段;在那個時段走進那個房間就演,一天一段,一輪只演一次)。
   資料:S.season={told:{階段:哪一輪}, seen:{代號:哪一輪}, last:哪一天演過, mv:跟去拍 MV 的那天}
   ===================================================================== */
(()=>{
const LEN=28, SAT_OFF=true, IDS=["ys","tr","hy","he","hr"];
const DEB=()=>window.DEBUT_DAY??366, X=()=>S.season=S.season||{told:{},seen:{}};
const NAME={rest:"休息週",normal:"平常",pick:"選歌週",rec:"錄音週",camp:"編舞集訓",final:"最後一週"};
const lastEnd=()=>{ const P=S.promo||(S.promoHist||[]).at(-1); return P?P.start+LEN:null };
const hol=day=>!!window.mileHoliday?.(day);
/* ---------- 階段 ---------- */
function phaseOf(day=S.day){ if(day<DEB()||!S.debuted) return null; const P=S.promo; if(P&&day>=P.start&&day<P.start+LEN) return null;
  const cb=S.comeback, mk=(k,d,n)=>({k,d,n,name:NAME[k]});
  if(cb!=null&&day>=cb) return day<cb+LEN?null:mk("normal",null,1);
  if(cb!=null){ const d=cb-day; if(d<=7) return mk("final",d,8-d); if(d<=14) return mk("camp",d,15-d); if(d<=21) return mk("rec",d,22-d); if(d<=28) return mk("pick",d,29-d) }
  const e=lastEnd(); if(e!=null&&day>=e&&day<e+7) return mk("rest",cb!=null?cb-day:null,day-e+1);
  return mk("normal",cb!=null?cb-day:null,1) }
window.seasonPhase=phaseOf;
const mvDay=day=>{ const p=phaseOf(day); return p&&p.k==="final"&&(p.d===5||p.d===4)&&!hol(day)?p:null };
/* ---------- 作息 ---------- */
const all=v=>Object.fromEntries(IDS.map(i=>[i,v])), allW=place=>({all:{[place]:1}});
const VAN="外出:保母車", MVP="外出:MV 拍攝", MVT=[510,1200];
let CK="", CB=null;
function build(p,wd){ const W=DAILY.SCHED.wk, U=DAILY.SCHED.sun, by=n=>W.find(b=>b.n===n), su=n=>U.find(b=>b.n===n), off=su("休假");
  if(mvDay(S_DAY)) return [{...by("起床")},{at:450,n:"出發",w:allW(VAN),pdo:"往 MV 拍攝現場"},{at:MVT[0],n:"MV 拍攝",w:allW(MVP),pdo:"MV 拍攝"},{at:MVT[1],n:"回宿舍",w:allW(VAN),pdo:"回宿舍的車上"},
    {at:1260,n:"宿舍時間",w:by("宿舍時間").w,doing:{ys:"卸妝、休息",he:"卸妝、休息"}},{...by("睡覺")}];
  if(wd===0) return null;
  if(p.k==="rest"){ const B=[{at:360,n:"補眠",w:{all:{bedroom:1}},doing:{he:"睡到自然醒"}},{at:540,n:"早午餐",w:{all:{kitchen:2,living:2}}},{...off,at:660}];
    if(wd!==6) B.push({at:840,n:"回顧會議",w:allW("practice"),doing:all("看舞台影片")},{...off,at:960});
    B.push({...su("晚餐")},{...su("宿舍時間")},{...su("睡覺")}); return B }
  const B=[{at:360,n:"補眠",w:{all:{bedroom:1},hy:{practice:3}},doing:{...all("還在睡"),hy:"晨間拉筋"}},{...by("起床"),at:420},{...by("晨間體能"),at:450,n:"晨間運動"},{...by("早餐"),at:510},
    {...by("個人課"),at:570,n:"個人行程",doing:{ys:"個人練習",tr:"寫歌、錄 demo",hy:"個人練習",he:"個人行程",hr:"練聲"}},{...by("午餐")}];
  const G=by("團體練習"), eve=[{...by("晚餐")},{...by("自主練習")},{...by("宿舍時間")},{...by("睡覺")}], one=n=>({...G,n,w:allW("practice"),wd:null,wdn:null});
  if(p.k==="camp"){ B.push(one("編舞集訓"),{...by("晚餐"),at:1200},{...by("自主練習"),at:1260},{...by("宿舍時間")},{...by("睡覺")}); return B }
  if(p.k==="final"){ B.push(one(p.d<=2?"總彩排":"回歸舞台練習"),...eve); return B }
  if(wd===6&&SAT_OFF){ B.push({...off,at:780},{...su("晚餐")},{...su("宿舍時間")},{...su("睡覺")}); return B }
  if(p.k==="rec"){ B.push({...G,n:"錄音",wd:null,wdn:null,w:{ys:{studio:2,vocal:1},tr:{studio:2,vocal:1},hy:{studio:1,vocal:2},he:{studio:1,vocal:2},hr:{studio:2,vocal:1}},doing:{}});
    eve[1]={...eve[1],w:{...eve[1].w,tr:{studio:3,bedroom:1},hr:{studio:3,vocal:1}}} }
  else { const pk=p.k==="pick"; B.push({...G,wd:{...G.wd,5:allW("photo"),...(pk?{1:allW("studio"),3:allW("studio")}:{})},wdn:{...G.wdn,5:"自製內容拍攝",...(pk?{1:"選歌會議",3:"選歌會議"}:{})}}) }
  if(wd!==6) B.push({at:1020,n:"粉絲時間",w:{all:{living:3,kitchen:1}},doing:all("回粉絲信")});
  B.push(...eve); return B }
let S_DAY=0;
window.seasonBlocks=day=>{ try{ const p=phaseOf(day); if(!p||hol(day)) return null; const wd=dateOf(day).getDay(), k=[day,p.k,p.d,wd].join("|");
  if(k!==CK){ S_DAY=day; const B=build(p,wd); CB=B?B.map(b=>({...b,ssn:p.k})):null; CK=k } return CB }catch(e){ window.logErr?.("出道後的作息",e); return null } };
/* 壓力(game.js 換時段時問):休息週照假日往下;放假的週六下午起也是。其他照平常(回傳 null) */
window.seasonStress=slot=>{ try{ if(!blockAt().b.ssn) return null; const p=phaseOf(S.day), H=[-2,-4,-4,-3,-5]; if(!p) return null;
  if(p.k==="rest") return H[slot]; if(SAT_OFF&&dateOf(S.day).getDay()===6&&["normal","pick","rec"].includes(p.k)&&slot>=2) return H[slot]; return null }catch(e){ return null } };
/* 不扣分:下午那一段結束時不在練習生作息會待的房間,那個房間本來給的成長照樣補上 */
function comp(){ if(S.slot!==2||!blockAt().b.ssn) return; const wd=dateOf(S.day).getDay(), exp=[1,3,5,6].includes(wd)?"practice":wd===4?"studio":null; if(!exp) return;
  const ids=IDS.filter(id=>byId(id)&&S.where[id]!==exp&&!window.sickIs?.(id)&&!window.soloToday?.(id)); if(!ids.length) return;
  for(const id of ids){ if(exp==="practice"){ window.growthGrow?.(id,"dance",.03); window.growthGrow?.(id,"expr",.015) } else { window.growthGrow?.(id,"vocal",.03); window.growthGrow?.(id,"rap",.02) } }
  if(exp==="practice") window.choreoOnSlotEnd?.(ids) }
{ const g=window.growthOnSlotEnd; window.growthOnSlotEnd=()=>{ g?.(); try{ comp() }catch(e){ window.logErr?.("出道後的作息",e) } } }

/* ---------- 手機「行程」 ---------- */
const md=day=>{ const d=dateOf(day); return `${d.getMonth()+1}/${d.getDate()}` }, hm=m=>`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
const AFT={1:"團體練習(舞蹈)",2:"團體練習(聲樂)",3:"團體練習(舞蹈)",4:"錄音",5:"自製內容拍攝",6:"補強最弱的項目"};
window.seasonDayText=day=>{ try{ const p=phaseOf(day); if(!p||hol(day)) return null; const wd=dateOf(day).getDay();
  if(mvDay(day)) return `<em>MV 拍攝</em>・整天外出(第 ${p.d===5?1:2} 天)`;
  if(wd===0) return null;
  if(p.k==="rest") return wd===6?"休息週・放假":"休息週・上午補眠、下午看舞台影片";
  if(p.k==="camp") return "<em>編舞集訓</em>・下午練到晚上八點";
  if(p.k==="final") return `<em>${p.d<=2?"總彩排":"回歸舞台練習"}</em>・下午在練習室`;
  if(wd===6&&SAT_OFF) return "上午 個人行程・下午起放假";
  if(p.k==="rec") return "<em>錄音</em>・下午在錄音室和聲樂室";
  if(p.k==="pick"&&(wd===1||wd===3)) return "<em>選歌會議</em>・下午在錄音室";
  return `上午 個人行程・下午 ${AFT[wd]}` }catch(e){ return null } };
const NEXT={pick:cb=>`回歸前 21 天(${md(cb-21)})開始錄音`,rec:cb=>`回歸前 14 天(${md(cb-14)})開始編舞集訓`,camp:cb=>`回歸前 7 天(${md(cb-7)})進入最後一週,${md(cb-5)}、${md(cb-4)} 拍 MV`,
  final:(cb,d)=>d>5?`${md(cb-5)}、${md(cb-4)} 拍 MV,${md(cb-2)}、${md(cb-1)} 總彩排`:d>2?`${md(cb-2)}、${md(cb-1)} 總彩排`:`${md(cb)} 回歸`};
const DO={pick:"開試聽會選歌,再到企劃室把歌名、概念和收錄曲定下來",rec:"到錄音室分配歌詞,下午可以去看錄音",camp:"到練習室排編舞、陪她們練",final:"到造型室定打歌服,公開預告"};
const gaps=()=>{ try{ const p=window.prodStatus?.(); return p?[...(p.named?[]:["歌名"]),...(p.empty?["歌詞的分配"]:[]),...(p.dance?[]:["編舞"])]:[] }catch(e){ return [] } };
window.seasonNotice=()=>{ try{ const p=phaseOf(S.day); if(!p) return ""; const cb=S.comeback, e=s=>String(s);
  if(p.k==="rest") return `<b>休息週・第 ${p.n} 天</b><p>宣傳期剛結束。這一週她們晚起,下午只在練習室看舞台影片,週六、週日放假。${cb!=null?`回歸日 ${fmtGameDay(cb)},還有 ${cb-S.day} 天。`:"下一次的回歸日可以到 2F 企劃室決定。"}</p>`;
  if(cb==null) return `<b>活動期之間</b><p>到 2F 企劃室決定下一次的回歸日。定了以後,回歸前四週起會依序進入選歌、錄音、編舞集訓、最後一週。</p>`;
  if(p.k==="normal") return `<b>回歸日 ${fmtGameDay(cb)}</b><p>還有 ${cb-S.day} 天。回歸前 28 天(${md(cb-28)})開始選歌週,企劃室和造型室可以先準備。</p>`;
  const g=gaps();
  return `<b>回歸準備・${e(p.name)}(第 ${p.n} 天)</b><p>回歸日 ${fmtGameDay(cb)},還有 ${p.d} 天。這個階段:${DO[p.k]}。下一步:${NEXT[p.k](cb,p.d)}。</p>${g.length?`<p class="pfocus"><b>主打歌還缺:${g.join("、")}</b></p>`:""}` }catch(e){ window.logErr?.("出道後的行程",e); return "" } };

/* ---------- 每個階段開始那天:群組一句通知 ---------- */
const SAY={rest:cb=>[["he","宣傳期結束!這個禮拜誰都不准設鬧鐘。設了的人要請大家吃飯。"],"休息週開始:這一週她們晚起、下午只看舞台影片"],
  pick:cb=>[["ys","代表~這週一和週三下午,我們在錄音室開選歌會議。demo 我們會先聽一輪,你也來投一票吧。"],"選歌週開始:週一、週三下午在錄音室開選歌會議"],
  rec:cb=>[["hr","代表!這週開始錄音!我今天的高音狀況超好,你要來聽喔!"],"錄音週開始:下午她們在錄音室和聲樂室"],
  camp:cb=>[["hy","代表,辛苦了。今天開始是編舞集訓,我們會練到晚上八點。我準備好了。"],"編舞集訓開始:下午到晚上八點都在練習室"],
  final:cb=>[["tr",`Last week。${md(cb-5)} 和 ${md(cb-4)} 拍 MV,${md(cb-2)} 和 ${md(cb-1)} 總彩排。代表,不要遲到。`],`最後一週:${md(cb-5)}、${md(cb-4)} 拍 MV,${md(cb-2)}、${md(cb-1)} 總彩排`]};
const cyc=p=>p.k==="rest"?"r"+lastEnd():p.k==="normal"?"n"+Math.floor(S.day/45):"c"+S.comeback;
function announce(){ const p=phaseOf(S.day); if(!p||!SAY[p.k]) return; const t=X().told, key=cyc(p); if(t[p.k]===key) return; t[p.k]=key;
  const [line,toast]=SAY[p.k](S.comeback); if(byId(line[0])&&!window.sickIs?.(line[0])) window.phoneSay?.("group",[line]); window.toastDay?.(toast); save("auto") }
{ const d=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ d?.(); try{ announce() }catch(e){ window.logErr?.("出道後的階段",e) } } }

/* ---------- 各階段她們自己的對話(十二段) ---------- */
const SC=[
 {k:"rest",code:"ssn-rest-1",room:"practice",blk:"回顧會議",who:["ys","hy","hr"],doing:"看舞台影片",tell:"她們在練習室看宣傳期的舞台影片",
  sc:"(練習室的燈只開了一半。筆電接著大螢幕,畫面停在宣傳期最後一場的舞台。)",
  L:[["hr","隊長,再放一次我那一段!我想看我帥不帥。","laugh"],["ys","已經放三次了喔,我們老么。好啦,最後一次。","laugh"],["hy","河嵐醬,第二段副歌,妳的手比大家慢半拍。我寫下來了。","serious"],["hr","蛤!日和歐尼,今天是休息週耶!","pout"],["hy","是。所以我只寫下來,沒有叫妳練。","smile"],["ys","啊,代表。你來得正好。我剛剛看到自己在台上哭,想把這段剪掉。","laugh"]],
  C:[{t:"「不剪。那是那一天真的發生的事。」",s:"鼓勵",to:"ys",g:2,r:[["ys","好吧。那至少不要停在這一格。我的鼻子是紅的。","laugh"]]},
   {t:"「河嵐那一段,我也想再看一次。」",s:"陪著",to:"hr",g:2,r:[["hr","看吧!代表也想看!隊長,放!","laugh"],["hy","那我在旁邊數拍子。","smile"]]}]},
 {k:"rest",code:"ssn-rest-2",room:"living",blk:"宿舍時間",from:2,who:["he","tr","hy"],doing:"打電動",tell:"夏恩和泰梨在宿舍客廳打電動",
  sc:"(客廳的桌上放著兩支手把。夏恩盤腿坐在地上,泰梨縮在沙發的角落。)",
  L:[["he","再一場!剛剛那場不算,我的手滑了。","serious"],["tr","妳每一場都手滑。已經七比零了。","smile"],["he","七比零才要繼續啊!這個禮拜還沒過完,我一定贏妳一場。","laugh"],["hy","夏恩歐尼,我幫妳記下來了。七場的輸法都不一樣。","smile"],["he","日和,這種事不用寫下來啦!","laugh"],["tr","代表。你要不要替她打一場?Winner stays。","smile"]],
  C:[{t:"「我來。夏恩,看我幫妳報仇。」",s:"開玩笑",to:"he",g:2,r:[["he","好!代表加油!輸了的話我們兩個一起洗碗!","laugh"],["tr","OK。那我不放水。","smile"]]},
   {t:"「泰梨,最後一場讓她一隻手。」",s:"開玩笑",to:"tr",g:2,r:[["tr","一隻手也會贏。好,試試看。","laugh"],["he","不要讓!我不要特別待遇!跟平常一樣打!","pout"]]}]},
 {k:"normal",code:"ssn-fan-1",room:"living",blk:"粉絲時間",who:["he","hr","ys"],doing:"回粉絲信",tell:"她們在宿舍客廳回粉絲信",
  sc:"(客廳的桌上堆著一疊信。河嵐趴在地上寫回信,寫一個字就抬頭問一次。)",
  L:[["hr","隊長,「謝謝妳喜歡我的聲音」後面要接什麼?","neutral"],["ys","接妳想說的就好啊。我們老么想說什麼?","smile"],["hr","想說「我會唱得更帥」。可是寫出來好像在吹牛。","shy"],["he","不會啦。我這封寫「下次握手我會握很大力」,這樣算吹牛嗎?","laugh"],["ys","那個是預告。上次有人說手被妳握到麻掉喔。","laugh"],["he","那是誠意!啊,代表。你看,河嵐卡在第一行十分鐘了。","laugh"]],
  C:[{t:"「就寫「我會唱得更帥」。妳做得到的事不算吹牛。」",s:"鼓勵",to:"hr",g:2,r:[["hr","那我寫了喔。寫了就要做到喔。","smile"],["ys","嗯。我們幫妳記著。","smile"]]},
   {t:"「夏恩那句留著。讀信的人會笑。」",s:"開玩笑",to:"he",g:2,r:[["he","對吧!我就說這是誠意!","laugh"],["hr","那我也要寫一句好笑的!想不到。","pout"]]}]},
 {k:"normal",code:"ssn-shoot-1",room:"photo",blk:"團體練習",wd:[5],who:["tr","hy","hr"],doing:"自製內容拍攝",tell:"她們在攝影棚拍自製內容",
  sc:"(攝影棚的地上貼著站位的膠帶。架在三腳架上的攝影機亮著紅燈。)",
  L:[["tr","OK,今天拍的是「不看鏡子跳主打歌」。誰錯最多誰請飲料。","smile"],["hr","我先說,我一定不會錯!大概!","laugh"],["hy","泰梨歐尼,規則我確認一下。手的角度錯也算嗎?","serious"],["tr","日和。這是 content。不是考試。","laugh"],["hy","是。那我放鬆地,認真跳。","smile"],["hr","代表來了!代表當裁判!不可以偏心喔!","laugh"]],
  C:[{t:"「我當裁判。錯一次舉一次手。」",s:"開玩笑",to:"tr",g:2,r:[["tr","Nice。那裁判看錯也要請。","wink"],["hr","蛤,那代表會一直舉手耶!是我的話!","laugh"]]},
   {t:"「日和,今天跳錯也沒關係。錯的那段粉絲會最喜歡。」",s:"鼓勵",to:"hy",g:2,r:[["hy","跳錯的地方,最喜歡。我不太懂。不過我試試看。","smile"],["tr","她會很認真地跳錯。","laugh"]]}]},
 {k:"pick",code:"ssn-pick-1",room:"studio",blk:"團體練習",wd:[1,3],who:["ys","tr","hr"],doing:"選歌會議",tell:"她們在錄音室開選歌會議",
  sc:"(錄音室的桌上放著一張紙,上面寫著四首 demo 的編號。喇叭剛放完第四首。)",
  L:[["ys","好,第四首。覺得可以當主打的舉手。","smile"],["hr","我我我!副歌那個高音我想唱!","laugh"],["tr","妳每一首都舉手。","smile"],["hr","因為每一首都有高音啊!","laugh"],["tr","……第四首的 bridge 是我寫的。先說,不要因為這樣就投。","shy"],["ys","欸,真的嗎?我剛剛還在想這段是誰寫的,好帥。啊,代表,你也聽一下。","surprise"]],
  C:[{t:"「再放一次 bridge。我不管是誰寫的,只聽好不好。」",s:"嚴厲",to:"tr",g:2,r:[["tr","OK。這樣最好。放吧。","smile"],["hr","我也閉眼睛聽!","laugh"]]},
   {t:"「河嵐,四首裡面只能選一首唱高音,妳選哪首?」",s:"開玩笑",to:"hr",g:2,r:[["hr","只能一首?!那、那第四首!泰梨歐尼寫的那段後面接高音很帥!","laugh"],["tr","……謝了。","shy"]]}]},
 {k:"pick",code:"ssn-pick-2",room:"studio",blk:"團體練習",wd:[1,3],from:3,who:["hy","he","ys"],doing:"選歌會議",tell:"她們在錄音室開選歌會議",
  sc:"(日和的筆記本攤在桌上,每一首 demo 都有一欄分數。夏恩探頭過去看。)",
  L:[["he","日和,妳連「跳起來會不會喘」都打分數喔?","surprise"],["hy","是。第二首很好聽,可是副歌的時候沒有地方換氣。","serious"],["he","那個我可以!我肺活量很好,上次吹氣球我贏全部的人。","laugh"],["ys","夏恩,選歌不是比賽啦。不過那次我輸得很不甘心。","laugh"],["hy","藝瑟歐尼那次吹破了三個。我也寫下來了。","smile"],["ys","那個不用寫!代表,你不要看那一頁!","laugh"]],
  C:[{t:"「日和,分數最高的是哪一首?我想聽妳的理由。」",s:"陪著",to:"hy",g:2,r:[["hy","第三首。理由有四個,我準備好了。第一個是……","serious"],["he","她真的準備了四個。","laugh"]]},
   {t:"「那第二首的副歌就交給夏恩。」",s:"鼓勵",to:"he",g:2,r:[["he","交給我!不用特別幫我改喔,跟大家一樣的 key 就好。","smile"],["ys","嗯,我記下來了。跟日和借一頁。","smile"]]}]},
 {k:"rec",code:"ssn-rec-1",room:"studio",blk:"錄音",who:["hr","tr","ys"],doing:"錄音",tell:"河嵐在錄音室錄她的部分",
  sc:"(錄音室的紅燈剛熄。河嵐從錄音間裡探出頭來,耳機還掛在脖子上。)",
  L:[["hr","剛剛那個怎麼樣?帥不帥?","laugh"],["tr","音準 OK。可是最後一個字,妳又用吼的。","serious"],["hr","那叫氣勢啦!","laugh"],["ys","我覺得有氣勢很好啊。只是我們老么,妳吼完自己先笑出來了,有錄進去喔。","laugh"],["hr","有嗎?","surprise"],["tr","有。很大聲。代表,你聽。","smile"]],
  C:[{t:"「笑聲那一版留著。之後一定用得到。」",s:"開玩笑",to:"hr",g:2,r:[["hr","不要啦!好啦,留著。可是正式的我要再錄一次,錄到帥為止。","laugh"]]},
   {t:"「泰梨的耳朵很準。最後一個字照她說的再一次。」",s:"鼓勵",to:"tr",g:2,r:[["tr","Thanks。河嵐,再一次。這次留一點力氣給最後。","smile"],["hr","好!交給我!","laugh"]]}]},
 {k:"rec",code:"ssn-rec-2",room:"vocal",blk:"錄音",from:3,who:["hy","he"],doing:"等錄音",tell:"日和和夏恩在聲樂室等錄音",
  sc:"(聲樂室裡,日和對著譜架小聲地念歌詞。夏恩坐在鋼琴椅上,幫她打拍子。)",
  L:[["hy","夏恩歐尼,這一句的發音,我再念一次。","serious"],["he","好。嗯,很標準啊。比我標準。","smile"],["hy","謝謝。不過剛才老師說「標準,可是聽起來像在念課文」。","sad"],["he","啊,那個我懂。我以前也被說唱歌像在點名。","laugh"],["hy","點名。那夏恩歐尼後來怎麼辦?","surprise"],["he","想著一個人唱。很有用喔。啊,代表!剛好,借我們用一下。","laugh"]],
  C:[{t:"「好,對著我唱。我不會笑。」",s:"陪著",to:"hy",g:2,r:[["hy","對著代表。……好。我試試看。","shy"],["","(她唱完第一句,耳朵紅了。但那一句,不像課文了。)"]]},
   {t:"「夏恩,妳那時候想的是誰?」",s:"開玩笑",to:"he",g:2,r:[["he","欸?!烤肉。我想的是烤肉啦!","shy"],["hy","烤肉不是人。","smile"]]}]},
 {k:"camp",code:"ssn-camp-1",room:"practice",blk:"編舞集訓",slot:2,who:["ys","hy","he"],doing:"編舞集訓",tell:"她們在練習室集訓,剛跑完一次整首",
  sc:"(練習室的鏡子起了一層霧。音樂停下來,三個人同時坐到地上。)",
  L:[["he","幾次了?","tired"],["hy","第十四次。整首。","serious"],["ys","我的腿說它想回宿舍。我跟它說再一下下。","laugh"],["he","隊長,我可以背妳回去。我今天還有力氣。","smile"],["ys","不要,上次妳背我,我在妳背上睡著了。很丟臉。","laugh"],["hy","那一次我有拍照。代表,辛苦了。要看嗎?","smile"]],
  C:[{t:"「照片等一下看。先喝水,第十五次我在這裡看。」",s:"陪著",to:"ys",g:2,r:[["ys","好。有人看的話,腿好像又聽話了。","smile"],["he","那我第十五次要跳得比第一次還大!","laugh"]]},
   {t:"「夏恩,還有力氣的話,最後的隊形妳帶。」",s:"鼓勵",to:"he",g:2,r:[["he","交給我!不過不要因為我有力氣就只叫我喔。好啦,今天可以。","laugh"]]}]},
 {k:"camp",code:"ssn-camp-2",room:"practice",blk:"編舞集訓",slot:3,from:3,who:["tr","hr","hy"],doing:"編舞集訓",tell:"集訓還沒結束,她們還在練習室",
  sc:"(練習室。窗外已經暗了。泰梨站在音響旁邊,手指停在播放鍵上。)",
  L:[["tr","One more。這次只看第二段的走位。","serious"],["hr","泰梨歐尼,妳剛剛也說 one more,再前面也說 one more!","pout"],["tr","因為每次都差一點。","smile"],["hr","差一點的是誰啦!","laugh"],["tr","……我。","shy"],["hy","我也差一點。泰梨歐尼往左的時候,我退得太早。所以,再一次比較好。","serious"],["hr","好啦好啦!那代表來數拍子!代表數的話我比較不會亂!","laugh"]],
  C:[{t:"「五、六、七、八。泰梨,這次我只看妳的走位。」",s:"嚴厲",to:"tr",g:2,r:[["tr","OK。看好。","serious"],["","(這一次,她沒有差那一點。)"]]},
   {t:"「河嵐,跳完這次,晚餐妳先選。」",s:"開玩笑",to:"hr",g:2,r:[["hr","真的?!那我要選最貴的!歐尼們,快點站好!","laugh"],["hy","河嵐醬,有精神了。","smile"]]}]},
 {k:"final",code:"ssn-final-1",room:"practice",blk:"回歸舞台練習",who:["tr","he","hr"],doing:"回歸舞台練習",tell:"她們在練習室對回歸舞台的走位",
  sc:"(練習室。夏恩和泰梨面對面站著,中間隔著一步的距離。河嵐坐在鏡子前面看。)",
  L:[["he","泰梨,這裡妳從我前面過,還是後面?","serious"],["tr","前面。昨天改的。","smile"],["he","前面喔?可是我這一拍手會出去耶。會打到妳。","surprise"],["tr","所以我會蹲。Trust me。","smile"],["hr","上次歐尼也說 trust me,然後夏恩歐尼的手就……","laugh"],["tr","那次是我忘記蹲。這次不會。代表,你站那邊看。打到的話你作證。","laugh"]],
  C:[{t:"「我作證。夏恩,照妳平常的力道出手。」",s:"開玩笑",to:"he",g:2,r:[["he","照平常喔?那泰梨妳真的要蹲喔!我不會收力的!","laugh"],["tr","OK。來。","serious"]]},
   {t:"「泰梨,蹲的那一拍我幫妳喊。」",s:"陪著",to:"tr",g:2,r:[["tr","好。喊大聲一點。","smile"],["hr","我也要喊!","laugh"]]}]},
 {k:"final",code:"ssn-final-2",room:"practice",blk:"總彩排",who:["hr","hy","ys"],doing:"總彩排",tell:"她們在練習室總彩排",
  sc:"(練習室的地上貼著新的站位膠帶。五個人剛跑完一次完整的舞台。)",
  L:[["ys","好,剛剛那次,我覺得可以。","smile"],["hr","我也覺得可以!可是我的手在抖。隊長妳看。","laugh"],["ys","我看看。真的耶。我的也是。妳看。","laugh"],["hy","我沒有抖。不過我昨天把回歸那天要說的話寫了三遍。","serious"],["hr","日和歐尼那個也是緊張啦!","laugh"],["ys","代表,我們三個都說「可以」,可是沒有一個人敢說「準備好了」。","smile"]],
  C:[{t:"「那就不用說。上台那天跳給我看就好。」",s:"鼓勵",to:"ys",g:2,r:[["ys","嗯。這樣比較像我們。","smile"],["hr","那我要跳到代表嚇一跳!","laugh"]]},
   {t:"「日和,那三遍可以念給我聽嗎?」",s:"陪著",to:"hy",g:2,r:[["hy","現在嗎。……好。「大家好,我們回來了。」後面的,回歸那天再說。","shy"],["hr","蛤,只有一句!","laugh"]]}]}];
/* 跟去看 MV 拍攝(手機行程);沒跟去不會怎樣 */
const MV=[{code:"ssn-mv-1",who:["ys","hr","he"],sub:"第一天・團體舞蹈的鏡頭",
  L:[["","(攝影棚裡搭了一整面的佈景。導演喊了卡,五個人同時喘著氣看向螢幕。)"],["hr","再一次嗎?我可以!我還可以跳十次!","laugh"],["he","河嵐,妳上一次也這樣說,然後第三次就坐在地上了。","laugh"],["ys","代表!你來了。剛剛那一顆鏡頭,我的臉有沒有很奇怪?我跳到一半想打噴嚏。","laugh"],["","(螢幕上重播剛才的畫面。五個人的手,停在同一個高度。)"],["ys","啊,沒有很奇怪。那就好。","smile"]]},
 {code:"ssn-mv-2",who:["tr","hy","he"],sub:"第二天・個人鏡頭",
  L:[["","(今天拍個人的鏡頭。日和站在燈光下面,其他人擠在螢幕後面看。)"],["he","日和好穩喔。同一個表情可以做五次都一樣。","smile"],["tr","Cut 之後她才會呼吸。妳看,現在。","smile"],["","(導演一喊卡,日和的肩膀明顯地放了下來。)"],["hy","代表,辛苦了。……剛才的,有拍到我想拍的樣子嗎?","shy"],["tr","有。我作證。下一個換我,你不要走。","smile"]]}];
const busy=id=>!!(window.sickIs?.(id)||window.recallBusy?.(id)||window.soloToday?.(id));
function sceneNow(){ const b=blockAt().b; if(!b.ssn) return null; const p=phaseOf(S.day), x=X(); if(!p||x.last===S.day) return null; const wd=dateOf(S.day).getDay(), key=cyc(p), nm=b.wdn?.[wd]||b.n;
  const f=SC.find(f=>f.k===p.k&&(f.blk===b.n||f.blk===nm)&&(f.k==="pick"&&window.worksPick?window.worksPick(f.code,wd):p.n>=(f.from||1))&&(!f.wd||f.wd.includes(wd))&&(f.slot==null||f.slot===S.slot)&&x.seen[f.code]!==key&&(f.code!=="ssn-shoot-1"||!window.varietyToday?.())&&PL[f.room]?.open.includes(S.slot)&&f.who.every(id=>byId(id)&&!busy(id)));
  return f?{f,key}:null }
let TOLD="";
const tell=(k,t)=>{ if(TOLD===k) return; TOLD=k; setTimeout(()=>{ if(typeof V==="undefined"||!V) toast2(t) },600) };
const only=(ids,run)=>{ const keep=V&&V.present.length>ids.length?[...V.present]:null; if(keep){ V.present=keep.filter(id=>ids.includes(id)); drawPeople() } run(()=>{ if(keep&&V){ V.present=keep; drawPeople() } }) };
window.seasonBusy=id=>{ try{ const x=sceneNow(); return !!x&&x.f.who.includes(id) }catch(e){ return false } };
{ const w=window.afterWhere; window.afterWhere=()=>{ w?.(); try{ const x=sceneNow(); if(x){ for(const id of x.f.who){ S.where[id]=x.f.room; if(S.doing) S.doing[id]=x.f.doing } tell(x.f.code+S.day,x.f.tell) } }catch(e){ window.logErr?.("出道後的對話",e) } } }
{ const k=window.afterKey; window.afterKey=()=>{ let s=k?.()||""; try{ const x=sceneNow(); if(x) s+="|"+x.f.code }catch(e){} return s } }
{ const a=window.afterScene; window.afterScene=pid=>{ const o=a?.(pid); if(o) return o; try{ const x=sceneNow(); if(!x||pid!==x.f.room||!x.f.who.every(id=>V?.present?.includes(id))) return null; const {f,key}=x;
  return {play:done=>only(f.who,back=>{ f.who.forEach(id=>V.talked.add(id));
    play({code:f.code,type:"promo",who:f.who,member:f.L[0][0],sc:f.sc,nodes:{start:{L:f.L,C:f.C}}},()=>{ const s=X(); s.seen[f.code]=key; s.last=S.day;
      for(const id of f.who){ const m=S.m[id]; m.mood=clamp(m.mood+3,0,100) } window.spendTime?.(15,f.doing); save(true); back(); done() },"") })} }catch(e){ window.logErr?.("出道後的對話",e); return null } } }
/* ---------- 跟去看 MV 拍攝 ---------- */
function mvRow(){ const p=mvDay(S.day); if(!p) return null; const went=X().mv===S.day, now=S.min, f=MV[p.d===5?0:1];
  const btn=went?{t:"跟去了",off:1}:now>=MVT[1]?null:now>=MVT[0]-30?{t:"跟去"}:{t:`${hm(MVT[0]-30)} 起`,off:1};
  return {t:hm(MVT[0]),n:"MV 拍攝",sub:f.sub,st:now>=MVT[1]?"done":now>=MVT[0]?"now":"",go:"season:mv",btn} }
{ const it=window.promoItin; window.promoItin=()=>{ const base=it?.()||null; try{ const r=mvRow(); if(!r) return base; return base?{...base,rows:[...base.rows,r]}:{head:"回歸準備・最後一週",rows:[r]} }catch(e){ return base } } }
{ const wt=window.promoWeekText; window.promoWeekText=day=>{ const w=wt?.(day); if(w) return w; return mvDay(day)?{html:window.seasonDayText(day)}:w } }
function follow(){ const p=mvDay(S.day), r=mvRow(); if(!p||!r?.btn){ toast2("MV 拍攝已經結束了"); return } if(r.btn.off){ toast2(r.btn.t); return }
  if(typeof V!=="undefined"&&V){ toast2("先離開這個房間,再跟去"); return } window.closePhone?.();
  const f=MV[p.d===5?0:1], now=S.min, who=f.who.filter(id=>byId(id)&&!window.sickIs?.(id)); if(!who.length){ toast2("今天沒有人在拍攝現場"); return }
  X().mv=S.day; save(true);
  window.visitScene?.("mvset",{sn:{code:f.code,type:"promo",who,member:who[0],nodes:{start:{L:f.L.filter(l=>!l[0]||who.includes(l[0])),C:[]}}},who,n:"MV 拍攝現場",sub:f.sub,bg:seasonUrl("assets/bg/photo_day.webp"),done:()=>{
    for(const id of IDS){ const s=S.m[id]; if(s&&!window.sickIs?.(id)) s.mood=clamp(s.mood+5,0,100) } who.forEach((id,j)=>setTimeout(()=>fx(id,"心情 +5"),j*200));
    window.applyGain?.(who[0],{s:"陪著",g:1,to:who[0]},()=>{});
    const used=window.spendTime?.(Math.max(60,Math.min(180,MVT[1]-Math.max(now,MVT[0]))),"MV 拍攝")||0; if(used) toast2(`「MV 拍攝」・花了 ${fmtMin(used)}`); save(true) }}) }
{ const go=window.promoGo; window.promoGo=k=>k==="season:mv"?follow():go?.(k) }
window.SEASON={SC,MV,NAME,SAT_OFF,phaseOf,sceneNow,mvDay};
})();
