"use strict";
/* =====================================================================
   里程碑(改版 1.0 第 5 輪;2026-10-29 使用者定案的行事曆,DAILY.MILESTONES)
   那天清晨群組先通知(藝瑟傳);到了時間(at)時鐘一走就自動演,不會錯過(對話、設施開著時等關掉):
     ① 有過場的先播過場(cine.js)② 要你決定的先決定(6/17 團名)③ 到那個地點演小劇情(內容庫的 event,
     沒有就用下面的內建版本)或事件卡 ④ 扣那件事的時間、記下來(S.mile)。
   中秋 9/14~16:其他四人回家(外出),作息照週日(放假);只有日和留下。
   春節 2017/1/27~30(1.1 第 2 輪):河嵐回濟州、夏恩回大邱,作息照週日;藝瑟、泰梨、日和留在宿舍(1/28 晚上客廳的年糕湯)。
   {團名}(6/17 之後)、{出道曲}(8/19 之後)、{粉絲名}(2017/02/14 之後,直接是 DAILY.FAN_NAME)給台詞用。
   ===================================================================== */
(()=>{
const DY=window.DAILY, MS=DY.MILESTONES;
const dayOfDate=s=>{ const [y,m,d]=s.split("-").map(Number); return Math.round((new Date(y,m-1,d)-dateOf(0))/864e5) };
const DAYS={}; for(const [k,v] of Object.entries(MS)) DAYS[k]=dayOfDate(v.date);
const done=k=>S.mile?.[k]!=null;
const todayMile=()=>Object.keys(MS).find(k=>DAYS[k]<=S.day&&S.day<=DAYS[k]+1&&!done(k)&&!(k==="debut_day"&&(!S.debuted||S.cgEx?.g_debut!=null)));   /* 出道:這張回憶已經收過的(舊存檔)不再演 */   // 錯過了(跨過午夜)隔天補
let RUNNING=false, NOTIFIED=null;
/* 團名、出道曲 */
window.groupName=()=>S.groupName||"完美女團";
window.mileVar={粉絲名:()=>S.day>=DAYS.fan_name?DY.FAN_NAME:null,團名:()=>S.groupName||null,出道曲:()=>S.day>=DAYS.debut_song?(window.albumList?.().find(a=>a.n===1)?.title||window.songSummary?.()?.title?.name||null):null};
/* 連假(中秋、春節):有 away 的里程碑,那幾天照假日作息;不在 who 裡的人回家(home 可以寫每個人去哪) */
const HOLS=Object.entries(MS).filter(([k,v])=>v.away).map(([k,v])=>({k,v,a:dayOfDate(v.away[0]),b:dayOfDate(v.away[1])}));
const holOf=day=>HOLS.find(h=>day>=h.a&&day<=h.b)||null;
window.mileHoliday=day=>!!holOf(day);
window.mileHolidayOf=day=>{ const h=holOf(day); return h?{k:h.k,n:h.v.n,stay:[...(h.v.who||[])]}:null };
window.mileWhere=()=>{ const h=holOf(S.day); if(!h) return; for(const m of M) if(!(h.v.who||[]).includes(m.id)){ S.where[m.id]="外出:回家"; if(S.doing) S.doing[m.id]=h.v.home?.[m.id]||((h.v.hn||h.v.n)+"回家") } };
/* 清晨的通知(群組,藝瑟傳) */
const NOTE={first_eval:"大家!今天下午三點是月評!代表也會來看喔,加油!",showcase_in:"今天下午兩點,公司內部展示。大家吃飽一點,不要緊張~",group_name:"今天下午兩點在會議室開會……聽說要決定團名了!",
  debut_song:"今天下午兩點,錄音室!出道曲要開始錄了!",chuseok:"中秋快樂~我們回家囉!日和,宿舍就交給你了,記得吃飯!",concept_shoot:"今天早上十點攝影棚,概念照!大家昨晚有好好睡覺吧?",
  debut_announce:"中午十二點,公司要公布出道日了……我好緊張。",final_eval:"今年最後一次評估,下午三點。大家,最後一次了!",rehearsal:"下午三點,Showcase 場地彩排。兩天後就是出道了。",debut_day:[["ys","早安。……今天是出道的日子耶。大家都醒了嗎?","smile"],["hr","我四點就醒了!","laugh"],["he","早餐煮好了,每個人都要吃完才能出門~","smile"],["tr","……嗯。走吧。","serious"],["hy","代表,上午十點,會場見!","laugh"]],
  fan_name:"今天晚上八點 Spotlight Live!要公布粉絲名了,大家記得準時上線~",
  seollal:[["hr","新年快樂!!我到濟州了~奶奶一看到我就塞了三顆橘子!","laugh"],["he","大邱這邊在包餃子~代表新年快樂!要記得吃年糕湯喔!","smile"],["ys","新年快樂~宿舍有我在,妳們好好陪家人。晚上我煮年糕湯!","smile"]]};
function notify(){ const k=Object.keys(MS).find(x=>DAYS[x]===S.day&&!done(x)); if(!k||NOTIFIED===S.day+k||k==="first_day") return; NOTIFIED=S.day+k;
  if(NOTE[k]) window.phoneSay?.("group",Array.isArray(NOTE[k])?NOTE[k]:[["ys",NOTE[k]]]); toast2(`今天 ${hm(MS[k].at)}:${MS[k].n}`) }
/* ---------- 內建版本(內容庫還沒有里程碑劇情時;品質照正式內容) ----------
   2026-12-23:first_day、first_eval、showcase_in、group_name、chuseok、debut_announce、final_eval 換成完整版(每段三幕,選項會走不同的路) */
const N=t=>["",t], C=(t,s,to,g,r)=>({t,s,to,g,next:"b",...(r?{r}:{})});
const FB={
  first_day:{start:{"L":[["","(門一推開,音樂斷在半拍。五個人的呼吸,在冷空氣裡是白的。)"],["ys","代表好!我是隊長徐藝瑟,領唱,也領舞。","smile"],["tr","……尹泰梨。Rap。","neutral"],["hy","早瀨日和です!跳舞的!……啊,「です」是日文,請忘記它!","laugh"],["he","韓夏恩。代表這麼早來,早餐一定還沒吃吧?","smile"],["","(最後一個人還在喘。她左腳和右腳的襪子,不同顏色。)"],["hr","姜河嵐!唱歌的!今、今天沒有遲到喔,是剛好!","serious"]],"C":[{"t":"「剛好也算準時。襪子很有個性。」","s":"開玩笑","to":"hr","g":2,"next":"board","r":[["hr","啊!……這、這是濟州的流行啦!","shy"],["tr","……濟州沒有這種流行吧。","neutral"]]},{"t":"「剛才跳到哪裡?從那裡繼續。」","s":"嚴厲","to":"tr","g":2,"next":"dance","r":[["tr","……第二段副歌。","surprise"],["","(她已經走回自己的位置了。)"]]},{"t":"「名字我記住了。練習表可以給我看嗎?」","s":"陪著","to":"ys","g":2,"next":"board","r":[["ys","練習表?有有有,在這邊!","surprise"]]}]},
    dance:{"L":[["","(音樂重新落下。五雙鞋踩在地板上,幾乎只有一個聲音。)"],["","(最後一個轉身,河嵐的手慢了。她自己先皺起眉頭。)"],["hr","……又慢了。我才來兩個月,還在追大家。","serious"],["he","妳上禮拜慢一拍,今天只慢半拍耶。","smile"]],"C":[{"t":"「一個禮拜追半拍,很快了。」","s":"鼓勵","to":"hr","g":3,"set":"hrMsHalfBeat","tone":"溫暖","w":2,"next":"board","r":[["hr","真的嗎?!……咳。下禮拜就追到零拍!","laugh"]]},{"t":"「夏恩,這個妳也有在數?」","s":"陪著","to":"he","g":2,"next":"board","r":[["he","一起練的嘛。聽腳步聲就知道是誰了。","smile"]]}]},
    board:{"L":[["","(牆上的白板畫滿五種顏色的格子。最右邊多了一欄,是空的。)"],["ys","那一欄……是留給代表的。昨天晚上才畫的。","shy"],["hy","藝瑟歐尼畫了三次!因為線歪歪的!","laugh"],["ys","日和!","surprise"],["tr","……想填什麼都可以。","neutral"]],"C":[{"t":"(在第一格寫下「一起吃早餐」。)","s":"陪著","to":"he","g":3,"set":"heMsFirstBox","tone":"溫暖","w":2,"r":[["he","那明天開始煮六人份囉。先說好,不准剩!","laugh"],["hr","代表的碗要多大?跟我一樣大嗎?","smile"]]},{"t":"「先空著。等我認識妳們,再填。」","s":"陪著","to":"tr","g":3,"set":"trMsEmptyBox","tone":"溫暖","w":2,"r":[["tr","……嗯。比亂填好。","smile"],["","(她把筆蓋好,放在你伸手就拿得到的地方。)"]]},{"t":"「第三次畫得很直,隊長。」","s":"開玩笑","to":"ys","g":3,"set":"ysMsStraightLine","tone":"好笑","w":2,"r":[["ys","……代表聽得好清楚喔。","shy"],["","(她把手藏到背後。指尖上還沾著紫色的墨水。)"]]}]}},
  first_eval:{start:{"L":[["","(三位老師翻開評分表。翻紙的聲音,比平常的音樂還大聲。)"],["hr","鞋帶綁了、嗓也開了、水也喝了……然後呢?","shy"],["he","然後呼吸啦。妳從剛才就沒在呼吸。","smile"],["hy","代表,「評分」這個詞……可以不要學嗎?","shy"],["tr","……音樂一下,就不會想了。","neutral"],["ys","代表,那邊看得清楚嗎?","serious"]],"C":[{"t":"(把椅子往前搬一排,坐下。)","s":"陪著","to":"ys","g":3,"next":"after","r":[["ys","……好近。","surprise"],["ys","好!大家,就位。","serious"]]},{"t":"「河嵐,唱第一句的時候看時鐘。」","s":"出手幫忙","to":"hr","g":2,"next":"after","r":[["hr","時鐘……時鐘不會打分數。好,就看它!","smile"]]},{"t":"「我會照實說。好的壞的都說。」","s":"嚴厲","to":"tr","g":2,"next":"after","r":[["tr","……那就好。","smile"],["he","欸,泰梨剛剛笑了耶。","surprise"]]}]},
    after:{"L":[["","(最後一個動作停住。練習室裡只剩五個人的喘氣聲。)"],["","(老師寫了很久,最後把評分表轉過來,推到桌邊。)"],["ys","……隊形,B。聲音的平衡,C。","serious"],["hr","C 是我。我唱太大聲,把大家蓋掉了。","sad"],["hy","不是。是我……自己變小聲的。","sad"],["tr","……不是一個人的 C。","serious"]],"C":[{"t":"「對。這個 C,五個人一起拿的。」","s":"鼓勵","to":"tr","g":3,"next":"wall","r":[["tr","……我只是照實說。","shy"]]},{"t":"「河嵐,剛才哪一句唱得最舒服?」","s":"安慰","to":"hr","g":3,"next":"wall","r":[["hr","……第二段。日和歐尼唱和音的那句。","neutral"],["hy","我的聲音,河嵐醬聽得到?","surprise"]]},{"t":"「下個月,這個 C 要變成什麼?」","s":"嚴厲","to":"he","g":2,"next":"wall","r":[["ys","A!","serious"],["he","先 B 啦。飯要一口一口吃!","laugh"]]}]},
    wall:{"L":[["","(老師們離開後,夏恩拿著膠帶蹲到鏡子前面。)"],["he","這張貼起來吧。以後看了會笑的那種。","smile"],["ys","貼這裡。每天練習都看得到。","serious"]],"C":[{"t":"(撕一段膠帶,幫她貼另一邊。)","s":"出手幫忙","to":"he","g":3,"set":"heMsTapeScore","tone":"好笑","w":2,"r":[["he","歪了歪了!……算了,歪的比較像我們。","laugh"],["tr","……出道前,換掉它。","serious"]]},{"t":"「旁邊留個位置,貼下個月的。」","s":"鼓勵","to":"ys","g":3,"set":"ysMsNextScore","tone":"驕傲","w":2,"r":[["ys","嗯。……那就把整面牆都留下來。","smile"],["hy","可是貼滿的話,鏡子就看不到了喔?","surprise"],["ys","那、那個到時候再說!","laugh"]]}]}},
  showcase_in:{start:{"L":[["","(音樂停了。一秒,兩秒。第三秒,掌聲才從最後一排響起來。)"],["hr","……有人拍手了。我沒聽錯吧?","surprise"],["ys","先鞠躬!大家,鞠躬!","serious"],["","(她們彎下腰時,前排有人小聲說:「紅頭髮那個,臉很上鏡。」)"],["","(泰梨直起身。表情沒變,只是把麥克風握緊了一點。)"],["he","泰梨今天第二段超準的!大家有聽到吧?","smile"]],"C":[{"t":"「第二段的換氣,是妳自己改的?」","s":"嚴厲","to":"tr","g":3,"set":"trMsBreath","tone":"驕傲","w":2,"next":"chairs","r":[["tr","……昨天半夜改的。","surprise"],["tr","我以為沒有人會發現。","shy"]]},{"t":"(對前排說)「她的 rap 更值得聽。」","s":"出手幫忙","to":"tr","g":1,"next":"chairs","r":[["tr","……代表。不用幫我說。","neutral"],["","(她轉開視線。過了幾秒,又看回來一眼。)"]]},{"t":"「夏恩的耳朵很靈。」","s":"陪著","to":"he","g":2,"next":"chairs","r":[["he","那當然,練一百天了嘛。閉著眼睛都聽得出來。","wink"]]}]},
    chairs:{"L":[["","(大人們走了。折疊椅一張一張收起來,練習室又變回練習室。)"],["hy","剛才鞠躬的時候,我數了。鞋子,二十三雙。","smile"],["tr","……四十六隻腳。","neutral"],["hr","那下次呢?一百雙?一千雙?","laugh"],["","(藝瑟抱著一張椅子,站在原地沒動。)"],["ys","……二十三雙,我會記很久的。","moved"]],"C":[{"t":"「最後一排先拍手的那個,是我。」","s":"開玩笑","to":"ys","g":3,"set":"ysMsFirstClap","tone":"好笑","w":2,"r":[["ys","代表!……害我剛剛差點哭出來!","laugh"],["hr","那也算!第一個就是第一個!","laugh"]]},{"t":"「日和,下次也幫我數。數到數不完。」","s":"鼓勵","to":"hy","g":3,"set":"hyMsCountShoes","tone":"驕傲","w":2,"r":[["hy","好!……「數不完」,怎麼寫?我要記下來。","laugh"],["ys","那今天先數椅子~還有十張!","smile"]]},{"t":"(捲起袖子,跟她們一起收椅子。)","s":"陪著","to":"he","g":3,"set":"heMsChairs","tone":"溫暖","w":2,"r":[["he","代表,夾到手不准哭喔。","wink"],["tr","……一次兩張就好。不要逞強。","smile"]]}]}},
  group_name:{start:{"L":[["","(你放下筆。寫滿的白板上,只剩一個名字沒有被劃掉。)"],["hr","{團名}……{團名}!念快一點也不會咬到舌頭!","laugh"],["tr","……我寫的那個,第一輪就沒了。","neutral"],["he","「午夜泡麵」被劃掉很合理吧!","laugh"],["tr","……節奏很好啊。","pout"],["hy","我要多寫幾次。手要先記住。","smile"],["","(只有藝瑟沒說話。她看著白板,嘴唇動了一下,沒有聲音。)"]],"C":[{"t":"「藝瑟,念出來看看。」","s":"鼓勵","to":"ys","g":3,"set":"ysMsSayName","tone":"驕傲","w":2,"next":"concept","r":[["ys","……大家好,我們是——","serious"],["","(她停在那裡,重新吸了一口氣。)"],["ys","{團名}。","moved"]]},{"t":"「午夜泡麵,留著當暗號。」","s":"開玩笑","to":"tr","g":3,"set":"trMsRamenCode","tone":"好笑","w":2,"next":"concept","r":[["tr","……真的?說好了。","surprise"],["he","這個暗號,喊了肚子會餓耶!","laugh"]]},{"t":"「日和,第一張可以給我嗎?」","s":"陪著","to":"hy","g":2,"next":"concept","r":[["hy","可以!啊,等一下,我寫一張更漂亮的!","surprise"]]}]},
    concept:{"L":[["","(企劃組翻開概念板。黑白的街道,一盞路燈,下著雨。)"],["ys","「夜曲・黑色電影」……跟我的房間完全相反耶。","surprise"],["he","房間全是粉紅色的人,要演黑色電影了~","wink"],["hr","我也可以很神祕喔。……怎麼樣?","serious"],["tr","妳一開口就破案了。","neutral"]],"C":[{"t":"「照平常唱。越暗的地方,聲音越清楚。」","s":"鼓勵","to":"hr","g":3,"next":"greet","r":[["hr","……那我就不用裝了?太好了!","laugh"]]},{"t":"「藝瑟,房間不用改。」","s":"開玩笑","to":"ys","g":2,"next":"greet","r":[["ys","當然不改!那是我的情報基地!","laugh"]]},{"t":"「泰梨,這個概念妳來寫詞的話呢?」","s":"嚴厲","to":"tr","g":3,"next":"greet","r":[["tr","……路燈那邊,我有一句了。","serious"]]}]},
    greet:{"L":[["he","欸,來練打招呼吧!以後每天都要說的。","smile"],["ys","好,預備——","serious"],["hr","大家好!我們是{團名}!!!","laugh"],["hy","河嵐醬太快了!我還在「大家」!","laugh"]],"C":[{"t":"「再一次。這次我來喊預備。」","s":"陪著","to":"ys","g":3,"set":"grpMsGreeting","tone":"驕傲","w":2,"r":[["ys","代表要喊嗎?那……大家,站好!","smile"],["","(第二次,五個聲音落在同一拍上。會議室安靜了好一會兒。)"]]},{"t":"「亂掉的第一次,我會記得。」","s":"安慰","to":"hr","g":3,"set":"hrMsTooFast","tone":"好笑","w":2,"r":[["hr","那是氣勢!不是亂掉!","pout"],["tr","……明天開始對拍。一天十次。","serious"]]}]}},
  debut_song:{start:{L:[N("(錄音室的螢幕上,是出道曲〈{出道曲}〉的分軌。)"),["hr","是這首……我們的出道曲。","moved"],["tr","副歌的那段 rap,我改了三十幾次。","serious"],["hy","聽第一次就想跳。這首歌很適合我們。","smile"],["he","我可以先錄嗎?我太想唱了!","laugh"],["ys","大家,錄完之前誰都不准哭喔。","laugh"]],
    C:[C("「河嵐先來。用你最大的聲音。」","鼓勵","hr",3,[["hr","交給我!","laugh"]]),C("「泰梨,改了三十幾次的那段,讓我聽聽。」","陪著","tr",3,[["tr","……只放一次。","shy"]]),C("「慢慢錄,今天錄到滿意為止。」","安慰","ys",2)]},
    b:{L:[N("(錄到最後一句時,控制室裡沒有人說話。然後,所有人一起看向你。)"),["ys","代表……這就是我們要唱給大家聽的歌。","smile"]],C:[]}},
  chuseok:{start:{"L":[["","(晾衣繩上只剩日和的練習服。她鋪好毯子,把兩雙筷子擺整齊。)"],["hy","代表請坐!這裡是今天的特等席。","smile"],["","(保鮮盒打開,裡面是一塊圓圓的玉子燒。)"],["hy","月見糰子,我不會做。所以把蛋做成圓的。","shy"],["hy","煎壞了三個。三個都在我肚子裡。","laugh"]],"C":[{"t":"(夾起來跟月亮比)「這個比較圓。」","s":"開玩笑","to":"hy","g":3,"next":"photo","r":[["hy","騙人!右邊有一點點扁!","laugh"]]},{"t":"「煎了四個,就為了今天晚上?」","s":"陪著","to":"hy","g":3,"next":"photo","r":[["hy","……廚房太安靜了。煎蛋的時候,會有聲音。","shy"]]},{"t":"「吃完我來洗。」","s":"出手幫忙","to":"hy","g":3,"next":"photo","r":[["hy","不行不行!……那,一個洗,一個擦。","smile"]]}]},
    photo:{"L":[["","(毯子上的手機一直亮。群組裡,大家傳來各自的月亮。)"],["hy","河嵐醬的在海上面。夏恩歐尼的,被電線切成兩半。","smile"],["hy","藝瑟歐尼沒有傳月亮。她問我吃飯了沒,問了三次。","laugh"],["","(她把手機翻過去蓋著。笑容還在,只是慢慢變小。)"],["hy","媽媽剛才也打來。問我,宿舍熱鬧嗎。","neutral"],["hy","……我說,很熱鬧。","sad"]],"C":[{"t":"「妳不想讓她擔心。」","s":"安慰","to":"hy","g":3,"next":"rabbit","r":[["hy","……就是這句。我想了很久,不知道怎麼說。","moved"]]},{"t":"(把毯子的一角拉到她膝上。)","s":"陪著","to":"hy","g":3,"next":"rabbit","r":[["","(她低頭看著那一角。過了一會兒,自己又往上拉了一點。)"]]},{"t":"「那就讓它變熱鬧。唱首歌?」","s":"轉移話題","to":"hy","g":2,"next":"rabbit","r":[["hy","現在?!……那,唱兔子的。小時候賞月都會唱。","laugh"],["","(她只哼了兩句,聲音很輕,拍子卻很準。)"]]}]},
    rabbit:{"L":[["hy","代表,月亮上面有什麼?","neutral"],["hy","在日本,是兔子在搗麻糬。韓國呢?","smile"]],"C":[{"t":"「也是兔子。在搗年糕。」","s":"鼓勵","to":"hy","g":3,"set":"hyMsSameRabbit","tone":"溫暖","w":2,"r":[["hy","……一樣的?","surprise"],["","(她抬頭看了好久,久到忘記把筷子放下。)"],["hy","那,在大阪看到的,也是這一隻。","moved"]]},{"t":"「今天妳說了算。」","s":"陪著","to":"hy","g":3,"set":"hyMsFiveRabbits","tone":"好笑","w":2,"r":[["hy","嗯……有五隻。其中一隻,睡過頭了。","laugh"],["hy","還有一個人在下面看。那個是代表。","shy"]]}]}},
  seollal:{start:{L:[N("(宿舍安靜得不像宿舍。客廳桌上擺著四碗年糕湯,其中一碗是你的。)"),["ys","代表,新年快樂!河嵐跟夏恩回家了,今年就我們幾個過年。","smile"],["ys","年糕湯是我煮的。吃了這碗,大家就又長一歲囉。","laugh"],["hy","代表,我剛剛跟藝瑟歐尼學了歲拜……是這樣跪下去嗎?","shy"],N("(泰梨拿著手機從房間走出來,螢幕裡是洛杉磯的早晨,有人在另一頭揮手。)"),["tr","……我媽。她說要看一下「那個代表」。","shy"]],
    C:[C("(對著鏡頭鞠躬。)「伯母新年快樂,泰梨在這裡很好。」","陪著","tr",4,[["tr","……她說你很有禮貌。還說我笑了。我沒有。","shy"]]),C("「日和,膝蓋慢慢放,我陪你練一次。」","出手幫忙","hy",3,[["hy","歲拜做完……代表要給我紅包嗎?開玩笑的!","laugh"]]),C("「藝瑟煮的?那我要第二碗。」","鼓勵","ys",3,[["ys","嘿嘿,我就知道!鍋子裡還有很多喔~","laugh"]])]},
    b:{L:[N("(群組跳出兩張照片:河嵐在濟州奶奶家的橘子樹下,夏恩在大邱的廚房包餃子。)"),["ys","……明年,大家都在的時候,再一起吃一次年糕湯吧。","smile"]],C:[]}},
  concept_shoot:{start:{L:[N("(攝影棚的閃光燈一下一下亮起。五個人穿著出道概念的造型,站在白色背景前。)"),["he","這套……穿起來好像換了一個人。","shy"],["tr","攝影師叫我不要笑。……我本來就沒在笑。","neutral"],["hy","代表,這個角度可以嗎?","smile"],["hr","我第一次化這麼濃的妝……是我嗎?","surprise"],["ys","大家,看鏡頭——這是我們的第一張照片。","serious"]],
    C:[C("「很好看。這就是出道的你們。」","鼓勵","he",3),C("「河嵐,是你沒錯。很漂亮。」","安慰","hr",3,[["hr","……代表這樣說,我會當真喔。","shy"]]),C("(在攝影師後面,幫她們舉著反光板。)","出手幫忙","ys",2,[["ys","代表也太認真了吧!","laugh"]])]},
    b:{L:[N("(最後一張是五個人的合照。快門響起的時候,不知道誰先笑了出來。)"),["ys","……就用這張吧。大家都在笑的這張。","smile"]],C:[]}},
  final_eval:{start:{"L":[["","(鏡子旁邊貼著十一張評分表。第一張已經捲了角,上面有個 C。)"],["he","那時候河嵐抖到地板都在震耶。","laugh"],["hr","才沒有!……有一點啦。","pout"],["tr","……今天之後,就沒有評分表了。","serious"],["hy","那以後,誰來打分數?","neutral"],["ys","台下的人。","serious"]],"C":[{"t":"「會怕嗎?」","s":"陪著","to":"ys","g":3,"set":"ysMsScaredFeet","tone":"心疼","w":2,"next":"paper","r":[["","(藝瑟想笑,笑到一半停住了。)"],["ys","……會。可是腳已經想上去了。","serious"]]},{"t":"「今天我坐第一排,不帶筆。」","s":"鼓勵","to":"tr","g":2,"next":"paper","r":[["tr","……帶眼睛就好。","smile"]]},{"t":"「跳完再想。就位。」","s":"嚴厲","to":"he","g":2,"next":"paper","r":[["he","好~先跳完再說!","laugh"]]}]},
    paper:{"L":[["","(最後一拍落下。五個人停在原地,沒有人先動。)"],["","(成績晚上才會出來。老師只寫了張紙條,對折,交到你手上。)"],["hr","……為什麼只給代表?是不是很糟?","shy"],["hy","代表的臉,看不出來……","serious"]],"C":[{"t":"(把紙條轉過去,讓她們自己看。)","s":"陪著","to":"hy","g":2,"next":"back","r":[["hy","「舞台上見」。……我看得懂。每個字都看得懂。","moved"]]},{"t":"「泰梨,妳來念。」","s":"嚴厲","to":"tr","g":3,"next":"back","r":[["tr","……「舞台上見」。","surprise"],["","(她念完,又低頭看了一次。)"]]},{"t":"「猜猜看。猜錯的洗碗。」","s":"開玩笑","to":"he","g":3,"next":"back","r":[["he","「再練三小時」!","laugh"],["","(你把紙條翻過來。上面寫著:「舞台上見」。)"],["he","……我洗。洗一個月都可以。","moved"]]}]},
    back:{"L":[["","(河嵐蹲到牆邊,小心地把第一張評分表撕下來。)"],["hr","這張要帶去後台。","serious"],["ys","那背面……大家各寫一句吧。給兩個禮拜後的我們。","smile"]],"C":[{"t":"(接過筆,先寫下出道的日期。)","s":"陪著","to":"ys","g":3,"set":"grpMsNoteBack","tone":"驕傲","w":2,"r":[["ys","……代表寫得好用力喔。紙都凹下去了。","smile"],["tr","留點位置。我要寫兩行。","serious"]]},{"t":"「我先不看。出道以後再念給我聽。」","s":"鼓勵","to":"hr","g":3,"set":"grpMsReadLater","tone":"溫暖","w":2,"r":[["hr","說好了喔!第一個念的是我!","laugh"],["he","那我寫今天的晚餐。以後看了會笑的那種。","wink"]]}]}},
  rehearsal:{start:{L:[N("(Showcase 場地的後台,工作人員來來去去,舞台上的燈一盞一盞試亮。)"),["ys","最後一次彩排。兩天後,台下會坐滿人。","serious"],["tr","耳返的音量,再調一次。","serious"],["hy","代表……我的手有點冰。","shy"],["he","大家,看我!深呼吸——呼——","laugh"],["hr","我不緊張!……騙人的,我好緊張。","shy"]],
    C:[C("(握一下日和冰冷的手。)","安慰","hy",4,[["hy","……暖和了。謝謝代表。","shy"]]),C("「這一年,你們比任何人都努力。」","鼓勵","ys",3),C("「河嵐,緊張就看我。我會在第一排。」","陪著","hr",3,[["hr","說好了!第一排!","laugh"]])]},
    b:{L:[N("(彩排結束,五個人站在空蕩蕩的舞台上,看著台下一排一排的空位。)"),["ys","代表,兩天後見。在這裡。","smile"]],C:[]}},
  /* 2026-10-31:粉絲名公布(Spotlight Live) */
  fan_name:{start:{L:[N("(練習室的鏡子前架好了手機和補光燈。直播一開,留言就一行一行往上跑。)"),["ys","大家好,我們是{團名}!今天有一件很重要的事要說。","smile"],["he","我們想了好久、吵了好久……終於決定了!","laugh"],
      ["hr","我數三聲!三、二、一——","laugh"],["ys","我們的粉絲名是——{粉絲名}!","moved"],["tr","……法文,「光」的意思。","smile"],["hy","因為大家是照亮我們舞台的光。……這句是我想的!","shy"],
      N("(留言一下子被同一個詞洗滿了。直播結束,補光燈一關,五個人一起轉過來看你。)")],
    C:[C("「{粉絲名},取得很好。」","鼓勵","ys",3,[["ys","嘿嘿……其實是大家一起想的。","shy"]]),C("「從今天起,你們不是只有自己了。」","陪著","hy",3,[["hy","……嗯。多了好多好多光。","moved"]]),C("「河嵐,剛剛倒數的聲音最大。」","開玩笑","hr",3,[["hr","那是因為太開心了嘛!","laugh"]])]},
    b:{L:[["he","從明天開始,每天都要跟{粉絲名}說晚安了~","smile"],["tr","……應援色的事,下次再吵。","smile"]],C:[]}}};
const CARD={debut_announce:()=>({tag:`2016.11.21 ・ D-${(window.DEBUT_DAY||366)-S.day}`,bg:"assets/bg/office_day.webp",title:"出道日公開",
  lead:`公司的官方帳號公開了出道日:2017 年 1 月 13 日。${S.groupName?`「${esc(S.groupName)}」`:"她們"}的名字,第一次出現在這麼多人面前。`,
  lines:[["ys",`我念喔。「2017 年 1 月 13 日,${S.groupName||"我們"}出道」……是真的耶。`,"moved"],["he","有人留言說會等我們!我截圖了,同一張截三次!","laugh"],["hy","「倒數」這個詞,我今天學會了。","smile"],["hr","奶奶把月曆圈起來了!用紅筆,圈超大!","laugh"],["tr","……五十三天。走吧,去練習。","serious"]],ok:"倒數開始",cols:true})};
const fbSnip=k=>FB[k]?{code:"fbmile-"+k,type:"event",ev:k,member:(MS[k].who||["ys"])[0],who:MS[k].who||M.map(m=>m.id),cd:0,nodes:FB[k]}:null;
/* ---------- 過場要用的造型與變數 ---------- */
/* 過場演完接著的對話,穿過場那一套(V.mile 還在的時候);sync,每次畫人都會問 */
const LOOKQ={chuseok:{q:{occ:"節日",name:"韓服",mid:"hy"},who:["hy"]},concept_shoot:{q:{occ:"寫真",album:"a1"},or:{occ:"打歌舞台",album:"a1"}},rehearsal:{q:{occ:"打歌舞台",album:"a1"}},debut_day:{q:{occ:"打歌舞台",album:"a1"}}};
/* 要全員都有遊戲立繪才穿;概念照的寫真服還沒做立繪時,先穿同一張專輯的打歌服(不然會穿著練習服拍概念照) */
function lookFor(k){ const L=LOOKQ[k]; if(!L) return undefined; const need=L.who||M.map(m=>m.id);
  return [L.q,L.or].filter(Boolean).map(q=>window.findLook?.(q)).find(c=>c&&need.every(x=>window.lookWearable?.(c,x))) }
window.mileOutfit=mid=>{ const k=V?.mile?.k, L=LOOKQ[k]; return L&&(!L.who||L.who.includes(mid))?lookFor(k):undefined };
async function cineVars(k){ const v={name:S.groupName||"",song:window.mileVar.出道曲()||window.songSummary?.()?.title?.name||""};
  if(k==="concept_shoot"){ const code=window.findLook?.({occ:"寫真",album:"a1"}); if(code){ const im=await window.lookImages(code); if(Object.keys(im).length){ v.imgs=im; v.group=ITEMS[code]?.type==="group"?im.ys||Object.values(im)[0]:null } } v.look=lookFor(k) }
  if(k==="rehearsal"||k==="debut_day") v.look=lookFor(k);
  if(k==="chuseok") v.hyLook=lookFor(k);
  return v }
/* ---------- 團名(6/17) ---------- */
function askName(done){ const el=document.createElement("div"); el.className="bigev mname"; el.innerHTML=`<div class="bg-veil"></div><div class="bigcard"><small>2016.06.17 ・ 會議室</small><h2>團名</h2>
  <p class="lead">白板上寫滿了被劃掉的名字。五個人都看著你——最後的決定,在代表手上。<br><small>之後的台詞、打歌畫面、社群都會用這個名字;取了就不能改。</small></p>
  <input id="mnIn" maxlength="14" placeholder="輸入團名" autocomplete="off"><p class="mnErr" id="mnErr"></p><button class="fbtn pri cardOk" id="mnOk">就是這個名字</button></div>`;
  $("#stage").appendChild(el); setPause("card",true); const ip=el.querySelector("#mnIn"); setTimeout(()=>ip.focus(),300);
  el.querySelector("#mnOk").onclick=()=>{ if(el.classList.contains("out")) return;   // 關閉中又點到:不重複演
    const v=ip.value.trim(); if(!v){ el.querySelector("#mnErr").textContent="請輸入團名"; return }
    if(!confirm(`團名就是「${v}」?之後不能改。`)) return; S.groupName=v; save(true); el.classList.add("out"); setTimeout(()=>el.remove(),600); setPause("card",false); done() } }
/* ---------- 演出 ---------- */
async function run(k){ if(RUNNING) return; RUNNING=true; const m=MS[k];
  try{
    const put=who=>{ for(const id of who){ S.where[id]=m.room; if(S.doing) S.doing[id]=m.now||m.n } };   // 現況寫這件事,不留著作息表原本的「做早餐」
    const after=()=>{ if(k==="debut_day"&&window.debutCard){ window.debutCard(()=>finish(k)); return }
      if(m.card&&CARD[k]){ const o=CARD[k](); const L=window.eventLines?.(k,null); if(L) o.lines=L; window.showCard({...o,after:()=>finish(k)}); return }
      const who=m.who||M.map(x=>x.id); put(who);
      window.visitMile?.(m.room,k,who) };
    const next=()=>m.ask==="團名"&&!S.groupName?askName(after):after();
    if(k==="first_day") S.flags.day1Card=1;
    if(m.cine&&window.CINE?.[k]&&window.cinePlay){
      const w=WARM&&WARM.k===k?WARM:null; WARM=null;
      const sc=w?w.sc:window.CINE[k](await cineVars(k));
      /* 2.0 第七個大腦:過場最後的字卡那幾秒,把要演的地點與在場的人先在底下搭好(還不開始講),過場淡出時直接看到她們 */
      const direct=!(m.card&&CARD[k])&&!(m.ask==="團名"&&!S.groupName); let held=false;
      if(direct&&window.visitMile) sc.under=()=>{ if(held||V) return; const who=m.who||M.map(x=>x.id); put(who); window.visitMile(m.room,k,who,true); held=!!V?.resume };
      window.cinePlay(sc,()=>{ if(held&&V?.resume) V.resume(); else next() },w?.h) } else next();
  }catch(e){ window.logErr?.("里程碑",e); RUNNING=false } }
function finish(k){ (S.mile=S.mile||{})[k]=S.day; RUNNING=false; window.spendTime?.(MS[k].dur||60,MS[k].n); save(true) }
window.milePlay=(k,pid)=>{ const sn=window.eventSnip?.(k,null)||fbSnip(k); if(!sn){ finish(k); menu(); return }
  S.seen[sn.code]=S.day; play(fillVars(sn),()=>{ finish(k); menu() }) };
window.mileTick=()=>{ notify(); if(RUNNING||V||D||window.cineBusy?.()||document.querySelector(".bigev:not(.out),#cgView,#meet,#welc,#exitv")) return; const k=todayMile(); if(!k) return;
  if(S.day>DAYS[k]||S.min>=MS[k].at) run(k) };   // 2.0 第七個大腦:回來時的迎接(#welc)、離開的動畫(#exitv)還在時不開始過場
window.mileDays=DAYS; window.mileRun=run;
/* 2.0 第七個大腦:時鐘一走就要播過場(例如新遊戲的上任第一天)→ 按開始時不跑被蓋住的地圖進場;標題畫面閒著時先解好前兩個鏡頭 */
let WARM=null;
const cineDue=()=>{ const k=todayMile(); return k&&MS[k].cine&&window.CINE?.[k]&&(S.day>DAYS[k]||S.min>=MS[k].at)?k:null };
window.mileCinePending=()=>{ try{ return !RUNNING&&!!cineDue() }catch(e){ return false } };
window.mileCineWarm=async()=>{ try{ const k=cineDue(); if(!k||RUNNING||WARM?.k===k||!window.cinePrep) return; const sc=window.CINE[k](await cineVars(k)); if(!RUNNING) WARM={k,sc,h:window.cinePrep(sc,2)} }catch(e){ window.logErr?.("里程碑",e) } };
})();
