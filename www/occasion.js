"use strict";
/* =====================================================================
   場合服裝(2026-12-26):讓衣櫃裡的節日服、頒獎服、機場服在對的日子自動穿上
   - 節日(FESTS):聖誕、萬聖節、情人節、生日、出道週年、中秋、春節。衣櫃「節日」類、已經做好遊戲立繪的造型,照標籤對日子;
     派對類(聖誕、萬聖節、生日)晚上七點起大家在客廳,換上派對的衣服,過了午夜換睡衣。生病的人、代表前一天幫她挑好外出服的,不換。
   - 頒獎典禮(12/2 晚上七點)、年末歌謠祭(12/31 晚上十點半):先演一段小場景(穿「頒獎典禮」類),再出原本的結果卡片(growth.js)。
     以前一早六點就跳卡片,成員沒有出場。頒獎的次數、門檻、粉絲都沒有改。
   - 出國(S.trips):頒獎典禮前後,以及每次宣傳期結束後的兩天海外行程(粉絲見面會)。出發和回國各有一段機場的小場景(穿「機場」類,照季節)。
     不和打歌期、演唱會、里程碑、節日、生日撞期;排好之後才撞到的(例如回歸日改了)就取消。2020/2~2021/12 不出國。
   - 時間到了自動演,錯過那個時間(一次跳了好幾個時段)也會在同一天補演,跟里程碑一樣。沒有做好立繪時,照舊穿平常的衣服。
   game.js:outfitAt、blockAt、assign、tick 會問這裡(occOutfit、occBlocks、occWhere、occTick)
   ===================================================================== */
