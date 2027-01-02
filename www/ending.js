"use strict";
/* =====================================================================
   結尾鏡頭(2026-12-31,使用者選的三項之一)
   ・待機室選好 Ending 鏡頭給誰以後,可以再選她最後三秒的表情(沒選就是她的招牌表情)。表情只是演出,不影響分數。
   ・每一場結束,粉絲站都會有人講那個結尾;瘋傳的那幾場附截圖、多幾則,她自己也會在 STARLOG 說一句(隔 4 場以上才再一次)。
   資料:S.endLog=[{day,id,ex,of,v:瘋傳,p:發過 STARLOG}](遊戲的存檔,最多留 40 場);待機室的選擇在 stage.js 的 plan.endx
   表情用立繪原有的 12 種,一段一段換(第幾毫秒換成哪一張)
   ===================================================================== */
(()=>{
const SIG={ys:"smile",tr:"shy",hy:"laugh",he:"wink",hr:"laugh"}, SIG_N={smile:"微笑",shy:"害羞",laugh:"大笑",wink:"眨眼"};
const EX={sig:{n:"招牌表情"},
  breath:{n:"喘口氣再笑",f:[["tired",0],["smile",1900]],cls:"breath"},
  wink:{n:"眨眼",f:[["smile",0],["wink",1700],["smile",2500]]},
  cool:{n:"酷臉",f:[["neutral",0],["serious",1100]]},
  laugh:{n:"忍不住笑",f:[["serious",0],["laugh",1800]]},
  shy:{n:"突然害羞",f:[["smile",0],["shy",1700]]},
  tear:{n:"眼眶紅了",f:[["smile",0],["moved",1800]]}};
const kOf=k=>EX[k]?k:"sig";
/* 舞台播放用:[[表情,第幾毫秒],…]、要停多久、樣式 */
window.endingScript=(id,k)=>{ const e=EX[kOf(k)], f=e.f||[[SIG[id]||"smile",0]]; return {f,ms:f.length>1?4600:3800,cls:e.cls||""} };
window.endingList=id=>Object.entries(EX).map(([k,e])=>({k,n:e.n,s:k==="sig"?SIG_N[SIG[id]]||"":""}));
window.endingName=k=>EX[kOf(k)].n;
/* ---------- 每場的紀錄 ---------- */
const SAY={ys:["結尾那個鏡頭,我自己看了三次。第三次是在看頭髮有沒有黏在臉上。……有。","鏡頭停在我身上的時候,妹妹們在旁邊一直逗我。隊長忍得很辛苦喔。"],
  tr:["結尾鏡頭。……不要一直重播。","你們截圖也太快了吧。How? 我自己都還沒看到。"],
  hy:["結尾的那三秒,我練了一個禮拜。有被看到,好開心。謝謝大家。","今天的筆記:結尾不要看地板,要看鏡頭。……做到了。"],
  he:["大家都說我今天結尾很會。對啦,我就是很會!","結尾的時候差點轉頭去看旁邊的人在幹嘛。忍住了!我贏了!"],
  hr:["結尾那三秒,耳朵裡全部都是我自己的心跳!你們那邊有聽到嗎!","奶奶把我的結尾拍下來了。拍的是電視,好糊喔,哈哈哈哈!"]};
const FAN={sig:[n=>`今天的結尾是${n}。直接封神。`,n=>`畫面停在${n}身上那三秒,我們家客廳沒有人講話。`],
  breath:[n=>`${n}喘著氣看鏡頭,然後笑了。換我喘不過氣。`,n=>`整首跳完還笑得出來,${n}真的好厲害。`],
  wink:[n=>`${n}最後那一下眨眼,我倒回去看了二十次。`,()=>"她是在對電視前面的我眨眼。不接受反駁。"],
  cool:[n=>`${n}今天的結尾沒有笑,就只是看著鏡頭。太帥了吧。`,()=>"那個眼神,我不敢看第二次。(已經看了三十次)"],
  laugh:[n=>`${n}前一秒還好嚴肅,下一秒就笑出來了,太可愛。`,n=>`到底是誰在旁邊逗${n},快點自首。`],
  shy:[n=>`跳舞的時候那麼帥,鏡頭一停,${n}就害羞了。這個反差。`,n=>`${n}害羞的那一秒,我把枕頭丟出去了。`],
  tear:[n=>`${n}的眼眶紅了,我也跟著哭了。`,()=>"不知道她那時候在想什麼。只想跟她說,今天做得很好。"]};
const BIG=[n=>`今天的結尾妖精是${n},沒有異議。`,()=>"結尾那張截圖到處都是,沒在追星的朋友也傳給我了。",n=>`${n}的結尾被做成貼圖了,我已經存了六張。`];
const SNAP=x=>({id:x.id,bg:"assets/bg/ev_stage.webp",of:x.of||undefined,e:x.ex==="wink"?"wink":(EX[kOf(x.ex)].f||[[SIG[x.id]]]).at(-1)[0],d:(t=>`${t.getFullYear()}.${t.getMonth()+1}.${t.getDate()}`)(dateOf(x.day))});
/* stage.js 每場算完叫一次(沒去、經紀組代排的也算);day 是那一場的日子,練習模式沒有日子就不記 */
window.endingLog=(r,day)=>{ if(day==null||!r?.end||!byId(r.end)||r.rest?.[r.end]) return; const L=S.endLog=S.endLog||[]; if(L.some(x=>x.day===day)) return;
  const x={day,id:r.end,ex:kOf(r.endx),of:String(r.looks?.[r.end]||"").split("@")[0],v:r.endViral?1:0}; L.push(x); if(L.length>40) L.splice(0,L.length-40); window.freshOnEnding?.(x);
  if(x.v&&day===S.day&&!L.slice(0,-1).slice(-4).some(q=>q.p)&&!window.sickIs?.(x.id)){ x.p=1; const n=L.filter(q=>q.p&&q.id===x.id).length-1; window.phonePost?.({id:x.id,lines:[[x.id,SAY[x.id][n%2]]],code:`ending-${day}`,snap:SNAP(x)}) } };
const USERS=["結尾鏡頭研究所","今天也在截圖","三秒倒帶五十次","電視前面第一排","手速很快的人","下班看打歌"];
const fansOf=x=>{ const r=rng(seedOf(x.day,"ending",x.id)), n=byId(x.id).n, own=FAN[kOf(x.ex)], i=Math.floor(r()*2), L=[own[i](n)]; if(x.v){ const b=Math.floor(r()*3); L.push(BIG[b](n),BIG[(b+1)%3](n)) }
  return L.map((t,j)=>({day:x.day,user:USERS[(x.day+j)%USERS.length],text:t,likes:Math.round((60+r()*420)*(x.v?4:1)*(1+(+S.stats?.fans||0)/40)),...(x.v&&!j?{snap:SNAP(x)}:{})})) };
/* 一個宣傳期二十幾場:普通的結尾只留最近 4 場,瘋傳的留著 */
const _fp=window.fanPosts; window.fanPosts=()=>{ const L=_fp?.()||[], E=(S.endLog||[]).filter(x=>x.day<=S.day), o=E.filter((x,i)=>x.v||i>=E.length-4).flatMap(fansOf); return o.length?[...L,...o].sort((a,b)=>b.day-a.day):L };
window.ENDING={EX,SIG,SAY,FAN,fansOf};   // 測試用
})();
