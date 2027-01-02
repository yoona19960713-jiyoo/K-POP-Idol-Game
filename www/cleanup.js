"use strict";
/* 清掉沒在用的舊圖(2026-12-26):雲端用量 → 檢查 → 備份 → 刪除
   換掉或刪掉的造型,舊圖有時會留在雲端,佔掉免費的 1 GiB。
   ① 檢查(game.js 的 unusedScan)列出沒在用的,三天內才上傳的不算(可能正在做立繪,造型還沒存好)。
   ② 備份:一張張讀下來,確認內容跟編號相符(編號就是內容的 SHA-256),包成 ZIP 寫進使用者選的資料夾,
      寫完再讀回來比對每一張,對了才記成「已備份」。
   ③ 刪除:只刪已備份的。刪之前重新讀雲端的造型、成員設定、存檔,連同這台的存檔備份、待審、待上傳一起比對,現在有人用的就跳過。
   ④ 移出(2027-01-02,使用者同意的存放方式):新衣服的圖在圖庫核對過、電腦也有備份之後,就不再留在遊戲雲端,雲端才不會跟著衣服變大。
      哪些可以移出看圖庫每一站的 safe.txt(tools/safe.py 核對過才加,只會往後加)。照順序一張張來:先從圖庫網頁把圖讀回來、內容跟編號相符,才刪雲端那張。
      做到第幾張記在雲端的 meta/galsafe,別台裝置算用量時就知道哪些已經不在雲端。
   兩步都可以停,再按會接著做。只有電腦版的 Chrome、Edge 能寫進資料夾。 */
