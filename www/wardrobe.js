"use strict";
/* =====================================================================
   造型室(遊戲內設施)
   - 衣櫃:衣帽間的造型以收藏卡呈現
   - 設計工作台:用 OpenAI 自動替還沒有圖的造型生圖 → 待審 → 收下後寫回雲端(跟衣帽間工坊同一份資料)
   - 直接收:Claude 創作室送來的造型與長對話(網址 #import=…)直接存進雲端
   依賴 game.js 的全域:$, esc, M, byId, ITEMS, WMEM, WMETA, IDB, syAuth, syCfg, syToken, syBase, syJSON, syGet, setPause, toast2, renderAll
   ===================================================================== */

/* ---------- 共用:衣帽間的分類與提示詞(與衣帽間工坊相同) ---------- */
const W_SEASONS=["春","夏","秋","冬"];
const wIsDaily=o=>o==="練習"||String(o||"").startsWith("日常");
const wSeasonText=a=>Array.isArray(a)&&a.length&&a.length<4?W_SEASONS.filter(s=>a.includes(s)).join("、"):"四季";
/* 衣櫃的分類(2026-10-29 使用者:演出服依專輯歸納,其他主項也細分):
   打歌服、寫真 → 依專輯(發行紀錄;還沒發行的是「下一張(準備中)」,沒指定的是「未分類」)
   舞台與活動 → 演唱會、頒獎典禮、綜藝、機場;練習服 → 季節;日常 → 居家、外出、睡衣+季節;節日 → 韓服、聖誕… */
const W_CATS=[["all","全部"],["song","打歌服"],["photo","寫真"],["event","舞台與活動"],["練習","練習服"],["daily","日常"],["fest","節日"]];
const W_EVENT=["演唱會","頒獎典禮","綜藝","機場"], W_DAILY=["日常・居家","日常・外出","日常・睡衣"];
const wCatOf=o=>o==="打歌舞台"?"song":o==="寫真"?"photo":W_EVENT.includes(o)?"event":o==="練習"?"練習":W_DAILY.includes(o)?"daily":o==="節日"?"fest":"event";
const wWear=o=>wIsDaily(o)||o==="節日";   // 會在遊戲裡穿的(處理成遊戲立繪):日常、練習、節日
/* 定案姿勢:頭部位置與角度完全不動、手不靠近臉(換臉層才對得準);描述固定左右手與高度,五個人比出來一致
   [代號, 名稱, 分類, 英文描述] */
const W_POSES=[
  ["stand","自然站姿","日常","standing naturally, both arms relaxed at her sides"],
  ["wave","揮手打招呼","日常","her right hand raised to chest height beside her body, palm open facing forward in a friendly wave; her left arm relaxed at her side"],
  ["phone","拿著手機","日常","holding a smartphone in her right hand at waist height with the screen facing her, her left arm relaxed at her side"],
  ["peace","比 V","日常","her right hand making a cheerful V sign held out to her right side at waist height, well away from her face; her left arm relaxed at her side"],
  ["drink","捧著飲料","日常","holding a takeaway iced drink cup with a straw in both hands in front of her stomach"],
  ["heart","胸前比愛心","活動形象照","making a small finger heart with her right hand held in front of her chest; her left arm relaxed at her side"],
  ["clasp","雙手交握","活動形象照","both hands lightly clasped together in front of her lower stomach, elegant photocall pose, shoulders relaxed"],
  ["hipone","單手叉腰","活動形象照","her left hand resting on her left hip, her right arm relaxed at her side, weight slightly on one leg, classic photocall pose"],
  ["bag","拉著包包肩帶","機場","her right hand holding the strap of a shoulder bag on her right shoulder at chest height, her left arm relaxed at her side, as if walking through an airport"],
  ["suitcase","拉著行李箱","機場","her left hand holding the extended handle of a small rolling suitcase standing beside her left leg, her right arm relaxed at her side, airport fashion photo"],
  ["point","舞台指向鏡頭","舞台","her right arm extended straight forward toward the camera at shoulder height, pointing with her index finger, her left hand on her left hip, confident stage ending pose"],
  ["mic","雙手握麥克風","舞台","holding a handheld stage microphone with both hands in front of her chest, well below her chin, her shoulders relaxed"]];
const poseOf=k=>W_POSES.find(x=>x[0]===k)||W_POSES[0];
/* 每位成員自己的版本:同樣 12 種情境,依她的個性與舞台形象擺出不同的動作(頭部仍完全不動、手不靠近臉) */
const POSE_VAR={
  ys:{ // 藝瑟:隊長、優雅高挑、暗黑系舞台與私下的溫柔
    wave:"her right hand raised gently to chest height in a soft, graceful wave with relaxed fingers, her left hand lightly holding her left forearm",
    phone:"holding a smartphone with both hands in front of her waist, elbows relaxed, standing tall with one leg slightly in front of the other",
    peace:"her right hand making a soft V sign at her waist with the palm turned inward, her left hand resting on her left thigh, weight on one leg",
    drink:"cradling a takeaway coffee cup with both hands in front of her chest, well below her chin, shoulders relaxed and elegant",
    heart:"making a heart shape with both hands together in front of her chest, elbows out, standing tall",
    clasp:"both hands clasped elegantly in front of her lower stomach, legs crossed at the ankles, graceful and tall",
    hipone:"her right hand on her right hip, her long legs crossed at the knees, left arm relaxed, a confident leader's photocall pose",
    bag:"holding the strap of a shoulder bag with both hands at chest height, standing tall with one foot slightly forward",
    suitcase:"her right hand on the extended handle of a small rolling suitcase beside her right leg, her left hand lightly holding the edge of her jacket at her waist",
    point:"her right arm extended forward and slightly upward at shoulder height with an elegant open hand reaching toward the camera, her left hand on her chest below her collarbone, dramatic stage ending",
    mic:"holding a handheld microphone in her right hand at chest height, well below her chin, her left arm extended out to the side with an open palm"},
  tr:{ // 泰梨:冷豔、俐落、私下害羞
    wave:"a small, restrained wave with her right hand at waist height, her left hand in her pocket, cool expression kept",
    phone:"her left hand in her trouser or jacket pocket, holding a smartphone loosely in her right hand at her hip",
    peace:"her right hand making a V sign held low near her right hip, her left hand in her pocket, a cool and effortless stance",
    drink:"holding an iced drink cup in her right hand at her side, her left hand in her pocket, weight on one leg",
    heart:"a small finger heart with her right hand held close in front of her chest, her left arm relaxed, a little shy",
    clasp:"hands loosely clasped in front of her hips, feet apart at shoulder width, sharp and composed",
    hipone:"her left hand on her left hip, feet planted apart in a strong, powerful stance, right arm straight at her side",
    bag:"a crossbody bag strap across her chest with her right thumb hooked under the strap, her left hand in her pocket",
    suitcase:"leaning her left hand on the extended handle of a small rolling suitcase beside her left leg, her right hand in her jacket pocket, cool airport look",
    point:"her right arm extended straight toward the camera at shoulder height, pointing sharply with her index finger, her left hand clenched in a fist at her side, fierce stage ending",
    mic:"holding a handheld microphone in her right hand at chest height, her left hand in a loose fist at her side, a rapper's stance with feet apart"},
  hy:{ // 日和:芭蕾出身、優雅輕盈、開朗
    wave:"her right arm raised to chest height in a flowing, ballet-like wave with a soft wrist, her feet in a ballet third position",
    phone:"holding a smartphone in her right hand at waist height with a graceful ballet hand, her left arm softly rounded at her side, feet in ballet third position",
    peace:"her right hand making a V sign at waist height, her left hand lightly holding the side of her skirt or shorts, one foot pointed forward in tendu",
    drink:"holding a takeaway cup with both hands in front of her stomach, standing on one leg with the other foot lifted lightly behind her, playful",
    heart:"both arms curved in a ballet-like circle in front of her chest forming a heart shape with her fingertips touching",
    clasp:"hands softly joined low in front of her in a ballet first-position arm shape, feet in ballet first position, posture very upright",
    hipone:"her left hand on her waist, her right foot extended forward in a pointed tendu, her right arm gracefully rounded",
    bag:"holding a shoulder bag strap with her right hand at chest height, her left foot pointed forward, light and elegant like a dancer",
    suitcase:"her left hand on the extended handle of a small rolling suitcase, her right arm extended gracefully to the side at waist height, one foot pointed",
    point:"her right arm extended forward at shoulder height in a long ballet arabesque line with soft fingers, her left arm extended back behind her, elegant stage ending",
    mic:"holding a handheld microphone in her right hand at chest height, her left arm extended gracefully to the side in a soft ballet line"},
  he:{ // 夏恩:國民初戀、開朗明亮、C 位
    wave:"a big, cheerful wave with her right hand at shoulder height, palm open, her left hand resting lightly on her stomach",
    phone:"holding up a smartphone in both hands at chest height with the screen turned toward the viewer, as if showing a photo",
    peace:"her right hand making a bright V sign held forward at waist height, her left hand on her hip, leaning her body slightly but keeping her head still",
    drink:"holding a takeaway drink cup with both hands in front of her chest, well below her chin, bright and warm",
    heart:"making a big heart with both arms curved in front of her chest, her fingertips touching",
    clasp:"hands clasped sweetly in front of her, one knee slightly bent inward, a first-love photocall pose",
    hipone:"her right hand on her right hip, her left hand giving a small wave at waist height, the center member's confident pose",
    bag:"holding a small handbag in front of her with both hands at waist height, one knee slightly bent",
    suitcase:"her right hand on the extended handle of a small rolling suitcase, her left hand waving at waist height toward the viewer, cheerful airport look",
    point:"her right index finger pointing forward toward the camera at chest height, her left hand on her hip, a playful center-stage ending",
    mic:"holding a handheld microphone with both hands at chest height, well below her chin, standing at the center"},
  hr:{ // 河嵐:直率、男孩子氣、綜藝擔當
    wave:"an energetic wave with her right hand at shoulder height, her left hand giving a thumbs up at her waist",
    phone:"typing on a smartphone with both thumbs in front of her stomach, feet apart casually",
    peace:"both hands making V signs held out at waist height on each side, playful and boyish",
    drink:"raising a takeaway drink cup in her right hand at chest height as if making a toast, her left hand in a fist at her side",
    heart:"her right arm stretched forward at chest height making a finger heart toward the viewer, her left hand on her hip",
    clasp:"hands clasped in front of her stomach, rocking slightly on her heels, a cheerful youngest-member pose",
    hipone:"her right hand on her right hip, her left hand giving a thumbs up at waist height, wide confident stance",
    bag:"holding both shoulder straps of a backpack with her hands at chest height, feet apart, sporty",
    suitcase:"her left hand on the extended handle of a small rolling suitcase, her right hand giving a thumbs up at waist height, sporty airport look",
    point:"both hands making finger guns pointed toward the camera at waist height, a playful, boyish stage ending",
    mic:"holding a handheld microphone in her right hand at chest height, her left hand raised in a fist at shoulder height to the side, a powerful vocalist's stance"}};
const poseDesc=(mid,key)=>POSE_VAR[mid]?.[key]||poseOf(key)[3];

function wLookPrompt(lk,slot){
  const o=lk.members?.[slot]; if(!o) return "";
  const group=lk.type==="group"&&lk.base?` This is her own version of a coordinated K-pop group outfit; the shared design language of the set is: ${lk.base}.`:"";
  const daily=wIsDaily(lk.occasion);
  const P=poseOf(lk.pose), moved=P[0]!=="stand"&&!hasPoseBase(slot,P[0]);   // 有姿勢底模時姿勢已經在底圖裡
  return `Use the attached image as the exact base. Keep her face, hairstyle, hair color, expression, body, proportions, ${moved?"":"pose, "}framing, art style, lighting and plain light gray background completely identical.${moved?` Change only her arms and hands into this pose: ${poseDesc(midOf(slot),P[0])}. Her head, face position, head angle, gaze, hair and legs must stay exactly as in the attached image; her hands must not cover or come near her face or hair.`:""} ${moved?"Apart from the arms and hands, change only":"Change only"} her clothing, shoes and accessories.${group} Her outfit: ${o.outfit} Everything is opaque and fully lined, styled as tasteful K-pop idol fashion that fits her body naturally, with realistic folds and drape. No logos, brand names or printed text. ${daily?" Do not add any hat, cap, mask, sunglasses, glasses, or headband or hair accessory over the eyebrows; keep the whole face and both eyebrows fully visible.":""} Full body visible from head to toe.`;
}
const slotOf=mid=>Object.keys(WMEM).find(k=>WMEM[k]===mid);
const midOf=slot=>WMEM[slot];
const wLooks=()=>Object.values(ITEMS).filter(l=>l&&(!l.kind||l.kind==="look")&&!l.deleted);

/* ---------- 雲端圖片(衣帽間把圖片以雜湊存在 users/{uid}/blobs) ----------
   2026-11-01 省空間:新上傳的圖改存「二進位」(bytesValue),比 base64 文字省四分之一,畫質完全一樣。
   新格式 blobs/<雜湊>:m 類型、b 二進位、n 塊數(第 2 塊起是 blobs/<雜湊>-b1、-b2…;一塊 96 萬位元組,大部分的圖一塊就夠)。
   舊格式 blobs/<雜湊>-0、-1…:d 是 data URL 文字(一塊 90 萬字)。讀的時候先找新格式,沒有再找舊的。
   雜湊照舊是 data URL 文字的 SHA-256,本機(IDB)照舊存 data URL 文字,所以其他程式都不用改 */
const BLOBMEM=new Map(), B64C=1280000;   // 128 萬個 base64 字 = 96 萬位元組(4 的倍數,每塊直接接起來就是完整的 base64)
const blobV2Get=async()=>new Set(await IDB.get("blobsV2")||[]);
async function blobV2Add(h){ const v=await blobV2Get(); if(v.has(h)) return; v.add(h); await IDB.set("blobsV2",[...v]) }
async function blobCloudGet(h,skipNew){
  if(!skipNew){ const d=await syGet(`blobs/${h}`);
    if(d?.fields?.b){ const n=+d.fields.n?.integerValue||1; let p=d.fields.b.bytesValue||"";
      for(let i=1;i<n;i++){ const x=await syGet(`blobs/${h}-b${i}`); p+=x?.fields?.b?.bytesValue||"" }
      blobV2Add(h).catch(()=>{}); return `data:${d.fields.m?.stringValue||"application/octet-stream"};base64,${p}` } }
  const first=await syGet(`blobs/${h}-0`); if(!first?.fields?.d) return "";
  const n=+first.fields.n.integerValue; let s=first.fields.d.stringValue;
  for(let i=1;i<n;i++){const d=await syGet(`blobs/${h}-${i}`); s+=d?.fields?.d?.stringValue||""}
  return s }
/* 上傳一張圖:base64 的 data URL 存成新格式(後面的塊先寫、第一塊最後寫:讀得到第一塊時,其他塊一定已經在了);其他的照舊存文字 */
async function blobCloudPut(h,s){ const m=/^data:([^;,]+);base64,/.exec(s);
  if(!m){ const parts=[]; for(let i=0;i<s.length;i+=900000) parts.push(s.slice(i,i+900000));
    for(let i=0;i<parts.length;i++) await syPatchPath(`blobs/${h}-${i}`,{d:{stringValue:parts[i]},n:{integerValue:String(parts.length)}}); return }
  const p=s.slice(m[0].length), parts=[]; for(let i=0;i<p.length;i+=B64C) parts.push(p.slice(i,i+B64C)); if(!parts.length) parts.push("");
  for(let i=parts.length-1;i>=1;i--) await syPatchPath(`blobs/${h}-b${i}`,{b:{bytesValue:parts[i]}});
  await syPatchPath(`blobs/${h}`,{m:{stringValue:m[1]},b:{bytesValue:parts[0]},n:{integerValue:String(parts.length)}});
  await blobV2Add(h) }
/* 刪雲端的圖:新舊兩種格式都找一次(which:"old" 只刪舊格式,轉存時用) */
/* len:這台有這張圖、知道是新格式時,塊數算得出來,直接刪,不用先讀兩次雲端(換掉 442 位立繪時光是這裡就讀了一萬次) */
async function blobCloudDel(h,which,len){ const t=await syToken(), del=p=>syJSON(syBase()+"/blobs/"+p,{method:"DELETE",headers:{Authorization:"Bearer "+t}}).catch(e=>{ if(e?.status!==404) throw e });
  if(len&&!which){ const v=await blobV2Get(); if(v.has(h)){ for(let i=Math.ceil(len/B64C)-1;i>=1;i--) await del(`${h}-b${i}`); await del(h); v.delete(h); await IDB.set("blobsV2",[...v]); return } }
  if(which!=="old"){ const d=await syGet(`blobs/${h}`); if(d?.fields){ const n=+d.fields.n?.integerValue||1; for(let i=1;i<n;i++) await del(`${h}-b${i}`); await del(h) }
    const v=await blobV2Get(); if(v.delete(h)) await IDB.set("blobsV2",[...v]) }
  const d0=await syGet(`blobs/${h}-0`); if(d0?.fields){ const n=+d0.fields.n?.integerValue||1; for(let i=0;i<n;i++) await del(`${h}-${i}`) } }
/* ---------- 公開圖庫(2026-12-27,使用者決定;2027-01-02 可以分成好幾站) ----------
   做好的衣服圖片放在 GitHub 的公開儲存庫,遊戲直接讀,不佔 Firestore 的 1 GiB(進度也放在那裡)。
   index.txt 一行一張:雜湊 副檔名;圖在 b/<雜湊前兩碼>/<雜湊>.<副檔名>。內容要跟雜湊對得上才用,所以跟原本的圖一定一模一樣。
   一站最多 1 GB,放滿了就開下一站:第一站的 sites.txt 一行一個站名(k-pop-idol-wardrobe-2…),每一站的檔案格式都一樣。
   bare.txt:換髮型用的補圖,一行「衣服圖編號前 12 碼 補圖的雜湊」。safe.txt:圖庫核對過、電腦也有備份的圖(只會往後加),見 cleanup.js。
   讀圖的順序:網頁(github.io)→ 同一個檔案的另一個網址(raw)→ Firestore。目錄每次開遊戲更新一次,沒網路時用上次的 */
const GAL_ONE="k-pop-idol-wardrobe", GAL_MIME={webp:"image/webp",png:"image/png",jpg:"image/jpeg"};
const galURL=(site,p)=>`https://yoona19960713-jiyoo.github.io/${site}/${p}`, galRaw=(site,p)=>`https://raw.githubusercontent.com/yoona19960713-jiyoo/${site}/main/${p}`;
const galFetch=async(u,ms,o)=>{ const c=new AbortController(), k=setTimeout(()=>c.abort(),ms); try{ const q=await fetch(u,{...o,signal:c.signal}); if(!q.ok) throw new Error("HTTP "+q.status); return await q.arrayBuffer() }finally{ clearTimeout(k) } };
/* 讀目錄類的文字檔。回傳 [內容,是不是剛讀到的];fresh:一定要剛讀到的,讀不到回傳 null(刪雲端的圖之前用) */
async function galText(site,name,fresh){ const key=site===GAL_ONE&&name==="index.txt"?"galIndex":`gal:${site}/${name}`;
  const get=async u=>{ try{ const t=new TextDecoder().decode(await galFetch(u,8000,{cache:fresh?"no-store":"no-cache"})); return t.includes("<")||name==="index.txt"&&!/^[0-9a-f]{32} /.test(t)?null:t }catch(e){ return null } };   // 沒網路是正常的,不記錯誤;公共 Wi-Fi 的登入頁不算
  let t=await get(galURL(site,name)); if(fresh) return t;
  const old=await IDB.get(key); if(t===null&&typeof old!=="string") t=await get(galRaw(site,name));
  if(t===null) return [old||"",false]; if(t!==old) await IDB.set(key,t); return [t,true] }
const galSites=t=>[GAL_ONE,...new Set(String(t||"").split("\n").map(x=>x.trim()).filter(x=>/^k-pop-idol-wardrobe-\d+$/.test(x)))];
let GAL=null;
const galIndex=()=>GAL||(GAL=(async()=>{ const [one,st]=await Promise.all([galText(GAL_ONE,"index.txt"),galText(GAL_ONE,"sites.txt")]), sites=galSites(st[0]), all=[one,...await Promise.all(sites.slice(1).map(s=>galText(s,"index.txt")))];
  if(all.some(x=>!x[1])) setTimeout(()=>{ GAL=null },60000);   // 有一站沒讀到:先用上次的,一分鐘後再試
  const m=new Map(); all.forEach(([t],i)=>{ for(const l of t.split("\n")){ const [h,x]=l.trim().split(" "); if(h&&GAL_MIME[x]&&!m.has(h)) m.set(h,[x,sites[i]]) } }); return m })());
/* 從一個網址拿一張圖,內容跟編號不符就不用 */
async function galPic(u,h,x,o){ const b=new Blob([await galFetch(u,25000,o)],{type:GAL_MIME[x]}), s=await new Promise((ok,no)=>{ const f=new FileReader(); f.onload=()=>ok(f.result); f.onerror=()=>no(f.error); f.readAsDataURL(b) });
  if(await wHash(s)!==h) throw new Error("內容跟編號不符"); return s }
async function galGet(h){ const v=(await galIndex()).get(h); if(!v) return ""; const p=`b/${h.slice(0,2)}/${h}.${v[0]}`; let err=null;
  for(const u of [galURL(v[1],p),galRaw(v[1],p)]) try{ return await galPic(u,h,v[0]) }catch(e){ err=err||e }
  if(navigator.onLine!==false) window.logErr?.("圖庫",err); return "" }
/* 髮型補圖的清單:先用這台上次存的,再去更新;多了補圖就通知 hair.js 重畫 */
let galBares=new Map(), galBareP=null;
window.galBare=k=>galBares.get(k)||"";
window.galBareLoad=()=>galBareP||(galBareP=(async()=>{ const read=t=>{ const n=galBares.size; for(const l of String(t||"").split("\n")){ const m=/^([0-9a-f]{12}) ([0-9a-f]{32})$/.exec(l.trim()); if(m) galBares.set(m[1],m[2]) } return galBares.size>n };
  const sites=galSites(await IDB.get(`gal:${GAL_ONE}/sites.txt`)); for(const s of sites) read(await IDB.get(`gal:${s}/bare.txt`));
  (async()=>{ let more=false; for(const s of galSites((await galText(GAL_ONE,"sites.txt"))[0])) more=read((await galText(s,"bare.txt"))[0])||more; if(more) window.hairBareNew?.() })().catch(()=>{}) })());
/* 上傳一張新圖。已經在圖庫的不用再放一份到雲端 */
async function blobUpload(h,s,up){ if(up.has(h)) return; if(!(await galIndex()).has(h)) await blobCloudPut(h,s); up.add(h); BLOBMEM.set(h,s); await IDB.set("blob:"+h,s); await IDB.set("blobsUp",[...up]) }
async function getBlob(ref,noKeep){
  if(!ref) return ""; if(String(ref).startsWith("data:")) return ref;
  const h=String(ref).replace(/^blob:/,""); if(BLOBMEM.has(h)) return BLOBMEM.get(h);
  let s=await IDB.get("blob:"+h);
  if(!s){ s=await galGet(h); if(s) await IDB.set("blob:"+h,s) }
  if(!s&&syAuth()&&syCfg()){ if(quotaOn()){ picQuota(); return "" }
    try{ s=await blobCloudGet(h) }catch(e){ if(!fsQuota(e)) throw e; picQuota(); return "" } if(!s) return ""; await IDB.set("blob:"+h,s) }
  if(s&&!noKeep) BLOBMEM.set(h,s); return s||"";
}
/* ---------- 縮圖(衣櫃卡片、底模、待審舊圖) ----------
   以前:每張卡片同時讀完整原圖、在主執行緒解碼縮小再壓成 data URL,衣櫃一打開就整個卡住。
   現在:縮圖存成檔案(Blob)放在本機資料庫,顯示時用 object URL;要新做縮圖時,
   解碼與縮小交給瀏覽器背景處理(createImageBitmap),一次最多做兩張,看得到的卡片才做,
   遊戲閒置時也會先在背景把縮圖做好。 */
