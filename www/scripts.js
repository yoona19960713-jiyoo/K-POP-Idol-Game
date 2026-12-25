"use strict";
/* =====================================================================
   製作者模式(由劇本工坊搬進遊戲)
   規格與格式檢查取自劇本工坊(另外加上台詞表情)。2026-12-25:新片段與修訂都由 Claude 寫好再匯入,
   自動生產、手動產生與 AI 修訂都拿掉;當時的寫作設定留在 tools/劇本工具/寫作設定.js
   資料是雲端的 users/{uid}/scripts(與劇本工坊共用);收入的片段會立刻進遊戲的內容庫
   ===================================================================== */
(()=>{
const KEY_K="kpopScripts.geminiKey", KEY_M="kpopScripts.model";
const apiKey=()=>localStorage.getItem(KEY_K)||"";
const DEFAULT_MODEL="gemini-flash-latest"; // 永遠指向 Google 最新的 Flash,模型汰換時不用改程式
const RETIRED=["gemini-2.5-flash","gemini-2.5-flash-lite","gemini-2.0-flash","gemini-2.0-flash-lite"];
const model=()=>{ const m=localStorage.getItem(KEY_M)||DEFAULT_MODEL; return RETIRED.includes(m)?DEFAULT_MODEL:m };
const isBusy=(st,msg,j)=>st===500||st===502||st===503||st===504||/high demand|overloaded|try again later|UNAVAILABLE/i.test(msg+" "+(j?.error?.status||""));

/* 金鑰分頁的「測試連線」(委託設計用同一把金鑰,自己有一套連線,見 wardrobe.js);成功回傳用到的模型名稱 */
async function testKey(){
  const key=apiKey(); if(!key) throw {code:"no_key"}; const m=model(); let res;
  try{ res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:"POST",
    headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{role:"user",parts:[{text:"只回覆 OK"}]}]})}) }catch(e){ throw {code:"network"} }
  const j=await res.json().catch(()=>({})), msg=j?.error?.message||""; if(res.ok) return m;
  if(res.status===429) throw {code:/PerDay/i.test(JSON.stringify(j))?"rate_day":"rate_minute"};
  if(res.status===401||res.status===403||/API key/i.test(msg)) throw {code:"bad_key"};
  if(res.status===404) throw {code:"bad_model"};
  if(isBusy(res.status,msg,j)) throw {code:"busy"};
  throw {code:/location/i.test(msg)?"region":"server"};
}

const ERR={no_key:"還沒設定 Gemini API 金鑰,請貼到上面再儲存。",bad_key:"金鑰無效或沒有權限,請重新貼上再測試連線。",bad_model:"找不到這個模型名稱,請改回推薦的模型。",rate_minute:"每分鐘次數到上限了,等一分鐘再試。",rate_day:"今天的免費額度用完了,台灣時間下午三、四點後會重置。",network:"連不上 Gemini,請確認網路。",region:"目前所在地區無法使用 Gemini API。",server:"Gemini 暫時出錯,稍後再試。",busy:"Google 那邊的 Gemini 現在太忙(不是金鑰或設定的問題),過幾分鐘再試。"};
/* ---------- 劇本工坊:成員與規格 ---------- */
const MB=[
 {id:"ys",n:"藝瑟",en:"Yeseul",c:"#7B4FBF"},{id:"tr",n:"泰梨",en:"Taeri",c:"#C8102E"},{id:"hy",n:"日和",en:"Hiyori",c:"#C9A35E"},
 {id:"he",n:"夏恩",en:"Haeun",c:"#E9746A"},{id:"hr",n:"河嵐",en:"Haram",c:"#7FAF2C"}];
const mb=id=>MB.find(m=>m.id===id);
const PREF={ys:{安慰:1,鼓勵:1.2,嚴厲:.3,開玩笑:1,轉移話題:.5,陪著:1.3,出手幫忙:.5},tr:{安慰:.2,鼓勵:.6,嚴厲:1.1,開玩笑:1.3,轉移話題:.6,陪著:1.1,出手幫忙:-.3},
 hy:{安慰:.9,鼓勵:1.1,嚴厲:-.4,開玩笑:1,轉移話題:.6,陪著:.9,出手幫忙:1.1},he:{安慰:.7,鼓勵:.9,嚴厲:.9,開玩笑:1.2,轉移話題:.4,陪著:.8,出手幫忙:.7},
 hr:{安慰:1.2,鼓勵:1.3,嚴厲:-.7,開玩笑:.6,轉移話題:.3,陪著:.9,出手幫忙:1}};
const STYLES=Object.keys(PREF.ys);
const STAGES=["戒備","信任","夥伴","心動","戀人","親密","多人親密"];
const PERIODS=["練習生期","出道與上升期","巔峰期","轉型期"];
const PLACES={practice:"練習室",dorm:"宿舍",studio:"錄音室",office:"辦公室",styling:"造型室",out:"外面走走",phone:"手機"};
const SLOTS=["清晨","上午","下午","晚上","深夜"];
const TYPES={
 long:{n:"長對話",kind:"single",len:"8~10 個來回(玩家要做 8~10 次選擇),至少兩層分支,不同回應走向不同內容;用錯方式可能提早結束",places:["practice","dorm","studio","office","out","styling"],target:24,batch:2},
 encounter:{n:"撞見",kind:"single",len:"1~3 個來回",places:["practice","dorm","studio","out","styling"],target:30,batch:5},
 practice:{n:"練習中",kind:"single",len:"1~3 個來回",places:["practice","studio"],target:30,batch:5},
 chat:{n:"閒聊",kind:"single",len:"2~3 個來回",places:["office","dorm","practice","styling"],target:30,batch:5},
 request:{n:"請求",kind:"single",len:"1~3 個來回",places:["office","dorm","practice","styling"],target:30,batch:5},
 friction:{n:"小摩擦",kind:"single",len:"1~3 個來回,另一位成員一起出現",places:["practice","dorm","styling"],target:30,batch:5},
 surprise:{n:"驚喜",kind:"single",len:"1~3 個來回",places:["dorm","office","practice","styling"],target:30,batch:5},
 worry:{n:"心事",kind:"single",len:"2~4 個來回,她說出一點點真心話",places:["out","dorm","practice"],target:30,batch:5},
 social:{n:"社群",kind:"single",len:"1~2 個來回,她的貼文、直播或粉絲通訊與粉絲反應(依時期:2016 年直播平台 Spotlight Live 剛起步,2020 年後有粉絲通訊 App)",places:["phone"],target:30,batch:5},
 msg:{n:"訊息",kind:"single",len:"1~3 個來回的手機訊息",places:["phone"],target:44,batch:6},
 topic:{n:"再聊一下",kind:"single",len:"2~3 個來回的日常話題,接在其他對話後面",places:["practice","dorm","office","studio","out","styling"],target:20,batch:4},
 between:{n:"成員之間",kind:"pair",len:"2~4 個來回,主要是成員之間對話,代表在旁邊,最後才有選項",places:["practice","dorm","studio","styling"],target:40,batch:4},
 group:{n:"群組聊天",kind:"pair",len:"團體聊天室裡多人的訊息,1~2 次選擇",places:["phone"],target:30,batch:4},
 pairlong:{n:"雙人長對話",kind:"pair",len:"8~10 個來回(玩家要做 8~10 次選擇),兩位成員和代表一起,至少兩層分支,成員之間也會互相回應",places:["practice","dorm","studio","out","styling"],target:20,batch:2},
 away:{n:"你不在場時",kind:"pair",len:"一段兩三句的旁白,描述代表不在時發生的事,沒有選項",places:["practice","dorm","studio","styling"],target:30,batch:6}};
const PAIRS=[];for(let i=0;i<MB.length;i++)for(let j=i+1;j<MB.length;j++)PAIRS.push(MB[i].id+"-"+MB[j].id);PAIRS.push("all");
const pairName=p=>p==="all"?"全團":p.split("-").map(x=>mb(x).n).join("×");
const SINGLE_TYPES=Object.keys(TYPES).filter(k=>TYPES[k].kind==="single"), PAIR_TYPES=Object.keys(TYPES).filter(k=>TYPES[k].kind==="pair");
/* 2026-11-25(⑦ K-25):「雙人長對話」沒有全團版(全團的長篇是事件與長對話),進度表和缺口摘要不列這一格(以前顯示 0/100,把整體進度拉低) */
const noCell=(k,p)=>k==="pairlong"&&p==="all";
/* ---------- 劇本工坊 v3(2026-10-26):近況片段(出場條件 req)與事件劇本(ev);台詞裡的 {變數} 在遊戲裡換成真正的名稱 ---------- */
TYPES.situ={n:"近況",kind:"situ",len:"1~3 個來回,她跟代表聊最近發生的事",places:["practice","dorm","office","studio","out","styling"],target:3,batch:3};
TYPES.event={n:"事件",kind:"event",len:"依事件說明",places:["practice","dorm","office","studio"],target:6,batch:3};
const VARS_ALL=["最新主打","演唱會","場館","一位節目","一位歌曲"];
/* v3 ③:連續劇情(2~4 段、跨好幾天,前一段看過、隔一天以上才出下一段)、舞台指示(換背景、進場、離場、音效標記)、選項影響成員之間的默契 */
TYPES.arc={n:"連續劇情",kind:"arc",len:"分成 2~4 段、跨好幾天的連續劇情;每段 2~3 個來回",places:["practice","dorm","studio","office","out","styling"],target:1,batch:1};
const DIR_BG={practice:"練習室",studio:"錄音室",office:"辦公室",styling:"造型室",living:"宿舍客廳",kitchen:"宿舍廚房",river:"漢江",store:"便利商店",van:"保母車",backstage:"後台",
  vocal:"聲樂室",lobby:"製作中心大廳",photo:"攝影棚",roof:"宿舍頂樓",bed_ys:"藝瑟的房間",bed_tr:"泰梨的房間",bed_hy:"日和的房間",bed_he:"夏恩的房間",bed_hr:"河嵐的房間"};   // 2026-10-29 加製作中心、頂樓、五人的房間
const DIR_FX={"cam:close":"特寫","cam:wide":"鏡頭拉回","fx:shake":"輕震","fx:flash":"白光一閃","fx:pause":"沉默停頓","fx:slow":"下一句慢慢說","mood:memory":"回憶","mood:dim":"燈光變暗","mood:off":"恢復"};
const okDir=t=>{ const [k,v]=String(t||"").split(":"); return k==="bg"?!!DIR_BG[v]:(k==="enter"||k==="exit")?!!mb(v):k==="sfx"?/^[a-z_]{2,16}$/.test(v||""):!!DIR_FX[String(t)] };
const SITU={
  after_concert:{n:"演唱會後一週內",vars:["演唱會","場館"],per:["巔峰期","轉型期"],desc:"一週內才在{場館}辦完演唱會〈{演唱會}〉,她還沉浸在那天的餘韻裡:回味某個瞬間、累到全身痠痛、偷看粉絲的心得、捨不得結束。"},
  after_win:{n:"拿下一位後幾天內",vars:["一位節目","一位歌曲"],per:["出道與上升期","巔峰期","轉型期"],desc:"前幾天在《{一位節目}》用〈{一位歌曲}〉拿下一位,她到現在的反應:還不敢相信、偷偷重看影片、想再拿一次、想把功勞分給大家。"},
  promo:{n:"打歌期間",vars:["最新主打"],per:["出道與上升期","巔峰期","轉型期"],desc:"正在打歌〈{最新主打}〉:每天清晨化妝、電視台待機室、行程滿檔、睡眠不足,也有舞台上的小插曲。"},
  pre_comeback:{n:"回歸前兩週",vars:[],per:["出道與上升期","巔峰期","轉型期"],desc:"再兩週就要回歸,新歌練習與拍攝進入最後階段:緊張、期待、體重管理、熬夜。"},
  xmas:{n:"聖誕節前後",vars:[],per:PERIODS,desc:"聖誕節前後:宿舍或公司的聖誕裝飾、交換禮物、年末行程、想跟代表一起過節。"},
  newyear:{n:"跨年前後",vars:[],per:PERIODS,desc:"跨年前後:年末舞台的忙碌、倒數、新年願望、回顧這一年。"}};
const EVENTS={
  concert_backstage:{n:"演唱會結束後的後台",card:false,vars:["演唱會","場館"],desc:"演唱會〈{演唱會}〉剛在{場館}結束,五個人回到後台(花束、汗水、還聽得到粉絲在喊她們的名字),跟代表分享當下的心情。start 節點 5~8 句,每位成員至少一句;最後給代表 2 個選項(代表對她們說的話),每個選項用 reply 寫 1~2 位成員的反應。"},
  concert_rehearsal:{n:"演唱會彩排",card:false,vars:["演唱會","場館"],desc:"演唱會〈{演唱會}〉前的彩排空檔(在{場館}或練習室):有人緊張、有人出小狀況、有人互相打氣,代表來探班。start 節點 4~7 句;給代表 2 個選項,用 reply 寫反應。"},
  first_win:{n:"出道後第一個一位(事件卡)",card:true,vars:["一位節目","一位歌曲"],desc:"代表不在電視台的那天,她們在《{一位節目}》用〈{一位歌曲}〉拿下出道後第一個一位,一回到宿舍就衝過來抱住代表。"},
  debut:{n:"出道日(事件卡)",card:true,vars:["最新主打"],desc:"出道 Showcase 當天,出道曲是〈{最新主打}〉,五個人在後台對代表說的話。"},
  comeback:{n:"回歸日(事件卡)",card:true,vars:["最新主打"],desc:"回歸第一天,新歌是〈{最新主打}〉,五個人對代表說的話。"}};
