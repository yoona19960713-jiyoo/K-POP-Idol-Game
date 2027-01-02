/* 每批改 PRE 和 RE 兩個代號就能用(現在是 1/2 第二批 100 套):在遊戲標題畫面的分頁執行。
   先確認:wLooks().length>300、已匯入 LOOK-B270102C~D(76 套)、選單的金鑰有設好。
   __gstart(清單) 例:__gstart(["A-01","B-07"]);不給清單 = 全部還沒有圖的。__gstat() 看進度;__gstop() 停。
   費用保護:一次分頁最多排 GMAX 張(含重畫),超過要先算過花費再把 GMAX 調高。 */
(()=>{
const PRE="LOOK-B270102", RE=/^LOOK-B270102[CD]-\d\d$/;
const BG="Background: only the plain light gray studio backdrop, with no lamps, light spots, sparkles, furniture or scenery. No letters, numbers, logos or readable text anywhere on the clothes or props. All fabric is opaque.";
const CLASP="Hands: one hand rests flat on top of the other in front of her waist, fingers not interlaced, five clearly separated natural fingers on each hand.";
const HEART_HR="Hands: a tiny finger heart made with the thumb and index finger of one hand only; exactly two hands in the whole image.";
const WIDE="Framing: the whole outfit including skirt, sleeves and coat edges stays inside the picture with clear empty space at the left and right borders.";
const NECK="Neckline: sits at or just below the collarbones, chest fully covered.";
const EXTRA={};
const slotM=s=>midOf(s);
/* 只在開始排隊的那一瞬間用 2.6,馬上還原使用者選單裡的模型設定 */
window.__rq=()=>{ const raw=localStorage.getItem(OAI_KEY); try{ localStorage.setItem(OAI_KEY,JSON.stringify({...JSON.parse(raw||"{}"),model:"gpt-image-2.6-sunburst"})); runQueue() } finally{ raw==null?localStorage.removeItem(OAI_KEY):localStorage.setItem(OAI_KEY,raw) } };
window.GMAX=78; /* 第二批實際用到 97(70 個人+2 重畫+25 團體);畫剩下的先改成 97+要畫的張數 */ window.__gcount=window.__gcount||0;
window.__gnote=(code,slot)=>{ const k=code.slice(PRE.length), lk=ITEMS[code], p=lk.pose||"stand"; return [BG,p==="clasp"?CLASP:"",p==="heart"&&slotM(slot)==="hr"?HEART_HR:"",NECK,EXTRA[k]||""].filter(Boolean).join(" ") };
window.__gtodo=()=>genTodoList().filter(t=>RE.test(t.code)&&!JOBS.some(j=>j.id===jobId(t.code,t.slot)&&j.state!=="err")).sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:a.slot<b.slot?-1:1);
window.__gstart=list=>{ const want=list&&new Set(list.map(x=>x.includes("@")?x:x+"@")); let T=__gtodo();
  if(want) T=T.filter(t=>{ const k=t.code.slice(PRE.length); return want.has(k+"@")||want.has(k+"@"+slotM(t.slot)) });
  T=T.slice(0,Math.max(0,GMAX-__gcount)); for(const t of T){ const id=jobId(t.code,t.slot); JOBS=JOBS.filter(j=>j.id!==id); JOBS.push({id,...t,state:"wait",q:"high",note:__gnote(t.code,t.slot)}); __gcount++ }
  __rq(); return T.length };
/* 重畫一張:__gredo("F-03","ys","要改的地方") */
window.__gredo=async(k,mid,note)=>{ const code=PRE+k, slot=slotOf(mid), id=jobId(code,slot); if(__gcount>=GMAX) return "已到上限"; delete PENDING[id]; await IDB.set("pending",PENDING); JOBS=JOBS.filter(j=>j.id!==id); JOBS.push({id,code,slot,state:"wait",q:"high",note:__gnote(code,slot)+" "+(note||"")}); __gcount++; __rq(); return id };
/* 同時跑 n 條(3~4 條最順) */
window.__gpar=n=>{ for(let i=0;i<n;i++){ RUNNING=false; __rq() } };
window.__gstop=()=>{ STOP=true };
window.__gstat=()=>({ver:window.APP_VERSION,looks:wLooks().filter(l=>RE.test(l.code)).length,count:__gcount,todo:__gtodo().length,wait:JOBS.filter(j=>j.state==="wait").length,run:JOBS.filter(j=>j.state==="run").map(j=>j.id.slice(PRE.length)),pending:Object.keys(PENDING).filter(i=>i.startsWith(PRE)).length,err:JOBS.filter(j=>j.state==="err").map(j=>j.id.slice(PRE.length)+":"+j.err),model:oai().model||OAI_DEF,running:RUNNING});
return __gstat() })()