const THUMB=new Map(), THUMB_P=new Map(), THUMB_H=480;
let thumbRun=0; const thumbQ=[];
function thumbPump(){ while(thumbRun<2&&thumbQ.length){ const job=thumbQ.shift(); thumbRun++;
  makeThumb(job.ref).then(job.ok,()=>job.ok("")).finally(()=>{thumbRun--; thumbPump()}) } }
/* 縮圖工人:在背景執行緒讀原圖、縮小、壓成 webp、存回本機資料庫,主畫面完全不卡 */
let TW=null, twSeq=0; const twWait=new Map();
function thumbWorker(){
  if(TW!==null) return TW;
  if(!(window.Worker&&window.OffscreenCanvas&&window.createImageBitmap)) return TW=false;
  const code=`const op=()=>new Promise((ok,no)=>{const r=indexedDB.open("kpopGame",1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let DB=null; const db=async()=>DB||(DB=await op());
const get=async k=>{const d=await db();return new Promise(ok=>{const q=d.transaction("kv").objectStore("kv").get(k);q.onsuccess=()=>ok(q.result??null);q.onerror=()=>ok(null)})};
const put=async(k,v)=>{const d=await db();return new Promise(ok=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=()=>ok();t.onerror=()=>ok()})};
onmessage=async e=>{const {id,h,H}=e.data;try{const s=await get("blob:"+h);if(!s){postMessage({id,miss:1});return}
 const raw=await (await fetch(s)).blob();let b;try{b=await createImageBitmap(raw,{resizeHeight:H,resizeQuality:"high"})}catch(_){b=await createImageBitmap(raw)}
 const hh=Math.min(H,b.height),w=Math.round(b.width*hh/b.height),c=new OffscreenCanvas(w,hh);c.getContext("2d").drawImage(b,0,0,w,hh);b.close&&b.close();
 const out=await c.convertToBlob({type:"image/webp",quality:.85});await put("thumb2:"+h,out);postMessage({id,blob:out})}catch(err){postMessage({id,err:String(err)})}};`;
  try{ TW=new Worker(URL.createObjectURL(new Blob([code],{type:"text/javascript"})));
    TW.onmessage=e=>{const w=twWait.get(e.data.id); if(w){twWait.delete(e.data.id); w(e.data)}};
    TW.onerror=()=>{TW=false} }catch(e){ TW=false }
  return TW }
const viaWorker=h=>new Promise(ok=>{const w=thumbWorker(); if(!w) return ok(null); const id=++twSeq; twWait.set(id,ok); w.postMessage({id,h,H:THUMB_H})});
async function makeThumb(ref){
  const h=String(ref).replace(/^blob:/,"");
  let blob=String(ref).startsWith("data:")?null:await IDB.get("thumb2:"+h);
  if(!(blob instanceof Blob)){ blob=null;
    const old=String(ref).startsWith("data:")?null:await IDB.get("thumb:"+h);   // 舊版存的 data URL 縮圖:直接轉成檔案
    if(old){ blob=await (await fetch(old)).blob(); await IDB.set("thumb2:"+h,blob) }
    else if(!String(ref).startsWith("data:")&&thumbWorker()){
      let r=await viaWorker(h);
      if(r?.miss){ if(await getBlob(ref,true)) r=await viaWorker(h) }      // 原圖還在雲端:先下載到本機再做
      blob=r?.blob||null }
    if(!blob){ const src=await getBlob(ref,true); if(!src) return "";       // 不支援背景執行緒的瀏覽器:在主畫面做
      const raw=await (await fetch(src)).blob();
      let bmp=null; try{ bmp=await createImageBitmap(raw,{resizeHeight:THUMB_H,resizeQuality:"high"}) }catch(e){window.logErr?.("wardrobe",e)}
      if(!bmp){ bmp=await createImageBitmap(raw).catch(()=>null) } if(!bmp) return "";
      const H=Math.min(THUMB_H,bmp.height), W=Math.round(bmp.width*H/bmp.height);
      const c=document.createElement("canvas"); c.width=W; c.height=H; c.getContext("2d").drawImage(bmp,0,0,W,H); bmp.close?.();
      blob=await new Promise(ok=>c.toBlob(ok,"image/webp",.85)); if(!blob) return "";
      if(!String(ref).startsWith("data:")) await IDB.set("thumb2:"+h,blob) } }
  const url=URL.createObjectURL(blob); THUMB.set(h,url); return url }
function getThumb(ref){
  const h=String(ref).replace(/^blob:/,""); if(THUMB.has(h)) return Promise.resolve(THUMB.get(h));
  if(!THUMB_P.has(h)) THUMB_P.set(h,new Promise(ok=>{thumbQ.push({ref,ok}); thumbPump()}).then(u=>{ if(!u) THUMB_P.delete(h); return u }));
  return THUMB_P.get(h) }
/* 只替畫面上(或快捲到)的縮圖排隊 */
let thumbIO=null;
function lazyThumbs(root,sel,attr){
  if(!window.IntersectionObserver){ for(const el of root.querySelectorAll(sel)){ const r=el.dataset[attr]; if(r) getThumb(r).then(t=>{if(t) el.style.backgroundImage=`url(${t})`}) } return }
  thumbIO?.disconnect();
  thumbIO=new IntersectionObserver(es=>{ for(const e of es){ if(!e.isIntersecting) continue; thumbIO.unobserve(e.target);
    const el=e.target, r=el.dataset[attr]; if(r) getThumb(r).then(t=>{if(t) el.style.backgroundImage=`url(${t})`}) } },{root:document.getElementById("facBody"),rootMargin:"600px 0px"});
  for(const el of root.querySelectorAll(sel)){ const r=el.dataset[attr]; if(!r) continue;
    const h=String(r).replace(/^blob:/,""); if(THUMB.has(h)) el.style.backgroundImage=`url(${THUMB.get(h)})`; else thumbIO.observe(el) } }
/* 閒置時先把衣櫃的縮圖做好(一次一張,不影響遊戲) */
async function warmThumbs(){
  const refs=[]; for(const lk of wLooks()) for(const o of Object.values(lk.members||{})) if(o?.img) refs.push(o.img);
  for(const r of refs){ const h=String(r).replace(/^blob:/,""); if(THUMB.has(h)) continue;
    if(!(await IDB.get("thumb2:"+h) instanceof Blob)){ await new Promise(ok=>window.requestIdleCallback?requestIdleCallback(ok,{timeout:4000}):setTimeout(ok,300)) }
    await getThumb(r) } }
/* 標題畫面(開場動畫)期間先不做,進遊戲後再慢慢做 */
(function wt(){ setTimeout(()=>{ if(document.getElementById("title")) return wt(); warmThumbs().catch(()=>{}) },6000) })();
async function wHash(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].slice(0,16).map(x=>x.toString(16).padStart(2,"0")).join("")}
async function wStrip(obj,blobs){
  if(typeof obj==="string"){ if(obj.startsWith("data:image")){const h=await wHash(obj);blobs.set(h,obj);return "blob:"+h} return obj }
  if(Array.isArray(obj)){const o=[];for(const x of obj) o.push(await wStrip(x,blobs));return o}
  if(obj&&typeof obj==="object"){const o={};for(const [k,v] of Object.entries(obj)) o[k]=await wStrip(v,blobs);return o}
  return obj}
async function syPatchPath(path,fields){const t=await syToken();return syJSON(syBase()+"/"+path,{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({fields})})}
/* 寫回雲端:圖片先上傳成 blobs,文件只留參照(跟衣帽間工坊完全相同的格式) */
async function pushDoc(col,it){
  const blobs=new Map(), json=JSON.stringify(await wStrip(it,blobs));
  const up=new Set(await IDB.get("blobsUp")||[]);
  for(const [h,s] of blobs) await blobUpload(h,s,up);
  await syPatchPath(`${col}/${encodeURIComponent(it.code)}`,{json:{stringValue:json},updatedAt:{integerValue:String(Math.round(it.updatedAt||Date.now()))},deleted:{booleanValue:false}});
  return JSON.parse(json);
}
/* 存進本機的衣櫃、待審圖。遊戲在另一個分頁開著時(TAB_OLD),這裡記得的可能是舊的:只寫剛剛改的那幾筆,不把別的蓋回去(做立繪、生圖會在舊分頁繼續跑完) */
const localPut=async(key,all,ids)=>{ if(!TAB_OLD) return IDB.set(key,all); const cur=await IDB.get(key)||{}; for(const c of ids){ if(all[c]) cur[c]=all[c]; else delete cur[c] } return IDB.set(key,cur) };
/* 沒登入或網路斷了先放待上傳區,下次同步再送 */
async function saveDoc(col,it){
  if(syAuth()&&syCfg()){ try{ const slim=await pushDoc(col,it); if(col==="items") {ITEMS[it.code]=slim; await localPut("items",ITEMS,[it.code])} return true }catch(e){window.logErr?.("wardrobe",e)} }
  const ob=await IDB.get("outbox")||[]; const i=ob.findIndex(x=>x.col===col&&x.it.code===it.code); if(i>=0) ob[i]={col,it}; else ob.push({col,it}); await IDB.set("outbox",ob);
  if(col==="items"){ITEMS[it.code]=it; await localPut("items",ITEMS,[it.code])} return false;
}
/* ---------- 刪除造型(2026-10-26,衣櫃的刪除、改版取代共用) ----------
   本機刪掉 → 雲端寫墓碑(沒登入或沒網路先排隊,下次同步再送)→ 待上傳、待審、換衣快取一起清 →
   存檔裡指向它的地方(每日穿搭、打歌準備單、演唱會造型)改指新版 → 沒有別的造型或底模用到的圖片,本機與雲端一起刪 */
const blobRefs=o=>new Set((JSON.stringify(o||{}).match(/blob:[0-9a-f]{8,}/g)||[]).map(x=>x.slice(5)));
async function tombLook(code){ try{ if(!syAuth()||!syCfg()) throw {code:"未登入"};
    await syPatchPath(`items/${encodeURIComponent(code)}`,{json:{stringValue:"{}"},updatedAt:{integerValue:String(Date.now())},deleted:{booleanValue:true}}); return true }
  catch(e){ const t=await IDB.get("itemTombs")||[]; if(!t.includes(code)){ t.push(code); await IDB.set("itemTombs",t) } return false } }
window.dropUnusedBlobs=hs=>dropBlobs(hs,true);   // 給 sprites.js:重新處理立繪後刪掉被換掉的舊圖(還有人用的不會刪)
async function dropBlobs(hashes,force){ if(!hashes.size) return 0;   /* force:確定是被換掉的舊圖,不是這台上傳的也從雲端刪 */ const used=blobRefs([Object.values(ITEMS),WMETA]), up=new Set(await IDB.get("blobsUp")||[]); let n=0;
  for(const h of hashes){ if(used.has(h)) continue; const s=String(BLOBMEM.get(h)||await IDB.get("blob:"+h)||""), len=/^data:[^;,]+;base64,/.test(s)?s.length-s.indexOf(",")-1:0; BLOBMEM.delete(h); await IDB.del("blob:"+h); n++;
    if(syAuth()&&syCfg()&&(up.has(h)||force)){ try{ await blobCloudDel(h,"",len); up.delete(h) }catch(e){ window.logErr?.("刪除雲端圖片",e) } } }
  await IDB.set("blobsUp",[...up]); return n }
/* ---------- 省空間(2026-11-01):生圖原圖重新壓縮+雲端圖片改存二進位 ----------
   原圖:衣櫃每位成員的生圖(members[欄位].img)與上一版備份(prev.img)。iq 等於現在這張圖的參照 = 已經壓過(或壓了也不會變小),跳過。
   同一張圖被好幾套造型共用時一起換成新圖;舊的那張沒人用了,本機與雲端一起刪。縮圖照用(換成新雜湊的名字)。
   其他圖片(立繪、臉部小圖、底模):內容不變,只把雲端的存法改成二進位(先寫新格式、再刪舊格式)。
   中途可以停;每一張做完就存好,下次按會接著做。全部轉完在雲端記 meta/blobfmt,其他裝置的雲端用量就照二進位算 */
const V2ALL_K="kpopGame.blobV2all";
async function blobV2All(){ try{ if(localStorage.getItem(V2ALL_K)==="1") return true }catch(e){}
  if(!syAuth()||!syCfg()) return false;
  try{ const d=await syGet("meta/blobfmt"); if(d?.fields?.v2?.booleanValue){ try{ localStorage.setItem(V2ALL_K,"1") }catch(e){} return true } }catch(e){} return false }
window.blobV2All=blobV2All; window.blobV2Set=blobV2Get;
async function squeezeScan(){ const orig=new Map();
  for(const lk of Object.values(ITEMS)){ if(!lk||lk.deleted) continue; for(const [slot,m] of Object.entries(lk.members||{})){ if(!m) continue;
    for(const [kind,o] of [["img",m],["prev",m.prev]]){ const r=o?.img; if(typeof r!=="string"||!r.startsWith("blob:")||o.iq===r) continue;
      const h=r.slice(5); if(!orig.has(h)) orig.set(h,[]); orig.get(h).push([lk.code,slot,kind]) } } }
  const v2=await blobV2Get(), done=await blobV2All(), conv=done?[]:[...blobRefs([Object.values(ITEMS).filter(l=>l&&!l.deleted),WMETA])].filter(h=>!v2.has(h)&&!orig.has(h));
  return {orig:[...orig].map(([h,refs])=>({h,refs})),conv} }
window.squeezeScan=squeezeScan;
/* 一張圖轉成二進位存法(已經是就跳過) */
async function blobToV2(h,s){ if((await blobV2Get()).has(h)) return {k:"had"};
  const head=await syGet(`blobs/${h}`); if(head?.fields?.b){ await blobV2Add(h); return {k:"had"} }
  if(!s){ s=await IDB.get("blob:"+h); if(!s) s=await blobCloudGet(h,true) }   // 不在這台:從雲端讀(不留在本機)
  if(!s||!/^data:[^;,]+;base64,/.test(s)){ await blobV2Add(h); return {k:"miss"} }   // 雲端也沒有(或不是圖):不用轉
  await blobCloudPut(h,s); await blobCloudDel(h,"old"); return {k:"ok",n:s.length} }
/* 一張原圖:壓成品質 90,變小 15% 以上才換;所有用到它的造型一起改,舊圖沒人用了就刪 */
async function squeezeOne(job){ const {h,refs}=job, src=await getBlob("blob:"+h,true); if(!src) throw quotaOn()?{code:"quota",status:429,fs:true}:{code:"miss"}; const was=(await blobV2Get()).has(h)?src.length*.75:src.length;   /* 雲端原本佔多少 */
  let out=src; try{ const z=await squeezeImg(src); if(z&&z.length<src.length*.85) out=z }catch(e){ window.logErr?.("原圖壓縮",e) }
  const nref="blob:"+(out===src?h:await wHash(out));
  for(const code of new Set(refs.map(r=>r[0]))){ const lk=JSON.parse(JSON.stringify(ITEMS[code]||{})); if(!lk.code) continue; let hit=0;
    for(const [c2,slot,kind] of refs){ if(c2!==code) continue; const o=kind==="img"?lk.members?.[slot]:lk.members?.[slot]?.prev; if(!o||o.img!=="blob:"+h) continue; if(out!==src) o.img=out; o.iq=nref; hit++ }
    if(!hit) continue; lk.updatedAt=Date.now(); const slim=await pushDoc("items",lk); ITEMS[code]=slim; await localPut("items",ITEMS,[code]) }   // 失敗會丟出錯誤(額度用完時整批停下來)
  if(out===src){ await blobToV2(h,src); return {from:was,to:src.length*.75} }
  const nh=nref.slice(5); try{ const t=await IDB.get("thumb2:"+h); if(t instanceof Blob) await IDB.set("thumb2:"+nh,t) }catch(e){}
  await dropBlobs(new Set([h]),true); return {from:was,to:out.length*.75} }
const isQuota=e=>e?.status===429||/RESOURCE_EXHAUSTED|quota/i.test(String(e?.code||"")+String(e?.st||""));
let SQ=null;
window.squeezeBusy=()=>!!SQ; window.squeezeStop=()=>{ if(SQ) SQ.stop=true };
window.squeezeRun=async prog=>{ if(SQ) return null; if(!syAuth()||!syCfg()) throw new Error("要先登入雲端同步");
  SQ={stop:false}; const R={orig:0,saved:0,conv:0,miss:0,fail:0,quota:false,stopped:false,done:false};
  try{ const {orig,conv}=await squeezeScan(), tot=orig.length+conv.length; let i=0;
    for(const job of orig){ if(SQ.stop) break; prog?.("orig",++i,tot,R);
      try{ const r=await squeezeOne(job); R.orig++; R.saved+=Math.max(0,Math.round(r.from-r.to)) }catch(e){ if(isQuota(e)){ R.quota=true; break } if(e?.code==="miss") R.miss++; else { R.fail++; window.logErr?.("原圖壓縮",e) } }
      await new Promise(r=>setTimeout(r,0)) }
    if(!R.quota) for(const h of conv){ if(SQ.stop) break; prog?.("conv",++i,tot,R);
      try{ const r=await blobToV2(h); if(r.k==="ok"){ R.conv++; R.saved+=Math.round(r.n*.25) } else if(r.k==="miss") R.miss++ }catch(e){ if(isQuota(e)){ R.quota=true; break } R.fail++; window.logErr?.("圖片轉存",e) } }
    R.stopped=SQ.stop;
    if(!R.stopped&&!R.quota&&!R.fail){ const left=await squeezeScan(); if(!left.conv.length&&!left.orig.length){
      try{ await syPatchPath("meta/blobfmt",{v2:{booleanValue:true},at:{integerValue:String(Date.now())}}); localStorage.setItem(V2ALL_K,"1"); R.done=true }catch(e){ window.logErr?.("圖片轉存",e) } } }
  }finally{ SQ=null }
  return R };
/* 先看一張:挑一張還沒壓的原圖(優先挑最大的),回傳壓縮前後給比對畫面 */
window.squeezeSample=async(skip=0)=>{ const {orig}=await squeezeScan(), cache=await IDB.get("blobSizes")||{};
  const L=orig.filter(j=>j.refs.some(r=>r[2]==="img")); if(!L.length) return null; L.sort((a,b)=>(cache[b.h]||0)-(cache[a.h]||0));
  for(let k=0;k<Math.min(L.length,6);k++){ const job=L[(skip+k)%L.length], src=await getBlob("blob:"+job.h,true); if(!src) continue;
    const z=await squeezeImg(src).catch(()=>null); if(!z) continue; const r=job.refs.find(r=>r[2]==="img");
    return {src,z,from:src.length,to:z.length,name:ITEMS[r[0]]?.name||r[0],who:byId(midOf(r[1]))?.n||"",n:L.length,next:skip+k+1} }
  return null };
async function deleteLook(code,o={}){ const lk=ITEMS[code]; if(!lk) return false; const to=o.to&&ITEMS[o.to]?o.to:null, refs=blobRefs(lk);
  delete ITEMS[code]; await localPut("items",ITEMS,[code]);
  const ob=await IDB.get("outbox")||[], ob2=ob.filter(x=>!(x.col==="items"&&x.it?.code===code)); if(ob2.length!==ob.length) await IDB.set("outbox",ob2);
  const pd=Object.keys(PENDING).filter(id=>id.startsWith(code+"@")); for(const id of pd) delete PENDING[id]; await localPut("pending",PENDING,pd); JOBS=JOBS.filter(j=>j.code!==code);
  for(const s of Object.keys(lk.members||{})){ const mid=midOf(s); if(mid&&window.DYN) delete window.DYN[code+"@"+mid] }
  const cloud=await tombLook(code);
  let lost=false;
  if(S.wear?.m) for(const [mid,wm] of Object.entries(S.wear.m)) for(const k in wm) if(wm[k]===code){ if(to&&ITEMS[to].members?.[slotOf(mid)]?.sprites) wm[k]=to; else { wm[k]=null; lost=true } }
  for(const [mid,ks] of Object.entries(S.wearSet||{})) for(const k in ks) if(ks[k]?.of===code){ if(to&&ITEMS[to].members?.[slotOf(mid)]?.sprites) ks[k].of=to; else delete ks[k] }   // 衣櫃指定的
  if(S.lastWear) for(const wm of Object.values(S.lastWear)) for(const k in wm||{}) if(wm[k]===code) wm[k]=to;
  if(S.concertNext?.look===code) S.concertNext.look=to;
  if(to) window.stageRemapLook?.(code,to);
  save(); if(lost) ensureWear(true);
  await dropBlobs(refs).catch(e=>window.logErr?.("刪除圖片",e));
  return cloud }

/* ---------- 幫成員換衣服(2026-12-27,使用者要求) ----------
   平常的四種衣服(練習、居家、外出、睡衣)在造型卡片裡直接換上,一直穿到改回自動(game.js 的 wearPin / wearAuto)。
   「現在穿的」列出五個人的四種衣服,點一格就到衣櫃挑。打歌服、演唱會造型有自己的地方可以選,其他場合當天自動換 */
const DRESS={練習:["練習服","在公司、製作中心"],居家:["居家服","在宿舍"],外出:["外出服","出門"],睡衣:["睡衣","深夜在宿舍"]};
const DRESS_AT={打歌舞台:"打歌服在電視台待機室的「打歌準備單」選。",演唱會:"演唱會造型在製作中心 3F 會議室的「演唱會企劃板」選。",節日:"節日當天會自動換上。",機場:"出國那幾天會自動換上。",頒獎典禮:"典禮當晚會自動換上。",寫真:"雜誌拍攝時會自動換上。",綜藝:"綜藝錄影時會自動換上。"};
const pinOf=(mid,k)=>{ const p=S.wearSet?.[mid]?.[k]; return p&&ITEMS[p.of]&&!ITEMS[p.of].deleted?p.of:null };
const pinnedBy=code=>M.filter(m=>Object.values(S.wearSet?.[m.id]||{}).some(p=>p?.of===code));
function dressBox(lk,slot){ const mid=midOf(slot), m=byId(mid), k=wearKey(lk.occasion), o=lk.members?.[slot]||{};
  if(!m) return ""; if(!k) return DRESS_AT[lk.occasion]?`<p class="dcon">${DRESS_AT[lk.occasion]}</p>`:"";
  if(!o.sprites) return o.img?`<p class="dcon">先按下面的「處理成遊戲立繪」,${m.n}才穿得上這套。</p>`:"";
  const cur=pinOf(mid,k), on=cur===lk.code, [n,at]=DRESS[k], all=lk.type==="group"?M.filter(x=>window.lookWearable(lk.code,x.id)&&pinOf(x.id,k)!==lk.code):[];
  return `<div class="dsp dress" style="--mc:${m.c}"><p>${on?`<b>已經指定${m.n}穿這套</b>${at}時穿,一直穿到改回自動`:`${at}時穿${cur?`・現在指定的是「${esc(ITEMS[cur].name||cur)}」`:""}`}</p>
    ${on?`<button class="fbtn" id="dAuto">改回自動搭配</button>`:`<button class="fbtn pri" id="dWear">讓${m.n}換上這套</button>`}${all.length>1||all.length&&on?`<button class="fbtn" id="dWearAll">${all.length===M.length?"全員":all.map(x=>x.n).join("、")}${on?"也":"都"}換上</button>`:""}</div>` }
