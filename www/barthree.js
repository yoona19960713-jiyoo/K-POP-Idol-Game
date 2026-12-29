"use strict";
/* =====================================================================
   夏恩的第三小節:一週支線(2026-12-29,使用者同意先做夏恩一個人)
   第 1 天  練習室:她咬著筆練 Rap,第三小節聽不清楚。背過去只用聽的(heBarThreeBack),或找泰梨陪她拆拍(heBarThreeTaeri)
   第 3 天  照你選的演:「今天,可以轉過來了」(heBarThreeTurn)/泰梨在旁邊敲四拍(heBarThreeBeat)
   第 7 天  她放下筆,一次念完(heBarThreeDone)。三天內沒到現場,週日的每週整理會寫到(S.bar3.miss)
   登台後   主打歌有分 Rap 給她的那一次宣傳期,她追上來問「聽清楚了吧?」(heBarThreeStage)
   ・用「記得你」演(按鈕寫「她有話想說」),不看關係階段、不看好感高低,只看旗標。練習生期才會開始。
   ・中途離開、還沒選的那一段,隔天會再來一次。
   ===================================================================== */
(()=>{
const ROOM="practice", N=t=>["",t], F=k=>!!S.flags?.[k], at=k=>S.flagAt?.[k]??null;
const C=(t,s,set,r,next,x={})=>({t,s,to:"he",g:2,...(set?{set}:{}),...(r?{r}:{}),...(next?{next}:{}),...x});
const START=["heBarThreeBack","heBarThreeTaeri"], AGAIN=["heBarThreeTurn","heBarThreeBeat"];
const day0=()=>START.map(at).find(d=>d!=null)??null, day3=()=>AGAIN.map(at).find(d=>d!=null)??null;
const wrapDay=()=>{ const a=day0(), b=day3(); return a==null||b==null?null:Math.max(b+2,a+6) };   // 第 7 天;第 3 天那段晚看的話,至少再隔兩天
const st=()=>S.bar3=S.bar3||{};
const over=()=>F("heBarThreeDone")||S.bar3?.miss!=null, viaTr=()=>F("heBarThreeTaeri");
const both=()=>S.where?.tr===ROOM&&!window.sickIs?.("tr");
const sn=(k,sc,nodes,when,o={})=>({code:"bar3-"+k,type:"recall",member:"he",who:["he"],stage:"*",at:"practice",room:ROOM,hour:[12,18],period:"練習生期",wait:[0,1e9],sc,nodes,need:{when},...o});

const PEN={code:"bar3-stage",type:"promo",member:"he",who:["he"]};
/* 登台後那一段:待機室、宿舍和練習室共用,只有開頭不一樣 */
const stageNodes=here=>({start:{L:[...(here?[N("(夏恩從走廊那頭小跑步過來,在你面前停住,還在喘。)"),["he","代表!這回第三小節,聽清楚了吧?","laugh"]]:[["he","代表!這次上台的第三小節,你聽清楚了吧?","laugh"]]),
    ...(viaTr()?[["he","上台前,泰梨在我旁邊敲了四下。什麼都沒說。","moved"]]:[["he","那麼多人看著我的臉。……可是我一個字都沒有黏在一起。","moved"]])],
  C:[C("「聽清楚了。每一個字。」","鼓勵","heBarThreeStage",[N("(她把手伸到你面前,攤開。是那支筆,齒痕還在上面。)"),["he","……我今天帶著它。沒有咬喔,只是帶著。","shy"]],null,{g:3,tone:"驕傲",w:3}),
     viaTr()?C("「那四拍,我也跟著敲了。」","陪著","heBarThreeStage",[["he","真的?那我們三個,是同一拍耶!","laugh"]],null,{g:3,tone:"驕傲",w:3})
            :C("「這次,我沒有背對著妳。」","陪著","heBarThreeStage",[["he","……嗯。所以我才敢看前面。","shy"]],null,{g:3,tone:"驕傲",w:3})]}});

const LIST=[
 sn("start","練習室的休息時間。夏恩蹲在音響旁邊,嘴裡咬著一支筆,含含糊糊地念著同一段 Rap。",{
  start:{L:[N("(她一看到你,趕快把筆拿下來。)"),["he","代表!……沒有啦,我在練咬字。","shy"],["he","老師說第三小節,我的字全部黏在一起。像煮太久的年糕。","pout"],["he","可是有人看著我,我就會先笑。一笑,又糊掉了。","serious"]],
   C:[C("「我背過去,不看妳的臉。第三小節再來一次。」","陪著","heBarThreeBack",null,"back",{tone:"溫暖",w:2}),
      C("「去問泰梨能不能陪妳拆拍。妳想從哪個字開始?」","出手幫忙","heBarThreeTaeri",null,"tr",{tone:"溫暖",w:2})]},
  back:{L:[N("(你轉過去,面對牆壁。身後安靜了幾秒。)"),N("(她念了一次。第三小節,還是糊在一起。)"),["he","……剛剛那個,不算。","shy"],N("(第二次慢了一點。有兩個字,聽得清楚了。)"),["he","代表,你還背對著吧?鏡子也不可以偷看喔!","laugh"]],
   C:[C("「我看的是牆壁。牆壁說,再一次。」","開玩笑",null,[["he","哈哈,好!跟牆壁說,這次會更清楚!","laugh"]]),
      C("「聽到兩個字了。剩下的,慢慢來。」","鼓勵",null,[["he","兩個字……好。那下次,變四個字。","smile"]])]},
  tr:{L:[["he","泰梨?……我去拜託她,她一定只會「嗯」一聲。","pout"],N("(她翻開歌詞本,用筆尖在一個字上面點了兩下。)"),["he","這個字。每次都是從這裡開始黏的。","serious"]],
   C:[C("「『嗯』一聲,就是答應了。」","開玩笑",null,[["he","對耶!泰梨的「嗯」有好幾種!……我等一下就去問!","laugh"]]),
      C("「先從那個字開始。其他的先不管。」","鼓勵",null,[["he","只管一個字喔……這樣好像沒那麼可怕了。","smile"]])]}},
  ()=>S.day>=3&&S.day<=(window.DEBUT_DAY??366)-12&&day0()==null?3:null),
 sn("back","練習室的休息時間。夏恩拿著歌詞本走過來,看了看你,又看了看牆壁。",{
  start:{L:[["he","代表,第三小節,再聽一次好不好?","smile"],N("(你照上次那樣,轉過去面對牆壁。等了一會兒,她沒有開始。)"),["he","……那個。","shy"],["he","今天,可以轉過來了。","serious"]],
   C:[C("(慢慢轉過去,什麼都不說。)","陪著","heBarThreeTurn",null,"go"),C("「確定?這次會看到妳的臉喔。」","開玩笑","heBarThreeTurn",[["he","確定!……你再問,我就要反悔了!","pout"]],"go")]},
  go:{L:[N("(她沒有笑。眼睛看著你,一個字一個字念過去。)"),N("(只有最後兩個字,還是快了一點。)"),["he","啊——後面又趕了!","pout"],["he","可是前面呢?前面你有聽清楚吧?","smile"]],
   C:[C("「有。前面每一個字都有。」","鼓勵",null,[["he","……那就只剩兩個字了。兩個字而已!","laugh"]]),C("「我都在聽字,沒注意妳的臉。」","陪著",null,[["he","……這句話,我要記起來。","moved"]])]}},
  ()=>F(START[0])&&day3()==null&&S.day>=day0()+2?day0()+2:null),
 sn("beat","練習室的休息時間。夏恩和泰梨並排坐在地板上,中間攤著一本歌詞本。",{
  start:{L:[["he","代表!她真的「嗯」了一聲,就坐下來了!","laugh"],["tr","妳太吵了。從第三小節。","neutral"],N("(泰梨用指尖敲地板。四拍,輕得幾乎聽不見。)"),N("(夏恩跟著念。念到第三拍,嘴巴比手指快了。)"),["tr","早了。這個字,等我敲完。","serious"]],
   C:[C("(坐下來,跟著一起敲。)","陪著","heBarThreeBeat",[["he","兩個人一起敲,我會緊張啦!……好,再一次。","laugh"]],"go"),C("「手指在等妳。妳也等它一下。」","鼓勵","heBarThreeBeat",[["he","等它一下……好。我不先走。","serious"]],"go")]},
  go:{L:[N("(再一次。字一個一個落在拍子上,沒有擠在一起。)"),["he","……對上了。泰梨,剛剛對上了吧!","surprise"],["tr","嗯。比我第一次好。","neutral"],["he","代表你聽到了嗎?她誇我!她誇我耶!","laugh"],["tr","……我沒有。再來。","shy"]],
   C:[C("「我聽到了。泰梨誇妳。」","開玩笑",null,[["tr","……你們兩個都好吵。","pout"],["he","她又誇了!","laugh"]]),C("「那就再來一次。我聽著。」","陪著",null,[["he","好!泰梨老師,請敲!","laugh"]])]}},
  ()=>F(START[1])&&day3()==null&&S.day>=day0()+2&&both()?day0()+2:null,{who:["he","tr"]}),
 {...sn("wrap","團體練習快結束了,大家坐在地板上喝水。只有夏恩還站在鏡子前面。",null,()=>{ const d=wrapDay(); return d!=null&&!over()&&S.day>=d?d:null }),
  get nodes(){ return {start:{L:[["he","代表,先別走!一分鐘就好!","smile"],N("(她拿出那支咬滿齒痕的筆,放在音響上。)"),["he","今天不用這個了。","serious"],N("(她吸了一口氣,從第一小節開始,一次念到最後。)"),N("(第三小節過去了。沒有黏在一起,也沒有趕。)"),["he","……念完了。我剛剛,沒有停。","moved"],
     viaTr()?["he","泰梨那四拍,我現在連睡覺都聽得到。","smile"]:["he","你背對著我那天,其實我差一點就不念了。","smile"]],
   C:[C("「第三小節,聽得很清楚。」","鼓勵","heBarThreeDone",[["he","……再說一次。剛剛那句,再說一次嘛!","laugh"]],null,{g:3,tone:"驕傲",w:3}),
      C("「那支筆,要收起來嗎?」","陪著","heBarThreeDone",[["he","要!哪天真的在台上念這一段,我再拿出來看。","smile"]],null,{g:3,tone:"驕傲",w:3})]}} }},
 {...sn("stage","夏恩一看到你,就把手上的東西放下,跑了過來。",null,()=>ready()&&S.day>st().stage?st().stage:null,{room:"",at:"dorm",period:"",hour:[6,24]}),get nodes(){ return stageNodes(false) }}];
WX_SNIPS.push(...LIST);

/* 還沒選就離開的那一段,不算演過(recallTake 一開始就記了) */
const FLAGS={start:START,back:[AGAIN[0]],beat:[AGAIN[1]],wrap:["heBarThreeDone"],stage:["heBarThreeStage"]};
window.barThreeSync=()=>{ const d=S.recall?.done; if(d) for(const [k,f] of Object.entries(FLAGS)) if(d["bar3-"+k]!=null&&!f.some(F)) delete d["bar3-"+k] };

/* 每週整理(growth.js weeklyCheck):第 7 天那段,在場或錯過都寫到 */
window.barThreeWeek=()=>{ try{ const d=at("heBarThreeDone"); if(d!=null&&S.day-d>=0&&S.day-d<7) return "夏恩放下了那支筆。第三小節,一個字也沒有黏在一起。";
  const w=wrapDay(); if(w==null||over()||S.day<w+3&&!S.debuted) return ""; st().miss=S.day; save(true);
  return "練習收尾的時候,夏恩放下了咬了很久的筆,一次念完整段。第三小節,一個字也沒有黏在一起。" }catch(e){ window.logErr?.("第三小節",e); return "" } };

/* 登台後:這次的主打歌有分 Rap 給夏恩,而且真的上台了 */
const ready=()=>over()&&!F("heBarThreeStage")&&S.bar3?.stage!=null;
const heRaps=()=>{ const R=window.SONGS_API?.R, a=(R?.archive||[]).find(x=>x.n===S.promo?.n)||R, T=a?.tracks?.find(x=>x.id===a.title); return !!T?.secs?.some(s=>s.lines.some(l=>l.t==="rap"&&l.who?.includes("he"))) };
const prev=window.onShowResult;
window.onShowResult=r=>{ const out=prev?.(r); try{ if(over()&&st().stage==null&&window.promoActive?.()&&heRaps()) { S.bar3.stage=S.day; save(true) } }catch(e){ window.logErr?.("第三小節",e) } return out };
/* 待機室「下台後」點夏恩(promoday.js talkTo);宿舍那段算同一件事 */
window.barThreeAtTv=(id,k)=>id==="he"&&k==="after"&&ready()?{...PEN,sc:"",nodes:stageNodes(true)}:null;
})();
