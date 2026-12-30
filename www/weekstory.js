"use strict";
/* =====================================================================
   一週支線(2026-12-29):每個人一條,約一週,兩種幫法都是對的,後面照選的演
     夏恩「第三小節」(1.0.292 先上線,使用者看過說「可以」才做另外四人)、藝瑟「自己的那一拍」、河嵐「小聲的那一句」、
     日和「有一點累」、泰梨「空著的那一行」
   第 1 天 start:遇到的事,選一種幫法 → 第 3 天 back(你陪她)/ beat(請隊友 mate 幫忙)→ 第 7 天 wrap
   第 7 天那段三天內沒到現場,週日的每週整理會寫到(state().miss)
   登台後 stage:待機室「下台後」她會找你;沒去電視台,之後在宿舍、練習室說
   ・用「記得你」演(按鈕寫「她有話想說」),不看關係階段、不看好感高低,只看旗標。只在練習生期開始(出道前至少 12 天)。
   ・2026-12-30(第三份外部評語,使用者同意):五條原本在前三個月就演完,改成錯開到一整年、避開里程碑:夏恩 1/16、藝瑟 3/7、河嵐 5/9、日和 7/11、泰梨 10/3。
     已經開始的照舊走完。「代表的待辦」(todo.js)開始前五天起會預告,輪到的那幾段也會列出來,不說內容。
   ・一次只走一條:有人的走到一半,別人的先不開始;走完隔 7 天才換下一條。
   ・還沒選就離開的那一段,隔天會再來一次。
   ・加一條:在 ST 加一筆就好;旗標開頭一定是成員代號加大寫字母(相簿、日記靠這個認人)。
   ===================================================================== */
