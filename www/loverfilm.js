"use strict";
/* =====================================================================
   成為戀人的短動畫(2026-12-29;使用者:「成為戀人的時候,各做一段約30秒的戀愛短動畫」)
   ・什麼時候播:她說出口、代表答應(confess.js)之後,那段對話一結束就播;播完直接接「戀人」的紀念 CG(cg.js 的 show),不會再跳一次。
     之後在相簿打開那張 CG,可以按「短動畫」重看。舊存檔已經是戀人的,一樣在相簿看。
   ・內容(約 30 秒):信任、夥伴、心動(沿用會動的 CG)→ A 說出口 → B 答應之後 → 戀人 → 片名。用 cine.js 播,可以略過。
   ・A、B 是專門做的影片:assets/cgv/film_<成員>_a.mp4、_b.mp4(第一格存成 assets/cg/film_<成員>_a.webp、_b.webp),並寫進 assets/cgv/list.json。
     兩支都在清單裡才會播;其他鏡頭有 film_<成員>_<鏡頭> 就用它,沒有就用會動的 CG;還沒做好的成員照舊只跳出 CG。
   ===================================================================== */
(()=>{
/* 字幕照 12/29 定案的五人說話方式;A、B 對得上 confess.js 各人的台詞,而且代表選哪一個答應的回應都通 */
const T={
  ys:{big:"不只是隊長",c:["那天很晚了。你也還沒回去。","我最丟臉的樣子,你早就看過了。","領帶……其實沒有很歪。","排練了三天,還是忘詞。","……又哭了。不准看。","今天,可以不當隊長一下下嗎?"]},
  tr:{big:"刪掉的那一版",c:["沒寫完的歌,我第一次拿給人聽。","我平常不會笑成這樣。真的。","傘很小。我沒有說。","這一題,我猜不到答案。","袖子……再借我一下。","這首歌,我設了重播。"]},
  hy:{big:"沒有查字典的那一句",c:["你記得嗎?那天早上,你也好早。","你說好吃。我寫進筆記本了。","轉得太多的時候,你接住了我。","準備了一張紙。最後,沒有看。","よかった……。你聽到了。","一條圍巾,兩個人剛好。"]},   // 戀人那支頭尾圍巾飄得不自然,另外剪了平穩的一段 film_hy_lover
  he:{big:"普通的韓夏恩",c:["「我吃過了。」你那天騙人的吧。","包得醜的那幾個,我先吃掉了。","到最高點了。我一句都沒講出來。","我平常很會笑的。今天有點難。","不准看!……再說一次。","織歪的地方,不准數喔。"]},
  hr:{big:"只講給你聽",c:["我唱完了。你沒有說我是運氣好。","最甜的那一瓣,給你了喔。","海好大聲。還好,你沒聽到我的心跳。","聲音一樣大。可是手在抖。","真的齁?不可以反悔!","找到你坐在哪裡了。"]}};
const EN={ys:"YESEUL",tr:"TAERI",hy:"HIYORI",he:"HAEUN",hr:"HARAM"};
const vid=k=>window.CG_VIDEO?.[k];
const has=id=>!!(T[id]&&vid(`film_${id}_a`)&&vid(`film_${id}_b`));
window.loverFilmHas=has;
/* 換場一律先全黑(或暖白)再打開,兩張圖不重疊(cine.js 的 dip);b 的第一格就是 a 的最後一格,所以直接接 */
/*        圖的檔名      長度  推近            換場 */
const CUT=[["trust",   3700,[1.02,1.07,0,0,0,0],"slow"],
           ["partner", 3700,[1.06,1.02,0,0,0,0]],
           ["heart",   4300,[1.02,1.08,0,0,0,0],"slow"],
           ["a",       5900,[1.01,1.04,0,0,0,0],"white"],
           ["b",       5200,[1.04,1.07,0,0,0,0],"cut"],
           ["lover",   5000,[1.08,1.02,0,0,0,0],"slow"]];
const script=id=>{ const x=T[id];
  return {cls:"lf",dip:1,shots:[...CUT.map(([k,dur,kb,trans],i)=>{ const own=k==="a"||k==="b", f=own||vid(`film_${id}_${k}`)?`film_${id}_${k}`:`${id}_${k}`;
      return {dur,kb,trans,bg:`assets/cg/${f}.webp`,video:vid(f),rate:own?1:.9,once:own,pos:"50% 6%",cap:{t:x.c[i],delay:own?1100:800}} }),
    {dur:3600,trans:"black",title:{small:EN[id],big:x.big}}]} };
window.loverFilmScript=script;
/* 播放;沒有片子就回傳 false(由呼叫的人照舊顯示 CG)。done 一定會被叫到 */
window.loverFilm=(id,done)=>{ if(!has(id)||!window.cinePlay||window.cineBusy?.()) return false;
  let once=false; const end=()=>{ if(!once){ once=true; done?.() } };
  window.cinePlay(script(id),end).catch(e=>{ window.logErr?.("戀人短動畫",e); window.cineStop?.(); end() }); return true };
})();
