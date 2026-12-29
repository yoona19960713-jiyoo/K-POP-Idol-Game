/* 用「新髮型底圖」畫舞台服,和試畫新髮型(2026-12-29)。在遊戲標題畫面的分頁執行,可以和做立繪同時跑。
   底圖在這個瀏覽器的 CacheStorage「claude-hair」:/claude-hair/m1~m5 第一組、/claude-hair/b_m1~b_m5 第二組。
   __hgo() 開始(同時四張),__hst() 看進度,__hstop=true 停。成品放進待審,不會自動收進遊戲。已經有圖的會跳過。
   費用保護:一個分頁最多 HMAX 張。 */
(()=>{
const RE=/^LOOK-B261229[CD]-\d\d$/, MODEL="gpt-image-2.6-sunburst";
const BG="Background: only the plain light gray studio backdrop, no lamps, sparkles, furniture or scenery. No letters, numbers, logos or readable text anywhere. All fabric is opaque. Neckline sits at or just below the collarbones, chest fully covered. Nothing on the head: no hat, no hood up, no headphones, no new hair accessory. The whole outfit stays inside the picture with clear empty space at the left and right borders. Both hands are empty, five clearly separated natural fingers on each hand.";
const CL=" One hand rests flat on top of the other in front of her waist, fingers not interlaced.";
const HAIR2={m1:"one long loose braid that starts low at the nape and rests over the front of one shoulder, reaching the waist, tied with a slim dark elastic",m2:"a short bob of the same length whose ends flip outward and slightly upward all around, light and airy",m3:"half-up princess style: the upper section is drawn back and tied behind the crown with one pale satin ribbon, the rest falls in long soft waves behind the shoulders",m4:"shoulder-length glossy hair with soft large curls turning inward at the ends, smooth and polished",m5:"two very short tiny braids behind the ears, each only a few centimeters long, tied with small elastics, the rest of the short hair tousled as before"};
window.HMAX=45; window.__hn=window.__hn||0; window.__herr=window.__herr||[]; window.__hrun=window.__hrun||new Set(); window.__hstop=false; window.__hnote=window.__hnote||{};
const C=()=>caches.open("claude-hair");
window.__htodo=async()=>{ const c=await C(), L=[]; for(const lk of wLooks()) if(RE.test(lk.code)) for(const [s,o] of Object.entries(lk.members)) if(!o.img&&!PENDING[jobId(lk.code,s)]) L.push(jobId(lk.code,s)); L.sort(); for(const s of ["m1","m2","m3","m4","m5"]) if(!await c.match("/claude-hair/b_"+s)) L.push("hair@"+s); return L };
const one=async id=>{ const [code,s]=id.split("@"), c=await C();
  if(code==="hair"){ const base=await getBlob(WMETA.find(x=>x.id===s).gen); const u=await oaiEdit("Edit this image of an adult anime-style character. Change ONLY the hairstyle at the back and sides of the head to: "+HAIR2[s]+". Keep the bangs (fringe), the front hairline, the hair color and highlights exactly the same. Keep the face, eyes, expression, skin, head size and position, body, pose, hands, clothes, shoes, line art, shading, framing and the plain light gray background exactly identical to the input image. No text.",base,MODEL,"high"); await c.put("/claude-hair/b_"+s,new Response(u)); return }
  const lk=ITEMS[code], grp=lk.type==="group"; let base, prompt;
  if(grp){ base=await (await c.match("/claude-hair/"+s)).text(); prompt=wLookPrompt({...lk,pose:"stand"},s); if(lk.pose!=="stand") prompt=prompt.replace("proportions, pose, framing","proportions, framing").replace("Change only her clothing","Change only her arms and hands into this pose: "+poseDesc(midOf(s),lk.pose)+". Her head, face position, head angle, gaze, hair and legs must stay exactly as in the attached image; her hands must not cover or come near her face or hair. Apart from the arms and hands, change only her clothing") }
  else { base=await baseFor(s,lk.pose); prompt=wLookPrompt(lk,s) }
  const note=BG+(lk.pose==="clasp"?CL:"")+(window.__hnote[id]?" "+window.__hnote[id]:"");
  const img=await oaiEdit(prompt+"\n\nRevision request from the designer (apply it while keeping the same member, face, body, pose and overall outfit concept): "+note,base,MODEL,"high");
  PENDING[id]={code,slot:s,img,iq:1,model:MODEL,quality:"high",note,at:Date.now()}; await localPut("pending",PENDING,[id]) };
window.__hgo=async(n=4)=>{ const Q=(await __htodo()).filter(x=>!__hrun.has(x)); const w=async()=>{ while(Q.length&&!__hstop&&__hn<HMAX){ const id=Q.shift(); __hrun.add(id); __hn++; try{ await one(id) }catch(e){ __herr.push(id.slice(-8)+" "+String(e.code||e)+" "+String(e.msg||"").slice(0,80)); if(e.code==="rate") await new Promise(r=>setTimeout(r,20000)); if(["quota","bad_key","no_key","verify","bad_model"].includes(e.code)) __hstop=true } __hrun.delete(id) } }; for(let i=0;i<n;i++) w(); return Q.length };
window.__hst=async()=>[("n"+__hn),"todo"+(await __htodo()).length,"run "+[...__hrun].map(x=>x.slice(-7)).join(","),"err "+__herr.join(";")];
return "ok" })()
