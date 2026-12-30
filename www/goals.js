"use strict";
/* =====================================================================
   年度目標(2026-12-30,玩法評估第 5 項第二批;清單:Claude Doc「年度目標:內容清單」,使用者 12/30 選「照清單做」)
   以前:出道以後只有「下一次回歸」一件事,一整年沒有自己訂的方向。
   ・每年由代表替團體選三個目標(十個裡選三個;已經做到的、今年不可能的不會出現)。
       出道那一年:出道宣傳期結束、休息週第一天早上跳出卡片;第二年起:1 月 13 日出道週年那天。
       卡片可以按「之後再說」,之後從手機「行程」補選;7 月 1 日以前可以從手機換一次。
   ・手機「行程」最上面多一塊「今年的目標」寫每個目標現在的進度;7 月 1 日藝瑟在群組報一次進度。
   ・12 月 2 日頒獎典禮的得獎卡之後跳「今年的目標」回顧卡,五個人各說一句。
   ・不扣分:每做到一個,五個人心情 +10、好感 +30、下一次回歸的話題度 +2;三個都做到多一張卡,並記在大廳的紀錄。
     沒做到只寫差多少,什麼都不會少;整年沒選就沒有回顧卡。
   ・目標都用遊戲裡已經有的數字算(一位次數、粉絲、三冠王紀錄、發行紀錄、演唱會紀錄、個人活動、默契),沒有新的系統。
   資料:S.goals[年]={asked:跳過卡片的那天, pick:[三個代號], day:第一次選的那天, fans0:那天的粉絲數, swap:換過, solo:{成員:1}, mid:年中報過, rev:回顧過, res:{代號:做到沒}}
   ===================================================================== */