/* 換好以後說清楚:現在就穿著,還是下次在哪裡會穿到 */
function wearNote(mids,code){ const k=wearKey(ITEMS[code]?.occasion), who=mids.length===M.length?"全員":mids.map(x=>byId(x).n).join("、"), nm=ITEMS[code]?.name||code;
  const now=mids.every(x=>{ try{ return outfitAt(x,S.where?.[x],S.slot)===code }catch(e){ return false } }); toast2(now?`${who}換上「${nm}」了`:`選好了,${who}${DRESS[k][1]}時會穿「${nm}」`) }
function bindDress(code,slot){ const mid=midOf(slot), re=()=>{ openDetail(code,slot); renderFacility() }, put=ids=>{ if(!window.wearPin(ids,code)) return; re(); wearNote(ids,code) };
  const w=$("#dWear"), a=$("#dWearAll"), x=$("#dAuto"), k=wearKey(ITEMS[code]?.occasion);
  if(w) w.onclick=()=>put([mid]); if(a) a.onclick=()=>put(M.map(m=>m.id).filter(i=>window.lookWearable(code,i)));
  if(x) x.onclick=()=>{ window.wearAuto(mid,k); re(); toast2(`${byId(mid).n}的${DRESS[k][0]}改回自動搭配`) } }
function openWorn(){ const d=$("#facDetail"); ensureWear(); let n=0;
  const cell=(m,k)=>{ const pin=pinOf(m.id,k), c=S.wear?.m?.[m.id]?.[k], lk=ITEMS[c]; if(pin) n++;
    return `<div class="wncell${pin?" wnset":""}"><button data-wn="${m.id}|${k}" aria-label="${m.n}的${DRESS[k][0]}:${esc(lk?.name||"白 T")},換一套"><span class="wnimg" data-ref="${esc(lk?.members?.[slotOf(m.id)]?.img||"")}"></span><span class="wnt">${esc(lk?.name||"白 T")}</span></button>${pin?`<button class="wnauto" data-wa="${m.id}|${k}">改回自動</button>`:""}</div>` };
  const rows=M.map(m=>`<b class="wnwho" style="--mc:${m.c}">${m.n}</b>${Object.keys(DRESS).map(k=>cell(m,k)).join("")}`).join("");
  d.innerHTML=`<div class="dcard edit worn"><button class="fac-close dx" id="dClose">關閉</button><div class="dtext full"><h2>今天的衣服</h2>
    <p class="fnote">點一格就能幫她換,會照你選的穿。沒有選的看天氣和地方自動換,一天會換好幾套;打歌、節日、出國等場合先穿那天的衣服。</p>
    ${n?`<div class="frow"><button class="fbtn" id="wnAll">全部改回自動(${n})</button></div>`:""}
    <div class="wngrid"><i></i>${Object.values(DRESS).map(([a,b])=>`<span class="wnh"><b>${a}</b><small>${b}</small></span>`).join("")}${rows}</div>
</div></div>`;
  d.classList.remove("hide"); fDetail=null; d.querySelectorAll(".wnimg").forEach(el=>{ const r=el.dataset.ref; if(r) getThumb(r).then(t=>{ if(t) el.style.backgroundImage=`url(${t})` }) });   // 最多 20 張,直接讀
  $("#dClose").onclick=()=>d.classList.add("hide");
  d.querySelectorAll("[data-wn]").forEach(b=>b.onclick=()=>{ const [mid,k]=b.dataset.wn.split("|"); fMem=mid; fCat=k==="練習"?k:"daily"; fSub=k==="練習"?"all":CAT[k]; fFav=false; fTone=""; setQ(""); d.classList.add("hide"); renderFacility(); $("#facBody").scrollTop=0 });
  const back=L=>{ for(const [mid,k] of L) window.wearAuto(mid,k); renderFacility(); openWorn(); toast2("改回自動搭配了") };
  d.querySelectorAll("[data-wa]").forEach(b=>b.onclick=()=>back([b.dataset.wa.split("|")]));
  const a=$("#wnAll"); if(a) a.onclick=()=>back(M.flatMap(m=>Object.keys(DRESS).filter(k=>pinOf(m.id,k)).map(k=>[m.id,k]))) }
/* 成員欄的「換衣服」:直接打開衣櫃和她今天的衣服 */
window.openDress=async mid=>{ fMem=mid; fCat=fSub="all"; await window.openFacility("wardrobe","styling"); openWorn() };

/* ---------- 改版取代(2026-10-26):服裝對話匯入的改版造型帶 replaces(被取代的舊造型代號,字串或陣列) ----------
   新版每位成員都收下新圖(日常服還要處理好遊戲立繪)之後,自動刪除 replaces 指向的舊造型(雲端一起);團體服要全員都好才刪 */
const reps=it=>[].concat(it?.replaces||[]).filter(c=>c&&c!==it.code);
const repMembers=it=>Object.entries(it?.members||{}).filter(([s,o])=>midOf(s)&&o?.outfit);
function replaceReady(it){ const ms=repMembers(it); return !!ms.length&&ms.every(([,o])=>o.img&&!o.redo&&(!wWear(it.occasion)||o.sprites)) }
function readyNote(it){ if(!it) return "新版不見了"; const ms=repMembers(it), noImg=ms.filter(([,o])=>!o.img||o.redo).length, noSpr=wWear(it.occasion)?ms.filter(([,o])=>o.img&&!o.redo&&!o.sprites).length:0;
  return noImg?`新版還有 ${noImg} 人沒生圖或還沒收下`:noSpr?`新版還有 ${noSpr} 人的遊戲立繪沒處理`:"新版已完成" }
async function checkReplaces(code,quiet){ const it=ITEMS[code]; if(!it||!reps(it).length||!replaceReady(it)) return 0; const names=[];
  for(const old of reps(it)){ const o=ITEMS[old]; if(!o||o.deleted) continue; names.push(o.name||old); await deleteLook(old,{to:code}) }
  if(names.length&&!quiet) toast2(`舊造型「${names.join("、")}」已被「${it.name||code}」取代,已刪除(雲端一起)`);
  if(names.length) renderFacility(); return names.length }
function replacedList(){ const by={};
  for(const it of wLooks()) for(const old of reps(it)) if(ITEMS[old]&&!ITEMS[old].deleted) (by[old]=by[old]||[]).push(it.code);
  return Object.entries(by).map(([old,news])=>{ const best=news.find(c=>replaceReady(ITEMS[c]))||news[0]; return {old,to:best,ready:replaceReady(ITEMS[best]),note:readyNote(ITEMS[best])} }) }
let REPL_SET=new Set();
function openReplacedList(){ const L=replacedList(); if(!L.length){ toast2("沒有被改版取代的舊造型"); return }
  const d=$("#facDetail");
  d.innerHTML=`<div class="dcard edit"><button class="fac-close dx" id="rpClose">取消</button><div class="dtext full">
    <small>衣櫃・改版整理</small><h2>刪除已被改版取代的舊造型</h2>
    <p class="fnote">這些舊造型都有新的改版(匯入時帶了 replaces)。刪除後雲端也會一起刪;存檔裡用到它的地方(每日穿搭、打歌準備單、演唱會造型)會改成新版。新版還沒完成的標紅字,不想刪就取消勾選。</p>
    <ul class="rplist">${L.map((x,i)=>{ const o=ITEMS[x.old], n=ITEMS[x.to]; return `<li><label><input type="checkbox" data-rp="${i}" checked><span class="rpt">
      <b>${esc(o.name||x.old)}</b><small>${esc(x.old)}・${esc(o.occasion||"")}</small><span class="rpto">→ 改版「${esc(n?.name||x.to)}」</span><em class="${x.ready?"ok":"no"}">${esc(x.note)}</em></span></label></li>` }).join("")}</ul>
    <div class="frow"><button class="fbtn pri" id="rpGo">刪除勾選的 <span id="rpN">${L.length}</span> 套</button></div></div></div>`;
  d.classList.remove("hide");
  const cnt=()=>d.querySelectorAll("[data-rp]:checked").length;
  $("#rpClose").onclick=()=>d.classList.add("hide");
  d.querySelectorAll("[data-rp]").forEach(c=>c.onchange=()=>{ $("#rpN").textContent=cnt(); $("#rpGo").disabled=!cnt() });
  $("#rpGo").onclick=async()=>{ const pick=[...d.querySelectorAll("[data-rp]:checked")].map(c=>L[+c.dataset.rp]); if(!pick.length) return;
    d.querySelectorAll("button,input").forEach(x=>x.disabled=true); let n=0,off=0;
    for(const x of pick){ toast2(`刪除中… ${n+1}/${pick.length}`); try{ if(!(await deleteLook(x.old,{to:x.to}))) off++; n++ }catch(e){ window.logErr?.("刪除舊造型",e) } }
    d.classList.add("hide"); renderFacility(); toast2(`已刪除 ${n} 套被改版取代的舊造型`+(off?`(${off} 套的雲端刪除還沒送出,登入或連上網路後會自動補送)`:",雲端也一起刪了")) } }

window.pushOutbox=async()=>{ if(!syAuth()||!syCfg()) return;
  const tb=await IDB.get("itemTombs")||[]; if(tb.length){ const keep=[]; for(const c of tb){ try{ await syPatchPath(`items/${encodeURIComponent(c)}`,{json:{stringValue:"{}"},updatedAt:{integerValue:String(Date.now())},deleted:{booleanValue:true}}) }catch(e){ keep.push(c) } } await IDB.set("itemTombs",keep) }
  const ob=await IDB.get("outbox")||[]; if(!ob.length) return; const left=[];
  for(const x of ob){ try{ const slim=await pushDoc(x.col,x.it); if(x.col==="items") ITEMS[x.it.code]=slim }catch(e){left.push(x)} }
  await IDB.set("outbox",left); await localPut("items",ITEMS,ob.map(x=>x.it.code)) };

/* ---------- 造型改版(同代號再匯入,2026-10-26) ----------
   保留已經生好的圖、遊戲立繪與舊圖,只改寫文字;描述或姿勢有變的成員標成「改版待生圖」(redo,prevOutfit=舊圖對應的描述),
   排進設計工作台;收下新圖之前,卡片與遊戲裡照用舊版;收下時舊圖照原本的機制進 prev(連舊描述),可以「改回舊圖」 */
function reviseLook(old,neu){ const out={...old,...neu,createdAt:old.createdAt||neu.createdAt,updatedAt:Date.now(),members:{}};
  const poseCh=(neu.pose||"stand")!==(old.pose||"stand");
  for(const [slot,n] of Object.entries(neu.members||{})){ const o=old.members?.[slot];
    if(!o?.img){ out.members[slot]={...(o||{}),...n,img:o?.img||"",status:o?.status||0}; continue }
    const ch=poseCh||(n.outfit||"")!==(o.outfit||"");
    out.members[slot]={...o,outfit:n.outfit||o.outfit,twist:n.twist??o.twist,...(ch?{redo:1,prevOutfit:o.redo?(o.prevOutfit||""):(o.outfit||"")}:{})} }
  for(const [slot,o] of Object.entries(old.members||{})) if(!out.members[slot]) out.members[slot]=o;
  return out }

/* ---------- 給里程碑用(mile.js):找指定的造型、拿圖、看能不能穿 ---------- */
window.findLook=({occ,album,name,mid}={})=>{ const L=wLooks().filter(l=>(!occ||l.occasion===occ)&&(!album||l.album===album)&&(!name||String(l.name||"").includes(name))&&(!mid||Object.keys(l.members||{}).some(s=>midOf(s)===mid)));
  return (L.find(l=>l.type==="group")||L.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0))[0])?.code||null };
window.lookImages=async code=>{ const lk=ITEMS[code], out={}; if(!lk) return out; for(const [slot,o] of Object.entries(lk.members||{})){ const mid=midOf(slot); if(mid&&o?.img){ try{ const s=await getBlob(o.img); if(s) out[mid]=s }catch(e){} } } return out };
window.lookWearable=(code,mid)=>{ const lk=ITEMS[code]; if(!lk) return false; const s=Object.keys(lk.members||{}).find(k=>midOf(k)===mid); return !!(s&&lk.members[s]?.sprites) };
/* ---------- 直接收:Claude 創作室送來的造型或長對話 ---------- */
async function takeImport(){
  const m=location.hash.match(/^#import=(z?)\.([A-Za-z0-9_-]+)$/); if(!m) return;
  history.replaceState(null,"",location.pathname+location.search);
  try{
    let bytes=Uint8Array.from(atob(m[2].replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
    if(m[1]==="z") bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    const o=JSON.parse(new TextDecoder().decode(bytes)); const col=o.app==="kpop-clothes"?"items":o.app==="kpop-scripts"?"scripts":null;
    if(!col||!Array.isArray(o.items)) throw 0;
    if(col==="items") ensureMeta();
    let n=0,off=0,rv=0,rp=0;
    if(col==="scripts"&&window.scriptsImport){ const r=await window.scriptsImport(o.items); n=r.n; off=r.off; o.items=[] }   // 劇本走製作者模式的打包同步(2026-10-29),待審馬上看得到
    for(const it of o.items){ if(!it?.code) continue; it.updatedAt=it.updatedAt||Date.now();
      // 造型可以用成員代號(ys、tr、hy、he、hr)標示,這裡換成衣帽間的成員欄位,不怕欄位順序不同
      if(col==="items"&&it.members){ const ms={}; for(const [k,v] of Object.entries(it.members)) ms[byId(k)?(slotOf(k)||DEFAULT_SLOT[k]):k]=v; it.members=ms;
        if(it.target&&byId(it.target)) it.target=slotOf(it.target)||DEFAULT_SLOT[it.target];
        it.kind=it.kind||"look"; for(const v of Object.values(it.members)){ v.img=v.img||""; v.status=v.status||0 } }
      if(col==="items"&&it.album!=null){ const al=String(it.album).trim();   // 專輯:「出道」→ 第一張;「下一張」→ 現在準備中的那張;已經是 a2 這種代號就照用
        it.album=/^a\d+$/.test(al)?al:al==="出道"?"a1":al==="下一張"?(albums().find(x=>x.upcoming)?.key||""):"" }
      if(col==="items"&&reps(it).length) rp++;
      let doc=it; if(col==="items"&&ITEMS[it.code]&&!ITEMS[it.code].deleted){ doc=reviseLook(ITEMS[it.code],it); rv++ }
      if(!(await saveDoc(col,doc))) off++; n++ }
    const what=col==="items"?`${n} 套造型${rv?`(其中 ${rv} 套是改版:舊圖保留,改了描述的成員排進待生圖)`:""}${rp?`(${rp} 套是取代舊造型的改版:新圖收下後會自動刪除舊的那套)`:""},已放進製作中心的設計工作室`:`${n} 段劇本,已放進製作者模式的「待審」`;
    setTimeout(()=>toast2(`收到 Claude 創作室送來的 ${what}`+(off?"(還沒登入雲端,登入後會自動上傳)":"")),900);
    if(col==="items"&&window.renderFacility) renderFacility();
  }catch(e){ setTimeout(()=>toast2("收到的資料無法讀取"),900) }
}
window.addEventListener("hashchange",takeImport);

/* ---------- OpenAI 生圖 ---------- */
const OAI_KEY="kpopGame.openai";
/* 2026-11-11:OpenAI 通知 gpt-image-2 在 2027/02/10 停用,換成 GPT Image 2.6(Sunburst 重細節與連續修改的一致性、Flare 較快)。
   使用者在選單選模型(預設先維持 gpt-image-2,試過 2.6 滿意再換);2.6 可以直接輸出透明背景(試用開關,預設關)。失敗不會自動換模型;
   只有一種例外(2026-12-22):2027/02/10 以後還選著 gpt-image-2 的,自動改用 2.6 Sunburst */
const OAI_MODELS={"gpt-image-2":"gpt-image-2(2027/02/10 停用)","gpt-image-2.6-sunburst":"GPT Image 2.6 Sunburst","gpt-image-2.6-flare":"GPT Image 2.6 Flare"};
const G2_END=Date.UTC(2027,1,10);
const OAI_DEF="gpt-image-2.6-sunburst";   // 2026-11-15:預設換成 2.6 Sunburst(使用者試生過,沒跑掉);gpt-image-2 在 2027/02/10 停用以前還可以在選單選回去
const oai=()=>{try{const o={model:OAI_DEF,quality:"medium",...JSON.parse(localStorage.getItem(OAI_KEY)||"{}")}; if(!OAI_MODELS[o.model]||(o.model==="gpt-image-2"&&Date.now()>=G2_END)) o.model=OAI_DEF; return o}catch(e){return {model:OAI_DEF,quality:"medium"}}};
const is26=m=>/^gpt-image-2\.6/.test(m||"");
const setOai=o=>localStorage.setItem(OAI_KEY,JSON.stringify({...oai(),...o}));
const OAI_PRICE={low:.02,medium:.06,high:.22};
const QN={low:"低",medium:"中",high:"高",xhigh:"特高"};   // 2026-11-25:xhigh 只有 2.6 有(⑤ 健檢:2.6 的檔位和 gpt-image-2 不同尺,舞台服試 high 對 xhigh)
const qList=()=>["low","medium","high",...(is26(oai().model)?["xhigh"]:[])], qCost=k=>OAI_PRICE[k]??OAI_PRICE.high, qTxt=k=>OAI_PRICE[k]!=null?`US$${OAI_PRICE[k].toFixed(2)}`:"看帳單";   // 每張約略費用(直圖+參考圖),只用來估算
async function toPng(u){const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});const c=document.createElement("canvas");c.width=img.width;c.height=img.height;c.getContext("2d").drawImage(img,0,0);return await new Promise(ok=>c.toBlob(ok,"image/png"))}
/* 內建的姿勢底模(使用者用 ChatGPT 生好、Claude 檢查後放進遊戲):assets/pose/成員_姿勢.webp */
const POSE_ASSET=window.POSE_ASSETS||{};   // {"haeun_wave":1,...} 由 assets/poses.js 提供
const poseAsset=(slot,pose)=>{const f=byId(midOf(slot))?.f; return f&&POSE_ASSET[f+"_"+pose]?`assets/pose/${f}_${pose}.webp`:""};
async function urlToData(u){const r=await fetch(u); const b=await r.blob(); return await new Promise(ok=>{const fr=new FileReader(); fr.onload=()=>ok(fr.result); fr.readAsDataURL(b)})}
async function baseFor(slot,pose){const m=WMETA.find(x=>x.id===slot); if(!m?.gen) return "";
  if(pose&&pose!=="stand"){ if(m.poses?.[pose]) return await getBlob(m.poses[pose]); const a=poseAsset(slot,pose); if(a) return await urlToData(a) }   // 姿勢底模
  return await getBlob(m.gen)}
const hasPoseBase=(slot,pose)=>!!WMETA.find(x=>x.id===slot)?.poses?.[pose]||!!poseAsset(slot,pose);
/* 原圖的壓縮(2026-11-01 省空間):請 OpenAI 直接輸出品質 90 的 webp(以前沒指定 = 最高品質,檔案大約大 1.7 倍,看起來一樣)。
   萬一這個模型不收這個參數,就照舊拿最高品質的圖,收到後在遊戲裡自己壓成品質 90(只在真的變小時才換) */
const OAI_COMP=90, NOCOMP_K="kpopGame.oaiNoComp";
const oaiNoComp=()=>{ try{ return localStorage.getItem(NOCOMP_K)==="1" }catch(e){ return false } };
const NOCX_K="kpopGame.oaiNoCx", oaiNoCx=()=>{ try{ return localStorage.getItem(NOCX_K)==="1" }catch(e){ return false } };
window.__oaiEdit=(...a)=>oaiEdit(...a); window.__oai=()=>oai(); window.__lookList=()=>lookListJSON();   // 測試用
async function oaiEdit(prompt,baseURL,model,quality){
  const o=oai(); if(!o.key) throw {code:"no_key"};
  const noComp=oaiNoComp(), fd=new FormData(); fd.append("model",model); fd.append("prompt",prompt); fd.append("image[]",await toPng(baseURL),"base.png");
  let qq=quality||o.quality||"medium"; if(qq==="xhigh"&&!is26(model)) qq="high";
  fd.append("size","1024x1536"); fd.append("quality",qq); fd.append("n","1");
  if(is26(model)&&o.cx&&!oaiNoCx()) fd.append("complexity",o.cx);   // 2026-11-25(⑤ 健檢):規劃程度,沒送時 2.6 用 high;只換衣服的編輯可以試 low/medium
  fd.append("output_format","webp"); if(!noComp) fd.append("output_compression",String(OAI_COMP));
  if(is26(model)&&o.bg==="transparent"&&!/white T-shirt and shorts|^Edit only the small area/.test(prompt)) fd.append("background","transparent");   // 2.6 試用:直接透明背景(姿勢底模照舊灰底)
  let r; try{ r=await fetch("https://api.openai.com/v1/images/edits",{method:"POST",headers:{Authorization:"Bearer "+o.key},body:fd}) }catch(e){throw {code:"network"}}
  const j=await r.json().catch(()=>({}));
  if(!r.ok&&!noComp&&r.status===400&&/output_compression/i.test(String(j?.error?.message||"")+String(j?.error?.param||""))){ try{ localStorage.setItem(NOCOMP_K,"1") }catch(e){} return oaiEdit(prompt,baseURL,model,quality) }
  if(!r.ok&&r.status===400&&o.cx&&/complexity/i.test(String(j?.error?.message||"")+String(j?.error?.param||""))){ try{ localStorage.setItem(NOCX_K,"1") }catch(e){} return oaiEdit(prompt,baseURL,model,quality) }
  if(!r.ok){ const msg=j?.error?.message||"", code=j?.error?.code||"";
    if(r.status===401) throw {code:"bad_key",msg};
    if(r.status===429) throw {code:/quota|billing/i.test(msg)?"quota":"rate",msg};
    if(/moderation|safety/i.test(msg+code)) throw {code:"blocked",msg};
    if(r.status===404||/model/i.test(code)) throw {code:"bad_model",msg};
    if(/verif/i.test(msg)) throw {code:"verify",msg};
    throw {code:"server",msg} }
  const b=j.data?.[0]?.b64_json; if(!b) throw {code:"server",msg:"沒有收到圖片"};
  const u="data:image/webp;base64,"+b; if(!noComp) return u;
  const z=await squeezeImg(u).catch(()=>null); return z&&z.length<u.length*.85?z:u;
}
/* 重新壓縮一張圖(webp 品質 90):在背景執行緒做,主畫面不卡;不支援的瀏覽器在主畫面做 */
let SQW=null, sqSeq=0; const sqWait=new Map();
function sqWorker(){ if(SQW!==null) return SQW; if(!(window.Worker&&window.OffscreenCanvas&&window.createImageBitmap)) return SQW=false;
  const code=`onmessage=async e=>{const {id,u,q}=e.data;try{const raw=await (await fetch(u)).blob();const b=await createImageBitmap(raw,{colorSpaceConversion:"none",premultiplyAlpha:"none"});
 const c=new OffscreenCanvas(b.width,b.height);c.getContext("2d").drawImage(b,0,0);b.close&&b.close();const out=await c.convertToBlob({type:"image/webp",quality:q});
 if(out.type!=="image/webp") throw new Error("這個瀏覽器不能壓 webp");postMessage({id,url:new FileReaderSync().readAsDataURL(out)})}catch(err){postMessage({id,err:String(err)})}};`;
  try{ SQW=new Worker(URL.createObjectURL(new Blob([code],{type:"text/javascript"}))); SQW.onmessage=e=>{ const f=sqWait.get(e.data.id); if(f){ sqWait.delete(e.data.id); f(e.data) } }; SQW.onerror=()=>{ SQW=false } }catch(e){ SQW=false }
  return SQW }
async function squeezeImg(u,q=OAI_COMP/100){ const W=sqWorker();
  if(W){ const r=await new Promise(ok=>{ const id=++sqSeq; sqWait.set(id,ok); W.postMessage({id,u,q}) }); if(r.url) return r.url; if(!/webp/.test(r.err||"")) throw new Error(r.err||"壓縮失敗") }
  const im=await new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=u });
  const c=document.createElement("canvas"); c.width=im.naturalWidth; c.height=im.naturalHeight; c.getContext("2d").drawImage(im,0,0);
  const out=c.toDataURL("image/webp",q); if(!out.startsWith("data:image/webp")) throw new Error("這個瀏覽器不能壓 webp"); return out }
