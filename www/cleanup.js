"use strict";
/* 清掉沒在用的舊圖(2026-12-26):雲端用量 → 檢查 → 備份 → 刪除
   換掉或刪掉的造型,舊圖有時會留在雲端,佔掉免費的 1 GiB。
   ① 檢查(game.js 的 unusedScan)列出沒在用的,三天內才上傳的不算(可能正在做立繪,造型還沒存好)。
   ② 備份:一張張讀下來,確認內容跟編號相符(編號就是內容的 SHA-256),包成 ZIP 寫進使用者選的資料夾,
      寫完再讀回來比對每一張,對了才記成「已備份」。
   ③ 刪除:只刪已備份的。刪之前重新讀雲端的造型、成員設定、存檔,連同這台的存檔備份、待審、待上傳一起比對,現在有人用的就跳過。
   兩步都可以停,再按會接著做。只有電腦版的 Chrome、Edge 能寫進資料夾。 */
(()=>{
const LIST="blobUnusedList", BAK="blobBackup", ZIP_MAX=24e6;   // 一包 24 MB 以內(備份資料夾的規則)
let BUSY="", STOP=false, NOTE="";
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
async function act(kind,fn){ if(BUSY) return; if(!syAuth()||!syCfg()){ toast2("要先登入雲端同步"); return } BUSY=kind; STOP=false; NOTE=""; paint();
  const prog=(i,n)=>{ const e=$("#oldMsg"); if(e) e.textContent=`${kind}中 ${N(i)}/${N(n)}…可以隨時停下來` };
  try{ NOTE=await fn(prog) }catch(e){ logErr(kind,e); NOTE=`${kind}沒做完:${/[\u4e00-\u9fff]/.test(e?.code||"")?e.code:syMsg(e)}。已經做好的會保留,再按一次會接著做。` }
  BUSY=""; toast2(NOTE.length>58?NOTE.slice(0,56)+"…":NOTE); renderUse() }
const paint=()=>{ for(const id of ["#oldBak","#oldDel","#unusedGo"]){ const b=$(id); if(b) b.disabled=!!BUSY } $("#oldStop")?.classList.toggle("hidden",!BUSY) };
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