(()=>{
const LIST="blobUnusedList", BAK="blobBackup", ZIP_MAX=24e6;   // 一包 24 MB 以內(備份資料夾的規則)
let BUSY="", STOP=false, NOTE="", NOTE2="";   // NOTE2:移出的結果
const N=x=>Number(x||0).toLocaleString("zh-TW");
const quota=e=>e?.status===429||/RESOURCE_EXHAUSTED|quota/i.test(String(e?.code||"")+String(e?.st||""));
const EXT={"image/webp":"webp","image/png":"png","image/jpeg":"jpg"};
const b64=s=>{ const t=atob(s), u=new Uint8Array(t.length); for(let i=0;i<t.length;i++) u[i]=t.charCodeAt(i); return u };
const hex=async u=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",u))].map(x=>x.toString(16).padStart(2,"0")).join("");
/* 一張圖 → ZIP 裡的檔案。一般的圖存成看得到的圖檔;別的內容原封不動存成文字 */
function fileOf(h,s){ const m=/^data:([^;,]+);base64,/.exec(s); if(m&&EXT[m[1]]) try{ return {name:`${h}.${EXT[m[1]]}`,data:b64(s.slice(m[0].length))} }catch(e){}
  return {name:`${h}.txt`,data:new TextEncoder().encode(s)} }
async function writeZip(dir,name,files){ const blob=window.makeZip(files), fh=await dir.getFileHandle(name,{create:true}), w=await fh.createWritable(); await w.write(blob); await w.close();
  /* 讀回來比對:我們的 ZIP 不壓縮,每個檔的內容照順序接在 30 位元組的檔頭和檔名後面 */
  const back=new Uint8Array(await (await fh.getFile()).arrayBuffer()), enc=new TextEncoder(); let off=0;
  for(const f of files){ off+=30+enc.encode(f.name).length; const got=back.subarray(off,off+f.data.length); if(got.length!==f.data.length||await hex(got)!==await hex(f.data)) throw {code:"備份檔讀回來不一樣,請換一個資料夾再試"}; off+=f.data.length } }
const freeName=async(dir,base,i)=>{ for(;;i++){ const name=`${base}_${String(i).padStart(2,"0")}.zip`; try{ await dir.getFileHandle(name) }catch(e){ if(e?.name!=="NotFoundError") throw e; return {name,i} } } };
async function backup(dir,prog){ const list=await IDB.get(LIST)||[], done=await IDB.get(BAK)||{}, todo=list.filter(x=>!done[x.h]), R={ok:0,bad:0,packs:0};
  const base=`完美女團_雲端舊圖_${new Date().toLocaleDateString("en-CA").replace(/-/g,"")}`; let files=[], meta=[], size=0, no=1;
  const flush=async()=>{ if(!files.length) return; const f=await freeName(dir,base,no); no=f.i+1; await writeZip(dir,f.name,files);
    for(const [h,b] of meta) done[h]=b; if(await IDB.set(BAK,done)===false) throw {code:"這台裝置存不下備份紀錄"}; R.ok+=meta.length; R.packs++; files=[]; meta=[]; size=0 };
  for(let i=0;i<todo.length&&!STOP;i+=6){ const got=await Promise.all(todo.slice(i,i+6).map(async x=>[x,await blobCloudGet(x.h,x.old)]));
    for(const [x,s] of got){ if(!s||await wHash(s)!==x.h){ R.bad++; continue }   // 缺塊或內容對不上:不備份,也就不會刪
      const f=fileOf(x.h,s); if(size&&size+f.data.length>ZIP_MAX) await flush(); files.push(f); meta.push([x.h,Math.round(s.length*(x.old?1:.75))]); size+=f.data.length }
    prog(Math.min(i+6,todo.length),todo.length) }
  await flush(); return R }
/* 現在有人用的圖:重新讀雲端的造型、成員設定、存檔,加上這台的。since:只讀這之後改過的造型(整個衣櫃讀一次要四百多次) */
async function usedNow(since=0){ const rows=await syQuery("items",since), ms=await syGet("meta/state"), gs=await syGet("game/state");
  return refsOf([rows,ms,gs,Object.values(ITEMS),WMETA,S,...await Promise.all(["wmetaRaw","pending","outbox","saveBackups"].map(k=>IDB.get(k)))]) }
async function wipe(prog){ const bak=await IDB.get(BAK)||{}; let list=await IDB.get(LIST)||[]; const todo=list.filter(x=>bak[x.h]), R={n:0,bytes:0,kept:0,quota:false}, gone=new Set();
  const t=async()=>({method:"DELETE",headers:{Authorization:"Bearer "+await syToken()}}), up=new Set(await IDB.get("blobsUp")||[]), v2=new Set(await IDB.get("blobsV2")||[]);
  const keep=async()=>{ list=list.filter(x=>!gone.has(x.h)); await IDB.set(LIST,list); await IDB.set("blobsUp",[...up]); await IDB.set("blobsV2",[...v2]);
    const u=await IDB.get("blobUnused"); if(u) await IDB.set("blobUnused",{...u,n:list.length,all:u.all-gone.size,bytes:list.reduce((a,x)=>a+(bak[x.h]??x.b)+300,0)}); gone.clear() };
  let used=null, seen=0;
  try{ for(let i=0;i<todo.length&&!STOP;i+=6){ if(i%300===0){ const at=Date.now()-3600000, u=await usedNow(seen); seen=at; used=new Set([...(used||[]),...u]); if(!used.size) throw {code:"讀不到衣櫃,先不刪"} }
      await Promise.all(todo.slice(i,i+6).map(async x=>{ if(used.has(x.h)||refsOf(Object.values(ITEMS)).has(x.h)){ R.kept++; return }
        /* 第一塊最後刪:中途斷掉的話,下次檢查還看得到這張 */
        const ids=[...x.ids].sort((a,b)=>(a===x.h||a===x.h+"-0")-(b===x.h||b===x.h+"-0"));
        for(const id of ids) try{ await syJSON(`${syBase()}/blobs/${id}`,await t()) }catch(e){ if(e?.status!==404) throw e }
        up.delete(x.h); v2.delete(x.h); await IDB.del("blob:"+x.h); await IDB.del("thumb2:"+x.h); gone.add(x.h); R.n++; R.bytes+=bak[x.h] }));
      prog(Math.min(i+6,todo.length),todo.length); if(gone.size>=120) await keep() } }
  catch(e){ if(!quota(e)) throw e; R.quota=true }
  finally{ await keep() }
  return R }
async function act(kind,fn){ if(BUSY) return; if(!syAuth()||!syCfg()){ toast2("要先登入雲端同步"); return } BUSY=kind; STOP=false; NOTE=NOTE2=""; paint(); let say;
  const prog=(i,n)=>{ const e=$(kind==="移出"?"#gmMsg":"#oldMsg"); if(e) e.textContent=`${kind}中 ${N(i)}/${N(n)}…可以隨時停下來` };
  try{ say=await fn(prog) }catch(e){ logErr(kind,e); say=`${kind}沒做完:${/[\u4e00-\u9fff]/.test(e?.code||"")?e.code:syMsg(e)}。已經做好的會保留,再按一次會接著做。` }
  BUSY=""; if(kind==="移出") NOTE2=say; else NOTE=say; toast2(say.length>58?say.slice(0,56)+"…":say); renderUse() }
const paint=()=>{ for(const id of ["#oldBak","#oldDel","#unusedGo","#gmGo"]){ const b=$(id); if(b) b.disabled=!!BUSY } $("#oldStop")?.classList.toggle("hidden",!BUSY||BUSY==="移出"); $("#gmStop")?.classList.toggle("hidden",BUSY!=="移出") };
/* ---------- ④ 移出:圖庫收好的圖不再留在雲端 ---------- */
const GM="kpopGame.galSafe", DAY_MAX=15000;   // 一天最多刪 1.5 萬次(免費 2 萬,留一些給平常同步)
const lines=t=>String(t||"").split("\n").map(x=>x.trim()).filter(x=>/^[0-9a-f]{32}$/.test(x));
async function doneMap(force){ let c={}; try{ c=JSON.parse(localStorage.getItem(GM)||"{}") }catch(e){} const day=new Date().toDateString(); if(!force&&c.day===day) return c.n||{};
  if(!syAuth()||!syCfg()) return c.n||{}; try{ const d=await syGet("meta/galsafe"); c={day,n:JSON.parse(d?.fields?.n?.stringValue||"{}")}; localStorage.setItem(GM,JSON.stringify(c)) }catch(e){ if(force) throw e } return c.n||{} }
async function doneSave(n){ localStorage.setItem(GM,JSON.stringify({day:new Date().toDateString(),n})); await syPatchPath("meta/galsafe",{n:{stringValue:JSON.stringify(n)},at:{integerValue:String(Date.now())}}) }
/* 已經不在雲端的圖(算用量用) */
window.galGone=async()=>{ const n=await doneMap(), s=new Set(); for(const site in n) if(n[site]) for(const h of lines((await galText(site,"safe.txt"))[0]).slice(0,n[site])) s.add(h); return s };
async function galLeft(){ const n=await doneMap(); let k=0; for(const site of galSites((await galText(GAL_ONE,"sites.txt"))[0])) k+=Math.max(0,lines((await galText(site,"safe.txt"))[0]).length-(n[site]||0)); return k }
async function moveOut(prog){ const n={...await doneMap(true)}, R={n:0,bytes:0,quota:false}, off={code:"圖庫現在連不上,先不動雲端的圖"}, all2=await blobV2All(), v2=await blobV2Set(); let dirty=0;
  const st=await galText(GAL_ONE,"sites.txt",true); if(st===null) throw off; const jobs=[];
  for(const site of galSites(st)){ const [t,ix]=await Promise.all([galText(site,"safe.txt",true),galText(site,"index.txt",true)]); if(t===null||ix===null) throw off; jobs.push([site,lines(t),new Map(ix.split("\n").map(l=>l.trim().split(" ")))]) }
  const tot=jobs.reduce((a,[s,L])=>a+Math.max(0,L.length-(n[s]||0)),0), t=async()=>({method:"DELETE",headers:{Authorization:"Bearer "+await syToken()}});
  const check=async(h,x,site)=>{ if(!GAL_MIME[x]) throw {code:"圖庫的清單對不起來,先停下來"}; const get=()=>galPic(galURL(site,`b/${h.slice(0,2)}/${h}.${x}`),h,x,{cache:"no-store"});
    let s; try{ s=await get() }catch(e){ await new Promise(r=>setTimeout(r,1500)); try{ s=await get() }catch(e2){ throw {code:"有一張圖從圖庫讀不回來,先停下來,雲端那張還在"} } }
    return s.length-s.indexOf(",")-1 };
  const drop=async(h,len)=>{   // 先刪後面的塊、第一塊最後刪;中途斷掉再按一次會從同一組開始
    if(all2||v2.has(h)){ for(let i=Math.ceil(len/1280000)-1;i>=0;i--) try{ await syJSON(`${syBase()}/blobs/${h}${i?"-b"+i:""}`,await t()) }catch(e){ if(e?.status!==404) throw e } } else await blobCloudDel(h);
    return len*.75 };
  try{ for(const [site,L,ix] of jobs){ for(let i=n[site]||0;i<L.length&&!STOP&&!R.quota;i+=6){ if((window.syOps?.().x||0)>=DAY_MAX){ R.quota=true; break }
      const g=L.slice(i,i+6), len=await Promise.all(g.map(h=>check(h,ix.get(h),site))), b=await Promise.all(g.map((h,k)=>drop(h,len[k])));   /* 一組全部核對過才開始刪 */ n[site]=i+g.length; R.n+=g.length; R.bytes+=b.reduce((a,x)=>a+x,0); dirty+=g.length; prog(R.n,tot); if(dirty>=120){ dirty=0; await doneSave(n) } } } }
  catch(e){ if(!quota(e)) throw e; R.quota=true }
  finally{ if(dirty) await doneSave(n).catch(e=>logErr("移出",e)) }
  R.left=tot-R.n; return R }
window.galMove={ run:moveOut,
  async html(){ const k=await galLeft(); if(!k&&!NOTE2) return ""; return `<div class="useact"><p class="hint">${k?`圖庫已經收好、電腦也有備份的新衣服圖有 ${N(k)} 張,還留在遊戲雲端。移出後衣服看起來不變,雲端空間會空出來。每一張都會先從圖庫讀回來核對。`:"圖庫收好的新衣服圖都移出遊戲雲端了。"}</p>
      <div class="row">${k?`<button class="b" id="gmGo">移出遊戲雲端(${N(k)} 張)</button>`:""}<button class="b hidden" id="gmStop">停下來</button></div><p class="hint" id="gmMsg">${esc(NOTE2)}</p></div>` },
  bind(){ paint(); const g=$("#gmGo"), st=$("#gmStop");
    if(g) g.onclick=()=>{ if(!confirm("把圖庫已經收好的圖從遊戲雲端刪掉?\n圖庫和電腦備份都還在,衣服照常能穿。")) return;
      act("移出",async p=>{ const r=await moveOut(p); return r.quota?`今天先做到這裡:移出 ${N(r.n)} 張,省約 ${fmtB(r.bytes)}。明天再按一次會接著做。`:`移出${STOP?"停下了":"完成"}:${N(r.n)} 張,省約 ${fmtB(r.bytes)}。` }) };
    if(st) st.onclick=()=>{ STOP=true; st.disabled=true } } };
window.oldPics={
  async html(){ const list=await IDB.get(LIST)||[]; if(!list.length) return NOTE?`<div class="useact"><p class="hint" id="oldMsg">${esc(NOTE)}</p></div>`:"";
    const bak=await IDB.get(BAK)||{}, ok=list.filter(x=>bak[x.h]), left=list.length-ok.length, can=!isNative&&!!window.showDirectoryPicker, b=ok.reduce((a,x)=>a+bak[x.h],0);
    return `<div class="useact"><p class="hint">清掉舊圖分兩步:先備份到電腦的資料夾,再刪雲端的。只刪備份過、而且現在沒有造型在用的。${can?"":"備份要在電腦版的 Chrome 或 Edge 做。"}${ok.length?`已備份 ${N(ok.length)} 張(${fmtB(b)}),還有 ${N(left)} 張沒備份。`:""}</p>
      <div class="row">${left&&can?`<button class="b${ok.length?"":" pri"}" id="oldBak">備份舊圖(${N(left)} 張)</button>`:""}${ok.length?`<button class="b" id="oldDel">刪除已備份的舊圖(${N(ok.length)} 張)</button>`:""}<button class="b hidden" id="oldStop">停下來</button></div>
      <p class="hint" id="oldMsg">${esc(NOTE)}</p></div>` },
  bind(){ paint(); const bk=$("#oldBak"), dl=$("#oldDel"), st=$("#oldStop");
    if(bk) bk.onclick=async()=>{ let dir; try{ dir=await window.showDirectoryPicker({mode:"readwrite",id:"oldpics"}) }catch(e){ if(e?.name!=="AbortError") toast2("這個資料夾不能寫入,請換一個"); return }
      act("備份",async p=>{ const r=await backup(dir,p); return `備份${STOP?"停下了":"完成"}:${N(r.ok)} 張、${r.packs} 包,寫進資料夾後都讀回來比對過${r.bad?`;${N(r.bad)} 張在雲端已經不完整,沒有備份,也不會刪`:""}。` }) };
    if(dl) dl.onclick=async()=>{ const list=await IDB.get(LIST)||[], bak=await IDB.get(BAK)||{}, n=list.filter(x=>bak[x.h]).length;
      if(!confirm(`從雲端永久刪除 ${N(n)} 張已備份的舊圖?\n刪掉之後只剩電腦上的備份。正在做立繪的話,請先等它做完。`)) return;
      act("刪除",async p=>{ const r=await wipe(p); return r.quota?`今天的雲端刪除額度用完了:先刪了 ${N(r.n)} 張,省約 ${fmtB(r.bytes)}。明天再按一次會接著做。`:`刪除${STOP?"停下了":"完成"}:${N(r.n)} 張,省約 ${fmtB(r.bytes)}${r.kept?`;${r.kept} 張現在有造型在用,留著`:""}。` }) };
    if(st) st.onclick=()=>{ STOP=true; st.disabled=true } } };
})();