window.squeezeImg=squeezeImg;
const OAI_ERR={no_key:"還沒設定 OpenAI 金鑰(選單 → 製作工具)",bad_key:"OpenAI 金鑰不正確",quota:"OpenAI 帳戶額度不足,請到 OpenAI 儲值",rate:"太頻繁了,稍等再試",
  blocked:"被 OpenAI 的安全審查擋下,可以改一下服裝描述再試",bad_model:"這個模型目前不能用(不會自動改用其他模型;gpt-image-2 在 2027/02/10 停用後,請到選單的製作工具改用 GPT Image 2.6)",verify:"這個模型需要先在 OpenAI 完成組織驗證",network:"連不上 OpenAI",server:"OpenAI 回傳錯誤"};

/* 工作佇列:每一筆是 一套造型 × 一位成員 */
let JOBS=[];        // {id,code,slot,state:"wait"|"run"|"done"|"err",err}
let RUNNING=false, STOP=false;
let PENDING={};     // id → {code,slot,img,at}
const jobId=(code,slot)=>code+"@"+slot;
const hasBase=slot=>!!WMETA.find(x=>x.id===slot)?.gen;
function noBaseCount(){let n=0; for(const lk of wLooks()) for(const [slot,o] of Object.entries(lk.members||{})) if(midOf(slot)&&(!o?.img||o?.redo)&&o?.outfit&&!hasBase(slot)) n++; return n}
/* 2027-01-02:原本叫 todoList,被 todo.js「代表的待辦」的同名函式蓋掉,待生圖清單變成空的 */
function genTodoList(){ const out=[];
  for(const lk of wLooks()) for(const [slot,o] of Object.entries(lk.members||{})){ if(!midOf(slot)||!hasBase(slot)) continue;
    if((!o?.img||o?.redo)&&o?.outfit&&!PENDING[jobId(lk.code,slot)]) out.push({code:lk.code,slot}) }
  return out }
async function runQueue(){
  if(RUNNING) return; RUNNING=true; STOP=false; renderFacility();
  const o=oai(), model=o.model||OAI_DEF;   // 用選單選的模型(1.5 的畫風、臉、身材都會跑掉,所以沒有 1.5);失敗就停下來,不自動換模型
  while(!STOP){ const job=JOBS.find(j=>j.state==="wait"); if(!job) break; job.state="run"; renderFacility();
    try{ const lk=ITEMS[job.code], base=await baseFor(job.slot,lk.pose);
      if(!base&&!job.part) throw {code:"no_base"};
      const q=job.q||o.quality||"medium", note=String(job.note||"").trim();
      const part=job.part, cur=part?await getBlob(lk.members?.[job.slot]?.img):null; if(part&&!cur) throw {code:"server",msg:"找不到現在的圖"};   // 只改一個地方:拿現在這張圖去改
      const tp=!part&&is26(model)&&o.bg==="transparent";   // 透明背景試用:把「灰底照舊」改成「透明背景」
      const prompt=part?partPrompt(note):(tp?wLookPrompt(lk,job.slot).replace("lighting and plain light gray background completely identical.","and lighting completely identical. Put her on a fully transparent background (no floor, no shadow), with clean natural edges around her hair."):wLookPrompt(lk,job.slot))+(note?`\n\nRevision request from the designer (apply it while keeping the same member, face, body, pose and overall outfit concept): ${note}`:"");
      const raw=await oaiEdit(prompt,cur||base,model,q), img=part?await mergePart(cur,raw,part):raw, used=model;
      PENDING[job.id]={code:job.code,slot:job.slot,img,iq:1,model:used,quality:q,note:note||undefined,...(part?{part,glove:job.glove||undefined}:{}),at:Date.now()};   // iq:這張已經是壓縮過的原圖
      await localPut("pending",PENDING,[job.id]); job.state="done";
    }catch(e){ job.state="err"; job.err=e.code==="no_base"?"還沒有這位成員的生圖底模(造型室 → 成員底模)":(OAI_ERR[e.code]||"失敗")+(e.msg?`:${String(e.msg).slice(0,80)}`:"");
      if(["no_key","bad_key","quota","verify","bad_model"].includes(e.code)){STOP=true; toast2(OAI_ERR[e.code])}
      if(e.code==="rate"){ job.state="wait"; await new Promise(r=>setTimeout(r,20000)) } }
    renderFacility() }
  RUNNING=false; renderFacility();
}
async function approve(id,quiet){
  const p=PENDING[id]; if(!p) return; const lk=JSON.parse(JSON.stringify(ITEMS[p.code]||{})); if(!lk.code) return;
  // 還原其他成員已有的圖片參照即可(pushDoc 只會上傳 data: 開頭的新圖)
  const old=lk.members[p.slot]||{};
  const prev=old.img?{img:old.img,model:old.model||"",sprites:old.sprites||null,at:old.spriteAt||0,outfit:old.redo?(old.prevOutfit||""):(old.outfit||""),...(old.iq?{iq:old.iq}:{})}:(old.prev||null);   // 舊圖不刪,可以改回;原本就有遊戲立繪的(打歌服也是),收下新圖後自動重做立繪
  lk.members[p.slot]={...old,img:p.img,model:p.model||"",status:1,prev}; delete lk.members[p.slot].sprites; delete lk.members[p.slot].redo; delete lk.members[p.slot].prevOutfit; delete lk.members[p.slot].iq;
  if(p.glove){ const t=lk.members[p.slot].outfit||""; if(!/fingerless/i.test(t)) lk.members[p.slot].outfit=t.replace(/\bglove\b/i,"fingerless glove (index fingertip fully bare)") }   // 描述一起改,以後整張重生也會是露指
  if(p.iq) lk.members[p.slot].iq="blob:"+await wHash(p.img);   /* 原圖已經壓縮過(iq 等於現在這張圖的參照):「原圖壓縮」會跳過 */ lk.updatedAt=Date.now();
  delete PENDING[id]; await localPut("pending",PENDING,[id]);
  const ok=await saveDoc("items",lk); if(!quiet) toast2(ok?"已收進衣櫃,並同步到雲端":"已收進衣櫃(還沒同步,登入後會自動上傳)");
  JOBS=JOBS.filter(j=>j.id!==id); renderFacility();
  let spriteFail=false;
  if((wWear(lk.occasion)||old.sprites)&&window.processSprites){ if(!quiet) toast2("正在處理成遊戲立繪…");
    try{ await processSprites(p.code,p.slot); if(!quiet) toast2(`${byId(midOf(p.slot))?.n}換上「${lk.name}」了:已去背並做好換臉層,可在卡片詳情看六種表情`) }
    catch(e){ spriteFail=true; if(!quiet) toast2("立繪處理失敗:"+(e.message||"請在卡片詳情按「處理成遊戲立繪」再試")) } renderFacility() }
  const replaced=await checkReplaces(p.code,quiet).catch(e=>{ window.logErr?.("改版取代",e); return 0 });
  return {ok,spriteFail,replaced};
}
/* 一鍵全部收下:依序收下每一張(日常服照樣自動去背、做換臉層),最後一次回報結果 */
let BULK=false;
async function approveAll(){
  if(BULK) return; const ids=Object.keys(PENDING); if(!ids.length) return;
  if(!confirm(`把待審的 ${ids.length} 張全部收下?\n日常服會逐張自動去背、做換臉層,張數多時要等一下。`)) return;
  BULK=true; let n=0,off=0,sf=0,rd=0; renderFacility();
  for(const id of ids){ if(!PENDING[id]) continue; toast2(`全部收下中… ${n+1}/${ids.length}`);
    try{ const r=await approve(id,true); if(r){ n++; if(!r.ok) off++; if(r.spriteFail) sf++; rd+=r.replaced||0 } }catch(e){window.logErr?.("wardrobe",e)} }
  BULK=false; renderFacility();
  toast2(`已收下 ${n} 張`+(rd?`;刪除了 ${rd} 套被改版取代的舊造型`:"")+(off?`(${off} 張還沒同步,登入後會自動上傳)`:"")+(sf?`;${sf} 張立繪處理失敗,請到卡片詳情按「處理成遊戲立繪」`:""));
}
async function retry(id){ const pv=PENDING[id]; delete PENDING[id]; await localPut("pending",PENDING,[id]); const j=JOBS.find(x=>x.id===id); if(j){j.state="wait";j.err=""} else {const [code,slot]=id.split("@"); JOBS.push({id,code,slot,state:"wait",q:pv?.quality,note:pv?.note,part:pv?.part,glove:pv?.glove})} renderFacility(); runQueue() }
async function discard(id){ delete PENDING[id]; await localPut("pending",PENDING,[id]); JOBS=JOBS.filter(j=>j.id!==id); renderFacility() }


/* =====================================================================
   造型室補完:委託設計(Gemini)、修改與刪除造型、成員生圖底模
   設計提示詞與衣帽間工坊相同
   ===================================================================== */
const W_OCC=["打歌舞台","演唱會","頒獎典禮","寫真","綜藝","機場","節日","練習","日常・居家","日常・外出","日常・睡衣"];   // 2026-10-29 加「節日」(韓服、聖誕)
const W_OCC_NOTE={
  "練習":"在公司練習室穿的練習服:方便跳舞的運動上衣、運動褲或運動短褲、運動鞋,可以加薄外套或綁在腰上的襯衫;簡單耐穿,不要舞台感。",
  "日常・居家":"在宿舍穿的居家服:寬鬆舒服的上衣、棉褲或居家短褲、襪子或室內拖鞋;放鬆的感覺,不要外出打扮,不要包包。",
  "日常・外出":"休假或下班外出的私服:符合她個性的日常穿搭,可以有包包;比舞台樸素,像真實偶像的私服。",
  "日常・睡衣":"睡覺穿的睡衣:成套、布料厚實不透明、樣式保守的家居睡衣(例如棉質長袖長褲或短袖短褲套裝),搭配室內拖鞋或襪子;不要絲質吊帶、不要短睡裙。"};
const W_DAILY_RULE="- 這套會用在遊戲立繪,臉部之後會另外換表情:不要帽子、遮到眉毛的髮箍或瀏海配件、口罩、墨鏡、眼鏡、面紗,或任何遮到臉和眉毛的東西;髮夾、耳環、項鍊可以。";
const W_AXES=[["sweet","甜美","冷豔"],["pure","清純","性感"],["lively","活潑","優雅"],["fancy","華麗","簡約"],["retro","復古","未來"]];
const W_PROFILES=[
  [/藝瑟|Yeseul/i,"隊長、領唱、領舞(原型 Dreamcatcher JiU)。黑色長直髮內層挑染紫。代表色紫(#7B4FBF)。168 cm,高挑優雅、腿長、上圍豐滿。舞台上暗黑哥德的神祕感,私下開朗愛笑的團媽,私人物品偏愛粉紅色。適合長版、蕾絲、鍊條、優雅剪裁。"],
  [/泰梨|Taeri/i,"主 Rapper、領舞(原型 aespa Karina)。深紅色鮑伯頭、灰色眼睛。代表色紅(#C8102E)。167 cm,結實曲線運動型。外表冷豔完美像 AI,私下害羞傻氣。適合皮革、金屬扣環、短版外套、褲裝、未來感材質。"],
  [/日和|Hiyori/i,"主舞、副唱,日籍,芭蕾出身(原型 LE SSERAFIM 中村一葉)。深棕色低盤髮。代表色香檳金(#E3CFA6)。165 cm,纖細健康的舞者體態、上圍適中。優雅但開朗外向,暱稱天鵝。適合緞帶、薄紗、芭蕾元素、方便舞動的裙裝。"],
  [/夏恩|Haeun/i,"門面、C 位、副 Rapper(原型 少女時代 潤娥)。及肩栗棕色波浪髮。代表色珊瑚粉(#F28C82)。163 cm,沙漏曲線身材。國民初戀型的開朗隨和,常站中間位置。適合清新又華麗的設計、珍珠、合身剪裁、閃耀材質。"],
  [/河嵐|Haram/i,"主唱、綜藝擔當、老么(原型 Apink 鄭恩地)。亂翹層次短髮。代表色萊姆綠(#A8D84E)。160 cm,嬌小曲線、全團上圍最豐滿。直率大嗓門、有點男孩子氣、講濟州方言。適合運動元素、短版、牛仔、亮色,以及方便唱跳的款式。"]];
const DEFAULT_SLOT={ys:"m1",tr:"m2",hy:"m3",he:"m4",hr:"m5"};
/* 衣帽間還沒設定成員時,先用預設的五個欄位 */
function ensureMeta(){ if(Object.keys(WMEM).length) return;
  WMEM={}; for(const m of M) WMEM[DEFAULT_SLOT[m.id]]=m.id;
  if(!WMETA.length) WMETA=M.map(m=>({id:DEFAULT_SLOT[m.id],name:m.n,en:m.f[0].toUpperCase()+m.f.slice(1),gen:"",profile:"",current:""})) }
const profileOf=slot=>{const w=WMETA.find(x=>x.id===slot); const m=byId(midOf(slot)); if(w?.profile) return w.profile; return (W_PROFILES.find(([re])=>re.test(m?.n||""))||[,""])[1]};

/* ---- Gemini(與製作者模式共用金鑰;網頁版也會沿用衣帽間的金鑰) ---- */
const gKey=()=>localStorage.getItem("kpopScripts.geminiKey")||localStorage.getItem("kpopClothes.geminiKey")||"";
const gModel=()=>{const m=localStorage.getItem("kpopScripts.model")||"gemini-flash-latest"; return ["gemini-2.5-flash","gemini-2.5-flash-lite","gemini-2.0-flash","gemini-2.0-flash-lite"].includes(m)?"gemini-flash-latest":m};
async function fileToJpegB64(f){const bmp=await createImageBitmap(f); const s=Math.min(1,1280/Math.max(bmp.width,bmp.height)); const c=document.createElement("canvas");
  c.width=Math.round(bmp.width*s); c.height=Math.round(bmp.height*s); c.getContext("2d").drawImage(bmp,0,0,c.width,c.height); return c.toDataURL("image/jpeg",.85).split(",")[1]}
