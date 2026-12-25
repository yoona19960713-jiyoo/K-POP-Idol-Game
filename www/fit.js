/* =====================================================================
   文字對得上現場(2026-12-23,出道前健檢)
   內容庫有一千多則舊片段沒有寫房間、天氣、日期,只在場景描述裡提到,所以會演出「人在她房間,文字卻寫廚房」
   「一月中就說月評剛結束」「沒下雪卻說初雪」。這裡從文字自己推:
   ・ok(sn):演出條件。寫週末的只在週末、寫雪的要下雪、寫雨的要下雨、寫聖誕的在十二月、寫深夜的晚上九點後
   ・room(sn, 現在的房間):場景寫的是同一棟的別的房間 → 演的時候把背景和標題換過去
   ・adapt(sn):月評的「明天、今天、剛剛」和場景開頭的時段,依現在的日期時間換成對的說法
   內容庫本身不改;有寫 room、wx、date 的新片段照它自己寫的
   ===================================================================== */
(()=>{
const C=new WeakMap();
const ROOMS={
  dorm:[["kitchen",/廚房|餐廳|餐桌|冰箱|流理[台臺]/],["living",/客廳/],["balcony",/陽[台臺]/],["roof",/頂樓|屋頂/],["bed",/寢室|房間|房門|床[上邊前沿]/]],
  practice:[["practice",/練習室/],["lobby",/大廳/]],
  studio:[["studio",/錄音室|錄音間/],["vocal",/聲樂室/]],
  styling:[["styling",/造型室|更衣室/],["photo",/攝影棚/]],
  out:[["store",/便利商店|超商/],["river",/漢江|江邊/]]};
/* 文字裡的條件(每則只算一次) */
function info(sn){ let o=C.get(sn); if(o) return o; o={}; const sc=String(sn.sc||""), say=[];
  for(const n of Object.values(sn.nodes||{})) for(const l of n.L||[]) if(l[0]!=="@") say.push(l[1]);
  const all=say.join("\n");
  if(!sn.date&&/週末|週六|週日|星期六|星期日/.test(sc)) o.wknd=1;
  if(!sn.wx){ if(/初雪|下雪|飄雪|雪花|積雪/.test(sc)||/外面.{0,3}下雪|下初雪|下雪了/.test(all)) o.wx="snow"; else if(/下雨|雨聲|大雷雨|雨滴|滴水的雨傘/.test(sc)||/外面.{0,3}下雨/.test(all)) o.wx="rain" }
  if(!sn.date&&!sn.season&&/聖誕/.test(sc)) o.xmas=1;
  if(/深夜|半夜|凌晨/.test(sc.slice(0,12))) o.late=1;
  if(!sn.date&&!sn.season&&!sn.wx){ const nar=sc+"\n"+Object.values(sn.nodes||{}).flatMap(n=>(n.L||[]).filter(l=>!l[0]).map(l=>l[1])).join("\n");   // 只看旁白:台詞裡提到的可能是回憶或玩笑
    if(/暖氣機|暖氣開|寒風|枯樹|羽絨/.test(nar)) o.cold=1; else if(/冷氣/.test(/^(msg|group|social)$/.test(sn.type)?all:nar)) o.hot=1 }
  if(!sn.date&&!Array.isArray(sn.hour)){ if(/晨光|晨曦|朝陽|晨霧/.test(sc)||/(?<!說)早安/.test(all)) o.morn=1; else if((/月光|夜景|夜色/.test(sc)&&!/清晨|凌晨/.test(sc))||/(?<!說)晚安/.test(all)) o.night=1 }   // 光靠換開頭的時段救不回來的:中午不演「晨光、早安」,白天不演「月光、晚安」
  if(/月評(剛)?(結束|完)|結束.{0,4}月評/.test(sc)) o.evalDay=1;
  if(!sn.room){ let best=1e9; for(const [k,re] of ROOMS[sn.at]||[]){ const i=sc.search(re); if(i>=0&&i<best){ best=i; o.room=k } } }
  C.set(sn,o); return o }
const baseId=pid=>PL[pid]?.base==="bedroom"?"bed":pid;
/* 季節與天氣(活動也用這個:活動哪一天、幾點都能做,星期與鐘點由 scene 換掉,只有季節和天氣換不掉) */
function air(sn){ const o=info(sn), mo=dateOf(S.day).getMonth()+1; if(o.wx&&o.wx!==wxNow()) return false;
  if(o.cold&&mo>=4&&mo<=10) return false;   // 八月不演「暖氣開得很足」
  return !(o.hot&&(mo<=3||mo>=11)) }
function ok(sn){ const o=info(sn), d=dateOf(S.day), w=d.getDay();
  if(sn.season&&sn.season!==seasonOf(d)) return false;   // 標了季節的只在那一季(手機訊息以前沒看這個,八月會收到圍著厚圍巾的自拍)
  if(sn.wx&&sn.wx!==wxNow()) return false;
  if(o.wknd&&w!==0&&w!==6) return false;
  if(o.wx&&o.wx!==wxNow()) return false;
  if(o.xmas&&!(d.getMonth()===11&&d.getDate()>=12&&d.getDate()<=25)) return false;
  if(o.late&&S.slot===3&&S.min<1260) return false;
  if(!air(sn)) return false;
  if(o.morn&&S.min>720) return false;
  if(o.night&&S.min<1080) return false;
  if(o.evalDay&&!(window.evalOn?.(S.day)&&S.min>=1020)) return false;
  return true }
/* 這則的場景跟現在的房間一樣嗎:1 一樣、0 沒寫、-1 是別的房間 */
const match=(sn,pid)=>{ const r=info(sn).room; return !r?0:r===baseId(pid)?1:-1 };
function room(sn,pid){ const r=info(sn).room; if(!r||r===baseId(pid)) return null;
  if(r==="balcony") return {pid:"roof",n:"宿舍陽台"};
  if(r==="bed"){ const id=sn.member||sn.who?.[0]; return PL["bed_"+id]?{pid:"bed_"+id,n:PL["bed_"+id].n}:null }
  return PL[r]?{pid:r,n:PL[r].n}:null }
/* ---------- 月評:還有幾天、上次是什麼時候 ---------- */
const next=()=>{ for(let i=0;i<40;i++) if(window.evalOn?.(S.day+i)&&!(i===0&&S.min>=1020)) return i; return -1 };
const WHEN=n=>{ if(n<0) return "下次"; if(n===0) return "今天"; if(n===1) return "明天"; const w=(dateOf(S.day).getDay()+6)%7; return n<=6-w?"這週":n<=13-w?"下週":"這個月" };
/* 舊片段裡的錯字與亂碼(只換一定不會換錯的) */
const TYPO=[[/(?<![一二三四五六七八九十兩幾這那每0-9])隻(?=[開亮剩能有是])/g,"只"],[/歐膩/g,"歐尼"],[/[Â\ufffd]/g,""],[/的頭發(?=[,，。、])/g,"的頭髮"]];
function words(t){ if(typeof t!=="string") return t; for(const [a,b] of TYPO) t=t.replace(a,b); if(!/月評|月末評估/.test(t)) return t;
  t=t.replace(/明天(一早|早上九點|早上)?(的|就是|還要)?(月評|月末評估)/g,(m,a,b,c)=>{ const n=next(); return n===1?m:WHEN(n)+(b||"的")+c });
  if(!window.evalOn?.(S.day)) t=t.replace(/(今天|剛剛|剛才)(的)?(月評|月末評估)(?=(前|欸|交給|要)?)/g,(m,a,b,c,f)=>f?WHEN(next())+"的"+c:(window.evalOn?.(S.day-1)?"昨天":"上次")+(b||"")+c);
  return t }
/* ---------- 場景開頭的時段 ---------- */
const TW={清晨:[300,600],早晨:[300,630],早上:[300,690],上午:[450,750],中午:[660,840],午後:[700,1050],下午:[700,1100],傍晚:[960,1200],黃昏:[960,1200],晚上:[1060,1500],夜晚:[1060,1800],深夜:[1250,1800],半夜:[1380,1800],凌晨:[1420,1800]};
const TRE=new RegExp("("+Object.keys(TW).join("|")+")(?![0-9一二三四五六七八九十兩])");
const nowWord=m=>m<540?"清晨":m<700?"上午":m<800?"中午":m<1000?"下午":m<1110?"傍晚":m<1290?"晚上":"深夜";
/* 開頭寫了星期或幾點,和現在對不上:拿掉(「週日中午的咖啡廳」週二演 →「中午的咖啡廳」;「晚上九點的客廳」七點演 →「晚上的客廳」) */
const DAYW=/^(?:(?:週|星期)([一二三四五六日])|週末)(?:的(?=.))?/, CN="一二三四五六七八九十", CLOCK=/(清晨|早上|上午|中午|下午|傍晚|晚上|深夜|半夜|凌晨)([一二兩三四五六七八九十]{1,3}|\d{1,2})點(?:半|多|整|[一二三四五十]+分)?/;
const hourOf=t=>/\d/.test(t)?+t:t==="兩"?2:t.length===1?CN.indexOf(t)+1:t[0]==="十"?10+CN.indexOf(t[1])+1:NaN;
function when(sc){ const wd=dateOf(S.day).getDay(); let m=sc.match(DAYW); if(m&&(m[1]?"日一二三四五六".indexOf(m[1])!==wd:wd!==0&&wd!==6)) sc=sc.slice(m[0].length);
  m=sc.slice(0,16).match(CLOCK); if(m){ let h=hourOf(m[2]); if(/下午|傍晚|晚上|深夜|半夜/.test(m[1])&&h<12&&!(h<6&&/深夜|半夜/.test(m[1]))) h+=12; if(m[1]==="中午"&&h<3) h+=12; if(/深夜|半夜|凌晨/.test(m[1])&&h<=6) h+=24; if(/深夜|半夜|凌晨|晚上/.test(m[1])&&h===12) h=24;
    const t=h*60+(/半/.test(m[0])?30:0); if(Math.abs(t-S.min)>75) sc=sc.slice(0,m.index)+m[1]+sc.slice(m.index+m[0].length) }
  return sc }
function scene(sc){ if(typeof sc!=="string"||!sc) return sc; sc=when(sc); const h=sc.slice(0,12), m=h.match(TRE); if(!m) return sc; const [a,b]=TW[m[1]]; return S.min>=a&&S.min<=b?sc:sc.slice(0,m.index)+nowWord(S.min)+sc.slice(m.index+m[1].length) }
/* 選項寫的是動作卻沒有括號(舊片段約兩百則):加上括號,才不會看成代表說出口的話 */
const act=t=>{ if(typeof t!=="string"||/^[\s]*[「『(（“"{〔]/.test(t)) return t; const i=t.indexOf("「"); if(i<0) return /[!?！？…~～]/.test(t)?t:`(${t.replace(/[。.\s]+$/,"")}。)`;
  const pre=t.slice(0,i).replace(/[,，:：、。\s]+$/,""); return /[\u3400-\u9fff]/.test(pre)?`(${pre}。)${t.slice(i)}`:t.slice(i) };
/* 生成時混進來的壞選項(「Heps:」「此處僅保留…」、單一個字母):不顯示;整組都壞才保留 */
const junk=t=>{ t=String(t||"").trim(); return (!/[\u3400-\u9fff\u3040-\u30ff…]/.test(t)&&!/^[「『(（]/.test(t))||/選項不會出現|此處僅保留/.test(t) };
const TALKY=/^(encounter|practice|request|friction|surprise|worry|between|pairlong|long|chat|situ|arc|topic|act|night)$/;
const good=C=>{ const g=C.filter(c=>!junk(c.t)); return g.length?g:C };
function adapt(sn){ if(!sn?.nodes) return sn; const L=a=>(a||[]).map(l=>Array.isArray(l)&&l[0]!=="@"?[l[0],words(l[1]),...l.slice(2)]:l), fixed=sn.date||Array.isArray(sn.hour);
  const nodes={}; for(const [k,n] of Object.entries(sn.nodes)) nodes[k]={...n,L:L(n.L),C:good(n.C||[]).map(c=>({...c,t:TALKY.test(sn.type)?act(words(c.t)):words(c.t),...(c.r?{r:L(c.r)}:{})}))};
  return {...sn,sc:words(fixed?sn.sc:scene(sn.sc)),nodes} }
window.SNFIT={ok,air,room,match,words,adapt,scene,act,info};
})();
