"use strict";
/* =====================================================================
   企劃室與錄音室(由歌曲企劃室搬進遊戲)
   計算公式與歌曲企劃室完全相同;資料是雲端的 users/{uid}/songs/state(與歌曲企劃室共用)
   整個模組包在函式裡,避免和 game.js 的名稱衝突
   ===================================================================== */
(()=>{
const M=[
  {id:"ys",n:"藝瑟",c:"#7B4FBF",vocal:64,dance:62,rap:30,expr:72,kor:100,exp:.21},
  {id:"tr",n:"泰梨",c:"#C8102E",vocal:45,dance:74,rap:72,expr:70,kor:100,exp:.19},
  {id:"hy",n:"日和",c:"#C9A35E",vocal:48,dance:80,rap:22,expr:68,kor:55,exp:.17},
  {id:"he",n:"夏恩",c:"#E9746A",vocal:52,dance:62,rap:50,expr:76,kor:100,exp:.19},
  {id:"hr",n:"河嵐",c:"#7FAF2C",vocal:74,dance:55,rap:30,expr:55,kor:100,exp:.24},
];
const byId=id=>M.find(m=>m.id===id);
const TYPES={main:"主唱句",high:"高音",harm:"和聲",adlib:"即興",rap:"Rap",spoken:"唸白"};
const FAM={pop:"流行與電子",hip:"嘻哈",rnb:"R&B",bal:"抒情",oth:"其他"};
/* 曲風:所屬大類、2015~2022 流行度、季節 */
const GENRES={
  bubblegum:{n:"泡泡糖流行",f:"pop",tr:[85,78,72,65,58,52,50,48],su:1},
  fresh:{n:"青春清新流行",f:"pop",tr:[80,82,74,62,55,50,48,46],su:1},
  synthpop:{n:"合成器流行",f:"pop",tr:[55,58,62,66,70,74,72,70]},
  edmpop:{n:"EDM 流行",f:"pop",tr:[70,72,70,66,62,58,55,52]},
  tropical:{n:"熱帶浩室",f:"pop",tr:[55,84,85,68,52,45,42,40],su:1},
  moombah:{n:"Moombahton",f:"pop",tr:[45,62,72,70,60,52,48,45],su:1},
  futurebass:{n:"Future Bass",f:"pop",tr:[40,52,68,78,74,62,55,50]},
  house:{n:"浩室",f:"pop",tr:[52,55,58,60,66,70,72,76]},
  disco:{n:"復古 Disco",f:"pop",tr:[38,42,48,56,70,90,82,70]},
  citypop:{n:"City Pop",f:"pop",tr:[35,38,42,48,56,72,74,66],su:1},
  njs:{n:"New Jack Swing",f:"pop",tr:[30,30,32,34,38,48,62,76]},
  poprock:{n:"流行搖滾",f:"pop",tr:[45,46,48,50,55,60,64,70]},
  latin:{n:"拉丁流行",f:"pop",tr:[40,46,58,72,70,64,60,58],su:1},
  dreampop:{n:"夢幻流行",f:"pop",tr:[42,46,52,58,64,66,62,58]},
  girlcrush:{n:"Girl crush 電子嘻哈",f:"hip",tr:[60,66,74,85,88,82,84,90]},
  trap:{n:"Trap",f:"hip",tr:[55,62,70,78,82,78,80,82]},
  boombap:{n:"Boom Bap",f:"hip",tr:[50,48,46,46,48,52,56,62]},
  drill:{n:"Drill",f:"hip",tr:[20,22,25,30,38,48,60,72]},
  rnb:{n:"當代 R&B",f:"rnb",tr:[55,58,62,66,68,70,72,74]},
  rnbballad:{n:"R&B 抒情",f:"rnb",tr:[60,60,62,64,64,66,66,64],wi:1},
  ballad:{n:"抒情",f:"bal",tr:[70,68,66,64,62,63,62,60],wi:1},
  orchestral:{n:"管弦抒情",f:"bal",tr:[48,52,56,60,64,70,68,64],wi:1},
  acoustic:{n:"原聲吉他",f:"bal",tr:[62,60,58,56,55,56,56,54]},
  oriental:{n:"東方國樂融合",f:"oth",tr:[35,38,40,44,52,66,64,58]},
};
const GOOD=[["girlcrush","trap"],["edmpop","futurebass"],["disco","synthpop"],["citypop","synthpop"],["tropical","moombah"],["rnb","trap"],["poprock","bubblegum"],["orchestral","girlcrush"],["oriental","girlcrush"],["njs","bubblegum"],["house","rnb"],["drill","girlcrush"],["latin","edmpop"],["dreampop","synthpop"],["disco","njs"],["oriental","trap"],["acoustic","fresh"],["futurebass","fresh"]];
const BAD=[["ballad","trap"],["ballad","drill"],["ballad","boombap"],["acoustic","drill"],["acoustic","trap"],["acoustic","edmpop"],["orchestral","bubblegum"],["drill","fresh"],["drill","bubblegum"]];
const pairIn=(list,a,b)=>list.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
/* 製作團隊(原創名,以現實的製作人類型為原型) */
const PRODS={
  kinyo:{n:"金曜工作室",lv:4,s:"甜美系金牌作曲組,擅長洗腦副歌",g:["bubblegum","fresh","edmpop","disco"]},
  light:{n:"Lighthouse",lv:5,s:"頂流嘻哈製作人,很挑合作對象",g:["girlcrush","trap","drill","boombap"]},
  neon:{n:"霓虹樂章",lv:4,s:"電子舞曲團隊,節拍與 drop 很強",g:["tropical","moombah","futurebass","edmpop"]},
  velvet:{n:"天鵝絨實驗室",lv:5,s:"實驗電子與 R&B,作品口碑高但不一定好紅",g:["synthpop","house","rnb","dreampop"]},
  nordic:{n:"北境作曲營",lv:4,s:"歐洲作曲家營,旋律工整國際感強",g:["edmpop","futurebass","synthpop","poprock"]},
  dawn:{n:"白晝聲響",lv:4,s:"復古曲風專門,80 年代質感",g:["disco","citypop","njs","synthpop"]},
  pear:{n:"梨花棧",lv:4,s:"抒情名家,擅長寫高音段落",g:["ballad","rnbballad","acoustic","orchestral"]},
  kuro:{n:"黑潮製作",lv:3,s:"新銳嘻哈團隊,便宜好溝通",g:["trap","drill","rnb"]},
  east:{n:"東韻工坊",lv:3,s:"國樂與管弦編曲",g:["oriental","orchestral","ballad"]},
  sunset:{n:"夕光律動",lv:3,s:"拉丁與熱帶節奏",g:["latin","moombah","tropical"]},
  tree:{n:"單木音樂",lv:3,s:"樂團編制,現場感強",g:["poprock","citypop","acoustic"]},
  rookie:{n:"公司內部新人",lv:2,s:"什麼都能做,但都不頂尖",g:Object.keys(GENRES)},
};
const MOODS=["甜蜜","清涼","狂野","神祕","悲傷","自信","療癒"];
const YEARS=[2015,2016,2017,2018,2019,2020,2021,2022];
const RTYPES={digital:{n:"數位單曲",min:1,max:1,wk:3,sale:.3},single:{n:"單曲專輯",min:2,max:3,wk:5,sale:.6},mini:{n:"迷你專輯",min:4,max:6,wk:8,sale:1},full:{n:"正規專輯",min:8,max:12,wk:12,sale:1.5}};

/* 結構樣板 */
const L=(t,s,d,k)=>({t,s,d,k:!!k,who:[]});
const INST={"前奏":10,"主歌一":4,"主歌二":4,"導歌":2,"副歌":2,"後副歌":12,"舞蹈段":14,"間奏":12,"橋段":6,"最後副歌":4,"尾奏":10};
const instOf=sec=>sec.inst??INST[sec.n]??2;
const IDEAL=[210,205,200,195,190,185,175,170]; // 各年份主打歌的常見長度(秒)
const fmt=t=>`${Math.floor(t/60)}:${String(Math.round(t%60)).padStart(2,"0")}`;
function lengthOf(T){const v=T.secs.reduce((x,s)=>x+s.lines.reduce((y,l)=>y+(+l.s||0),0),0), i=T.secs.reduce((x,s)=>x+instOf(s),0);return {v,i,t:v+i}}
function template(gen){
  const fam=GENRES[gen]?.f||"pop";
  const chorus=()=>[L("main",5,3),L("main",5,3),L("main",5,3),L("high",4,4)];
  let secs;
  if(fam==="bal") secs=[
    {n:"前奏",lines:[L("harm",5,2)]},
    {n:"主歌一",lines:[L("main",5,2),L("main",5,2),L("main",5,3),L("main",5,2)]},
    {n:"導歌",lines:[L("main",5,3),L("high",4,4)]},
    {n:"副歌",chorus:1,lines:[L("main",5,3),L("main",5,3),L("main",5,3),L("high",4,4)]},
    {n:"主歌二",lines:[L("main",5,2),L("main",5,3),L("main",5,2),L("main",5,3)]},
    {n:"副歌",chorus:1,lines:[L("main",5,3),L("main",5,3),L("main",5,3),L("high",4,4)]},
    {n:"橋段",lines:[L("main",5,4),L("high",6,5)]},
    {n:"最後副歌",chorus:1,lines:[L("main",5,3),L("main",5,3),L("adlib",4,4),L("high",5,5)]},
    {n:"尾奏",lines:[L("harm",5,2)]}];
  else{ const hip=fam==="hip", rnb=fam==="rnb";
    secs=[
    {n:"前奏",lines:[hip?L("spoken",3,1):L("adlib",3,2)]},
    {n:"主歌一",lines:hip?[L("rap",5,3),L("rap",5,3),L("main",5,2),L("main",5,2)]:[L("main",5,2),L("main",5,2),L("main",5,3),L("main",5,2)]},
    {n:"導歌",lines:[L("main",5,3),L(rnb?"harm":"main",4,3)]},
    {n:"副歌",chorus:1,lines:chorus()},
    {n:hip?"舞蹈段":"後副歌",lines:[L("spoken",4,1)]},
    {n:"主歌二",lines:rnb?[L("main",5,3),L("rap",5,3),L("main",5,2),L("adlib",4,3)]:[L("rap",5,3),L("rap",5,hip?4:3),L("main",5,2),L("main",5,2)]},
    {n:"導歌",lines:[L("main",5,3),L("main",5,3)]},
    {n:"副歌",chorus:1,lines:chorus()},
    {n:"橋段",lines:hip?[L("rap",5,4),L("high",4,5)]:[L("main",5,3),L("high",4,5)]},
    {n:"最後副歌",chorus:1,lines:[...chorus(),L("adlib",3,4)]},
    {n:"尾奏",lines:[L("spoken",3,1)]}]; }
  const ch=secs.find(s=>s.chorus); ch.lines[2].k=true; return secs;
}
let tid=0; const newTrack=(name,gen)=>({id:"t"+Date.now().toString(36)+(tid++),name,g:[gen,"",""],mood:"自信",prod:"kinyo",choreo:3,secs:template(gen)});
/* 純音樂(2026-10-29 使用者:迷你、正規專輯要能放 INTRO、OUTRO):不分配歌詞、不算成員分量、不能當主打、不編舞;
   品質看製作團隊與曲風是否擅長;迷你、正規專輯有放 INTRO 或 OUTRO,整張完成度各 +1 */
const INSTK={intro:"INTRO",outro:"OUTRO"}, ALBUM_T=["mini","full"];
const newInst=(kind,gen)=>({...newTrack(INSTK[kind],gen),inst:kind,choreo:0,secs:[]});
const vocalTracks=()=>R.tracks.filter(x=>!x.inst);

/* 狀態(由外層載入) */
let R=null;
function fresh(){
  /* 2026-11-01:原本的 Crimson Lullaby、Paper Moon 是早期測試用的歌,拿掉(使用者:忘記這首)。沒有存檔時只放一首空白的歌(出道單曲 NOCTURNE 的曲風設定) */
  const a=newTrack("","poprock"); a.g=["poprock","edmpop",""]; a.mood="神祕"; a.prod="light"; a.choreo=4;
  return {name:"NOCTURNE",type:"single",year:2016,month:10,tracks:[a],title:a.id,cur:a.id,shareMode:"song"};
}
const cur=()=>R.tracks.find(t=>t.id===R.cur)||R.tracks[0];
/* 計算 */
const req=d=>30+d*12;
function ability(m,t,kill){
  let a = t==="rap"?m.rap : t==="spoken"?(m.expr+m.dance)/2 : t==="adlib"?(m.vocal+m.expr)/2 : m.vocal;
  if(t!=="spoken"&&m.kor<100) a*=.75+.25*m.kor/100;
  if(kill) a=a*.4+(m.expr+m.dance)/2*.6;
  return a;
}
function lineScore(l){
  if(!l.who.length) return null;
  const ms=l.who.map(byId); const a=ms.reduce((x,m)=>x+ability(m,l.t,l.k),0)/ms.length+(ms.length>1?5:0);
  return {s:Math.min(1.1,a/req(l.d))*100, w:l.t==="harm"?.6:1};
}
function genreInfo(T){
  const gs=T.g.filter(Boolean); const yi=YEARS.indexOf(+R.year); const p=gs[0];
  let trend=GENRES[p].tr[yi]; const sec=gs.slice(1);
  if(sec.length) trend=trend*.6+sec.reduce((x,g)=>x+GENRES[g].tr[yi],0)/sec.length*.4;
  let combo=0; const notes=[];
  for(let i=0;i<gs.length;i++) for(let j=i+1;j<gs.length;j++){
    if(pairIn(GOOD,gs[i],gs[j])){combo+=6;notes.push(["g",`${GENRES[gs[i]].n} × ${GENRES[gs[j]].n} 是很搭的組合。`])}
    else if(pairIn(BAD,gs[i],gs[j])){combo-=9;notes.push(["w",`${GENRES[gs[i]].n} 和 ${GENRES[gs[j]].n} 很難融合,聽起來會打架。`])}
    else combo-=2;
  }
  const P=PRODS[T.prod]; const fit=gs.map((g,i)=>(P.g.includes(g)?1:.62)*(i===0?.6:.4/(gs.length-1||1)));
  const prodFit=Math.min(100,P.lv*20*fit.reduce((x,v)=>x+v,0)/(gs.length>1?1:.6));
  const miss=gs.filter(g=>!P.g.includes(g));
  if(miss.length) notes.push(["w",`${P.n}不擅長${miss.map(g=>GENRES[g].n).join("、")},製作品質打折。`]);
  return {gs,trend:Math.max(0,Math.min(100,trend+combo)),prodFit,notes,P};
}
function computeTrack(T){
  if(T.inst){ const c=computeTrack({...T,inst:null,secs:template(T.g[0])}), P=PRODS[T.prod], fit=P.g.includes(T.g[0]);   // 純音樂:用一般曲目的結構算出欄位,再蓋掉分量與分數
    const z={}; M.forEach(m=>z[m.id]=0); return {...c,inst:T.inst,score:Math.min(100,52+P.lv*7+(fit?8:0)),secOf:z,shares:{...z},all:[],killer:[],center:"",warns:[],LN:{t:80,v:0,i:80}} }
  const DN=window.choreoEval?.(T)||{has:false};   // 練習室的編舞(choreo.js);還沒編就用編舞強度滑桿
  const all=T.secs.flatMap((sec,si)=>sec.lines.map((l,li)=>({...l,si,li,sec})));
  const total=all.reduce((x,l)=>x+(+l.s||0),0)||1;
  const secOf={}, growth={}, flags={}; M.forEach(m=>{secOf[m.id]=0;growth[m.id]={vocal:0,rap:0,expr:0};flags[m.id]=[]});
  let q=0,qw=0,risk=0,empty=0; const warns=[];
  for(const l of all){
    const sc=lineScore(l); if(!sc){empty+=+l.s;continue}
    l.who.forEach(id=>secOf[id]+=(+l.s)/l.who.length);
    q+=sc.s*(+l.s)*sc.w; qw+=(+l.s)*sc.w;
    for(const id of l.who){const m=byId(id),a=ability(m,l.t,l.k),r=req(l.d);
      const k=l.t==="rap"?"rap":l.t==="spoken"?"expr":"vocal"; growth[id][k]+=(+l.s)/l.who.length*(a<r?1.6:1);
      if(a<r-6&&l.d>=4){risk+=(+l.s)*(r-a)/r*(1+((DN.has?DN.energy:T.choreo)-1)*.3);flags[id].push(`${l.sec.n}的${TYPES[l.t]}`)}}
  }
  const quality=qw?q/qw:0;
  const shares={}; M.forEach(m=>shares[m.id]=secOf[m.id]/total);
  const fairness=Math.max(0,Math.min(100,100-M.reduce((x,m)=>x+Math.abs(shares[m.id]-m.exp),0)*180));
  let run=1,maxRun=1,runWho=null,prev=null;
  for(const l of all){const k=l.who.length===1?l.who[0]:null;if(k&&k===prev){run++;if(run>maxRun){maxRun=run;runWho=k}}else run=1;prev=k}
  const variety=Math.max(0,100-Math.max(0,maxRun-2)*14);
  const live=Math.max(0,100-risk*2.2);
  const G=genreInfo(T);
  let season=0; const mo=+R.month, gp=GENRES[G.gs[0]];
  if(gp.su&&mo>=6&&mo<=8) season+=5; if(gp.wi&&(mo>=10||mo<=1)) season+=5;
  if(T.mood==="清涼"&&mo>=6&&mo<=8) season+=3; if(T.mood==="清涼"&&(mo>=11||mo<=2)) season-=4;
  const kills=all.filter(l=>l.k), killer=kills[0]?.who||[];
  const LN=lengthOf(T), ideal=IDEAL[YEARS.indexOf(+R.year)]+(GENRES[G.gs[0]].f==="bal"?25:0), off=LN.t-ideal;
  const lenAdj=-Math.min(6,Math.max(0,Math.abs(off)-20)/6);
  let score=quality*.32+G.trend*.22+G.prodFit*.18+fairness*.12+variety*.08+live*.08+season+lenAdj;
  if(DN.has) score+=(DN.score-60)*.1+(DN.hook-50)*.04;   // 編舞:舞台與挑戰熱度帶動音源
  if(empty) score-=Math.min(25,empty/total*60);
  score=Math.max(0,Math.min(100,score));
  if(empty) warns.push(["b",`還有 ${Math.round(empty)} 秒沒分配,先補齊才能錄音。`]);
  if(!kills.length) warns.push(["w","還沒指定 killing part,沒有記憶點的歌很難爆紅。"]);
  if(killer.length>1) warns.push(["w","killing part 由多人一起唱,記憶點會被稀釋。"]);
  M.forEach(m=>{ if(!secOf[m.id]) warns.push(["b",`${m.n}一句都沒有,個人粉一定會炸鍋。`]);
    else if(shares[m.id]<m.exp-.08) warns.push(["w",`${m.n}只有 ${Math.round(shares[m.id]*100)}%,比她的定位應有的少很多。`]);
    if(shares[m.id]>m.exp+.1) warns.push(["w",`${m.n}占了 ${Math.round(shares[m.id]*100)}%,會被說公司偏心。`]); });
  if(maxRun>3) warns.push(["w",`${byId(runWho).n}連續獨唱 ${maxRun} 句,聽起來會單調。`]);
  if(risk>8) warns.push(["b","高難度句交給了還撐不住的成員,打歌現場容易出狀況。"]);
  if(!DN.has&&R.title===T.id) warns.push(["w","主打還沒編舞:先用公司的預設編舞(普通)。到 4F 練習室編舞,舞台與話題都會更好。"]);
  if(DN.has&&R.title===T.id){ const b=DN.notes.find(([k])=>k==="b")||DN.notes.find(([k])=>k==="w"); if(b) warns.push([b[0],"編舞:"+b[1]]); if(DN.score>=80) warns.push(["g",`編舞 ${Math.round(DN.score)} 分,舞台會加分。`]) }
  warns.push(...G.notes);
  if(off>20) warns.push(["w",`全長 ${fmt(LN.t)},比 ${R.year} 年常見的 ${fmt(ideal)} 長,聽眾容易在副歌重複時跳歌。`]);
  if(off<-20) warns.push(["w",`全長 ${fmt(LN.t)},比 ${R.year} 年常見的 ${fmt(ideal)} 短,會被說誠意不足。`]);
  if(season>0) warns.push(["g","發行時機和曲風很搭,季節加分。"]);
  if(season<0) warns.push(["w","清涼的歌在冬天發,氣氛不對。"]);
  if(G.trend>=80) warns.push(["g",`${R.year} 年這個曲風組合正流行,順風。`]);
  if(G.trend<50) warns.push(["w",`${R.year} 年這個曲風不太流行,要靠作品本身撐。`]);
  return {LN,ideal,all,total,secOf,shares,quality,fairness,variety,live,trend:G.trend,prodFit:G.prodFit,season,score,warns,growth,flags,killer,center:T.secs.find(s=>s.chorus)?.c,dance:DN};
}
const rankText=v=>v>=88?"音源冠軍候補":v>=78?"前十名":v>=68?"前三十名":v>=56?"百名內邊緣":"可能進不了榜";
function computeRelease(){
  const RT=RTYPES[R.type]; const res=R.tracks.map(T=>({T,c:computeTrack(T)}));
  const title=res.find(x=>x.T.id===R.title&&!x.T.inst)||res.find(x=>!x.T.inst)||res[0]; const others=res.filter(x=>x!==title&&!x.T.inst);
  const bAvg=others.length?others.reduce((a,x)=>a+x.c.score,0)/others.length:null;
  const secAll={}; M.forEach(m=>secAll[m.id]=res.reduce((a,x)=>a+x.c.secOf[m.id],0));
  const totAll=Object.values(secAll).reduce((a,b)=>a+b,0)||1; const sharesAll={}; M.forEach(m=>sharesAll[m.id]=secAll[m.id]/totAll);
  const VT=R.tracks.filter(T=>!T.inst), fams=new Set(VT.map(T=>GENRES[T.g[0]].f)), prim=new Set(VT.map(T=>T.g[0]));
  const w=[];
  const n=R.tracks.length;
  if(n<RT.min) w.push(["b",`${RT.n}至少要 ${RT.min} 首,現在只有 ${n} 首。`]);
  if(n>RT.max) w.push(["b",`${RT.n}最多 ${RT.max} 首,現在有 ${n} 首。`]);
  let cohesion=0;
  if(n>=3&&prim.size===1){cohesion=-4;w.push(["w","每首都是同一個曲風,整張聽起來會單調。"])}
  else if(n>=3&&fams.size>=4){cohesion=-4;w.push(["w","曲風跳太多,專輯概念不夠統一。"])}
  else if(n>=3){cohesion=3;w.push(["g","收錄曲風有變化又不失統一,專輯完整度不錯。"])}
  const nInst=R.tracks.filter(T=>T.inst).length;
  if(ALBUM_T.includes(R.type)&&nInst){ cohesion+=nInst; w.push(["g",`有${R.tracks.filter(T=>T.inst).map(T=>INSTK[T.inst]).join("、")},整張專輯的開場和收尾更完整。`]) }
  if(!ALBUM_T.includes(R.type)&&nInst) w.push(["w","單曲不放 INTRO、OUTRO;改成迷你或正規專輯才算進去。"]);
  if(!VT.length) w.push(["b","至少要有一首有人唱的歌。"]);
  const albumDev=M.reduce((x,m)=>x+Math.abs(sharesAll[m.id]-m.exp),0);
  if(n>1&&albumDev<.2&&title.c.fairness<60) w.push(["g","主打分量不均,但收錄曲有幫其他成員補回來,粉絲比較能接受。"]);
  const quality=bAvg==null?title.c.score:title.c.score*.7+bAvg*.3;
  const sales=Math.round((quality+cohesion)*RT.sale*100)/100;
  const salesTxt=sales>=120?"爆量":sales>=85?"很好":sales>=55?"中等":sales>=30?"偏少":"很少";
  return {RT,res,title,bAvg,sharesAll,secAll,w,quality:quality+cohesion,salesTxt};
}


/* 建議分配 */
function suggest(T){
  const lines=T.secs.flatMap(s=>s.lines), tot=lines.reduce((x,l)=>x+(+l.s),0);
  const got={}; M.forEach(m=>got[m.id]=0); let prev=null,run=0; lines.forEach(l=>l.who=[]);
  /* 2026-11-03(錄音室對話回報):全員句改成最後副歌裡「最後一句一般的句子」——以前固定是最後一句,樣板的最後一句是難度 5 的高音,會變成全員一起唱高音 */
  const last=T.secs[T.secs.length-2], grp=last?[...last.lines].reverse().find(l=>!["spoken","high","adlib","rap"].includes(l.t)):null;
  for(const sec of T.secs) for(const l of sec.lines){
    if(l===grp){l.who=M.map(m=>m.id);M.forEach(m=>got[m.id]+=(+l.s)/5);prev=null;continue}
    let best=null,bv=-1e9;
    for(const m of M){const a=ability(m,l.t,l.k),fit=Math.min(1.15,a/req(l.d)),over=(got[m.id]+(+l.s))/tot-m.exp;
      let v=fit*100-Math.max(0,over)*320+Math.max(0,-over)*240; if(m.id===prev&&run>=2) v-=60; if(l.t==="rap"&&m.rap<45) v-=40;
      const rq=req(l.d); if(l.d>=4&&a<rq-6) v-=(rq-a)*4;   // 2026-11-03:難度 4 以上的句子不要給唱不上去的人(和現場風險的算法一樣);以前分量的加減分比能力大,高音會分給唱功 58 的人
      if(v>bv){bv=v;best=m}}
    l.who=[best.id]; got[best.id]+=(+l.s); run=best.id===prev?run+1:1; prev=best.id;
  }
  T.secs.forEach(s=>{if(s.chorus&&!s.c) s.c="he"});
}


function songSummary(){const T=R.tracks.find(x=>x.id===R.title&&!x.inst)||vocalTracks()[0]||R.tracks[0]; const C=computeTrack(T); const hl={};
  T.secs.forEach(sec=>sec.lines.forEach(l=>{if(l.t==="high") l.who.forEach(id=>hl[id]=(hl[id]||0)+1)}));
  return {title:{name:T.name||"未命名",score:C.score,killer:C.killer[0]||"",center:C.center||"",highLines:hl,genre:T.g[0],mood:T.mood,dance:window.choreoSummary?.(T)||{has:false}},release:R.name,type:R.type,tracks:vocalTracks().map(x=>x.name).filter(Boolean),inst:R.tracks.filter(x=>x.inst).map(x=>x.inst)}}

/* ---------- 存檔與雲端(users/{uid}/songs/state,與歌曲企劃室同一份) ---------- */
const SKEY="kpopGame.songs";
try{R=JSON.parse(localStorage.getItem(SKEY))||null}catch(e){R=null}
if(!R||!Array.isArray(R.tracks)||!R.tracks.length) R=fresh();
let AVS=null;   // 企劃室網頁版存的頭像,要原樣帶回去;還沒讀過雲端時是 null,不能上傳(會把頭像清掉)
/* bump:true=玩家改的、"auto"=程式自動改的(不算玩家改過,雲端有較新的就讓給雲端)、false=只存本機 */
function save(bump=true){ if(TAB_OLD) return; if(bump&&bump!=="auto"){R.updatedAt=Date.now(); if(OPEN&&WORK[OPEN]) WORKED.add(OPEN)} try{localStorage.setItem(SKEY,JSON.stringify(R))}catch(e){window.logErr?.("songs",e)} if(bump) DOC.touch(bump==="auto") }
const DOC=cloudDoc({k:"songs",n:"歌曲企劃",get:()=>R,set:c=>{ R=c; save(false); if(OPEN) render() },ready:()=>!!AVS,
  body:()=>JSON.stringify({release:R,avatars:AVS||{},summary:songSummary()}),
  read:js=>{ AVS=AVS||{}; const o=JSON.parse(js); AVS=o.avatars||{}; return o.release?.tracks?.length?o.release:null }});
(window.SYNC_HOOKS=window.SYNC_HOOKS||[]).push(DOC.sync);

/* =====================================================================
   畫面:企劃室(2F,製作人的辦公桌)與錄音室(3F,混音台)
   ===================================================================== */
let OPEN=null;
const face=id=>`<span class="sface" style="--c:${byId(id).c};background-image:url(${spr(id,null,"neutral")})"></span>`;
function shell(){
  if($("#songFac")) return;
  const el=document.createElement("section"); el.id="songFac"; el.className="fac-wrap hide";
  el.innerHTML=`<div class="fac-bg"></div><div class="fac-veil"></div>
    <header class="fac-head"><div class="fac-title"><small id="sfSub"></small><b id="sfTitle"></b></div>
      <nav class="sf-songs" id="sfSongs" aria-label="選歌"></nav><div class="sf-acts" id="sfActs"></div>
      <button class="fac-close" id="sfClose">離開</button></header>
    <div class="fac-body" id="sfBody"></div>`;
  $("#stage").appendChild(el);
  $("#sfClose").onclick=()=>FROM==="planning"&&OPEN!=="planning"?open("planning"):close();   // 從企劃室過去的,先回企劃室
  /* 手機打字:鍵盤打開時舞台大小固定(wardrobe.js 的 pinStage),正在打的那一格捲到上面,不會被鍵盤蓋住 */
  const typing=e=>e?.matches?.("#songFac input:not([type=range]):not([type=file]),#songFac textarea");
  el.addEventListener("focusin",e=>{ if(!typing(e.target)||!matchMedia("(pointer:coarse)").matches) return; window.pinStage?.(true);
    const sc=e.target.closest(".sf-scroll"); if(!sc) return; sc.classList.add("kb"); setTimeout(()=>{ if(document.activeElement===e.target) sc.scrollTop+=e.target.getBoundingClientRect().top-sc.getBoundingClientRect().top-44 },60) });
  el.addEventListener("focusout",()=>setTimeout(()=>{ if(typing(document.activeElement)) return; window.pinStage?.(false); el.querySelectorAll(".kb").forEach(x=>x.classList.remove("kb")) },350));
}
/* 標題列(2026-12-27 重排):中間選歌、右邊這個房間的動作;不常用的收進「更多」,不佔內容的位置 */
function songTabs(pick){ const n=$("#sfSongs"); n.innerHTML=R.tracks.map((x,i)=>`<button class="sf-song${x.id===R.cur?" on":""}" data-tk="${x.id}" ${x.inst?"disabled":""} aria-pressed="${x.id===R.cur}"><i>${String(i+1).padStart(2,"0")}</i>${esc(x.name||"未命名")}${x.id===R.title?`<em>主打</em>`:x.inst?`<em>純音樂</em>`:""}</button>`).join("");
  n.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{ R.cur=b.dataset.tk; save(false); pick?.(); render() });
  const on=n.querySelector(".on"); if(on) n.scrollLeft=on.offsetLeft-(n.clientWidth-on.offsetWidth)/2 }
function headActs(html){ $("#sfActs").innerHTML=html||"" }
function sfMenu(items){ items=items.filter(x=>!x.mk||toolsOn()); if($("#sfMenu")){ $("#sfMenu").remove(); return }
  const m=document.createElement("div"); m.id="sfMenu"; m.className="sf-menu"; m.innerHTML=`<div class="sf-pop" role="menu">${items.map((x,i)=>`<button role="menuitem" data-i="${i}" class="${x.warn?"warn":""}"><b>${x.n}</b><small>${x.s}</small></button>`).join("")}</div>`;
  $("#songFac").appendChild(m); m.onclick=e=>{ const b=e.target.closest("[data-i]"); if(!b&&e.target!==m) return; m.remove(); if(b) items[+b.dataset.i].f() } }
window.sfMenuBack=()=>{ const m=$("#sfMenu")||$("#songFac .sfmodal"); if(m){ m.remove(); return true } return false };
/* 做工作扣時間(改版 1.0 第 3 輪):在企劃室或錄音室真的改了東西,關掉時才扣(企劃 1 小時、錄音 2 小時;只看不改不扣) */
const WORKED=new Set(), WORK={planning:[60,"企劃會議"],recording:[120,"錄音"]};   // 從企劃室過去錄音室再回來,兩邊都算
let FROM=null;   // 從哪一間過來的(只有企劃室會帶人過去;錄音室和練習室是分開的兩間,不互相跳)
function open(kind){ shell(); FROM=OPEN==="planning"&&kind!=="planning"?"planning":null; OPEN=kind; setPause("song",true); $("#sfMenu")?.remove(); headActs(); $("#sfSongs").innerHTML=$("#sfBody").innerHTML="";
  const el=$("#songFac"); const was=el.classList.contains("hide"); el.className="fac-wrap one-room "+(kind==="recording"?"th-studio":kind==="choreo"?"th-dance":kind==="concert"?"th-office th-meet":"th-office")+(was?" hide":"");
  const bgU=seasonArt("bg",{recording:"studio",choreo:"practice",planning:"planning",concert:"meeting"}[kind]||"planning",SLOTS[S.slot].light);
  el.querySelector(".fac-bg").style.backgroundImage=`url(${bgU})`; el.style.setProperty("--room",`url(${new URL(bgU,location.href).href})`);
  $("#sfClose").textContent=FROM?"回企劃室":"離開";
  $("#sfTitle").textContent={planning:"企劃室",concert:"會議室",choreo:"練習室",recording:"錄音室"}[kind]; $("#sfSub").textContent={recording:"COMPANY ・ 3F ・ RECORDING",concert:"PRODUCTION CENTER ・ 3F ・ MEETING",choreo:"COMPANY ・ 4F ・ PRACTICE",planning:"PRODUCTION CENTER ・ 3F ・ PLANNING"}[kind];
  render(); window.facShow?facShow(el,bgU):el.classList.remove("hide") }   // 內容排好、背景解好才淡入
function close(){ $("#songFac").classList.add("hide"); const ws=[...WORKED].map(k=>WORK[k]); WORKED.clear(); const mn=ws.reduce((a,w)=>a+w[0],0); if(mn&&window.spendTime?.(mn,"工作")) toast2(`${ws.map(w=>w[1]).join("、")}結束・花了 ${mn/60} 小時`);
  setPause("song",false); OPEN=FROM=null; $("#sfMenu")?.remove(); DOC.push();
  }
const syncSkill=()=>{ const k=window.gameSkill?.(); if(!k) return; for(const m of M){ const s=k[m.id]; if(!s) continue; for(const f of ["vocal","dance","rap","expr","kor"]) if(m[f]!=null&&s[f]!=null) m[f]=Math.round(s[f]) } };
function render(){ if(!OPEN) return; syncSkill(); window.songsAudioSync?.(); OPEN==="planning"?renderPlan():OPEN==="concert"?window.concertPlanRender?.($("#sfBody"),render):OPEN==="choreo"?window.choreoRender?.($("#sfBody"),render):renderRec() }
const note=([k,t])=>`<li class="sn ${k}">${t}</li>`;

/* ---------- 企劃室 ---------- */
function syncRelease(){ const G=window; if(!G.promoInfo) return null; const st=GS(); let day=null;
  if(G.DEBUT_DAY-st.day>0) day=G.DEBUT_DAY; else if(st.comeback!=null) day=st.comeback;
  if(day!=null){ const d=dateOf(day); if(+R.year!==d.getFullYear()||+R.month!==d.getMonth()+1){ R.year=d.getFullYear(); R.month=d.getMonth()+1; save("auto") } }
  return day }
function renderPlan(){
  const fixed=syncRelease();
  const RL=computeRelease(), T=cur(), C=RL.res.find(x=>x.T.id===T.id).c, P=PRODS[T.prod], RT=RTYPES[R.type];
  const tot=R.tracks.reduce((a,x)=>a+lengthOf(x).t,0);
  const rdAll=R.tracks.every(x=>+SONG_LIST?.[x.id]?.dur>30)?R.tracks.reduce((a,x)=>a+ +SONG_LIST[x.id].dur,0):0, lenTx=rdAll&&Math.abs(rdAll-tot)>1?`成品 ${fmt(rdAll)}・企劃 ${fmt(tot)}(評分用)`:fmt(tot);   // 2026-12-29:有定案音檔時,和錄音室一樣兩種長度都寫
  const y0=[...$("#sfBody").querySelectorAll(".sf-scroll")].map((x,i)=>i===1&&x.dataset.t!==T.id?0:x.scrollTop);   // 換了一首就從頭看
  const nl=T.secs.reduce((n,x)=>n+x.lines.length,0), nw=T.secs.reduce((n,x)=>n+x.lines.filter(l=>l.who.length).length,0), DN=T.inst?null:window.choreoEval?.(T);
  $("#sfBody").innerHTML=`<div class="pdesk pl-desk">
  <div class="pcol paper sf-scroll">
    <h3>這次發行</h3>
    <input class="pin-in big" id="pName" value="${esc(R.name)}" aria-label="專輯或單曲名稱" placeholder="發行名稱">
    <p class="psub">${R.tracks.length} 首・準備約 ${RT.wk} 週</p><p class="psub">${lenTx}</p>
    <div class="pl-types">${Object.entries(RTYPES).map(([k,t])=>`<button class="pchip${R.type===k?" on":""}" data-rt="${k}">${t.n}<small>${t.min===t.max?t.min:t.min+"~"+t.max} 首</small></button>`).join("")}</div>
    <h4>曲目</h4>
    <div class="tapes">${R.tracks.map((x,i)=>{const c=RL.res.find(r=>r.T.id===x.id).c;return `<button class="tape${x.id===R.cur?" on":""}" data-tk="${x.id}">
      <span class="tno">${String(i+1).padStart(2,"0")}</span><span class="tnm">${esc(x.name||"未命名")}${x.id===R.title?`<i class="stamp">主打</i>`:""}${x.inst?`<i class="stamp inst">純音樂</i>`:""}</span>
      <span class="tgn">${x.by?`${esc(window.worksBy?.(x)||"")}・`:""}${GENRES[x.g[0]].n}</span><span class="tsc">${Math.round(c.score)}</span></button>`}).join("")}
      ${R.tracks.length<RT.max?`<button class="tape add" id="pAdd">+ 新增曲目</button>`:""}
      ${ALBUM_T.includes(R.type)&&R.tracks.length<RT.max?Object.keys(INSTK).filter(k=>!R.tracks.some(x=>x.inst===k)).map(k=>`<button class="tape add" data-inst="${k}">+ ${INSTK[k]}(純音樂)</button>`).join(""):""}</div>
    ${fixed!=null?"":`<h4>預計發行</h4><div class="pl-date"><select id="pYear" aria-label="發行年">${YEARS.map(y=>`<option value="${y}" ${+R.year===y?"selected":""}>${y} 年</option>`).join("")}</select>
      <select id="pMonth" aria-label="發行月">${[...Array(12)].map((_,i)=>`<option value="${i+1}" ${+R.month===i+1?"selected":""}>${i+1} 月</option>`).join("")}</select></div>`}
    ${releaseBox()}
  </div>
  <div class="pcol paper sf-scroll" data-t="${T.id}">
    <h3>曲目企劃</h3>
    <div class="pl-song"><input class="pin-in big" id="pSong" value="${esc(T.name)}" placeholder="輸入歌名" aria-label="歌名">
      ${T.inst?"":R.title===T.id?`<span class="stamp">主打</span>`:`<button class="pbtn" id="pTitle">設為主打</button>`}${R.tracks.length>1?`<button class="pbtn ghost" id="pDel">刪除</button>`:""}</div>
    ${T.inst?`<p class="pnote">純音樂(${INSTK[T.inst]}):不用分配歌詞、不算成員分量、不編舞,也不能當主打。品質看製作團隊和它擅不擅長這個曲風。</p>`:""}
    ${T.inst?"":`<div class="pl-next"><button class="pl-go" id="pGoRec"><small>3F 錄音室・歌詞分配</small><b>${nl?`${nw}/${nl} 句`:"還沒有歌詞"}</b><i>${nl&&nw===nl?"完成":"去分配"} →</i></button>
      <button class="pl-go" id="pGoDance"><small>4F 練習室・編舞</small><b>${DN?.has?`${Math.round(DN.score)} 分`:"還沒編"}</b><i>${DN?.has?`熟練 ${Math.round(DN.avgProf)}%`:"去編舞"} →</i></button></div>`}
    <h4>曲風</h4>
    <div class="pl-gen">${(T.inst?[0]:[0,1,2]).map(i=>`<label>${["主曲風","混合一","混合二"][i]}<select data-g="${i}">${(i?`<option value="">不混合</option>`:"")+Object.entries(FAM).map(([f,fn])=>`<optgroup label="${fn}">${Object.entries(GENRES).filter(([,g])=>g.f===f).map(([k,g])=>`<option value="${k}" ${T.g[i]===k?"selected":""}>${g.n}</option>`).join("")}</optgroup>`).join("")}</select></label>`).join("")}</div>
    <h4>情緒</h4>
    <div class="pl-mood">${MOODS.map(m=>`<button class="pchip sm${T.mood===m?" on":""}" data-mood="${m}">${m}</button>`).join("")}</div>
    <h4>製作團隊</h4>
    <div class="prods">${Object.entries(PRODS).map(([k,p])=>{const fit=T.g.filter(Boolean).every(g=>p.g.includes(g));return `<button class="prod${T.prod===k?" on":""}" data-prod="${k}">
      <b>${p.n}</b><span class="star" aria-label="${p.lv} 顆星">${"★".repeat(p.lv)}${"☆".repeat(5-p.lv)}</span><small>${p.s}</small>${fit?`<i class="fit">擅長這個曲風</i>`:""}</button>`}).join("")}</div>
    ${T.inst?`<div class="pl-next mkonly"><button class="pl-go" id="pInstExp"><small>音樂生成用</small><b>${isNative?"複製製作單":"匯出製作單"}</b></button></div>`
    :`${DN?.has?"":`<h4>編舞強度 <span class="num">${T.choreo}</span></h4><input type="range" min="1" max="5" step="1" value="${T.choreo}" id="pChoreo" aria-label="編舞強度">`}`}
  </div>
  <div class="pcol pl-res sf-scroll">
    <div class="board"><div><b>${rankText(RL.title.c.score)}</b><span>主打音源預估</span></div><div><b>${RL.salesTxt}</b><span>實體銷量</span></div>
      <div><b class="num">${Math.round(RL.quality)}</b><span>整張完成度</span></div><div><b class="num">${RL.bAvg==null?"–":Math.round(RL.bAvg)}</b><span>收錄曲平均</span></div></div>
    <h3 class="lite">製作會議筆記</h3>
    <ul class="notes">${(RL.w.length?RL.w:[["g","形式和曲目數都沒問題。"]]).map(note).join("")}${C.warns.filter(([,t])=>!/秒沒分配|一句都沒有|只有 \d+%|占了|連續獨唱|killing part|高難度/.test(t)).map(note).join("")}</ul>
  </div></div>`;
  $("#sfBody").querySelectorAll(".sf-scroll").forEach((x,i)=>{ if(y0[i]) x.scrollTop=y0[i] });
  const B=$("#sfBody");
  $("#pName").oninput=e=>{R.name=e.target.value;save()};
  B.querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>{R.type=b.dataset.rt;save();render()});
  if($("#pYear")){ $("#pYear").onchange=e=>{R.year=+e.target.value;save();render()}; $("#pMonth").onchange=e=>{R.month=+e.target.value;save();render()} }
  B.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{R.cur=b.dataset.tk;save(false);render()});
  B.querySelectorAll("[data-inst]").forEach(b=>b.onclick=()=>{ const k=b.dataset.inst, N=newInst(k,vocalTracks()[0]?.g[0]||cur().g[0]); if(k==="intro") R.tracks.unshift(N); else R.tracks.push(N); R.cur=N.id; save(); render() });
  if(T.inst) $("#pInstExp").onclick=()=>exportSheet(T);
  const add=$("#pAdd"); if(add) add.onclick=()=>{const N=newTrack("",cur().g[0]);suggest(N);R.tracks.push(N);R.cur=N.id;save();render();$("#pSong").focus()};
  $("#pSong").oninput=e=>{cur().name=e.target.value;save()}; $("#pSong").onchange=()=>render();
  if($("#pTitle")) $("#pTitle").onclick=()=>{R.title=R.cur;save();render()};
  if($("#pDel")) $("#pDel").onclick=()=>{ if(R.tracks.length<=1||!confirm("確定刪除這首?")) return; const i=R.tracks.findIndex(t=>t.id===R.cur); R.tracks.splice(i,1);
    if(R.title===R.cur) R.title=(vocalTracks()[0]||R.tracks[0]).id; R.cur=R.tracks[Math.max(0,i-1)].id; save(); render() };
  B.querySelectorAll("[data-g]").forEach(e=>e.onchange=()=>{const T=cur(),i=+e.dataset.g;T.g[i]=e.value; if(i===0){if(T.g[1]===T.g[0])T.g[1]="";if(T.g[2]===T.g[0])T.g[2]=""} if(T.g[2]&&!T.g[1]){T.g[1]=T.g[2];T.g[2]=""} save();render()});
  B.querySelectorAll("[data-mood]").forEach(b=>b.onclick=()=>{cur().mood=b.dataset.mood;save();render()});
  B.querySelectorAll("[data-prod]").forEach(b=>b.onclick=()=>{cur().prod=b.dataset.prod;save();render()});
  $("#pChoreo")&&($("#pChoreo").oninput=e=>{cur().choreo=+e.target.value;save();e.target.previousElementSibling.querySelector(".num").textContent=e.target.value}); $("#pGoDance")&&($("#pGoDance").onclick=()=>open("choreo")); $("#pChoreo")&&($("#pChoreo").onchange=()=>render());
  if($("#pGoRec")) $("#pGoRec").onclick=()=>open("recording");
  const cd=$("#cbDate"); if(cd) cd.oninput=()=>{ const v=cd.value, bx=$("#cbRivBox"); if(v&&bx) bx.innerHTML=rivalsHTML(dayOfIso(v)) };
  const cs=$("#cbSet"); if(cs) cs.onclick=()=>{ const v=$("#cbDate").value; if(!v) return; const day=dayOfIso(v);
    if(day<GS().day+14){toast2("回歸日至少要在兩週以後");return} window.setComeback(day); render() };
  const cvr=$("#cbCover"); if(cvr) cvr.onclick=()=>window.coverOpen?.();
  window.worksBind?.(B);
  const ct=$("#cbTease"); if(ct) ct.onclick=()=>window.cbTeaseOpen?.();
  const cc=$("#cbClear"); if(cc) cc.onclick=()=>{ window.gameState().comeback=null; toast2("已取消回歸日"); render() };
}