async function gemJSON(prompt,files,signal,_t=0){
  const key=gKey(); if(!key) throw {code:"no_key"};
  const parts=[{text:prompt}]; for(const f of files||[]) parts.push({inline_data:{mime_type:"image/jpeg",data:await fileToJpegB64(f)}});
  let r; try{ r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(gModel())}:generateContent`,{method:"POST",signal,headers:{"Content-Type":"application/json","x-goog-api-key":key},
    body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:{responseMimeType:"application/json"}})}) }catch(e){ if(e?.name==="AbortError") throw {code:"cancelled"}; throw {code:"network"} }
  const j=await r.json().catch(()=>({}));
  if(!r.ok){ if(r.status===429) throw {code:"rate"}; if(r.status===401||r.status===403) throw {code:"bad_key"};
    /* 2026-11-03:Google 太忙(5xx、high demand)先原地重試兩次(3 秒、8 秒);設計品質要穩,這裡不換模型 */
    const msg=j?.error?.message||""; if(r.status>=500||/high demand|overloaded|UNAVAILABLE/i.test(msg+" "+(j?.error?.status||""))){
      if(_t<2){ await new Promise(ok=>setTimeout(ok,_t?8000:3000)); if(signal?.aborted) throw {code:"cancelled"}; return gemJSON(prompt,files,signal,_t+1) }
      throw {code:"busy",msg} }
    throw {code:"server",msg} }
  const c=j.candidates?.[0]; if(j.promptFeedback?.blockReason||!c||["SAFETY","PROHIBITED_CONTENT","BLOCKLIST"].includes(c.finishReason)) throw {code:"blocked"};
  const t=(c.content?.parts||[]).map(p=>p.text||"").join(""); try{return JSON.parse(t)}catch(e){const m=t.match(/[\[{][\s\S]*[\]}]/); if(m){try{return JSON.parse(m[0])}catch(_){window.logErr?.("wardrobe",_)}} throw {code:"invalid_json"}}
}
const G_ERR={no_key:"還沒設定 Gemini 金鑰:選單 → 製作工具 → 製作者模式 → 金鑰",bad_key:"Gemini 金鑰無效",rate:"Gemini 次數到上限,稍等再試",blocked:"被 Gemini 的安全機制擋下,改一下說明再試",invalid_json:"設計結果格式不完整,再按一次",network:"連不上 Gemini",server:"Gemini 暫時出錯",busy:"Google 那邊的 Gemini 現在太忙(不是金鑰或設定的問題),已經重試過了,過幾分鐘再按一次",cancelled:"已停止"};
function wDesignPrompt(hasPhotos,hint,type,targets,occ,seasons){
  const prof=targets.map(m=>`- id "${m.id}":${m.name}${m.en?`(${m.en})`:""}:${m.profile||"(沒有資料)"}`).join("\n");
  return `你是 K-POP 女團的造型總監。${hasPhotos?"附上的圖片是穿搭參考,只看衣物與配件,不要描述照片中人物是誰或五官。":""}
請設計一套${type==="group"?"團體造型:全員共用同一個主題、配色與材質語彙,但每位成員的版本都依她的定位、身材、代表色和個性做一點小巧思的不同(例如剪裁、長度、細節、配件或點綴色),站在一起要協調又能一眼分出誰是誰;C 位的成員可以稍微華麗一點":"個人造型"}。
場合:${occ}
${W_OCC_NOTE[occ]?`場合說明:${W_OCC_NOTE[occ]}\n`:""}季節:${wSeasonText(seasons)}(布料厚薄、長短與外套都要符合季節)
使用者說明:${hint||"(無,請依場合自由發揮)"}
成員資料:
${prof}

規則:
- outfit 用英文,從頭到腳寫完整:上身、下身或連身、外套(若有)、鞋子、襪子或褲襪(若有)、飾品與小配件,寫出顏色、材質、剪裁、長度、裝飾細節;50~110 個英文字。不要改變髮型與髮色,髮飾可以。
- 不要提到人物長相、姿勢或背景。
${wIsDaily(occ)?W_DAILY_RULE+"\n":""}- 生圖器容易把豐滿身材判定成性感內容,所以絕對不要用 corset、bustier、lingerie、bra、sheer、see-through、transparent、tight、skin-tight、low-cut、plunging、sexy、revealing 這類字;改用 structured bodice、fitted stage top、sweetheart neckline、opaque fabric、layered tulle overlay 等中性用語,並寫出布料不透明。
- twist 用繁體中文一句話,說明這位成員版本的巧思。
- base 用英文 20~50 字,描述整套共用的設計語彙(個人造型也要寫)。
- attrs 五個軸,整數 -3~3:sweet(負=甜美,正=冷豔)、pure(負=清純,正=性感)、lively(負=活潑,正=優雅)、fancy(負=華麗,正=簡約)、retro(負=復古,正=未來)。
- tags 2~5 個繁中風格標籤;rarity 依華麗程度從 N、R、SR、SSR 選一。

只回覆一個 JSON 物件:
{"setName":"繁中造型名稱","concept":"繁中一句話概念","base":"English shared design language","attrs":{"sweet":0,"pure":0,"lively":0,"fancy":0,"retro":0},"tags":["暗黑"],"rarity":"SR","members":[{"id":"${targets[0].id}","outfit":"English full outfit","twist":"繁中巧思"}]}`;
}
function nextLookCode(){let max=0;for(const c of Object.keys(ITEMS)) if(/^LOOK-\d+$/.test(c)) max=Math.max(max,parseInt(c.slice(5))||0); return "LOOK-"+String(max+1).padStart(4,"0")}

/* ---- 委託設計畫面 ---- */
let DZ={type:"solo",mid:"he",occ:"日常・外出",seasons:["夏"],pose:"stand",hint:"",photos:[]}, dCtl=null, dRes=null, dMsg="";
function renderDesign(){
  ensureMeta(); const has=!!gKey();
  return `<div class="fdesk2">
  <div class="fpanel"><h3>委託設計</h3>
    <p class="fnote">請造型總監(Gemini)依成員的定位、身材和代表色設計一套。設計好之後收進衣櫃,就會出現在設計工作台等著生圖。</p>
    <h4 class="fh">類型</h4><div class="fchips">${[["solo","個人造型"],["group","團體服(全員)"]].map(([k,n])=>`<button class="fchip${DZ.type===k?" on":""}" data-dt="${k}">${n}</button>`).join("")}</div>
    ${DZ.type==="solo"?`<h4 class="fh">給誰</h4><div class="fchips">${M.map(m=>`<button class="fchip${DZ.mid===m.id?" on":""}" data-dm="${m.id}" style="--mc:${m.c}">${m.n}</button>`).join("")}</div>`:""}
    <h4 class="fh">場合</h4><div class="fchips">${W_OCC.map(o=>`<button class="fchip${DZ.occ===o?" on":""}" data-do="${o}">${o.replace("日常・","")}</button>`).join("")}</div>
    <h4 class="fh">季節<small>不選就是四季</small></h4><div class="fchips">${W_SEASONS.map(x=>`<button class="fchip${DZ.seasons.includes(x)?" on":""}" data-ds2="${x}">${x}</button>`).join("")}</div>
    <h4 class="fh">姿勢<small>一套衣服搭配一個姿勢;頭部不動,臉才能換表情</small></h4><div class="fchips">${W_POSES.map(([k,n])=>`<button class="fchip${DZ.pose===k?" on":""}" data-dpo="${k}">${n}</button>`).join("")}</div>
    <h4 class="fh">說明</h4><textarea class="ftext" id="dHint" placeholder="例如:夏天去漢江野餐的私服,清爽的條紋與草帽以外的配件">${esc(DZ.hint)}</textarea>
    <div class="frow"><label class="fbtn">放參考照片<input type="file" accept="image/*" multiple id="dFile" hidden></label>${DZ.photos.map((p,i)=>`<span class="fthumb" style="background-image:url(${p.url})"><button data-dp="${i}">×</button></span>`).join("")}</div>
    <div class="frow"><button class="fbtn pri" id="dGo" ${dCtl||!has?"disabled":""}>${dCtl?"設計中…":"委託設計"}</button>${dCtl?`<button class="fbtn" id="dStop">停止</button>`:""}</div>
    <p class="fnote" style="color:${dMsg.startsWith("✓")?"#3E7A52":"#9A3D47"}">${esc(has?dMsg:G_ERR.no_key)}</p></div>
  <div class="fpanel wide"><h3>設計稿</h3>${dRes?`<div class="draft">
      <input class="dname" id="rName" value="${esc(dRes.name)}"><p class="dcon">${esc(dRes.concept)}</p>
      <p class="fnote">${esc(dRes.occasion)}・${wSeasonText(dRes.seasons)}・姿勢:${poseOf(dRes.pose)[1]}${(dRes.tags||[]).length?"・"+dRes.tags.map(esc).join("、"):""}</p>
      ${Object.entries(dRes.members).map(([slot,o])=>{const m=byId(midOf(slot));return `<div class="dmem" style="--mc:${m?.c}"><b>${m?.n||slot}</b><small>${esc(o.twist)}</small>
        <textarea class="ftext sm" data-ro="${slot}">${esc(o.outfit)}</textarea></div>`}).join("")}
      <div class="frow"><button class="fbtn pri" id="rKeep">收進衣櫃</button><button class="fbtn" id="rAgain">重新設計</button><button class="fbtn ghost" id="rDrop">捨棄</button></div></div>`
    :`<p class="fempty">還沒有設計稿。左邊填好按「委託設計」,大約十幾秒到半分鐘。</p>`}</div></div>`;
}
function bindDesign(B){
  B.querySelectorAll("[data-dt]").forEach(b=>b.onclick=()=>{DZ.type=b.dataset.dt;renderFacility()});
  B.querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>{DZ.mid=b.dataset.dm;renderFacility()});
  B.querySelectorAll("[data-do]").forEach(b=>b.onclick=()=>{DZ.occ=b.dataset.do;renderFacility()});
  B.querySelectorAll("[data-dpo]").forEach(b=>b.onclick=()=>{DZ.pose=b.dataset.dpo;if(dRes)dRes.pose=DZ.pose;renderFacility()});
  B.querySelectorAll("[data-ds2]").forEach(b=>b.onclick=()=>{const v=b.dataset.ds2; DZ.seasons=DZ.seasons.includes(v)?DZ.seasons.filter(x=>x!==v):W_SEASONS.filter(x=>x===v||DZ.seasons.includes(x)); renderFacility()});
  const h=B.querySelector("#dHint"); if(h) h.oninput=e=>DZ.hint=e.target.value;
  const f=B.querySelector("#dFile"); if(f) f.onchange=e=>{for(const x of [...e.target.files]){ if(DZ.photos.length>=5) break; DZ.photos.push({file:x,url:URL.createObjectURL(x)}) } renderFacility()};
  B.querySelectorAll("[data-dp]").forEach(b=>b.onclick=()=>{DZ.photos.splice(+b.dataset.dp,1);renderFacility()});
  const go=B.querySelector("#dGo"); if(go) go.onclick=design;
  const st=B.querySelector("#dStop"); if(st) st.onclick=()=>dCtl?.abort();
  if(dRes){ B.querySelector("#rName").oninput=e=>dRes.name=e.target.value;
    B.querySelectorAll("[data-ro]").forEach(t=>t.oninput=()=>dRes.members[t.dataset.ro].outfit=t.value);
    B.querySelector("#rKeep").onclick=async()=>{ const it={...dRes,code:nextLookCode(),createdAt:Date.now(),updatedAt:Date.now()}; dRes=null; dMsg="✓ 已收進衣櫃,到設計工作台就能生圖";
      const ok=await saveDoc("items",it); toast2(ok?`「${it.name}」已收進衣櫃`:"已收進衣櫃(還沒同步,登入後會自動上傳)"); renderFacility() };
    B.querySelector("#rAgain").onclick=design; B.querySelector("#rDrop").onclick=()=>{dRes=null;renderFacility()} }
}
async function design(){
  ensureMeta(); if(!DZ.hint.trim()&&!DZ.photos.length){toast2("寫一點造型說明,或放參考照片");return}
  const slots=DZ.type==="group"?M.map(m=>slotOf(m.id)):[slotOf(DZ.mid)];
  const targets=slots.map(s=>{const w=WMETA.find(x=>x.id===s)||{}; return {id:s,name:w.name||byId(midOf(s))?.n,en:w.en||"",profile:profileOf(s)}});
  dCtl=new AbortController(); dMsg=""; renderFacility();
  try{ const r=await gemJSON(wDesignPrompt(!!DZ.photos.length,DZ.hint.trim(),DZ.type,targets,DZ.occ,DZ.seasons),DZ.photos.map(p=>p.file),dCtl.signal);
    const ms={}; for(const t of targets){const x=(r.members||[]).find(y=>y.id===t.id)||{}; ms[t.id]={outfit:String(x.outfit||""),twist:String(x.twist||""),img:"",status:0}}
    const attrs={}; W_AXES.forEach(([k])=>attrs[k]=Math.max(-3,Math.min(3,Math.round(+r.attrs?.[k]||0))));
    dRes={kind:"look",type:DZ.type,target:DZ.type==="solo"?slots[0]:"",occasion:DZ.occ,seasons:[...DZ.seasons],pose:DZ.pose,name:String(r.setName||"未命名造型"),concept:String(r.concept||""),base:String(r.base||""),
      attrs,tags:(Array.isArray(r.tags)?r.tags:[]).map(String).slice(0,6),rarity:["N","R","SR","SSR"].includes(r.rarity)?r.rarity:"R",notes:"在遊戲造型室設計",source:DZ.hint.trim()||"照片",members:ms};
  }catch(e){ dMsg=G_ERR[e?.code]||"設計失敗,請再試一次" }
  finally{ dCtl=null; renderFacility() }
}

/* ---- 修改與刪除造型(在卡片詳情裡) ---- */
function editLook(code){
  const lk=JSON.parse(JSON.stringify(ITEMS[code]||{})); if(!lk.code) return; const d=$("#facDetail");
  d.innerHTML=`<div class="dcard edit"><button class="fac-close dx" id="eClose">取消</button><div class="dtext full">
    <small>${esc(lk.code)}・編輯</small><input class="dname" id="eName" value="${esc(lk.name||"")}">
    <div class="frow"><label class="flab">場合<select id="eOcc">${(W_OCC.includes(lk.occasion)?W_OCC:[...W_OCC,lk.occasion]).map(o=>`<option ${o===lk.occasion?"selected":""}>${o}</option>`).join("")}</select></label>
      <span class="flab">季節</span>${W_SEASONS.map(x=>`<button class="fchip${(lk.seasons||[]).includes(x)?" on":""}" data-es="${x}">${x}</button>`).join("")}</div>
    <div class="frow"><span class="flab">姿勢</span>${W_POSES.map(([k,n])=>`<button class="fchip${(lk.pose||"stand")===k?" on":""}" data-ep="${k}">${n}</button>`).join("")}</div>
    <p class="fnote">改了姿勢之後,到詳情按「重新生圖」才會換成新姿勢的圖。</p>
    <label class="flab block">概念<input class="ftext one" id="eCon" value="${esc(lk.concept||"")}"></label>
    ${Object.entries(lk.members||{}).filter(([s])=>midOf(s)).map(([s,o])=>{const m=byId(midOf(s));return `<div class="dmem" style="--mc:${m.c}"><b>${m.n}</b>${o.img?`<small>已經有圖;改了描述後,可以到設計工作台按「重生」換新圖</small>`:""}
      <input class="ftext one" data-tw="${s}" value="${esc(o.twist||"")}" placeholder="小巧思"><textarea class="ftext sm" data-ou="${s}">${esc(o.outfit||"")}</textarea>
      ${o.img?`<button class="flink" data-clr="${s}">把她的圖清掉,重新排進待生圖</button>`:""}</div>`}).join("")}
    <div class="frow"><button class="fbtn pri" id="eSave">儲存</button><button class="fbtn ghost" id="eDel">刪除這套造型</button></div></div></div>`;
  d.classList.remove("hide");
  $("#eClose").onclick=()=>openDetail(code,Object.keys(lk.members||{})[0]);
  d.querySelectorAll("[data-es]").forEach(b=>b.onclick=()=>{const v=b.dataset.es,a=new Set(lk.seasons||[]); a.has(v)?a.delete(v):a.add(v); lk.seasons=W_SEASONS.filter(x=>a.has(x)); b.classList.toggle("on",a.has(v))});
  d.querySelectorAll("[data-ep]").forEach(b=>b.onclick=()=>{lk.pose=b.dataset.ep; d.querySelectorAll("[data-ep]").forEach(x=>x.classList.toggle("on",x===b))});
  d.querySelectorAll("[data-clr]").forEach(b=>b.onclick=()=>{lk.members[b.dataset.clr].img="";lk.members[b.dataset.clr].status=0;b.textContent="已清掉,儲存後生效";b.disabled=true});
  $("#eSave").onclick=async()=>{ lk.name=$("#eName").value.trim()||lk.name; lk.occasion=$("#eOcc").value; lk.concept=$("#eCon").value;
    d.querySelectorAll("[data-ou]").forEach(t=>lk.members[t.dataset.ou].outfit=t.value); d.querySelectorAll("[data-tw]").forEach(t=>lk.members[t.dataset.tw].twist=t.value);
    lk.updatedAt=Date.now(); const ok=await saveDoc("items",lk); toast2(ok?"已儲存並同步":"已儲存(還沒同步)"); ensureWear(true); openDetail(code,Object.keys(lk.members)[0]); renderFacility() };
  $("#eDel").onclick=async()=>{ if(!confirm(`確定刪除「${lk.name}」?雲端的這套造型也會一起刪除。`)) return;
    const ok=await deleteLook(code); d.classList.add("hide"); toast2(ok?"已刪除(雲端一起)":"已刪除(雲端的刪除登入或連上網路後會自動補送)"); renderFacility() };
}

/* ---- 成員生圖底模 ---- */
let PB_BUSY=new Set(), PB_MEM="ys";
function poseBasePrompt(P,mid){ return `Use the attached image as the exact base. Keep her face, head position, head angle, gaze, expression, hairstyle, hair color, body, proportions, white T-shirt and shorts, framing, art style, lighting and plain light gray background completely identical. Change only her pose: ${poseDesc(mid,P[0])}. Her head must stay in exactly the same place and at exactly the same angle as in the attached image; her hands must not cover or come near her face or hair. Any prop is plain, with no logos, brand names or printed text. Full body visible from head to toe.` }
async function genPoseBase(slot,key){
  const P=poseOf(key), m=WMETA.find(x=>x.id===slot); if(!m?.gen){toast2("先設定這位成員的生圖底模");return}
  if(!oai().key){toast2(OAI_ERR.no_key);return} const id=slot+"@"+key; if(PB_BUSY.has(id)) return; PB_BUSY.add(id); renderFacility();
  try{ const img=await oaiEdit(poseBasePrompt(P,midOf(slot)),await getBlob(m.gen),oai().model||OAI_DEF);
    m.poses={...(m.poses||{}),[key]:img}; toast2(`${byId(midOf(slot)).n}「${P[1]}」的姿勢底模完成,存到雲端中…`); await saveMetaCloud() }
  catch(e){ toast2((OAI_ERR[e.code]||"生成失敗")+(e.msg?`:${String(e.msg).slice(0,60)}`:"")) }
  finally{ PB_BUSY.delete(id); renderFacility() } }
function poseBaseHTML(){ const s=slotOf(PB_MEM), w=WMETA.find(x=>x.id===s)||{}, m=byId(PB_MEM); let cat="";
  return `<h3 class="fh2">姿勢底模</h3><p class="fnote dark">每個姿勢先做一張穿白 T 的定案圖。生衣服時選了哪個姿勢,就拿那張換衣服:姿勢每次一致,頭也不會動,換臉層才對得準。沒有姿勢底模的,會改用文字描述姿勢(比較不穩)。</p>
  <div class="fchips">${M.map(o=>`<button class="fchip${o.id===PB_MEM?" on":""}" data-pbm="${o.id}" style="--mc:${o.c}">${o.n}・${W_POSES.filter(p=>p[0]!=="stand"&&hasPoseBase(slotOf(o.id),p[0])).length}/${W_POSES.length-1}</button>`).join("")}
    <button class="fbtn" id="pbAll" ${w.gen?"":"disabled"}>${m.n}:把缺的全部生成</button></div>
  <div class="pbgrid">${W_POSES.map(P=>{ const k=P[0], ref=k==="stand"?w.gen:w.poses?.[k], busy=PB_BUSY.has(s+"@"+k), head=P[2]!==cat?(cat=P[2],`<h4 class="pbcat">${P[2]}</h4>`):"";
    const asset=k!=="stand"&&!ref?poseAsset(s,k):"";
    return head+`<div class="pbcard"><div class="bimg" data-bref="${esc(ref||"")}" ${asset?`style="background-image:url(${asset})"`:""}>${busy?`<span class="wnone">生成中…</span>`:ref||asset?"":`<span class="wnone">尚未生成</span>`}</div><b>${P[1]}</b>${asset?`<small>內建底模</small>`:""}
      ${k==="stand"?`<small>就是生圖底模</small>`:`<div class="pbact"><button class="flink" data-pbg="${k}" ${busy||!w.gen?"disabled":""}>${ref?"重新生成":"自動生成"}</button><button class="flink" data-pbu="${k}">上傳</button>${ref?`<button class="flink" data-pbd="${k}">清除</button>`:""}</div>`}</div>` }).join("")}</div>` }
function renderBases(){ ensureMeta();
  return `<p class="fnote dark">自動生圖會把這張底模附給 OpenAI,只換衣服。請用定案平常立繪(灰底、白 T、平常表情),換臉層才對得準。改了會同步到雲端。</p>
  <div class="bgrid">${M.map(m=>{const s=slotOf(m.id), w=WMETA.find(x=>x.id===s)||{};return `<div class="bcard" style="--mc:${m.c}"><div class="bimg" data-bref="${esc(w.gen||"")}">${w.gen?"":`<span class="wnone">尚未設定</span>`}</div>
    <b>${m.n}</b><button class="fbtn" data-bup="${s}">${w.gen?"更換底模":"上傳底模"}</button>
    <details><summary>造型設計用的人設</summary><textarea class="ftext sm" data-bpf="${s}">${esc(profileOf(s))}</textarea><button class="flink" data-bps="${s}">儲存人設</button></details></div>`}).join("")}</div>${poseBaseHTML()}`}
async function saveMetaCloud(){
  const raw=await IDB.get("wmetaRaw")||{}; const obj={...raw,members:WMETA}; obj.std=obj.std||{img:"",marks:{}};
  await IDB.set("wmeta",WMETA); await IDB.set("wmem",WMEM);
  if(!syAuth()||!syCfg()){toast2("還沒登入雲端,登入後再改一次才會同步");return false}
  const blobs=new Map(), json=JSON.stringify(await wStrip(obj,blobs)); const up=new Set(await IDB.get("blobsUp")||[]);
  for(const [h,s] of blobs) await blobUpload(h,s,up);
  await syPatchPath("meta/state",{json:{stringValue:json},updatedAt:{integerValue:String(Date.now())}});
  WMETA=JSON.parse(json).members; await IDB.set("wmeta",WMETA); await IDB.set("wmetaRaw",JSON.parse(json)); return true }
function bindBases(B){
  B.querySelectorAll("[data-pbm]").forEach(b=>b.onclick=()=>{PB_MEM=b.dataset.pbm;renderFacility()});
  B.querySelectorAll("[data-pbg]").forEach(b=>b.onclick=()=>genPoseBase(slotOf(PB_MEM),b.dataset.pbg));
  const all=B.querySelector("#pbAll"); if(all) all.onclick=async()=>{ const s=slotOf(PB_MEM), w=WMETA.find(x=>x.id===s)||{};
    const miss=W_POSES.filter(P=>P[0]!=="stand"&&!w.poses?.[P[0]]); if(!miss.length){toast2("這位成員的姿勢底模都有了");return}
    if(!confirm(`要生成 ${miss.length} 張姿勢底模嗎?大約 US$${(miss.length*qCost(oai().quality||"medium")).toFixed(2)}。`)) return;
    for(const P of miss) await genPoseBase(s,P[0]) };
  B.querySelectorAll("[data-pbd]").forEach(b=>b.onclick=async()=>{ const w=WMETA.find(x=>x.id===slotOf(PB_MEM)); if(!w?.poses) return; if(!confirm("清除這張姿勢底模?")) return; delete w.poses[b.dataset.pbd]; await saveMetaCloud(); renderFacility() });
  B.querySelectorAll("[data-pbu]").forEach(b=>b.onclick=()=>{ const s=slotOf(PB_MEM), k=b.dataset.pbu, inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
    inp.onchange=async()=>{ const f=inp.files[0]; if(!f) return; try{ const bmp=await createImageBitmap(f), q=Math.min(1,1536/Math.max(bmp.width,bmp.height)), c=document.createElement("canvas");
      c.width=Math.round(bmp.width*q); c.height=Math.round(bmp.height*q); c.getContext("2d").drawImage(bmp,0,0,c.width,c.height); let u=c.toDataURL("image/webp",.92); if(!u.startsWith("data:image/webp")) u=c.toDataURL("image/png");
      const w=WMETA.find(x=>x.id===s); w.poses={...(w.poses||{}),[k]:u}; await saveMetaCloud(); toast2("已上傳姿勢底模"); renderFacility() }catch(e){toast2("讀不到這張圖")} }; inp.click() });
  B.querySelectorAll("[data-bup]").forEach(b=>b.onclick=()=>{ const s=b.dataset.bup, inp=document.createElement("input"); inp.type="file"; inp.accept="image/*";
    inp.onchange=async()=>{ const f=inp.files[0]; if(!f) return; try{ const bmp=await createImageBitmap(f), k=Math.min(1,1536/Math.max(bmp.width,bmp.height)), c=document.createElement("canvas");
      c.width=Math.round(bmp.width*k); c.height=Math.round(bmp.height*k); c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
      let url=c.toDataURL("image/webp",.92); if(!url.startsWith("data:image/webp")) url=c.toDataURL("image/png");
      let w=WMETA.find(x=>x.id===s); if(!w){w={id:s,name:byId(midOf(s)).n,en:"",gen:"",profile:"",current:""};WMETA.push(w)} w.gen=url;
      toast2("上傳中…"); const ok=await saveMetaCloud(); if(ok) toast2(`${byId(midOf(s)).n}的底模已更新,也同步到雲端了`); renderFacility() }catch(e){toast2("讀不到這張圖,請換一張")} }; inp.click() });
  B.querySelectorAll("[data-bps]").forEach(b=>b.onclick=async()=>{ const s=b.dataset.bps, w=WMETA.find(x=>x.id===s); if(!w) return; w.profile=B.querySelector(`[data-bpf="${s}"]`).value; const ok=await saveMetaCloud(); if(ok) toast2("人設已儲存") });
  for(const el of B.querySelectorAll(".bimg[data-bref]")){ const r=el.dataset.bref; if(r) getThumb(r).then(t=>{if(t) el.style.backgroundImage=`url(${t})`}) }
}

/* =====================================================================
   畫面
   ===================================================================== */
let FAC=null, fTab="closet", fMem="all", fCat="all", fSub="all", fDetail=null;
/* 專輯(growth.js 的 albumList:發行紀錄+下一張):a1 = 出道 */
const albums=()=>window.albumList?.()||[{key:"a1",n:1,name:"出道作品",upcoming:true}];
const albumN=k=>+(String(k||"").match(/^a(\d+)$/)?.[1]||0);
const albumShort=k=>{ const a=albums().find(x=>x.key===k); return a?(a.n===1?"出道":`第 ${a.n-1} 次回歸`):"未分類" };   // 卡片上只寫哪一張(全名在小分類與詳情)
const albumOpts=cur=>`<option value="" ${!cur?"selected":""}>未分類</option>`+albums().map(a=>`<option value="${a.key}" ${cur===a.key?"selected":""}>${esc(window.albumName?.(a.key)||a.name)}</option>`).join("");
function subChips(c){ if(c==="song"||c==="photo") return [["all","全部"],...albums().slice().reverse().map(a=>[a.key,window.albumName?.(a.key,true)||a.name]),["none","未分類"]];
  if(c==="event") return [["all","全部"],...W_EVENT.map(o=>[o,o])];
  if(c==="daily") return [["all","全部"],...W_DAILY.map(o=>[o,o.replace("日常・","")]),...W_SEASONS.map(s=>["s:"+s,s+"季"])];
  if(c==="練習") return [["all","全部"],...W_SEASONS.map(s=>["s:"+s,s+"季"])];
  return [] }
function subOk(l){ if(fSub==="all") return true; if(fSub==="none") return !l.album; if(/^a\d+$/.test(fSub)) return l.album===fSub;
  if(fSub.startsWith("s:")){ const s=fSub.slice(2); return !l.seasons?.length||l.seasons.includes(s) } return l.occasion===fSub }
function facShell(){
  if($("#facility")) return;
  const el=document.createElement("section"); el.id="facility"; el.className="fac-wrap hide"; el.setAttribute("aria-label","造型室");
  el.innerHTML=`<div class="fac-bg"></div><div class="fac-veil"></div>
    <header class="fac-head"><div class="fac-title"><small>COMPANY ・ 1F ・ STYLING</small><b>造型室</b></div>
      <nav class="fac-tabs" role="tablist"><button data-ft="closet" role="tab">衣櫃</button><button data-ft="hair" role="tab">髮型・髮色</button><button data-ft="design" role="tab">委託設計</button><button data-ft="studio" role="tab">設計工作台<i id="fBadge"></i></button><button data-ft="bases" role="tab">成員底模</button></nav>
      <div class="wfind" id="wFind" role="search" hidden><input id="wQ" type="search" maxlength="40" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="找衣服:名稱、場合、顏色" aria-label="搜尋衣櫃"><button id="wQx" aria-label="清除搜尋" hidden>✕</button></div>
      <button class="fac-close" id="facClose">離開</button></header>
    <div class="fac-body" id="facBody"></div>
    <div class="fac-detail hide" id="facDetail"></div>`;
  $("#stage").appendChild(el);
  el.querySelectorAll("[data-ft]").forEach(b=>b.onclick=()=>{fTab=b.dataset.ft;renderFacility()});
  $("#facClose").onclick=closeFacility; bindFind();
}
let FROOM="styling";   // styling=公司 1F 造型室(衣櫃);design=製作中心 2F 設計工作室(平常也是衣櫃;打開製作工具才有委託設計、設計工作台、成員底模)
window.openFacility=async (kind,room)=>{ facShell(); FAC=kind; FROOM=room==="design"?"design":"styling"; PENDING=await IDB.get("pending")||{}; setPause("fac",true);
  const el=$("#facility"), D=FROOM==="design";
  const bgU=seasonArt("bg",D?"design":"styling",SLOTS[S.slot].light); el.querySelector(".fac-bg").style.backgroundImage=`url(${bgU})`;
  el.querySelector(".fac-title small").textContent=D?"PRODUCTION CENTER ・ 2F ・ DESIGN":"COMPANY ・ 1F ・ STYLING"; el.querySelector(".fac-title b").textContent=D?"設計工作室":"造型室";
  el.setAttribute("aria-label",D?"設計工作室":"造型室");
  el.querySelectorAll("[data-ft]").forEach(b=>b.hidden=(D&&toolsOn())===["closet","hair"].includes(b.dataset.ft));   // 衣櫃、髮型・髮色;設計工作室打開製作工具時(game.js 的 setTools)換成其他三個
  fTab=D&&toolsOn()?(["closet","hair"].includes(fTab)?"design":fTab):"closet"; HPICK={};
  setQ(""); fFav=false; fTone=""; fToneOn=false;
  await renderFacility(); window.facShow?facShow(el,bgU):el.classList.remove("hide") };   // 內容排好、背景解好才淡入
function closeFacility(){ HPICK={}; $("#wQ").blur(); $("#facility").classList.add("hide"); $("#facDetail").classList.add("hide"); setPause("fac",false); FAC=null }

function chipRow(list,cur,attr){return list.map(([k,n,c])=>`<button class="fchip${k===cur?" on":""}" data-${attr}="${k}" ${c?`style="--mc:${c}"`:""}>${n}</button>`).join("")}
function cardHTML(lk,mid,hit){   // hit:搜尋找到的(名稱裡符合的字標出來;符合的地方不在卡片上時,最下面那行寫出是哪裡符合)
  const slot=mid?slotOf(mid):Object.keys(lk.members||{}).find(s=>lk.members[s]?.img&&midOf(s))||Object.keys(lk.members||{})[0];
  const m=byId(midOf(slot)), o=lk.members?.[slot]||{}, has=!!o.img;
  const sprite=Object.values(lk.members||{}).some(x=>x?.sprites);
  return `<div class="wcell">${favBtn(lk.code,"c")}<button class="wcard" data-look="${esc(lk.code)}" data-slot="${slot}">
    <span class="wframe"></span><span class="wimg" data-ref="${has?esc(o.img):""}">${has?"":`<span class="wnone">尚未生圖</span>`}</span>
    ${m?`<span class="wwho" style="--mc:${m.c}">${lk.type==="group"?"全員":m.n}</span>`:""}
    ${o.model==="gpt-image-1.5"?`<span class="wmod mkonly">1.5</span>`:""}${Object.values(lk.members||{}).some(x=>x?.redo)?`<span class="wrev mkonly">改版待生圖</span>`:REPL_SET.has(lk.code)?`<span class="wrev wold mkonly">已有改版</span>`:""}<span class="wname">${hit?markHit(lk.name||lk.code,hit.words):esc(lk.name||lk.code)}</span><span class="wmeta">${hit?.why?markHit(hit.why,hit.words):esc(wIsDaily(lk.occasion)?lk.occasion.replace("日常・",""):(wCatOf(lk.occasion)==="song"||wCatOf(lk.occasion)==="photo")&&lk.album?albumShort(lk.album):lk.occasion||"")}${wSeasonText(lk.seasons)!=="四季"?"・"+wSeasonText(lk.seasons):""}${(P=>P.length?`・<b class="wpin">${P.length===M.length?"全員":P.map(x=>x.n).join("、")}指定</b>`:sprite?"・可穿":"")(pinnedBy(lk.code))}</span></button></div>`}
/* ---------- 衣櫃搜尋(2026-12-27,使用者要求) ----------
   搜尋框在標題列,不在會整塊重畫的內容區:生圖、做立繪完成時衣櫃重畫,正在打的字和輸入法的組字都不會斷。
   找:名稱、代號、成員、場合與分類、季節、專輯、團體服/個人、姿勢、標籤、概念、小巧思、顏色;空格隔開=每個詞都要符合。
   和上面的成員、分類一起用;只比對文字,圖片照舊是捲到才讀 */
let wQtx="", wQtm=0;
const wNorm=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/臺/g,"台");
/* 顏色:標籤裡的顏色字(「淡藍」也算藍色),或服裝描述開頭的主色(後面寫的多半是配件、縫線的顏色,不算) */
const W_COLOR=[["酒紅","酒紅",/\b(burgundy|wine|maroon|oxblood|bordeaux)\b/],["粉紅|粉","粉",/\b(pink|rose|blush)\b/],["紅","紅",/\b(red|crimson|scarlet|cherry|burgundy|ruby|wine)\b/],["橘|橙","橘",/\b(orange|tangerine|apricot|coral|persimmon)\b/],
  ["黃","黃",/\b(yellow|lemon|mustard|butter)\b/],["綠","綠",/\b(green|mint|sage|olive|khaki|emerald|lime|matcha)\b/],["藍","藍",/\b(blue|navy|denim|cobalt|indigo|azure|teal)\b/],["紫","紫",/\b(purple|violet|lilac|lavender|plum|mauve|orchid)\b/],
  ["黑","黑",/\b(black|onyx|jet)\b/],["白","白",/\b(white|ivory)\b/],["灰","灰",/\b(gray|grey|charcoal|graphite)\b/],["咖啡|棕|褐","棕",/\b(brown|caramel|camel|chestnut|coffee|cocoa|chocolate|mocha|tan)\b/],
  ["米|奶油|杏","米",/\b(beige|cream|ecru|oat|oatmeal|sand)\b/],["金","金",/\b(gold|golden|champagne)\b/],["銀","銀",/\b(silver|chrome)\b/]];
const W_COLRE=W_COLOR.map(([w,tag,re])=>{ const o=tag.length>1||w[0]==="粉"?"?":""; return {w:new RegExp(`^(?:${o?w.split("|")[0]+"色?|":""}(?:${w})色)$`),src:`(?:${w})色${o?"|"+w.split("|")[0]:""}`,tag,re} });
const W_FILL=/的|那|件|套|衣服|造型/g;   // 「夏恩的粉色睡衣」這種寫法裡,拆開後不用比對的字
const occWords=o=>{ const x=String(o||"").replace("日常・",""); return `${o||""} ${x==="打歌舞台"?"打歌服 舞台服":x==="睡衣"?"":x+"服"} ${W_CATS.find(c=>c[0]===wCatOf(o))?.[1]||""}` };
const seasonWords=a=>Array.isArray(a)&&a.length&&a.length<4?a.map(x=>`${x}天 ${x}季 ${x}裝`).join(" "):"四季";
/* 一套衣服可以搜的文字;每次搜尋現算(幾百套只要幾毫秒),改名、換專輯、換底模都不會留下舊的 */
function lookText(l){ const ow=Object.keys(l.members||{}).filter(x=>midOf(x)), ms=l.members||{};
  return {l,ow,name:wNorm(l.name),code:wNorm(l.code),tags:(Array.isArray(l.tags)?l.tags:[]).map(wNorm),
    info:wNorm([occWords(l.occasion),seasonWords(l.seasons),l.album?`${albumShort(l.album)} ${window.albumName?.(l.album)||""}`:"",l.type==="group"?"團體服 全員":"個人造型",l.pose&&l.pose!=="stand"?poseOf(l.pose)[1]:""].join(" ")),
    concept:String(l.concept||""),twist:Object.fromEntries(ow.map(x=>[x,String(ms[x]?.twist||"")])),
    look:Object.fromEntries(ow.map(x=>[x,wNorm(`${l.base||""} ${String(ms[x]?.outfit||"").slice(0,160)}`)]))} }
const snip=(t,w)=>{ const i=Math.max(0,wNorm(t).indexOf(w)), a=Math.max(0,i-3); return (a?"…":"")+t.slice(a,a+24) };
/* ---------- 最愛、色系(2027-01-02,使用者同意;衣櫃和相機的衣服分頁共用) ----------
   最愛:S.favLooks=[造型代號],新按的在前面;排在最前面,也可以只看最愛。改版取代的新造型接手舊的。
   色系:照標籤和服裝描述的文字判斷(不讀圖),一套最多算兩種,先寫到、寫得多的是主色;主色符合的排前面。
   團體服每個人的顏色可能不同,選了成員就只看她那一件。新衣服的標籤寫中文顏色會更準 */
const HEART=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3C6.2 16 3.5 12.8 3.5 9.1A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.4c0 3.7-2.7 6.9-8.5 11.2z"/></svg>`;
const favSet=()=>new Set(S.favLooks||[]), favHas=(l,F)=>F.has(l.code)||reps(l).some(c=>F.has(c));
const isFav=code=>!!ITEMS[code]&&favHas(ITEMS[code],favSet());
function favToggle(code){ const l=ITEMS[code]; if(!l) return false; const on=!isFav(code), drop=new Set([code,...reps(l)]); S.favLooks=(S.favLooks||[]).filter(c=>!drop.has(c)); if(on) S.favLooks.unshift(code); save(true); return on }
const favBtn=(code,cls)=>{ const on=isFav(code); return `<button class="wfav ${cls||""}" data-fav="${esc(code)}" aria-pressed="${on}" aria-label="最愛">${HEART}</button>` };
/* 只換這一套的愛心,不重排(按完不會跳走) */
const bindFav=root=>root.querySelectorAll("[data-fav]").forEach(b=>{ b.onclick=()=>{ const on=favToggle(b.dataset.fav); window.sfx?.(on?"on":"off"); document.querySelectorAll("[data-fav]").forEach(x=>{ if(x.dataset.fav===b.dataset.fav){ x.setAttribute("aria-pressed",on); x.classList.toggle("pop",on) } }) } });
/* [代號, 名稱, 圓點的顏色, 標籤的字, 英文] */
const W_TONES=[["black","黑灰","#3A3639",/黑|灰(?![藍綠粉紫])|銀/,"black onyx jet ebony charcoal graphite ink obsidian gray grey silver"],
  ["white","白","#FFFFFF",/白|奶油色/,"white ivory cream milk pearl off-white ecru chalk oat oatmeal"],
  ["red","紅","#B3263A",/紅(?!茶|豆)|緋/,"red crimson scarlet burgundy wine maroon ruby cherry vermilion garnet oxblood cranberry"],
  ["pink","粉","#EFA9B8",/粉(?!藍|紫|綠)|玫瑰色|珊瑚/,"pink rose blush peach coral fuchsia magenta"],
  ["purple","紫","#8A67B5",/紫|丁香|薰衣草/,"purple violet lilac lavender plum mauve orchid aubergine wisteria amethyst"],
  ["blue","藍","#3F6FB4",/藍|藏青|丹寧|海軍/,"blue navy indigo denim cobalt azure teal sapphire cerulean aqua turquoise periwinkle"],
  ["green","綠","#5E8A62",/綠/,"green mint sage emerald lime matcha moss jade pistachio olive"],
  ["yellow","黃橘","#E9AE3E",/黃|橘(?!子)|橙|香檳|金色/,"yellow lemon mustard butter orange tangerine apricot gold golden champagne persimmon"],
  ["earth","大地","#A47C58",/棕|駝|焦糖|可可|咖啡色|卡其|米色|沙色|楓糖|大地|杏/,"brown beige camel caramel chestnut coffee cocoa chocolate mocha tan taupe khaki sand biscuit cinnamon walnut terracotta rust bronze copper espresso toffee"]];
const TONE_OF=Object.fromEntries(W_TONES.flatMap(t=>t[4].split(" ").map(w=>[w,t[0]])));
const TONE_RE=new RegExp("\\b("+Object.keys(TONE_OF).sort((a,b)=>b.length-a.length).join("|")+")\\b","g");
const TONE_BODY=/\b(dress|gown|skirt|trousers|pants|shorts|shirt|blouse|jacket|coat|cardigan|sweater|knit|hoodie|sweatshirt|vest|top|tee|t-shirt|jumpsuit|suit|set|pajamas?|robe|blazer|turtleneck|pullover|tank|camisole|bodice|jeans|culottes|leggings|tunic|parka|overalls|dungarees|pinafore|two-piece|jersey|velvet|satin|cotton|linen|tweed|wool|denim|corduroy|fleece|chiffon|silk|organza|leather|gauze|flannel|jacquard|poplin|cashmere|mesh|seersucker|terry|crepe|taffeta|tulle|neoprene|joggers?|leotard|bolero|cape|trench|windbreaker|bomber|tailcoat|corset|hanbok|jeogori)\b/;
const TONE_TRIM=/\b(buttons?|piping|trim|trimmed|\w*stitch\w*|threads?|embroider\w*|chains?|buckles?|zips?|zippers?|snaps?|hardware|ribbons?|laces?|edg\w+|hem|lining|beads?|studs?|earrings?|necklace|bracelet|sneakers|shoes|boots|loafers|slippers|socks|heels|pumps|sandals|bows?|pinstripes?|stars?|drawstrings?|cords?|motifs?|logo|patch\w*|flowers?|print|brooch|pin|clasp|tassels?|braid|fringe|cuffs|collar|toggles?|foil|sequins?|rings?|bands?|accents?|soles?|belt|scarf|bag|tights|stockings|dots?|marks?|underlayer|waistband)\b/;
const TONE_NEXT=new RegExp("^[- ]("+Object.keys(TONE_OF).join("|")+")\\b");   // wine-red、navy blue 是一個顏色,不算兩次
const TONEMEM=new Map();
/* 一件衣服的色系,主色在前(最多兩種) */
function toneOf(l,slot){ const t=String(l.members?.[slot]?.outfit||l.base||"").toLowerCase().slice(0,700), k=l.code+"|"+slot, sig=t.length+"|"+(l.tags||[]).join(); const was=TONEMEM.get(k); if(was?.[0]===sig) return was[1];
  const P={}; let n=0, m, any=null; TONE_RE.lastIndex=0;
  while(m=TONE_RE.exec(t)){ const c=TONE_OF[m[1]]; any=any||c; if(TONE_OF[t.slice(m.index+m[0].length).match(TONE_NEXT)?.[1]]===c) continue; const a=t.slice(m.index+m[0].length,m.index+m[0].length+60).split(/[.,;:]/)[0], b=a.match(TONE_BODY), x=a.match(TONE_TRIM); if(!b||x&&x.index<b.index) continue; P[c]=(P[c]||0)+Math.pow(.72,n++) }
  for(const g of l.tags||[]) for(const q of W_TONES) if(q[3].test(g)) P[q[0]]=(P[q[0]]||0)+(l.type==="group"?.5:.9);
  let L=Object.entries(P).sort((a,b)=>b[1]-a[1]); L=L.filter((x,i)=>!i||i<2&&x[1]>=L[0][1]*.45).map(x=>x[0]); if(!L.length&&any) L=[any]; TONEMEM.set(k,[sig,L]); return L }
/* 符合幾分:2 主色、1 第二色、0 不符合 */
const toneHit=(l,tone,mid)=>{ let p=0; for(const s in l.members||{}){ const w=midOf(s); if(!w||mid&&w!==mid) continue; const i=toneOf(l,s).indexOf(tone); if(i>=0) p=Math.max(p,2-i) } return p };
const toneDots=(cur,attr)=>W_TONES.map(([k,n,c])=>`<button data-${attr}="${k}" aria-pressed="${cur===k}" aria-label="${n}"><i style="background:${c}"></i><small>${n}</small></button>`).join("");
window.WTONE={list:W_TONES,of:toneOf,hit:toneHit,dots:toneDots,isFav,favSet,favHas,favBtn,bindFav,HEART};
let fFav=false, fTone="", fToneOn=false;
/* 一個詞有沒有符合:回傳 {p 分數, why 卡片上看不到的理由, who 符合的成員};沒有符合回 null */
function wordHit(t,w,only){ const m=M.find(x=>w===wNorm(x.n)||w===x.f);
  if(m){ const s=t.ow.find(x=>midOf(x)===m.id); return s?{p:t.l.type==="group"?40:60,who:s}:null }
  if(t.name.includes(w)) return {p:t.name===w?140:t.name.startsWith(w)?110:100};
  if(t.info.includes(w)) return {p:70};
  const tag=t.tags.findIndex(x=>x.includes(w)); if(tag>=0) return {p:60,why:`標籤「${t.l.tags[tag]}」`};
  if(/^[a-z0-9-]{3,}$/.test(w)&&t.code.includes(w)) return {p:60,why:t.l.code};
  const c=W_COLRE.find(x=>x.w.test(w)), ow=only?t.ow.filter(x=>midOf(x)===only):t.ow;
  if(c){ const k=t.tags.findIndex(x=>x.replace("鬱金香","").includes(c.tag)); if(k>=0) return {p:50,why:`標籤「${t.l.tags[k]}」`} }
  if(wNorm(t.concept).includes(w)) return {p:30,why:snip(t.concept,w)};
  const s=ow.find(x=>wNorm(t.twist[x]).includes(w)); if(s) return {p:25,why:snip(t.twist[s],w),who:s};
  if(c){ const x=ow.find(x=>c.re.test(t.look[x])); if(x) return {p:20,why:"有"+w,who:x} }
  return null }
/* 把打的字變成要符合的詞。整串找不到時(例如「夏恩的粉色睡衣」沒有空格),用認得的詞拆開 */
function wWords(q,T){ const out=[]; let V=null;
  for(const w of wNorm(q).split(/[\s,、,・]+/).filter(Boolean)){
    if(T.some(t=>wordHit(t,w))){ out.push(w); continue }
    V=V||new RegExp([...new Set([...M.map(m=>wNorm(m.n)),...W_OCC.flatMap(o=>occWords(o).split(/[\s・]+/)),...W_SEASONS.flatMap(x=>[x+"天",x+"季",x+"裝"]),"團體服","個人",...T.flatMap(t=>t.tags)])].filter(x=>x.length>1)
      .sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).concat(W_COLRE.map(c=>c.src)).join("|"),"g");
    const known=w.match(V); if(!known){ out.push(w.replace(W_FILL,"")||w); continue }
    out.push(...known,...w.replace(V," ").replace(W_FILL," ").split(/\s+/).filter(Boolean)) }
  return [...new Set(out)] }