(()=>{
const IDS=["ys","tr","hy","he","hr"], PAIRS=IDS.flatMap((a,i)=>IDS.slice(i+1).map(b=>[a,b]));
const DEB=()=>window.DEBUT_DAY??366, yearOf=d=>dateOf(d).getFullYear();
const dayOf=(y,m,d)=>Math.round((new Date(y,m-1,d)-dateOf(0))/864e5);
const X=()=>S.goals=S.goals||{}, yNow=()=>yearOf(S.day);
const fans=()=>+S.stats?.fans||0;
const NEED={bonsang:5,best:12,daesang:30,daesangFans:420,fans:100,cb:2,bond:80}, MOOD=10, XP=30, HYPE=2;
const arenaFans=()=>Math.round(12000*.7/40);   // 場館照粉絲數決定(concert.js venueFor):漢江體育館要 210 萬

/* ---------- 這一年從哪天到哪天 ---------- */
function startOf(y){ const dy=yearOf(DEB()); if(y<dy) return null; if(y>dy) return dayOf(y,1,13);
  const P=(S.promoHist||[])[0]; return P?P.start+28:null }
const endOf=y=>dayOf(y,12,2);   // 頒獎典禮
const midOf=y=>dayOf(y,7,1);
const inYear=(d,y)=>d!=null&&yearOf(d)===y;

/* ---------- 十個目標 ---------- */
const wins=y=>S.stats?.winsByYear?.[y]||0;
const cbN=(g)=>(S.promoHist||[]).filter(P=>P.start!=null&&P.start>g.day&&P.start<=S.day).length;
const concerts=y=>(S.concerts||[]).filter(c=>inYear(c.day,y));
/* 這一年還排得進自己企劃的演唱會嗎:首場由公司排在出道一週年(出道那一年沒有演唱會),兩場至少隔三個月、要 4 週前決定(concert.js) */
const canConcert=()=>{ const y=yNow(), last=Math.max(...(S.concerts||[]).map(c=>c.day),S.concertNext?.day??-1); if(y<=yearOf(DEB())) return false;
  return Math.max(last+91,S.day+28)<endOf(y)-7 };
const soloSet=(g,y)=>{ const t=S.solo, J=window.SOLO?.JOB||{}, s={...(g.solo||{})}, from=startOf(y)??0;
  for(const m of t?.mem||[]) if(inYear(m.day,y)&&m.day>=from&&J[m.k]) s[J[m.k].id]=1;
  for(const [k,p] of Object.entries(t?.past||{})) if(inYear(p?.day,y)&&p.day>=from&&J[k]) s[J[k].id]=1;
  return s };
const bondN=()=>PAIRS.filter(([a,b])=>(window.bondOf?.(a,b)||0)>=NEED.bond).length;
const G={
  bonsang:{n:"拿到年度本賞",sn:"年度本賞",how:"今年音樂節目一位滿 5 次",lv:1,who:"ys",
    p:(g,y)=>{ const w=wins(y); return {ok:w>=NEED.bonsang,txt:`一位 ${w}/${NEED.bonsang} 次`,gap:`差 ${NEED.bonsang-w} 次`,left:NEED.bonsang-w} }},
  best:{n:"拿到最佳女子團體獎",sn:"最佳女團",how:"今年一位滿 12 次",lv:2,who:"tr",
    p:(g,y)=>{ const w=wins(y); return {ok:w>=NEED.best,txt:`一位 ${w}/${NEED.best} 次`,gap:`差 ${NEED.best-w} 次`,left:NEED.best-w} }},
  daesang:{n:"拿到年度大賞",sn:"年度大賞",how:"今年一位滿 30 次,而且粉絲滿 420 萬",lv:3,who:"hy",
    can:()=>fans()>=250,
    p:(g,y)=>{ const w=wins(y), f=fans(), ok=w>=NEED.daesang&&f>=NEED.daesangFans;
      return {ok,txt:`一位 ${w}/${NEED.daesang} 次・粉絲 ${Math.floor(f)}/${NEED.daesangFans} 萬`,gap:w<NEED.daesang?`差 ${NEED.daesang-w} 次`:`差 ${Math.ceil(NEED.daesangFans-f)} 萬人`} }},
  crown3:{n:"拿下一次三冠王",sn:"三冠王",how:"同一首歌在同一個節目連續三週一位",lv:2,who:"he",
    p:(g,y)=>{ const ok=(S.stats?.rec||[]).some(x=>x.k==="crown3"&&inYear(x.day,y)&&x.day>=g.day); return {ok,txt:ok?"已經拿下":"還沒有",gap:"還沒有"} }},
  fans100:{n:"粉絲再多 100 萬",sn:"粉絲 +100 萬",how:"從選目標那天算起",lv:2,who:"he",
    p:(g)=>{ const d=Math.max(0,fans()-(g.fans0??fans())); return {ok:d>=NEED.fans,txt:`多了 ${d>=10?Math.floor(d):Math.floor(d*10)/10}/${NEED.fans} 萬`,gap:`差 ${Math.ceil(NEED.fans-d)} 萬人`,left:Math.ceil(NEED.fans-d)} }},
  cb2:{n:"今年回歸兩次",sn:"回歸兩次",how:"選目標之後到頒獎典禮之間發行兩次",lv:1,who:"tr",
    can:()=>endOf(yNow())-S.day>=60,
    p:(g)=>{ const n=cbN(g); return {ok:n>=NEED.cb,txt:`發行 ${n}/${NEED.cb} 次`,gap:`差 ${NEED.cb-n} 次`} }},
  concertA:{n:"辦一場評價 A 以上的演唱會",sn:"演唱會 A",how:"演唱會結算的評價是 A 或 S",lv:1,who:"hy",
    can:canConcert,
    p:(g,y)=>{ const L=concerts(y).filter(c=>c.day>=g.day&&c.grade), ok=L.some(c=>c.grade==="A"||c.grade==="S"), best=L.some(c=>c.grade==="B")?"B":"";
      return {ok,txt:ok?"已經做到":best?`今年最好的評價是 ${best}`:(S.concerts||[]).length?"今年還沒有評價":"第二場起才評分",gap:best?`最好是 ${best}`:"還沒有"} }},
  arena:{n:"在漢江體育館開演唱會",sn:"漢江體育館",how:`場地照粉絲數決定,大約要 ${arenaFans()} 萬粉絲`,lv:2,who:"hr",
    can:()=>canConcert()&&fans()>=arenaFans()-100&&!(S.concerts||[]).some(c=>c.venue==="arena"||c.venue==="dome"),
    p:(g,y)=>{ const ok=concerts(y).some(c=>c.day>=g.day&&(c.venue==="arena"||c.venue==="dome")), f=fans();
      return {ok,txt:ok?"已經站上去":f>=arenaFans()?"粉絲數夠了,排一場演唱會":`粉絲 ${Math.floor(f)}/${arenaFans()} 萬`,gap:"還沒有"} }},
  solo5:{n:"五個人都接過個人活動",sn:"個人活動",how:"今年每位成員至少完成一份個人工作",lv:1,who:"hr",
    can:()=>!!window.SOLO,
    p:(g,y)=>{ const s=soloSet(g,y), n=IDS.filter(i=>s[i]).length, left=IDS.filter(i=>!s[i]).map(i=>byId(i)?.n).filter(Boolean);
      return {ok:n>=5,txt:n>=5?"五個人都接過了":`${n}/5 人${left.length&&left.length<=3?`・還沒有:${left.join("、")}`:""}`,gap:`差 ${5-n} 人`} }},
  bond80:{n:"十組默契都到 80",sn:"默契 80",how:"五人關係圖上的十條線全部 80 以上",lv:2,who:"ys",
    p:()=>{ const n=bondN(); return {ok:n>=10,txt:`${n}/10 組`,gap:`差 ${10-n} 組`,left:10-n} }}
};
const KEYS=Object.keys(G), LV=["","低","中","高"];
const prog=(k,g,y)=>{ try{ return G[k].p(g,y) }catch(e){ window.logErr?.("年度目標",e); return {ok:false,txt:"",gap:""} } };
/* 卡片上會出現的目標:已經做到的、今年不可能的不出現;g 已經選的照樣留著 */
function avail(y,g){ const tmp=g||{day:S.day,fans0:fans()}; return KEYS.filter(k=>g?.pick?.includes(k)||((G[k].can?.()??true)&&!prog(k,tmp,y).ok)) }

/* ---------- 文字(照 /dialogue-voices-members 的說話方式;代表對她們說「妳」、她們說「你」,河嵐半語) ---------- */
const PICK={
  bonsang:["ys","五次一位。寫在白板上了,字有點歪,不准笑。","smile"],
  best:["tr","最佳女團?Okay。那我先把得獎感言背起來,你不要偷看。","smile"],
  daesang:["hy","大賞。……我昨天晚上就把這兩個字寫在本子第一頁了。がんばる。","smile"],
  crown3:["he","同一個節目連贏三週?這種我最喜歡。輸一次就要重來對吧,來啊。","laugh"],
  fans100:["he","一百萬個人喔。那握手會我要練握力了,我本來就很強就是了。","laugh"],
  cb2:["tr","一年兩次回歸……那我的遊戲要先存檔了。開玩笑的,一半啦。","smile"],
  concertA:["hy","演唱會的評價要 A 以上。彩排的清單我已經先做好了,等一下給你看。","smile"],
  arena:["hr","漢江體育館!?那裡很大耶!我的聲音傳得到最後一排,交給我!","laugh"],
  solo5:["hr","每個人都有自己的工作?那我想接唱歌的。……被說帥的那種也可以啦。","shy"],
  bond80:["ys","十組都要到 80 啊。那我先從跟泰梨一起吃宵夜開始,這是為了目標喔。","laugh"]};
const OK={
  bonsang:["本賞的獎盃比我想的重。我差點在台上沒拿好,妹妹們都看到了。","laugh"],
  best:["最佳女團。感言我背了,上台還是忘了一句。Whatever,拿到了。","smile"],
  daesang:["大賞。本子第一頁,我今天晚上要打勾。……手有點抖。","shy"],
  crown3:["連三週,同一個節目。我就說這種我最會。下次要五週嗎?","laugh"],
  fans100:["多了一百萬個人。我握力練了,結果握手會大家都說我握太用力。","laugh"],
  cb2:["一年兩次回歸,做到了。我的遊戲已經半年沒開了,你要負責。","smile"],
  concertA:["演唱會的評價,A 以上。彩排清單上的每一項,我都打勾了。ありがとう,代表。","smile"],
  arena:["漢江體育館!最後一排真的聽得到我!我問過了,有人舉手!","laugh"],
  solo5:["五個人都有自己的工作了!我的那份有被說帥……一次。一次也算!","laugh"],
  bond80:["十組都到 80 了。宵夜我吃了很多次,都是為了目標,真的。","laugh"]};
const MISS={
  bonsang:p=>[`一位還差 ${p.left} 次。白板我先不擦,明年接著數。`,"smile"],
  best:p=>[`還差 ${p.left} 次一位。感言我先留著,明年用得到。`,"smile"],
  daesang:()=>["大賞還沒有。本子上的字我不會擦掉,明年再一次。","smile"],
  crown3:()=>["三冠王今年沒拿到。沒關係,我記著,明年從第一週開始算。","smile"],
  fans100:p=>[`還差 ${p.left} 萬人。那就是明年還有 ${p.left} 萬個人要認識我們。`,"smile"],
  cb2:()=>["兩次回歸今年沒排到。Okay,歌慢慢做,做好比較重要。","smile"],
  concertA:()=>["演唱會的評價還沒到 A。清單我會再改,明年彩排,再一次。","smile"],
  arena:()=>["體育館今年還沒站上去。沒關係,我先把聲音練得更遠!","smile"],
  solo5:()=>["個人工作今年沒有五個人都輪到。明年排一下啦,我也可以陪歐尼們去!","smile"],
  bond80:p=>[`還有 ${p.left} 組沒到 80。那明年我再多約幾次宵夜,這是工作。`,"smile"]};
const CLOSE={   // 回顧卡:目標沒輪到她說話的人各補一句([有做到的, 一個都沒做到])
  ys:[["今年辛苦了,代表。我剛剛在台下又哭了,這次不算。","sad"],["三個都沒打勾也沒關係。白板明年換一塊新的,字我會寫正一點。","smile"]],
  tr:[["明年的目標你慢慢想。……我先說,我不要太早起的那種。","smile"],["沒打勾就沒打勾。我們今年做的歌我自己很喜歡,That's enough。","smile"]],
  hy:[["今年寫下來的事,有做到的。明年我想再多寫一個。","smile"],["今年沒有做到。可是每一天我都有來,明年也會。","smile"]],
  he:[["有打勾的就是贏了。明年我要贏更多,你也是。","laugh"],["今年算平手。明年再比,我不會讓的。","smile"]],
  hr:[["代表!明年的目標也要選難一點的!我可以!","laugh"],["沒關係啦!明年再來!我先去吃飯,回來再練!","laugh"]]};
const ALL3=[["ys","三個都打勾了。白板我要拍下來,你也入鏡。","laugh"],["tr","三個全部?……Wow。那明年你要選更難的,我沒在怕。","smile"],
  ["hy","全部做到了。本子這一頁,我想請你也簽名。","smile"],["he","全勝!今天誰都不准比我早睡,我要慶祝到最後。","laugh"],["hr","三個都做到了耶!我們很帥吧?說帥!快點!","laugh"]];
const MID=(done,list)=>!done.length?`代表,年中報告。今年的三個目標現在是:${list}。還沒有打勾的,不過我剛剛數錯一次,所以這次是對的。下半年也一起。`
  :done.length>=3?"代表,年中報告。三個目標……全部打勾了。我數了三次。現在才七月耶,下半年要做什麼,你想一下。"
  :`代表,年中報告!${done.join("、")}已經打勾了。剩下的是:${list}。白板上的勾是我畫的,有點太大了。`;

/* ---------- 選目標的卡片 ---------- */
const canPick=(y=yNow())=>{ if(!S.debuted) return false; const s=startOf(y); return s!=null&&S.day>=s&&S.day<endOf(y) };
const canSwap=(y=yNow())=>{ const g=X()[y]; return !!(g?.pick&&!g.swap&&!g.rev&&S.day<midOf(y)&&S.day<endOf(y)) };
function open(){ const y=yNow(), g=X()[y]; if(document.querySelector(".evbox.glbox")) return false;
  if(g?.pick?!canSwap(y):!canPick(y)) return false;
  const list=avail(y,g), need=Math.min(3,list.length); if(!need) return false;
  const tmp=g?.pick?g:{day:S.day,fans0:fans()}; let sel=g?.pick?[...g.pick]:[], last=sel.at(-1)||null;
  const el=document.createElement("div"); el.className="evbox glbox"; el.innerHTML=`<div class="evcard gl"></div>`;
  const card=el.firstChild, close=()=>{ el.remove(); setPause("goals",false); window.renderAll?.() };
  const draw=()=>{ const say=last&&PICK[last], who=say&&byId(say[0]);
    card.innerHTML=`<small>YEARLY GOALS ・ ${y}</small><h2>${g?.pick?"換今年的目標":"今年的目標"}</h2>
    <p class="ev-lead">選${need===3?"三":need}個。${dateOf(endOf(y)).getMonth()+1} 月 ${dateOf(endOf(y)).getDate()} 日頒獎典禮那晚一起回顧:做到了她們會很開心,沒做到也不會少任何東西。${g?.pick?"目標只能換這一次。":""}</p>
    <div class="fc-grid gl-grid">${list.map(k=>{ const o=G[k], p=prog(k,tmp,y); return `<button class="fc-opt${sel.includes(k)?" on":""}" data-gk="${k}"><b>${o.n}</b><span>${o.how}</span><em><i class="lv${o.lv}">難度 ${LV[o.lv]}</i>現在:${esc(p.txt)}</em></button>` }).join("")}</div>
    <div class="evlines gl-say"><div class="evl">${who?`<span class="pface" style="--c:${who.c};background-image:url(${spr(say[0],null,say[2])})"></span><p><b style="color:${who.c}">${who.n}</b>${esc(say[1])}</p>`:`<p class="none">選了以後,手機「行程」最上面會寫每個目標現在的進度。</p>`}</div></div>
    <div class="gl-foot">${g?.pick?`<button class="fbtn" id="glLater">不換了</button>`:`<button class="fbtn" id="glLater">之後再說</button>`}<button class="fbtn pri" id="glOk"${sel.length===need?"":" disabled"}>${sel.length===need?(need===3?"就選這三個":`就選這 ${need} 個`):`已選 ${sel.length}/${need}`}</button></div>`;
    card.querySelectorAll("[data-gk]").forEach(b=>b.onclick=()=>{ const k=b.dataset.gk, st=card.scrollTop;
      if(sel.includes(k)){ sel=sel.filter(x=>x!==k); last=sel.at(-1)||null } else if(sel.length<need){ sel.push(k); last=k } else { toast2(`最多選 ${need} 個,先取消一個再選`); return }
      draw(); card.scrollTop=st });
    card.querySelector("#glLater").onclick=()=>{ if(!g?.pick){ X()[y]={...(X()[y]||{}),asked:S.day}; toast2("之後可以從手機「行程」選今年的目標") } save(true); close() };
    card.querySelector("#glOk").onclick=()=>{ if(sel.length!==need) return;
      if(g?.pick){ const same=sel.length===g.pick.length&&sel.every(k=>g.pick.includes(k)); if(!same){ g.pick=KEYS.filter(k=>sel.includes(k)); g.swap=S.day } }
      else X()[y]={...(X()[y]||{}),asked:S.day,pick:KEYS.filter(k=>sel.includes(k)),day:S.day,fans0:fans(),solo:{}};
      save(true); close(); toast2(`今年的目標:${X()[y].pick.map(k=>G[k].sn).join("、")}`) } };
  draw(); $("#stage").appendChild(el); setPause("goals",true); card.scrollTop=0; return true }

/* ---------- 每天早上:該選了就跳卡片、記個人活動、年中報告 ---------- */
function tick(){ if(!S.debuted) return; const y=yNow(), g=X()[y];
  if(g?.pick&&!g.rev){ g.solo=soloSet(g,y);
    if(!g.mid&&S.day>=midOf(y)&&S.day<endOf(y)&&!window.sickIs?.("ys")){ g.mid=S.day; const st=state(y);
      const done=st.filter(x=>x.ok).map(x=>`「${x.sn}」`), list=st.filter(x=>!x.ok).map(x=>`「${x.sn}」${x.txt}`).join(";");
      window.phoneSay?.("group",[["ys",MID(done,list)]]); window.toastDay?.("藝瑟在群組報了今年目標的進度") } }
  if(!g?.pick&&!g?.asked&&canPick(y)&&endOf(y)-S.day>=30) setTimeout(()=>auto(S.day,0),1200) }
function auto(day,n){ try{ const q=X()[yNow()]; if(S.day!==day||q?.asked||q?.pick) return;
  if(window.cineBusy?.()||D||V||document.querySelector(".bigev:not(.out),.evbox,#cgView")){ if(n<200) setTimeout(()=>auto(day,n+1),700); return }
  open() }catch(e){ window.logErr?.("年度目標",e) } }
{ const d=window.timelineOnDayStart; window.timelineOnDayStart=()=>{ d?.(); try{ tick() }catch(e){ window.logErr?.("年度目標",e) } } }

/* ---------- 進度(手機、年中報告、回顧共用) ---------- */
function state(y=yNow()){ const g=X()[y]; if(!g?.pick) return [];
  return g.pick.filter(k=>G[k]).map(k=>{ const p=g.rev?{...(g.res?.[k]||{ok:false,txt:"",gap:""})}:prog(k,g,y); return {k,n:G[k].n,sn:G[k].sn,who:G[k].who,...p} }) }
window.goalsNow=()=>{ try{ const y=yNow(), g=X()[y]; if(!S.debuted) return null;
  if(g?.pick) return {y,list:state(y),swap:canSwap(y),rev:!!g.rev,end:endOf(y)};
  return canPick(y)&&avail(y).length?{y,list:[],pickable:true,end:endOf(y)}:null }catch(e){ window.logErr?.("年度目標",e); return null } };
window.goalsPhone=()=>{ const N=window.goalsNow(); if(!N) return ""; const md=d=>`${dateOf(d).getMonth()+1}/${dateOf(d).getDate()}`;
  if(N.pickable) return `<h4>今年的目標 <small>還沒選</small></h4><div class="ptodo pgoal"><div class="ptd"><b>替團體選三個今年的目標</b><small>${md(N.end)} 頒獎典禮那晚回顧,沒做到也不會少任何東西</small><button class="pgbtn" data-goal-open>選目標</button></div></div>`;
  const okN=N.list.filter(x=>x.ok).length;
  return `<h4>今年的目標 <small>${N.rev?`做到 ${okN} 個`:`${md(N.end)} 頒獎典禮回顧`}</small></h4><div class="ptodo pgoal">${N.list.map(x=>`<div class="ptd${x.ok?" ok":""}"><b>${x.ok?"✓ ":""}${esc(x.n)}</b><small>${esc(x.ok?"做到了":x.txt)}</small></div>`).join("")}${N.swap?`<button class="pgbtn wide" data-goal-open>換目標(7/1 以前可以換一次)</button>`:""}</div>` };
window.goalsOpen=()=>open();

/* ---------- 回顧(頒獎典禮的得獎卡之後) ---------- */
function review(y){ const g=X()[y]; if(!g?.pick||g.rev) return false; g.solo=soloSet(g,y);
  const st=state(y), okN=st.filter(x=>x.ok).length; g.res=Object.fromEntries(st.map(x=>[x.k,{ok:x.ok,txt:x.txt,gap:x.gap}])); g.rev=S.day;
  if(okN){ for(const m of M){ const s=S.m[m.id]; if(!s) continue; s.mood=Math.min(100,(s.mood??60)+MOOD*okN); s.xp=(s.xp||0)+XP*okN } S.hype=(S.hype||0)+HYPE*okN }
  const spoke=new Set(), lines=[];
  for(const x of st){ const [t,e]=x.ok?OK[x.k]:MISS[x.k](x); lines.push([x.who,t,e]); spoke.add(x.who) }
  for(const id of IDS) if(!spoke.has(id)){ const [t,e]=CLOSE[id][okN?0:1]; lines.push([id,t,e]) }
  const seen=new Set(), L=lines.filter(l=>byId(l[0])&&!seen.has(l[0])&&seen.add(l[0]));   // 同一個人只留一句(兩個目標都是她的時候留第一句)
  window.showCard?.({tag:`YEARLY GOALS ・ ${y}`,bg:"assets/bg/ev_awards.webp",title:okN>=st.length?"今年的目標,全部做到了":okN?`今年的目標,做到了 ${okN} 個`:"今年的目標",
    lead:okN?`今年選的 ${st.length} 個目標裡做到了 ${okN} 個。五個人的心情和好感都多了一些,下一次回歸的話題度 +${HYPE*okN}。${okN<st.length?"沒做到的不會少任何東西。":""}`:`今年選的 ${st.length} 個目標這次都還差一點。什麼都不會少,明年 1 月 13 日再選一次。`,
    stats:st.map(x=>[x.sn,x.ok?"做到了":x.gap]),lines:L,cols:true,ok:okN?"明年也一起":"明年再來"});
  if(okN>=st.length&&st.length>=3){ (S.stats.rec=S.stats.rec||[]).push({k:"goal3",day:S.day,y}); window.logEvent?.("goal3",{y});
    window.showCard?.({tag:`ALL CLEAR ・ ${y}`,bg:"assets/bg/ev_awards.webp",title:"三個都打勾了",lead:`回宿舍的車上,藝瑟把寫著三個目標的白板抱在腿上,五個人擠過來看。${y} 年的三個勾,記在大廳的紀錄裡了。`,lines:ALL3.filter(l=>byId(l[0])),cols:true,ok:"拍一張"}) }
  save(true); return true }
{ const a=window.yearAwards; window.yearAwards=y=>{ a?.(y); try{ review(y??yNow()) }catch(e){ window.logErr?.("年度目標",e) } } }

window.GOALS={G,KEYS,PICK,OK,MISS,CLOSE,ALL3,MID,NEED,prog,avail,state,open,review,tick,startOf,endOf,midOf,canPick,canSwap};
})();
