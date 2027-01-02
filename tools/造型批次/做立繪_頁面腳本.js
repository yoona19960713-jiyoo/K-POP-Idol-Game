/* 在使用者電腦的瀏覽器裡一次做很多立繪(Claude 代操作時用,不會放進遊戲)。
   用法:開遊戲停在標題畫面,執行這個檔案 → 按左上角「保持全速」一次(播放聽不到的聲音,瀏覽器才不會把分頁降速)
   → __gpuOn() 載入顯示卡版的去背,__cmp.s 變「完」而且 max 很小才呼叫 __useGpu() → __run(300)。看進度 __st(),停 __stop=true。
   先做這批新衣服(收下待審的圖+做立繪),再重做有耳環、髮飾而立繪版本還不到 12 的舊衣服;中斷了重跑會接著做。
   2026-12-26 量的:Intel 內建顯示卡 2 秒、CPU 18 秒,遮罩最大差 0.000005。
   2027-01-02 第二批 95 張用這個:收下+立繪每張 12~30 秒,不用再把原圖拿到雲端算遮罩(雲端去背.js 可以不用了)。
   可以直接從 GitHub 載入:(0,eval)(await (await fetch(raw 網址)).text());每批改 NEW 的代號。 */
(()=>{
const NEW=/^LOOK-B270102[CD]-/, sl=t=>new Promise(r=>setTimeout(r,t));
const R=/earring|ear cuff|ear stud|hairpin|hair pin|hair clip|barrette|tiara|crown|headband|headpiece|hair ornament|hair ribbon|hair bow|binyeo|kanzashi|circlet|diadem|hoop|耳環|耳骨|耳扣|髮簪|髮夾|髮飾|皇冠|頭飾|髮帶|蝴蝶結/i;
const txt=o=>JSON.stringify(o,(k,v)=>/^(img|iq|sprites|faces|prev|thumb)$/.test(k)||typeof v==="string"&&/^(blob|data):/.test(v)?undefined:v);
window.__skip=[]; window.__log=[]; window.__cur=null; window.__stop=false; window.__busy=false; window.__rt=[];
window.__nw=()=>{ const L=[]; for(const l of Object.values(ITEMS)) if(l&&!l.deleted&&NEW.test(l.code||"")) for(const [s,o] of Object.entries(l.members||{})) if(WMEM[s]&&o?.img&&!o.sprites) L.push([l.code,s,0]);
  for(const id of Object.keys(PENDING).sort()) if(NEW.test(PENDING[id].code)) L.push([PENDING[id].code,PENDING[id].slot,id]); return L };
/* 指定要重做的:__redo=["LOOK-B261226E-07@m3",…](已經是現在這一版立繪的會跳過) */
window.__redo=null;
window.__old=()=>{ if(window.__redo) return __redo.map(k=>[...k.split("@"),0]).filter(([c,s])=>ITEMS[c]?.members[s]?.img&&(ITEMS[c].members[s].spriteV||0)<window.SPRITE_V);
  const L=[]; for(const l of Object.values(ITEMS)){ if(!l||l.deleted||l.kind&&l.kind!=="look") continue; const b=txt({...l,members:undefined});
  for(const [s,o] of Object.entries(l.members||{})){ if(!WMEM[s]||!o?.img||!o.sprites||(o.spriteV||0)>=12) continue; if(R.test(b)||R.test(txt(o))) L.push([l.code,s,0]) } }
  const p=c=>/^LOOK-B261226/.test(c)?0:1; return L.sort((a,b)=>p(a[0])-p(b[0])||(a[0]<b[0]?-1:1)) };
const st=document.querySelector("#stage"); if(st) st.style.display="none";
const n=document.createElement("div"); n.style.cssText="position:fixed;left:8px;top:8px;z-index:99999;background:#fff;color:#333;padding:8px 12px;border-radius:8px;font-size:13px"; document.body.appendChild(n);
const b=document.createElement("button"); b.textContent="保持全速"; b.style.cssText="position:fixed;left:8px;top:60px;z-index:100000;padding:10px 16px;font-size:14px"; document.body.appendChild(b);
b.onclick=async e=>{ e.stopPropagation(); const c=window.__ac=new AudioContext(), o=c.createOscillator(), g=c.createGain(); g.gain.value=0.00001; o.frequency.value=30; o.connect(g).connect(c.destination); o.start(); await c.resume(); b.textContent="已開" };
/* 省記憶體(不然做十幾位後會慢十倍,分頁還會卡死):做完一位就把用過的畫布馬上放掉;不在背景合成 11 種表情;讀過的原圖不留 */
const mk=document.createElement.bind(document); let cvs=[]; document.createElement=(t,o)=>{ const e=mk(t,o); if(window.__busy&&/^canvas$/i.test(t)) cvs.push(e); return e };
window.needDyn=()=>{};
const free=()=>{ for(const c of cvs) if(!c.isConnected) c.width=c.height=0; cvs=[]; try{ BLOBMEM.clear() }catch(e){} };
window.__run=async(max=300)=>{ if(__busy) return; __busy=true; window.__why=""; let i=0, why="";
  try{ while(i<max&&!__stop){ const ok=x=>!__skip.includes(x[0]+"@"+x[1]), a=__nw().filter(ok), Q=a.length?a:__old().filter(ok); if(!Q.length){ why="做完了"; break }
      const [c,s,id]=Q[0], k=c+"@"+s; __cur=k; i++; n.textContent=`Claude 正在做${a.length?"新衣服":"舊衣服"}的立繪,剩 ${Q.length} 位,請先不要關`; await sl(300); const t=Date.now(); let r="ok";
      try{ if(id) await approve(id,true); if(!a.length||!ITEMS[c].members[s].sprites) await processSprites(c,s); const m=ITEMS[c].members[s]; if(!m.sprites) r="沒有立繪"; else if((m.spriteV||0)<12) r="版本沒更新" }catch(e){ r="err "+String(e).slice(0,120) }
      if(r!=="ok") __skip.push(k); free(); const ob=((await IDB.get("outbox"))||[]).length; __log.push([k.replace("LOOK-",""),r,Math.round((Date.now()-t)/1000),ob]);
      if(ob>2||__log.length>2&&__log.slice(-3).every(x=>x[1]!=="ok")){ why="出錯"; break } await sl(1000) } }
  finally{ __busy=false; __cur=null; window.__why=why; n.textContent="Claude 這一輪先停在這裡"+(why?`(${why})`:"")+",請不要關" } };
window.__st=()=>JSON.stringify({v:APP_VERSION,t:new Date().toTimeString().slice(0,8),busy:__busy,why:window.__why,cur:__cur,n:__log.length,bad:__log.filter(x=>x[1]!=="ok"),sec:__log.slice(-12).map(x=>x[2]),gpu:__rt.slice(-3),last:__log.at(-1),nw:__nw().length,old:__old().length});
const blobOf=async v=>{ let u=v; if(/^blob:[0-9a-f]{20,}$/.test(v)) u=await getBlob(v.slice(5))||await getBlob(v); return typeof u==="string"?await (await fetch(u)).blob():u };
/* 一次看 14 位做好的立繪:__sg(["B261226G-05@m2",…]);__sg([]) 收起來 */
window.__sg=async ids=>{ let d=document.getElementById("__c"); d?.remove(); if(!ids.length) return; d=document.createElement("div"); d.id="__c"; d.style.cssText="position:fixed;inset:0;z-index:100001;display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:1fr 1fr"; document.body.appendChild(d); let i=0;
  for(const k of ids){ const [c,s]=k.split("@"), v=ITEMS["LOOK-"+c]?.members[s]?.sprites?.neutral, e=document.createElement("div"); e.style.cssText="overflow:hidden;position:relative;background:"+((i++)%2?"#f3efe9":"#2b2438"); d.appendChild(e); if(!v){ e.textContent=k; continue }
    const bm=await createImageBitmap(await blobOf(v),{resizeWidth:300,resizeQuality:"high"}), cv=document.createElement("canvas"); cv.width=bm.width; cv.height=bm.height; cv.getContext("2d").drawImage(bm,0,0); bm.close(); cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain"; e.appendChild(cv) } await sl(150); return ids.length };
/* 顯示卡版的去背:同一個模型、同一版 onnxruntime-web。它不支援 MaxPool 的 ceil_mode;輸入是 1024,每一層都整除,把 ceil_mode 改成 0 結果一樣 */
window.__gpuOn=async()=>{ window.__cmp={s:"載入"}; try{ const ss=await hqCutPrepare(), old=window.ort, base="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
    await new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=base+"ort.webgpu.min.js"; s.onload=ok; s.onerror=()=>no(new Error("腳本載入失敗")); document.head.appendChild(s) }); const G=window.ort; window.ort=old; G.env.wasm.wasmPaths=base;
    const h=await (await caches.open("kpop-models")).match("https://huggingface.co/skytnt/anime-seg/resolve/main/isnetis.onnx"), u8=new Uint8Array(await h.arrayBuffer()), key=[..."ceil_mode"].map(c=>c.charCodeAt(0));
    for(let i=u8.indexOf(99);i>=0&&i<u8.length-12;i=u8.indexOf(99,i+1)){ let k=1; while(k<9&&u8[i+k]===key[k]) k++; if(k===9&&u8[i+9]===0x18&&u8[i+10]===1) u8[i+10]=0 }
    const gs=await G.InferenceSession.create(u8.buffer,{executionProviders:["webgpu"],graphOptimizationLevel:"all"}), cpu=ss.run.bind(ss), S=1024, N=S*S, I=ss.inputNames[0], O=ss.outputNames[0];
    const gpu=async inp=>{ const x=new G.Tensor("float32",inp,[1,3,S,S]), g=await gs.run({[gs.inputNames[0]]:x}), o=g[gs.outputNames[0]], y=o.data; return y };
    window.__useGpu=()=>{ ss.run=async f=>{ const t=performance.now(), inp=f[I].data; try{ const y=await gpu(inp); let a=0; for(let i=0;i<N;i+=997) a+=y[i]; if(!(a>0)) throw new Error("空的結果"); __rt.push(Math.round(performance.now()-t)); return {[O]:{data:y}} }catch(e){ __rt.push("改用CPU:"+String(e).slice(0,60)); return cpu(f) } } };
    __cmp.s="比對"; const m=Object.values(ITEMS).find(l=>/F-01$/.test(l?.code||"")&&l.members?.m1?.img).members.m1, bm=await createImageBitmap(await blobOf(m.img)), c=document.createElement("canvas"); c.width=c.height=S; const x=c.getContext("2d",{willReadFrequently:true}); x.imageSmoothingQuality="high"; x.drawImage(bm,0,0,S,S);
    const d=x.getImageData(0,0,S,S).data, inp=new Float32Array(3*N), M=[.485,.456,.406]; for(let i=0,p=0;p<N;p++,i+=4) for(let k=0;k<3;k++) inp[k*N+p]=d[i+k]/255-M[k];
    const y1=(await gpu(inp)).slice(), y0=(await cpu({[I]:new ort.Tensor("float32",inp,[1,3,S,S])}))[O].data; let mx=0; for(let i=0;i<N;i++) mx=Math.max(mx,Math.abs(y0[i]-y1[i])); __cmp.max=mx; __cmp.s="完" }catch(e){ __cmp.s="錯 "+String(e).slice(0,300) } return JSON.stringify(__cmp) };
return __st() })()