/* 目前的篩選加搜尋。total=不管上面的篩選、全部衣服裡符合的套數 */
function closetList(){
  const inF=l=>(fCat==="all"||wCatOf(l.occasion)===fCat)&&(fMem==="all"||Object.keys(l.members||{}).some(s=>midOf(s)===fMem))&&subOk(l);
  let list=wLooks(), hits=null, total=0;
  if(wNorm(wQtx).trim()){ const T=list.map(lookText), words=wWords(wQtx,T), only=fMem==="all"?null:fMem; hits=new Map();
    for(const t of T){ let p=0, why="", who=""; if(!words.every(w=>{ const h=wordHit(t,w,only); if(h){ p+=h.p; why=why||h.why||""; who=who||h.who||"" } return h })) continue; hits.set(t.l,{p,why,mid:midOf(who)||null,words}) }
    list=list.filter(l=>hits.has(l)); total=list.length }
  const F=favSet(), mid=fMem==="all"?null:fMem, tn=new Map(); list=list.filter(l=>inF(l)&&(!fFav||favHas(l,F))&&(!fTone||(tn.set(l,toneHit(l,fTone,mid)),tn.get(l))));
  list.sort((a,b)=>(hits?hits.get(b).p-hits.get(a).p:0)||favHas(b,F)-favHas(a,F)||(fTone?tn.get(b)-tn.get(a):0)||(fCat==="song"||fCat==="photo"?(albumN(b.album)-albumN(a.album))||((b.type==="group")-(a.type==="group")):0)||(b.updatedAt||0)-(a.updatedAt||0)||String(b.code).localeCompare(String(a.code)));
  return {list,hits,total} }
function markHit(s,words){ const n=wNorm(s); let at=-1, len=0; if(n.length===s.length) for(const w of words){ const i=n.indexOf(w); if(i>=0&&w.length>len){ at=i; len=w.length } }
  return at<0?esc(s):`${esc(s.slice(0,at))}<mark>${esc(s.slice(at,at+len))}</mark>${esc(s.slice(at+len))}` }
const sumHTML=({list,hits,total})=>{ const have=list.filter(l=>Object.values(l.members||{}).some(o=>o?.img)).length, all=wLooks().length;
  return `${hits?`「${esc(wQtx.trim())}」找到 ${list.length} 套`:`共 ${list.length} 套`}${have<list.length?`，已有圖 ${have} 套`:""}${hits&&total>list.length?` <button class="flink" id="fQall">不分類別有 ${total} 套,全部顯示</button>`:""}${all?"":(syAuth()?"。還沒讀到造型:到選單按「立即同步」":"。還沒讀到造型:請先在選單登入雲端同步")}` };
const gridHTML=({list,hits})=>list.map(l=>cardHTML(l,fMem==="all"?hits?.get(l).mid||null:fMem,hits?.get(l))).join("")||`<p class="fempty">${hits?"找不到符合的衣服。可以少打幾個字,或換成場合、季節、顏色試試,例如「睡衣」「冬天 藍色」":fFav&&!(S.favLooks||[]).length?"點衣服左上角的愛心,就會收在這裡。":fFav||fTone?"這個分類裡沒有符合的衣服。換一個分類,或把上面的最愛、色系關掉。":"這個分類還沒有造型"}</p>`;
function bindCards(body){ body.querySelectorAll("[data-look]").forEach(b=>b.onclick=()=>openDetail(b.dataset.look,b.dataset.slot));
  const a=$("#fQall"); if(a) a.onclick=()=>{ fMem=fCat=fSub="all"; fFav=false; fTone=""; renderFacility() };
  bindFav(body);
  lazyThumbs(body,".wimg[data-ref]","ref") }   // 縮圖:看得到的先做,已經做好的直接顯示
/* 打字時只換總數和卡片 */
function setQ(v){ clearTimeout(wQtm); const i=$("#wQ"); if(i.value!==v) i.value=v; $("#wQx").hidden=!v; wQtx=v }
function runFind(){ clearTimeout(wQtm); const v=$("#wQ").value; if(v.trim()===wQtx.trim()){ wQtx=v; return } wQtx=v;
  const body=$("#facBody"), g=body.querySelector(".wgrid"); if(fTab!=="closet"||!g) return;
  const r=closetList(); body.querySelector(".fsum").innerHTML=sumHTML(r); g.innerHTML=gridHTML(r); body.scrollTop=PINW?body.querySelector(".fsumrow").offsetTop-6:0; bindCards(body) }   // 手機鍵盤開著時剩半個畫面:直接捲到結果
/* 手機鍵盤會把網頁變矮,16:9 的舞台跟著縮成一小塊:打字時固定舞台的大小、靠上對齊(鍵盤蓋住下半部),收起鍵盤就還原 */
let PINW=0;
function pinStage(on){ const st=$("#stage"); if(on){ if(PINW||!matchMedia("(pointer:coarse)").matches) return; PINW=innerWidth; st.style.width=st.offsetWidth+"px"; document.body.style.alignItems="start" }
  else if(PINW){ PINW=0; st.style.width=""; document.body.style.alignItems="" } }
addEventListener("resize",()=>{ if(PINW&&innerWidth!==PINW) pinStage(false) });
function bindFind(){ const i=$("#wQ"), x=$("#wQx"); let comp="";
  /* 中文輸入法組字:注音符號還沒變成字以前不找;拼音或手機英文鍵盤的組字停一下再找;已經是中文字的照常 */
  i.addEventListener("compositionupdate",e=>{ comp=e.data||"" }); i.addEventListener("compositionend",()=>{ comp=""; clearTimeout(wQtm); wQtm=setTimeout(runFind,60) });
  i.addEventListener("input",e=>{ x.hidden=!i.value; clearTimeout(wQtm); if(e.isComposing&&/[\u3100-\u312f\u02c7\u02ca\u02cb\u02d9]/.test(comp)) return;
    wQtm=setTimeout(runFind,e.isComposing&&/[a-z]/i.test(comp)?700:160) });
  i.addEventListener("keydown",e=>{ e.stopPropagation(); if(e.isComposing||e.keyCode===229) return;   // 不讓遊戲的空白鍵、Enter 快速鍵收到
    if(e.key==="Enter"){ e.preventDefault(); runFind(); i.blur() } else if(e.key==="Escape"){ e.preventDefault(); if(i.value){ setTimeout(()=>x.onclick()) } else i.blur() } });
  i.addEventListener("focus",()=>pinStage(true)); i.addEventListener("blur",()=>setTimeout(()=>{ if(document.activeElement!==i) pinStage(false) },350));   // 等鍵盤收完
  x.onclick=()=>{ i.value=""; x.hidden=true; runFind(); i.focus() } }