const v3Label=sn=>sn.ev?EVENTS[sn.ev]?.n||sn.ev:sn.req?SITU[sn.req]?.n||sn.req:"";


/* ---------- 格式檢查 ---------- */
window.__analyse=sn=>analyse(sn);   // 測試用
function analyse(sn){
  const w=[]; const N=sn.nodes||{}; if(!N.start&&!(sn.type==="overhear"&&sn.hear?.length)) return {depth:0,branch:0,warn:["沒有 start 節點"]};
  const ids=new Set(MB.map(m=>m.id));
  for(const [k,n] of Object.entries(N)){
    if(!Array.isArray(n.L)) w.push(`節點 ${k} 沒有台詞`);
    for(const l of n.L||[]) if(l[0]==="@"){ if(!okDir(l[1])) w.push(`節點 ${k} 有不認得的舞台指示 ${l[1]}`) } else if(l[0]!==""&&!ids.has(l[0])) w.push(`節點 ${k} 有不認得的說話者 ${l[0]}`);
    for(const c of n.C||[]){ if(!STYLES.includes(c.s)) w.push(`選項「${(c.t||"").slice(0,10)}」的回應方式不合法`);
      if(c.next&&!N[c.next]) w.push(`選項指向不存在的節點 ${c.next}`);
      if(c.to&&!ids.has(c.to)) w.push(`選項對象 ${c.to} 不存在`);
      if((c.g||0)>4||(c.g||0)<-2) w.push(`選項「${(c.t||"").slice(0,10)}」的影響強度 ${c.g} 超出 -2~4`); }
  }
  // 品質檢查:太長的台詞、解說情緒的套話、整句重複
  const CLICHE=["心裡暖暖的","謝謝你一直陪著我","其實我想說的是","你讓我覺得很溫暖","有你真好","我會一直陪在你身邊"], seenT=new Set();
  for(const [k,n] of Object.entries(N)) for(const l of [...(n.L||[]),...(n.C||[]).flatMap(c=>c.r||[])].filter(l=>l[0]!=="@")){ const t=String(l[1]||"");
    if(t.length>60&&!["diary","weekly","fan","news"].includes(sn.type)) w.push(`節點 ${k} 有一句台詞超過 60 字`);   // 日記、每週整理是一整段文字(60~140 字)
    const cl=CLICHE.find(x=>t.includes(x)); if(cl) w.push(`節點 ${k} 用了套話「${cl}」`);
    if(t.length>6&&seenT.has(t)) w.push(`節點 ${k} 有重複的台詞`); seenT.add(t) }
  const depth=(k,seen)=>{if(seen.has(k)||!N[k])return 0; seen.add(k); let m=0; for(const c of N[k].C||[]) m=Math.max(m,1+(c.next?depth(c.next,new Set(seen)):0)); return m};
  const d=N.start?depth("start",new Set()):0; const branch=Object.values(N).filter(n=>(n.C||[]).filter(c=>c.next).length>=2).length;
  if(sn.type==="long"||sn.type==="pairlong"){ if(d<8) w.push(`最長只有 ${d} 個來回,長對話要 8~10 個`); if(d>11) w.push(`最長 ${d} 個來回,超過 10 個`); if(branch<2) w.push(`只有 ${branch} 個分岔點,長對話至少要 2 個`) }
  if(sn.type==="away"&&(N.start.C||[]).length) w.push("你不在場時的片段不應該有選項");
  if(sn.dupOf) w.push(`和內容庫裡的「${String(sn.dupOf).slice(0,16)}」太像`);
  /* 擬真第一階段(2026-11-09):{mem.ago} 這類記憶細節由遊戲演的時候填;每週整理另外有 {member}、{work} */
  const PUBV=["團名","粉絲名","歌名","專輯","center","kp","hook","收錄2","收錄3","座數","演唱會","場館","觀眾","ago"];
  const okV=v=>VARS_ALL.includes(v)||/^mem\.[A-Za-z][A-Za-z0-9_]{0,15}$/.test(v)||(sn.type==="weekly"&&(v==="member"||v==="work"))||((sn.type==="fan"||sn.type==="news")&&PUBV.includes(v));
  const badV=[...JSON.stringify([sn.sc||"",N]).matchAll(/\{([^{}\s"]{1,20})\}/g)].map(m=>m[1]).find(v=>!okV(v)); if(badV) w.push(`用了不認得的變數 {${badV}}`);
  if(sn.type==="event"&&EVENTS[sn.ev]?.card&&((N.start.C||[]).length||(N.start.L||[]).some(l=>!l[0]))) w.push("事件卡只能有成員台詞,不要旁白與選項");
  if(NEWK.has(sn.type)||sn.type==="event") analyse10(sn,w);   // 改版 1.0 的新種類與里程碑事件
  return {depth:d,branch,warn:w};
}


/* =====================================================================
   改版 1.0 的新內容(2026-10-29):隨口互動 casual、深夜 night、日常活動 act、成員之間 overhear、記得你 recall
   定義在 daily.js(window.DAILY),格式說明《改版1.0_新內容格式.md》;規則和 pack_scripts.py 第三版一致
   ===================================================================== */
const DY=window.DAILY;
const NEWK=new Set(["casual","night","act","overhear","recall","promo","walkin","diary","weekly","fan","news"]);
TYPES.casual={n:"隨口互動",kind:"casual",len:"1~3 句",places:["practice","dorm","studio","office","styling","out"],target:9,batch:6};
TYPES.night={n:"深夜",kind:"night",len:"8~16 句、2~4 個選擇點(訊息 3~8 句)",places:["dorm","out","phone"],target:4,batch:3};
TYPES.act={n:"日常活動",kind:"act",len:"三段、3~5 個選擇點、12~28 句",places:["practice","dorm","studio","office","styling","out"],target:2,batch:2};
TYPES.overhear={n:"成員之間(旁聽)",kind:"overhear",len:"旁聽 4~8 句+加入後 2~3 個選擇點",places:["practice","dorm","studio","styling","out"],target:10,batch:3};   // 1.1 第 1 輪開始自動生產;目標依地點(DAILY.OVH_T)
TYPES.recall={n:"記得你",kind:"later",len:"",places:[],target:0,batch:0};
TYPES.promo={n:"宣傳期",kind:"later",len:"",places:[],target:0,batch:0};
TYPES.walkin={n:"等你處理的狀況",kind:"later",len:"",places:[],target:0,batch:0};   // 擬真第一階段(2026-11-09,⑦ 寫,不自動生產)
TYPES.diary={n:"成員日記",kind:"later",len:"",places:[],target:0,batch:0};
TYPES.weekly={n:"每週整理",kind:"later",len:"",places:[],target:0,batch:0};
TYPES.fan={n:"粉絲站貼文",kind:"later",len:"",places:[],target:0,batch:0};   // 擬真第二批(⑦ 寫):手機粉絲站、新聞的句型
TYPES.news={n:"新聞",kind:"later",len:"",places:[],target:0,batch:0};   // 2.0 第六個大腦:宣傳期劇情(⑦ 寫,不自動生產)
const PROMO_EV={fansign:"簽售會",radio:"深夜廣播",magazine:"雜誌拍攝",variety:"綜藝錄影",comfort_crack:"安慰・高音破了",comfort_slip:"安慰・跳錯"};
const bandTop=b=>DY.rank((DY.BANDS[b]||["戒備"]).slice(-1)[0]);
const hourTxt=h=>Array.isArray(h)?h.map(x=>{ const v=+x, hh=Math.floor(v)%24, mm=Math.round((v-Math.floor(v))*60); return `${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}` }).join("~"):"";
const actOf=sn=>DY.ACTS[sn?.act];
const OPAIRS=DY.PAIRS||PAIRS.filter(p=>p!=="all");
const opairOf=sn=>{ const w=(sn?.pair&&sn.pair!=="all"?String(sn.pair).split("-"):sn?.who||[]).filter(id=>mb(id)); return w.length===2?[...w].sort().join("-"):"" };   // 成員之間:兩人的代號(照字母排)
const kindName10=sn=>sn.type==="act"?(actOf(sn)?.n||sn.act):sn.type==="casual"?(DY.CA[sn.ca]?.n||sn.ca):sn.type==="night"?(DY.NK[sn.nk]?.n||sn.nk):sn.type==="event"&&DY.MILESTONES[sn.ev]?DY.MILESTONES[sn.ev].n:"";
/* 每條路的(選擇點數, 句數):句數含節點台詞與選了之後的反應,不含舞台指示 */
function paths10(N){ const out=[], L=a=>(a||[]).filter(l=>l[0]!=="@").length;
  const go=(k,cp,ln,vis)=>{ if(out.length>2000) return; const n=N[k]; if(!n||vis.has(k)){ out.push([cp,ln]); return } ln+=L(n.L);
    if(!(n.C||[]).length){ out.push([cp,ln]); return } const v2=new Set(vis).add(k);
    for(const c of n.C){ const l2=ln+L(c.r); if(c.next&&N[c.next]) go(c.next,cp+1,l2,v2); else out.push([cp+1,l2]) } };
  if(N?.start) go("start",0,0,new Set()); return out.length?out:[[0,0]] }
function rangeWarn(w,what,ps,cp,ln,minCp,minLn){ const mx=i=>Math.max(...ps.map(p=>p[i])), mn=i=>Math.min(...ps.map(p=>p[i]));
  if(mx(0)<cp[0]||mx(0)>cp[1]) w.push(`${what}:最長的路有 ${mx(0)} 個選擇點(要 ${cp[0]}~${cp[1]})`);
  if(minCp!=null&&mn(0)<minCp) w.push(`${what}:有一條路只有 ${mn(0)} 個選擇點(至少 ${minCp})`);
  if(mx(1)>ln[1]) w.push(`${what}:有一條路有 ${mx(1)} 句(最多 ${ln[1]})`);
  if(mx(1)<ln[0]) w.push(`${what}:最長的路只有 ${mx(1)} 句(要 ${ln[0]}~${ln[1]})`);
  if(minLn!=null&&mn(1)<minLn) w.push(`${what}:有一條路只有 ${mn(1)} 句(至少 ${minLn})`) }
const dirCount=N=>{ let sc=0,fx=0; for(const n of Object.values(N||{})) for(const l of [...(n.L||[]),...(n.C||[]).flatMap(c=>c.r||[])]) if(l[0]==="@"){ if(DIR_FX[String(l[1])]) fx++; else sc++ } return {sc,fx} };
const FLAG_RE=/^(ys|tr|hy|he|hr|grp)[A-Z][A-Za-z0-9]{1,30}$/;
/* 新種類的格式與品質檢查(和 pack_scripts.py 第三版同一套規則) */
function analyse10(sn,w){ const N=sn.nodes||{}, ps=paths10(N), dc=dirCount(N), stR=sn.stage?DY.rank(sn.stage):DY.rank((DY.BANDS[sn.band]||["戒備"])[0]);
  if(["casual","night","act"].includes(sn.type)&&!(sn.band in DY.BANDS)&&!(sn.type==="act"&&sn.member==="all")) w.push("沒有關係段落 band");
  if(sn.stage&&sn.band&&DY.BANDS[sn.band]&&!DY.BANDS[sn.band].includes(sn.stage)) w.push(`stage ${sn.stage} 不在 ${sn.band} 段裡`);
  for(const n of Object.values(N)) for(const c of n.C||[]) if(c.set&&!FLAG_RE.test(c.set)) w.push(`旗標 ${c.set} 要用成員代號開頭的駝峰`);
  if(NEWK.has(sn.type)&&!["diary","weekly","fan","news"].includes(sn.type)) for(const n of Object.values(N)) for(const l of [...(n.L||[]),...(n.C||[]).flatMap(c=>[[0,c.t],...(c.r||[])])]) if(l[0]!=="@"&&String(l[1]||"").length>45){ w.push("有一句超過 45 字"); break }
  if(sn.type==="promo"){ if(!PROMO_EV[sn.ev]) w.push(`宣傳期的 ev ${sn.ev||"(空白)"} 不對`); if(sn.period==="練習生期") w.push("宣傳期劇情不能標練習生期");
    if(String(sn.ev).startsWith("comfort_")&&!(sn.member in Object.fromEntries(MB.map(m=>[m.id,1])))) w.push("安慰要寫是哪一位(member)") }
  if(sn.type==="casual"){ const L=N.start?.L||[];
    if(L.length<1||L.length>3) w.push(`隨口互動要 1~3 句(現在 ${L.length})`);
    if(L.filter(l=>l[0]==="").length>1) w.push("隨口互動的旁白最多 1 句");
    if(L.some(l=>l[0]==="@")||(N.start?.C||[]).length||Object.keys(N).length>1) w.push("隨口互動只有台詞,不能有選項或舞台指示");
    if(!L.some(l=>l[0]===sn.member)) w.push("她至少要說 1 句");
    const ca=DY.CA[sn.ca]; if(!ca) w.push(`不認得的動作 ${sn.ca}`); else if(stR<DY.rank(ca.gate)) w.push(`${ca.n}要${ca.gate}以上`);
    if(!["me","her"].includes(sn.by)) w.push("by 要是 me 或 her") }
  else if(sn.type==="night"){ if(!DY.NK[sn.nk]) w.push(`不認得的深夜種類 ${sn.nk}`);
    if(sn.hour&&+sn.hour[0]<23) w.push("深夜的時間要在 23 點以後");
    if(sn.nk==="msg"){ rangeWarn(w,"深夜訊息",ps,[1,2],[3,8]); if(Object.values(N).some(n=>(n.L||[]).some(l=>l[0]===""))) w.push("訊息不能有旁白"); if(dc.sc+dc.fx) w.push("訊息不能有舞台指示") }
    else { rangeWarn(w,"深夜",ps,[2,4],[8,16],1); if(dc.fx>1) w.push("深夜的演出指令最多 1 個"); if(dc.sc>2) w.push("深夜的換場景、進退場最多 2 個") } }
  else if(sn.type==="act"){ const a=actOf(sn); if(!a) w.push(`不認得的活動 ${sn.act}`);
    else { if(a.who&&sn.member!==a.who) w.push(`${a.n}是${mb(a.who).n}的專屬活動`);
      if(sn.band&&!DY.actBands(sn.act).includes(sn.band)) w.push(`${a.n}要${a.gate}以上,${sn.band} 段不用寫`);
      if(sn.room&&!a.rooms.includes(sn.room)) w.push(`${a.n}的地點是 ${a.rooms.map(r=>DY.ROOM_N[r]).join("、")}`);
      if(a.who&&!Object.values(N).some(n=>(n.C||[]).some(c=>c.set))) w.push("專屬活動每版至少要設一個旗標") }
    if(!String(sn.memo||"").trim()) w.push("活動要寫 memo(一句紀錄)"); else if(String(sn.memo).length>40) w.push("memo 超過 40 字");
    if((N.start?.C||[]).some(c=>!c.next||!N[c.next])) w.push("活動第一個節點的選項都要接下去");
    rangeWarn(w,"活動",ps,[3,5],[12,28],2,12); if(dc.fx>2) w.push("活動的演出指令最多 2 個"); if(dc.sc>3) w.push("活動的換場景、進退場最多 3 個") }
  else if(sn.type==="event"&&DY.MILESTONES[sn.ev]){ const ms=DY.MILESTONES[sn.ev];
    if(ms.card){ if(Object.keys(N).length>1||(N.start?.C||[]).length||(N.start?.L||[]).some(l=>!l[0])) w.push("事件卡只能有成員台詞,不要旁白與選項") }
    else rangeWarn(w,"里程碑事件",ps,[2,4],[8,30],1) }
  else if(sn.type==="overhear"){ const pr=opairOf(sn).split("-"), H=sn.hear||[], ml=H.filter(l=>l[0]&&l[0]!=="@");
    if(pr.length!==2) w.push("成員之間要寫兩位成員(pair,例如 he-hr)");
    if(ml.length<4||ml.length>8) w.push(`旁聽的部分要 4~8 句成員台詞(現在 ${ml.length})`);
    if(H.filter(l=>l[0]==="").length>1) w.push("旁聽的部分旁白最多 1 句");
    if(H.some(l=>l[0]==="@")) w.push("旁聽的部分不能有舞台指示");
    if(ml.some(l=>!pr.includes(l[0]))) w.push("旁聽的部分只有這兩個人說話");
    if(H.some(l=>String(l[1]||"").length>45)) w.push("旁聽有一句超過 45 字");
    if(!N.start) w.push("沒有加入之後的部分(join)");
    else { rangeWarn(w,"加入之後",ps,[2,3],[4,16]);
      for(const n of Object.values(N)) for(const c of n.C||[]){ if(c.to&&!pr.includes(c.to)) w.push(`選項對象 ${mb(c.to)?.n||c.to} 不在這兩人裡`); if(c.heart) w.push("成員之間不用 heart") } }
    if(sn.room&&!Object.values(DY.OVH_GRP).some(g=>g.rooms.includes(sn.room))) w.push(`成員之間不能在${DY.ROOM_N[sn.room]||sn.room}`) }
  if(sn.room&&DY.ROOM_LATER.includes(sn.room)) w.push(`${DY.ROOM_N[sn.room]}的背景 1.1 才有`) }

const AK="kpopScripts.auto";
let A={rpm:4,day:200,autoAccept:true,fallback:true}; try{A={...A,...JSON.parse(localStorage.getItem(AK)||"{}")}}catch(e){window.logErr?.("scripts",e)}
/* 各關係階段在各時期的比例(戒備多在早期,戀人多在後期) */
const PW={戒備:[.6,.3,.1,0],信任:[.4,.35,.15,.1],夥伴:[.2,.3,.3,.2],心動:[.1,.3,.35,.25],戀人:[0,.25,.4,.35],親密:[0,.15,.35,.35],多人親密:[0,.05,.25,.3],pair:[.3,.25,.25,.2]};
/* 下一個要補的格子(2026-10-27 改):以前照時期順序,練習生期全部補完才輪到出道後,而且同一時期先補低的關係階段,
   結果內容庫幾乎都是練習生期的戒備與信任。現在每一格算「缺多少(缺的比例)× 急迫度」,挑分數最高的:
   急迫度看玩家進度——目前的時期 1、下一個時期 0.8、更後面 0.45、已經過去 0.1;成員目前的關係階段 1、下一階段 0.9、再後面 0.35、已經過去 0.15。
   所以會先補玩家很快會用到的(下一個關係階段、出道後),同時其他格子也會輪到。事件仍然最優先。 */
const textOf=sn=>[...(sn.hear||[]),...Object.values(sn.nodes||{}).flatMap(n=>[...(n.L||[]),...(n.C||[]).flatMap(c=>[[0,c.t],...(c.r||[])])])].filter(l=>l[0]!=="@").map(l=>l[1]).join("").replace(/[\s,。!?、…「」『』~—,.!?]/g,"");

/* ---------- 在遊戲裡的資料:所有片段(含待審),與雲端 users/{uid}/scripts 同步 ---------- */
let items=[];
const lib=()=>items.filter(x=>x.status==="ok"||x.status==="auto");
const reviewQ_=()=>items.filter(x=>x.status==="review");
function cellKey(sn){return sn.type+"|"+(TYPES[sn.type]?.kind==="pair"?sn.pair:sn.member)+"|"+(TYPES[sn.type]?.kind==="pair"?"":sn.stage)}
const EXPRS=["neutral","smile","laugh","sad","angry","shy","tired","surprise","pout","moved","serious","wink"];
function cleanExpr(nodes){ for(const n of Object.values(nodes||{})){ for(const l of n.L||[]) if(l.length>2&&!EXPRS.includes(l[2])) l.length=2;
  for(const c of n.C||[]) for(const l of c.r||[]) if(l.length>2&&!EXPRS.includes(l[2])) l.length=2 } return nodes }
async function persist(){ const o={}; for(const x of items) o[x.code]=x; await IDB.set("scriptsAll",o) }
/* 遊戲玩的時候用的精簡內容庫(2026-10-29 加上改版 1.0 的欄位) */
const SLIM_S=["type","member","pair","stage","period","room","wx","ev","req","arc","at","sc","band","act","ca","by","nk","season","state","memo","sick"];   // sick:照顧她只在累倒(fever)或感冒(cold)那天演(1.1 第 3 輪第 2 包)
function slimSn(sn){ const o={code:sn.code}; for(const f of SLIM_S) o[f]=sn[f]||""; o.part=+sn.part||0; o.parts=+sn.parts||0; o.sl=sn.sl||[]; o.who=sn.who||[]; o.w=+sn.w||3; o.cd=+sn.cd||4; o.nodes=sn.nodes||{};
  for(const f of ["ver","hour","date","hear","need","wait"]) if(sn[f]!=null&&sn[f]!=="") o[f]=sn[f]; return o }
window.slimSnip=slimSn;
function toGame(sn){ if(sn.status==="ok"||sn.status==="auto") SCRIPTS[sn.code]=slimSn(sn); else delete SCRIPTS[sn.code]; window.scriptsRev=(window.scriptsRev||0)+1 }   // 1.1 第 3 輪第 2 包:內容庫變了(act.js 的活動索引要重建)
/* 2026-11-25(⑦ 健檢 K-12、K-13):收進內容庫前,簡體字與幾個大陸用語換成台灣的寫法。
   只換一定不會換錯的字(不用整段簡轉繁:「不准」會被改成「不準」、「只有」改成「隻有」);有假名的句子(日和的日文)不動 */
const ZH_PAIR=[["什么","什麼"],["怎么","怎麼"],["这么","這麼"],["那么","那麼"],["多么","多麼"],["手里","手裡"],["嘴里","嘴裡"],["眼里","眼裡"],["心里","心裡"],["退后","退後"],["以后","以後"],["然后","然後"],
  ["嗓子","喉嚨"],["空調","冷氣"],["外賣","外送"],["夜宵","宵夜"],["屏幕","螢幕"],["反饋","回饋"]];
const ZH_FIX={"着":"著","麽":"麼","裏":"裡","这":"這","会":"會","时":"時","来":"來","说":"說","习":"習","练":"練","顺":"順","两":"兩","办":"辦","见":"見","额":"額","没":"沒","给":"給","脸":"臉","翘":"翹","装":"裝",
  "编":"編","温":"溫","刚":"剛","够":"夠","诶":"欸","词":"詞","闻":"聞","围":"圍","结":"結","传":"傳","剥":"剝","个":"個","点":"點","气":"氣","盘":"盤"};
const ZH_RE=new RegExp("["+Object.keys(ZH_FIX).join("")+"]","g"), KANA=/[\u3040-\u30ff]/;
function fixZh(t){ if(typeof t!=="string"||!t||KANA.test(t)) return t; let o=t; for(const [a,b] of ZH_PAIR) if(o.includes(a)) o=o.split(a).join(b); return o.replace(ZH_RE,c=>ZH_FIX[c]) }
function fixItemText(it){ let n=0; const f=v=>{ const w=fixZh(v); if(w!==v) n++; return w }, fl=l=>{ if(Array.isArray(l)&&l[0]!=="@"&&typeof l[1]==="string") l[1]=f(l[1]) };
  const walk=N=>{ for(const nd of Object.values(N||{})){ (nd.L||[]).forEach(fl); for(const c of nd.C||[]){ if(typeof c.t==="string") c.t=f(c.t); (c.r||[]).forEach(fl) } } };
  for(const k of ["sc","text","head","memo"]) if(typeof it[k]==="string") it[k]=f(it[k]);
  (it.hear||[]).forEach(fl); (it.lines||[]).forEach(fl); walk(it.nodes); if(it.join?.nodes) walk(it.join.nodes); return n }
async function saveItem(it){ const body={...it,updatedAt:Date.now()}; if(body.nodes) cleanExpr(body.nodes); fixItemText(body);
  const i=items.findIndex(x=>x.code===body.code); if(i>=0) items[i]=body; else items.push(body);
  await persist(); toGame(body); await IDB.set("scripts",SCRIPTS); spPut(body); renderAll() }
async function removeItem(code){ items=items.filter(x=>x.code!==code); await persist(); delete SCRIPTS[code]; window.scriptsRev=(window.scriptsRev||0)+1; await IDB.set("scripts",SCRIPTS);
  const now=Date.now(); await spIdx(); SPI.tomb[code]=now; spSaveSoon(); spPut({code,deleted:true,updatedAt:now}); renderAll() }
/* 一次收很多個:本機一次寫完,雲端在背景逐個上傳(沒登入就排進待上傳區) */
let BULK=false;
async function okMany(list,label){
  if(BULK||!list.length) return; BULK=true; const now=Date.now(), idx=new Map(items.map((x,i)=>[x.code,i])), done=[];
  for(const sn of list){ const body={...sn,status:"ok",updatedAt:now}; if(body.nodes) cleanExpr(body.nodes); fixItemText(body);
    const i=idx.get(body.code); if(i===undefined) continue; items[i]=body; toGame(body); done.push(body) }
  await persist(); await IDB.set("scripts",SCRIPTS); BULK=false; renderAll(); toast2(`${label} ${done.length} 個,正在同步到雲端…`);
  let off=0; for(const b of done){ try{ if(!(await spPut(b))) off++ }catch(e){off++} }
  toast2(`${label} ${done.length} 個`+(off?`(${off} 個還沒同步,登入後會自動上傳)`:",已同步到雲端"));
}
/* =====================================================================
   劇情打包同步(2026-10-29,改版 1.0 第 1 輪)
   以前每段一個雲端文件(scripts/{code}):新裝置第一次同步要讀上萬次(Firestore 免費額度每天讀取 5 萬次),而且遊戲與製作者模式各讀一遍。
   現在:scriptpacks/{p0001…}(每包約 600 KB、好幾百段)+ scripts2/{code}(新寫的散件;累積 150 個或放超過 3 天就併進包裡、刪掉散件)。
   新裝置第一次同步:meta 1 次 + 包數(約 20~40 次)+ 散件(最多約 150 次)。遊戲用的內容庫(SCRIPTS)也從這裡來,不再另外讀一遍。
   合併一律「每段比 updatedAt,新的贏」;刪除留墓碑(包裡的 del,90 天後清掉)。寫包時要求雲端還是讀到的那一版(updateTime),
   兩台同時改就重讀、合併再寫。舊的逐段文件(scripts/)保留給舊版封存;新版每次同步增量看一下有沒有還沒更新的裝置寫進去的(有就收進包裡)。
   遷移:網頁版(APK 不做)登入後第一次同步時做一次;先在 meta 掛「遷移中」的鎖(15 分鐘),全部的包寫完才標記完成
   ===================================================================== */
const SP_PCOL="scriptpacks", SP_LCOL="scripts2", SP_META="meta/scriptPacks", SP_CAP=600000, SP_HARD=900000, SP_LOOSE_MAX=150, SP_LOOSE_AGE=3*864e5, SP_TOMB_KEEP=90*864e5;
const SPK={mode:"kpopGame.sp.mode",pc:"kpopGame.sp.packCur",lc:"kpopGame.sp.looseCur",gc:"kpopGame.pull.scriptsAll"};
const spMode=()=>localStorage.getItem(SPK.mode)||"legacy";
const TE=new TextEncoder(), u8=s=>TE.encode(s).length;
const devId=()=>{ let d=localStorage.getItem("kpopGame.devId"); if(!d){ d=Math.random().toString(36).slice(2,10); localStorage.setItem("kpopGame.devId",d) } return d };
const isApk=()=>!!window.Capacitor?.isNativePlatform?.();
let SPI=null, spSaveT=0;
async function spIdx(){ if(!SPI){ SPI=await IDB.get("spIdx")||{} } SPI.packs=SPI.packs||{}; SPI.loose=SPI.loose||{}; SPI.adopt=SPI.adopt||[]; SPI.tomb=SPI.tomb||{}; return SPI }
const spSave=()=>SPI?IDB.set("spIdx",SPI):Promise.resolve();
const spSaveSoon=()=>{ clearTimeout(spSaveT); spSaveT=setTimeout(spSave,1500) };
const isPre=e=>/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED/.test(String(e?.st||"")+String(e?.code||""))||e?.status===409||e?.status===412;
async function spPatch(path,fields,pre){ const t=await syToken(), q=pre?.ut?`?currentDocument.updateTime=${encodeURIComponent(pre.ut)}`:pre?.create?"?currentDocument.exists=false":"";
  return syJSON(syBase()+"/"+path+q,{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({fields})}) }
async function spDelete(path,ut){ const t=await syToken();
  return syJSON(syBase()+"/"+path+(ut?`?currentDocument.updateTime=${encodeURIComponent(ut)}`:""),{method:"DELETE",headers:{Authorization:"Bearer "+t}}) }
const docFields=b=>b.deleted?{json:{stringValue:"{}"},updatedAt:{integerValue:String(Math.round(b.updatedAt||Date.now()))},deleted:{booleanValue:true}}
  :{json:{stringValue:JSON.stringify(b)},updatedAt:{integerValue:String(Math.round(b.updatedAt||Date.now()))},deleted:{booleanValue:false}};
/* 合併進來的片段(每段比 updatedAt),dels 是墓碑 {code: 時間};回傳有變動的代號 */
function spMergeAll(list,dels){ const at=new Map(items.map((x,i)=>[x.code,i])), ch=[];
  for(const it of list){ if(!it?.code) continue; const tb=SPI.tomb[it.code]; if(tb&&tb>=(it.updatedAt||0)) continue;
    const i=at.get(it.code); if(i==null){ at.set(it.code,items.length); items.push(it); ch.push(it.code) } else if((it.updatedAt||0)>(items[i].updatedAt||0)){ items[i]=it; ch.push(it.code) } }
  let rm=false; for(const [code,ts] of Object.entries(dels||{})){ if(!(SPI.tomb[code]>=ts)) SPI.tomb[code]=ts; const i=at.get(code); if(i!=null&&items[i]&&(items[i].updatedAt||0)<=ts){ items[i]=null; ch.push(code); rm=true } }
  if(rm) items=items.filter(Boolean);
  return ch }
const docCode=d=>decodeURIComponent(d.name.split("/").pop());
async function spPullPacks(){ const since=+localStorage.getItem(SPK.pc)||0, rows=await syQuery(SP_PCOL,since); let max=since; const list=[], dels={};
  for(const r of rows){ const d=r.document; if(!d?.fields?.json) continue; const pk=docCode(d), up=+d.fields.updatedAt?.integerValue||0; max=Math.max(max,up);
    if(SPI.packs[pk]?.ut===d.updateTime) continue;   // 重疊的時間裡重讀到沒變的包
    let o; try{ o=JSON.parse(d.fields.json.stringValue) }catch(e){ continue }
    const its=o.items||{}; SPI.packs[pk]={ut:d.updateTime,u:up,codes:Object.keys(its),bytes:u8(d.fields.json.stringValue),del:o.del||{}};
    for(const it of Object.values(its)){ list.push(it); const l=SPI.loose[it.code]; if(l&&l.u<=(it.updatedAt||0)) delete SPI.loose[it.code] }   // 已經併進包的散件不用再管
    for(const [c,ts] of Object.entries(o.del||{})){ dels[c]=Math.max(dels[c]||0,ts); const l=SPI.loose[c]; if(l&&l.u<=ts) delete SPI.loose[c] } }
  localStorage.setItem(SPK.pc,String(max)); return spMergeAll(list,dels) }
async function spPullDocs(col,key,onDoc){ const since=+localStorage.getItem(key)||0, rows=await syQuery(col,since); let max=since; const list=[], dels={};
  for(const r of rows){ const d=r.document; if(!d?.fields) continue; const code=docCode(d), up=+d.fields.updatedAt?.integerValue||0; max=Math.max(max,up); onDoc?.(code,up,d);
    if(d.fields.deleted?.booleanValue){ dels[code]=Math.max(dels[code]||0,up); continue }
    try{ list.push(JSON.parse(d.fields.json.stringValue)) }catch(e){} }
  localStorage.setItem(key,String(max)); return spMergeAll(list,dels) }
const spPullLoose=()=>spPullDocs(SP_LCOL,SPK.lc,(code,up,d)=>{ SPI.loose[code]={u:up,ut:d.updateTime} });
async function spPullLegacy(bridge){ const ch=await spPullDocs("scripts",SPK.gc);
  if(bridge) for(const c of ch) if(!SPI.adopt.includes(c)) SPI.adopt.push(c);   // 還沒更新的裝置寫進舊位置的:下次併包時收進來
  return ch }
/* 寫一段到雲端:打包模式寫散件,舊模式照原本逐段寫;沒登入或失敗就排隊,下次同步再送 */
async function spUp(b){ const f=docFields(b);
  if(spMode()!=="packs"){ if(b.deleted){ await syPatchPath(`scripts/${encodeURIComponent(b.code)}`,f) } else { if(!(await saveDoc("scripts",b))) throw {code:"queued"} } return }
  const r=await spPatch(`${SP_LCOL}/${encodeURIComponent(b.code)}`,f); await spIdx(); SPI.loose[b.code]={u:+f.updatedAt.integerValue,ut:r?.updateTime||""}; spSaveSoon() }
async function spPut(b){ if(!syAuth()||!syCfg()){ await spQueue(b); return false }
  try{ await spUp(b); return true }catch(e){ if(e?.code!=="queued"){ window.logErr?.("劇情上傳",e); await spQueue(b) } return false } }
async function spQueue(b){ const q=await IDB.get("spOut")||{}; q[b.code]=b; await IDB.set("spOut",q) }
/* 待上傳區 → 雲端:一次傳 4 個;傳的時候又排進來的新版本不會被清掉;同時只跑一輪。回傳還沒傳上去的數量 */
let spFl=null;
/* 排隊的這一版比本機(已經和雲端合併過)的舊,或那一段已經在別台刪掉:不送,免得舊的蓋掉新的 */
async function spStale(){ const q=await IDB.get("spOut")||{}, at=new Map(items.map(x=>[x.code,x.updatedAt||0])); let n=0; await spIdx();
  for(const [c,b] of Object.entries(q)){ const u=b.updatedAt||0; if((at.get(c)||0)>u||(!b.deleted&&(SPI.tomb[c]||0)>u)){ delete q[c]; n++ } } if(n) await IDB.set("spOut",q); return n }
function spFlush(prog){ return spFl||(spFl=(async()=>{ await spStale(); const q=await IDB.get("spOut")||{}, ks=Object.keys(q); if(!ks.length||!syAuth()||!syCfg()) return ks.length; let n=0, bad=0; const done=[];
  const save=async()=>{ if(!done.length) return; const d=done.splice(0), now=await IDB.get("spOut")||{}; for(const k of d) if(now[k]?.updatedAt===q[k].updatedAt) delete now[k]; await IDB.set("spOut",now) };
  const one=async()=>{ while(ks.length&&bad<6){ const k=ks.shift(); try{ await spUp(q[k]); done.push(k); bad=0 }catch(e){ if(e?.code==="queued") done.push(k); else { bad++; if(bad===1) window.logErr?.("劇情上傳",e) } } prog?.(++n) } };
  await Promise.all((spMode()==="packs"?[1,2,3,4]:[1]).map(one)); await save(); return Object.keys(await IDB.get("spOut")||{}).length })().finally(()=>{ spFl=null })) }
/* 2026-12-23:一次匯入很多片段(以前每個片段都把整個內容庫重寫一次,718 個在電腦上要三分鐘以上)。
   先整批寫進本機和待上傳區(中途關掉遊戲也不會漏),再在背景上傳 */
async function bulkIn(list){ const now=Date.now(), idx=new Map(items.map((x,i)=>[x.code,i])), q=await IDB.get("spOut")||{}; let n=0;
  for(const it of list){ const i=idx.get(it.code), body={...it,updatedAt:now}; if(body.nodes) cleanExpr(body.nodes); fixItemText(body);
    if(i===undefined){ idx.set(body.code,items.length); items.push(body) } else items[i]=body; toGame(body); q[body.code]=body; n++ }
  await persist(); await IDB.set("scripts",SCRIPTS); await IDB.set("spOut",q); if(OPEN) renderAll(); return n }
async function legacyTombs(){ const t=await IDB.get("scriptsTombs")||[]; if(!t.length) return; const left=[];   // 舊版留下、還沒送出的刪除
  for(const code of t){ try{ await spUp({code,deleted:true,updatedAt:Date.now()}) }catch(e){ left.push(code) } } await IDB.set("scriptsTombs",left) }
async function spMeta(){ const d=await syGet(SP_META); if(!d) return null; let m={}; try{ m=JSON.parse(d.fields.json.stringValue) }catch(e){} return {...m,_ut:d.updateTime} }
/* 把全部片段裝成包(依建立時間排,每包到 600 KB 為止) */
function spPackUp(list,tombs){ const packs=[]; let cur={v:1,items:{},del:{}}, bytes=24;
  for(const it of list){ const b=u8(JSON.stringify(it))+u8(JSON.stringify(it.code))+2;
    if(bytes+b>SP_CAP&&Object.keys(cur.items).length){ packs.push(cur); cur={v:1,items:{},del:{}}; bytes=24 } cur.items[it.code]=it; bytes+=b }
  Object.assign(cur.del,tombs||{}); packs.push(cur); return packs }
async function spWritePack(pk,o,pre){ const json=JSON.stringify(o), up=Date.now();
  const r=await spPatch(`${SP_PCOL}/${pk}`,{json:{stringValue:json},updatedAt:{integerValue:String(up)},n:{integerValue:String(Object.keys(o.items).length)}},pre);
  SPI.packs[pk]={ut:r?.updateTime||"",u:up,codes:Object.keys(o.items),bytes:u8(json),del:o.del||{}}; return up }
const pkName=n=>"p"+String(n).padStart(4,"0");
async function spMigrate(meta){ if(isApk()) return false;   // 手機 App 不做(一次要上傳十幾 MB),等網頁版做
  const now=Date.now(); if(meta?.state==="migrating"&&now-(meta.at||0)<15*60e3&&meta.by!==devId()) return false;
  try{ await spPatch(SP_META,{json:{stringValue:JSON.stringify({state:"migrating",by:devId(),at:now})},updatedAt:{integerValue:String(now)}},meta?{ut:meta._ut}:{create:true}) }
  catch(e){ if(isPre(e)) return false; throw e }
  const list=[...items].sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)||String(a.code).localeCompare(String(b.code)));
  const packs=spPackUp(list,Object.fromEntries(Object.entries(SPI.tomb).filter(([,ts])=>now-ts<SP_TOMB_KEEP))); let maxU=0;
  for(let i=0;i<packs.length;i++){ const pk=pkName(i+1);
    try{ maxU=Math.max(maxU,await spWritePack(pk,packs[i],{create:true})) }
    catch(e){ if(!isPre(e)) throw e; const d=await syGet(`${SP_PCOL}/${pk}`); maxU=Math.max(maxU,await spWritePack(pk,packs[i],d?{ut:d.updateTime}:{create:true})) } }   // 之前沒做完留下的包:覆蓋
  await spPatch(SP_META,{json:{stringValue:JSON.stringify({state:"done",by:devId(),at:now,packs:packs.length})},updatedAt:{integerValue:String(Date.now())}});
  localStorage.setItem(SPK.mode,"packs"); localStorage.setItem(SPK.pc,String(maxU)); localStorage.setItem(SPK.lc,"0"); SPI.adopt=[]; SPI.loose={}; await spSave();
  window.logErr?.("劇情打包",{message:`遷移完成:${list.length} 段裝成 ${packs.length} 包`}); return true }
/* 併包:散件(與舊位置收來的)寫進包裡,寫好再刪散件。回傳 "retry" = 雲端的包被別台改過,要重讀再做 */
async function spCompact(force){ const now=Date.now(), loose=Object.entries(SPI.loose);
  const oldest=loose.reduce((m,[,l])=>Math.min(m,l.u||now),now);
  if(!force&&loose.length<SP_LOOSE_MAX&&now-oldest<SP_LOOSE_AGE&&!SPI.adopt.length) return 0;
  const codes=[...new Set([...loose.map(([c])=>c),...SPI.adopt])]; if(!codes.length) return 0;
  const byCode=new Map(items.map(x=>[x.code,x])), where={}; for(const [pk,p] of Object.entries(SPI.packs)) for(const c of p.codes) where[c]=pk;
  const pks=Object.keys(SPI.packs).sort(); let open=pks[pks.length-1]||pkName(1), nextN=pks.length?+pks[pks.length-1].slice(1)+1:2, openBytes=SPI.packs[open]?.bytes||24;
  const draft={}, isNew={};
  const D=pk=>{ if(draft[pk]) return draft[pk]; const p=SPI.packs[pk], o={v:1,items:{},del:{}};
    for(const [c,ts] of Object.entries(p?.del||{})) if(now-ts<SP_TOMB_KEEP) o.del[c]=ts;
    for(const c of p?.codes||[]){ const it=byCode.get(c); if(it) o.items[c]=it; else if(SPI.tomb[c]) o.del[c]=SPI.tomb[c]; else throw {code:"spMissing",message:`本機少了 ${c},先不併包`} }   // 安全:不會因為本機少了什麼就把雲端的弄丟
    if(!p) isNew[pk]=1; return draft[pk]=o };
  for(const c of codes){ const it=byCode.get(c), tb=SPI.tomb[c];
    if(it){ if(where[c]) D(where[c]).items[c]=it;
      else { const b=u8(JSON.stringify(it))+u8(c)+4; if(openBytes+b>SP_CAP&&Object.keys(D(open).items).length){ open=pkName(nextN++); openBytes=24 } D(open).items[c]=it; openBytes+=b } }
    else if(tb){ if(where[c]){ delete D(where[c]).items[c]; D(where[c]).del[c]=tb } else D(open).del[c]=tb } }
  // 改過的舊段把包撐太大(很少見):把這次的段移到新的包
  for(const pk of Object.keys(draft)){ if(u8(JSON.stringify(draft[pk]))<=SP_HARD) continue;
    const mv=codes.filter(c=>draft[pk].items[c]); const np=pkName(nextN++); for(const c of mv){ D(np).items[c]=draft[pk].items[c]; delete draft[pk].items[c] } }
  for(const pk of Object.keys(draft).sort()){ try{ await spWritePack(pk,draft[pk],isNew[pk]?{create:true}:{ut:SPI.packs[pk].ut}) }catch(e){ if(isPre(e)) return "retry"; throw e } }
  let del=0; for(const c of codes){ const l=SPI.loose[c]; if(!l) continue;
    try{ await spDelete(`${SP_LCOL}/${encodeURIComponent(c)}`,l.ut||""); delete SPI.loose[c]; del++ }
    catch(e){ if(e?.status===404||e?.st==="NOT_FOUND"){ delete SPI.loose[c] } else if(!isPre(e)) window.logErr?.("刪除散件",e) } }   // 刪之前被別台改過:留著,下次再併
  SPI.adopt=SPI.adopt.filter(c=>!codes.includes(c));
  for(const [c,ts] of Object.entries(SPI.tomb)) if(now-ts>SP_TOMB_KEEP) delete SPI.tomb[c];
  return codes.length }
async function applyChanges(ch){ if(!ch.length) return; const map=new Map(items.map(x=>[x.code,x]));
  for(const c of new Set(ch)){ const it=map.get(c); if(it) toGame(it); else delete SCRIPTS[c] } window.scriptsRev=(window.scriptsRev||0)+1;
  await persist(); await IDB.set("scripts",SCRIPTS); if(OPEN) renderAll() }
async function spPullMain(){ if(!syAuth()||!syCfg()) return 0; await itemsReady; await spIdx();
  const send=async()=>{ await fixOnce(true); await spFlush(); await legacyTombs() };   // 2026-12-23:先把雲端讀完、合併好,才送這台的東西,舊裝置不會先把雲端的新版本蓋掉
  let mode=spMode(); const ch=[];
  if(mode!=="packs"){ const m=await spMeta();
    if(m?.state==="done"){ localStorage.setItem(SPK.mode,"packs"); mode="packs"; if((+localStorage.getItem(SPK.gc)||0)<m.at) localStorage.setItem(SPK.gc,String(m.at)) }   // 別台已經遷移好:舊位置只看遷移之後的
    else { ch.push(...await spPullLegacy(false)); await applyChanges(ch);
      if(items.length&&await spMigrate(m).catch(e=>{ window.logErr?.("劇情打包遷移",e); return false })){ await send(); await spSave(); return new Set(ch).size } } }   // 剛遷移完:全部都在本機了,這次不用再讀
  if(mode==="packs"){ ch.push(...await spPullPacks(),...await spPullLoose(),...await spPullLegacy(true)); await applyChanges(ch); await spSave(); await send();
    try{ let r=await spCompact(); if(r==="retry"){ const c2=[...await spPullPacks(),...await spPullLoose()]; ch.push(...c2); await applyChanges(c2); r=await spCompact(true) } }
    catch(e){ window.logErr?.("劇情併包",e) } }
  else await send();
  await spSave(); return new Set(ch).size }
let PULLING=null;
window.scriptsPull=()=>PULLING||(PULLING=spPullMain().finally(()=>{ PULLING=null }));
/* 雲端用量用:劇情佔多少 */
window.scriptsUsage=async()=>{ await itemsReady; await spIdx(); const packs=Object.values(SPI.packs), byCode=new Map(items.map(x=>[x.code,x]));
  const looseB=Object.keys(SPI.loose).reduce((s,c)=>s+(byCode.get(c)?u8(JSON.stringify(byCode.get(c))):60)+120,0);
  const legacyB=items.reduce((s,x)=>s+u8(JSON.stringify(x))+120,0);
  return {mode:spMode(),items:items.length,packs:packs.length,packBytes:packs.reduce((s,p)=>s+(p.bytes||0)+200,0),loose:Object.keys(SPI.loose).length,looseBytes:looseB,legacyBytes:legacyB} };
window.scriptsRemove=code=>removeItem(code);
window.__textFix={fixZh:t=>fixZh(t),item:it=>{ const b=JSON.parse(JSON.stringify(it)); const n=fixItemText(b); return {n,b} }};   // 測試用(2026-11-25)
window.scriptsCompactNow=async()=>{ if(spMode()!=="packs") return 0; await spIdx(); let r=await spCompact(true); if(r==="retry"){ await applyChanges([...await spPullPacks(),...await spPullLoose()]); r=await spCompact(true) } await spSave(); return r };
/* 匯入連結(#import)送來的劇本:直接收進本機(待審馬上看得到),雲端照上面的方式寫 */
window.scriptsImport=async list=>{ await itemsReady; const n=await bulkIn(list.filter(it=>it?.code).map(it=>({...it,status:it.status||"review"}))); return {n,off:await spFlush()} };


/* =====================================================================
   畫面:製作者模式(編輯部的稿紙桌)
   ===================================================================== */
let OPEN=false, tab="lib";
let fM="",fT="",fS="",fQ="";
function shell(){
  if($("#makerFac")) return;
  const el=document.createElement("section"); el.id="makerFac"; el.className="fac-wrap th-writer hide";
  el.innerHTML=`<div class="fac-bg"></div><div class="fac-veil"></div>
    <header class="fac-head"><div class="fac-title"><small>PRODUCER MODE ・ SCRIPTS</small><b>製作者模式</b></div>
      <nav class="fac-tabs" id="mkTabs"></nav><button class="fac-close" id="mkClose">回到遊戲</button></header>
    <div class="fac-body" id="mkBody"></div><div class="mk-dlg hide" id="mkDlg"></div>`;
  $("#stage").appendChild(el); $("#mkClose").onclick=close;
}
async function open(){ shell(); await itemsReady; OPEN=true; setPause("maker",true);
  $("#makerFac").querySelector(".fac-bg").style.backgroundImage=`url(assets/bg/office_night.webp)`; renderAll();
  window.facShow?facShow($("#makerFac"),"assets/bg/office_night.webp"):$("#makerFac").classList.remove("hide") }   // 內容排好、背景解好才淡入
function close(){ $("#makerFac").classList.add("hide"); setPause("maker",false); OPEN=false }
window.openMaker=open;
const TABS=[["review","待審"],["lib","內容庫"],["cover","覆蓋率"],["key","金鑰"],["try","試玩存檔"]];
function renderAll(){ if(!OPEN) return;
  $("#mkTabs").innerHTML=TABS.map(([k,n])=>`<button data-mt="${k}" aria-selected="${k===tab}">${n}${k==="review"&&reviewQ_().length?`<i>${reviewQ_().length}</i>`:""}</button>`).join("");
  $("#mkTabs").querySelectorAll("[data-mt]").forEach(b=>b.onclick=()=>{tab=b.dataset.mt;renderAll()});
  const L=lib(); const stats=`<div class="mstats"><span><b>${L.length}</b>內容庫</span><span><b>${L.filter(x=>x.status==="auto").length}</b>未審</span><span><b>${reviewQ_().length}</b>待審</span><span><b>${L.filter(x=>x.type==="long"||x.type==="pairlong").length}</b>長對話</span>${apiKey()?"":`<span class="warn">還沒設定 Gemini 金鑰(造型的委託設計要用)</span>`}</div>`;
  const B=$("#mkBody"); B.innerHTML=stats+(tab==="review"?reviewHTML():tab==="lib"?libHTML():tab==="cover"?coverHTML():tab==="try"?tryHTML():keyHTML());
  bind(B);
}
/* 手動產生 */
/* 卡片與對話樹 */
function treeHTML(sn){ const N=sn.nodes||{}; const order=["start",...Object.keys(N).filter(k=>k!=="start")];
  const ln=(l,cls="")=>l[0]==="@"?(DIR_FX[String(l[1])]?`<div class="tln dir">〔演出:${esc(DIR_FX[String(l[1])])}〕</div>`:`<div class="tln dir">〔${esc({bg:"換場景",enter:"進場",exit:"離場",sfx:"音效"}[String(l[1]).split(":")[0]]||"指示")}:${esc(DIR_BG[String(l[1]).split(":")[1]]||mb(String(l[1]).split(":")[1])?.n||String(l[1]).split(":")[1])}〕</div>`):`<div class="tln ${cls}"><b style="color:${mb(l[0])?.c||"inherit"}">${esc(mb(l[0])?.n||l[0])}</b>${esc(l[1])}${l[2]?`<i class="ex">${{neutral:"平常",smile:"微笑",laugh:"大笑",sad:"難過",angry:"生氣",shy:"害羞",tired:"累",surprise:"驚訝",pout:"嘟嘴",moved:"感動",serious:"認真",wink:"眨眼"}[l[2]]||""}</i>`:""}</div>`;
  return (sn.hear?.length?`<div class="tnode"><div class="tk">旁聽</div>${sn.hear.map(l=>ln(l)).join("")}</div>`:"")+order.filter(k=>N[k]).map(k=>{const n=N[k]; return `<div class="tnode"><div class="tk">${k==="start"?(sn.hear?.length?"加入之後":"開始"):esc(k)}</div>${(n.L||[]).map(l=>ln(l)).join("")}
    ${(n.C||[]).map(c=>`<div class="topt"><span class="sty">${esc(c.s)}${c.to&&mb(c.to)?"→"+mb(c.to).n:""}・${c.g>0?"+":""}${c.g||0}${c.heart?"・心動+"+c.heart:""}${c.set?"・旗標 "+esc(c.set):""}${c.bw?`・${mb(c.to)?.n||""}×${mb(c.bw)?.n||""} 默契${c.bv>0?"+":""}${c.bv}`:""}</span>${esc(c.t)}
      ${c.next?`<span class="nx">→ ${esc(c.next)}</span>`:(c.r||[]).map(l=>ln(l,"r")).join("")||`<span class="nx">結束</span>`}</div>`).join("")}</div>`}).join("") }
function cardHTML(sn,mode){ const a=analyse(sn), who=sn.pair?pairName(sn.pair):mb(sn.member)?.n;
  return `<div class="mcardx" data-code="${esc(sn.code)}"><div class="mch"><div><b>${esc(TYPES[sn.type]?.n||sn.type)}${kindName10(sn)?"・"+esc(kindName10(sn)):""}${sn.band?"・"+sn.band+" 段":""}${sn.ver?"・第 "+sn.ver+" 版":""}${sn.by?(sn.by==="her"?"・她主動":"・你主動"):""}${sn.arc?`(第 ${sn.part}/${sn.parts} 段)`:""}${v3Label(sn)&&!kindName10(sn)?"・"+esc(v3Label(sn)):""}${sn.score!=null?`・評分 ${sn.score}`:""}・${esc(who||(sn.type==="event"?"全團":""))}${sn.stage?"・"+esc(sn.stage):""}${sn.period?"・"+esc(sn.period):""}</b>
    <small>${esc(DY.ROOM_N[sn.room]||PLACES[sn.at]||sn.at)}・${sn.hour?hourTxt(sn.hour):(sn.sl||[]).map(x=>SLOTS[x]).join("、")}${sn.state?"・"+(DY.STATES[sn.state]||sn.state):""}${sn.season?"・"+sn.season:""}${sn.wx?"・"+({clear:"晴",rain:"雨",snow:"雪"}[sn.wx]||sn.wx):""}・最長 ${a.depth} 個來回・${a.branch} 個分岔點</small></div>
    <span class="vs ${a.warn.length?"bad":"ok"}">${a.warn.length?"有 "+a.warn.length+" 個提醒":(sn.status==="auto"?"未審・格式通過":"格式通過")}</span></div>
    ${sn.sc?`<p class="mscene">${esc(sn.sc)}</p>`:""}${sn.memo?`<p class="mnote">紀錄:${esc(sn.memo)}</p>`:""}${sn.holdWhy?`<p class="mnote">停用原因:${esc(sn.holdWhy)}(修好再收入)</p>`:""}${a.warn.length?`<ul class="mwarn">${a.warn.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
    <details ${mode==="review"?"open":""}><summary>展開對話樹</summary><div class="tree">${treeHTML(sn)}</div></details>
    <div class="mrow">${mode==="review"?`<button class="mbtn pri" data-ok>收入內容庫</button>`:(sn.status==="auto"?`<button class="mbtn pri" data-ok>標為審過</button>`:"")}
      <button class="mbtn" data-play>試玩</button><button class="mbtn" data-edit>編輯</button><button class="mbtn ghost" data-drop>${mode==="review"?"丟掉":"刪除"}</button></div></div>` }
function reviewHTML(){ const Q=reviewQ_(), pass=Q.filter(x=>!analyse(x).warn.length).length, bad=Q.length-pass;
  return `<div class="mrow" style="justify-content:space-between"><p class="mnote">每個片段都可以展開對話樹、試玩、編輯;確認後才會收進內容庫,遊戲才會抽到。${pass&&bad?`有提醒的 ${bad} 個不會一起收入(格式有問題,遊戲可能播不完),請個別編輯或丟掉。`:""}</p>${pass?`<button class="mbtn pri" id="okAll" ${BULK?"disabled":""}>一鍵通過:格式通過的 ${pass} 個全部收入</button>`:""}</div>
    ${Q.length?Q.slice(0,30).map(sn=>cardHTML(sn,"review")).join("")+(Q.length>30?`<p class="mnote">還有 ${Q.length-30} 個,先處理上面的。</p>`:""):`<p class="mempty">還沒有待審的片段。</p>`}` }
let LIBLIST=[];

function libIO(){ return `<div class="mrow"><button class="mbtn" id="mkExport">匯出全部片段(JSON)</button><button class="mbtn" id="mkImport">匯入修訂後的片段</button><input type="file" id="mkImportF" accept=".json,application/json" hidden><span class="mnote">匯出請用電腦版;修訂好的檔案匯入後會覆蓋同代號的片段並同步到雲端。</span></div>` }
/* 全庫檢查(參考 dialogue-systems 技能「走過每一條分支」):格式檢查之外,再找走不到的節點、繞不出去的節點、缺段的連續劇情 */
function walkIssues(sn){ const N=sn.nodes||{}, keys=Object.keys(N), out=[]; if(!N.start) return ["沒有 start 節點"];
  const seen=new Set(), q=["start"]; while(q.length){ const k=q.shift(); if(seen.has(k)||!N[k]) continue; seen.add(k); for(const c of N[k].C||[]) if(c.next) q.push(c.next) }
  const un=keys.filter(k=>!seen.has(k)); if(un.length) out.push(`走不到的節點:${un.join("、")}`);
  const ok=new Set(keys.filter(k=>!(N[k].C||[]).length||(N[k].C||[]).some(c=>!c.next||!N[c.next]))); let ch=true;
  while(ch){ ch=false; for(const k of keys) if(!ok.has(k)&&(N[k].C||[]).some(c=>ok.has(c.next))){ ok.add(k); ch=true } }
  const loop=[...seen].filter(k=>!ok.has(k)); if(loop.length) out.push(`繞不出去的節點(永遠走不到結尾):${loop.join("、")}`);
  return out }
let CHK=null, TLC=null;
/* 時間線檢查(2026-10-29 改版):故事改成 2016/01/13 上任、2017/01/13 出道;列出寫到舊時間線的片段,可以先停用(移回待審) */
const TL_RE=[[/2015/,"2015 年"],[/七月出道|7 ?月 ?(13 ?[日號] ?)?出道|夏天出道|明年夏天|七月十三/,"七月/夏天出道"],[/兩年(多)?的?練習|練(了)?兩年|當了?兩年(的)?練習生|兩年的?練習生/,"練習兩年"],[/一年半/,"一年半"],[/中東呼吸|MERS/,"中東呼吸症候群"],[/2017 ?年 ?7 ?月|2017\.07|2017\/7/,"2017 年 7 月"]];
function tlCheck(){ const rows=[]; for(const sn of [...lib(),...reviewQ_()]){ if(NEWK.has(sn.type)) continue; const s=String(sn.sc||"")+textOf(sn);
    const hit=TL_RE.filter(([re])=>re.test(s)).map(([,n])=>n); if(hit.length) rows.push([sn,hit]) } return {rows,at:Date.now()} }
function tlHTML(){ if(!TLC) return ""; const {rows}=TLC, inLib=rows.filter(([sn])=>sn.status==="ok"||sn.status==="auto");
  return `<div class="mcard chk"><div class="mrow" style="justify-content:space-between"><b>時間線檢查:${rows.length} 個片段寫到舊時間線</b><button class="mbtn" id="tlX">收起</button></div>
    ${rows.length?`<p class="mnote">故事改成 2016/01/13 上任、2017/01/13 出道。「停用」會先移回待審,遊戲不會抽到;之後匯入修訂好的檔案,或在待審按「編輯」改好再收入。</p>
    <div class="mrow"><button class="mbtn" id="tlHoldAll" ${inLib.length?"":"disabled"}>全部停用(${inLib.length})</button></div>
    <ul class="chkl">${rows.slice(0,60).map(([sn,hit])=>`<li><button class="mbtn ghost" data-tlhold="${esc(sn.code)}">停用</button><b>${esc(TYPES[sn.type]?.n||sn.type)}・${esc(mb(sn.member)?.n||pairName(sn.pair||"all"))}${sn.status==="review"?"(待審)":""}</b> ${esc(String(sn.sc||"").slice(0,24))}<br><small>${hit.map(esc).join("、")}</small></li>`).join("")}</ul>
    ${rows.length>60?`<p class="mnote">只列出前 60 個。</p>`:""}`:`<p class="mnote">沒有寫到舊時間線的片段。</p>`}</div>` }
async function tlHold(list){ if(BULK||!list.length) return; BULK=true; const now=Date.now(), idx=new Map(items.map((x,i)=>[x.code,i])), done=[];
  for(const sn of list){ const i=idx.get(sn.code); if(i==null) continue; const body={...items[i],status:"review",holdWhy:"舊時間線",updatedAt:now};
    items[i]=body; toGame(body); done.push(body) }
  await persist(); await IDB.set("scripts",SCRIPTS); BULK=false; TLC=tlCheck(); renderAll();
  toast2(`已停用 ${done.length} 個(移回待審)`);
  for(const b of done){ try{ await spPut(b) }catch(e){} } }
function libCheck(){ const L=lib(), rows=[], arcs={};
  for(const sn of L){ const w=[...analyse(sn).warn.filter(x=>!/超過 60 字/.test(x)),...walkIssues(sn)]; if(sn.arc) (arcs[sn.arc]=arcs[sn.arc]||[]).push(sn); if(w.length) rows.push([sn,w]) }
  for(const ps of Object.values(arcs)){ const n=Math.max(...ps.map(x=>+x.parts||0)), have=new Set(ps.map(x=>+x.part)); for(let i=1;i<=n;i++) if(!have.has(i)){ rows.push([ps[0],[`連續劇情缺第 ${i} 段(被刪掉或還在待審)`]]); break } }
  const by={}; for(const [,w] of rows) for(const x of w){ const k=x.replace(/[「〈(:].*$/,"").replace(/節點 \S+ /,"節點 ").replace(/\d+/g,"N").trim().slice(0,18); by[k]=(by[k]||0)+1 }
  return {rows,by,total:L.length,at:Date.now()} }
function chkHTML(){ if(!CHK) return ""; const {rows,by,total}=CHK;
  return `<div class="mcard chk"><div class="mrow" style="justify-content:space-between"><b>全庫檢查:${total} 個片段,${rows.length} 個有問題</b><button class="mbtn" id="chkX">收起</button></div>
    ${rows.length?`<p class="mnote">${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${esc(k)} ${v}`).join("・")}</p>
    <ul class="chkl">${rows.slice(0,60).map(([sn,w])=>`<li><button class="mbtn" data-chk="${esc(sn.code)}">看這段</button><b>${esc(TYPES[sn.type]?.n||sn.type)}・${esc(mb(sn.member)?.n||pairName(sn.pair||"all"))}</b> ${esc(String(sn.sc||"").slice(0,24))}<br><small>${w.map(esc).join(";")}</small></li>`).join("")}</ul>
    ${rows.length>60?`<p class="mnote">只列出前 60 個。</p>`:""}`:`<p class="mnote">全部沒問題。</p>`}</div>` }
function libHTML(){ const list=LIBLIST=lib().filter(x=>(!fM||x.member===fM||(x.pair||"").includes(fM))&&(!fT||x.type===fT)&&(!fS||(fS==="__auto"?x.status==="auto":x.stage===fS))&&(!fQ||JSON.stringify(x.nodes).includes(fQ)||String(x.sc).includes(fQ))).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  return libIO()+`<div class="mrow"><button class="mbtn" id="mkCheck">全庫檢查</button><span class="mnote">匯入一批片段之後,掃一遍整個內容庫的格式與分支。</span></div>${chkHTML()}<div class="mrow"><button class="mbtn" id="mkTl">時間線檢查</button><span class="mnote">找出寫到舊時間線(2015 年開始、2017 年 7 月出道)的片段。</span></div>${tlHTML()}<div class="mrow"><select id="fM"><option value="">全部成員</option>${MB.map(m=>`<option value="${m.id}" ${fM===m.id?"selected":""}>${m.n}</option>`).join("")}</select>
    <select id="fT"><option value="">全部種類</option>${Object.entries(TYPES).map(([k,t])=>`<option value="${k}" ${fT===k?"selected":""}>${t.n}</option>`).join("")}</select>
    <select id="fS"><option value="">全部階段</option>${STAGES.map(s=>`<option ${fS===s?"selected":""}>${s}</option>`).join("")}<option value="__auto" ${fS==="__auto"?"selected":""}>只看未審</option></select>
    <input type="text" id="fQ" value="${esc(fQ)}" placeholder="搜尋台詞" class="grow"></div>
    <div class="mrow" style="justify-content:space-between"><p class="mnote">內容庫共 ${lib().length} 個,符合條件 ${list.length} 個${list.length>40?",只顯示最新 40 個":""}。</p>${(()=>{const u=list.filter(x=>x.status==="auto").length; return u?`<button class="mbtn pri" id="okAuto" ${BULK?"disabled":""}>一鍵通過:${fM||fT||fS&&fS!=="__auto"||fQ?"符合條件的":""}未審 ${u} 個全部標為審過</button>`:""})()}</div>
    ${list.slice(0,40).map(sn=>cardHTML(sn,"lib")).join("")||`<p class="mempty">還沒有內容。</p>`}` }
function heat(n,t){const r=Math.min(1,n/t);return `--h:${Math.round(r*100)}%`}
let CP="";   // 覆蓋率看哪個時期("" = 全部)
const tgtOf=(k,st,pal)=>{ if(!CP) return pal?TYPES[k].target*(pal==="all"?5:1):TYPES[k].target; const pi=PERIODS.indexOf(CP); return Math.round(TYPES[k].target*(pal?(pal==="all"?5:1)*PW.pair[pi]:PW[st][pi])) };
/* 覆蓋率:改版 1.0 的新種類(活動、隨口、深夜、里程碑) */
function cover10(L){ let h="", tot=0, done=0; const add=(n,tg)=>{ tot+=tg; done+=Math.min(n,tg) };
  const by={}; for(const x of L){ const k=x.type==="overhear"?`o|${opairOf(x)}|${DY.ovhGrp(x.room)}`:x.type==="act"?`a|${x.act}|${x.member}|${x.band||""}`:x.type==="casual"?`c|${x.member}|${x.ca}|${x.band}`:x.type==="night"?`n|${x.member}|${x.nk}|${x.band}`:x.type==="event"?`e|${x.ev}`:""; if(k) by[k]=(by[k]||0)+1 }
  const cell=(n,tg)=>`<td><span class="cell" style="${heat(n,tg)}">${n}/${tg}</span></td>`, na=`<td class="na">—</td>`;
  h+=`<h3>日常活動(活動 × 成員 × 關係段落;★ 1.0 第一批,灰色要等 1.1 的背景)</h3><p class="mnote">專屬活動每格 4 版、由長對話劇本對話寫;通用活動每格 2 版;全員版另外算。</p><div class="mtbl"><table class="t10"><thead><tr><th rowspan="2">活動</th>${MB.map(m=>`<th colspan="3" style="color:${m.c}">${m.n}</th>`).join("")}<th rowspan="2">全員</th></tr><tr>${MB.map(()=>"<th>A</th><th>B</th><th>C</th>").join("")}</tr></thead><tbody>`;
  for(const [ak,a] of Object.entries(DY.ACTS)){ h+=`<tr class="${a.later?"later":""}"><td class="nm">${a.first?"★ ":""}${esc(a.n)}${a.who?`<small>${mb(a.who).n}專屬</small>`:""}</td>`;
    for(const m of MB) for(const b of ["A","B","C"]){ if((a.who&&a.who!==m.id)||!DY.actBands(ak).includes(b)){ h+=na; continue } const n=by[`a|${ak}|${m.id}|${b}`]||0, tg=a.who?4:TYPES.act.target; add(n,tg); h+=cell(n,tg) }
    if(a.who||!a.allv) h+=na; else { const n=by[`a|${ak}|all|`]||0; add(n,a.allv); h+=cell(n,a.allv) }
    h+="</tr>" }
  h+=`</tbody></table></div><h3>隨口互動(成員 × 動作 × 關係段落;公司、宿舍、外面合計)</h3><div class="mtbl"><table><thead><tr><th>成員</th><th>動作</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>`;
  for(const m of MB) for(const ca of DY.CA_NOW){ h+=`<tr><td style="color:${m.c}">${m.n}</td><td>${DY.CA[ca].n}</td>`+["A","B","C"].map(b=>{ if(bandTop(b)<DY.rank(DY.CA[ca].gate)) return na;
      const n=by[`c|${m.id}|${ca}|${b}`]||0, tg=TYPES.casual.target*3; add(n,tg); return cell(n,tg) }).join("")+"</tr>" }
  h+=`</tbody></table></div><h3>深夜(成員 × 種類 × 關係段落)</h3><div class="mtbl"><table><thead><tr><th>成員</th><th>種類</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>`;
  for(const m of MB) for(const nk of Object.keys(DY.NK)){ h+=`<tr><td style="color:${m.c}">${m.n}</td><td>${DY.NK[nk].n}</td>`+["A","B","C"].map(b=>{ const n=by[`n|${m.id}|${nk}|${b}`]||0, tg=TYPES.night.target; add(n,tg); return cell(n,tg) }).join("")+"</tr>" }
  h+=`</tbody></table></div><h3>成員之間(旁聽;兩人 × 地點)</h3><p class="mnote">內容庫還沒有的組合,遊戲會先用內建的版本。</p><div class="mtbl"><table><thead><tr><th>組合</th>${Object.values(DY.OVH_GRP).map(g=>`<th>${g.n}</th>`).join("")}</tr></thead><tbody>`;
  for(const pr of OPAIRS){ h+=`<tr><td>${pairName(pr)}</td>`+Object.keys(DY.OVH_GRP).map(g=>{ const n=by[`o|${pr}|${g}`]||0, tg=DY.OVH_T[g]; add(n,tg); return cell(n,tg) }).join("")+"</tr>" }
  h+=`</tbody></table></div><h3>里程碑事件(長對話劇本對話寫)</h3><div class="mtbl"><table><thead><tr><th>事件</th><th>時間</th><th>版本</th></tr></thead><tbody>`
    +Object.entries(DY.MILESTONES).map(([k,x])=>{ const n=by[`e|${k}`]||0; add(n,1); return `<tr><td>${esc(x.n)}</td><td>${x.date}</td><td><span class="cell" style="${heat(n,1)}">${n}/1</span></td></tr>` }).join("")+`</tbody></table></div>`;
  return {h,tot,done} }
function coverHTML(){ const L=lib().filter(x=>!CP||x.period===CP), cnt={}; for(const x of L){const k=cellKey(x); cnt[k]=(cnt[k]||0)+1} let total=0,done=0;
  let h=`<div class="mchips">${["",...PERIODS].map(p=>`<button class="mchip${CP===p?" on":""}" data-cp="${p}">${p||"全部時期"}</button>`).join("")}</div><h3>單人片段(成員 × 關係階段 × 種類${CP?"・"+CP:""})</h3><div class="mtbl"><table><thead><tr><th>成員</th><th>階段</th>${SINGLE_TYPES.map(k=>`<th>${TYPES[k].n}</th>`).join("")}</tr></thead><tbody>`;
  for(const m of MB) for(const s of STAGES){ h+=`<tr><td style="color:${m.c}">${m.n}</td><td>${s}</td>`+SINGLE_TYPES.map(k=>{const n=cnt[k+"|"+m.id+"|"+s]||0,t=tgtOf(k,s); total+=t; done+=Math.min(n,t);
      return `<td><span class="cell" style="${heat(n,t)}">${n}/${t}</span></td>`}).join("")+`</tr>` }
  h+=`</tbody></table></div><h3>雙人與全團</h3><div class="mtbl"><table><thead><tr><th>組合</th>${PAIR_TYPES.map(k=>`<th>${TYPES[k].n}</th>`).join("")}</tr></thead><tbody>`;
  for(const p of PAIRS){ h+=`<tr><td>${pairName(p)}</td>`+PAIR_TYPES.map(k=>{ if(noCell(k,p)) return `<td>—</td>`; const n=cnt[k+"|"+p+"|"]||0,t=tgtOf(k,"",p); total+=t; done+=Math.min(n,t);
      return `<td><span class="cell" style="${heat(n,t)}">${n}/${t}</span></td>`}).join("")+`</tr>` }
  h+=`</tbody></table></div><h3>事件劇本(各事件的版本數)</h3><div class="mtbl"><table><thead><tr><th>事件</th><th>版本</th></tr></thead><tbody>`
    +Object.keys(EVENTS).map(k=>{ const n=L.filter(x=>x.type==="event"&&x.ev===k).length,t=TYPES.event.target; total+=t; done+=Math.min(n,t);
      return `<tr><td>${EVENTS[k].n}</td><td><span class="cell" style="${heat(n,t)}">${n}/${t}</span></td></tr>` }).join("")
    +`</tbody></table></div><h3>連續劇情(成員 × 關係階段,以第 1 段計)</h3><div class="mtbl"><table><thead><tr><th>階段</th>${MB.map(m=>`<th style="color:${m.c}">${m.n}</th>`).join("")}</tr></thead><tbody>`
    +STAGES.map(st=>`<tr><td>${st}</td>`+MB.map(m=>{ const n=L.filter(x=>x.type==="arc"&&x.member===m.id&&x.stage===st&&+x.part===1).length; return `<td>${n}</td>` }).join("")+`</tr>`).join("")
    +`</tbody></table></div><h3>近況(情境 × 成員,各時期合計)</h3><div class="mtbl"><table><thead><tr><th>情境</th>${MB.map(m=>`<th style="color:${m.c}">${m.n}</th>`).join("")}</tr></thead><tbody>`
    +Object.keys(SITU).map(k=>`<tr><td>${SITU[k].n}</td>`+MB.map(m=>{ const n=L.filter(x=>x.type==="situ"&&x.req===k&&x.member===m.id).length,t=TYPES.situ.target*SITU[k].per.length; total+=t; done+=Math.min(n,t);
      return `<td><span class="cell" style="${heat(n,t)}">${n}/${t}</span></td>` }).join("")+`</tr>`).join("");
  const c10=cover10(lib()); total+=c10.tot; done+=c10.done;
  return `<div class="mgap"><p class="mnote">整體進度 ${done}/${total}(${Math.round(done/total*100)}%)。改版 1.0 的新種類在最上面。</p><button class="mbtn pri" onclick="window.mkGapCopy?.()">複製缺口摘要</button></div>`+c10.h+`<h3 class="msep">原本的片段</h3>`+h+`</tbody></table></div>` }
/* 缺口摘要(2026-10-28):給長對話劇本對話看「最缺哪些格」,不用每次匯出整份內容庫 JSON */
window.mkGapCopy=async()=>{ const L=lib(), cnt={}; for(const x of L){const k=cellKey(x); cnt[k]=(cnt[k]||0)+1}
  const cells=[]; let total=0,done=0; const add=(label,n,t)=>{ total+=t; done+=Math.min(n,t); if(n<t) cells.push({label,n,t,gap:t-n,r:(t-n)/t}) };
  for(const m of MB) for(const st of STAGES) for(const k of SINGLE_TYPES) add(`單人・${TYPES[k].n}・${m.n}・${st}`,cnt[k+"|"+m.id+"|"+st]||0,tgtOf(k,st));
  for(const p of PAIRS) for(const k of PAIR_TYPES) if(!noCell(k,p)) add(p==="all"?`全團・${TYPES[k].n}`:`雙人・${TYPES[k].n}・${pairName(p)}`,cnt[k+"|"+p+"|"]||0,tgtOf(k,"",p));
  for(const k of Object.keys(EVENTS)) add(`事件・${EVENTS[k].n}`,L.filter(x=>x.type==="event"&&x.ev===k).length,TYPES.event.target);
  for(const k of Object.keys(SITU)) for(const m of MB) add(`近況・${SITU[k].n}・${m.n}`,L.filter(x=>x.type==="situ"&&x.req===k&&x.member===m.id).length,TYPES.situ.target*SITU[k].per.length);
  cells.sort((a,b)=>b.r-a.r||b.gap-a.gap);
  // 改版 1.0:專屬活動與里程碑(長對話負責)、新種類的進度
  const ex=[]; for(const [ak,a] of Object.entries(DY.ACTS)){ if(!a.who) continue; for(const b of DY.actBands(ak)){ const n=L.filter(x=>x.type==="act"&&x.act===ak&&x.band===b).length; if(n<4) ex.push({label:`${a.first?"★ ":""}${a.n}・${mb(a.who).n}・${b} 段`,n,o:(b==="C"?4:0)+(a.first?0:2)+(a.later?1:0)}) } }
  ex.sort((a,b)=>a.o-b.o);
  const ms=Object.entries(DY.MILESTONES).map(([k,x])=>`${x.n} ${L.filter(y=>y.type==="event"&&y.ev===k).length}/1`).join("、");
  const g10=k=>L.filter(x=>x.type===k).length;
  const arcs=MB.map(m=>`${m.n}:`+STAGES.map(st=>`${st} ${L.filter(x=>x.type==="arc"&&x.member===m.id&&x.stage===st&&+x.part===1).length}`).join("、")).join("\n");
  const d=new Date(), txt=`完美女團 內容庫缺口摘要(${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()})\n內容庫 ${L.length} 個片段;整體進度 ${done}/${total}(${Math.round(done/total*100)}%)\n\n最缺的 30 格(現有/目標):\n`
    +cells.slice(0,30).map(c=>`- ${c.label}:${c.n}/${c.t}`).join("\n")+`\n\n連續劇情(各成員 × 關係階段的第 1 段數量):\n${arcs}\n`
    +`\n【改版 1.0】專屬活動還缺的格子(每格 4 版;★ 是 1.0 第一批):\n${ex.length?ex.map(c=>`- ${c.label}:${c.n}/4`).join("\n"):"全部完成"}\n里程碑事件:${ms}\n新種類目前數量:隨口互動 ${g10("casual")}、深夜 ${g10("night")}、成員之間 ${g10("overhear")}、日常活動 ${L.filter(x=>x.type==="act"&&!DY.ACTS[x.act]?.who).length}(通用)\n`;
  const ok=await (window.copyText?copyText(txt):navigator.clipboard?.writeText(txt).then(()=>true,()=>false));
  toast2(ok?"已複製缺口摘要,可以直接貼給長對話劇本對話":"複製失敗") };
/* 1.2 第 5 包(2026-11-04):試玩存檔(sandbox.js)——複製一份存檔跳到某一天,正式存檔與雲端都不動 */
const isoOf=d=>{ const x=dateOf(d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}` };
function tryHTML(){ const DD=window.DEBUT_DAY??366, dd=d=>{ const x=dateOf(d), w="日一二三四五六"[x.getDay()]; return `${x.getFullYear()}/${x.getMonth()+1}/${x.getDate()}(${w})` };
  if(window.SANDBOX){ const m=window.sandboxInfo?.(); return `<div class="msheet"><h3>試玩存檔</h3><p class="mnote">現在就在試玩存檔裡${m?.label?`(${esc(m.label)})`:""}。正式存檔沒有被動到,這裡玩的進度在結束試玩時會刪掉。</p><div class="mrow"><button class="mbtn pri" id="sbxExit">結束試玩,回到正式存檔</button></div></div>` }
  const P=[["出道前一天",DD-1,"隔天就是出道日:Showcase 和第一次打歌"],["出道日",DD,"直接從出道當天開始"],["宣傳期第 2 週",DD+11,"打歌日的行程、跟去深夜廣播"],["春節前一天",DD+13,"隔天開始春節停播"],["告別週",DD+21,"加演收錄曲、GOODBYE STAGE"]];
  return `<div class="msheet"><h3>試玩存檔</h3><p class="mnote">從現在的存檔複製一份,跳到某一天開始玩。正式存檔、雲端都不會被動到;玩完按畫面上方的「結束試玩」就回來。</p>
    <div class="sbxgrid">${P.map(([n,d,t])=>`<button class="mbtn sbxp" data-sbx="${d}" data-sbxn="${n}"><b>${n}</b><small>${dd(d)}・${t}</small></button>`).join("")}</div>
    <div class="mrow"><label>自己選日期 <input type="date" id="sbxDate" min="2016-01-13" max="2019-12-31" value="${isoOf(DD-1)}"></label><button class="mbtn" id="sbxGo">從這天開始</button></div>
    <ul class="mnote"><li>好感、能力、粉絲照現在的存檔,跳過的日子不會補。</li><li>跳到出道日之後,會先建立出道宣傳期;中間沒去的打歌會自動上台。</li><li>只隔開遊戲進度;在衣櫃、製作者模式改的內容會留下來。</li><li>試玩中不會同步雲端。</li></ul></div>` }
function keyHTML(){ const m=model(), known=["gemini-flash-latest","gemini-flash-lite-latest"].includes(m);
  return `<div class="msheet"><h3>Gemini API 金鑰</h3><p class="mnote">給造型室的「委託設計」用。金鑰只存在這台裝置,不會上傳。</p>
    <div class="mrow"><input type="password" id="keyIn" class="grow" value="${esc(apiKey())}" placeholder="貼上金鑰" autocomplete="off"><button class="mbtn" id="keyShow">顯示</button></div>
    <div class="mrow"><label>使用的模型<select id="modelIn"><option value="gemini-flash-latest" ${m==="gemini-flash-latest"?"selected":""}>最新 Flash(推薦)</option><option value="gemini-flash-lite-latest" ${m==="gemini-flash-lite-latest"?"selected":""}>最新 Flash-Lite(較快,每日次數較多)</option><option value="custom" ${known?"":"selected"}>自行輸入…</option></select></label>
      <input type="text" id="modelCustom" class="grow${known?" hidden":""}" value="${known?"":esc(m)}" placeholder="例如 gemini-3.6-flash"></div>
    <div class="mrow"><button class="mbtn pri" id="keySave">儲存</button><button class="mbtn" id="keyTest">測試連線</button><button class="mbtn ghost" id="keyDel">清除金鑰</button></div>
    <p class="mstat" id="keyStatus"></p>
    <details><summary>怎麼取得金鑰?</summary><ol class="mnote"><li>用 Google 帳號登入 aistudio.google.com</li><li>左側點「Get API key」</li><li>按「Create API key」,複製那串文字</li><li>貼到上面,按儲存,再按測試連線</li></ol></details></div>` }
function bind(B){
  const q=s=>B.querySelector(s);
  if(q("#mkExport")){ q("#mkExport").onclick=()=>{ const d=new Date(), name=`完美女團_劇本內容庫_${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}.json`;
      const blob=new Blob([JSON.stringify({app:"kpop-scripts",version:2,exportedAt:Date.now(),items},null,1)],{type:"application/json"}), u=URL.createObjectURL(blob), a=document.createElement("a");
      a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); toast2(`已匯出 ${items.length} 個片段`) };
    q("#mkImport").onclick=()=>q("#mkImportF").click();
    q("#mkImportF").onchange=async e=>{ const f=e.target.files?.[0]; if(!f) return; let o; try{ o=JSON.parse(await f.text()) }catch(_){ toast2("檔案不是正確的 JSON"); return }
      const list=(Array.isArray(o)?o:o.items||[]).filter(x=>x?.code&&x?.nodes?.start); if(!list.length){ toast2("檔案裡沒有可用的片段"); return }
      if(!confirm(`匯入 ${list.length} 個片段?同代號的會被覆蓋。`)) return; 
      const old=new Map(items.map(x=>[x.code,x])), n=await bulkIn(list.map(it=>{ const o=old.get(it.code); return {...(o||{}),...it,status:it.status||o?.status||"ok"} }));
      toast2(`已匯入 ${n} 個片段,遊戲裡馬上看得到`+(syAuth()?",正在背景同步到雲端…":"(登入雲端後會自動上傳)"));
      if(syAuth()) spFlush().then(left=>toast2(left?`還有 ${left} 個片段沒同步,之後會自動再傳`:`${n} 個片段都同步到雲端了`)).catch(e=>window.logErr?.("劇情上傳",e)) } }
  if(q("#okAll")) q("#okAll").onclick=()=>okMany(reviewQ_().filter(x=>!analyse(x).warn.length),"已收入內容庫");
  if(q("#okAuto")) q("#okAuto").onclick=()=>{ const u=LIBLIST.filter(x=>x.status==="auto"); if(u.length>20&&!confirm(`把 ${u.length} 個未審片段全部標為審過?`)) return; okMany(u,"已標為審過") };
  B.querySelectorAll(".mcardx").forEach(card=>{ const code=card.dataset.code, get=()=>items.find(x=>x.code===code);
    const ok=card.querySelector("[data-ok]"); if(ok) ok.onclick=async()=>{const sn=get(),was=sn.status; await saveItem({...sn,status:"ok"}); toast2(was==="auto"?"已標為審過":"已收入內容庫,遊戲同步後就會抽到")};
    card.querySelector("[data-play]").onclick=()=>{ $("#makerFac").classList.add("hide"); testPlay(get(),()=>$("#makerFac").classList.remove("hide")) };
    card.querySelector("[data-edit]").onclick=()=>edit(get());
    card.querySelector("[data-drop]").onclick=async()=>{ if(!confirm("確定刪除這個片段?")) return; await removeItem(code); toast2("已刪除") } });
  ["fM","fT","fS"].forEach(id=>{const e=q("#"+id); if(e) e.onchange=()=>{({fM,fT,fS}={fM:q("#fM").value,fT:q("#fT").value,fS:q("#fS").value}); renderAll()}});
  if(q("#fQ")){ q("#fQ").onchange=e=>{fQ=e.target.value.trim();renderAll()} }
  if(q("#mkCheck")) q("#mkCheck").onclick=()=>{ CHK=libCheck(); renderAll() };
  if(q("#chkX")) q("#chkX").onclick=()=>{ CHK=null; renderAll() };
  if(q("#mkTl")) q("#mkTl").onclick=()=>{ TLC=tlCheck(); renderAll() };
  if(q("#tlX")) q("#tlX").onclick=()=>{ TLC=null; renderAll() };
  const tlLib=()=>(TLC?.rows||[]).map(([sn])=>sn).filter(sn=>sn.status==="ok"||sn.status==="auto");
  if(q("#tlHoldAll")) q("#tlHoldAll").onclick=()=>{ if(confirm(`停用 ${tlLib().length} 個片段(移回待審)?`)) tlHold(tlLib()) };
  B.querySelectorAll("[data-tlhold]").forEach(b=>b.onclick=()=>{ const sn=items.find(x=>x.code===b.dataset.tlhold); if(sn) tlHold([sn]) });
  B.querySelectorAll("[data-chk]").forEach(b=>b.onclick=()=>{ const sn=lib().find(x=>x.code===b.dataset.chk); if(!sn) return; fM="";fT="";fS=""; fQ=String(sn.sc||"").slice(0,14); renderAll() });
  B.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>{CP=b.dataset.cp;renderAll()});
  B.querySelectorAll("[data-sbx]").forEach(b=>b.onclick=()=>{ const n=b.dataset.sbxn; if(!confirm(`用試玩存檔跳到「${n}」?正式存檔不會被動到。`)) return; const r=window.sandboxEnter?.(+b.dataset.sbx,n); if(r&&!r.ok) toast2(r.msg) });
  if(q("#sbxGo")) q("#sbxGo").onclick=()=>{ const v=q("#sbxDate").value; if(!v) return; const [y,m,d]=v.split("-").map(Number), day=Math.round((new Date(y,m-1,d)-dateOf(0))/864e5); if(day<0){ toast2("要選 2016/1/13 以後"); return }
    if(!confirm(`用試玩存檔跳到 ${v}?正式存檔不會被動到。`)) return; const r=window.sandboxEnter?.(day,v); if(r&&!r.ok) toast2(r.msg) };
  if(q("#sbxExit")) q("#sbxExit").onclick=()=>window.sandboxExit?.(true);
  if(q("#keySave")){ const saveK=()=>{const k=q("#keyIn").value.trim(); if(k) localStorage.setItem(KEY_K,k); const m=q("#modelIn").value==="custom"?q("#modelCustom").value.trim():q("#modelIn").value; if(m) localStorage.setItem(KEY_M,m)};
    q("#modelIn").onchange=()=>q("#modelCustom").classList.toggle("hidden",q("#modelIn").value!=="custom");
    q("#keyShow").onclick=()=>{const k=q("#keyIn");k.type=k.type==="password"?"text":"password"};
    q("#keySave").onclick=()=>{saveK();q("#keyStatus").textContent="已儲存。"};
    q("#keyDel").onclick=()=>{localStorage.removeItem(KEY_K);renderAll();toast2("金鑰已清除")};
    q("#keyTest").onclick=async()=>{saveK(); const st=q("#keyStatus"); st.textContent="測試中…"; try{ st.textContent=`連線成功,使用 ${await testKey()}。` }catch(e){st.textContent=ERR[e?.code]||"測試失敗。"}} }
}
function edit(sn){ const {nodes,sc,at,sl,who,w,cd}=sn; const d=$("#mkDlg");
  d.innerHTML=`<div class="mdlg"><h3>編輯片段</h3><p class="mnote">直接修改台詞、選項或節點,存檔前會檢查格式。台詞格式是 [說話者, 台詞, 表情]。</p>
    <textarea id="ej">${esc(JSON.stringify({sc,at,sl,who,w,cd,nodes},null,2))}</textarea>
    <div class="mrow" style="justify-content:flex-end"><button class="mbtn" id="ejc">取消</button><button class="mbtn pri" id="ejs">儲存</button></div></div>`;
  d.classList.remove("hide"); $("#ejc").onclick=()=>d.classList.add("hide");
  $("#ejs").onclick=async()=>{try{const o=JSON.parse($("#ej").value); await saveItem({...sn,...o}); d.classList.add("hide"); toast2("已更新")}catch(e){toast2("JSON 格式有誤,請檢查逗號與括號")}} }
/* 2026-10-31 對手女團改名 CARAT NOIR。之前(10/25)把 LUMIÈRE 改成 NOXVEIL 是誤會:NOXVEIL 是使用者自己團的預定團名(遊戲裡 6/17 自己輸入)、
   LUMIÈRE 是粉絲名。內容庫裡把對手寫成 NOXVEIL 或 LUMIÈRE 的片段,只換一次(fixOnce),之後 LUMIÈRE 是粉絲名,不能再自動換 */
const RENAMES=[[/NOXVEIL|Noxveil|LUMI[ÈE]RE|Lumi[èe]re/g,"CARAT NOIR"]], RENAME_V="rival-carat-noir";
/* 2026-11-25:內容庫已經有的片段一次修好(簡體字與用語,同上) */
const TEXTFIX_V="textfix-20261125";
/* 每台裝置跑一次的自動修正(對手改名、用字)。2026-12-23 修:以前一開遊戲就先改這台的舊內容、時間寫成現在,
   久沒開的裝置會把雲端的新版本蓋回舊文字。現在:
   1. 有登入雲端的,等雲端讀完合併好才跑(synced);沒登入的先修本機,登入同步後再補跑一次
   2. 時間只往後加 1 毫秒,不寫成現在:萬一別台有更新的版本,永遠是更新的那個贏
   3. 不改狀態(以前會把早期示範移回待審,使用者已經自己收錄了) */
const ONCE=[["kpopScripts.renamed",RENAME_V,b=>{ const s=JSON.stringify(b); let t=s; for(const [re,to] of RENAMES) t=t.replace(re,to); return t===s?null:JSON.parse(t) }],
  ["kpopScripts.textfix",TEXTFIX_V,b=>{ const c=JSON.parse(JSON.stringify(b)); return fixItemText(c)?c:null }]];
async function fixOnce(synced){ try{ const todo=ONCE.filter(([k,v])=>{ const h=localStorage.getItem(k); return h!==v&&(synced||h!==v+"-local") }); if(!todo.length) return 0;
  const done=new Map(); items.forEach((it,i)=>{ let b=it; for(const [,,f] of todo) b=f(b)||b; if(b!==it){ b.updatedAt=(it.updatedAt||0)+1; items[i]=b; toGame(b); done.set(b.code,b) } });
  if(done.size){ const q=await IDB.get("spOut")||{}; for(const [c,b] of done) q[c]=b; await persist(); await IDB.set("scripts",SCRIPTS); await IDB.set("spOut",q) }
  for(const [k,v] of todo) localStorage.setItem(k,synced?v:v+"-local"); return done.size }catch(e){ window.logErr?.("內容庫自動修正",e); return 0 } }
window.libItems=()=>items.slice();   // 2026-11-30:一鍵匯出給大腦用(全部片段,跟「匯出全部片段」一樣)
const itemsReady=(async()=>{ for(let i=0;i<40&&!IDB.db;i++) await new Promise(r=>setTimeout(r,100)); items=Object.values(await IDB.get("scriptsAll")||{}); if(!syAuth()||!syCfg()) await fixOnce(false) })();

})();
