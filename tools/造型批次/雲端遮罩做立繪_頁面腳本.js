/* 立繪的去背遮罩在雲端先算好(tools/造型批次/雲端去背.js),他的電腦只做剩下的合成和存檔。
   在 version.js 頁執行:開一個 iframe 遊戲,逐張收下+做立繪。__p 看進度,__halt=true 停。 */
(()=>{ const sl=t=>new Promise(r=>setTimeout(r,t)), BASE=window.__BASE, NEW=window.__NEWRE;
document.body.innerHTML='<button id=go style="position:fixed;left:8px;top:8px;padding:16px 24px;font-size:18px">保持全速</button><p style="margin-top:90px;font-size:20px">Claude 正在做立繪,請先不要關這個分頁</p>';
document.getElementById("go").onclick=()=>{ const c=window.__ac=new AudioContext(),o=c.createOscillator(),g=c.createGain(); g.gain.value=0.00001; o.frequency.value=30; o.connect(g).connect(c.destination); o.start(); c.resume() };   /* 有聲音的分頁 Chrome 不會丟掉 */
window.__halt=false; window.__p={s:"",log:[],left:-1,round:0};
window.__boot=async()=>{ document.getElementById("gf")?.remove(); await sl(500); const f=document.createElement("iframe"); f.id="gf"; f.style.cssText="position:fixed;right:0;bottom:0;width:420px;height:820px"; f.src="./index.html?c="+Date.now(); document.body.appendChild(f);
  for(let i=0;i<120;i++){ await sl(1000); try{ if(f.contentWindow.eval("typeof approve==='function'&&typeof PENDING!=='undefined'&&typeof processSprites==='function'&&Object.keys(ITEMS).length>500")) break }catch(e){} }
  await sl(6000); const w=f.contentWindow; w.onbeforeunload=null; w.__BASE=BASE;
  { const d=f.contentDocument, st=d.createElement('style'); st.textContent='body>*{display:none!important} *{animation:none!important;transition:none!important}'; d.head.appendChild(st); d.querySelectorAll('video,audio').forEach(v=>v.pause()) }   /* 標題畫面不畫,省處理器 */
  w.eval(`(()=>{ const co=caches.open.bind(caches); CacheStorage.prototype.open=async function(n){ return n==="kpop-models"?{match:async()=>new Response("x"),put:async()=>{}}:co(n) };
   window.ort={env:{wasm:{}},Tensor:function(){},InferenceSession:{create:async()=>({inputNames:["img"],outputNames:["mask"],run:async()=>{ const d=window.__M; if(!d) throw new Error("沒有遮罩"); window.__M=null; window.__used=1; return {mask:{data:d}} }})}};
   window.__mask=async k=>{ const r=await fetch(__BASE+k+".png"); if(!r.ok) throw new Error("遮罩 "+r.status); const bm=await createImageBitmap(await r.blob(),{colorSpaceConversion:"none"}), c=document.createElement("canvas"); c.width=c.height=1024; const x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(bm,0,0); const d=x.getImageData(0,0,1024,1024).data, o=new Float32Array(1048576); for(let i=0;i<1048576;i++) o[i]=d[i*4]; window.__M=o; window.__used=0 };
   window.needDyn=()=>{}; try{ localStorage.setItem("kpopGame.hqcut","on") }catch(e){}
   window.__one=async(c,s,id)=>{ await __mask(c+"_"+s); let why=""; if(id) await approve(id,true); if(!ITEMS[c].members[s].sprites) await processSprites(c,s); try{ BLOBMEM.clear() }catch(e){}
     return [ITEMS[c].members[s].sprites?"ok":"沒有立繪", __used?"":"沒用到遮罩", ((await IDB.get("outbox"))||[]).length].join(" ") };
   window.__nw=()=>{ const N=${NEW}, L=[]; for(const l of Object.values(ITEMS)) if(l&&!l.deleted&&N.test(l.code||"")) for(const [s,o] of Object.entries(l.members||{})) if(WMEM[s]&&o?.img&&!o.sprites) L.push([l.code,s,0]); for(const id of Object.keys(PENDING).sort()) if(N.test(PENDING[id].code)) L.push([PENDING[id].code,PENDING[id].slot,id]); return L } })()`);
  return w };
window.__go=async(per=8,max=999)=>{ let n=0; const bad={}; try{ while(!__halt&&n<max){ __p.s="開遊戲"; __p.round++; const w=await __boot(); __p.s="做立繪";
   for(let i=0;i<per&&n<max&&!__halt;i++){ const L=w.__nw().filter(x=>(bad[x[0]+x[1]]||0)<2); __p.left=L.length; if(!L.length){ __p.s="做完了"; return } const [c,s,id]=L[0], t=Date.now(); let r; __p.cur=c+s;
     try{ r=await w.__one(c,s,id) }catch(e){ r="ERR "+String(e).slice(0,150) } if(!/^ok/.test(r)) bad[c+s]=(bad[c+s]||0)+1; n++; __p.log.push([c.slice(12)+s,r,Math.round((Date.now()-t)/1000)].join(" ")); await sl(500) } } __p.s="停" }catch(e){ __p.s="出錯 "+e } };
})();