function renderCloset(){
  const RL=replacedList(); REPL_SET=new Set(RL.map(x=>x.old));
  const mems=[["all","全員"],...M.map(m=>[m.id,m.n,m.c])];
  const subs=subChips(fCat); if(!subs.some(([k])=>k===fSub)) fSub="all";
  const r=closetList();
  /* 2026-12-31:成員改成左邊一欄(頭像),分類和「今天的衣服」同一排,一打開就看得到整套衣服和名字 */
  const rail=mems.map(([k,n,c])=>`<button class="clm${k===fMem?" on":""}" data-fm="${k}" aria-pressed="${k===fMem}" ${c?`style="--mc:${c}"`:""}>${k==="all"?"":`<span class="pface" style="background-image:url(${spr(k,null,"smile")})"></span>`}<b>${n}</b></button>`).join("");
  return `<div class="cl${fMem==="all"?"":" one"}"><nav class="clmem" aria-label="成員">${rail}</nav><div class="clmain">
    <div class="clbar"><div class="fchips">${chipRow(W_CATS,fCat,"fc")}</div><span class="fbtns">${wLooks().length?`<button class="fbtn pri" id="fWorn">今天的衣服</button>`:""}${RL.length?`<button class="fbtn mkonly" id="fReplOld">刪除已被改版取代的舊造型(${RL.length})</button>`:""}${(n=>n?`<button class="fbtn mkonly" id="fSprAll" title="打歌、演唱會、頒獎、綜藝、寫真、機場的造型裡,已經有圖、還沒做成遊戲立繪的成員一次處理">一次做立繪(${n} 位)</button>`:"")(sprQueue().length)}${wLooks().length?`<button class="fbtn mkonly" id="fExport" title="衣櫃全部造型的清單(JSON),給服裝批次設計對話比對用">${isNative?"複製造型清單":"匯出造型清單"}</button>`:""}</span></div>
    <div class="fsumrow">${subs.length>1?`<div class="fchips sub">${chipRow(subs,fSub,"fs")}</div>`:""}<span class="wfl"><button class="wflb" id="fFav" aria-pressed="${fFav}">${HEART}最愛</button><button class="wflb" id="fTone" aria-pressed="${!!fTone}" aria-expanded="${fToneOn}">${(t=>t?`<i style="background:${t[2]}"></i>${t[1]}`:`<i class="mix"></i>色系`)(W_TONES.find(t=>t[0]===fTone))}</button></span><p class="fsum" aria-live="polite">${sumHTML(r)}</p></div>${fToneOn?`<div class="wtones" role="group" aria-label="色系">${toneDots(fTone,"tn")}${fTone?`<button data-tn="" class="all"><small>全部顏色</small></button>`:""}</div>`:""}
    <div class="wgrid">${gridHTML(r)}</div></div></div>`}
function renderStudio(){
  const o=oai(), todo=genTodoList(), pend=Object.entries(PENDING), waiting=JOBS.filter(j=>j.state==="wait"||j.state==="run").length, errs=JOBS.filter(j=>j.state==="err");
  const cost=(todo.length*qCost(o.quality||"medium")).toFixed(2);
  return `<div class="fdesk">
    <div class="fpanel">
      <h3>待生圖</h3>
      <p class="big">${todo.length}<small> 張</small></p>
      ${noBaseCount()?`<p class="fnote" style="color:#9A3D47">另有 ${noBaseCount()} 張因為還沒設定該成員的「生圖底模」而略過</p>`:""}
      <div class="fq" role="radiogroup" aria-label="出圖品質"><span>出圖品質</span>${qList().map(q=>`<button class="fbtn${(o.quality||"medium")===q?" pri":""}" data-q="${q}" role="radio" aria-checked="${(o.quality||"medium")===q}">${QN[q]}<small>${qTxt(q)}</small></button>`).join("")}</div>
      <p class="fnote">${o.key?`預估約 US$${cost}(以 OpenAI 帳單為準);高品質細節最好,每張約貴 3~4 倍`:"還沒設定 OpenAI 金鑰:選單 → 製作工具"}</p>
      <div class="frow"><button class="fbtn pri" id="fStart" ${!o.key||(!todo.length&&!waiting)||RUNNING?"disabled":""}>${RUNNING?`生圖中…剩 ${waiting} 張`:"全部開始生圖"}</button>${RUNNING?`<button class="fbtn" id="fStop">暫停</button>`:""}</div>
      ${errs.length?`<div class="ferrs"><b>${errs.length} 張失敗</b>${errs.slice(0,6).map(j=>`<p>${esc(ITEMS[j.code]?.name||j.code)}・${byId(midOf(j.slot))?.n||""}:${esc(j.err||"")} <button class="flink" data-retry="${esc(j.id)}">重試</button></p>`).join("")}</div>`:""}
      <p class="fnote">生好的圖會放到右邊「待審」;收下後才會寫進衣櫃與雲端。日常服(練習、居家、外出、睡衣)收下時會自動去背、做好六種表情的換臉層,成員就會依地點換穿。要重做某張圖,到衣櫃的卡片詳情按「重新生圖」。</p>
    </div>
    <div class="fpanel wide"><div class="frow" style="justify-content:space-between;align-items:center;margin:0 0 .6cqw"><h3 style="margin:0">待審 <small>${pend.length} 張</small></h3>${pend.length>1?`<button class="fbtn pri" id="fOkAll" ${BULK?"disabled":""}>${BULK?"收下中…":`全部收下(${pend.length} 張)`}</button>`:""}</div>
      <div class="rgrid">${pend.map(([id,p])=>{const lk=ITEMS[p.code],m=byId(midOf(p.slot)),old=lk?.members?.[p.slot]?.img;return `<div class="rcard"><div class="rpair" data-cmp="${esc(id)}" title="點一下放大對照"><img src="${p.img}" alt="">${old?`<span class="rold" data-oldref="${esc(old)}"><i>原本的圖</i></span>`:""}</div>
        <div class="rinfo"><b>${esc(lk?.name||p.code)}</b><span style="color:${m?.c}">${m?.n||""}</span></div><div class="rmodel">${esc(p.model||"")}${p.quality?"・"+({low:"低",medium:"中",high:"高"}[p.quality]||p.quality):""}${old?"・收下會取代原本的圖(舊圖保留,可改回)":""}${p.note?`<br>附註:${esc(p.note)}`:""}</div>
        <div class="racts"><button class="fbtn pri" data-ok="${esc(id)}">收下</button><button class="fbtn" data-retry="${esc(id)}">重生</button><button class="fbtn ghost" data-no="${esc(id)}">捨棄</button></div></div>`}).join("")||`<p class="fempty">目前沒有待審的圖</p>`}</div></div></div>`}
async function renderFacility(){
  if(!FAC||!$("#facility")) return;
  const pc=Object.keys(PENDING).length; $("#fBadge").textContent=pc||"";
  document.querySelectorAll("#facility [data-ft]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.ft===fTab)));
  const body=$("#facBody"); $("#wFind").hidden=fTab!=="closet"; body.classList.toggle("hrbody",fTab==="hair"); if(fTab==="hair"){ hairTab(body); return }
  body.innerHTML=fTab==="closet"?renderCloset():fTab==="design"?renderDesign():fTab==="bases"?renderBases():renderStudio();
  if(fTab==="design") bindDesign(body); if(fTab==="bases") bindBases(body);
  body.querySelectorAll("[data-fm]").forEach(b=>b.onclick=()=>{fMem=b.dataset.fm;renderFacility()});
  body.querySelectorAll("[data-fc]").forEach(b=>b.onclick=()=>{fCat=b.dataset.fc;fSub="all";renderFacility()});
  const ff=$("#fFav"), ft=$("#fTone"); if(ff) ff.onclick=()=>{ fFav=!fFav; renderFacility(); body.scrollTop=0 }; if(ft) ft.onclick=()=>{ fToneOn=!fToneOn; renderFacility(); body.scrollTop=0 };
  body.querySelectorAll("[data-tn]").forEach(b=>b.onclick=()=>{ fTone=fTone===b.dataset.tn?"":b.dataset.tn; renderFacility(); body.scrollTop=0 });
  body.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>{fSub=b.dataset.fs;renderFacility()});
  body.querySelectorAll("[data-ok]").forEach(b=>b.onclick=()=>{ if(!BULK) approve(b.dataset.ok) });
  const oa=$("#fOkAll"); if(oa) oa.onclick=approveAll;
  const ex=$("#fExport"); if(ex) ex.onclick=exportLooks;
  const wn=$("#fWorn"); if(wn) wn.onclick=openWorn;
  const sa=$("#fSprAll"); if(sa) sa.onclick=sprAll;
  const ro=$("#fReplOld"); if(ro) ro.onclick=openReplacedList;
  body.querySelectorAll("[data-retry]").forEach(b=>b.onclick=()=>retry(b.dataset.retry));
  body.querySelectorAll("[data-no]").forEach(b=>b.onclick=()=>discard(b.dataset.no));
  body.querySelectorAll("[data-cmp]").forEach(b=>b.onclick=()=>openCompare(b.dataset.cmp));
  const st=$("#fStart"); if(st) st.onclick=()=>{ for(const t of genTodoList()){const id=jobId(t.code,t.slot); if(!JOBS.some(j=>j.id===id)) JOBS.push({id,...t,state:"wait"})} runQueue() };
  const sp=$("#fStop"); if(sp) sp.onclick=()=>{STOP=true; toast2("這張畫完就暫停")};
  body.querySelectorAll(".fq [data-q]").forEach(b=>b.onclick=()=>{ setOai({quality:b.dataset.q}); toast2(`出圖品質:${QN[b.dataset.q]}(之後生的圖)`); try{ oaiSettingsInit() }catch(e){} renderFacility() });
  for(const el of body.querySelectorAll(".rold[data-oldref]")) getThumb(el.dataset.oldref).then(t=>{ if(t) el.style.backgroundImage=`url(${t})` });
  bindCards(body);
}
window.renderFacility=renderFacility;
/* ---------- 髮型・髮色(2026-12-29,使用者:「衣櫃要新增髮型、髮色讓我可以選擇變換,不要跟衣服綁死」) ----------
   和衣服分開選:每位成員各自的髮型、髮色,換什麼衣服都照這個;左邊先預覽她現在這套衣服,按「換上」才真的換。做圖在 hair.js */
let hMem=null, HPICK={}, hTok=0; const HPV={src:new Map(),out:new Map()};
const hairNow=mid=>{ const h=HAIR.get(mid); return {s:h?.s??"0",c:h?.c||""} }, hairPick=mid=>HPICK[mid]||hairNow(mid), hairSame=(a,b)=>a.s===b.s&&a.c===b.c;
const hairName=(mid,h)=>`${HAIR.STYLE[mid].find(x=>x[0]===h.s)?.[1]||"原本的髮型"}、${h.c?HAIR.COLOR[h.c][0]:"原本的髮色"}`;
/* 她現在穿的那套的原圖(還沒換髮型的);沒有就用基本立繪 */
async function hairSrc(mid){ let of=null; try{ of=outfitAt(mid,S.where?.[mid]||"living",S.slot) }catch(e){} const mm=ITEMS[of]?.members?.[slotOf(mid)], ref=mm?.sprites?.neutral, k=mid+"|"+(ref||""); if(HPV.src.has(k)) return HPV.src.get(k);
  const u=ref&&await getBlob(ref,true), r=u?{k,blob:await (await fetch(u)).blob(),from:mm.hs||"0",x:{pose:ITEMS[of].pose,bare:await window.hairBareGet(mm)},key:String(ref).slice(-24)}:{k:mid+"|",blob:await (await fetch(`assets/chara/${byId(mid).f}_neutral.webp`)).blob(),from:"0",x:{bare:mid==="ys"?await (await fetch("assets/hair/yeseul_b.webp")).blob():null},key:"base_neutral"}; HPV.src.clear(); HPV.src.set(r.k,r); return r }
async function hairPreview(){ const mid=hMem, h=hairPick(mid), t=++hTok, box=$("#hrPv"); if(!box) return; const im=box.querySelector("img"); box.classList.add("busy"); const live=()=>t===hTok&&im.isConnected;
  try{ const src=await hairSrc(mid); if(!live()) return; const k=[src.k,h.s,h.c].join("|"); let b=HPV.out.get(k); if(!b){ b=h.s===src.from&&!h.c?src.blob:await HAIR.preview(mid,h,src.blob,src.from,src.x); if(b){ HPV.out.set(k,b); if(HPV.out.size>12) HPV.out.delete(HPV.out.keys().next().value) } }
    if(!live()) return; if(!b){ box.querySelector("p").textContent="這台裝置沒辦法做預覽"; return }
    const u=URL.createObjectURL(b), n=new Image(); n.src=u; await n.decode(); if(!live()){ URL.revokeObjectURL(u); return } const was=im.src; im.src=u; if(was.startsWith("blob:")) URL.revokeObjectURL(was); im.hidden=false; box.classList.remove("busy"); const nt=$("#hrNote"); if(nt&&h.s!=="0"&&window.hairPlain(mid,h,src.from,src.x?.bare).s!==h.s&&!nt.dataset.k) { nt.dataset.k=1; nt.insertAdjacentHTML("beforeend","(現在這套衣服的頭髮是一起畫好的,只換髮色)") } }catch(e){ window.logErr?.("髮型預覽",e); if(live()) box.querySelector("p").textContent="預覽沒做出來,再點一次試試" } }
function hairTab(body){ const mid=hMem=hMem||(fMem!=="all"?fMem:M[0].id), m=byId(mid), styles=HAIR.STYLE[mid], pk=HAIR.PICKS[mid], cols=[...pk,...Object.keys(HAIR.COLOR).filter(c=>!pk.includes(c))], g=c=>{ const q=HAIR.COLOR[c].slice(1).map(v=>`rgb(${v})`); return `linear-gradient(135deg,${q[2]} 0 18%,${q[1]} 52%,${q[0]})` };
  body.innerHTML=`<div class="hrtop"><div class="fchips">${M.map(x=>`<button class="fchip${x.id===mid?" on":""}" data-hm="${x.id}" aria-pressed="${x.id===mid}" style="--mc:${x.c}">${x.n}</button>`).join("")}</div><p class="fnote" id="hrNote" aria-live="polite"></p><button class="fbtn" id="hrOrig">變回原本</button><button class="fbtn pri" id="hrOk">換上</button></div>
    <div class="hrdesk"><div class="hrpv busy" id="hrPv"><img alt="${m.n}換髮型的預覽" hidden><p role="status">正在換…</p></div>
    <div class="hrset"><h3 id="hrH1">髮型<button class="hrj" data-hj="hrH2">看髮色 ↓</button></h3><div class="hrs">${styles.map(([s,n])=>`<button data-hs="${s}"><i style="background-image:url(assets/hair/t_${m.f}_${s}.webp)"></i><span>${n}</span></button>`).join("")}</div>
      <h3 id="hrH2">髮色 <small>有 ★ 的是照她的樣子配的</small><button class="hrj" data-hj="hrH1">看髮型 ↑</button></h3><div class="hrc"><button data-hc=""><i style="background:url(assets/hair/t_${m.f}_0.webp) 50% 8%/420%"></i><span>原本</span></button>${cols.map(c=>`<button data-hc="${c}"><i style="background:${g(c)}">${pk.includes(c)?"<b>★</b>":""}</i><span>${HAIR.COLOR[c][0]}</span></button>`).join("")}</div></div></div>`;
  const mark=()=>{ const h=hairPick(mid), now=hairNow(mid), same=hairSame(h,now); body.querySelectorAll("[data-hs]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.hs===h.s))); body.querySelectorAll("[data-hc]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.hc===h.c)));
    $("#hrOk").disabled=same; $("#hrOrig").disabled=h.s==="0"&&!h.c; delete $("#hrNote").dataset.k; $("#hrNote").innerHTML=same?`現在:<b>${hairName(mid,now)}</b>`:`選了:<b>${hairName(mid,h)}</b>` };
  const pick=v=>{ HPICK[mid]={...hairPick(mid),...v}; mark(); hairPreview() };
  body.querySelectorAll("[data-hm]").forEach(b=>b.onclick=()=>{ hMem=b.dataset.hm; hairTab(body) }); body.querySelectorAll("[data-hs]").forEach(b=>b.onclick=()=>pick({s:b.dataset.hs})); body.querySelectorAll("[data-hc]").forEach(b=>b.onclick=()=>pick({c:b.dataset.hc}));
  $("#hrOrig").onclick=()=>pick({s:"0",c:""});
  body.querySelectorAll("[data-hj]").forEach(b=>b.onclick=()=>{ const h=$("#"+b.dataset.hj); body.scrollTo({top:body.scrollTop+h.getBoundingClientRect().top-$(".hrtop").getBoundingClientRect().bottom-6,behavior:"smooth"}) });   // 每人 20 種髮型以後,髮色在很下面(2027-01-02)
  $("#hrOk").onclick=async()=>{ const h=hairPick(mid); delete HPICK[mid]; const src=[...HPV.src.values()][0], b=src&&HPV.out.get([src.k,h.s,h.c].join("|")); await window.setHair(mid,h.s==="0"&&!h.c?{s:null,c:""}:{s:h.s,c:h.c},b&&src.k.startsWith(mid+"|")?{key:src.key+(src.x?.bare&&src.key!=="base_neutral"?"b":""),b}:null); toast2(`${m.n}換成${hairName(mid,h)}了`); if(body.isConnected&&fTab==="hair"&&hMem===mid) mark() };
  mark(); body.scrollTop=0; hairPreview() }
/* 重新生圖(2026-10-28):選品質(預設高)、可以寫一句修改附註(接在提示詞後面)、團體服可以全員一起重生 */
function regenPanel(code,slot,btn){ const lk=ITEMS[code]; if(!lk) return; const box=btn.closest(".dsp"); if(!box||box.querySelector(".rgp")) return;
  const slots=Object.keys(lk.members||{}).filter(s=>midOf(s)&&lk.members[s]?.outfit), group=lk.type==="group"&&slots.length>1;
  let q="high";
  const p=document.createElement("div"); p.className="rgp";
  const draw=()=>{ const n=group?slots.length:1;
    p.innerHTML=`<div class="fq rgq"><span>出圖品質</span>${qList().map(k=>`<button class="fbtn${q===k?" pri":""}" data-rq="${k}">${QN[k]}<small>${qTxt(k)}</small></button>`).join("")}</div>
      <textarea class="rgn" rows="2" maxlength="300" placeholder="修改附註(可以不寫),例如:裙子長一點、蕾絲更細緻、顏色再深一點"></textarea>
      <div class="frow"><button class="fbtn pri" data-rg="one">只重生 ${esc(byId(midOf(slot))?.n||"")}(約 US$${qCost(q).toFixed(2)})</button>${group?`<button class="fbtn" data-rg="all">全員重生 ${n} 張(約 US$${(qCost(q)*n).toFixed(2)})</button>`:""}<button class="fbtn ghost" data-rg="x">取消</button></div>`;
    p.querySelectorAll("[data-rq]").forEach(b=>b.onclick=()=>{ const t=p.querySelector(".rgn").value; q=b.dataset.rq; draw(); p.querySelector(".rgn").value=t });
    p.querySelectorAll("[data-rg]").forEach(b=>b.onclick=()=>{ const k=b.dataset.rg; if(k==="x"){ p.remove(); return }
      if(!oai().key){ toast2(OAI_ERR.no_key); return } const note=p.querySelector(".rgn").value.trim();
      const list=k==="all"?slots:[slot]; let added=0, busy=0;
      for(const s2 of list){ const id=jobId(code,s2); if(PENDING[id]){ busy++; continue } JOBS=JOBS.filter(j=>j.id!==id); JOBS.push({id,code,slot:s2,state:"wait",q,note}); added++ }
      if(added) runQueue();
      toast2(added?`已排進 ${added} 張(${QN[q]}品質)${busy?`;${busy} 張已經在待審`:""},好了會出現在設計工作台的待審`:"都已經在待審了"); p.remove(); btn.disabled=true; btn.textContent="生圖中…" }) };
  draw(); box.after(p) }
/* 只改一個地方(2026-12-23):圈出要改的位置,用現在這張圖去改;收到以後只把圈裡的部分貼回原圖,圈外不動。
   團體服只要改一個人的小地方時用這個,不用整張重生,換了生圖模型也不會和其他人不搭 */
const partPrompt=note=>`Edit only the small area (or areas) named in the request. Requested change: ${note}\nEverything else must stay exactly the same as in the attached image: the same person, face, hair, expression, body, pose, position, scale, framing, clothes, colors, art style, line work, lighting and background. Do not move, crop or resize anything. Hands must have five natural fingers.`;
const loadImg=u=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>no({code:"server",msg:"圖片讀不出來"}); i.src=u });
async function mergePart(cur,raw,p){ const [A,B]=await Promise.all([loadImg(cur),loadImg(raw)]), w=A.naturalWidth, h=A.naturalHeight, mk=()=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return c };
  const n=mk(), g=n.getContext("2d"); g.drawImage(B,0,0,w,h); g.globalCompositeOperation="destination-in";
  const K=mk(), k=K.getContext("2d");   // 可以圈好幾個圈(2026-12-23):先把每個圈畫在同一張遮罩上,再一起套用
  for(const c of p.cs||[p]){ const r=c.r*w, G=k.createRadialGradient(c.x*w,c.y*h,r*.82,c.x*w,c.y*h,r); G.addColorStop(0,"#000"); G.addColorStop(1,"rgba(0,0,0,0)"); k.fillStyle=G; k.fillRect(0,0,w,h) }
  g.drawImage(K,0,0);
  const o=mk(), x=o.getContext("2d"); x.drawImage(A,0,0); x.drawImage(n,0,0); const u=o.toDataURL("image/webp",.95); return u.startsWith("data:image/webp")?u:o.toDataURL("image/png") }
window.__mergePart=mergePart;   // 測試用
const GLOVE="Make the glove fingerless, cut off at the base of the fingers: all five fingers, especially the index fingertip, are bare skin with natural nails. Keep the same glove color, material and cuff.";
async function openPart(code,slot){ const lk=ITEMS[code], o=lk?.members?.[slot]; if(!o?.img) return; const u=await getBlob(o.img); if(!u){ toast2("這張圖還沒下載到這台裝置"); return }
  document.getElementById("rcmp")?.remove(); const el=document.createElement("div"); el.id="rcmp"; el.className="rcmp rpart"; let Ps=[], R=.13, glove=false; const m=byId(midOf(slot));
  el.innerHTML=`<div class="rcmp-head"><b>${esc(lk.name||code)}・<span style="color:${m?.c}">${m?.n||""}</span></b><small>點一下圖上要改的位置,可以圈好幾個</small><button class="fac-close" data-x>關閉</button></div>
    <div class="rpb"><div class="rpv"><div class="rpi"><img alt="" src="${u}"></div></div><div class="rpf">
      <div class="frow"><span>範圍</span>${[["小",.08],["中",.13],["大",.2]].map(([n,v])=>`<button class="fbtn${v===R?" pri":""}" data-r="${v}">${n}</button>`).join("")}<button class="fbtn ghost" data-clr disabled>清掉圈圈</button></div>
      <textarea maxlength="300" placeholder="要改成什麼樣子,例如:戒指拿掉、鞋帶改成黑色"></textarea>
      <div class="frow"><button class="fbtn" data-gl>手套改成露出手指</button></div>
      <p>再點一次圈的中間可以拿掉那個圈。圈外面會維持原本的圖。收下以前可以新舊對照,不滿意就捨棄。</p>
      <div class="frow"><button class="fbtn pri" data-go disabled>只改這裡(約 US$${qCost("high").toFixed(2)})</button></div></div></div>`;
  el.addEventListener("click",e=>e.stopPropagation());   // 底下卡片的下拉選單是看點的位置打開的(gpick.js),不要穿過去
  ($("#facility")||$("#stage")).appendChild(el); const box=el.querySelector(".rpi"), clr=el.querySelector("[data-clr]"), ta=el.querySelector("textarea"), go=el.querySelector("[data-go]");
  const upd=()=>{ go.disabled=!Ps.length||!ta.value.trim(); clr.disabled=!Ps.length; box.querySelectorAll("i").forEach(x=>x.remove()); const w=box.clientWidth, h=box.clientHeight;
    for(const P of Ps){ const i=document.createElement("i"); i.style.cssText=`left:${P.x*w}px;top:${P.y*h}px;width:${P.r*2*w}px;height:${P.r*2*w}px`; box.appendChild(i) } };
  box.onclick=e=>{ const b=box.getBoundingClientRect(), P={x:clamp((e.clientX-b.left)/b.width,0,1),y:clamp((e.clientY-b.top)/b.height,0,1),r:R};
    const hit=Ps.findIndex(c=>Math.hypot((c.x-P.x)*b.width,(c.y-P.y)*b.height)<c.r*b.width*.45); if(hit>=0) Ps.splice(hit,1); else if(Ps.length>=6){ toast2("最多圈 6 個地方"); return } else Ps.push(P); upd() };
  clr.onclick=()=>{ Ps=[]; upd() };
  el.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ R=+b.dataset.r; if(Ps.length) Ps[Ps.length-1].r=R; el.querySelectorAll("[data-r]").forEach(x=>x.classList.toggle("pri",x===b)); upd() });
  ta.oninput=()=>{ glove=false; upd() }; el.querySelector("[data-gl]").onclick=()=>{ ta.value=GLOVE; glove=true; upd() };
  el.querySelector("[data-x]").onclick=()=>el.remove();
  go.onclick=()=>{ if(!oai().key){ toast2(OAI_ERR.no_key); return } const id=jobId(code,slot); if(PENDING[id]){ toast2("這位已經有一張在待審,先收下或捨棄"); return } if(JOBS.some(j=>j.id===id&&j.state==="run")){ toast2("這位正在生圖"); return }
    JOBS=JOBS.filter(j=>j.id!==id); JOBS.push({id,code,slot,state:"wait",q:"high",note:ta.value.trim(),part:{cs:Ps},glove}); runQueue(); toast2("開始改了,好了會出現在設計工作台的待審"); el.remove() } }
