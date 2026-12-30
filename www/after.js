"use strict";
/* =====================================================================
   挫折要有戲,不扣分(2026-12-30,玩法評估第 4 項)
   ① 打歌結束的晚上:回到宿舍之後,客廳有三個人在聊今天的舞台。三種版本各兩段:拿到一位、差一點(總分差不到 4%)、差很多。
      沒拿到一位的版本會講到輸最多的是哪一項(stage.js 的 gap),代表的其中一個回應說的是那一項靠什麼。
      自己上台或沒去電視台(自動上台)都有。同一段 30 天內不重演、兩段之間至少隔 3 天;第一個一位那晚不排(那天有自己的劇情)。
   ② 月評被老師點名的晚上:這個月進步最少的那一位(growth.js 的月評卡會寫),當天晚上自己留在練習室或錄音室。
      走進去是她一個人的一段,每人一段;陪完她那一項多進步一點、壓力少一點。連兩個月不點同一個人。
   都不扣任何東西:沒去就過去了,好感、心情、能力都不會少。
   資料:S.aft={show:{day,ver,k,code,done},ev:{day,id,k,done},evLast,seen:{代號:哪一天},last}
   ===================================================================== */
(()=>{
const CAT={digital:"音源",sales:"實體銷量",views:"播放數",social:"社群熱度",stage:"舞台評價"};
/* 代表的回應:那一項靠什麼(照 stage.js 的算法) */
const REP={digital:"「音源看的是歌和話題。這一項交給我。」",sales:"「實體銷量看的是粉絲有多少。這個急不來,我們慢慢累積。」",views:"「播放看的是直拍和舞台。下一場的鏡頭我再想想。」",
  social:"「社群熱度看的是記憶點和 Ending。下一場我再安排。」",stage:"「舞台評價看的是熟練度、造型和體力。明天的練習我陪妳們。」"};
const off=k=>k!=="stage";   // 不是當天在台上能追回來的項目
const TR1=k=>k==="stage"?"差最多的是舞台評價。這個是我們自己的。":`差最多的是${CAT[k]}。不是今天在台上能追的。`;
const TR2=k=>k==="stage"?"差最多的是舞台評價。那是五個人的事,不是妳一個人的。":`差最多的是${CAT[k]}。不是妳的聲音。`;
const HY1=k=>`夏恩歐尼,我查了分數。差最多的是${CAT[k]}。`;
const HY2=k=>off(k)?`差最多的是${CAT[k]}。這個,今天的舞台再好也追不上。`:"差最多的是舞台評價。這個,明天開始可以練。";
/* 三種版本各兩段;who 是在場的三個人(當晚會被帶到客廳) */
const SHOW={
 win:[
  {who:["ys","he","hr"],sc:"(宿舍客廳的桌上放著今天的獎盃。三個人圍著它,誰也不敢先碰。)",
   L:()=>[["hr","隊長,獎盃可以摸嗎?摸了會不會掉漆?","surprise"],["ys","應該不會。老實說,我每次都不太敢摸。","laugh"],["he","那放哪裡?電視上面?冰箱上面?","smile"],["hr","冰箱上面!這樣每次拿東西吃都看得到!","laugh"],["ys","好吃的東西配獎盃,熱量是零喔。","wink"],["he","隊長,這句已經變成我們家的家訓了。","laugh"],["ys","啊,代表!你來決定,獎盃放哪裡?","smile"]],
   C:()=>[{t:"「放在大家每天都會經過的地方。」",s:"鼓勵",to:"ys",g:2,r:[["ys","那就玄關。出門前看一眼,回來再看一眼。","smile"],["hr","我要每天跟它說早安!","laugh"]]},
    {t:"「先讓我看看今天最辛苦的三個人。」",s:"陪著",to:"he",g:2,r:[["he","欸,幹嘛突然這樣。我們很好啦,只是腳有一點抖。","shy"],["ys","我也是。坐下來才發現的。","laugh"]]}]},
  {who:["tr","hy","hr"],sc:"(客廳的電視開著,在重播今天的舞台。泰梨拿著遙控器,一直倒回同一個地方。)",
   L:()=>[["hy","泰梨歐尼,這裡已經看第四次了。","smile"],["tr","因為這一拍,五個人的手是同一個高度。妳看。","serious"],["hr","真的耶!我的手有跟上!再倒一次!","laugh"],["hy","拿到一位很高興。不過我更高興的是這一拍。","smile"],["tr","嗯。獎盃是今天的。這一拍是我們的。","smile"],["tr","代表。坐。你也要看這一拍。","smile"]],
   C:()=>[{t:"「再倒一次。我想看清楚。」",s:"陪著",to:"tr",g:2,r:[["tr","OK。看好,就是這裡。","smile"],["hr","第五次了!每次看都還是很帥!","laugh"]]},
    {t:"「今天的一位,是這一拍一拍換來的。」",s:"鼓勵",to:"hy",g:2,r:[["hy","是。所以明天也要從第一拍開始。","serious"],["tr","她連慶祝都很認真。","laugh"]]}]}],
 close:[
  {who:["tr","hr","ys"],sc:"(客廳沒有開電視。河嵐趴在沙發的扶手上,泰梨拿著手機在算什麼。)",
   L:k=>[["hr","啊——!就差一點點!差一點點最氣了啦!","pout"],["tr",TR1(k),"serious"],["ys","嗯。知道差在哪裡,就比不知道好。","smile"],["hr","可是我今天唱得很好耶!真的!","pout"],["ys","我知道。我站在妳旁邊,聽得最清楚。","smile"],["tr","下一場還有。今天的份,氣完就好。","neutral"],["hr","代表!你說,差一點點是不是最氣!","pout"]],
   C:k=>[{t:"「最氣。所以今天先氣完,明天再追。」",s:"陪著",to:"hr",g:2,r:[["hr","對吧!……好,我氣完了。大概。","laugh"],["ys","我們老么氣完的速度也是第一名。","laugh"]]},
    {t:REP[k],s:"出手幫忙",to:"ys",g:2,r:[["tr",off(k)?"OK。那台上的交給我們。":"OK。那從明天第一拍開始。","smile"],["ys","分工好了。那我負責……吃宵夜?","wink"]]}]},
  {who:["he","hy","ys"],sc:"(夏恩把一袋宵夜放到客廳的桌上。日和在旁邊排筷子,排得很整齊。)",
   L:k=>[["he","第二名也要吃飯。今天我請客,誰都不准客氣。","laugh"],["hy",HY1(k),"serious"],["he","吃飯的時候不准看分數!……好啦,給我看一下。","pout"],["ys","真的只差一點耶。啊,不行,越看越想哭。","pout"],["hy","歐尼,這次是不甘心的那一種哭嗎?","serious"],["ys","是肚子餓的那一種!快開動!","laugh"],["he","代表,你的筷子在這裡。不准說不餓。","smile"]],
   C:()=>[{t:"(坐下來,先幫每個人倒水。)",s:"陪著",to:"he",g:2,r:[["he","看,代表都懂。吃飽才有力氣不甘心。","laugh"]]},
    {t:"「日和,分數借我看。下一場我也想一想。」",s:"出手幫忙",to:"hy",g:2,r:[["hy","好的。我把差最多的那一項圈起來了。","smile"],["ys","我們日和,連不甘心都有做筆記。","laugh"]]}]}],
 far:[
  {who:["ys","he","hy"],sc:"(客廳很安靜。五個人的鞋子整齊地排在玄關,電視沒有開。)",
   L:k=>[["ys","今天的分數,大家都看到了吧。","neutral"],["he","看到了。差很多。","neutral"],["hy",HY2(k),"serious"],["ys","嗯。所以今天不用找是誰的錯。我先說這個。","serious"],["he","我知道啦。可是知道跟不難過是兩回事。","pout"],["ys","那就難過十分鐘。十分鐘以後我去煮泡麵,要吃的舉手。","smile"],["ys","代表。你來得正好,我們正在難過,還剩七分鐘。","smile"]],
   C:k=>[{t:"「我陪妳們難過完。泡麵我來煮。」",s:"陪著",to:"ys",g:3,r:[["ys","那我可以多難過三分鐘嗎?……開玩笑的。謝謝你。","laugh"],["he","我的要加蛋!","laugh"]]},
    {t:REP[k],s:"出手幫忙",to:"hy",g:2,r:[["hy","是。那我們把自己能做的做好。","serious"],["he","聽起來好像比較不難過了。一點點。","smile"]]}]},
  {who:["hr","tr","he"],sc:"(河嵐坐在客廳的地上,抱著膝蓋。泰梨和夏恩一左一右,坐在她旁邊。)",
   L:k=>[["hr","我今天有唱好嗎。","neutral"],["tr","有。妳的部分沒有問題。","neutral"],["he","而且妳最後那一句,我在旁邊起雞皮疙瘩。","smile"],["hr","那為什麼差那麼多。","sad"],["tr",TR2(k),"serious"],["he","對。所以明天照樣大聲。妳小聲,我們會不習慣。","smile"],["hr","……代表。你也覺得我今天有唱好嗎。","sad"]],
   C:()=>[{t:"「有。我從頭聽到尾。」",s:"鼓勵",to:"hr",g:3,r:[["hr","那就好。那我明天要更大聲。","smile"],["he","看,回來了。","laugh"]]},
    {t:"(在她們旁邊坐下。)「今天就先這樣坐一下。」",s:"陪著",to:"tr",g:2,r:[["tr","嗯。坐一下。","smile"],["hr","代表坐下來好大一隻,好擠喔。……不要走啦。","laugh"]]}]}]};
/* 月評被點名的晚上:每人一段;sk 是被點到的那一項(唱功、舞蹈、表情管理) */
const EV={
 ys:{sc:"(只開了一半的燈。藝瑟對著鏡子,把同一段做了又做。)",
  L:sk=>[["ys","啊,代表。被你看到了。隊長被點名,很丟臉吧。","shy"],["ys",`老師說我的${sk}這個月沒什麼動。我自己也知道,所以更不甘心。`,"pout"],["ys","我每天都在看大家,結果忘了看自己。很像我會做的事,對不對。","laugh"]],
  C:[{t:"「今天換我看妳。從頭來一次。」",s:"陪著",g:3,r:[["ys","欸?真的嗎?那、那我要認真了喔。不准笑我。","shy"],["","(她深吸一口氣,重新站好。)"]]},
   {t:"「隊長也有不順的月份。這不丟臉。」",s:"安慰",g:2,r:[["ys","不行,你這樣講我會哭。……好,哭完了。再練一次。","moved"]]},
   {t:"「哪裡卡住?說給我聽。」",s:"鼓勵",g:2,r:[["ys","大概是我太想做對,反而縮起來了。……講出來好像就懂了。","smile"]]}]},
 tr:{sc:"(只有一盞燈亮著。泰梨戴著一邊耳機,手指在腿上打拍子。)",
  L:sk=>[["tr","你來了。先講,我不需要安慰。","neutral"],["tr",`老師說的是對的。我的${sk}這個月停在原地。`,"serious"],["tr","所以我在找是哪裡。找到就好了。Simple。","neutral"]],
  C:[{t:"「那我不安慰。我陪妳找。」",s:"陪著",g:3,r:[["tr","OK。那你聽這一段,告訴我哪裡怪。","smile"],["","(她把另一邊耳機遞了過來。)"]]},
   {t:"「那就找到為止。今天不准帶著問題回去。」",s:"嚴厲",g:2,r:[["tr","你比老師還兇。……OK,找到為止。","smile"]]},
   {t:"「被點名的感覺很差吧。」",s:"安慰",g:1,r:[["tr","……有一點。只有一點。不要跟別人說。","shy"]]}]},
 hy:{sc:"(日和把筆記本攤在地上,旁邊放著一支筆。她正在一個字一個字地寫。)",
  L:sk=>[["hy","代表,辛苦了。我在寫今天的反省。","smile"],["hy",`老師說我的${sk}這個月進步最少。是事實,所以我寫下來了。`,"serious"],["hy","不過寫到第三行,有一點寫不下去。「不甘心」的韓語我會寫。可是不想寫。","sad"]],
  C:[{t:"「那一行先空著。等妳做到了再寫。」",s:"鼓勵",g:3,r:[["hy","空著……可以嗎。那我留一行。下個月來填。","smile"]]},
   {t:"「再一次?我在旁邊看。」",s:"陪著",g:2,r:[["hy","はい。請看到最後。我今天想做到第十次。","serious"]]},
   {t:"「日和已經很努力了。」",s:"安慰",g:1,r:[["hy","謝謝代表。不過「已經」這個詞,我今天還不想用。","smile"]]}]},
 he:{sc:"(夏恩一個人站在鏡子前面,嘴裡念念有詞,念到一半自己拍了一下大腿。)",
  L:sk=>[["he","啊,代表!你怎麼來了。來看被點名的人喔?","laugh"],["he",`老師說我的${sk}這個月最沒進步。講得很直接,我反而比較舒服。`,"smile"],["he","所以不要對我特別好喔。跟大家一樣就好。你就說「再來一次」。","serious"]],
  C:[{t:"「再來一次。」",s:"嚴厲",g:3,r:[["he","好!就是這個!……再來!","laugh"],["","(她重新站好。這一次,比剛才穩。)"]]},
   {t:"「老師是看得起妳才點妳。」",s:"鼓勵",g:2,r:[["he","是這樣嗎?那我下個月要讓老師點別人!……不對,這樣講好像怪怪的。","laugh"]]},
   {t:"「累了就休息,不用硬撐。」",s:"安慰",g:1,r:[["he","我沒有硬撐啦。……好啦,有一點。再十分鐘就休息,說好了。","pout"]]}]},
 hr:{sc:"(河嵐一個人坐在地上。沒有唱歌,也沒有出聲。)",
  L:sk=>[["hr","……代表。","sad"],["hr",`老師說我的${sk}這個月進步最少。大家都聽到了。`,"sad"],["hr","我是不是又比大家慢了。","sad"]],
  C:[{t:"(在她旁邊坐下。)「妳覺得慢的是哪一段?我們只看那一段。」",s:"出手幫忙",g:3,r:[["hr","中間那一段。每次到那裡我就會亂。","neutral"],["hr","只看那一段的話……好像沒有那麼可怕。","smile"]]},
   {t:"「老師點妳,是因為覺得妳還可以更好。」",s:"鼓勵",g:2,r:[["hr","真的嗎?不是因為我最差?……那我要讓老師嚇一跳!","smile"]]},
   {t:"「想不想先吃點東西?回來再練。」",s:"陪著",g:2,r:[["hr","想。可是吃完你要陪我回來喔。說好了。","smile"]]}]}};
const SKN={vocal:"唱功",dance:"舞蹈",expr:"表情管理"}, ROOM={vocal:"studio",dance:"practice",expr:"practice"};
const DO_SHOW="聊今天的舞台", DO_EV="一個人加練", GAP=3, AGAIN=30, CLOSE=.04;
const A=()=>S.aft=S.aft||{}, busy=id=>!!(window.sickIs?.(id)||window.recallBusy?.(id)||window.soloToday?.(id));
/* ---------- ① 打歌結束的晚上 ---------- */
const verOf=r=>r.win?"win":(r.rp-r.up)/Math.max(1,r.rp)<CLOSE?"close":"far";
function noteShow(r,first){ const a=A(); if(first||(a.last!=null&&S.day-a.last<GAP)) return;
  const ver=verOf(r), seen=a.seen||{}, L=SHOW[ver].map((x,i)=>({i,code:`aft-${ver}-${i+1}`})).filter(x=>seen[x.code]==null||S.day-seen[x.code]>=AGAIN); if(!L.length) return;
  const x=L[Math.floor(rng(seedOf(S.day,"aft"))()*L.length)]; a.show={day:S.day,ver,k:r.gap?.k&&CAT[r.gap.k]?r.gap.k:"digital",i:x.i,code:x.code,done:0} }
{ const o=window.onShowResult; window.onShowResult=r=>{ const out=o?.(r); try{ if(r?.win) S.wonDay=S.day; if(window.promoActive?.()) noteShow(r,!!out) }catch(e){ window.logErr?.("打歌之後的晚上",e) } return out } }
const showNow=()=>{ const s=S.aft?.show; if(!s||s.done||s.day!==S.day||blockAt().b.n!=="宿舍時間"||window.promoAtTv?.()) return null; const f=SHOW[s.ver]?.[s.i]; return f&&f.who.every(id=>byId(id)&&!busy(id))?{s,f}:null };
/* ---------- ② 月評被點名的晚上(growth.js 的月評呼叫) ---------- */
window.afterEvalPick=dif=>{ try{ const a=A(), ids=M.map(m=>m.id).filter(id=>EV[id]&&id!==a.evLast), ks=Object.keys(SKN), tot=id=>ks.reduce((t,k)=>t+dif(id,k),0);
  const id=ids.sort((x,y)=>tot(x)-tot(y))[0]; if(!id) return null; const k=ks.slice().sort((x,y)=>dif(id,x)-dif(id,y))[0], v=Math.max(0,dif(id,k));
  a.ev={day:S.day,id,k,done:0}; a.evLast=id; return {id,k,n:SKN[k],v} }catch(e){ window.logErr?.("月評點名",e); return null } };
const evNow=()=>{ const e=S.aft?.ev; if(!e||e.done||e.day!==S.day||S.slot!==3||!EV[e.id]||!byId(e.id)||busy(e.id)) return null; const room=ROOM[e.k]||"practice"; return PL[room]?.open.includes(S.slot)&&!blockAt().b.pdo?{e,room}:null };
/* ---------- 位置(game.js 的 assign)、重畫的鑰匙、走進去(game.js 的 visit) ---------- */
let TOLD="";
const tell=(k,t)=>{ if(TOLD===k) return; TOLD=k; setTimeout(()=>{ if(typeof V==="undefined"||!V) toast2(t) },600) };
window.afterWhere=()=>{ try{ const x=showNow(); if(x){ for(const id of x.f.who){ S.where[id]="living"; if(S.doing) S.doing[id]=DO_SHOW } tell("s"+S.day,x.s.ver==="win"?"她們在宿舍客廳,圍著今天的獎盃":"她們在宿舍客廳,聊今天的舞台") }
  const y=evNow(); if(y){ S.where[y.e.id]=y.room; if(S.doing) S.doing[y.e.id]=DO_EV; tell("e"+S.day,`${byId(y.e.id).n}被老師點名了。今晚她一個人留在${PL[y.room].n}`) } }catch(e){ window.logErr?.("挫折的晚上",e) } };
window.afterKey=()=>{ try{ return (showNow()?"s":"")+(evNow()?"e":"") }catch(e){ return "" } };
const only=(ids,run)=>{ const keep=V&&V.present.length>ids.length?[...V.present]:null; if(keep){ V.present=keep.filter(id=>ids.includes(id)); drawPeople() } run(()=>{ if(keep&&V){ V.present=keep; drawPeople() } }) };
window.afterScene=pid=>{ try{
  const y=evNow(); if(y&&pid===y.room&&V?.present?.includes(y.e.id)){ const {e}=y, f=EV[e.id], sk=SKN[e.k];
    return {play:done=>only([e.id],back=>{ V.talked.add(e.id);
      play({code:`aft-eval-${e.id}`,type:"promo",who:[e.id],member:e.id,sc:f.sc,nodes:{start:{L:f.L(sk),C:f.C.map(c=>({...c,to:e.id}))}}},()=>{ e.done=1;
        const s=S.m[e.id]; s.stress=clamp(s.stress-5,0,100); window.growthGrow?.(e.id,e.k,.3); window.spendTime?.(20,"陪她加練"); save(true); back(); done() },"") })} }
  const x=showNow(); if(x&&pid==="living"&&x.f.who.every(id=>V?.present?.includes(id))){ const {s,f}=x;
    return {play:done=>only(f.who,back=>{ f.who.forEach(id=>V.talked.add(id));
      play({code:s.code,type:"promo",who:f.who,member:f.L(s.k)[0][0],sc:f.sc,nodes:{start:{L:f.L(s.k),C:f.C(s.k)}}},()=>{ s.done=1; const a=A(); a.last=S.day; (a.seen=a.seen||{})[s.code]=S.day;
        for(const id of f.who){ const m=S.m[id]; m.mood=clamp(m.mood+3,0,100) } window.spendTime?.(15,"聊今天的舞台"); save(true); back(); done() },"") })} }
  return null }catch(e){ window.logErr?.("挫折的晚上",e); return null } };
window.AFTER={SHOW,EV,CAT,REP,verOf,showNow,evNow};
})();