(()=>{
const N=t=>["",t], F=k=>!!S.flags?.[k], at=k=>S.flagAt?.[k]??null;
const mk=to=>(t,s,set,r,next,x={})=>({t,s,to,g:2,...(set?{set}:{}),...(r?{r}:{}),...(next?{next}:{}),...x});
const Ys=mk("ys"), Tr=mk("tr"), Hy=mk("hy"), He=mk("he"), Hr=mk("hr"), WARM={tone:"溫暖",w:2}, PROUD={g:3,tone:"驕傲",w:3};
const box=id=>()=>{ const a=S.wkStory=S.wkStory||{}; return a[id]=a[id]||{} };

const ST=[
 {id:"he",pre:"bar3",from:3,room:"practice",hour:[12,18],mate:"tr",state:()=>S.bar3=S.bar3||{},   // 1.0.292 起就有的代號、旗標、存檔欄位,不能改名
  flags:{start:["heBarThreeBack","heBarThreeTaeri"],back:"heBarThreeTurn",beat:"heBarThreeBeat",wrap:"heBarThreeDone",stage:"heBarThreeStage"},
  can:()=>{ const R=window.SONGS_API?.R, a=(R?.archive||[]).find(x=>x.n===S.promo?.n)||R, T=a?.tracks?.find(x=>x.id===a.title); return !!T?.secs?.some(s=>s.lines.some(l=>l.t==="rap"&&l.who?.includes("he"))) },   // 這次的主打歌有分 Rap 給她
  week:["夏恩放下了那支筆。第三小節,一個字也沒有黏在一起。","練習收尾的時候,夏恩放下了咬了很久的筆,一次念完整段。第三小節,一個字也沒有黏在一起。"],
  sc:{start:"練習室的休息時間。夏恩蹲在音響旁邊,嘴裡咬著一支筆,含含糊糊地念著同一段 Rap。",
    back:"練習室的休息時間。夏恩拿著歌詞本走過來,看了看你,又看了看牆壁。",
    beat:"練習室的休息時間。夏恩和泰梨並排坐在地板上,中間攤著一本歌詞本。",
    wrap:"團體練習快結束了,大家坐在地板上喝水。只有夏恩還站在鏡子前面。",
    stage:"夏恩一看到你,就把手上的東西放下,跑了過來。"},
  start:()=>({
  start:{L:[N("(她一看到你,趕快把筆拿下來。)"),["he","代表!……沒有啦,我在練咬字。","shy"],["he","老師說第三小節,我的字全部黏在一起。像煮太久的年糕。","pout"],["he","可是有人看著我,我就會先笑。一笑,又糊掉了。","serious"]],
   C:[He("「我背過去,不看妳的臉。第三小節再來一次。」","陪著","heBarThreeBack",null,"back",{tone:"溫暖",w:2}),
      He("「去問泰梨能不能陪妳拆拍。妳想從哪個字開始?」","出手幫忙","heBarThreeTaeri",null,"tr",{tone:"溫暖",w:2})]},
  back:{L:[N("(你轉過去,面對牆壁。身後安靜了幾秒。)"),N("(她念了一次。第三小節,還是糊在一起。)"),["he","……剛剛那個,不算。","shy"],N("(第二次慢了一點。有兩個字,聽得清楚了。)"),["he","代表,你還背對著吧?鏡子也不可以偷看喔!","laugh"]],
   C:[He("「我看的是牆壁。牆壁說,再一次。」","開玩笑",null,[["he","哈哈,好!跟牆壁說,這次會更清楚!","laugh"]]),
      He("「聽到兩個字了。剩下的,慢慢來。」","鼓勵",null,[["he","兩個字……好。那下次,變四個字。","smile"]])]},
  tr:{L:[["he","泰梨?……我去拜託她,她一定只會「嗯」一聲。","pout"],N("(她翻開歌詞本,用筆尖在一個字上面點了兩下。)"),["he","這個字。每次都是從這裡開始黏的。","serious"]],
   C:[He("「『嗯』一聲,就是答應了。」","開玩笑",null,[["he","對耶!泰梨的「嗯」有好幾種!……我等一下就去問!","laugh"]]),
      He("「先從那個字開始。其他的先不管。」","鼓勵",null,[["he","只管一個字喔……這樣好像沒那麼可怕了。","smile"]])]}}),
  back:()=>({
  start:{L:[["he","代表,第三小節,再聽一次好不好?","smile"],N("(你照上次那樣,轉過去面對牆壁。等了一會兒,她沒有開始。)"),["he","……那個。","shy"],["he","今天,可以轉過來了。","serious"]],
   C:[He("(慢慢轉過去,什麼都不說。)","陪著","heBarThreeTurn",null,"go"),He("「確定?這次會看到妳的臉喔。」","開玩笑","heBarThreeTurn",[["he","確定!……你再問,我就要反悔了!","pout"]],"go")]},
  go:{L:[N("(她沒有笑。眼睛看著你,一個字一個字念過去。)"),N("(只有最後兩個字,還是快了一點。)"),["he","啊——後面又趕了!","pout"],["he","可是前面呢?前面你有聽清楚吧?","smile"]],
   C:[He("「有。前面每一個字都有。」","鼓勵",null,[["he","……那就只剩兩個字了。兩個字而已!","laugh"]]),He("「我都在聽字,沒注意妳的臉。」","陪著",null,[["he","……這句話,我要記起來。","moved"]])]}}),
  beat:()=>({
  start:{L:[["he","代表!她真的「嗯」了一聲,就坐下來了!","laugh"],["tr","妳太吵了。從第三小節。","neutral"],N("(泰梨用指尖敲地板。四拍,輕得幾乎聽不見。)"),N("(夏恩跟著念。念到第三拍,嘴巴比手指快了。)"),["tr","早了。這個字,等我敲完。","serious"]],
   C:[He("(坐下來,跟著一起敲。)","陪著","heBarThreeBeat",[["he","兩個人一起敲,我會緊張啦!……好,再一次。","laugh"]],"go"),He("「手指在等妳。妳也等它一下。」","鼓勵","heBarThreeBeat",[["he","等它一下……好。我不先走。","serious"]],"go")]},
  go:{L:[N("(再一次。字一個一個落在拍子上,沒有擠在一起。)"),["he","……對上了。泰梨,剛剛對上了吧!","surprise"],["tr","嗯。比我第一次好。","neutral"],["he","代表你聽到了嗎?她誇我!她誇我耶!","laugh"],["tr","……我沒有。再來。","shy"]],
   C:[He("「我聽到了。泰梨誇妳。」","開玩笑",null,[["tr","……你們兩個都好吵。","pout"],["he","她又誇了!","laugh"]]),He("「那就再來一次。我聽著。」","陪著",null,[["he","好!泰梨老師,請敲!","laugh"]])]}}),
  wrap:b=>({start:{L:[["he","代表,先別走!一分鐘就好!","smile"],N("(她拿出那支咬滿齒痕的筆,放在音響上。)"),["he","今天不用這個了。","serious"],N("(她吸了一口氣,從第一小節開始,一次念到最後。)"),N("(第三小節過去了。沒有黏在一起,也沒有趕。)"),["he","……念完了。我剛剛,沒有停。","moved"],
     b?["he","泰梨那四拍,我現在連睡覺都聽得到。","smile"]:["he","你背對著我那天,其實我差一點就不念了。","smile"]],
   C:[He("「第三小節,聽得很清楚。」","鼓勵","heBarThreeDone",[["he","……再說一次。剛剛那句,再說一次嘛!","laugh"]],null,{g:3,tone:"驕傲",w:3}),
      He("「那支筆,要收起來嗎?」","陪著","heBarThreeDone",[["he","要!哪天真的在台上念這一段,我再拿出來看。","smile"]],null,{g:3,tone:"驕傲",w:3})]}}),
  stage:(b,here)=>({start:{L:[...(here?[N("(夏恩從走廊那頭小跑步過來,在你面前停住,還在喘。)"),["he","代表!這回第三小節,聽清楚了吧?","laugh"]]:[["he","代表!這次上台的第三小節,你聽清楚了吧?","laugh"]]),
    ...(b?[["he","上台前,泰梨在我旁邊敲了四下。什麼都沒說。","moved"]]:[["he","那麼多人看著我的臉。……可是我一個字都沒有黏在一起。","moved"]])],
  C:[He("「聽清楚了。每一個字。」","鼓勵","heBarThreeStage",[N("(她把手伸到你面前,攤開。是那支筆,齒痕還在上面。)"),["he","……我今天帶著它。沒有咬喔,只是帶著。","shy"]],null,{g:3,tone:"驕傲",w:3}),
     b?He("「那四拍,我也跟著敲了。」","陪著","heBarThreeStage",[["he","真的?那我們三個,是同一拍耶!","laugh"]],null,{g:3,tone:"驕傲",w:3})
            :He("「這次,我沒有背對著妳。」","陪著","heBarThreeStage",[["he","……嗯。所以我才敢看前面。","shy"]],null,{g:3,tone:"驕傲",w:3})]}})},
 {id:"ys",pre:"wk-ys",from:54,room:"practice",hour:[12,18],mate:"hr",state:box("ys"),
  flags:{start:["ysCountRep","ysCountHr"],back:"ysCountAgain",beat:"ysCountLoud",wrap:"ysCountDone",stage:"ysCountStage"},
  week:["藝瑟這次沒有喊拍。五個人的第一步,落在同一拍上。","練習收尾的那一遍,藝瑟沒有喊拍。五個人的第一步,落在同一拍上。"],
  sc:{start:"練習室的休息時間。藝瑟站在鏡子前面,一邊拍手,一邊小聲數著拍子。",
    back:"練習室的休息時間。藝瑟把音樂倒回開頭,朝你招了招手。",
    beat:"練習室的休息時間。河嵐站在最前面,兩隻手圈在嘴邊。藝瑟站回了隊伍裡。",
    wrap:"團體練習快結束了。藝瑟按住音響的播放鍵,回頭找你。",
    stage:"藝瑟看到你,笑著走過來,像是等很久了。"},
  start:()=>({
   start:{L:[N("(她數到八,自己的第一步卻慢了半拍。)"),["ys","啊,代表。……你看到了?","shy"],["ys","大家的拍子都是我在喊。喊完「八」再換氣,我自己就慢了。","smile"],["ys","老師說,隊伍很齊,只有隊長晚到。……哈,好丟臉。","laugh"]],
    C:[Ys("「今天我來喊。妳只管跳妳的。」","陪著","ysCountRep",null,"back",WARM),Ys("「讓河嵐喊一次看看?她聲音最大。」","出手幫忙","ysCountHr",null,"mate",WARM)]},
   back:{L:[N("(你站到音響旁邊,開口喊拍。喊到四,就有點太快了。)"),["ys","代表,你在趕車嗎?","laugh"],N("(第二次慢了下來。她沒有張嘴,第一步落在拍子上。)"),["ys","……原來不用喊的時候,是這種感覺。","moved"]],
    C:[Ys("「那這首歌,妳的喉嚨先休息。」","陪著",null,[["ys","好~那休息的時候,可以吃一片餅乾嗎?跳舞很耗熱量的。","wink"]]),Ys("「我喊得這麼難聽,妳還跟得上。」","開玩笑",null,[["ys","隊長的基本功~……可是,你真的有點難聽。","laugh"]])]},
   mate:{L:[["ys","河嵐?她一喊,整棟樓都會一起跳喔。","laugh"],N("(她笑完,低頭看著地板上貼的站位膠帶。)"),["ys","……我沒有問過她。我以為,這個就是隊長要做的。","serious"]],
    C:[Ys("「問一次就好。她可能一直在等。」","鼓勵",null,[["ys","等這個?……好,我等一下去問我們老么。","smile"]]),Ys("「隊長也是站在隊伍裡的人。」","陪著",null,[["ys","……嗯。這句我先收著。","shy"]])]}}),
  back:()=>({
   start:{L:[["ys","代表~喊拍的人,今天有空嗎?","wink"],["ys","我自己試過了。沒有人喊,我就會開始看大家的腳。","serious"]],
    C:[Ys("「有空。這次我練過了。」","開玩笑","ysCountAgain",[["ys","練過?……代表,你對著誰練的?","laugh"]],"go"),Ys("「妳看前面。大家的腳,我幫妳看。」","陪著","ysCountAgain",[["ys","……那就拜託你了。一下下就好。","shy"]],"go")]},
   go:{L:[N("(你喊到八。她沒有回頭,也沒有看旁邊。)"),N("(第一步,準準地踩在拍子上。)"),["ys","踩到了!代表,剛剛那個,踩到了吧?","laugh"],["ys","……只看前面的話,鏡子裡的自己好近喔。","moved"]],
    C:[Ys("「踩到了。一點都沒有晚。」","鼓勵",null,[["ys","那我要獎品~……不行喔?隊長也想耍賴一下嘛。","laugh"]]),Ys("「鏡子裡那個人,跳得很開心。」","陪著",null,[["ys","……是嗎?我平常都沒空看她。","shy"]])]}}),
  beat:()=>({
   start:{L:[["hr","五!六!七!八!","laugh"],N("(音響上的水瓶都震了一下。)"),["ys","河嵐,我們在室內喔……","laugh"],["hr","歐尼剛剛笑出來,所以才慢的啦!再一次!","pout"],["ys","……被老么念了耶。","smile"]],
    C:[Ys("「這次是老么說了算。」","開玩笑","ysCountLoud",[["hr","聽到沒有!五!六!","laugh"]],"go"),Ys("「藝瑟,這次妳不用數。」","陪著","ysCountLoud",[["ys","不用數……好。嘴巴閉起來。","smile"]],"go")]},
   go:{L:[N("(河嵐又喊了一次,小聲了一點點。真的只有一點點。)"),N("(藝瑟沒有張嘴。第一步,和大家一起落下。)"),["hr","歐尼準時!隊長準時到了!","laugh"],["ys","……後面有人喊,原來背會熱熱的。","moved"]],
    C:[Ys("「那以後輪流喊?」","鼓勵",null,[["hr","我要排第一個!","laugh"],["ys","好~寫進練習表。","smile"]]),Ys("「河嵐,很可靠喔。」","鼓勵",null,[["hr","……欸嘿。再說一次!","shy"],["ys","可靠可靠~我們老么最可靠。","laugh"]])]}}),
  wrap:b=>({start:{L:[["ys","代表,看好喔。最後一遍,沒有人喊拍。","smile"],N("(前奏響起來。五個人都沒有出聲。)"),N("(第八拍。她的第一步,和另外四個人同時落下。)"),["ys","……我沒有喊。也沒有看她們的腳。","moved"],b?["ys","心裡有聽到河嵐在喊啦。超大聲。","laugh"]:["ys","心裡有聽到你在喊啦。有一點太快的那個。","laugh"]],
   C:[Ys("「五個人,同一拍。」","鼓勵","ysCountDone",[["ys","嗯,五個。……我也有算進去。","moved"],["ys","欸,我怎麼哭了。不要看啦,好好笑。","laugh"]],null,PROUD),Ys("「隊長今天準時到了。」","陪著","ysCountDone",[["ys","以後也會準時~偶爾遲到的話,你再喊我。","wink"]],null,PROUD)]}}),
  stage:(b,here)=>({start:{L:[...(here?[N("(藝瑟讓大家先坐下喝水,最後一個才走到你旁邊。)"),["ys","代表~今天開場前,你有看到我的嘴巴嗎?","wink"]]:[["ys","代表~這次上台,開場前我的嘴巴,你有看到嗎?","wink"]]),["ys","沒有動喔。一拍都沒有喊。","smile"],
     b?["ys","河嵐在後面偷偷喊的。小小聲。她真的會小聲耶。","laugh"]:["ys","你喊的那個太快的五六七八,我放在心裡了。","moved"]],
   C:[Ys("「第一步,很準時。」","鼓勵","ysCountStage",[["ys","……嗯。今天的隊長,也是五個人裡面的一個。","moved"]],null,PROUD),Ys("「看到了。妳一直看著前面。」","陪著","ysCountStage",[["ys","燈好亮,前面什麼都看不到。……可是好開心。","laugh"]],null,PROUD)]}})},
 {id:"hr",pre:"wk-hr",from:117,room:"vocal",hour:[9,22],mate:"ys",state:box("hr"),
  flags:{start:["hrSoftDoor","hrSoftYeseul"],back:"hrSoftStairs",beat:"hrSoftBacks",wrap:"hrSoftDone",stage:"hrSoftStage"},
  week:["河嵐把最小聲的那一句唱完了。沒有伴奏,也沒有變大聲。","聲樂室裡,河嵐關掉了伴奏,把最小聲的那一句唱完了。沒有變大聲。"],
  sc:{start:"聲樂室的門沒關好。一個很亮的高音衝出來,後面接著一小段,幾乎聽不見的。",
    back:"聲樂室門口。河嵐手上拿著一捲膠帶,地板上貼了三個小叉叉。",
    beat:"練習室的角落。藝瑟和河嵐背靠著背,坐在地板上。",
    wrap:"聲樂室裡,伴奏已經關掉了。河嵐一個人站在琴旁邊。",
    stage:"河嵐用手遮著嘴巴,一步一步靠過來。"},
  start:()=>({
   start:{L:[["hr","啊,代表!剛剛那個高音,聽到了吧!","laugh"],["hr","……後面那句,也聽到了?","surprise"],["hr","大聲的,抖一下也沒有人知道。","neutral"],["hr","小聲的就不行。一抖,全部都被聽到。","serious"]],
    C:[Hr("「我去門外面。聽到妳的聲音,就敲一下門。」","陪著","hrSoftDoor",null,"back",WARM),Hr("「找藝瑟一起唱小聲的?兩個人比較不怕。」","出手幫忙","hrSoftYeseul",null,"mate",WARM)]},
   back:{L:[N("(你把門關上,站到走廊。過了好久,裡面才有聲音。)"),N("(很小。可是有。你敲了一下門。)"),["hr","聽到了?!真的假的!我唱得超小聲耶!","surprise"],N("(門打開一條縫,她只露出一隻眼睛。)")],
    C:[Hr("「真的。走廊都聽得到。」","鼓勵",null,[["hr","哇……原來小聲的,也會走路。","smile"]]),Hr("「再一次?我還在走廊。」","陪著",null,[["hr","好!不准走喔!走掉我會知道!","laugh"]])]},
   mate:{L:[["hr","藝瑟歐尼?歐尼小聲唱的時候,超好聽的……","smile"],["hr","我在旁邊唱,不就像一台喇叭?","neutral"],N("(她說完自己先笑了,笑著笑著,又安靜下來。)")],
    C:[Hr("「喇叭也有音量鈕。」","開玩笑",null,[["hr","我的壞掉了啦!……不然,我去修修看?","laugh"]]),Hr("「妳去問,她一定很高興。」","鼓勵",null,[["hr","真的?……那我去!現在就去!","laugh"]])]}}),
  back:()=>({
   start:{L:[["hr","代表,你的位置!今天站第三個!","laugh"],N("(第一個在門外,第二個在走廊中間。第三個,已經快到樓梯了。)"),["hr","老師說要放輕。我想知道,放輕可以到哪裡。","serious"]],
    C:[Hr("「樓梯口,收到。」","陪著","hrSoftStairs",[["hr","敲牆壁就好!我聽得到!","laugh"]],"go"),Hr("「那麼遠,妳不怕我聽不到?」","關心","hrSoftStairs",[["hr","……怕。所以才要試啊。","shy"]],"go")]},
   go:{L:[N("(你走到樓梯口,等了一會兒。)"),N("(聲音來的時候很輕,像有人把燈慢慢轉亮。)"),N("(你敲了一下牆壁。安靜了兩秒,接著是一陣跑步聲。)"),["hr","敲了!我聽到你敲了!到樓梯了!","laugh"]],
    C:[Hr("「還能更遠嗎?」","鼓勵",null,[["hr","下次到樓下!……先讓我喝口水。","smile"]]),Hr("「中間有抖。可是我還是聽到了。」","陪著",null,[["hr","……抖了也聽得到喔?那好像,沒那麼可怕。","moved"]])]}}),
  beat:()=>({
   start:{L:[["ys","不用看我。背靠著就好~","smile"],N("(藝瑟先開口,唱得很輕。河嵐跟著進來,大了一倍。)"),["hr","啊!又太大聲!","surprise"],["ys","沒關係。聽我的聲音,不要聽自己的。","smile"]],
    C:[Hr("「我坐遠一點聽。」","陪著","hrSoftBacks",[["hr","笑出來的人,請全隊吃炸雞!","laugh"]],"go"),Hr("「再來一次。藝瑟也想聽。」","鼓勵","hrSoftBacks",[["ys","嗯~想聽。慢慢來,我們老么。","smile"]],"go")]},
   go:{L:[N("(第二次,兩個人的聲音一樣輕,分不出來是誰的。)"),N("(唱到一半,藝瑟悄悄停了。河嵐沒有發現,一個人唱到最後。)"),["hr","歐尼!妳什麼時候停的!","surprise"],["ys","第二句~後面都是妳自己喔。","wink"]],
    C:[Hr("「小聲的河嵐,我第一次聽到。」","鼓勵",null,[["hr","帥吧?你要說帥。說好聽的話,我會害羞!","shy"]]),Hr("「我也沒發現藝瑟停了。」","陪著",null,[["hr","真的?那就是有像!太好了!","laugh"]])]}}),
  wrap:b=>({start:{L:[["hr",b?"代表,今天你坐旁邊聽就好。":"代表,今天你站旁邊就好。不用去外面。","serious"],N("(沒有伴奏。她從最小聲的那一句開始唱。)"),N("(她按在琴蓋上的手在抖。聲音沒有停,也沒有變大。)"),N("(唱完了。你忘了說話。)"),b?["hr","……代表?歐尼不在,也可以吧?","shy"]:["hr","……代表?你怎麼沒有敲?","surprise"]],
   C:[b?Hr("「可以。妳一個人,也很好聽。」","鼓勵","hrSoftDone",[["hr","……嘿嘿。我要去跟歐尼說!","laugh"]],null,PROUD):Hr("「聽到忘記敲了。」","陪著","hrSoftDone",[["hr","……嘿嘿。那就是有到!","laugh"]],null,PROUD),
      Hr("「小聲的這一句,我會記得。」","鼓勵","hrSoftDone",[["hr","你要記得喔。以後還會更好聽!","moved"]],null,PROUD)]}}),
  stage:(b,here)=>({start:{L:[...(here?[N("(河嵐第一個衝出來,差點撞到你。她用手遮著嘴巴,靠了過來。)")]:[]),["hr","……代表。這麼小聲,聽得到嗎?","smile"],["hr","上台前,我在後面唱了那一句。就這麼小聲。","shy"],
     b?["hr","藝瑟歐尼跟我一起唱。唱到一半又偷停!","laugh"]:["hr","沒有人敲門。所以我自己敲了一下牆壁!","laugh"]],
   C:[Hr("(也壓低聲音。)「聽得到。」","陪著","hrSoftStage",[["hr","噓——這個是我們的祕密音量。","laugh"]],null,PROUD),Hr("「台上大聲的,我也聽到了。」","鼓勵","hrSoftStage",[["hr","那當然!那個整條街都聽得到啦!","laugh"]],null,PROUD)]}})},
 {id:"hy",pre:"wk-hy",from:180,room:"practice",hour:[13,18],mate:"he",state:box("hy"),
  flags:{start:["hySayFinger","hySayHaeun"],back:"hySayOne",beat:"hySayOwn",wrap:"hySayDone",stage:"hySayStage"},
  week:["日和在大家面前說了「我有一點累」。五個人一起坐了五分鐘。","練習到一半,日和第一次舉手說「我有一點累」。五個人一起坐了五分鐘。"],
  sc:{start:"練習室的休息時間。日和坐在地板上,把單字卡一張一張排開。",
    back:"練習室裡,音樂剛停,大家都站在原地喘氣。日和站在最後面,朝你看了一眼。",
    beat:"練習室的休息時間。夏恩盤腿坐在地板上,日和坐在對面,拿著筆等著抄。",
    wrap:"練習室裡,老師說再一遍。大家正要走回自己的位置。",
    stage:"日和看到你,把水瓶放下,慢慢舉起一隻手。"},
  start:()=>({
   start:{L:[["hy","代表,這些是我這個禮拜說過的韓語。","smile"],N("(你低頭看。好幾張卡片上,都寫著同一句「沒事」。)"),["hy","老師說,不管問我什麼,我都回答這個。","neutral"],["hy","說累的話,好像輸了。所以,我沒有準備那一句。","serious"]],
    C:[Hy("「那先不用說。累的時候,對我舉一根手指。」","陪著","hySayFinger",null,"back",WARM),Hy("「去問問夏恩,她累的時候都怎麼說?」","出手幫忙","hySayHaeun",null,"mate",WARM)]},
   back:{L:[["hy","一根手指,就是有一點累。","neutral"],N("(她認真地把食指舉到你面前,又很快收回去。)"),["hy","那兩根呢?先決定好,比較不會弄錯。","serious"]],
    C:[Hy("「兩根,就全部的人一起休息。」","出手幫忙",null,[["hy","全部的人……那這根手指好重要。我會小心保管。","serious"]]),Hy("「兩根,我就去拿水過來。」","陪著",null,[["hy","はい。那我會小心用的。","smile"]])]},
   mate:{L:[["hy","夏恩歐尼累的時候,會直接說出來。","neutral"],["hy","說完大家都笑,就一起坐下來了。我覺得,很厲害。","smile"],N("(她把一張「沒事」翻過來,在背面寫了「目標」兩個字。)")],
    C:[Hy("「把她的話,寫在背面吧。」","鼓勵",null,[["hy","好。我會寫整齊一點,再拿給夏恩歐尼檢查。","smile"]]),Hy("「不用很大聲。說得出來就好。」","陪著",null,[["hy","はい。那我先練習三十遍。","serious"]])]}}),
  back:()=>({
   start:{L:[N("(她的手背在後面。食指,悄悄伸出來一根。)"),N("(別人都沒有看到。只有鏡子,還有你。)"),["hy","……代表,你看到了?","shy"]],
    C:[Hy("「大家喝口水,休息五分鐘。」","出手幫忙","hySayOne",null,"go"),Hy("(也對她舉了一根手指。)","陪著","hySayOne",[["hy","えっ,代表也累嗎?那,要休息才可以。","surprise"]],"go")]},
   go:{L:[N("(大家坐了下來。日和也坐下來,把腳伸得直直的。)"),["hy","說出來,也沒有輸。","surprise"],["hy","我以為,大家會不高興。","shy"]],
    C:[Hy("「大家看起來,都很想坐。」","開玩笑",null,[["hy","ふふ。泰梨歐尼坐得最快。我有看到。","laugh"]]),Hy("「謝謝妳告訴我。」","陪著",null,[["hy","……這個要說謝謝嗎?那,我也謝謝代表。","moved"]])]}}),
  beat:()=>({
   start:{L:[["he","來,跟我說一次。「哎唷,累死我了啦!」","laugh"],["hy","哎唷,累死我了啦,謝謝。","serious"],["he","不用謝謝!累還要謝謝誰啦!","laugh"],N("(日和認真地把「謝謝」兩個字劃掉。)")],
    C:[Hy("「我覺得有謝謝,很有禮貌。」","開玩笑","hySayOwn",[["he","代表!不要教壞學生!","pout"]],"go"),Hy("「日和,妳現在累嗎?」","關心","hySayOwn",[["hy","我現在?……有。有一點。","surprise"]],"go")]},
   go:{L:[["he","不然妳不要學我。妳自己的話,怎麼說?","smile"],N("(日和想了很久。夏恩沒有催她。)"),["hy","我的腳有一點重。我想坐五分鐘。","shy"],["he","這個好!比我的好!坐坐坐,我也要坐!","laugh"]],
    C:[Hy("「聽得很清楚。五分鐘。」","鼓勵",null,[["hy","はい。五分鐘,我會好好數的。","smile"]]),Hy("「這句,要不要寫在卡片背面?」","陪著",null,[["hy","要。這是第一張,我自己的話。","smile"]])]}}),
  wrap:b=>({start:{L:[N("(日和的手舉了起來。不是背在後面,是舉得高高的。)"),["hy","那個……我有一點累了。可以休息五分鐘嗎?","serious"],N("(練習室安靜了一秒。然後,藝瑟第一個坐了下來。)"),["hy","……代表。大家都坐了。","surprise"],b?["hy","我用自己的話說的。練習了三十遍。","smile"]:["hy","手指,今天沒有用。我是用說的。","smile"]],
   C:[Hy("「我聽到了。說得很清楚。」","鼓勵","hySayDone",[["hy","「沒事」的卡片,今天一次都沒有用到。","moved"]],null,PROUD),Hy("「五分鐘,夠嗎?」","關心","hySayDone",[["hy","夠。……不對。可以,七分鐘嗎?","shy"]],null,PROUD)]}}),
  stage:(b,here)=>({start:{L:[...(here?[N("(日和坐在椅子上,背挺得很直。一看到你,就舉起一隻手。)"),["hy","代表。我累了。……這一句,說得很標準吧?","smile"]]:[["hy","代表。這次下台以後,我跟大家說,我累了。","smile"]]),["hy","腳好重,聲音也快沒有了。可是,還想再上去一次。","serious"],
     b?["hy","夏恩歐尼說,這種時候可以用那句。……累死我了啦。","laugh"]:["hy","你看。這次是兩根。","laugh"]],
   C:[b?Hy("「這次,沒有說謝謝。」","開玩笑","hySayStage",[["hy","ふふ。夏恩歐尼說,我可以畢業了。","laugh"]],null,PROUD):Hy("「兩根。那大家一起坐。」","陪著","hySayStage",[["hy","はい。代表也坐。我有留位子。","smile"]],null,PROUD),
      Hy("「辛苦了,日和。」","鼓勵","hySayStage",[["hy","……はい。歐尼她們也很辛苦。真的,好開心。","moved"]],null,PROUD)]}})},
 {id:"tr",pre:"wk-tr",from:264,room:"studio",hour:[9,22],mate:"hy",state:box("tr"),
  flags:{start:["trLineWait","trLineHiyori"],back:"trLineShown",beat:"trLineAsked",wrap:"trLineDone",stage:"trLineStage"},
  week:["泰梨把空了很久的最後一行寫完了。先聽。聽完了,再看我。","泰梨的歌詞本,最後一行不再是空的了。上面寫著:先聽。聽完了,再看我。"],
  sc:{start:"錄音室裡很安靜。泰梨盯著歌詞本,整頁寫滿了,只有最後一行是空的。",
    back:"錄音室裡,泰梨轉過椅子,把歌詞本推到桌子中間。本子是闔著的。",
    beat:"練習室的休息時間。日和趴在地板上看歌詞本,手指一行一行往下滑。泰梨坐在旁邊轉著筆。",
    wrap:"錄音室裡,泰梨站在麥克風前面。歌詞本放在椅子上,她沒有拿。",
    stage:"泰梨靠在牆邊,看到你,朝你抬了抬下巴。"},
  start:()=>({
   start:{L:[["tr","十五行寫完了。剩一行。","neutral"],N("(那一行的紙,被橡皮擦擦到有點起毛。)"),["tr","寫得太帥,像在演我。寫得太白,像在抱怨。","serious"],["tr","擦掉三次了。Rap 可以,這種句子我不行。","pout"]],
    C:[Tr("「那就先空著。我不看,也不催。」","陪著","trLineWait",null,"back",WARM),Tr("「拿給日和看看?她會問妳每個字的意思。」","出手幫忙","trLineHiyori",null,"mate",WARM)]},
   back:{L:[["tr","不催?大家都會問寫完了沒。","surprise"],N("(她把筆夾進那一頁,闔上本子。)"),["tr","那你不要突然問。用眼神問也不行。","neutral"]],
    C:[Tr("「好。我看天花板。」","開玩笑",null,[["tr","天花板也不會告訴你。","smile"]]),Tr("「等妳想念的時候,我再聽。」","陪著",null,[["tr","……知道了。會叫你。","shy"]])]},
   mate:{L:[["tr","日和?她會問到天亮。","neutral"],N("(她的筆在那一行上面停了一下。)"),["tr","可是,她不懂的字,會直接說不懂。","serious"],["tr","別人看到我,都先點頭。","neutral"]],
    C:[Tr("「所以才問她。」","鼓勵",null,[["tr","Fair. 我去問。","smile"]]),Tr("「她點頭的時候,是真的懂了。」","陪著",null,[["tr","嗯。那個比較難騙。","smile"]])]}}),
  back:()=>({
   start:{L:[["tr","你真的沒有問。","neutral"],N("(她自己把本子翻開。最後一行,寫了又劃掉七次。)"),["tr","這些都不對。可是我沒有擦掉。","serious"],["tr","你可以看。不要念出來。","shy"]],
    C:[Tr("(低頭看,一個字都沒念。)","陪著","trLineShown",null,"go"),Tr("「七次。妳寫了七次。」","鼓勵","trLineShown",[["tr","不要數。……八次。有一次寫在手上。","shy"]],"go")]},
   go:{L:[N("(劃掉的句子裡,只有一個字留了下來。「聽」。)"),["tr","剩這個字。其他的都太吵。","serious"],["tr","從這裡開始寫。應該會對。","neutral"]],
    C:[Tr("「這個字,很像妳。」","鼓勵",null,[["tr","……你不要突然講這種話。","shy"]]),Tr("「那我繼續不問。」","陪著",null,[["tr","好。快了。","smile"]])]}}),
  beat:()=>({
   start:{L:[["hy","泰梨歐尼,這個字是什麼意思?","neutral"],["tr","看透。就是,看到裡面去。","neutral"],["hy","那……寫「看到裡面」,可以嗎?這個我懂。","serious"],N("(泰梨的筆停了。)"),["tr","……再問一個。","surprise"]],
    C:[Tr("「日和老師,下一題。」","開玩笑","trLineAsked",[["hy","はい。這個字,還有這個字。我都圈起來了。","serious"]],"go"),Tr("「日和,妳覺得泰梨想說什麼?」","陪著","trLineAsked",[["hy","我想想喔……","serious"]],"go")]},
   go:{L:[["hy","歐尼想說的是,不要只看,要聽。對不對?","smile"],N("(泰梨看著她,好幾秒沒有說話。)"),["tr","對。我寫了十五行,妳一句就講完了。","surprise"],["hy","えっ,那我是不是做錯事了?","surprise"],["tr","沒有。妳幫我省了一個禮拜。","smile"]],
    C:[Tr("「看來最後一行有了。」","鼓勵",null,[["tr","還沒。可是知道往哪裡走了。","neutral"]]),Tr("「日和,她在誇妳。」","開玩笑",null,[["hy","はい。……這個,可以寫進日記嗎?","smile"],["tr","……不可以。","shy"]])]}}),
  wrap:b=>({start:{L:[["tr","寫完了。我念一次,你聽。","neutral"],N("(她把十五行一口氣念完。到最後一行之前,停了一拍。)"),["tr","「先聽。聽完了,再看我。」","serious"],N("(錄音室裡安靜了好一會兒。)"),b?["tr","都是日和看得懂的字。她點頭了,真的懂的那種。","smile"]:["tr","你一次都沒有問。所以,你是第一個聽到的。","shy"]],
   C:[Tr("「聽到了。第一個字就聽到了。」","鼓勵","trLineDone",[["tr","……嗯。那就好。","moved"]],null,PROUD),Tr("(閉上眼睛。)「再一次。」","陪著","trLineDone",[["tr","突然閉眼睛幹嘛,嚇我一跳。……好。再一次。","shy"]],null,PROUD)]}}),
  stage:(b,here)=>({start:{L:[...(here?[N("(泰梨靠在牆邊,等走廊的人都走遠了,才朝你抬了抬下巴。)"),["tr","上台前,我念了那一行。","neutral"]]:[["tr","這次上台前,我念了那一行。","neutral"]]),["tr","不在歌裡。只有我自己聽到。","neutral"],["tr","然後燈亮了。下面好多人在看我。","serious"],
     b?["tr","日和在旁邊小聲說,「歐尼,先聽。」她還記得。","smile"]:["tr","我想,先看也沒關係。反正我會讓他們聽到。","smile"]],
   C:[Tr("「我聽完了。現在才看妳。」","陪著","trLineStage",[["tr","背別人的詞喔。那考你,第三行是什麼?","smile"],N("(你想了很久。她先笑了出來。)"),["tr","答不出來。我贏了。","laugh"]],null,PROUD),Tr("「那一行,下次寫進歌裡?」","鼓勵","trLineStage",[["tr","可以。給我三天。不要催。","smile"]],null,PROUD)]}})},
];

const viaMate=s=>F(s.flags.start[1]), day0=s=>s.flags.start.map(at).find(d=>d!=null)??null, day3=s=>at(s.flags.back)??at(s.flags.beat);
const wrapDay=s=>{ const a=day0(s), b=day3(s); return a==null||b==null?null:Math.max(b+2,a+6) };   // 第 7 天;第 3 天那段晚看的話,至少再隔兩天
const missDay=s=>s.id==="he"?S.bar3?.miss??null:S.wkStory?.[s.id]?.miss??null, stageDay=s=>s.id==="he"?S.bar3?.stage??null:S.wkStory?.[s.id]?.stage??null;   // 只看、不建
const overDay=s=>at(s.flags.wrap)??missDay(s), over=s=>overDay(s)!=null;
const ready=s=>over(s)&&!F(s.flags.stage)&&stageDay(s)!=null;
/* 一次只走一條;開了頭卻 21 天沒走完的,不擋別人 */
const free=s=>ST.every(o=>{ if(o===s) return true; const a=day0(o), z=overDay(o); return z!=null?S.day>=z+7:a==null||S.day-a>21 });
const alone=s=>s.room==="practice"||M.every(m=>m.id===s.id||S.where?.[m.id]!==s.room);   // 錄音室、聲樂室那幾段只有她一個人
const mateHere=s=>S.where?.[s.mate]==="practice"&&!window.sickIs?.(s.mate);
const WHEN={
  start:s=>S.day>=s.from&&S.day<=(window.DEBUT_DAY??366)-12&&day0(s)==null&&free(s)&&alone(s)?s.from:null,
  back:s=>F(s.flags.start[0])&&day3(s)==null&&S.day>=day0(s)+2&&alone(s)?day0(s)+2:null,
  beat:s=>viaMate(s)&&day3(s)==null&&S.day>=day0(s)+2&&mateHere(s)?day0(s)+2:null,
  wrap:s=>{ const d=wrapDay(s); return d!=null&&!over(s)&&S.day>=d&&alone(s)?d:null },
  stage:s=>ready(s)&&S.day>stageDay(s)?stageDay(s):null};
const at_=r=>r==="practice"?"practice":"studio";
for(const s of ST) for(const k of Object.keys(WHEN)){ const mate=k==="beat", room=mate?"practice":k==="stage"?"":s.room;
  WX_SNIPS.push({code:`${s.pre}-${k}`,type:"recall",member:s.id,who:mate?[s.id,s.mate]:[s.id],stage:"*",at:k==="stage"?"dorm":at_(room),room,hour:k==="stage"?[6,24]:mate?[Math.max(12,s.hour[0]),18]:s.hour,
    period:k==="stage"?"":"練習生期",wait:[0,1e9],sc:s.sc[k],need:{when:()=>WHEN[k](s)},get nodes(){ return s[k](viaMate(s),false) }}) }

/* 還沒選就離開的那一段,不算演過(recallTake 一開始就記了) */
window.weekStorySync=()=>{ const d=S.recall?.done; if(d) for(const s of ST) for(const k of Object.keys(WHEN)) if(d[`${s.pre}-${k}`]!=null&&![].concat(s.flags[k]).some(F)) delete d[`${s.pre}-${k}`] };

/* 每週整理(growth.js weeklyCheck):第 7 天那段,在場或錯過都寫到 */
window.weekStoryWeek=()=>{ try{ return ST.map(s=>{ const d=at(s.flags.wrap); if(d!=null&&S.day-d>=0&&S.day-d<7) return s.week[0];
    const w=wrapDay(s); if(w==null||over(s)||S.day<w+3&&!S.debuted) return ""; s.state().miss=S.day; save(true); return s.week[1] }).filter(Boolean).slice(0,2).join("<br>") }catch(e){ window.logErr?.("一週支線",e); return "" } };

/* 代表的待辦(todo.js):{t,go,now}。now=這幾天的事,排在每月重點前面;放了一週以上還沒去的排後面。開始前五天先提一句;輪到了就說去哪裡找她。只看日子,不看她現在人在不在 */
const ROOM_T={practice:"公司 4F 練習室",vocal:"公司的聲樂室",studio:"製作中心的錄音室"};
window.weekStoryTodo=()=>{ try{ if(S.debuted||S.day>(window.DEBUT_DAY??366)-1) return null; let soon=null;
  for(const s of ST){ const n=byId(s.id).n, a=day0(s), b=day3(s), beat=a!=null&&b==null&&viaMate(s), h=beat?Math.max(12,s.hour[0]):s.hour[0], e=beat?18:s.hour[1], go=`${h>=12?"下午":`${h}~${e} 點`}到${ROOM_T[beat?"practice":s.room]}找她`;
    if(a==null){ if(!free(s)||S.day>(window.DEBUT_DAY??366)-12) continue; if(S.day>=s.from) return {t:`${n}有話想跟你說`,go,now:S.day<s.from+7}; if(S.day>=s.from-5) soon=soon||{t:`這幾天可以多去看看${n}`,go,now:true}; continue }
    if(over(s)||S.day-a>21) continue;
    if(b==null){ if(S.day>=a+2) return {t:`去看看${n}後來怎麼樣了`,go,now:true}; continue }
    if(S.day>=wrapDay(s)) return {t:`${n}想讓你看看這一週的結果`,go,now:true} }
  return soon }catch(e){ window.logErr?.("一週支線待辦",e); return null } };

/* 登台後:一場演出只輪到一個人;夏恩那條要主打歌有分 Rap 給她 */
const prev=window.onShowResult;
window.onShowResult=r=>{ const out=prev?.(r); try{ if(window.promoActive?.()&&!ST.some(s=>stageDay(s)===S.day)){ const s=ST.find(x=>over(x)&&stageDay(x)==null&&(!x.can||x.can())); if(s){ s.state().stage=S.day; save(true) } } }catch(e){ window.logErr?.("一週支線",e) } return out };
/* 待機室「下台後」點她(promoday.js talkTo);宿舍那段算同一件事 */
window.weekStoryAtTv=(id,k)=>{ if(k!=="after") return null; const s=ST.find(x=>x.id===id); return s&&ready(s)?{code:`${s.pre}-stage`,type:"promo",member:id,who:[id],sc:"",nodes:s.stage(viaMate(s),true)}:null };
})();