/* ---------- 回歸日(出道日固定,之後由代表決定) ---------- */
function releaseBox(){ const G=window; if(!G.promoInfo) return "";
  const P=G.promoInfo(), dd=G.DEBUT_DAY-GS().day, cvb=G.coverOpen?`<button class="pbtn ghost" id="cbCover">專輯封面</button>`:"", cv=cvb&&`<div class="prow">${cvb}</div>`;
  if(dd>0) return `<h4>發行日</h4><div class="relbox"><b>出道日 ${G.fmtGameDay?G.fmtGameDay(window.DEBUT_DAY):"2017/1/13"}</b><span>${G.debutText()}・這張是出道作品,出道當天開始四週宣傳期</span>${cv}</div>`;
  const wk=P?.active?"":window.worksBox?.()||"";   // 試聽會、作品本、開始新的一張(works.js)
  if(P?.active) return `<h4>發行日</h4><div class="relbox live"><b>宣傳期進行中</b><span>到 ${G.fmtGameDay(P.end)} 為止,結束後就能決定下一次回歸</span><div class="prow">${G.cbTeaseCan?.()?`<button class="pbtn ghost" id="cbTease">看這次的回歸預告</button>`:""}${cvb}</div></div>`;
  const cb=GS().comeback, min=GS().day+14, sug=P?Math.max(min,P.end+42):min;
  return `${wk}<h4>下一次回歸</h4><div class="relbox">${cb!=null?`<b>回歸日 ${G.fmtGameDay(cb)}</b><span>還有 ${cb-GS().day} 天。當天會舉行回歸 Showcase,接著四週宣傳期</span>${rivalsHTML(cb)}<div class="prow"><button class="pbtn ghost" id="cbClear">取消回歸日</button>${cvb}<button class="pbtn pri" id="cbTease">排預告日程</button></div>`
    :`<span>${P?`上一次宣傳期在 ${G.fmtGameDay(P.end)} 結束。`:""}建議留至少 6 週準備(${G.fmtGameDay(sug)} 以後),新歌和打歌服都準備好再回歸。</span>
      <div class="prow"><input type="date" id="cbDate" min="${isoOf(min)}" value="${isoOf(sug)}"><button class="pbtn pri" id="cbSet">定為回歸日</button></div><div id="cbRivBox">${rivalsHTML(sug)}</div>`}</div>` }