(()=>{
const N=t=>["",t], C=(t,s,to,g,r)=>({t,s,to,g,r});
const ALL=()=>M.map(m=>m.id), IDS=["ys","tr","hy","he","hr"];
const md=day=>{ const d=dateOf(day); return (d.getMonth()+1)*100+d.getDate() }, yearOf=day=>dateOf(day).getFullYear();
const debuted=day=>day>=(window.DEBUT_DAY??366);
const ill=id=>!!window.sickIs?.(id);

/* ---------- 衣櫃裡找得到、而且她穿得上的造型 ---------- */
const has=(l,re)=>re.test([l.name,...(l.tags||[])].join(" "));
const wearables=(occ,mid)=>Object.entries(ITEMS||{}).filter(([c,l])=>l&&!l.deleted&&(!l.kind||l.kind==="look")&&l.occasion===occ&&window.lookWearable?.(c,mid)).map(([c,l])=>({c,l})).sort((a,b)=>a.c<b.c?-1:1);
const inSeason=(l,day)=>!l.seasons?.length||l.seasons.includes(seasonOf(dateOf(day)));
/* 每次畫人都會問很多次:同一個問題 3 秒內不重算(立繪剛做好時最多晚 3 秒換上) */
const MEMO=new Map(); function memo(k,f){ const t=performance.now(), m=MEMO.get(k); if(m&&t-m.t<3000) return m.v; if(MEMO.size>200) MEMO.clear(); const v=f(); MEMO.set(k,{t,v}); return v }

/* ---------- 節日 ---------- */
const CHUSEOK={2016:915,2017:1004,2018:924,2019:913,2020:1001,2021:921,2022:910,2023:929,2024:917,2025:1006,2026:925,2027:915,2028:1003,2029:922,2030:912};
const SEOLLAL={2017:128,2018:216,2019:205,2020:125,2021:212,2022:201,2023:122,2024:210,2025:129,2026:217,2027:207,2028:127,2029:213,2030:203};
const BD={ys:814,tr:1221,hy:209,he:1003,hr:527};   // 同 life.js
const DAYTIME=[360,1440], NIGHT=[1080,1440];
/* key:造型的名字或標籤;dorm、out:在宿舍、在外面幾點到幾點穿;outOnly、dormOnly:只適合在外面(看燈海、返鄉)或只適合在家裡(圍裙)的那幾套 */
const FESTS=[
  {k:"xmas",key:/聖誕/,on:day=>[1224,1225].includes(md(day)),dorm:NIGHT,out:NIGHT,outOnly:/燈海/,outStrict:1,party:"聖誕派對",room:"客廳的聖誕樹亮著小燈,桌上放著插了草莓的蛋糕。"},
  {k:"halloween",key:/萬聖節/,on:day=>md(day)===1031,dorm:NIGHT,party:"萬聖節派對",room:"客廳的燈換成了橘色,桌上的南瓜燈笑得有點歪。"},
  {k:"bday",key:/生日/,on:(day,id)=>id?BD[id]===md(day):Object.values(BD).includes(md(day)),dorm:NIGHT,out:NIGHT,party:"生日派對",room:"客廳的牆上貼著手剪的生日快樂,蛋糕上的蠟燭還沒點。"},
  {k:"valentine",key:/情人節/,on:day=>md(day)===214,dorm:DAYTIME,out:DAYTIME,dormOnly:/手作|圍裙/},
  {k:"anniv",key:/週年/,first:/一週年/,on:day=>md(day)===113&&debuted(day)&&day>window.DEBUT_DAY,dorm:DAYTIME},
  {k:"chuseok",key:/中秋/,on:day=>CHUSEOK[yearOf(day)]===md(day),dorm:DAYTIME,out:DAYTIME},
  {k:"seollal",key:/春節|返鄉/,on:day=>SEOLLAL[yearOf(day)]===md(day),dorm:DAYTIME,out:DAYTIME,outOnly:/返鄉/}];
const inWin=(w,min)=>!!w&&min>=w[0]&&min<w[1];
function festLook(mid,zone,day=S.day,min=S.min){ if(ill(mid)) return null;
  for(const f of FESTS){ if(!f.on(day,mid)||!inWin(f[zone],min)) continue;
    let L=wearables("節日",mid).filter(x=>has(x.l,f.key));
    if(zone==="dorm"){ const home=L.filter(x=>!(f.outOnly&&has(x.l,f.outOnly))); if(home.length) L=home }
    else { const out=f.outOnly?L.filter(x=>has(x.l,f.outOnly)):[]; if(out.length||f.outStrict) L=out; if(f.dormOnly) L=L.filter(x=>!has(x.l,f.dormOnly)) }
    if(f.first){ const one=yearOf(day)-yearOf(window.DEBUT_DAY)===1, fit=L.filter(x=>has(x.l,f.first)===one); if(fit.length) L=fit }   // 2026-12-26:「一週年」那套只在第一年穿,之後穿別的週年服
    if(L.length) return L[(yearOf(day)+(md(day)%10))%L.length].c }
  return null }
window.festOn=(day=S.day)=>FESTS.filter(f=>f.on(day)).map(f=>f.k);

/* ---------- 出國 ---------- */
const CITY=["台北","大阪","曼谷","東京","新加坡","香港"];
const trips=()=>S.trips||(S.trips=[]);
const tripOn=(day=S.day)=>(S.trips||[]).find(t=>!t.off&&day>=t.from&&day<=t.to)||null;
const promoOn=day=>{ const P=S.promo; return !!P&&day>=P.start-1&&day<P.start+28||S.comeback!=null&&day>=S.comeback-2&&day<S.comeback+28 };
const noFly=day=>{ const y=yearOf(day), m=md(day); return y===2020&&m>=201||y===2021 };
function clearDay(day,k){ if(promoOn(day)||noFly(day)||window.mileHoliday?.(day)) return false;
  if(Object.entries(window.mileDays||{}).some(([q,d])=>d===day&&S.mile?.[q]==null)) return false;
  const c=S.concertNext?.day; if(c!=null&&(Math.abs(c-day)<=1||[7,14,21].includes(c-day))) return false;
  if(!S.concerts?.length&&Math.abs(day-(window.DEBUT_DAY+365))<=1) return false;   // 首場演唱會
  if(k!=="awards"&&(FESTS.some(f=>f.on(day))||[1201,1202,1203,1231,101].includes(md(day)))) return false;
  return true }
const clearSpan=(from,to,k)=>{ for(let d=from;d<=to;d++) if(!clearDay(d,k)) return false; return true };
const fmtS=d=>{ const x=dateOf(d); return `${x.getMonth()+1}/${x.getDate()}` };
function planTrips(){ if(!debuted(S.day)) return; const T=trips();
  if(T.length>8) T.splice(0,T.length-8);
  for(const t of T) if(!t.off&&!t.out&&t.from>=S.day&&!clearSpan(t.from,t.to,t.k)){ t.off=1; toast2(`${t.city}的行程和其他安排撞期,取消了`) }
  const y=yearOf(S.day), m=md(S.day);
  if(m>=1117&&m<=1201&&!T.some(t=>t.k==="awards"&&t.y===y)){ const from=S.day+Math.round((new Date(y,11,1)-new Date(y,dateOf(S.day).getMonth(),dateOf(S.day).getDate()))/864e5);
    if(clearSpan(from,from+2,"awards")) T.push({k:"awards",y,from,to:from+2,city:"香港"}) }
  const P=S.promo; if(P&&S.day>=P.start+28&&S.day<=P.start+45&&S.tourN!==P.n){ S.tourN=P.n;
    for(let d=Math.max(P.start+33,S.day+3);d<=P.start+52;d++) if(clearSpan(d,d+1,"tour")&&!T.some(t=>!t.off&&d<=t.to+1&&d+1>=t.from-1)){ const t={k:"tour",n:P.n,from:d,to:d+1,city:CITY[(P.n-1)%CITY.length]}; T.push(t);
      window.phoneSay?.("group",[["ys",`行程表出來了!${fmtS(d)} 去${t.city},粉絲見面會!`,"smile"],["hr",`${t.city}!!行李箱我現在就要開始收!`,"laugh"],["tr","……還有好幾天。","neutral"]]); break } } }

/* ---------- 頒獎典禮、年末歌謠祭 ---------- */
const GALA={awards:{md:1202,at:1140,flag:"awardYear",n:"頒獎典禮",n2:"ASIA MUSIC AWARDS",bg:"assets/bg/ev_awards.webp",dur:120},
  fest:{md:1231,at:1350,flag:"festYear",n:"年末歌謠祭",n2:"年末歌謠大祭典",bg:"assets/bg/ev_festival.webp",dur:60}};
const galaOn=day=>debuted(day)?Object.keys(GALA).find(k=>GALA[k].md===md(day))||null:null;
/* 出道那年的頒獎典禮穿「新人」那套;其他的每年輪流,同一年的兩場不穿同一套 */
function galaLook(mid,k,day=S.day){ const y=yearOf(day), L=wearables("頒獎典禮",mid).filter(x=>inSeason(x.l,day)), rk=x=>/新人/.test((x.l.name||"")+(x.l.concept||""));
  const first=y===yearOf(window.DEBUT_DAY); if(first&&k==="awards"){ const r=L.find(rk); if(r) return r.c }
  const O=L.filter(x=>!rk(x)), P=O.length?O:L; return P.length?P[(y+(k==="fest"?1:0))%P.length].c:null }
function airLook(mid,day=S.day){ const L=wearables("機場",mid).filter(x=>inSeason(x.l,day)); if(!L.length) return null; const t=tripOn(day), i=Math.max(0,(S.trips||[]).indexOf(t)); return L[(i*2+(t&&day===t.to?1:0))%L.length].c }

/* ---------- game.js 的 outfitAt 會問:現在要穿哪套(null = 照平常) ---------- */
window.occOutfit=(mid,room,slot)=>{ try{ const w=typeof V!=="undefined"&&V?.scene?.wear; if(w) return memo("s|"+w+"|"+mid+"|"+S.day,()=>w==="air"?airLook(mid):galaLook(mid,w));
  if(slot!==S.slot) return null; const g=PL[room]?.g, zone=g==="宿舍"?"dorm":!g||g==="外面"&&room!=="court"?"out":null; if(!zone) return null;
  if(zone==="out"){ const at=String(S.where?.[mid]||""); if(at.startsWith("外出:")){ if(tripOn()&&!/典禮|見面會/.test(S.doing?.[mid]||"")) return memo("a|"+mid+"|"+S.day,()=>airLook(mid)); if(galaOn(S.day)&&/典禮|歌謠祭/.test(at+(S.doing?.[mid]||""))) return memo("g|"+mid+"|"+S.day,()=>galaLook(mid,galaOn(S.day))) }
    if(S.wearPick?.[mid]?.day===S.day) return null }   // 代表昨天幫她挑好今天出門要穿的
  if(S.wearSet?.[mid]?.[zone==="out"?"外出":slot===4?"睡衣":"居家"]?.d===S.day) return null;   // 代表今天才在衣櫃幫她換上的
  if(!FESTS.some(f=>f.on(S.day,mid))) return null;
  return memo(`f|${mid}|${zone}|${S.day}|${Math.floor(S.min/10)}`,()=>festLook(mid,zone)) }catch(e){ window.logErr?.("場合服裝",e); return null } };

/* ---------- 那幾天的作息 ---------- */
const all=p=>({all:{[p]:1}}), VAN="外出:保母車", AIR="外出:仁川機場", ABR="外出:海外行程";
const HOME=[{at:1110,n:"宿舍時間",w:{all:{living:3,kitchen:1,bedroom:1}},doing:{he:"整理行李",hr:"分伴手禮"}},{at:1440,n:"睡覺",w:{all:{bedroom:1}},doing:{tr:"還在寫詞"}}];
function tripBlocks(t,day){ const c=t.city;
  if(day===t.from) return [{at:360,n:"起床",w:{all:{bedroom:3,kitchen:1},he:{kitchen:3}},doing:{he:"做早餐",hr:"重新檢查行李"}},{at:510,n:"出發",w:all(VAN),pdo:"往機場"},{at:600,n:"仁川機場",w:all(AIR),pdo:"等登機"},{at:720,n:"飛機",w:all(ABR),pdo:`飛往${c}`},
    {at:1080,n:t.k==="tour"?"粉絲見面會":"彩排",w:all(ABR),pdo:t.k==="tour"?`${c}・粉絲見面會`:`${c}・典禮彩排`},{at:1320,n:"飯店",w:all(ABR),pdo:`${c}・飯店休息`}];
  if(day===t.to) return [{at:360,n:"飯店",w:all(ABR),pdo:`${c}・飯店休息`},{at:660,n:"飛機",w:all(ABR),pdo:"搭機回首爾"},{at:960,n:"仁川機場",w:all(AIR),pdo:"剛下飛機"},{at:1050,n:"回宿舍",w:all(VAN),pdo:"回宿舍的車上"},...HOME];
  return [{at:360,n:"飯店",w:all(ABR),pdo:`${c}・飯店休息`},{at:600,n:"彩排",w:all(ABR),pdo:`${c}・典禮彩排`},{at:1080,n:"頒獎典禮",w:all(ABR),pdo:`${c}・頒獎典禮`},{at:1380,n:"飯店",w:all(ABR),pdo:`${c}・飯店休息`}] }
const lunar=day=>CHUSEOK[yearOf(day)]===md(day)?"中秋":SEOLLAL[yearOf(day)]===md(day)?"春節":"";
const PARTY={living:4,kitchen:1};
window.occBlocks=(day,base)=>{ try{ const t=tripOn(day); if(t) return tripBlocks(t,day);
  if(S.promo&&day>=S.promo.start&&day<S.promo.start+28) return null;   // 宣傳期照打歌的行程(回宿舍後一樣會換上節日的衣服)
  const g=galaOn(day); if(g) return [...base.filter(b=>b.at<1080),{at:1080,n:GALA[g].n,w:all("外出:"+GALA[g].n),pdo:GALA[g].n},{at:g==="fest"?1500:1320,n:"睡覺",w:{all:{bedroom:1}},doing:{}}];
  if(window.mileHoliday?.(day)) return null; if(lunar(day)) return DAILY.SCHED.sun;   // 2017 年以後的中秋、2018 年以後的春節:放假一天,在宿舍穿韓服過節
  const f=FESTS.find(f=>f.party&&f.on(day)); if(!f) return null;
  return [...base.filter(b=>b.at<1140||b.at>=1320),{at:1140,n:f.party,w:{all:PARTY,he:{kitchen:1,living:2}},doing:{he:f.k==="halloween"?"":"切蛋糕"}}].sort((a,b)=>a.at-b.at) }catch(e){ window.logErr?.("場合作息",e); return null } };
/* 人在國外或典禮上時,邀約、深夜事件不會把她們留在首爾;生病的那位在宿舍休息 */
window.occWhere=()=>{ const {b}=blockAt(), p=Object.keys(b.w?.all||{})[0]||""; if(!(tripOn()||galaOn(S.day))||!p.startsWith("外出:")||(!tripOn()&&promoOn(S.day))) return; for(const id of ALL()) if(!ill(id)){ S.where[id]=p; if(S.doing) S.doing[id]=b.pdo||b.n } };
window.occAway=(day=S.day)=>!!tripOn(day);
const partyNow=()=>{ const f=FESTS.find(f=>f.party&&f.on(S.day)); return f&&blockAt().b.n===f.party?f:null };
const _rl=window.roomLine; window.roomLine=base=>{ try{ const f=base==="living"&&partyNow(); if(f) return f.room }catch(e){} return _rl?.(base) };

/* ---------- 手機「行程」 ---------- */
const hm2=m=>`${String(Math.floor(m/60)%24).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`;
const _it=window.promoItin; window.promoItin=()=>{ const t=tripOn(), now=S.min; if(!t) return _it?.()||null;
  const B=tripBlocks(t,S.day).filter(b=>b.pdo); return {head:`${t.city}・${t.k==="awards"?"頒獎典禮":"海外行程"}`,rows:B.map((b,i)=>{ const e=B[i+1]?.at??(S.day===t.to?1110:1800); return {t:hm2(b.at),n:b.n,sub:esc(b.pdo),st:now>=e?"done":now>=b.at?"now":""} })} };
const _wt=window.promoWeekText; window.promoWeekText=day=>{ const t=tripOn(day); if(t) return {html:t.k==="awards"&&md(day)===1202?"<em>頒獎典禮</em>・ASIA MUSIC AWARDS":`<em>${esc(t.city)}</em>・${day===t.from?"出發":day===t.to?"回國":"海外行程"}`};
  const w=_wt?.(day); if(w) return w; if(lunar(day)&&!promoOn(day)) return {html:lunar(day)+"・休假",stop:1}; const g=galaOn(day); return g?{html:`<em>${GALA[g].n}</em>・${hm2(GALA[g].at)}`}:null };

/* ---------- 小場景 ---------- */
const OUT={
 ys:{L:[N("(出境大廳的玻璃牆外,飛機一架一架排著隊。五個行李箱也排成一排。)"),["ys","護照、機票、耳機、充電線……大家,再摸一次口袋!","serious"],["hr","摸到了!是橘子!","laugh"],["ys","……我問的是護照。","pout"],["ys","好,五個人都到齊了。每次在機場數人頭,都覺得自己像導遊。","smile"]],
  C:[C("「導遊,那妳自己的護照呢?」","開玩笑","ys",2,[["ys","在這……欸?啊,有有有!嚇死我了!","surprise"],["tr","……隊長也會慌。","smile"]]),C("「有妳在,我很放心。」","鼓勵","ys",2,[["ys","……到了我會傳訊息。五個人都平安,我才睡得著。","shy"]]),C("(幫她把行李箱推上輸送帶。)","出手幫忙","ys",2,[["ys","啊,那個很重!裡面有大家的暖暖包和藥……好啦,謝謝代表。","smile"]])]},
 tr:{L:[N("(泰梨戴著一邊的耳機,靠在行李箱上。遠處有快門的聲音。)"),["tr","……機場的燈,太白了。","neutral"],["he","可是妳剛剛走進來的時候,連排隊的人都回頭了耶~","laugh"],["tr","他們在看時刻表。","neutral"],["tr","以前從洛杉磯飛來,一個人。現在……很吵。","smile"]],
  C:[C("「吵一點,飛得比較快。」","陪著","tr",2,[["tr","……嗯。起飛以後就會睡成一團,更吵。","smile"]]),C("「路上寫的歌詞,回來讓我看。」","鼓勵","tr",2,[["tr","……一行。最多給你看一行。","shy"]]),C("「另一邊耳機,借我聽一首?」","開玩笑","tr",2,[["","(她看了看時間,把另一邊遞過來。)"],["tr","……一首。聽完我就要走了。","shy"]])]},
 hy:{L:[N("(日和站在玻璃牆前,用手指數著外面的飛機。)"),["hy","代表,那一架尾巴是藍色的!我第一次來韓國,也是坐藍色的。","smile"],["hy","那時候會說的韓文,只有「你好」跟「廁所在哪裡」。","laugh"],["ys","很實用啊。","laugh"],["hy","現在會說很多了。「我們出發了」也會說。","moved"]],
  C:[C("「那就說一次。我聽。」","鼓勵","hy",2,[["hy","……代表,我們出發了!行ってきます!","laugh"]]),C("「回來的時候,說『我們回來了』。」","陪著","hy",2,[["hy","はい!兩句都會說。所以代表要在喔。","shy"]]),C("(把靠窗的登機證換給她。)","出手幫忙","hy",2,[["hy","窗邊!……可以一路看到雲了。謝謝代表。","moved"]])]},
 he:{L:[N("(夏恩打開手提袋,裡面是六個飯糰,每一個都貼了名字。)"),["he","飛機餐來之前先墊一下~這個是代表的,海苔包最多的那個。","smile"],["hr","歐尼,我的可以現在吃嗎?","smile"],["he","妳的五分鐘前就吃掉了。那是第二個。","wink"],["he","我不在的時候,代表也要好好吃飯喔。我會問的。","smile"]],
  C:[C("「我會拍照回報。每一餐。」","開玩笑","he",2,[["he","說好了!拍泡麵的話,扣分~","laugh"]]),C("「謝謝。這是幾點起來做的?」","陪著","he",2,[["he","……四點半。被發現了。飛機上會睡啦。","shy"]]),C("「在外面,也讓別人照顧妳一下。」","安慰","he",2,[["he","……哎唷。要上飛機了還講這種話。","moved"]])]},
 hr:{L:[N("(河嵐推著行李車跑了半圈,被藝瑟用眼神叫回來。)"),["hr","代表!我的行李箱是空的一半!","laugh"],["tr","……忘了帶?","surprise"],["hr","才不是!那一半是要裝伴手禮的!","laugh"],["hr","代表想要什麼?趁我還沒把預算花光,快說!","smile"]],
  C:[C("「妳們五個平安回來。」","陪著","hr",2,[["hr","……那個不用花錢啦!","shy"],["hr","好,第一名寫這個。第二名呢?","laugh"]]),C("「最奇怪的那種零食。」","開玩笑","hr",2,[["hr","交給我!我最會找怪的了!","laugh"],["he","完了,全車都要試吃……","laugh"]]),C("「記得把嗓子顧好,過去還要唱。」","鼓勵","hr",2,[["hr","嗯!圍巾、水壺、喉糖,三個都有!","serious"]])]}};
const BACK={
 ys:{L:[N("(入境大廳的門滑開。藝瑟走在最後面,一邊走一邊回頭數人。)"),["ys","一、二、三、四……加我,五個。代表,全員帶回來了!","smile"],["ys","台下有人舉著韓文的牌子,寫「隊長辛苦了」。我差點唱不下去。","moved"]],
  C:[C("「隊長,辛苦了。這句是韓文版。」","鼓勵","ys",2,[["ys","……不要兩次啦。這次真的會哭。","shy"]]),C("(接過她手上的行李箱。)","出手幫忙","ys",2,[["ys","那……到車上之前,我就不當隊長了喔。","smile"]])]},
 tr:{L:[N("(泰梨把帽簷壓得很低。看到你,她把一邊的耳機拿了下來。)"),["tr","……回來了。","smile"],["he","她在飛機上寫了一整張紙喔!","wink"],["tr","……夏恩。","pout"],["tr","……一行。說好的。車上給你看。","shy"]],
  C:[C("「我等了一整路。」","陪著","tr",2,[["tr","……飛的是我們,你等什麼。","smile"]]),C("「先睡。歌詞不會跑掉。」","安慰","tr",2,[["tr","……嗯。那到了叫我。","neutral"]])]},
 hy:{L:[N("(日和一看到你就用力揮手,行李箱差點自己滑走。)"),["hy","ただいま!……啊,不對。我們回來了!","laugh"],["hy","主持人問我,家在哪裡。我想了一下,說『兩個』。","shy"]],
  C:[C("「歡迎回到其中一個。」","陪著","hy",2,[["hy","……はい。我回來了。","moved"]]),C("「兩個都有人在等妳。」","安慰","hy",2,[["hy","……嗯。所以坐飛機,也不害怕。","smile"]])]},
 he:{L:[N("(夏恩的行李箱比出發時重了一倍,推起來歪歪的。)"),["he","代表~有沒有好好吃飯?臉給我看看。","smile"],["ys","人都還沒走出來就在問這個……","laugh"],["he","很重要啊!對了,那邊的調味料我買了三罐,明天早餐就用。","wink"]],
  C:[C("「有吃。可是沒有妳做的好吃。」","稱讚","he",2,[["he","……這句話很會喔。好啦,明天多煎一顆蛋。","shy"]]),C("「明天早餐我來。妳們睡晚一點。」","出手幫忙","he",2,[["he","真的?……那我鬧鐘關掉囉。真的關掉囉?","moved"]])]},
 hr:{L:[N("(門一開,河嵐就抱著一個鼓鼓的紙袋衝了出來。)"),["hr","代表!!伴手禮!這個是代表的,這個也是,這個是我在飛機上忍住沒吃的!","laugh"],["tr","……她忍了二十分鐘。","neutral"],["hr","最後一首歌,大家用韓文一起唱耶!每個字都對!","moved"]],
  C:[C("「忍了二十分鐘的,一起吃。」","陪著","hr",2,[["hr","等的就是這句!一人一半!","laugh"]]),C("「她們練了多久,才會唱每個字啊。」","鼓勵","hr",2,[["hr","……對耶。那我下次,也要學她們的話唱一首。","serious"]])]}};
/* 飛頒獎典禮時,最後多一句 */
const TO_AWARDS=["ys","典禮是明天晚上。代表的位子,在我們後面那一排喔。","smile"];
const FROM_AWARDS=N("(昨晚典禮的照片,還在旁邊的大螢幕上輪播。她們自己先不好意思地別開了臉。)");
const GSC={
 awards1:{L:[N("(紅毯從門口一路鋪到台前。五個人站在最邊邊的桌子旁,背挺得很直。)"),["hr","椅子有寫名字耶……是我們的名字!印的!","surprise"],["hy","代表,這個可以帶回家嗎?","shy"],["ys","不行。……可是,可以拍照。","wink"],["tr","……去年這時候,我們還在月評。","neutral"],["he","好了好了,坐下。裙子和衣襬都順一下,鏡頭會掃過來喔~","smile"]],
  C:[C("「今天,妳們就是來被看見的。」","鼓勵","ys",2,[["ys","……好。大家,下巴抬高。","serious"]]),C("「不管叫到誰,我都會拍手拍最大聲。」","陪著","hr",2,[["hr","那叫到我們的話,要拍到手痛喔!","laugh"]]),C("(把那張名牌悄悄拍下來,傳到群組。)","出手幫忙","hy",2,[["hy","……有了!手機裡的,就可以帶回家了。","moved"]])]},
 awards2:{L:[N("(紅毯兩側的閃光燈連成一片。五個人走到定位,一起停下,一起轉身。)"),["he","今天的衣服,連我自己都多看了兩眼~","wink"],["tr","……第一年,我們坐在最邊邊那桌。","smile"],["hy","今年看得到舞台的正中間!","laugh"],["ys","所以更不能忘記邊邊的樣子。對吧,代表?","serious"]],
  C:[C("「妳們走到哪一桌,我都記得最邊邊那張。」","陪著","ys",2,[["ys","……嗯。那就一起記得。","moved"]]),C("「轉身的時機,五個人一秒不差。」","稱讚","tr",2,[["tr","……在走廊練了三次。不要說出去。","shy"]]),C("「等一下上台,慢慢走就好。」","安慰","hr",2,[["hr","慢慢走、慢慢走……我的腳已經想用跑的了!","laugh"]])]},
 fest:{L:[N("(後台的走廊擠滿了人,到處都是新年快樂。上台前,五個人圍成一圈。)"),["ys","今年最後一個舞台了。大家,手。","serious"],["hr","今年最後一次喊口號!我要喊最大聲!","laugh"],["tr","……留一點給副歌。","neutral"],["hy","代表的手也要!少一隻,不可以。","pout"],["he","對對對,快點。燈要暗了~","smile"]],
  C:[C("(把手疊到最上面。)","陪著","hy",2,[["hy","六隻!……好暖和。","moved"],["ys","走吧。把今年,好好唱完。","smile"]]),C("「結束以後,今年剩下的時間歸妳們。」","鼓勵","he",2,[["he","真的?那我要去看河邊的雪!說好了喔~","laugh"]]),C("「今年的妳們,我一個舞台都沒忘。」","稱讚","tr",2,[["tr","……上台前不要講這種話。妝會花。","shy"]])]}};
const AIRBG=l=>`assets/bg/airport_${l}.webp`;
let RUN=false, QUIT=null;   // QUIT:場景開著,中途按「離開」時要做的事(不會整段重演,典禮的結果卡片照出)
/* 五個人的衣服先讀好(最多等 2.5 秒),進場時就是對的那套 */
async function warm(look){ const ks=[]; for(const id of ALL()){ const c=look(id); if(c){ window.needDyn?.(c,id); ks.push(c+"@"+id) } } const t=performance.now(); while(ks.some(k=>!window.DYN?.[k])&&performance.now()-t<2500) await new Promise(r=>setTimeout(r,80)) }
async function scene(o){ RUN=true;
  try{ setPause("occ",true); await warm(o.look); setPause("occ",false);
    const who=ALL().filter(id=>!ill(id)), L=o.sn.L.filter(l=>!l[0]||who.includes(l[0])), C0=o.sn.C.filter(c=>who.includes(c.to));
    if(typeof V!=="undefined"&&V){ RUN=false; return }
    QUIT=o.quit;
    window.visitScene(o.room,{wear:o.wear,who,n:o.n,sub:o.sub,bg:o.bg,sn:{code:o.code,type:"promo",member:o.id,who,nodes:{start:{L,C:C0}}},done:()=>{ RUN=false; QUIT=null;
      for(const id of who){ const s=S.m[id]; if(s) s.mood=Math.max(0,Math.min(100,(s.mood||0)+5)) } who.forEach((x,j)=>setTimeout(()=>window.fx?.(x,"心情 +5"),j*200));
      o.done?.(); window.spendTime?.(o.dur,o.n); save(true) }});
    if(!V){ RUN=false; QUIT=null } }
  catch(e){ RUN=false; setPause("occ",false); window.logErr?.("場合",e) } }
function airport(t,dir){ const id0=IDS[((t.n||t.y||0)*2+(dir==="in"?1:0)+(t.k==="awards"?3:0))%5], id=ill(id0)?IDS.find(x=>!ill(x)):id0, B=(dir==="out"?OUT:BACK)[id], L=[...B.L];
  if(t.k==="awards"){ if(dir==="out") L.push(TO_AWARDS); else L.splice(1,0,FROM_AWARDS) }
  return scene({room:"airport",wear:"air",look:airLook,id,code:`occ-air-${dir}-${id}`,n:"仁川機場",sub:dir==="out"?`出發・${t.city}`:`回國・${t.city}`,bg:AIRBG(dir==="in"&&(md(S.day)>=1101||md(S.day)<=215)?"evening":"day"),dur:30,sn:{L,C:B.C},
    quit:()=>{ const x=trips().find(x=>x.from===t.from); if(x) x[dir]=1 },
    done:()=>{ t[dir]=1; if(dir==="out") window.phonePost?.({id,lines:[[id,POST[id].replace("{c}",t.city)]],img:AIRBG("day"),code:`occ-post-${t.from}`}) }}) }
const POST={ys:"{c},我們來囉!行李五個、人五個,都到齊了。",tr:"{c}。……等一下見。",hy:"{c}に行ってきます!飛機的窗戶,今天是我的!",he:"出發去{c}~大家今天有好好吃飯嗎?",hr:"{c}!!!我帶了半個空行李箱去找你們!!"};
function gala(k){ const G=GALA[k], y=yearOf(S.day), first=y===yearOf(window.DEBUT_DAY), t=tripOn();
  return scene({room:"gala",wear:k,look:id=>galaLook(id,k),id:"ys",code:`occ-gala-${k}${first?1:2}`,n:G.n,sub:`${G.n2}${t?"・"+t.city:""}`,bg:G.bg,dur:G.dur,sn:k==="fest"?GSC.fest:first?GSC.awards1:GSC.awards2,quit:()=>result(k,y),done:()=>result(k,y)}) }
function result(k,y){ const f=GALA[k].flag; if(S[f]===y) return; S[f]=y; setTimeout(()=>(k==="awards"?window.yearAwards:window.yearFestival)?.(y),700) }
/* 一次跳過了整個晚上(或舊版存檔):不演場景,隔天起補結果卡片 */
function lateCard(){ const y=yearOf(S.day), m=md(S.day);
  if(m>1202&&m<=1209&&S.awardYear!==y){ S.awardYear=y; window.yearAwards?.(y); return true }
  if(m>=101&&m<=107&&debuted(S.day-m+100)&&S.festYear!==y-1&&y-1>=yearOf(window.DEBUT_DAY)){ S.festYear=y-1; window.yearFestival?.(y-1); return true }
  return false }
let WARMED="";
window.occQuit=()=>{ if(!QUIT||V) return; const f=QUIT; QUIT=null; RUN=false; f(); save(true) };
window.occTick=()=>{ if(!debuted(S.day)) return;
  if(RUN){ window.occQuit(); return }
  const t=tripOn(), g=galaOn(S.day), y=yearOf(S.day);
  const todo=[]; if(t&&S.day===t.from&&!t.out) todo.push([600,()=>airport(t,"out"),airLook]); if(t&&S.day===t.to&&!t.in) todo.push([960,()=>airport(t,"in"),airLook]);
  if(g&&S[GALA[g].flag]!==y) todo.push([GALA[g].at,()=>gala(g),id=>galaLook(id,g)]);
  if(!todo.length&&!(md(S.day)<=107||md(S.day)>1202&&md(S.day)<=1209)) return;
  const nx=todo.find(x=>S.min<x[0]&&S.min>=x[0]-60); if(nx&&WARMED!==S.day+"|"+nx[0]){ WARMED=S.day+"|"+nx[0]; for(const id of ALL()){ const c=nx[2](id); if(c) window.needDyn?.(c,id) } }
  if(V||D||window.cineBusy?.()||document.querySelector(".bigev:not(.out),#cgView,#meet,#welc,#exitv,#cnView")||document.querySelector("#facility:not(.hide)")) return;
  const now=todo.find(x=>S.min>=x[0]); if(now){ now[1](); return }
  if(!g) lateCard() };

/* ---------- 每天開始:排行程、早上的群組訊息 ---------- */
const _ds=window.timelineOnDayStart;
window.timelineOnDayStart=()=>{ _ds?.(); try{ planTrips(); const t=tripOn(), g=galaOn(S.day);
  if(t&&S.day===t.from) window.phoneSay?.("group",[["ys",`今天飛${t.city}!八點半集合,十點在機場見。代表也來送我們吧?`,"smile"],["he","飯糰我包好了~六個!","laugh"]]);
  else if(t&&S.day===t.to) window.phoneSay?.("group",[["hr",`下午四點到仁川!代表會來接我們嗎?有${t.city}的伴手禮喔!`,"laugh"]]);
  else if(g==="awards") window.phoneSay?.("group",[["ys","今天晚上七點,頒獎典禮。……我從早上就吃不下東西。","shy"],["he","那可不行。我盯著她吃了,代表放心~","smile"]]);
  else if(g==="fest") window.phoneSay?.("group",[["hy","今年最後一天!晚上十點半,歌謠祭。結束以後,代表不可以先回家喔。","smile"]]) }catch(e){ window.logErr?.("場合行程",e) } };
window.OCC={festLook,airLook,galaLook,tripOn,planTrips,FESTS,CHUSEOK,SEOLLAL,airport,gala,OUT,BACK,GSC,get busy(){ return RUN }};   // 自動檢查用
})();