/* 待審的新舊對照:左舊右新,點一下圖放大 2.4 倍(點的位置為中心),再點一下還原 */
async function openCompare(id){ const pv=PENDING[id]; if(!pv) return; const lk=ITEMS[pv.code], m=byId(midOf(pv.slot)), oldRef=lk?.members?.[pv.slot]?.img;
  document.getElementById("rcmp")?.remove();
  const el=document.createElement("div"); el.id="rcmp"; el.className="rcmp";
  el.innerHTML=`<div class="rcmp-head"><b>${esc(lk?.name||pv.code)}・<span style="color:${m?.c}">${m?.n||""}</span></b><small>點圖可以放大;左右滑動看細節</small><button class="fac-close" data-x>關閉</button></div>
    <div class="rcmp-body">${oldRef?`<figure><figcaption>原本的圖</figcaption><div class="rcmp-pic"><img alt="" data-old></div></figure>`:""}<figure><figcaption>新圖${pv.quality?`・${QN[pv.quality]||pv.quality}品質`:""}</figcaption><div class="rcmp-pic"><img alt="" src="${pv.img}"></div></figure></div>
    <div class="rcmp-foot">${pv.note?`<span>附註:${esc(pv.note)}</span>`:"<span></span>"}<div class="frow"><button class="fbtn pri" data-a="ok">收下</button><button class="fbtn" data-a="retry">重生</button><button class="fbtn ghost" data-a="no">捨棄</button></div></div>`;
  el.addEventListener("click",e=>e.stopPropagation());   // 底下卡片的下拉選單是看點的位置打開的(gpick.js),不要穿過去
  ($("#facility")||$("#stage")).appendChild(el);
  if(oldRef) getBlob(oldRef).then(u=>{ const im=el.querySelector("[data-old]"); if(im&&u) im.src=u });
  el.querySelector("[data-x]").onclick=()=>el.remove();
  el.querySelectorAll(".rcmp-pic").forEach(pic=>pic.onclick=e=>{ const im=pic.querySelector("img"); const z=pic.classList.toggle("z");
    if(z){ const r=pic.getBoundingClientRect(); im.style.transformOrigin=`${((e.clientX-r.left)/r.width*100).toFixed(1)}% ${((e.clientY-r.top)/r.height*100).toFixed(1)}%` }
    // 兩邊一起放大同一個位置,方便比對
    el.querySelectorAll(".rcmp-pic").forEach(o=>{ if(o!==pic){ o.classList.toggle("z",z); o.querySelector("img").style.transformOrigin=im.style.transformOrigin } }) });
  el.querySelectorAll("[data-a]").forEach(b=>b.onclick=async()=>{ const a=b.dataset.a; el.remove(); if(a==="ok"&&!BULK) approve(id); else if(a==="retry") retry(id); else if(a==="no") discard(id) }) }
async function openDetail(code,slot){
  const lk=ITEMS[code]; if(!lk) return; fDetail={code,slot};
  const slots=Object.keys(lk.members||{}).filter(s=>midOf(s)), o=lk.members[slot]||{}, m=byId(midOf(slot));
  const d=$("#facDetail");
  d.innerHTML=`<div class="dcard"><button class="fac-close dx" id="dClose">關閉</button><button class="fac-close dx2 mkonly" id="dEdit">編輯</button>
    <div class="dimg" id="dImg">${o.img?"":`<span class="wnone">${o.outfit?"這套還沒有圖":"沒有服裝描述"}</span>`}</div>
    <div class="dtext"><small><span class="mkonly">${esc(lk.code)}・</span>${lk.type==="group"?"團體服":"個人造型"}</small><h2>${esc(lk.name||"")}${favBtn(lk.code)}</h2>
      <p class="dtags">${esc(lk.occasion||"")}・${wSeasonText(lk.seasons)}・${poseOf(lk.pose)[1]}</p>
      <div class="fchips">${slots.map(s=>{const mm=byId(midOf(s));return `<button class="fchip${s===slot?" on":""}" data-ds="${s}" style="--mc:${mm.c}">${mm.n}${lk.members[s]?.img?"":" ・未生圖"}</button>`}).join("")}</div>
      ${dressBox(lk,slot)}
      ${lk.concept?`<p class="dcon">${esc(lk.concept)}</p>`:""}
      ${reps(lk).filter(c=>ITEMS[c]).length?`<p class="dcon drev mkonly">改版自「${reps(lk).filter(c=>ITEMS[c]).map(c=>esc(ITEMS[c].name||c)).join("、")}」:${lk.type==="group"?"全員":""}新圖都收下${wIsDaily(lk.occasion)?"、遊戲立繪處理好":""}之後,舊的那套會自動刪除(雲端一起)。</p>`:""}
      ${(()=>{ const by=wLooks().filter(x=>reps(x).includes(lk.code)); return by.length?`<p class="dcon drev mkonly">這套已經有改版「${by.map(x=>esc(x.name||x.code)).join("、")}」(${esc(readyNote(by[0]))}),改版完成後會自動刪除。</p>`:"" })()}
      ${o.redo?`<p class="dcon drev mkonly">這套改版了:新的描述還沒生圖,遊戲裡先穿舊版。到「設計工作台」按「全部開始生圖」;收下新圖後舊圖會保留,可以改回。</p>`:""}
      ${(()=>{ const n=genTodoList().filter(t=>t.code===lk.code).length; return n?`<div class="dsp mkonly"><b>還沒生圖</b> 這套還有 ${n} 張<button class="fbtn pri" id="dGenLook">先生這套(${n} 張)</button></div>`:"" })()}
      ${o.img?`<div class="dsp"><b class="mkonly">生圖模型</b> <span class="mkonly" id="dModel">${esc(o.model||"未記錄")}</span>
        <button class="fbtn mkonly" id="dRegen">重新生圖…</button><button class="fbtn mkonly" id="dPart">只改一個地方…</button>${o.sprites&&window.cameraOpen&&midOf(slot)?`<button class="fbtn" id="dCam">拍照</button>`:""}<button class="fbtn" id="dFull">全身照</button><button class="fbtn" id="dHalf">半身照</button>${o.prev?.img?`<button class="fbtn ghost mkonly" id="dRestore">改回舊圖${o.prev.model?`(${esc(o.prev.model)})`:""}</button>`:""}</div>`:""}
      ${(wCatOf(lk.occasion)==="song"||wCatOf(lk.occasion)==="photo")?`<p class="dalb"><b>專輯</b><select id="dAlbum">${albumOpts(lk.album)}</select></p>`:""}
      ${o.img?`<div class="dsp mkonly"><b>遊戲立繪</b> ${o.sprites?`<span class="ok">${wWear(lk.occasion)?"已處理,遊戲裡會依地點換穿":"已處理,過場與劇情會用到"}</span>`:`<span class="no">${wWear(lk.occasion)?"還沒處理":"還沒處理(按「處理成遊戲立繪」,或在衣櫃上方一次做)"}</span>`}
        <button class="fbtn" id="dProc">${o.sprites?"重新處理":"處理成遊戲立繪"}</button><div class="dspr" id="dSpr"></div></div>`:""}
      ${o.twist?`<p class="dcon"><b style="color:${m?.c}">${m?.n} 的小巧思</b> ${esc(o.twist)}</p>`:""}
      <details class="mkonly"><summary>服裝描述(英文)</summary><p class="dout">${esc(o.outfit||"")}</p></details></div></div>`;
  d.classList.remove("hide");
  $("#dClose").onclick=()=>d.classList.add("hide"); bindFav(d); $("#dEdit").onclick=()=>editLook(code); bindDress(code,slot);
  /* 2026-11-01(主體 2.0):只先生這一套。這套的待生圖排到佇列最前面(已經在排隊的也移上來),其他照舊排在後面,不會被一起開始 */
  const gl=$("#dGenLook"); if(gl) gl.onclick=()=>{ if(!oai().key){ toast2("先到設計工作台填好 OpenAI 金鑰"); return }
    const ids=genTodoList().filter(t=>t.code===code).map(t=>({id:jobId(t.code,t.slot),...t,state:"wait"}));
    const mine=ids.map(x=>{ const k=JOBS.findIndex(j=>j.id===x.id); if(k<0) return x; const j=JOBS[k]; if(j.state!=="wait"&&j.state!=="err") return null; JOBS.splice(k,1); j.state="wait"; return j }).filter(Boolean);
    const at=JOBS.findIndex(j=>j.state==="wait"); JOBS.splice(at<0?JOBS.length:at,0,...mine);
    toast2(mine.length?`「${ITEMS[code]?.name||code}」排到最前面:${mine.length} 張`:"這套已經在生圖了"); runQueue(); renderFacility() };
  const da=$("#dAlbum"); if(da) da.onchange=async()=>{ lk.album=da.value; lk.updatedAt=Date.now(); const ok=await saveDoc("items",lk); toast2(ok?"已改專輯並同步":"已改專輯(還沒同步)"); renderFacility() };
  d.querySelectorAll("[data-ds]").forEach(b=>b.onclick=()=>openDetail(code,b.dataset.ds));
  const pt=$("#dPart"); if(pt) pt.onclick=()=>openPart(code,slot);
  const rg=$("#dRegen"); if(rg) rg.onclick=()=>regenPanel(code,slot,rg);
  const fname=`完美女團_${lk.name||code}_${byId(midOf(slot))?.n||slot}`;
  // 全身照、半身照:在純圖檢視裡下載(存的就是畫面上看到的那張)
  const view=mode=>async()=>{ const src=await getBlob(o.img); if(src) openPhoto(src,fname,{title:`${lk.name||""}・${byId(midOf(slot))?.n||""}`,mode}) };
  const cm=$("#dCam"); if(cm) cm.onclick=()=>window.cameraOpen({id:midOf(slot),of:code});   // 穿這套拍一張(photo.js)
  const fb=$("#dFull"); if(fb) fb.onclick=view("full"); const hb=$("#dHalf"); if(hb) hb.onclick=view("half");
  const di=$("#dImg"); if(di&&o.img){ di.style.cursor="zoom-in"; di.onclick=view("full") }
  const rs=$("#dRestore"); if(rs) rs.onclick=async()=>{ if(!confirm("改回舊圖?現在的圖會變成「舊圖」,之後還能再換回來。")) return;
    const lk2=JSON.parse(JSON.stringify(ITEMS[code])), m2=lk2.members[slot], pv=m2.prev;
    lk2.members[slot]={...m2,img:pv.img,model:pv.model||"",sprites:pv.sprites||undefined,...(pv.outfit?{outfit:pv.outfit}:{}),iq:pv.iq,prev:{img:m2.img,model:m2.model||"",sprites:m2.sprites||null,outfit:m2.outfit||"",...(m2.iq?{iq:m2.iq}:{})}};
    if(!lk2.members[slot].sprites) delete lk2.members[slot].sprites; if(!lk2.members[slot].iq) delete lk2.members[slot].iq; lk2.updatedAt=Date.now();
    delete (window.DYN||{})[code+"@"+midOf(slot)]; await saveDoc("items",lk2); ensureWear(true); toast2("已改回舊圖"); openDetail(code,slot); renderFacility() };
  const pb=$("#dProc"); if(pb) pb.onclick=async()=>{ pb.disabled=true; pb.textContent="處理中…(約幾秒)";
    try{ await processSprites(code,slot); const rd=await checkReplaces(code,true); toast2("已重新去背並做好換臉層"+(rd?`;被這套取代的 ${rd} 套舊造型已刪除`:"")); if(ITEMS[code]) openDetail(code,slot) }catch(e){ toast2("處理失敗:"+(e.message||"")); pb.disabled=false; pb.textContent="再試一次" } };
  const box=$("#dSpr"); if(box&&o.sprites){ const mid=midOf(slot); window.needDyn&&needDyn(code,mid,true);
    const show=()=>{const d=window.DYN?.[code+"@"+mid], E=["neutral","smile","laugh","sad","angry","shy"], ok=E.filter(e=>d?.[e]); if(!box.isConnected) return; if(ok.length!==box.childElementCount) box.innerHTML=ok.map(e=>`<img src="${d[e]}" alt="">`).join(""); if(ok.length<E.length) setTimeout(show,400)}; show() }
  if(o.img){ const src=await getBlob(o.img); if(src&&fDetail?.code===code&&fDetail?.slot===slot){ $("#dImg").style.backgroundImage=`url(${src})`;
    if(!o.model&&$("#dModel")){ const im=new Image(); im.onload=()=>{const c=document.createElement("canvas");c.width=8;c.height=8;const x=c.getContext("2d");x.drawImage(im,0,0,8,8);const a=x.getImageData(0,0,1,1).data[3];
      $("#dModel").textContent=a<20?"gpt-image-1.5(舊版透明背景)":"未記錄"}; im.src=src } } }
}

/* ---------- 匯出造型清單(2026-10-26):給「服裝批次設計」對話比對用,避免設計出重複或相近的造型 ----------
   匯出衣櫃全部造型(不管目前的篩選):代號、名稱、給誰、場合、季節、姿勢、概念、共用設計語彙、標籤、五軸,以及每位成員的 outfit 原文、巧思、
   有沒有圖、生圖模型、是否已做成遊戲立繪、有沒有保留舊圖。成員一律用代號 ys/tr/hy/he/hr(跟匯入格式相同)。
   網頁版下載 JSON 檔;APK 不能下載檔案,改成複製到剪貼簿(可以直接貼到對話裡)。 */
function lookListJSON(){
  const occI=o=>{ const i=W_OCC.indexOf(o==="日常"?"日常・外出":o); return i<0?99:i };
  const list=wLooks().slice().sort((a,b)=>occI(a.occasion)-occI(b.occasion)||String(a.code).localeCompare(String(b.code)));
  const items=list.map(l=>{ const ms={};
    for(const [slot,o] of Object.entries(l.members||{})){ const mid=midOf(slot)||slot;
      ms[mid]={outfit:o?.outfit||"",twist:o?.twist||"",img:!!o?.img,model:o?.img?(o.model||""):"",sprite:!!o?.sprites,prev:!!o?.prev?.img,pending:!!PENDING[jobId(l.code,slot)]} }
    return {code:l.code,name:l.name||"",type:l.type||"solo",target:l.target?(midOf(l.target)||l.target):"",occasion:l.occasion||"",album:l.album?(albumShort(l.album)||l.album):"",
      seasons:Array.isArray(l.seasons)?l.seasons:[],pose:l.pose||"stand",concept:l.concept||"",base:l.base||"",tags:Array.isArray(l.tags)?l.tags:[],
      attrs:l.attrs||{},source:l.source||"",replaces:reps(l),updated:l.updatedAt?new Date(l.updatedAt).toISOString().slice(0,10):"",members:ms} });
  const by={}; for(const it of items) by[it.occasion]=(by[it.occasion]||0)+1;
  return {app:"kpop-clothes-list",ver:1,game:"完美女團",exportedAt:new Date().toISOString(),count:items.length,byOccasion:by,
    note:"完美女團造型室的衣櫃清單(依場合排序)。members 用成員代號:ys 藝瑟、tr 泰梨、hy 日和、he 夏恩、hr 河嵐。img=已收下的圖,pending=有一張生好、還在待審的圖(2026-11-25 起),model=生圖模型,sprite=已做成遊戲立繪(日常類才有),prev=有保留的舊圖。album=專輯(空白=不綁專輯)。",items} }
/* 2026-11-30(第十個大腦):打歌服立繪一鍵處理。打歌、舞台、演唱會、頒獎的造型,已經收下圖、還沒做成遊戲立繪(也沒有待審的新圖)的成員,一次做完;
   做好之後簽售會、待機室、舞台預覽就穿得到。每位約十幾秒,中途可以關掉造型室(做到一半的會留著,下次從沒做的繼續) */
/* 2026-12-25:綜藝和寫真也算進來(綜藝錄影、雜誌拍攝、出道概念照要有立繪才穿得到)。不做的:月份牌(使用者 11/25 決定維持寫真)、水炸彈夜光水晶(泳裝風的宣傳照) */
const SPR_SKIP=new Set(["LOOK-B261111-01","LOOK-B261031C-02"]);
const sprQueue=()=>wLooks().filter(l=>/打歌|舞台|演唱|頒獎|綜藝|寫真|機場/.test(l.occasion||"")&&!SPR_SKIP.has(l.code)).flatMap(l=>Object.entries(l.members||{}).filter(([s,o])=>o?.img&&!o?.sprites&&!PENDING[jobId(l.code,s)]).map(([s])=>({code:l.code,slot:s,name:l.name||l.code})));
window.sprQueue=sprQueue;
let SPR_BUSY=false;
async function sprAll(){ if(SPR_BUSY||!window.processSprites) return; const Q=sprQueue(); if(!Q.length){ toast2("都做好立繪了"); return }
  const nm=[...new Set(Q.map(x=>x.name))]; if(!confirm(`把 ${nm.length} 套造型(${nm.slice(0,4).join("、")}${nm.length>4?"…":""})共 ${Q.length} 位做成遊戲立繪?每位約十幾秒,做的時候請留在這個畫面。`)) return;
  SPR_BUSY=true; let ok=0; const b=()=>$("#fSprAll");
  try{ for(const [i,x] of Q.entries()){ if(b()){ b().disabled=true; b().textContent=`立繪處理中 ${i+1}/${Q.length}…` } try{ await processSprites(x.code,x.slot); ok++ }catch(e){ window.logErr?.("打歌服做立繪",e) } } }
  finally{ SPR_BUSY=false }
  toast2(ok===Q.length?`${ok} 位的立繪做好了`:`做好 ${ok} 位,${Q.length-ok} 位沒成功(可以在那套造型的卡片再試)`); renderFacility() }
async function exportLooks(){
  const o=lookListJSON(); if(!o.count){ toast2("衣櫃裡還沒有造型"); return }
  const txt=JSON.stringify(o,null,1), d=new Date(), name=`完美女團_造型清單_${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}.json`;
  if(isNative){ toast2(await copyText(txt)?`已複製 ${o.count} 套造型的清單,可以直接貼到服裝對話`:"複製失敗:請改用網頁版的「匯出造型清單」"); return }
  const u=URL.createObjectURL(new Blob([txt],{type:"application/json"})), a=document.createElement("a");
  a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000);
  toast2(`已匯出 ${o.count} 套造型的清單(${name})`) }

/* ---------- 選單:AI 生圖設定 ---------- */
function oaiSettingsInit(){
  const box=$("#oaiBox"); if(!box) return; const o=oai();
  $("#oaiKey").value=o.key?"•••••••• 已設定":"";
  // 出圖品質:三顆按鈕,點了立刻生效(以前是下拉選單,看不出能選)
  document.querySelectorAll("#oaiQSeg [data-q]").forEach(b=>{ const on=b.dataset.q===(o.quality||"medium"); b.setAttribute("aria-checked",on); b.classList.toggle("pri",on);
    b.onclick=()=>{ setOai({quality:b.dataset.q}); oaiSettingsInit(); toast2(`出圖品質:${QN[b.dataset.q]}`); if(document.querySelector(".fdesk")) renderFacility() } });
  document.querySelectorAll("#oaiMSeg [data-m]").forEach(b=>{ const on=b.dataset.m===o.model; b.setAttribute("aria-checked",on); b.classList.toggle("pri",on);
    b.onclick=()=>{ setOai({model:b.dataset.m}); oaiSettingsInit(); toast2(`生圖模型:${OAI_MODELS[b.dataset.m]}`); if(document.querySelector(".fdesk")) renderFacility() } });
  { const cs=$("#oaiCxSel"); if(cs){ cs.value=o.cx||""; cs.disabled=!is26(o.model); cs.onchange=()=>{ setOai({cx:cs.value}); try{ localStorage.removeItem(NOCX_K) }catch(e){} toast2(cs.value?`規劃程度:${cs.value}(試用,之後生的圖)`:"規劃程度:不指定(2.6 預設 high)") } } }
  { const xb=document.querySelector('#oaiQSeg [data-q="xhigh"]'); if(xb) xb.hidden=!is26(o.model); if(!is26(o.model)&&o.quality==="xhigh") setOai({quality:"high"}) }
  { const bs=$("#oaiBgSel"); if(bs){ bs.value=o.bg==="transparent"?"transparent":"gray"; bs.disabled=!is26(o.model); bs.onchange=()=>{ setOai({bg:bs.value}); toast2(bs.value==="transparent"?"透明背景(試用):2.6 直接輸出透明背景,不用再去背":"背景:淺灰底(照舊)") } } }
  { const n=$("#oaiModelNote"); if(n){ const left=Math.ceil((G2_END-Date.now())/864e5); n.textContent=o.model==="gpt-image-2"?(left>0?`gpt-image-2 還能用 ${left} 天(2027/02/10 停用)。建議先用 2.6 Sunburst 生一兩套試試,滿意再換。`:"gpt-image-2 已經停用,請改選 GPT Image 2.6。"):is26(o.model)?"GPT Image 2.6:Sunburst 細節最好、連續修改最一致;Flare 比較快。費用依 OpenAI 計價,下面的每張價格只是估算。":"" } }
  $("#oaiKey").onfocus=e=>{ if(e.target.value.startsWith("•")) e.target.value="" };
  $("#oaiSave").onclick=()=>{ const k=$("#oaiKey").value.trim(); const patch={quality:oai().quality||"medium"};
    if(k&&!k.startsWith("•")){ if(!/^sk-/.test(k)){toast2("OpenAI 金鑰通常是 sk- 開頭,請再確認");return} patch.key=k }
    setOai(patch); oaiSettingsInit(); toast2("AI 生圖設定已儲存") };
  $("#oaiClear").onclick=()=>{ const x=oai(); delete x.key; localStorage.setItem(OAI_KEY,JSON.stringify(x)); oaiSettingsInit(); toast2("已清除 OpenAI 金鑰") };
}
$("#menuBtn").addEventListener("click",oaiSettingsInit);

/* ---------- 啟動 ---------- */
(async()=>{ for(let i=0;i<40&&!IDB.db;i++) await new Promise(r=>setTimeout(r,100)); PENDING=await IDB.get("pending")||{}; await takeImport() })();