/* 那四週同期回歸的對手(2026-11-15 第 2 包之一):避開強敵還是正面對上,由代表決定 */
function rivalsHTML(day){ const L=window.stageRivalsAt?.(day); if(!L?.length) return ""; const lv=p=>p>=1.05?["很強","s3"]:p>=1.01?["偏強","s2"]:p>=.99?["相當","s1"]:["較弱","s0"];
  return `<div class="cbriv"><small>這四週同期回歸的對手</small>${L.map((r,i)=>`<span class="${lv(r.pw)[1]}" title="${esc(r.note||"")}"><i>${i+1} 週</i><b>${esc(r.n)}</b><em>${lv(r.pw)[0]}</em></span>`).join("")}</div>` }
const GS=()=>window.gameState?window.gameState():{day:0};
const isoOf=day=>{const d=dateOf(day);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const dayOfIso=v=>{const [y,m,d]=v.split("-").map(Number); return Math.round((new Date(y,m-1,d)-dateOf(0))/864e5)};

/* ---------- 錄音室 ---------- */
function fillOf(l){ if(!l.who.length) return null; if(l.who.length===1) return byId(l.who[0]).c; const n=l.who.length;
  return `linear-gradient(90deg,${l.who.map((id,i)=>`${byId(id).c} ${i/n*100}% ${(i+1)/n*100}%`).join(",")})` }
/* 2026-12-27 重排:歌詞是主角。一句一列,點歌詞才打開那一句的設定(類型、秒數、難度、刪除),
   以前每一句的下拉選單全部攤開,手機上一次只看得到半句。右邊分成評分、成員、筆記三頁;
   不常用的按鈕收進標題列的「更多」,不會蓋住歌詞。 */
let RTAB="score", LOPEN="";
function renderRec(){
  if(cur().inst){ const v=vocalTracks()[0]; if(v) R.cur=v.id }   // 純音樂不用分配歌詞
  const RL=computeRelease(), T=cur(), C=RL.res.find(x=>x.T.id===T.id).c, isT=R.title===T.id;
  const blocks=[]; let lastSi=-1;
  for(const l of C.all){ if(l.si!==lastSi){lastSi=l.si; const ins=instOf(T.secs[l.si]); if(ins>0) blocks.push(`<span class="blk inst" style="flex-grow:${ins}"></span>`)} blocks.push(l) }
  const rel=R.shareMode==="rel", sh=rel?RL.sharesAll:C.shares, sc=rel?RL.secAll:C.secOf;
  const none=C.all.filter(l=>!l.who.length), rd=+SONG_LIST?.[T.id]?.dur||0, warn=C.warns.length;
  const side={
    score:()=>`${[["歌曲品質",C.quality],["時代流行",C.trend],["製作團隊",C.prodFit],["分配公平",C.fairness],["聲線變化",C.variety],["現場穩定",C.live]].map(([n,v])=>`<div class="vu"><span>${n}</span><span class="vbar"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></span><span class="num">${Math.round(v)}</span></div>`).join("")}
      <dl class="sr-len"><div><dt>全長</dt><dd>${fmt(rd>30?rd:C.LN.t)}</dd></div>${rd>30&&Math.abs(rd-C.LN.t)>1?`<div><dt>企劃長度</dt><dd>${fmt(C.LN.t)}</dd></div>`:`<div><dt>人聲・伴奏</dt><dd>${fmt(C.LN.v)}・${fmt(C.LN.i)}</dd></div>`}<div><dt>${R.year} 年常見</dt><dd>${fmt(C.ideal)}</dd></div></dl>`,
    mem:()=>`<div class="chd"><b>分量</b><span class="seg"><button data-sm="song" class="${rel?"":"on"}">這首</button><button data-sm="rel" class="${rel?"on":""}">整張</button></span></div>
      ${M.map(m=>{const d=C.shares[m.id]-m.exp,g=C.growth[m.id],fl=C.flags[m.id],kill=C.killer.includes(m.id),center=C.center===m.id;
        const mood=!C.secOf[m.id]?["dn","心情大跌"]:d<-.07?["dn","有點失落"]:d>.08?["up","很開心,但怕被說偏心"]:["","心情平穩"];
        const ls=[]; if(kill) ls.push(isT?"拿到主打的 killing part":"拿到這首的 killing part"); if(center) ls.push("副歌站 C 位"); if(fl.length) ls.push(`${fl.slice(0,2).join("、")}很吃力,但進步快`);
        const gs=Object.entries(g).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k,v])=>`${{vocal:"唱功",rap:"Rap",expr:"表情管理"}[k]} +${Math.max(1,Math.round(v/6))}`); if(gs.length) ls.push("成長:"+gs.join("、"));
        return `<div class="sr-mem">${face(m.id)}<div><p><b style="color:color-mix(in srgb,${m.c} 66%,#2E2420)">${m.n}</b><span class="${mood[0]}">${mood[1]}</span><span class="num">${Math.round(sc[m.id])} 秒・${Math.round(sh[m.id]*100)}%</span></p>
          <span class="strk"><i style="width:${Math.min(100,sh[m.id]*250)}%;background:${m.c}"></i><em style="left:${m.exp*250}%"></em></span>${ls.length?`<small>${ls.join("・")}</small>`:""}</div></div>`}).join("")}
      <p class="sr-tip">直線是她期待的分量。</p>`,
    note:()=>`<ul class="notes dark">${(warn?C.warns:[["g","目前看起來沒有明顯問題。"]]).map(note).join("")}</ul>`};
  if(!side[RTAB]) RTAB="score";
  headActs(`<button class="cbtn pri" id="rSug">建議分配</button><button class="cbtn" id="rPlay">舞台預覽</button><button class="cbtn" id="rMore" aria-haspopup="menu">更多</button>`);
  songTabs(()=>{ LOPEN="" });
  $("#sfBody").innerHTML=`<div class="ribbon"><div class="strip">${blocks.map(l=>{if(typeof l==="string") return l; const f=fillOf(l);
      return `<button class="blk${f?"":" empty"}" style="flex-grow:${l.s};${f?`background:${f}`:""}" data-go="${l.si}-${l.li}" title="${esc(l.sec.n)}・${TYPES[l.t]}・${l.s} 秒">${l.k?"<i>★</i>":""}</button>`}).join("")}</div>
    <div class="secs">${T.secs.map((sec,si)=>`<button data-sec="${si}" style="flex-grow:${sec.lines.reduce((x,l)=>x+(+l.s),0)+instOf(sec)}">${esc(sec.n)}</button>`).join("")}</div></div>
  <div class="sr-grid">
    <div class="sr-list sf-scroll" id="rEd">
      ${T.secs.map((sec,si)=>`<section class="sr-sec" id="sec-${si}"><header class="sr-sh"><b>${esc(sec.n)}</b><small>${sec.lines.length} 句・${Math.round(sec.lines.reduce((x,l)=>x+(+l.s||0),0)+instOf(sec))} 秒</small><button class="addl" data-a="${si}" title="在這段最後加一句" aria-label="加一句">+</button><span class="sp"></span>
        ${sec.chorus?`<label>C 位<select data-c="${si}"><option value="">未指定</option>${M.map(m=>`<option value="${m.id}" ${sec.c===m.id?"selected":""}>${m.n}</option>`).join("")}</select></label>`:""}<label>伴奏<input type="number" inputmode="numeric" min="0" max="40" value="${instOf(sec)}" data-in="${si}">秒</label></header>
        ${sec.lines.map((l,li)=>{ const k=`${si}-${li}`, op=LOPEN===k; return `<div class="sr-ln${op?" open":""}${l.who.length?"":" none"}" id="ln-${k}">
          ${op?`<input class="lyr" data-ly="${k}" maxlength="80" placeholder="這句的中文歌詞" value="${esc(l.zh||"")}" aria-label="中文歌詞">`
          :`<button class="sr-tx" data-e="${k}" aria-expanded="false"><b${l.zh||l.ko?"":` class="no"`}>${esc(l.zh||l.ko||"還沒寫歌詞")}</b><small>${TYPES[l.t]}・${l.s} 秒${l.zh&&l.ko?`<span lang="ko">${esc(l.ko)}</span>`:""}</small></button>`}
          <span class="who">${M.map(m=>{const on=l.who.includes(m.id);return `<button class="mb${on?" on":""}" data-w="${k}-${m.id}" style="--c:${m.c}" aria-pressed="${on}" aria-label="${m.n}" title="${m.n}">${m.n[0]}</button>`}).join("")}</span>
          <button class="kill${l.k?" on":""}" data-k="${k}" title="killing part" aria-label="killing part" aria-pressed="${!!l.k}">★</button>
          ${op?`<div class="sr-ed">${l.ko?`<p lang="ko">${esc(l.ko)}</p>`:""}<select data-t="${k}" aria-label="類型">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${l.t===k?"selected":""}>${v}</option>`).join("")}</select>
            <select data-s="${k}" aria-label="秒數">${[...Array(12)].map((_,i)=>`<option value="${i+1}" ${Math.round(+l.s)===i+1?"selected":""}>${+l.s!==i+1&&Math.round(+l.s)===i+1?+l.s:i+1} 秒</option>`).join("")}</select>
            <select data-d="${k}" aria-label="難度">${[1,2,3,4,5].map(d=>`<option value="${d}" ${+l.d===d?"selected":""}>難度 ${d}</option>`).join("")}</select><span class="sp"></span><button class="del" data-x="${k}">刪除這句</button><button class="cbtn" data-e="${k}">收起</button></div>`:""}</div>` }).join("")}</section>`).join("")}
    </div>
    <aside class="sr-side">
      <div class="cscore"><b class="num">${Math.round(C.score)}</b><div><span>${isT?rankText(C.score):"收錄曲"}</span><small>${isT?"主打歌的預估":"影響整張完成度"}</small></div></div>
      ${none.length?`<button class="sr-todo" data-go="${none[0].si}-${none[0].li}">還有 ${none.length} 句沒分配 →</button>`:""}
      <div class="sf-tabs" role="tablist">${[["score","評分"],["mem","成員"],["note",`筆記${warn?`<i>${warn}</i>`:""}`]].map(([k,n])=>`<button role="tab" data-rt="${k}" aria-selected="${RTAB===k}">${n}</button>`).join("")}</div>
      <div class="sr-pane sf-scroll" id="rPane">${side[RTAB]()}</div>
    </aside></div>`;
  const B=$("#sfBody"), at=s=>{const [a,b]=s.split("-").map(Number);return T.secs[a].lines[b]};
  const redraw=()=>{ const y=$("#rEd")?.scrollTop||0, z=$("#rPane")?.scrollTop||0; render(); if($("#rEd")){ $("#rEd").scrollTop=y; $("#rPane").scrollTop=z } }, commit=()=>{ save(); redraw() };
  /* 只捲歌詞那一欄(scrollIntoView 會連外面的舞台一起捲) */
  const jump=(el,mid)=>{ const L=$("#rEd"); if(el&&L) L.scrollTo({top:L.scrollTop+el.getBoundingClientRect().top-L.getBoundingClientRect().top-(mid?(L.clientHeight-el.offsetHeight)/2:0),behavior:"smooth"}) };
  B.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const el=document.getElementById("ln-"+b.dataset.go); if(el){ jump(el,true); el.classList.add("flash"); setTimeout(()=>el.classList.remove("flash"),900)}});
  B.querySelectorAll("[data-sec]").forEach(b=>b.onclick=()=>jump(document.getElementById("sec-"+b.dataset.sec)));
  B.querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>{ RTAB=b.dataset.rt; redraw(); $("#rPane").scrollTop=0 });
  B.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{ LOPEN=LOPEN===b.dataset.e?"":b.dataset.e; redraw(); const el=$("#ln-"+b.dataset.e), L=$("#rEd"); if(el&&L){ const d=el.getBoundingClientRect().bottom-L.getBoundingClientRect().bottom; if(d>0) L.scrollTop+=d+4 } });
  const some=()=>T.secs.some(s=>s.lines.some(l=>l.who.length));
  $("#rSug").onclick=()=>{ if(some()&&!confirm("用建議分配蓋掉這首現在的分配?")) return; suggest(T); commit() };
  $("#rPlay").onclick=()=>window.openStagePlay?.(T);
  $("#rMore").onclick=()=>sfMenu([
    {n:isNative?"複製製作單":"匯出製作單",s:"給錄音室對話、音樂生成對話用",mk:1,f:()=>exportSheet(T)},
    {n:"匯入歌詞與分配",s:"貼上對話回傳的內容",mk:1,f:()=>importLyricsUI(T)},
    ...(T.secsBak?[{n:"還原匯入前",s:"回到上一次匯入前的分配",mk:1,f:()=>{ if(!confirm("把這首的分配還原成匯入前的樣子?")) return; T.secs=T.secsBak; delete T.secsBak; LOPEN=""; commit(); toast2("已還原匯入前的分配") }}]:[]),
    {n:"清空分配",s:"歌詞留著,每一句都改成沒有人唱",warn:1,f:()=>{ if(some()&&!confirm("清空這首的分配?歌詞會留著。")) return; T.secs.forEach(s=>s.lines.forEach(l=>l.who=[])); commit() }},
    {n:"依主曲風重設結構",s:"段落、歌詞和分配都換成新的",warn:1,f:()=>{ if(!confirm("依主曲風重設結構,現在的歌詞和分配都會清掉,確定?")) return; T.secs=template(T.g[0]); LOPEN=""; commit() }}]);
  B.querySelectorAll("[data-t]").forEach(e=>e.onchange=()=>{at(e.dataset.t).t=e.value;commit()});
  B.querySelectorAll("[data-s]").forEach(e=>e.onchange=()=>{at(e.dataset.s).s=+e.value;commit()});
  B.querySelectorAll("[data-d]").forEach(e=>e.onchange=()=>{at(e.dataset.d).d=+e.value;commit()});
  B.querySelectorAll("[data-w]").forEach(e=>e.onclick=()=>{const [a,b,id]=e.dataset.w.split("-");const l=T.secs[a].lines[b];l.who=l.who.includes(id)?l.who.filter(x=>x!==id):[...l.who,id];commit()});
  B.querySelectorAll("[data-k]").forEach(e=>e.onclick=()=>{const l=at(e.dataset.k),on=!l.k;T.secs.forEach(s=>s.lines.forEach(x=>x.k=false));l.k=on;commit()});
  B.querySelectorAll("[data-x]").forEach(e=>e.onclick=()=>{ const l=at(e.dataset.x); if((l.zh||l.ko)&&!confirm("刪除這一句?歌詞也會一起刪掉。")) return; const [a,b]=e.dataset.x.split("-").map(Number);T.secs[a].lines.splice(b,1);LOPEN="";commit()});
  B.querySelectorAll("[data-a]").forEach(e=>e.onclick=()=>{ const a=+e.dataset.a; LOPEN=`${a}-${T.secs[a].lines.push(L("main",4,2))-1}`; commit() });
  B.querySelectorAll("[data-c]").forEach(e=>e.onchange=()=>{T.secs.forEach(s=>{if(s.chorus) s.c=e.value});commit()});
  B.querySelectorAll("[data-in]").forEach(e=>e.onchange=()=>{T.secs[+e.dataset.in].inst=Math.max(0,Math.min(40,+e.value||0));commit()});
  B.querySelectorAll("[data-sm]").forEach(b=>b.onclick=()=>{R.shareMode=b.dataset.sm;save(false);redraw()});
  B.querySelectorAll("[data-ly]").forEach(e=>e.onchange=()=>{ at(e.dataset.ly).zh=e.value.trim(); save() });   // 打歌詞不重畫,免得跳掉
}
/* ---------- 歌詞、製作單、匯入歌詞與分配(2026-10-27 為 Suno 做準備;2026-10-31 錄音室對話可以回傳整段分配) ----------
   每一句可以寫中文歌詞(l.zh);音樂生成對話寫好的韓文(l.ko)用「匯入歌詞」放回來。
   「匯出製作單」把這首的曲風、氣氛、製作團隊、段落秒數、逐句分配與歌詞、killing part、編舞強弱交給音樂生成對話
   (網頁版下載 JSON,APK 複製到剪貼簿)。回傳時沿用同樣的段落名稱與句子順序。 */
function sheetOf(T){ const C=computeTrack(T), CH=window.choreoSections?.(T)||null;
  /* 2026-11-25(② R-02):有定案音檔的歌,製作單帶實際時間(每段起點、每句起唱秒數、音檔全長);sec、lengthSec 照舊是企劃秒數 */
  let TL=null; try{ if(!T.inst&&audioSynced(T)&&window.songTimeline) TL=window.songTimeline(T) }catch(e){ TL=null }
  const evAt=(si,li)=>TL?.ev.find(e=>e.si===si&&e.li===li), r2=v=>Math.round(v*100)/100;
  if(T.inst){ const ti=R.tracks.find(x=>x.id===R.title&&!x.inst)||vocalTracks()[0];   // 純音樂的製作單:沒有歌詞,交代在專輯裡的位置與跟主打的關係
    return {app:"kpop-song-sheet",ver:1,game:"完美女團",exportedAt:new Date().toISOString(),code:T.id,title:T.name||INSTK[T.inst],instrumental:true,part:INSTK[T.inst],
      release:R.name||"",releaseType:RTYPES[R.type]?.n||"",year:R.year,genres:[GENRES[T.g[0]]?.n||T.g[0]],mood:T.mood,producer:PRODS[T.prod]?.n||T.prod,lengthSec:[60,100],
      titleTrack:ti?{title:ti.name||"",genres:ti.g.filter(Boolean).map(k=>GENRES[k]?.n||k),mood:ti.mood}:null,
      tracklist:R.tracks.map(x=>x.inst?`(${INSTK[x.inst]})`:x.name||"未命名"),
      note:T.inst==="intro"?"純音樂 INTRO:專輯第一軌,沒有人聲(可以有不成句的哼唱或環境音)。用主打歌的主題動機或和聲做預告,結尾自然接到第二軌。長度 60~100 秒。":"純音樂 OUTRO:專輯最後一軌,沒有人聲。把整張專輯的情緒收起來,可以回到主打歌的旋律片段,用漸弱或餘韻結束。長度 60~100 秒。"} }
  return {app:"kpop-song-sheet",ver:1,game:"完美女團",exportedAt:new Date().toISOString(),
    code:T.id,title:T.name||"",isTitle:R.title===T.id,bpm:+T.bpm||null,...(TL?{audioSec:r2(+SONG_LIST?.[T.id]?.dur||+T.sync?.end||TL.total),timing:"有定案音檔:sec、lengthSec 是企劃秒數;實際時間看 audioSec、每段 startSec、每句 start(秒)。不要回 bpm,不要改句數與段落;只改字幕時每句只寫 ko、zh。"}:{}),release:R.name||"",releaseType:RTYPES[R.type||R.rtype]?.n||"",year:R.year,
    genres:T.g.filter(Boolean).map(k=>GENRES[k]?.n||k),mood:T.mood,producer:PRODS[T.prod]?.n||T.prod,lengthSec:Math.round(C.LN.t),
    note:"段落 sections 照遊戲的 name 與順序回傳;企劃(音樂生成對話)定的結構不一樣時,回傳完整的段落(name 與順序,可以多段、可以有同名的段落,例如第二個導歌),遊戲匯入時會照回傳的結構重建(先試算給使用者確認)。錄音室對話可以重排每段的句子(句數、who、type、sec、difficulty、killing、ko、zh),這段的人聲秒數就是匯入句子 sec 的總和(遊戲照給的,不縮放);合唱段可以給 center。只寫歌詞時沿用每段 lines 的順序。用同樣的結構回傳,遊戲在錄音室按「匯入歌詞與分配」貼上。who 是成員代號:ys 藝瑟、tr 泰梨、hy 日和、he 夏恩、hr 河嵐。type 是唱法(主唱句、高音、和聲、即興、Rap、唸白)。sec 是這句的秒數(1~12),difficulty 1~5,instSec 是這段的伴奏秒數(0~40,在企劃階段由音樂生成對話規劃;要改時在段落上寫 instSec),killing 是 killing part,dance 是這段的編舞(動作、強度 1~5、焦點成員)。members 是成員現在的能力與應有分量,analysis 是遊戲對目前分配的評估,releaseShares 是整張專輯到目前為止各人的分量(%)。",
    members:M.map(m=>({id:m.id,name:m.n,vocal:m.vocal,dance:m.dance,rap:m.rap,expr:m.expr,kor:m.kor,expectedShare:Math.round(m.exp*100)})),
    analysis:{score:Math.round(C.score),shares:Object.fromEntries(M.map(m=>[m.id,Math.round((C.shares[m.id]||0)*100)])),warnings:C.warns.filter(w=>w[0]!=="g").map(w=>w[1])},
    releaseShares:(()=>{ try{ const RL=computeRelease(); return Object.fromEntries(M.map(m=>[m.id,Math.round((RL.sharesAll[m.id]||0)*100)])) }catch(e){ return null } })(),
    sections:T.secs.map((s,si)=>({name:s.n,chorus:!!s.chorus,instSec:instOf(s),center:s.c||null,...(TL?.secs[si]?{startSec:r2(TL.secs[si].t0)}:{}),
      dance:CH?.[si]?{move:CH[si].move,energy:CH[si].energy,focus:CH[si].focus||null}:null,
      lines:s.lines.map((l,li)=>({who:l.who,type:TYPES[l.t]||l.t,sec:+l.s,difficulty:+l.d,killing:!!l.k,zh:l.zh||"",ko:l.ko||"",...(evAt(si,li)?{start:r2(evAt(si,li).t0)}:{})}))}))} }
async function exportSheet(T){ const o=sheetOf(T), txt=JSON.stringify(o,null,1), d=new Date();
  const name=`完美女團_製作單_${(T.name||"未命名").replace(/[\\/:*?"<>|]/g,"")}_${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}.json`;
  if(isNative){ toast2(await copyText(txt)?"已複製這首的製作單,可以直接貼到音樂生成對話":"複製失敗"); return }
  const u=URL.createObjectURL(new Blob([txt],{type:"application/json"})), a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000);
  toast2(`已匯出製作單(${name})`) }
const normN=x=>String(x||"").toLowerCase().replace(/[\s・·\-_.,'"!?()（）《》〈〉「」]/g,"");
const TKEY=Object.fromEntries([...Object.entries(TYPES).map(([k,v])=>[v,k]),...Object.keys(TYPES).map(k=>[k,k]),["rap","rap"],["RAP","rap"]]);
const half=x=>Math.round(x*2)/2;
/* 2026-10-31:錄音室對話的分配。整段換掉(句數可以不同)。
   2026-11-01(錄音室對話的需求):這段的人聲秒數改成「匯入句子的 sec 總和」,不再縮放回原本的長度,
   讓全長、字幕時間、分量能和 Suno 實際生成的歌對上;每句仍是 1~12 秒、0.5 秒一格 */
function allocSec(s,lines){ const before=s.lines.reduce((x,l)=>x+(+l.s||0),0);
  const L2=lines.map((y,i)=>{ const old=s.lines[i], who=[...new Set([].concat(y?.who||[]).map(String).filter(id=>byId(id)))];
    return {t:TKEY[String(y?.type||"").trim()]||old?.t||"main",s:Math.min(12,Math.max(1,half(+y?.sec>0?+y.sec:(+old?.s||3)))),d:Math.min(5,Math.max(1,Math.round(+y?.difficulty||old?.d||2))),k:!!y?.killing,who,
      zh:y?.zh!=null?String(y.zh).trim():(old?.zh||""),ko:y?.ko!=null?String(y.ko).trim():(old?.ko||"")} });
  const after=L2.reduce((x,l)=>x+l.s,0);
  return {L2,before,after} }
/* 2026-11-03(第四個大腦,〈LETTER〉):企劃(音樂生成對話)定的結構和遊戲的樣板不一樣時(例如抒情樣板只有 9 段,企劃排了 11 段、有間奏和第二個導歌),
   回傳的 JSON 寫完整的段落(name 與順序),匯入時照它重建段落:同名的段落沿用原本的句子,新的段落先放一句,再照回傳的句子換掉。
   試算視窗會先說段落要怎麼變;逐句對拍要重點;「還原匯入前」可以換回原本的結構 */
/* 2026-11-25(第九個大腦,② R-03):只寫部分段落(名字都在這首裡、順序一樣)時不算「段落重建」,照名字對;以前少寫一段就會整首只剩那幾段 */
const secSubset=(T,secs)=>{ let j=0; for(const x of secs){ while(j<T.secs.length&&T.secs[j].n!==String(x.name)) j++; if(j>=T.secs.length) return false; j++ } return true };
const secDiff=(T,secs)=>secs.length>0&&secs.every(x=>x&&x.name)&&(secs.length!==T.secs.length||secs.some((x,i)=>String(x.name)!==T.secs[i]?.n))&&!(secs.length<T.secs.length&&secSubset(T,secs));
/* 有定案音檔、遊戲已經照音檔對拍的歌:匯入不收 bpm,段落表以音檔為準 */
const audioSynced=T=>!!(T&&(T.sync?.src==="audio"||SONG_LIST?.[T.id]?.sync));
function restructure(T,secs){ const old=T.secs.map(s=>({s,u:0}));
  T.secs=secs.map(x=>{ const o=old.find(y=>!y.u&&y.s.n===String(x.name)); if(o) o.u=1; const chorus=x.chorus!=null?!!x.chorus:/副歌/.test(x.name);
    const sec={n:String(x.name),lines:o?o.s.lines:[L("main",5,3)]}; if(chorus) sec.chorus=1; if(o?.s.inst!=null) sec.inst=o.s.inst; if(chorus&&o?.s.c) sec.c=o.s.c; return sec });
  if(T.sync) delete T.sync }   // 段落換了,逐句對拍整首重點
function applyLyrics(T,src){ let n=0,ko=0,zh=0,miss=0,alloc=0,vchg=0,inst=0,re=""; const resync=[], secs=Array.isArray(src.sections)?src.sections:[], used=new Set();
  if(secDiff(T,secs)){ re=`${T.secs.length} 段 → ${secs.length} 段`; restructure(T,secs) }
  T.secs.forEach((s,si)=>{ let xi=secs.findIndex((y,yi)=>!used.has(yi)&&y?.name===s.n); if(xi<0&&secs.length===T.secs.length&&secs[si]&&!used.has(si)) xi=si;
    if(xi<0){ miss+=s.lines.length; return } used.add(xi); const x=secs[xi];
    if(x.instSec!=null&&isFinite(+x.instSec)){ const v=Math.max(0,Math.min(40,half(+x.instSec))); if(v!==instOf(s)){ s.inst=v; inst++ } }   // 2026-10-31:伴奏秒數(音樂生成對話規劃時給)
    if(!Array.isArray(x.lines)&&!x.ko&&!x.zh) return;
    const lines=Array.isArray(x.lines)?x.lines:Array.from({length:Math.max(x.ko?.length||0,x.zh?.length||0)},(_,i)=>({ko:x.ko?.[i],zh:x.zh?.[i]}));
    if(lines.length&&lines.some(y=>y&&y.who!=null)){ const n0=s.lines.length, r=allocSec(s,lines); s.lines=r.L2; alloc++; if(T.sync?.lines?.[si]&&r.L2.length!==n0){ delete T.sync.lines[si]; resync.push(s.n) }   /* 句數變了,這段的逐句對拍要重點;句數一樣就保留(2026-11-25) */ if(Math.abs(r.after-r.before)>.25) vchg++;
      if(s.chorus&&x.center!==undefined) s.c=byId(x.center)?x.center:""; n+=r.L2.length; ko+=r.L2.filter(l=>l.ko).length; zh+=r.L2.filter(l=>l.zh).length; return }
    s.lines.forEach((l,li)=>{ const y=lines[li]; if(!y){ miss++; return } if(y.ko){ l.ko=String(y.ko).trim(); ko++ } if(y.zh){ l.zh=String(y.zh).trim(); zh++ } n++ });
    if(lines.length>s.lines.length) miss+=lines.length-s.lines.length });
  if(+src.bpm>=50&&+src.bpm<=240&&!audioSynced(T)) T.bpm=Math.round(+src.bpm*100)/100;   // 2026-11-01:企劃或錄音室給的 BPM(有定案音檔以後不收,2026-11-25)
  T.lyricsAt=Date.now(); return {n,ko,zh,miss,alloc,vchg,inst,re,resync} }
const shareTxt=C=>M.map(m=>`${m.n} ${Math.round((C.shares[m.id]||0)*100)}%`).join("、");
function importLyricsUI(T){ const box=document.createElement("div"); box.className="sfmodal";
  box.innerHTML=`<div class="sfm-card"><h3>匯入歌詞與分配</h3><p>把錄音室對話(或音樂生成對話)回傳的 JSON 貼在下面,也可以選檔案。有分配(誰唱)的段落會整段換成新的分配;只有歌詞的段落照句子順序放進韓文與中文。</p>
    <textarea id="lyTxt" placeholder='{"code":"…","sections":[{"name":"主歌一","lines":[{"ko":"…","zh":"…"}]}]}'></textarea>
    <div class="sfm-row"><label class="cbtn">選檔案<input type="file" id="lyFile" accept=".json,application/json,text/plain" hidden></label><span class="sp"></span><button class="cbtn" id="lyNo">取消</button><button class="cbtn pri" id="lyGo">匯入</button></div></div>`;
  $("#songFac").appendChild(box); const close=()=>box.remove();
  $("#lyNo").onclick=close; $("#lyFile").onchange=async e=>{ const f=e.target.files?.[0]; if(f) $("#lyTxt").value=await f.text() };
  $("#lyGo").onclick=()=>{ let o; try{ o=JSON.parse($("#lyTxt").value.trim()) }catch(e){ toast2("看不懂這段內容:請貼音樂生成對話給的 JSON"); return }
    const list=Array.isArray(o)?o:Array.isArray(o.songs)?o.songs:Array.isArray(o.items)?o.items:[o]; const done=[]; let skip=0;
    for(const sg of list){ if(!sg?.sections){ skip++; continue }
      let t=R.tracks.find(x=>x.id===sg.code||x.id===sg.track)||R.tracks.find(x=>sg.title&&normN(x.name)===normN(sg.title))||R.tracks.find(x=>sg.titleZh&&normN(x.name)===normN(sg.titleZh));
      if(!t&&list.length===1){ if(!confirm(`找不到同名的歌,要把這份歌詞放進目前這首《${T.name||"未命名"}》嗎?`)) return; t=T }
      if(!t){ skip++; continue }
      const hasAlloc=sg.sections.some(x=>Array.isArray(x?.lines)&&x.lines.some(y=>y&&y.who!=null)), hasInst=sg.sections.some(x=>x?.instSec!=null), hasRe=secDiff(t,sg.sections);
      if(hasAlloc||hasInst||hasRe){ /* 先試算給使用者看,確認才換;換之前留一份,錄音室可以「還原匯入前」 */
        const C0=computeTrack(t), trial={...t,secs:JSON.parse(JSON.stringify(t.secs)),sync:t.sync?JSON.parse(JSON.stringify(t.sync)):t.sync}; const rT=applyLyrics(trial,sg); const C1=computeTrack(trial);
        const L0=lengthOf(t), L1=lengthOf(trial);
        if(!confirm(`《${t.name||"未命名"}》${hasAlloc?"會換成錄音室對話的分配":"會改伴奏秒數"}。${hasRe?`\n段落會照匯入的結構重建(${t.secs.length} 段 → ${sg.sections.length} 段:${sg.sections.map(x=>x.name).join("、")});逐句對拍要重點,編過的舞要重新對段落。${audioSynced(t)?"\n⚠ 這首已經有定案音檔,段落以音檔為準,通常不需要重建段落。":""}`:""}${!hasRe&&rT.resync?.length?`\n這幾段的句數變了,逐句對拍要重點:${rT.resync.join("、")}`:""}\n分數 ${Math.round(C0.score)} → ${Math.round(C1.score)},全長 ${Math.abs(L1.t-L0.t)>.4?`${fmt(L0.t)} → ${fmt(L1.t)}`:`${fmt(L0.t)}(不變)`}\n${shareTxt(C1)}\n要套用嗎?(之後可以在錄音室按「還原匯入前」)`)){ skip++; continue }
        t.secsBak=JSON.parse(JSON.stringify(t.secs)) }
      const r=applyLyrics(t,sg); done.push(`《${t.name||"未命名"}》${r.re?`段落 ${r.re}、`:""}${r.alloc?`換了 ${r.alloc} 段的分配、`:""}${r.inst?`${r.inst} 段的伴奏秒數、`:""}${r.n} 句(韓文 ${r.ko}、中文 ${r.zh}${r.miss?`,${r.miss} 句對不上`:""}${r.vchg?`,${r.vchg} 段的人聲秒數改了`:""}${r.resync?.length?`;要重新對拍:${r.resync.join("、")}`:""})`) }
    if(!done.length){ toast2(skip?"沒有套用":"沒有對上任何一首歌:請確認 code 或曲名"); return }
    save(); close(); render(); toast2("已匯入歌詞:"+done.join(";")+(skip?`;略過 ${skip} 份`:"")) } }
/* 給 choreo.js(練習室)用 */
/* 專輯紀錄(2026-10-29):每次出道、回歸開始時把這次的發行存一份(R.archive),MV 室、唱片室可以選以前的專輯 */
window.songsArchive=n=>{ R.archive=R.archive||[]; if(R.archive.some(a=>a.n===n)) return; R.archive.push({n,name:R.name||"",type:R.type,title:R.title,tracks:JSON.parse(JSON.stringify(R.tracks))}); delete R.undo; save() };
function albumsAll(){ const A=(R.archive||[]).map(a=>({...a,released:true})), last=A.at(-1), same=last&&last.tracks.map(x=>x.id).join()===R.tracks.map(x=>x.id).join();
  if(!same) A.push({n:(last?.n||0)+1,name:R.name||"",type:R.type,title:R.title,tracks:R.tracks,current:true}); return A }
/* 2027-01-02(works.js,試聽會):開始新的一張。上一張發行過的歌都在 R.archive 裡,從桌上收掉;還沒發行的歌、專輯紀錄都留著。
   收掉前的樣子記在 R.undo,可以放回來(只留一份,下次發行時清掉) */
const relIds=()=>new Set((R.archive||[]).flatMap(a=>a.tracks.map(t=>t.id))), oldTracks=()=>{ const I=relIds(); return R.tracks.filter(t=>I.has(t.id)) };
const blankOf=T=>!!T.blank&&!String(T.name||"").trim()&&T.g[0]===T.blank&&!T.secs.some(s=>s.lines.some(l=>l.zh||l.ko))&&!window.choreoSummary?.(T)?.has;
function fitType(){ const RT=RTYPES[R.type], n=R.tracks.length; if(!RT||n<RT.min||n>RT.max) R.type=n<=1?"digital":n<=3?"single":n<=6?"mini":"full" }   // 7 首放正規專輯(企劃室會提醒還差一首)
const snapR=()=>{ R.undo=JSON.parse(JSON.stringify({name:R.name,type:R.type,title:R.title,cur:R.cur,tracks:R.tracks})) };
function startNew(){ const I=relIds(); if(!R.tracks.some(t=>I.has(t.id))) return false; snapR(); const left=R.tracks.filter(t=>!I.has(t.id)), g=R.tracks[0]?.g[0]||"poprock";
  if(!left.some(t=>!t.inst)){ const N=newTrack("",g); suggest(N); N.blank=g; left.push(N) } R.tracks=left; R.name=""; if(!left.some(t=>t.id===R.title&&!t.inst)) R.title=left.find(t=>!t.inst).id; R.cur=R.title; fitType(); save(); return true }
/* 把試聽會或作品本的歌放進現在這張;main = 當主打的那一首 */
function addTracks(L,main){ const I=relIds(); snapR(); const old=R.tracks.some(t=>I.has(t.id)); R.tracks=R.tracks.filter(t=>!I.has(t.id)&&!blankOf(t)); if(old) R.name="";
  R.tracks.push(...L); const ok=t=>t&&!t.inst; if(main) R.title=main.id; else if(!R.tracks.some(t=>t.id===R.title&&ok(t))) R.title=(R.tracks.find(ok)||R.tracks[0]).id;
  const i=R.tracks.findIndex(t=>t.id===R.title); if(main&&i>0){ const [t]=R.tracks.splice(i,1); R.tracks.splice(R.tracks[0]?.inst==="intro"?1:0,0,t) } R.cur=(main||L[0]||R.tracks[0]).id; fitType(); save() }
function undoNew(){ const u=R.undo; if(!u) return false; Object.assign(R,u); delete R.undo; save(); return true }
window.SONGS_API={PRODS,RTYPES,newTrack,startNew,addTracks,undoNew,oldTracks,get R(){return R},cur,save,audioSync:()=>audioSync(),applyLyrics,computeTrack,lengthOf,suggest,template,render:()=>render(),open:k=>open(k),songTabs,headActs,sfMenu,vocalTracks,M,byId,instOf,fmt,GENRES,MOODS,sheetOf:T=>sheetOf(T),
  albums:albumsAll,track:id=>albumsAll().flatMap(a=>a.tracks).find(t=>t.id===id)||null};
/* 2026-11-01(2.0 第 2 包):歌曲的音檔。定案 mp3 交給主體開發,處理後放 assets/song/<歌曲代號>.m4a、寫進 assets/song/list.json;
   遊戲用歌曲代號(製作單的 code)找;T.audio(雲端 blob)有的話優先 */
let SONG_LIST=null; const songListP=fetch("assets/song/list.json",{cache:"no-store"}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>SONG_LIST=j&&typeof j==="object"?j:{});
/* 2026-11-03(〈LETTER〉):定案音檔的對拍。大腦分析 mp3 的 BPM 與每段起點,寫在 list.json 的 sync(sections 的 name 與小節)。
   這首還沒有對拍的小節(沒匯入編舞;收錄曲不編舞)而且段落名稱、順序對得上時,自動套到這首(T.sync、T.bpm 改成音檔的實際速度),
   舞台預覽、動態 MV、字幕就照 mp3 走;逐句對拍(lines)保留。段落結構換過(重建)會再套一次 */
function audioSync(){ const LS=SONG_LIST; if(!LS||!R?.tracks) return 0; let n=0;
  for(const T of R.tracks){ const a=LS[T.id]?.sync; if(!a||!Array.isArray(a.sections)) continue;
    const newer=+a.rev>0&&(+T.sync?.rev||0)<+a.rev;   // 2.0 第六個大腦:音檔分析的新版(rev)蓋過舊的小節表與逐句(舊的留在 syncPrev,可以還原)
    if(T.sync?.bars&&!newer) continue;
    if(a.sections.length!==T.secs.length||a.sections.some((x,i)=>x.name!==T.secs[i].n)) continue;
    const bars={}; a.sections.forEach((x,i)=>{ if(+x.bar>=1) bars[i]=+x.bar });
    let lines=T.sync?.lines||null;
    if(newer&&Array.isArray(a.lines)&&a.lines.length===T.secs.length){ lines={}; a.lines.forEach((L,si)=>{ if(Array.isArray(L)&&L.length===T.secs[si].lines.length) lines[si]=L.map(Number) }) }
    if(newer&&T.sync) T.syncPrev=JSON.parse(JSON.stringify(T.sync));
    T.sync={downbeat:+a.downbeat||0,bars,...(+a.end>0?{end:+a.end}:{}),src:"audio",...(+a.rev?{rev:+a.rev}:{}),...(lines?{lines}:{})}; if(+a.bpm>=50&&+a.bpm<=240) T.bpm=+a.bpm; n++ }
  return n }
/* 2026-11-25:曲名統一(11/03 定〈LETTER〉全大寫;使用者沒有自己改過名字才換) */
function nameFix(){ if(!R?.tracks) return 0; let n=0; const fix=T=>{ if(T&&T.id==="tmvdsymiw1"&&T.name==="Letter"){ T.name="LETTER"; n++ } };
  R.tracks.forEach(fix); (R.archive||[]).forEach(a=>(a.tracks||[]).forEach(fix)); return n }
songListP.then(()=>{ try{ const a=audioSync(), b=nameFix(); if(a||b) save("auto") }catch(e){ window.logErr?.("歌曲對拍",e) } });
window.songsAudioSync=()=>{ try{ if(audioSync()) save("auto") }catch(e){} };   // 舞台預覽、動態 MV 算時間軸前先套(choreo.js songTimeline)
/* 2026-11-03:錄音室的全長原本是企劃的秒數(人聲+伴奏);有定案音檔時改顯示音檔的實際長度,企劃的放在括號裡(〈Chase〉企劃 3:39、音檔 3:48) */
window.songHasAudio=T=>!!(T&&(T.audio||SONG_LIST?.[T.id]?.file));
window.songAudioURL=async T=>{ if(!T) return null; if(T.audio&&window.getBlob){ try{ const u=await getBlob(T.audio); if(u) return u }catch(e){ window.logErr?.("歌曲音檔",e) } }
  const L=SONG_LIST||await songListP; const f=L?.[T.id]?.file; return f?`assets/song/${encodeURIComponent(f)}`:null };
window.openSongFacility=open;
window.songSummary=()=>{syncSkill(); return songSummary()};

})();
