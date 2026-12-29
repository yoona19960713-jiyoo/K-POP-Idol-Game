"use strict";
/* =====================================================================
   日常服立繪自動處理(取代原本交給 Claude 跑 outfit_face.py 的步驟)
   1. 日常類跟舞台類一樣用 gpt-image-2、淺灰底;收下時由遊戲從邊緣去背
   2. 收下後自動做換臉層:找出表情組在新圖上的位置,把六種表情的臉疊上去、膚色對齊
   3. 裁成跟表情組完全相同的框、原生解析度(約 1480 高),存進造型資料(members[欄位].sprites),同步到雲端
   遊戲換穿時會直接讀這些立繪(DYN),不用再上傳檔案到 GitHub
   ===================================================================== */
(()=>{
const EXS=["neutral","smile","laugh","sad","angry","shy","tired","surprise","pout","moved","serious","wink"];
/* 表情組的裁切框(原圖座標)與臉部橢圓中心(裁切座標),與 outfit_face.py 相同 */
const CROP={yeseul:[480,1472],taeri:[450,1478],hiyori:[433,1461],haeun:[466,1486],haram:[460,1477]};
const FACE={yeseul:[258,133],taeri:[208,158],hiyori:[216,140],haeun:[235,151],haram:[200,168]};
const AXR=[56,50], FEATHER=14;
/* 臉的框(1 倍座標)與羽化遮罩:表情之間只有這一塊不同(省空間的頭部小圖就存這一塊,遊戲讀的時候疊回 neutral) */
function faceBox(f,cw,ch){ const [cx,cy]=FACE[f], ax=AXR[0], ay=AXR[1]; return {x0:Math.max(0,cx-ax-FEATHER),y0:Math.max(0,cy-ay-FEATHER),x1:Math.min(cw,cx+ax+FEATHER),y1:Math.min(ch,cy+ay+FEATHER)} }
function maskAt(f,x,y){ const [cx,cy]=FACE[f], ax=AXR[0], ay=AXR[1], dn=Math.hypot((x-cx)/ax,(y-cy)/ay), edge=(dn-1)*Math.min(ax,ay); return edge<=-FEATHER?1:edge>=FEATHER?0:.5-.5*Math.sin(Math.PI*edge/(2*FEATHER)) }
/* 從一張表情全身圖切出臉部小圖(透明度乘上羽化遮罩);K = 倍數、pad = 左右留邊(1 倍) */
function facePatch(img,f,K,pad){ const cw=CROP[f][0], ch=CROP[f][1], b=faceBox(f,cw,ch), X=(pad+b.x0)*K, Y=b.y0*K, W=(b.x1-b.x0)*K, H=(b.y1-b.y0)*K;
  const c=canvas(W,H), x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(img,-X,-Y); const d=x.getImageData(0,0,W,H), D=d.data;
  for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++){ const a=maskAt(f,b.x0+xx/K,b.y0+yy/K); D[(yy*W+xx)*4+3]=Math.round(D[(yy*W+xx)*4+3]*a) }
  x.putImageData(d,0,0); let u=c.toDataURL("image/webp",.92); if(!u.startsWith("data:image/webp")) u=c.toDataURL("image/png"); return {u,at:[X,Y]} }

const loadImg=src=>new Promise((ok,no)=>{const i=new Image(); i.crossOrigin="anonymous"; i.onload=()=>ok(i); i.onerror=()=>no(new Error("圖片讀取失敗")); i.src=src});
function canvas(w,h){const c=document.createElement("canvas"); c.width=w; c.height=h; return c}
function gray(d,i){return d[i]*.299+d[i+1]*.587+d[i+2]*.114}

/* ---- 去背 v2(2026-10-24,取代舊版只從四邊填充的做法):灰底 → 透明 ----
   1. 從四邊做連通填充,先找出確定的底色
   2. 用確定的底色擬合一張平滑的「底色圖」B(x,y)(粗格平均+擴散補洞),人物背後、頭髮縫裡的底色也估得準
   3. 用 B(x,y) 重新填充;被頭髮或手臂包住、跟底色幾乎一樣而且很平的灰塊一併清掉
   4. 邊緣做摳像:用內側的前景色與 B 算出每個邊緣像素的透明度,並把灰色從顏色裡扣掉(去灰邊) */
function keyOut2(ctx,W,H){
  const im=ctx.getImageData(0,0,W,H), d=im.data, N=W*H;
  const at=(x,y)=>(y*W+x)*4;
  // ---- 1. 初始底色:每列左右邊緣的平均(上下平滑),跟舊版相同 ----
  const raw=new Float32Array(H*3);
  for(let y=0;y<H;y++){let r=0,g=0,b=0; for(const x of [2,5,8,W-3,W-6,W-9]){const i=at(x,y); r+=d[i];g+=d[i+1];b+=d[i+2]} raw[y*3]=r/6;raw[y*3+1]=g/6;raw[y*3+2]=b/6}
  const R0=new Float32Array(H*3); for(let y=0;y<H;y++) for(let c=0;c<3;c++){let s=0,n=0; for(let k=-6;k<=6;k++){const yy=Math.min(H-1,Math.max(0,y+k)); s+=raw[yy*3+c]; n++} R0[y*3+c]=s/n}
  let Bf=null; // 平滑底色圖(第 2 步之後才有)
  const bgc=(p,c)=>Bf?Bf[p*3+c]:R0[((p/W)|0)*3+c];
  const dist=p=>{const i=p*4; return Math.hypot(d[i]-bgc(p,0),d[i+1]-bgc(p,1),d[i+2]-bgc(p,2))};
  const ed=[]; for(let x=2;x<W-2;x+=8) for(const y of [2,H-3]){ed.push(dist(y*W+x))} for(let y=2;y<H-2;y+=8) for(const x of [2,W-3]){ed.push(dist(y*W+x))}
  ed.sort((a,b)=>a-b);
  const TOL=Math.max(12,Math.min(26,ed[Math.floor(ed.length*.9)]*1.6+8)), STEP=27;
  const step=(a,b)=>{const i=a*4,j=b*4; return Math.abs(d[i]-d[j])+Math.abs(d[i+1]-d[j+1])+Math.abs(d[i+2]-d[j+2])};
  const FLOOR=Math.floor(H*.8);
  const shadow=n=>{ if(n<FLOOR*W) return false; const i=n*4; const L=(d[i]+d[i+1]+d[i+2])/3, bL=(bgc(n,0)+bgc(n,1)+bgc(n,2))/3;
    const ch=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]); const bc=Math.max(bgc(n,0),bgc(n,1),bgc(n,2))-Math.min(bgc(n,0),bgc(n,1),bgc(n,2));
    return L<=bL+4&&L>bL-95&&(ch<22||bc>14&&ch<bc+8) };   // 底色偏藍時,影子也偏藍
  const fill=(tol)=>{ const bg=new Uint8Array(N), q=new Int32Array(N); let qh=0,qt=0;
    const seed=p=>{if(!bg[p]&&dist(p)<tol){bg[p]=1;q[qt++]=p}};
    for(let x=0;x<W;x++){seed(x);seed((H-1)*W+x)} for(let y=0;y<H;y++){seed(y*W);seed(y*W+W-1)}
    while(qh<qt){const p=q[qh++],x=p%W; for(const n of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){ if(n<0||n>=N||bg[n]) continue;
      if((dist(n)<tol||shadow(n))&&step(p,n)<STEP){bg[n]=1;q[qt++]=n} } }
    return bg };
  let bg=fill(TOL);
  // ---- 2. 平滑底色圖:粗格平均,沒有底色的格子用擴散補起來,再雙線性放大 ----
  const CS=24, GW=Math.ceil(W/CS), GH=Math.ceil(H/CS), G=new Float32Array(GW*GH*3), GN=new Float32Array(GW*GH);
  for(let y=0;y<H;y+=2) for(let x=0;x<W;x+=2){const p=y*W+x; if(!bg[p]) continue; const g=((y/CS)|0)*GW+((x/CS)|0), i=p*4; G[g*3]+=d[i];G[g*3+1]+=d[i+1];G[g*3+2]+=d[i+2];GN[g]++}
  const known=new Uint8Array(GW*GH); for(let g=0;g<GW*GH;g++) if(GN[g]>CS*CS/4*.25){for(let c=0;c<3;c++) G[g*3+c]/=GN[g]; known[g]=1} else {G[g*3]=G[g*3+1]=G[g*3+2]=0}
  // 未知格先填列平均,再反覆用鄰格平均擴散
  for(let gy=0;gy<GH;gy++) for(let gx=0;gx<GW;gx++){const g=gy*GW+gx; if(known[g]) continue; const y=Math.min(H-1,gy*CS+CS/2|0); for(let c=0;c<3;c++) G[g*3+c]=R0[y*3+c]}
  for(let it=0;it<160;it++) for(let gy=0;gy<GH;gy++) for(let gx=0;gx<GW;gx++){const g=gy*GW+gx; if(known[g]) continue;
    for(let c=0;c<3;c++){let s=0,n=0; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=gx+dx,yy=gy+dy; if(xx<0||yy<0||xx>=GW||yy>=GH) continue; s+=G[(yy*GW+xx)*3+c]; n++} G[g*3+c]=s/n}}
  Bf=new Float32Array(N*3);
  for(let y=0;y<H;y++){const fy=Math.min(GH-1.001,Math.max(0,y/CS-.5)), y0=fy|0, ty=fy-y0;
    for(let x=0;x<W;x++){const fx=Math.min(GW-1.001,Math.max(0,x/CS-.5)), x0=fx|0, tx=fx-x0, p=y*W+x;
      for(let c=0;c<3;c++){const a=G[(y0*GW+x0)*3+c],b=G[(y0*GW+x0+1)*3+c],e=G[((y0+1)*GW+x0)*3+c],f=G[((y0+1)*GW+x0+1)*3+c];
        Bf[p*3+c]=(a*(1-tx)+b*tx)*(1-ty)+(e*(1-tx)+f*tx)*ty}}}
  // ---- 3. 用新的底色圖重新填充,再清被包住的灰塊 ----
  bg=fill(TOL);
  /* 2.0 第七個大腦(使用者回報白色衣服被吃掉):底色很淺(約 230 以上)時,白衣服、淺色衣服的亮面與陰影跟底色只差 15~20,
     以前第 3、3b 步用 TOL(12~26)判斷「跟底色一樣」,把衣服中間整片清掉(白 T 合成在 236 的灰底上會被吃掉 18~26%)。
     現在先量真正底色的雜訊(確定是底色的像素離平滑底色圖多遠,取 95%),第 3、3b 步只清「跟底色一樣近」的像素 */
  let TB; { const rs=[]; for(let p=0;p<N;p+=7) if(bg[p]) rs.push(dist(p)); rs.sort((a,b)=>a-b);
    const med=rs.length?rs[rs.length>>1]:TOL*.3, p75=rs.length?rs[Math.floor(rs.length*.75)]:TOL*.4;   // 用中位數與 75%:就算第一次填充漏進一些衣服,也不會把門檻拉高
    TB=Math.max(6,Math.min(TOL*.8,Math.max(med*2.6,p75*1.9)+2.5)) }
  bg=fill(Math.min(TOL,TB*1.15)); window.__keyTB=[TOL,TB]; const DBG=window.__keyDebug?{}:null; if(DBG){ DBG.fill=bg.slice(); window.__keyMasks=DBG }   // 用平滑底色圖重新填充時只走「跟底色一樣近」的像素,不會從邊緣漏進白衣服
  const gradAt=p=>{const x=p%W; let s=0,n=0; for(const q of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){ if(q<0||q>=N) continue; s+=step(p,q); n++} return n?s/n:0};
  const seen=new Uint8Array(N), SMALL=Math.round(N*.0016), BIG=Math.round(N*.04);
  for(let s0=0;s0<N;s0++){ if(bg[s0]||seen[s0]||dist(s0)>=TB) continue;
    const comp=[s0]; seen[s0]=1; let k=0, sum=0, gs=0;
    while(k<comp.length){const p=comp[k++],x=p%W; sum+=dist(p); gs+=gradAt(p); for(const n of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){ if(n<0||n>=N||seen[n]||bg[n]) continue; if(dist(n)<TB){seen[n]=1;comp.push(n)} } }
    const avg=sum/comp.length, flat=gs/comp.length;
    if(comp.length<=SMALL&&avg<TB*.75 || comp.length<=BIG&&avg<Math.min(9,TB*.6)&&flat<7) for(const p of comp) bg[p]=1 }
  if(DBG) DBG.s3=bg.slice();
  // ---- 3b. 輪廓附近(離外面的底色 36px 內)跟底色幾乎一樣、沒什麼彩度、很平的像素也是底色:頭髮縫、髮尾和脖子之間 ----
  for(let pass=0;pass<2;pass++){
    const dd=new Uint8Array(N).fill(255), qq=new Int32Array(N); let h0=0,t0=0;
    for(let p=0;p<N;p++) if(bg[p]){dd[p]=0;qq[t0++]=p}
    while(h0<t0){const p=qq[h0++],x=p%W; for(const n of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){ if(n<0||n>=N||dd[n]!==255) continue; dd[n]=dd[p]+1; if(dd[n]<36) qq[t0++]=n } }
    let added=0;
    for(let p=0;p<N;p++){ if(bg[p]||dd[p]>36) continue; const i=p*4;
      const ch=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]);
      const bc=Math.max(bgc(p,0),bgc(p,1),bgc(p,2))-Math.min(bgc(p,0),bgc(p,1),bgc(p,2));
      if(dist(p)<TB&&ch<Math.max(20,bc+6)&&gradAt(p)<12){bg[p]=1;added++} }
    if(!added) break }
  if(DBG) DBG.s3b=bg.slice();
  // ---- 4. 邊緣摳像:輪廓 36px 內、顏色介於底色與前景之間的像素(邊緣、髮絲之間透出的底色)
  //      用附近「確定是前景」的顏色 F 與底色 B 投影出透明度,並把灰色從顏色裡扣掉 ----
  const dt=new Uint8Array(N).fill(255), q=new Int32Array(N); let qh=0,qt=0;
  for(let p=0;p<N;p++) if(bg[p]){dt[p]=0;q[qt++]=p}
  while(qh<qt){const p=q[qh++],x=p%W; for(const n of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){ if(n<0||n>=N||dt[n]!==255) continue; dt[n]=dt[p]+1; if(dt[n]<36) q[qt++]=n } }
  const out=new Uint8ClampedArray(d), SURE=Math.max(46,TOL*2.4);
  const sure=n=>!bg[n]&&dist(n)>SURE;
  for(let p=0;p<N;p++){ const i=p*4;
    if(bg[p]){ out[i+3]=0; continue }
    if(dt[p]>36) continue;
    const D=dist(p); if(D>=SURE) continue;
    const x=p%W, y=(p/W)|0; let fr=0,fg=0,fb=0,fn=0;
    for(let yy=Math.max(0,y-4);yy<=Math.min(H-1,y+4);yy++) for(let xx=Math.max(0,x-4);xx<=Math.min(W-1,x+4);xx++){const n=yy*W+xx; if(!sure(n)) continue; const j=n*4; fr+=d[j];fg+=d[j+1];fb+=d[j+2];fn++}
    const Br=bgc(p,0),Bg=bgc(p,1),Bb=bgc(p,2), cr=d[i]-Br,cg=d[i+1]-Bg,cb=d[i+2]-Bb;
    let a=1;
    if(fn){ const fR=fr/fn,fG=fg/fn,fB=fb/fn, Fr=fR-Br,Fg=fG-Bg,Fb=fB-Bb, ff=Fr*Fr+Fg*Fg+Fb*Fb;
      // 深處只處理「頭髮類」前景(深色或彩度高);白T、淺色衣服的陰影跟灰底在同一條線上,分不出來,只在緊貼底色的 3px 內處理
      const hairy=(fR*.299+fG*.587+fB*.114)<125||(Math.max(fR,fG,fB)-Math.min(fR,fG,fB))>70;
      if(dt[p]>3&&!hairy) continue;
      if(ff>400){ a=(cr*Fr+cg*Fg+cb*Fb)/ff;
        const rr=Math.hypot(cr-a*Fr,cg-a*Fg,cb-a*Fb); if(rr>28||a<-.1) a=dt[p]<=3?(D-TOL*.35)/(TOL*1.1):1 }   // 不在「底色↔前景」連線上:是前景本身的陰影,不是混色
      else if(dt[p]<=3) a=(D-TOL*.35)/(TOL*1.1) }
    else if(dt[p]<=3) a=(D-TOL*.35)/(TOL*1.1);
    a=Math.max(0,Math.min(1,a)); if(a<.06) a=0;
    if(a>0&&a<1){ out[i]=Br+cr/a; out[i+1]=Bg+cg/a; out[i+2]=Bb+cb/a }
    out[i+3]=Math.round(255*a) }
  // 底色那側緊貼前景的 1px:細髮絲常常只蓋住半格,也算一次
  for(let p=0;p<N;p++){ if(!bg[p]) continue; const i=p*4, x=p%W; let nb=false; for(const n of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]) if(n>=0&&n<N&&!bg[n]&&dt[n]===1){nb=true;break}
    if(!nb) continue; const D=dist(p); if(D<TOL*.6) continue; const a=Math.min(.6,(D-TOL*.6)/(TOL*2)); if(a<.06) continue;
    const Br=bgc(p,0),Bg=bgc(p,1),Bb=bgc(p,2); out[i]=Br+(d[i]-Br)/a; out[i+1]=Bg+(d[i+1]-Bg)/a; out[i+2]=Bb+(d[i+2]-Bb)/a; out[i+3]=Math.round(255*a) }
  im.data.set(out); ctx.putImageData(im,0,0);
  Bf.tb=TB; Bf.row=R0;   // 2.0 第七個大腦:底色的雜訊門檻、只看圖片左右邊緣的每列底色(人物裡面被去背誤吃時,平滑底色圖會被衣服的顏色帶偏),換衣合成(fuseWithPrior)用
  return Bf;
}

function hasAlpha(ctx,W,H){const d=ctx.getImageData(0,0,W,8).data; let z=0; for(let i=3;i<d.length;i+=4) if(d[i]<20) z++; return z>W*2}

/* ---- 找出表情組裁切框在新圖上的位置(以臉附近的灰階比對) ---- */
function locate(oD,W,H,nD,cw,ch,face,raw){
  const [fx,fy]=face, rx0=Math.max(0,fx-90), ry0=Math.max(0,fy-100), rx1=Math.min(cw,fx+90), ry1=Math.min(ch,fy+110);
  const pts=[]; for(let y=ry0;y<ry1;y+=3) for(let x=rx0;x<rx1;x+=3){const i=(y*cw+x)*4; if(nD[i+3]>200) pts.push([x,y,gray(nD,i)])}
  const ssd=(ox,oy,step)=>{let s=0,n=0; for(let k=0;k<pts.length;k+=step){const [x,y,g]=pts[k], X=x+ox, Y=y+oy; if(X<0||Y<0||X>=W||Y>=H) {s+=4000;n++;continue}
    const i=(Y*W+X)*4; const a=oD[i+3]; const v=a<128?255:gray(oD,i); s+=(v-g)*(v-g); n++} return s/Math.max(1,n)};
  let best=[0,0],bv=1e18; const cx=Math.round((W-cw)/2);
  for(let oy=-30;oy<=70;oy+=4) for(let ox=cx-160;ox<=cx+160;ox+=4){const v=ssd(ox,oy,4); if(v<bv){bv=v;best=[ox,oy]}}
  let [bx,by]=best; bv=1e18;
  for(let oy=by-5;oy<=by+5;oy++) for(let ox=bx-5;ox<=bx+5;ox++){const v=ssd(ox,oy,1); if(v<bv){bv=v;best=[ox,oy]}}
  /* 臉的亮度跟表情組差很多的圖(泰莉的紅髮、河嵐的桃紅色西裝),只比顏色差會落在錯的位置,頭變成兩層。再用「不管亮度、只比明暗的樣子」找一次;位置差超過 1 px 而且像很多,才改用這個位置(2026-12-27) */
  const D=raw||oD, ncc=(ox,oy,step)=>{let n=0,a=0,b=0,aa=0,bb=0,ab=0; for(let k=0;k<pts.length;k+=step){const [x,y,g]=pts[k], X=x+ox, Y=y+oy; if(X<0||Y<0||X>=W||Y>=H) continue;
    const i=(Y*W+X)*4, v=D[i+3]<128?255:gray(D,i); n++; a+=v; b+=g; aa+=v*v; bb+=g*g; ab+=v*g} return n<pts.length/step*.8?-1:(ab-a*b/n)/Math.sqrt(Math.max(1,(aa-a*a/n)*(bb-b*b/n)))};
  let q=[-1,0,0]; for(let oy=-30;oy<=70;oy+=4) for(let ox=cx-160;ox<=cx+160;ox+=4){const v=ncc(ox,oy,3); if(v>q[0]) q=[v,ox,oy]}
  const qx=q[1], qy=q[2]; q=[-1,0,0]; for(let oy=qy-5;oy<=qy+5;oy++) for(let ox=qx-5;ox<=qx+5;ox++){const v=ncc(ox,oy,1); if(v>q[0]) q=[v,ox,oy]}
  if((Math.abs(q[1]-best[0])>1||Math.abs(q[2]-best[1])>1)&&q[0]>ncc(best[0],best[1],1)+.02) return {x:q[1],y:q[2],err:ssd(q[1],q[2],1),old:best};
  return {x:best[0],y:best[1],err:bv};
}

/* ---- 用「沒換衣服的底模」的精準去背當基準(2026-10-24) ----
   造型圖是從姿勢底模改出來的:頭、頭髮、手腳的位置與畫法都一樣,只有衣服不同。
   底模已經先用專門的動畫去背模型(isnet-anime)做好遮罩:站姿用表情組本身,其他姿勢用 assets/pose/cut/成員_姿勢.webp。
   每個像素比對造型圖與底模:顏色一樣 → 同一張畫,用底模的透明度(髮絲、手臂邊緣都乾淨);
   顏色不同 → 衣服變了,用遊戲自己的去背;底模那裡沒有人、造型圖又是灰底或影子 → 清掉 */
/* 換衣合成和破洞檢查共用的底模:站姿用表情組(與造型圖同一個裁切框);其他姿勢用姿勢圖去背後對到表情組的框 */
async function priorOf(f,pose,nD,cw,ch,face){
  let P=nD;
  if(pose&&pose!=="stand"&&POSE_CUT(f,pose)){
    try{ const [pi,mi]=await Promise.all([loadImg(`assets/pose/${f}_${pose}.webp`),loadImg(`assets/pose/cut/${f}_${pose}.webp`)]);
      const w=pi.naturalWidth,h=pi.naturalHeight, c=canvas(w,h), x=c.getContext("2d",{willReadFrequently:true});
      x.drawImage(mi,0,0); const md=x.getImageData(0,0,w,h).data; x.drawImage(pi,0,0); const id=x.getImageData(0,0,w,h);
      for(let i=0;i<md.length;i+=4) id.data[i+3]=md[i]; x.putImageData(id,0,0);
      const pp=locate(id.data,w,h,nD,cw,ch,face), c2=canvas(cw,ch), x2=c2.getContext("2d",{willReadFrequently:true});
      x2.drawImage(c,-pp.x,-pp.y); P=x2.getImageData(0,0,cw,ch).data }catch(e){ P=nD } }
  return P }
const morpher=(cw,ch)=>(A,r,min)=>{ const T=new Uint8Array(cw*ch), O=new Uint8Array(cw*ch);   // 方形的侵蝕(min)或膨脹,只有 0 和 1;框外當成 0
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ let m=min?1:0; for(let k=-r;k<=r;k++){ const v=x+k>=0&&x+k<cw?A[y*cw+x+k]:0; if(min?v<m:v>m) m=v } T[y*cw+x]=m }
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ let m=min?1:0; for(let k=-r;k<=r;k++){ const v=y+k>=0&&y+k<ch?T[(y+k)*cw+x]:0; if(min?v<m:v>m) m=v } O[y*cw+x]=m } return O };
/* 頭髮區:底模(或表情組)的深色或高彩度像素,先去掉細線(肩膀的輪廓線)和小塊(手指的陰影);被手臂隔開的長髮也算。含臉;黑短褲靠高度和彩度排除 */
function hairCore(P,cw,ch,face){ const N=cw*ch, [fx,fy]=face, morph=morpher(cw,ch), hs=new Uint8Array(N), K=new Uint8Array(N);
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ const p=y*cw+x, i=p*4; if(P[i+3]<60||gray(P,i)>=165) continue; const chroma=Math.max(P[i],P[i+1],P[i+2])-Math.min(P[i],P[i+1],P[i+2]); if(y<fy+380||chroma>30) hs[p]=1 }
  const core=morph(morph(hs,2,true),2,false); for(let y=0;y<fy+AXR[1];y++) for(let x=Math.max(0,fx-AXR[0]);x<Math.min(cw,fx+AXR[0]);x++) if(P[(y*cw+x)*4+3]>200) core[y*cw+x]=1;
  const seen=new Uint8Array(N); for(let p0=0;p0<N;p0++){ if(!core[p0]||seen[p0]) continue; const q=[p0]; seen[p0]=1;
    for(let h=0;h<q.length;h++){ const p=q[h], x=p%cw; for(const n of [x>0?p-1:-1,x<cw-1?p+1:-1,p-cw,p+cw]) if(n>=0&&n<N&&core[n]&&!seen[n]){ seen[n]=1; q.push(n) } }
    if(q.length>=200) for(const p of q) K[p]=1 }
  return K }
const boxer=(cw,ch)=>(A,r)=>{ const T=new Float32Array(cw*ch), O=new Float32Array(cw*ch);
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ let s=0,n=0; for(let k=-r;k<=r;k++) if(x+k>=0&&x+k<cw){ s+=A[y*cw+x+k]; n++ } T[y*cw+x]=s/n }
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ let s=0,n=0; for(let k=-r;k<=r;k++) if(y+k>=0&&y+k<ch){ s+=T[(y+k)*cw+x]; n++ } O[y*cw+x]=s/n } return O };
/* 跟人物沒有連在一起、不到 90 px 的碎點清成透明(從臉中心往下 60px 開始,頭髮附近不動),回傳清掉的像素 */
function specks(B,cw,ch,face){ const seen=new Uint8Array(cw*ch), gone=[]; for(let p0=(face[1]+60)*cw;p0<cw*ch;p0++){ if(seen[p0]||B[p0*4+3]<8) continue; const c=[p0]; let side=false; seen[p0]=1;
    for(let h=0;h<c.length;h++){ const p=c[h], x=p%cw; if(x===0||x===cw-1) side=true; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const n=p+dy*cw+dx; if(x+dx<0||x+dx>=cw||n<0||n>=cw*ch||seen[n]||B[n*4+3]<8) continue; seen[n]=1; c.push(n) } }
    if(c.length<90&&!side) for(const p of c){ B[p*4+3]=0; gone.push(p) } } return gone }   // 碰到左右框邊的是伸出去的手指,不是碎點
async function fuseWithPrior(B,rawD,Bf,W,H,pos,cw,ch,f,face,pose,nD,hqM,rehair){
  let P=await priorOf(f,pose,nD,cw,ch,face); if(rehair&&P!==nD) P=await rehair(P);
  const BGT=Math.max(8,(Bf.tb||10)*1.1);
  /* 2.0 第七個大腦:底模身體裡面多深(離身體邊緣幾 px)。新造型露出底色只會在身體邊緣(衣服比白 T 窄的地方);
     身體深處的淺色衣服就算跟底色只差一點點(淺灰底上的白衣服陰影),也不當成底色,除非幾乎完全一樣、而且沒有顏色 */
  const DP=new Uint8Array(cw*ch).fill(255); { const q=new Int32Array(cw*ch); let h=0,t=0;
    for(let p=0;p<cw*ch;p++) if(P[p*4+3]<128){ DP[p]=0; q[t++]=p }
    while(h<t){ const p=q[h++], x=p%cw; for(const n of [x>0?p-1:-1,x<cw-1?p+1:-1,p-cw,p+cw]){ if(n<0||n>=cw*ch||DP[n]!==255) continue; DP[n]=DP[p]+1; if(DP[n]<60) q[t++]=n } } }
  /* 2026-12-23(使用者回報灰邊):衣服比白 T 窄、姿勢圖的灰底又偏藍時,露出來的底色「顏色跟白 T 的陰影很像」,被當成白 T 留下來。
     每個像素改問:附近一小塊比較像底模,還是比較像底色?明顯比較像底色的就是底色 */
  const EP=new Float32Array(cw*ch), EB=new Float32Array(cw*ch);
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ const X=x+pos.x, Y=y+pos.y, p=y*cw+x; if(X<0||Y<0||X>=W||Y>=H) continue; const q=Y*W+X, j=q*4, i=p*4, k=P[i+3]/255; let e=0,b=0;
    for(let c=0;c<3;c++){ const v=rawD[j+c], bb=Bf[q*3+c]; e+=Math.abs(v-(P[i+c]*k+bb*(1-k))); b+=Math.abs(v-bb) } EP[p]=e; EB[p]=b }
  const box=boxer(cw,ch);
  const SP=box(EP,1), SB=box(EB,1), BGM=new Uint8Array(cw*ch);
  /* 2026-12-24(使用者回報:淺色的寬鬆衣服裡有一條一條的透明破洞,沿著底模身體的輪廓):衣服比底模寬時,底模的輪廓落在衣服裡面;
     淺色衣服跟白 T、膚色又很像,被當成「同一張畫」而照用底模邊緣的半透明(顏色也照半透明去扣灰,扣過頭)。兩個判斷,中一個就改用造型圖自己的去背:
     1. 底模輪廓的外面 4px 內大部分還是衣服(去背後不透明、也不是底色):輪廓在衣服裡面。
     2. 造型圖自己的去背在這一點往內縮 1px 後還是比底模不透明:這裡不是造型圖的邊緣。只用在底模這一帶是淺色的地方(皮膚、白 T);
        深色的是頭髮,髮絲之間本來就該透,不補。
     外面是底色的(真正的外輪廓、髮絲)兩個都不中,照舊用底模的,灰邊不會回來 */
  const A0=new Uint8Array(cw*ch), oN=new Float32Array(cw*ch), oC=new Float32Array(cw*ch), sL=new Float32Array(cw*ch), sA=new Float32Array(cw*ch);
  for(let p=0;p<cw*ch;p++){ const k=p*4, Pa=P[k+3]; A0[p]=B[k+3]; sA[p]=Pa; sL[p]=Pa*(P[k]*3+P[k+1]*6+P[k+2])/10; if(Pa<8){ oN[p]=1; if(A0[p]>200&&EB[p]>BGT*1.5) oC[p]=1 } }
  const bN=box(oN,4), bC=box(oC,4), bL=box(sL,3), bA=box(sA,3), covered=p=>bN[p]>.02&&bC[p]>bN[p]*.6, light=p=>bL[p]>bA[p]*175;
  const erode=(A,r)=>{ const T=new Uint8Array(cw*ch), O=new Uint8Array(cw*ch);
    for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ let m=255; for(let k=-r;k<=r;k++){ const v=x+k>=0&&x+k<cw?A[y*cw+x+k]:0; if(v<m) m=v } T[y*cw+x]=m }
    for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ let m=255; for(let k=-r;k<=r;k++){ const v=y+k>=0&&y+k<ch?T[(y+k)*cw+x]:0; if(v<m) m=v } O[y*cw+x]=m } return O };
  const IN=erode(A0,1);
  /* 2026-12-24(使用者的淺藍牛仔褲、灰藍條紋短褲、銀色外套被挖掉一塊一塊):衣服顏色跟底色幾乎一樣時,光看顏色分不出衣服和底色,
     下面「跟底色一樣就清掉」的兩步(toBg、從透明往裡走)會一路吃進衣服。有開高品質去背時改成相信它,但只信它「非常確定」的地方:
     量過模型的原始分數,真的人(包括跟底色同色的衣服)九成五以上是 0.996 以上;它把手臂和身體之間的窄縫、偏胖的輪廓誤算成人時,
     分數大多在 0.97~0.99。所以分數 0.995 以上、而且往內縮 3px 還是這麼高的地方不清,其他照舊看顏色(灰邊不會回來) */
  let sure=null; if(hqM){ const C=new Uint8Array(cw*ch); for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ const X=x+pos.x, Y=y+pos.y; if(X>=0&&Y>=0&&X<W&&Y<H&&hqM[Y*W+X]>=.995) C[y*cw+x]=255 } sure=erode(C,3) }
  const TRUST=p=>!!sure&&sure[p]===255;
  for(let y=0;y<ch;y++){ const Y=y+pos.y; for(let x=0;x<cw;x++){ const X=x+pos.x, i=(y*cw+x)*4;
    if(X<0||Y<0||X>=W||Y>=H){B[i+3]=0;continue}
    const q=Y*W+X, j=q*4, r=rawD[j],g=rawD[j+1],b=rawD[j+2], br=Bf[q*3],bg=Bf[q*3+1],bb=Bf[q*3+2];
    const db=Math.hypot(r-br,g-bg,b-bb), chr=Math.max(r,g,b)-Math.min(r,g,b), L=(r+g+b)/3, bL=(br+bg+bb)/3;
    /* 2.0 第七個大腦(使用者回報白衣服被吃掉):以前「離底色 30 以內、彩度 18 以下」就當底色,淺灰底上的白衣服、淺色衣服整片變透明。
       現在只有「跟底色一樣近」(去背量到的雜訊門檻)才算底色;灰色影子只在畫面最下面兩成(腳下的影子)才算 */
    const R=Bf.row, dr=R?Math.hypot(r-R[Y*3],g-R[Y*3+1],b-R[Y*3+2]):db;   // 身體裡面:用邊緣的每列底色比(不受誤吃的衣服影響)
    const deep=DP[y*cw+x]>16, bc=R?Math.max(R[Y*3],R[Y*3+1],R[Y*3+2])-Math.min(R[Y*3],R[Y*3+1],R[Y*3+2]):2;   // 身體深處;底色本身的彩度(灰底可能偏冷或偏暖)
    const bgLike=deep?(Math.max(db,dr)<BGT*.6&&(bc>12?Math.abs(chr-bc)<6:chr<Math.min(5,bc+3))):(Math.max(db,P[i+3]>=200?dr-4:0)<BGT&&(bc>8?chr<bc+6:chr<Math.min(12,bc+5)))||(Y>H*.8&&(chr<14&&bc<=14||bc>14&&chr>bc*.45&&chr<bc+6)&&L<bL-4&&L>bL-70);   // 比底色多一點顏色(白衣服陰影常帶紫灰)就不是底色
    const Pa=P[i+3], diff=Math.abs(r-P[i])+Math.abs(g-P[i+1])+Math.abs(b-P[i+2]);
    let a, cr=B[i],cg=B[i+1],cb=B[i+2];
    const p=y*cw+x, toBg=Pa>=60&&bgLike&&SB[p]<BGT*1.7&&SB[p]<SP[p]*.75&&!TRUST(p);   // 這一塊明顯是底色,不是底模
    if(toBg){ a=0; BGM[p]=1 }
    else if(Pa>=8&&Pa<250&&!bgLike&&(covered(p)?A0[p]:light(p)?IN[p]:0)>Pa) a=covered(p)?A0[p]:IN[p];   // 底模的輪廓在衣服裡面:用造型圖自己的去背
    else if(Pa>=8&&diff<45){ a=Pa; cr=r;cg=g;cb=b;                        // 同一張畫:用底模的透明度,並扣掉邊緣的灰
      if(a<250){const k=a/255; cr=br+(r-br)/k; cg=bg+(g-bg)/k; cb=bb+(b-bb)/k} }
    else if(Pa>=8){ if(bgLike&&B[i+3]<128) BGM[p]=1; a=bgLike&&B[i+3]<128?0:(Pa>=200&&!bgLike)?255:(B[i+3]>0?B[i+3]:(db>40?255:0)); if(a===255&&B[i+3]===0){cr=r;cg=g;cb=b} }   // 衣服變了:身體裡面(底模幾乎不透明)不是底色的就留下
    else a=bgLike&&B[i+3]<128?0:B[i+3];                                // 底模這裡沒有人:造型多出來的部分(裙擺等);去背(或高品質去背)說是人的就留
    /* 2026-12-25(鞋子旁邊的灰色地面影子):底模穿厚底白球鞋,換成高跟鞋時,球鞋的位置露出地面,影子的灰跟白鞋的陰影很像,被當成鞋子留下來。
       畫面最下面三成(膝蓋以下),高品質去背說「不是人」的地方就聽它的(B 裡已經是它算好的透明度與扣過灰的顏色) */
    if(hqM&&Pa>=8&&Y>H*.7&&hqM[q]<.5&&a>B[i+3]) continue;
    B[i]=Math.max(0,Math.min(255,cr)); B[i+1]=Math.max(0,Math.min(255,cg)); B[i+2]=Math.max(0,Math.min(255,cb)); B[i+3]=a } }
  /* 從透明的地方往裡走:緊貼外面、跟底色一樣近的像素也是底色(只走底模身體邊緣 16px 內,不會走進淺色衣服中間) */
  { const q=[]; for(let p=0;p<cw*ch;p++) if(B[p*4+3]<8) q.push(p);
    for(let h=0;h<q.length;h++){ const p=q[h], x=p%cw; for(const n of [x>0?p-1:-1,x<cw-1?p+1:-1,p-cw,p+cw]){ if(n<0||n>=cw*ch||B[n*4+3]<8||DP[n]>16||EB[n]>BGT*2.2||SB[n]>BGT*1.9||TRUST(n)) continue;
      if(P[n*4+3]>=60&&SP[n]<SB[n]) continue; B[n*4+3]=0; BGM[n]=1; q.push(n) } }
    for(const p of specks(B,cw,ch,face)) BGM[p]=1 }   // 下半身以外的零星碎點清掉;頭髮附近不動
  /* 新露出來的輪廓(在底模身體裡面):邊緣 3px 是「衣服和底色的混色」,算出透明度並把灰色扣掉,不留灰邊 */
  const E=new Uint8Array(cw*ch).fill(9), q=[]; for(let p=0;p<cw*ch;p++) if(BGM[p]){ E[p]=0; q.push(p) }
  for(let h=0;h<q.length;h++){ const p=q[h], x=p%cw; if(E[p]>=3) continue; for(const n of [x>0?p-1:-1,x<cw-1?p+1:-1,p-cw,p+cw]) if(n>=0&&n<cw*ch&&E[n]===9&&B[n*4+3]>0){ E[n]=E[p]+1; q.push(n) } }
  const S=B.slice(); for(const p of q){ if(!E[p]) continue; const x=p%cw, y=(p/cw)|0, i=p*4, X=x+pos.x, Y=y+pos.y; if(X<0||Y<0||X>=W||Y>=H) continue; const Q=Y*W+X, j=Q*4;
    let F=[0,0,0],n=0; for(let yy=Math.max(0,y-5);yy<=Math.min(ch-1,y+5);yy++) for(let xx=Math.max(0,x-5);xx<=Math.min(cw-1,x+5);xx++){ const u=yy*cw+xx; if(E[u]!==9||S[u*4+3]<250) continue; const v=((yy+pos.y)*W+xx+pos.x)*4; for(let c=0;c<3;c++) F[c]+=rawD[v+c]; n++ }
    if(!n){ if(S[i+3]>200&&EB[p]<BGT*2) B[i+3]=0; continue }
    let ff=0,cf=0; for(let c=0;c<3;c++){ const f=F[c]/n-Bf[Q*3+c]; ff+=f*f; cf+=f*(rawD[j+c]-Bf[Q*3+c]) } if(ff<400) continue;
    const a=Math.max(0,Math.min(1,cf/ff)); if(a>.96) continue; if(a<.08){ B[i+3]=0; continue }
    for(let c=0;c<3;c++) B[i+c]=Math.max(0,Math.min(255,Bf[Q*3+c]+(rawD[j+c]-Bf[Q*3+c])/a)); B[i+3]=Math.round(a*255) }
  if(hqM){ hqEdge(B,rawD,Bf,W,H,pos,cw,ch,face,P,hqM); specks(B,cw,ch,face) }
}
/* ---- 2026-12-26(放大看新打歌服發現:手指、淺色袖子、白鞋的邊緣有鋸齒和小破洞):
   上面逐個像素在「底模的透明度」和「造型圖的去背」之間二選一,相鄰的像素選到不同邊,邊緣就變成鋸齒、虛線。
   有高品質去背時,它的輪廓本來就平滑,所以頭髮以外的地方整塊改用它,再用顏色修兩件事:
   1. 它的輪廓會胖 1~2px、手臂和身體的窄縫會誤算成人:跟底色一樣的像素照顏色算透明度(附近確定是人的顏色 F 和底色 B 之間的比例)。
   2. 它漏掉、但底模確定有人而且是同一張畫的地方補回來。
   頭髮(底模頭部連過來的深色或彩色,外擴 10px)照舊用底模的髮絲;只有髮型跟底模不同的地方才用這裡的 */
function hqEdge(B,rawD,Bf,W,H,pos,cw,ch,face,P,hqM){
  const N=cw*ch, TB=Bf.tb||6, n0=TB*.8, box=boxer(cw,ch), [fx,fy]=face||[-999,-999];   // face 沒給:伸出框外的手(左右留邊),那裡沒有底模
  const morph=morpher(cw,ch);
  // 造型圖在這個框裡的原色、底色、離底色多遠、模型分數
  const R=new Float32Array(N*3), G=new Float32Array(N*3), db=new Float32Array(N), hm=new Float32Array(N), ok=new Uint8Array(N);
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ const X=x+pos.x, Y=y+pos.y; if(X<0||Y<0||X>=W||Y>=H) continue; const p=y*cw+x, q=Y*W+X; let s=0; ok[p]=1; hm[p]=hqM[q];
    for(let c=0;c<3;c++){ const v=rawD[q*4+c], b=Bf[q*3+c]; R[p*3+c]=v; G[p*3+c]=b; s+=(v-b)*(v-b) } db[p]=Math.sqrt(s) }
  /* 地面的影子(畫面最下面兩成):顏色是底色等比例變暗、而且很平滑(人的輪廓線會一下子變色)。只算它「偏離變暗的底色」多少,不算變暗多少 */
  const raw=db.slice(), FLOOR=Math.max(1,Math.ceil(H*.8)-pos.y);
  for(let y=FLOOR;y<ch-1;y++) for(let x=1;x<cw-1;x++){ const p=y*cw+x, a=p*3; if(!ok[p]||hm[p]>=.98) continue;
    const t=(R[a]*G[a]+R[a+1]*G[a+1]+R[a+2]*G[a+2])/(G[a]*G[a]+G[a+1]*G[a+1]+G[a+2]*G[a+2]||1); if(t>=1||t<.62) continue;
    let mn=999,mx=0; for(const n of [p,p-1,p+1,p-cw,p+cw]){ const L=R[n*3]+R[n*3+1]+R[n*3+2]; if(L<mn) mn=L; if(L>mx) mx=L } if(mx-mn>42) continue;
    db[p]=Math.min(db[p],Math.hypot(R[a]-t*G[a],R[a+1]-t*G[a+1],R[a+2]-t*G[a+2])) }
  const inFace=(x,y)=>Math.abs(x-fx)<AXR[0]&&Math.abs(y-fy)<AXR[1], hair=face?morph(hairCore(P,cw,ch,face),10,false):new Uint8Array(N);
  // 確定是人的地方,和它附近的平均顏色
  const s1=new Uint8Array(N), s2=new Uint8Array(N), sm=new Float32Array(N); for(let p=0;p<N;p++){ if(hm[p]>=.98) s1[p]=1; if(hm[p]>=.995) s2[p]=1 }
  const solid=morph(s1,2,true), sure=morph(s2,3,true), F=[0,1,2].map(c=>{ const A=new Float32Array(N); for(let p=0;p<N;p++) if(solid[p]) A[p]=R[p*3+c]; return box(A,6) });
  for(let p=0;p<N;p++){ if(solid[p]) sm[p]=1 } const wn=box(sm,6), dbs=box(db,2), db1=box(db,1);
  const df=new Float32Array(N); for(let p=0;p<N;p++){ let s=0; for(let c=0;c<3;c++) s+=Math.abs(R[p*3+c]-P[p*4+c]); df[p]=s; sm[p]=P[p*4+3]>=8&&s<45?1:0 } const same=box(sm,2), wide=box(sm,8);
  const cl=v=>v<0?0:v>1?1:v, nb=p=>{ const x=p%cw; return [x>0?p-1:-1,x<cw-1?p+1:-1,p-cw,p+cw] };
  /* 模型說是人的範圍裡面(離外面 3px 以上)、顏色跟底色差不多的一塊一塊:是手臂和腰之間的縫隙,還是丹寧、銀色這種跟灰底很像的衣服?
     縫隙的邊界一下子就變色,模型也比較猶豫;衣服的顏色是慢慢變的。整塊一起決定,不會挖成碎洞。
     量過 9 張圖:縫隙的分數中位數 0.38~0.90、變色的邊界佔 57% 以上;衣服是 0.89 以上、52% 以下。
     分數再高,只要一大塊的顏色跟底色幾乎一模一樣(中位數差不到雜訊的八成)也是縫隙:量過的衣服最少都差一倍以上 */
  const NEAR=n0*2.2, m3=new Uint8Array(N); for(let p=0;p<N;p++) if(hm[p]>=.3) m3[p]=1;
  const deep=morph(m3,3,true), cand=p=>deep[p]&&!sure[p]&&dbs[p]<NEAR, seen=new Uint8Array(N); let gap=new Uint8Array(N), cloth=new Uint8Array(N);
  for(let p0=0;p0<N;p0++){ if(seen[p0]||!cand(p0)) continue; const c=[p0]; seen[p0]=1; let edge=0, sharp=0;
    for(let h=0;h<c.length;h++){ const p=c[h]; for(const n of nb(p)){ if(n<0||n>=N) continue; if(cand(n)){ if(!seen[n]){ seen[n]=1; c.push(n) } continue }
      const f=p+(n-p)*4; if(f<0||f>=N) continue; edge++; if(db[f]>NEAR*2.2) sharp++ } }
    const mid=A=>c.map(p=>A[p]).sort((a,b)=>a-b)[c.length>>1], v=mid(hm);
    if(c.length<12||!(v<.86||v<.96&&sharp>edge*.55||v<.98&&sharp>edge*.7||v<.993&&(c.length>=40&&mid(raw)<n0*.78||c.length>=60&&p0>=FLOOR*cw&&mid(raw)<n0*1.3))){ if(v>=.8) for(const p of c) cloth[p]=1; continue } for(const p of c) gap[p]=1;
    /* 高跟鞋的鞋弓下面:模型常常整塊當成鞋子(分數 0.98),可是顏色跟地板一模一樣。旁邊接著的地面影子(等比例變暗、慢慢變色)一起算 */
    if(p0>=FLOOR*cw) for(let h=0;h<c.length;h++){ const p=c[h]; for(const n of nb(p)){ if(n<FLOOR*cw||n>=N||gap[n]||sure[n]||hm[n]<.3||Math.abs(raw[n]-raw[p])>9) continue; const a=n*3, t=(R[a]+R[a+1]+R[a+2])/(G[a]+G[a+1]+G[a+2]||1);
      if(t>1.08||t<.6||Math.hypot(R[a]-t*G[a],R[a+1]-t*G[a+1],R[a+2]-t*G[a+2])>n0*1.6) continue; gap[n]=seen[n]=1; db1[n]=0; c.push(n) } } }
  gap=morph(gap,3,false); cloth=morph(cloth,3,false);
  /* 四周都是人、中間一小塊模型沒把握(衣服上的銀色小星星、亮片),顏色又明顯不是底色:是花樣,不是洞 */
  const spot=new Uint8Array(N), s3=new Uint8Array(N); for(let p0=0;p0<N;p0++){ if(s3[p0]||hm[p0]>=.9||!ok[p0]) continue; const c=[p0]; s3[p0]=1; let out=0;
    for(let h=0;h<c.length;h++) for(const n of nb(c[h])){ if(n<0||n>=N||!ok[n]){ out=1; continue } if(!s3[n]&&hm[n]<.9){ s3[n]=1; c.push(n) } }
    if(out||c.length>90) continue; const L=c.map(p=>raw[p]).sort((a,b)=>a-b); if(L[c.length>>1]>n0*3) for(const p of c) spot[p]=1 }
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ const p=y*cw+x, i=p*4; if(!ok[p]) continue;
    // 底模是頭髮、這裡卻是大衣:淺灰紫的布跟半透明的髮絲顏色很像,小範圍看會像「同一張畫」。放大範圍看大多不同、模型又非常確定,就是衣服
    const over=wide[p]<.62&&(sure[p]&&raw[p]>n0*1.6||cloth[p]&&y>fy+60);
    if(inFace(x,y)||hair[p]&&!over&&(same[p]>.5||y<fy-140)) continue;
    const hc=cl((hm[p]-.12)/.76); let a=1;
    if(!sure[p]&&!spot[p]){
      if(gap[p]||!deep[p]||hc<.999&&!(cloth[p]&&(!hair[p]||y>fy+60)||!hair[p]&&hm[p]>=.7&&raw[p]>n0*1.6)){ let dF=45; if(wn[p]>.004){ let s=0; for(let c=0;c<3;c++){ const v=F[c][p]/wn[p]-G[p*3+c]; s+=v*v } s=Math.sqrt(s); dF=s>28?s*.8:0 }
        a=Math.min(hc,dF?cl((db1[p]-n0)/Math.max(dF-n0,8)):gap[p]?cl((db1[p]-n0)/24):1) }    // 輪廓和縫隙:照顏色算透明度。dF=0:衣服跟底色太像,顏色分不出來,只聽模型的(已經判定是縫隙的還是照顏色:白靴的鞋弓下面)
      if(P[i+3]>=250&&same[p]>.7&&db[p]>TB*3&&hm[p]<.9&&(hm[p]>=.5||y+pos.y<=H*.7)) a=1 }
    const k=Math.max(a,.08); for(let c=0;c<3;c++) B[i+c]=Math.max(0,Math.min(255,G[p*3+c]+(R[p*3+c]-G[p*3+c])/k)); B[i+3]=Math.round(a*255) }
}
/* ---- 2026-12-26(放大看 90 套新造型發現:耳環變淡、髮簪和頭髮之間斷開、皇冠底下缺一條、脖子旁的髮絲被水平切斷):
   頭部是把表情組疊上去的,逐個像素比顏色決定用誰的;飾品的細桿、鍊子、邊緣是半透明的,每次都被表情組的「這裡沒有人」清掉。
   改成先整塊找出「造型自己的東西」:把表情組疊在底色上,跟造型圖的原色比,差很多的地方當種子,沿著連在一起、也有差別的像素長出去(細桿、鍊子跟著帶進來)。
   這些地方只用造型圖,透明度照顏色和模型分數算;own = 造型自己的,haze = 表情組半透明的地方在造型圖裡是不是真的有髮絲(沒有就是舊底色留下的一片灰霧) */
function headOwn(B,rawD,Bf,W,H,pos,cw,ch,nD,hqM,mask,neck,yEnd,hairZ,hair,RS){
  const N=cw*ch, TB=Bf.tb||6, n0=TB*.8, box=boxer(cw,ch), morph=morpher(cw,ch), cl=v=>v<0?0:v>1?1:v, Y1=Math.min(ch,yEnd+70), yB=Math.min(ch,yEnd+56);
  const own=new Uint8Array(N), haze=new Float32Array(N).fill(1), d0=new Float32Array(N), db=new Float32Array(N), hm=new Float32Array(N), ok=new Uint8Array(N), near=new Uint8Array(N), m3=new Uint8Array(N), big=new Uint8Array(N), hl=new Uint8Array(N), s1=new Uint8Array(N);
  // 附近頭髮的平均顏色(表情組的實心深色)和附近確定是人的顏色
  const hw=new Float32Array(N), HC=[0,1,2].map(()=>new Float32Array(N)); for(let p=0;p<Y1*cw;p++){ const i=p*4; if(nD[i+3]>=250&&gray(nD,i)<165){ hw[p]=1; for(let c=0;c<3;c++) HC[c][p]=nD[i+c] } }
  const hn=box(hw,14), HH=HC.map(A=>box(A,14));
  for(let y=0;y<Y1;y++) for(let x=0;x<cw;x++){ const X=x+pos.x, Y=y+pos.y; if(X<0||Y<0||X>=W||Y>=H) continue; const p=y*cw+x, q=Y*W+X, a=nD[p*4+3]/255; ok[p]=1; hm[p]=hqM[q]; if(hm[p]>=.3) m3[p]=1; if(hm[p]>=.98) s1[p]=1;
    let s=0,d=0,t=0,l=0; const v=[0,0,0], g=[0,0,0]; for(let c=0;c<3;c++){ v[c]=rawD[q*4+c]; const b=g[c]=Bf[q*3+c]; s+=(v[c]-b)*(v[c]-b); d+=Math.abs(v[c]-(nD[p*4+c]*a+b*(1-a))); if(hn[p]>.002){ const u=HH[c][p]/hn[p]-b; t+=(v[c]-b)*u; l+=u*u } }
    db[p]=Math.sqrt(s); d0[p]=d; if(db[p]>n0*2) near[p]=1; if(d>(mask[p]>=.35?110:60)) big[p]=1;
    if(l>100){ const k=cl(t/l); let e=0; for(let c=0;c<3;c++){ const u=HH[c][p]/hn[p]-g[c]; e+=(v[c]-g[c]-k*u)**2 } if(e<24*24) hl[p]=1 } }   // 頭髮和底色混出來的顏色:是髮絲,不是飾品
  const db1=box(db,1), nr=morph(near,2,false), deep=morph(m3,3,true), solid=morph(s1,2,true), sw=box(solid,6), F=[0,1,2].map(c=>{ const A=new Float32Array(N); for(let p=0;p<N;p++) if(solid[p]){ const x=p%cw+pos.x, y=((p/cw)|0)+pos.y; A[p]=rawD[(y*W+x)*4+c] } return box(A,6) });
  const s7=morph(big,3,true), s5=morph(big,2,true), s3=morph(big,1,true), q=[], LIM=.8;
  for(let p=0;p<yEnd*cw;p++){ if(mask[p]>=LIM||!ok[p]) continue; const solidE=nD[p*4+3]>=250; if(solidE?s3[p]&&!hl[p]&&d0[p]>80:db[p]>n0*3&&(s7[p]&&hm[p]>=.9&&deep[p]||s3[p]&&!hl[p])){ own[p]=1; q.push(p) } }
  for(let h=0;h<q.length;h++){ const p=q[h], x=p%cw; for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){ if(x+i<0||x+i>=cw) continue; const n=p+j*cw+i; if(n<0||n>=yEnd*cw||own[n]||!ok[n]||d0[n]<=42||mask[n]>=LIM) continue; if(nD[n*4+3]>=250?hl[n]||d0[n]<=55:db[n]<=n0*2||hl[n]&&!(hm[n]>=.9&&deep[n])) continue; own[n]=1; q.push(n) } }
  // 脖子以下、離頭髮遠的是肩膀,輪廓前面已經處理好
  for(let p=neck*cw;p<yEnd*cw;p++) if(own[p]&&!hair[p]&&hm[p]<.9) own[p]=0;
  // 顏色離底色不遠、模型也不覺得是人的小塊,或整塊都沒有實心的地方:是頭髮輪廓旁邊的反光,不是飾品
  const sc=new Uint8Array(N); for(const p0 of q){ if(sc[p0]) continue; const c=[p0]; sc[p0]=1; let s=0,t=0,g=0; for(let h=0;h<c.length;h++){ const p=c[h], x=p%cw; s+=hm[p]; t+=db[p]; if(hm[p]>=.9||nD[p*4+3]>=250) g++; for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){ const n=p+j*cw+i; if(x+i>=0&&x+i<cw&&n>=0&&n<yEnd*cw&&own[n]&&!sc[n]){ sc[n]=1; c.push(n) } } } if(s<c.length*.5&&(c.length<90&&t<c.length*55||g<c.length*.08&&t<c.length*90)) for(const p of c) own[p]=0 }
  // 頭髮之間、脖子和髮絲之間露出來的底色:顏色跟底色一模一樣的一塊(表情組在這裡不是實心),整塊透明
  const bgc=p=>ok[p]&&hairZ[p]&&!own[p]&&(nD[p*4+3]<115||grayE(p))&&(db1[p]<n0*.95||hm[p]<.96&&db1[p]<n0*3.6)&&mask[p]<.35, grayE=p=>{ const u=((((p/cw)|0)+pos.y)*W+p%cw+pos.x)*3; return Math.abs(nD[p*4]-Bf[u])+Math.abs(nD[p*4+1]-Bf[u+1])+Math.abs(nD[p*4+2]-Bf[u+2])<48 }, sn=new Uint8Array(N), bgz=new Uint8Array(N);
  for(let p0=0;p0<yB*cw;p0++){ if(sn[p0]||!bgc(p0)) continue; const c=[p0]; sn[p0]=1; for(let h=0;h<c.length;h++){ const p=c[h], x=p%cw; for(const n of [x>0?p-1:-1,x<cw-1?p+1:-1,p-cw,p+cw]) if(n>=0&&n<yB*cw&&!sn[n]&&bgc(n)){ sn[n]=1; c.push(n) } } if(c.length>=14&&c.map(p=>hm[p]).sort((a,b)=>a-b)[c.length>>1]<.94) for(const p of c) bgz[p]=1 }
  // 一路連到肩膀的是衣服(高領、連帽、圍巾):輪廓前面已經處理得很平滑,只標成「不要疊表情組」
  const cloth=new Uint8Array(N), qc=[]; for(let x=0;x<cw;x++){ const p=(yEnd-1)*cw+x; if(own[p]&&hm[p]>=.9){ cloth[p]=1; qc.push(p) } }
  for(let h=0;h<qc.length;h++){ const p=qc[h], x=p%cw; for(const n of [x>0?p-1:-1,x<cw-1?p+1:-1,p-cw,p+cw]) if(n>=0&&n<yEnd*cw&&own[n]&&!cloth[n]){ cloth[n]=1; qc.push(n) } }
  if(qc.length>=300) for(const p of qc) own[p]=0; else cloth.fill(0);
  // rescueHead 找回來的髮飾:一定是造型自己的,不是頭髮之間露出來的底色
  const rs=p=>{ if(!RS||mask[p]>=LIM) return 0; const X=p%cw+pos.x, Y=((p/cw)|0)+pos.y; return X>=0&&Y>=0&&X<W&&Y<H?RS[Y*W+X]:0 }; if(RS) for(let p=0;p<yEnd*cw;p++) if(ok[p]&&rs(p)){ own[p]=1; cloth[p]=bgz[p]=0 }
  const O=morph(own,1,false), CK=morph(cloth,2,false);
  for(let p=0;p<yB*cw;p++){ if(!ok[p]) continue; const ea=nD[p*4+3]/255, i=p*4; if(bgz[p]&&!O[p]){ haze[p]=0; B[i+3]=0; O[p]=1; continue } if(p>=yEnd*cw){ O[p]=0; continue }
    if(ea<.98) haze[p]=Math.max(nr[p]?cl((db1[p]-n0)/(n0*2.5)):0,cl((ea-.3)/.25));
    if(CK[p]){ O[p]=mask[p]<.35&&B[i+3]>=8?1:0; continue }
    if(!O[p]||mask[p]>=LIM){ O[p]=0; continue } const X=p%cw+pos.x, Y=((p/cw)|0)+pos.y, u=Y*W+X;
    let dF=45; if(sw[p]>.004){ let s=0; for(let c=0;c<3;c++) s+=(F[c][p]/sw[p]-Bf[u*3+c])**2; dF=Math.max(28,Math.min(110,Math.sqrt(s)*.8)) }
    let a=deep[p]&&hm[p]>=.9||rs(p)===2?1:cl((db[p]-n0)/(dF-n0)); a=Math.max(a,ea*haze[p]);
    if(!own[p]&&a<.04){ O[p]=0; continue }
    const k=Math.max(a,.12); for(let c=0;c<3;c++){ const g=Bf[u*3+c]; B[i+c]=Math.max(0,Math.min(255,g+(rawD[u*4+c]-g)/(ea>.6&&!bgz[p]?1:k))) } B[i+3]=Math.round(a*255) }
  return {own:O,haze,d0,db1,n0} }
const POSE_CUT=(f,pose)=>!!(window.POSE_ASSETS||{})[f+"_"+pose];

/* ---- 高品質去背(2026-10-29,免費):Hugging Face 的動漫人物去背模型 skytnt/anime-seg(ISNet,Apache-2.0,176 MB),
   在瀏覽器裡用 onnxruntime-web 跑(不送到任何伺服器、不花錢)。第一次會下載模型,存在瀏覽器的快取裡,之後不用再下載。
   模型給乾淨的人物輪廓(頭髮邊緣不會有碎點),邊緣的顏色再用灰底去背算出的底色場把灰色扣掉(不會有灰邊)。
   預設只在電腦上用(手機記憶體不夠、也比較慢);選單裡可以改。失敗就自動退回原本的去背 ---- */
const HQ_URL=window.HQ_TEST?.model||"https://huggingface.co/skytnt/anime-seg/resolve/main/isnetis.onnx", ORT_VER="1.20.1", ORT_CDN=window.HQ_TEST?.ort||`https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VER}/dist/`;   // HQ_TEST:測試時改用本機檔案
const hqMode=()=>{ try{ return localStorage.getItem("kpopGame.hqcut")||"auto" }catch(e){ return "auto" } };
window.hqCutOn=()=>{ const m=hqMode(); if(m==="on") return true; if(m==="off") return false; return !window.isNative&&!/Android|iPhone|iPad/i.test(navigator.userAgent)&&(navigator.deviceMemory||8)>=4 };
let HQ_SESS=null, HQ_LOAD=null;
function loadScript(src){ return new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>no(new Error("載入失敗:"+src)); document.head.appendChild(s) }) }
async function hqSession(onProg){ if(HQ_SESS) return HQ_SESS; if(HQ_LOAD) return HQ_LOAD;
  HQ_LOAD=(async()=>{ if(!window.ort) await loadScript(ORT_CDN+"ort.min.js"); ort.env.wasm.wasmPaths=ORT_CDN; ort.env.wasm.numThreads=Math.min(4,navigator.hardwareConcurrency||2);
    let buf=null, cache=null; try{ cache=await caches.open("kpop-models"); const hit=await cache.match(HQ_URL); if(hit) buf=await hit.arrayBuffer() }catch(e){}
    if(!buf){ const r=await fetch(HQ_URL); if(!r.ok) throw new Error("模型下載失敗 "+r.status); const total=+r.headers.get("content-length")||176e6, rd=r.body.getReader(), parts=[]; let got=0;
      for(;;){ const {done,value}=await rd.read(); if(done) break; parts.push(value); got+=value.length; onProg?.(got/total) }
      const all=new Uint8Array(got); let o=0; for(const p of parts){ all.set(p,o); o+=p.length } buf=all.buffer;
      try{ await cache?.put(HQ_URL,new Response(all.slice(0),{headers:{"Content-Type":"application/octet-stream"}})) }catch(e){} }
    HQ_SESS=await ort.InferenceSession.create(buf,{executionProviders:["wasm"],graphOptimizationLevel:"all"}); return HQ_SESS })();
  try{ return await HQ_LOAD }catch(e){ HQ_LOAD=null; throw e } }
window.hqCutPrepare=hqSession;
/* 模型的人物遮罩(0~1),大小跟原圖一樣 */
async function hqMask(srcCanvas,W,H){ const sess=await hqSession(); const S=1024, c=canvas(S,S), x=c.getContext("2d",{willReadFrequently:true}); x.imageSmoothingQuality="high"; x.drawImage(srcCanvas,0,0,S,S);
  const d=x.getImageData(0,0,S,S).data, inp=new Float32Array(3*S*S), M=[.485,.456,.406];
  for(let i=0,p=0;p<S*S;p++,i+=4){ inp[p]=d[i]/255-M[0]; inp[S*S+p]=d[i+1]/255-M[1]; inp[2*S*S+p]=d[i+2]/255-M[2] }
  const out=await sess.run({[sess.inputNames[0]]:new ort.Tensor("float32",inp,[1,3,S,S])}), y=out[sess.outputNames[0]].data;
  let mn=Infinity,mx=-Infinity; for(let i=0;i<S*S;i++){ const v=y[i]; if(v<mn) mn=v; if(v>mx) mx=v }
  const mc=canvas(S,S), mx2=mc.getContext("2d",{willReadFrequently:true}), md=mx2.createImageData(S,S);
  for(let i=0;i<S*S;i++){ const v=(y[i]-mn)/(mx-mn+1e-8)*255; md.data[i*4]=md.data[i*4+1]=md.data[i*4+2]=255; md.data[i*4+3]=v }
  mx2.putImageData(md,0,0); const big=canvas(W,H), bx=big.getContext("2d",{willReadFrequently:true}); bx.imageSmoothingQuality="high"; bx.drawImage(mc,0,0,W,H);
  const bd=bx.getImageData(0,0,W,H).data, m=new Float32Array(W*H); for(let p=0;p<W*H;p++) m[p]=bd[p*4+3]/255; return m }
/* 用模型的遮罩重新合成:輪廓用模型的,邊緣的顏色扣掉灰底(底色場 Bf) */
function hqCompose(ox,W,H,rawD,Bf,m){ const im=ox.getImageData(0,0,W,H), o=im.data;
  for(let p=0;p<W*H;p++){ const i=p*4; let a=(m[p]-.12)/.76; a=a<0?0:a>1?1:a;
    if(a>=.999){ o[i]=rawD[i]; o[i+1]=rawD[i+1]; o[i+2]=rawD[i+2]; o[i+3]=255; continue }
    if(a<=0){ o[i+3]=0; continue } const k=Math.max(a,.05);
    for(let c=0;c<3;c++){ const B=Bf?Bf[p*3+c]:rawD[i+c]; o[i+c]=Math.max(0,Math.min(255,(rawD[i+c]-(1-a)*B)/k)) } o[i+3]=Math.round(a*255) }
  ox.putImageData(im,0,0) }

/* ---- 2026-12-27(放大檢查 442 位時發現:日和的銀色皇冠中間缺一塊、藍白髮帶只剩碎片):髮飾的顏色跟底色太像時,
   去背模型會說「這裡沒有人」(髮帶),或後面把同色的面當成頭髮之間露出來的底色挖空(皇冠)。
   頭是同一張畫:把表情組疊在底色上跟造型圖比,不一樣的就是造型自己的東西;連同外框圍起來的面算一塊。夠厚、夠大、連著人、有一部分跟底色差很多、又不是頭髮色的,才算髮飾。
   回傳整張圖大小的標記(2=髮飾裡面,一定是實心;1=邊緣,透明度照顏色算),並把模型分數補上;沒有就回傳 null,後面跟以前完全一樣 */
function rescueHead(rawD,Bf,W,H,m,pos,cw,ch,nD,face){
  const X0=Math.max(0,pos.x-90), X1=Math.min(W,pos.x+cw+90), Y0=Math.max(0,pos.y-40), Y1=Math.min(H,pos.y+face[1]+115), w=X1-X0, h=Y1-Y0, N=w*h; if(w<50||h<50) return null;
  const box=boxer(w,h), morph=morpher(w,h), n0=(Bf.tb||6)*.8, F=()=>new Float32Array(N), B8=()=>new Uint8Array(N), cl=v=>v<0?0:v>1?1:v, Qo=p=>(Y0+((p/w)|0))*W+X0+p%w;
  const hm=F(), ea=F(), D=[F(),F(),F()], RD=[F(),F(),F()], hw=F(), HC=[F(),F(),F()], G=[0,0,0]; let gn=0;
  for(let p=0;p<N;p++){ const X=X0+p%w, Y=Y0+((p/w)|0), q=Y*W+X, x=X-pos.x, y=Y-pos.y, e=x>=0&&y>=0&&x<cw&&y<ch?(y*cw+x)*4:-1, a=e<0?0:nD[e+3]/255; hm[p]=m[q]; ea[p]=a;
    for(let c=0;c<3;c++){ const g=Bf[q*3+c]; D[c][p]=rawD[q*4+c]-(a?nD[e+c]*a+g*(1-a):g); RD[c][p]=rawD[q*4+c]-g }
    if(a>=.98&&gray(nD,e)<165){ hw[p]=1; gn++; for(let c=0;c<3;c++){ HC[c][p]=nD[e+c]; G[c]+=nD[e+c] } } }
  if(gn<200) return null; const V=D.map(A=>box(A,1)), RV=RD.map(A=>box(A,1)), hn=box(hw,18), HH=HC.map(A=>box(A,18)), DN=box(D[0].map((v,p)=>Math.hypot(v,D[1][p],D[2][p])),1), RN=box(RD[0].map((v,p)=>Math.hypot(v,RD[1][p],RD[2][p])),1), dv=F(), S=B8(), M=B8(), Q=B8(), body=B8(), FR=B8();
  for(let p=0;p<N;p++){ dv[p]=Math.max(Math.hypot(V[0][p],V[1][p],V[2][p]),DN[p]*.9-n0);   // 藍白花樣平均起來會變成底色的灰藍,所以也看「每個像素差多少」的平均
    if(ea[p]>=.9){ body[p]=S[p]=1; continue } if(RN[p]<n0*2.2&&hm[p]<.85) continue;   // 就是底色、模型也說沒有人:是表情組的髮髻比造型圖大一點而已,不是髮飾
    if(dv[p]>Math.max(n0*2.2,11)+ea[p]*30) M[p]=S[p]=1; else if(hm[p]>=.98) S[p]=body[p]=1; if(dv[p]<=45) continue;
    // 顏色落在「附近頭髮的顏色和底色之間」的是飄出來的髮絲,不是飾品
    let t=0,l=0; const u=[0,0,0], q=Qo(p)*3; for(let c=0;c<3;c++){ u[c]=(hn[p]>.004?HH[c][p]/hn[p]:G[c]/gn)-Bf[q+c]; t+=RV[c][p]*u[c]; l+=u[c]*u[c] } const k=l>100?Math.max(0,Math.min(1.3,t/l)):0; let e=0; for(let c=0;c<3;c++) e+=(RV[c][p]-k*u[c])**2; if(k<=.05||e>=900) Q[p]=1 }
  // 髮絲和髮絲中間的底色(附近的顏色大多落在頭髮和底色之間):模型有時會說是人,但不是髮飾
  { const h1=F(), q1=F(); for(let p=0;p<N;p++){ if(Math.hypot(RV[0][p],RV[1][p],RV[2][p])<22) continue; const u=[0,0,0], q=Qo(p)*3; let t=0,l=0,e=0; for(let c=0;c<3;c++){ u[c]=(hn[p]>.004?HH[c][p]/hn[p]:G[c]/gn)-Bf[q+c]; t+=RV[c][p]*u[c]; l+=u[c]*u[c] } const k=l>100?Math.max(0,Math.min(1.3,t/l)):0; for(let c=0;c<3;c++) e+=(RV[c][p]-k*u[c])**2; if(k>.15&&e<900) h1[p]=1; else if(k<=.05||e>=900) q1[p]=1 }
    const a1=box(h1,4), a2=box(q1,4); for(let p=0;p<N;p++) if(ea[p]<.9&&a1[p]>.12&&a1[p]>a2[p]*1.5&&(RN[p]<n0*3||!Q[p])) FR[p]=1 }
  // 外框接起來(斷 4 px 以內),圍在裡面的補滿;外框要有四成以上是髮飾自己的(頭髮和脖子圍出來的空隙不算)
  const C=morph(morph(S,2,false),2,true), fill=B8(), seen=B8(), nb=(p,f)=>{ const x=p%w; if(x>0) f(p-1); if(x<w-1) f(p+1); if(p>=w) f(p-w); if(p<N-w) f(p+w) }; for(let p=0;p<N;p++) if(S[p]) C[p]=1;
  for(let p0=0;p0<N;p0++){ if(C[p0]||seen[p0]) continue; const c=[p0]; seen[p0]=1; let out=0,e=0,o=0; for(let i=0;i<c.length;i++){ const p=c[i], x=p%w; if(x===0||x===w-1||p<w||p>=N-w) out=1; nb(p,n=>{ if(C[n]){ e++; if(!body[n]) o++; return } if(!seen[n]){ seen[n]=1; c.push(n) } }) }
    if(!out&&c.length<=1600&&o>=e*.4) for(const p of c) fill[p]=1 }
  // 只留厚的(7 px 以上;髮絲和頭髮外圍的光暈是細的),而且離「差很多的地方」不遠
  let T=B8(); const U=B8(), nq=morph(Q,10,false); for(let p=0;p<N;p++){ if(!body[p]&&nq[p]&&!FR[p]&&(fill[p]&&hm[p]>=.8||C[p]&&(dv[p]>26||hm[p]>=.85))) T[p]=1 }
  { const t=morph(morph(T,2,false),2,true); for(let p=0;p<N;p++){ if(t[p]&&!body[p]&&!FR[p]&&(M[p]||hm[p]>=.85)) T[p]=1; U[p]=T[p]||ea[p]>=.9?1:0 } }
  const O=morph(morph(U,3,true),3,false); for(let p=0;p<N;p++) if(!T[p]) O[p]=0;
  const near=morph(body,4,false), K=B8(), s2=B8(), dbg=[]; let any=0;
  for(let p0=0;p0<N;p0++){ if(!O[p0]||s2[p0]) continue; const c=[p0]; s2[p0]=1; let touch=0,st=0,lo=0,same=0,bx=[1e9,1e9,0,0]; for(let i=0;i<c.length;i++){ const p=c[i], x=p%w, y=(p/w)|0; if(near[p]) touch++; if(Q[p]) st++; if(hm[p]<.5&&dv[p]>26) lo++; if(hm[p]>=.85&&DN[p]<n0*1.8) same++; bx=[Math.min(bx[0],x),Math.min(bx[1],y),Math.max(bx[2],x),Math.max(bx[3],y)]; nb(p,n=>{ if(O[n]&&!s2[n]){ s2[n]=1; c.push(n) } }) }
    const good=c.length>=170&&touch>=4&&st>=c.length*.3&&(lo>=Math.max(60,c.length*.25)||same>=25)&&(bx[1]+bx[3])/2+Y0<pos.y+face[1]+55;   // 模型本來就認得、顏色也分得開的髮飾不用動(lo=模型說沒有人的,same=顏色跟底色一樣的)。中心在下巴以下的是肩膀和領口(底模的肩膀比較寬),不是髮飾
    if(c.length>=60&&st>=20) dbg.push([good?1:0,c.length,touch,st,lo,same,bx[0]+X0,bx[1]+Y0,bx[2]+X0,bx[3]+Y0]); if(good){ any=1; for(const p of c) K[p]=1 } }
  // 飾品和頭髮之間露出來的底色(跟底色一樣、模型也沒把握的一整塊)不算
  { const f=B8(), sb=B8(); for(let p=0;p<N;p++) if(K[p]&&DN[p]<n0*1.8&&hm[p]<.85) f[p]=1; for(let p0=0;p0<N;p0++){ if(!f[p0]||sb[p0]) continue; const c=[p0]; sb[p0]=1; for(let i=0;i<c.length;i++) nb(c[i],n=>{ if(f[n]&&!sb[n]){ sb[n]=1; c.push(n) } }); if(c.length>=10) for(const p of c) K[p]=0 }
    // 蝴蝶結的圈裡面看得到的底色:平平的一大塊跟底色一模一樣,模型說是人也不算(皇冠的面有明暗,不會這麼平)
    f.fill(0); sb.fill(0); for(let p=0;p<N;p++) if(K[p]&&DN[p]<n0*1.4) f[p]=1; for(let p0=0;p0<N;p0++){ if(!f[p0]||sb[p0]) continue; const c=[p0]; sb[p0]=1; for(let i=0;i<c.length;i++) nb(c[i],n=>{ if(f[n]&&!sb[n]){ sb[n]=1; c.push(n) } }); if(c.length>=40) for(const p of c) K[p]=0 } }
  window.__RZ=dbg; if(!any) return null;
  const R=new Uint8Array(W*H), K2=B8(); for(let p=0;p<N;p++) K2[p]=K[p]||ea[p]>=.98?1:0; const IN=morph(K2,1,true);
  for(let p=0;p<N;p++) if(K[p]){ const q=Qo(p); R[q]=IN[p]?2:1; m[q]=IN[p]?1:Math.max(m[q],.12+.76*cl((dv[p]-n0)/35)) }
  return R }

/* ---- 2026-12-27:貓耳、鹿角、小皇冠比頭髮高,尖端超出表情組的框,立繪的上緣會切成平的(610 位裡有 9 位)。
   框不能改(眨眼、殘影都照這個框對位),改成把「超出框的那個髮飾」上下壓短一點點放進來:框上緣到髮飾底部(最多 90 px)之間平滑壓縮,底部不動;頭髮和臉完全不動,原本被髮飾蓋住的頭髮用表情組補上。
   在去背之前直接改造型圖的像素(rawD)和模型分數(m),後面的步驟不用知道這件事。回傳壓了幾 px(ov)和髮飾現在的位置(R,標記跟 rescueHead 一樣);沒有超出框就回傳 null */
function tipFit(rawD,Bf,W,H,m,pos,cw,ch,nD,face){
  const cx=pos.x+face[0], X0=Math.max(0,cx-150), X1=Math.min(W,cx+150), BM=90, w=X1-X0, h=pos.y+BM, N=w*h, Qo=p=>((p/w)|0)*W+X0+p%w; if(pos.y<2||w<50) return null;
  const morph=morpher(w,h), box=boxer(w,h), n0=(Bf.tb||6)*.8, cl=v=>v<0?0:v>1?1:v, c=new Uint8Array(N), E=new Float32Array(N*4), df=new Float32Array(N), mm=new Float32Array(N);
  for(let p=0;p<N;p++){ const q=Qo(p), X=q%W, y=((p/w)|0)-pos.y, x=X-pos.x, e=y>=0&&x>=0&&x<cw&&y<ch?(y*cw+x)*4:-1, a=e<0?0:nD[e+3]/255; let d=0; for(let k=0;k<3;k++){ E[p*4+k]=e<0?Bf[q*3+k]:nD[e+k]*a+Bf[q*3+k]*(1-a); d+=(rawD[q*4+k]-E[p*4+k])**2 } E[p*4+3]=a; df[p]=Math.sqrt(d); mm[p]=m[q] }
  const ds=box(df,1); for(let p=0;p<N;p++){ const a=E[p*4+3]; if(a<.5) mm[p]=Math.max(mm[p],cl((ds[p]-n0*1.5)/40)*.88); if(mm[p]>=.3&&(a<.5?ds[p]>n0*1.5:df[p]>30)) c[p]=1 }   // 銀色的蝴蝶結模型也會漏認,所以也看顏色差多少
  let nE=0,nC=0,nF=0,nG=0; for(let p=pos.y*w;p<N;p++) if(E[p*4+3]>=.98){ nE++; if(c[p]) nC++; const fy=((p/w)|0)-pos.y-face[1], fx=p%w+X0-cx; if(Math.hypot(fx/60,fy/75)<1){ nF++; if(c[p]) nG++ } } if(nE&&nC/nE>.46||nF>=400&&nG/nF>.3) return null;   // 頭跟表情組沒對齊的舊圖(顏色差太多):補上去的頭髮和額頭會重複,不壓,維持原樣
  // 頭髮旁邊飄出來的髮絲(顏色在頭髮和底色之間、細的)和髮絲中間的底色不是髮飾,不跟著壓
  const FR=new Uint8Array(N);
  { const F=()=>new Float32Array(N), RD=[F(),F(),F()], HC=[F(),F(),F()], hw=F(), S1=F(), S2=F(), so=new Uint8Array(N), G=[0,0,0]; let gn=0;
    for(let p=0;p<N;p++){ const q=Qo(p); let d=0; for(let k=0;k<3;k++){ RD[k][p]=rawD[q*4+k]-Bf[q*3+k]; d+=RD[k][p]**2 } if(d>40*40) so[p]=1; if(E[p*4+3]>=.98&&gray(E,p*4)<165){ hw[p]=1; gn++; for(let k=0;k<3;k++){ HC[k][p]=E[p*4+k]; G[k]+=E[p*4+k] } } }
    if(gn>=200){ const RV=RD.map(A=>box(A,1)), hn=box(hw,18), HH=HC.map(A=>box(A,18)), T=morph(morph(morph(so,2,true),2,false),3,false);
      for(let p=0;p<N;p++){ if(Math.hypot(RV[0][p],RV[1][p],RV[2][p])<22) continue; const u=[0,0,0], q=Qo(p)*3; let t=0,l=0,e=0; for(let k=0;k<3;k++){ u[k]=(hn[p]>.004?HH[k][p]/hn[p]:G[k]/gn)-Bf[q+k]; t+=RV[k][p]*u[k]; l+=u[k]*u[k] } const z=l>100?Math.max(0,Math.min(1.3,t/l)):0; for(let k=0;k<3;k++) e+=(RV[k][p]-z*u[k])**2; if(z>.15&&e<900) S1[p]=1; else if(z<=.05||e>=900) S2[p]=1 }
      const m0=F(); for(let p=0;p<N;p++) m0[p]=m[Qo(p)]; const a1=box(S1,4), a2=box(S2,4), bm=box(m0,2), e1=new Uint8Array(N); for(let p=0;p<N;p++) if(E[p*4+3]>=.98) e1[p]=1; const nr=morph(e1,14,false);   /* 只看離頭髮 14 px 以內的,銀色皇冠伸出去的羽毛不算 */ for(let p=(pos.y+16)*w;p<N;p++) if(c[p]&&!T[p]&&nr[p]&&E[p*4+3]<.98&&a1[p]>.12&&a1[p]>a2[p]*1.5&&bm[p]<.955){ FR[p]=1; if(bm[p]<.88) c[p]=0 } } }
  // 只要夠厚的(頭髮外圍的一兩 px 誤差不算),而且一路連到框外的那幾塊
  const O1=morph(morph(c,1,true),1,false); let O=morph(morph(c,2,true),2,false); for(let p=0;p<N;p++) O[p]=c[p]&&(O[p]||O1[p]&&(p<(pos.y+16)*w||ds[p]>70))?1:0;   // 蝴蝶結的圈比較細,框附近放寬到 3 px
  for(let k=0;k<6;k++){ const g=morph(O,1,false); for(let p=0;p<N;p++) O[p]=g[p]&&c[p]&&(k<2||E[p*4+3]<.5)?1:O[p] }
  const L=new Uint8Array(N), q=[]; for(let p=0;p<pos.y*w;p++) if(O[p]){ L[p]=1; q.push(p) } for(let i=0;i<q.length;i++){ const p=q[i], x=p%w; for(const n of [x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(n>=0&&n<N&&O[n]&&!L[n]){ L[n]=1; q.push(n) } }
  const up=q.filter(p=>p<pos.y*w); if(q.length<60||up.length<12) return null; const ov=pos.y-up.reduce((a,p)=>Math.min(a,(p/w)|0),h); if(ov<2) return null;
  let a0=w,a1=0; for(const p of q){ a0=Math.min(a0,p%w); a1=Math.max(a1,p%w) } for(let p=0;p<N;p++) if(O[p]&&!L[p]&&p%w>=a0-12&&p%w<=a1+12){ L[p]=1; q.push(p) }   // 旁邊沒連在一起的小花、寶石一起壓,才不會錯開
  { const U=new Uint8Array(N); for(let p=0;p<N;p++) U[p]=L[p]; const C=morph(morph(U,3,false),3,true); const C1=morph(morph(U,1,false),1,true); for(let p=0;p<N;p++) if((C[p]&&c[p]||C1[p])&&!L[p]){ L[p]=1; q.push(p) } }
  // 蝴蝶結的圈裡看得到的底色(平平的一塊,跟底色一模一樣)不跟著壓,壓完露出下面的頭髮
  const db=new Float32Array(N), FB=new Uint8Array(N), F0=new Uint8Array(N), all=[...Array(N).keys()].filter(p=>p%w>=a0-12&&p%w<=a1+12); for(let p=0;p<N;p++){ const i=Qo(p); let d=0; for(let k=0;k<3;k++) d+=(rawD[i*4+k]-Bf[i*3+k])**2; db[p]=Math.sqrt(d) }
  const DN=box(db,1); for(const [q1,FX] of [[q,FB],[all,F0]]){ const f=new Uint8Array(N), sb=new Uint8Array(N); for(const p of q1) if(DN[p]<n0*2.6) f[p]=1; for(const p0 of q1){ if(!f[p0]||sb[p0]) continue; const g=[p0]; sb[p0]=1; for(let i=0;i<g.length;i++){ const p=g[i], x=p%w; for(const n of [x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(n>=0&&n<N&&f[n]&&!sb[n]){ sb[n]=1; g.push(n) } } if(g.length>=25&&g.filter(p=>DN[p]<n0*2).length>=g.length*.2) for(const p of g) FX[p]=1 } }
  const FE=morph(FB,2,false);
  const U2=new Uint8Array(N); for(let p=0;p<N;p++) U2[p]=L[p]||E[p*4+3]>=.98?1:0; const IN=morph(U2,1,true), R=new Uint8Array(W*H);
  let low=0; for(const p of q) low=Math.max(low,((p/w)|0)-pos.y+1); const b=Math.max(ov*2,Math.min(BM,low+4)), P=new Float32Array(N*4);
  for(const p of q){ const i=Qo(p), a0=IN[p]&&(m[i]>=.6||ds[p]>40)?1:cl((mm[p]-.12)/.76), a=FB[p]?0:FE[p]||!IN[p]&&m[i]<.9||FR[p]&&E[p*4+3]<.98?Math.min(a0,cl((db[p]-n0)/40)):a0; for(let k=0;k<3;k++) P[p*4+k]=rawD[i*4+k]-(1-a)*Bf[i*3+k]; P[p*4+3]=a }   // 髮飾那一層(扣掉底色)
  for(let p=0;p<N;p++){ const y=((p/w)|0)-pos.y; const i=Qo(p); if(y>=b||!L[p]&&!(F0[p]&&m[i]>.3&&E[p*4+3]<.98)) continue; for(let k=0;k<3;k++) rawD[i*4+k]=E[p*4+k]; m[i]=E[p*4+3]>=.98?1:.12+.76*E[p*4+3]; if(E[p*4+3]<=0) m[i]=0 }
  for(let y=0;y<b;y++){ const s=y*(ov+b)/b-ov+pos.y, y0=Math.floor(s), f=s-y0; for(let x=0;x<w;x++){ const p0=y0*w+x, p1=Math.min(h-1,y0+1)*w+x, v=k=>P[p0*4+k]*(1-f)+P[p1*4+k]*f, a=v(3); if(a<=0) continue;
    const i=(y+pos.y)*W+X0+x, a0=cl((m[i]-.12)/.76), a2=a+a0*(1-a); for(let k=0;k<3;k++) rawD[i*4+k]=Math.max(0,Math.min(255,v(k)+rawD[i*4+k]*(1-a))); m[i]=a2>=.995?1:.12+.76*a2; if(a>.05) R[i]=a>=.99?2:1 } }
  return {ov,R} }

/* ---- 主流程:一張造型圖 → 六張表情立繪 ---- */
/* 造型圖本來就畫了新髮型的(成員資料 hs):底模的頭髮先換成同一個髮型再比對,不然舊髮型的輪廓會留在旁邊(2026-12-29) */
let HON={}, HONT=0;   // 同一位成員連著做幾套時不用重算,三分鐘沒用就放掉
async function hairPrior(P,mid,hs,cw,ch){ const c=canvas(cw,ch); c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(P),cw,ch),0,0); c.naturalWidth=cw; c.naturalHeight=ch; const q=await hairOn(c,mid,"neutral",hs,cw,ch,1); return q.getContext("2d").getImageData(0,0,cw,ch).data }
async function hairOn(im,mid,e,hs,cw,ch,k){ const c=canvas(cw*k,ch*k), x=c.getContext("2d"); x.drawImage(im,0,0,cw*k,ch*k); const b=await new Promise(r=>c.toBlob(r,"image/png")), o=await window.hairFull(b,mid,e,"0",{s:hs,c:""}); if(!o) throw new Error("換髮型的底模做不出來");
  const u=URL.createObjectURL(o); try{ const n=await loadImg(u), q=canvas(cw*k,ch*k), w=n.naturalWidth*ch*k/n.naturalHeight, y=q.getContext("2d"); y.imageSmoothingQuality="high"; y.drawImage(n,(cw*k-w)/2,0,w,ch*k); q.naturalWidth=q.width; q.naturalHeight=q.height; return q }finally{ URL.revokeObjectURL(u) } }
/* 頭髮之間、手臂和腰之間圍起來的小空隙:顏色和旁邊的底色幾乎一樣、而且一整塊都很平,就是背景(2026-12-29,馬尾和披著的頭髮常有) */
function gapHoles(rawD,Bf,W,H,pos,cw,ch,y0){ const R=Bf.row, N=cw*ch, T0=Math.max(9,(Bf.tb||6)*1.3), out=new Uint8Array(N); if(!R) return out; const raw=p=>{ const X=p%cw+pos.x, Y=((p/cw)|0)+pos.y; return X<1||Y<1||X>=W-1||Y>=H-1?-1:Y*W+X }, mo=morpher(cw,ch);
  const df=new Float32Array(N).fill(999), sh=new Uint8Array(N); for(let p=y0*cw;p<N;p++){ const q=raw(p); if(q<0) continue; let r=0,g=0,b=0; for(const d of [0,1,-1,W,-W]){ r+=rawD[(q+d)*4]; g+=rawD[(q+d)*4+1]; b+=rawD[(q+d)*4+2] } const Y=(q/W|0)*3; r=r/5-R[Y]; g=g/5-R[Y+1]; b=b/5-R[Y+2]; df[p]=Math.hypot(r,g,b); const m=(r+g+b)/3; if(m>-32&&m<4&&Math.hypot(r-m,g-m,b-m)<7) sh[p]=1 }
  for(const [T,min] of [[T0,12],[0,60]]){   // 第二輪:有人的影子落在背景上,整塊暗一點,但是三個顏色暗得一樣多
    const o=new Uint8Array(N), hit=new Uint8Array(N); for(let p=0;p<N;p++) if(T?df[p]<T:sh[p]) o[p]=1;
    const c=mo(o,1,true), seen=new Uint8Array(N); for(let p0=0;p0<N;p0++){ if(!c[p0]||seen[p0]) continue; const L=[p0]; seen[p0]=1; for(let h=0;h<L.length;h++){ const p=L[h], x=p%cw; for(const n of [x?p-1:-1,x<cw-1?p+1:-1,p-cw,p+cw]) if(n>=0&&n<N&&c[n]&&!seen[n]){ seen[n]=1; L.push(n) } } if(L.length<min||(!T&&L.length>4000)) continue;
      let ok=1; const M=[]; for(let k=0;k<3&&ok;k++){ let u=0,v=0; for(const p of L){ const q=raw(p), d=rawD[q*4+k]-R[(q/W|0)*3+k]; u+=d; v+=d*d } u/=L.length; M.push(u); if(v/L.length-u*u>(T?9:40)) ok=0 }   // 衣服也可能剛好是這個顏色,但是有布料的明暗
      if(ok&&!T&&Math.max(...M)-Math.min(...M)>5) ok=0; if(ok) for(const p of L) hit[p]=1 }
    const g=mo(hit,2,false); for(let p=0;p<N;p++) if(g[p]&&o[p]) out[p]=1 } return out }
async function makeSprites(mid,imgURL,pose,hs){ hs=hs&&hs!=="0"&&window.hairFull?hs:"";
  const m=byId(mid), f=m.f, [cw,ch]=CROP[f], face=FACE[f];
  const oi=await loadImg(imgURL), W=oi.naturalWidth, H=oi.naturalHeight;
  const oc=canvas(W,H), ox=oc.getContext("2d",{willReadFrequently:true}); ox.drawImage(oi,0,0);
  const rawD=ox.getImageData(0,0,W,H).data.slice();       // 去背前的原色(邊緣用)
  let keyed=false, Bf=null, hq=false, hqM=null; if(!hasAlpha(ox,W,H)){ Bf=keyOut2(ox,W,H); keyed=true;
    if(window.hqCutOn()){ try{ const src=canvas(W,H); src.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(rawD),W,H),0,0); const m=await hqMask(src,W,H); hqCompose(ox,W,H,rawD,Bf,m); hq=true; hqM=m }catch(e){ window.logErr?.("高品質去背",e) } } }
  let oD=ox.getImageData(0,0,W,H).data;
  // 表情組放大回原圖比例
  const ex={}, exI={}; for(const e of EXS){ let im=await loadImg(`assets/chara/${f}_${e}.webp`); if(hs){ if(HON.k!==mid+hs) HON={k:mid+hs}; im=HON[e]||(HON[e]=await hairOn(im,mid,e,hs,cw,ch,Math.max(1,Math.min(2,Math.round(im.naturalHeight/ch))))); clearTimeout(HONT); HONT=setTimeout(()=>{ HON={} },180000) } exI[e]=im; const c=canvas(cw,ch); c.getContext("2d").drawImage(im,0,0,cw,ch); ex[e]=c }
  const K=Math.max(1,Math.min(2,Math.round(exI.neutral.naturalHeight/ch)));   // 表情組是 2 倍高清時,換衣立繪也輸出 2 倍
  const nD=ex.neutral.getContext("2d",{willReadFrequently:true}).getImageData(0,0,cw,ch).data;
  const pos=locate(oD,W,H,nD,cw,ch,face,keyed?rawD:null), TF=hqM?tipFit(rawD,Bf,W,H,hqM,pos,cw,ch,nD,face):null; let RS=hqM?rescueHead(rawD,Bf,W,H,hqM,pos,cw,ch,nD,face):null; if(RS||TF){ if(!RS) RS=TF.R; else if(TF) for(let p=0;p<W*H;p++) if(TF.R[p]>RS[p]) RS[p]=TF.R[p]; hqCompose(ox,W,H,rawD,Bf,hqM); oD=ox.getImageData(0,0,W,H).data }
  /* 手伸出表情組的框時(揮手、比手勢):左右各多留一樣寬的透明邊,把手完整留下來(2026-10-29 使用者回報手被切掉)。
     兩邊留一樣寬,立繪的中心不變,眨眼層、殘影層照原本的位置對得上;沒有伸出去的就跟以前一樣寬 */
  const PAD=(()=>{ const y0=Math.max(0,pos.y), y1=Math.min(H,pos.y+ch), cnt=new Uint16Array(W);
    for(let y=y0;y<y1;y+=2) for(let x=0;x<W;x++) if(oD[(y*W+x)*4+3]>60) cnt[x]++;
    let mn=-1,mx=-1; for(let x=0;x<W;x++) if(cnt[x]>=4){ if(mn<0) mn=x; mx=x }
    if(mn<0) return 0; const over=Math.max(pos.x-mn,(mx+1)-(pos.x+cw)); return over>4?Math.min(Math.round(cw*.8),over+12):0 })();
  if(PAD&&hqM) for(const x0 of [pos.x-PAD,pos.x+cw]){ const w=PAD+24, q={x:x0-12,y:pos.y}, c=canvas(w,ch), x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(oc,-q.x,-q.y);   // 左右留邊的部分用同一套邊緣處理(多算 12px,接縫才會一致)
    const d=x.getImageData(0,0,w,ch); hqEdge(d.data,rawD,Bf,W,H,q,w,ch,null,new Uint8ClampedArray(w*ch*4),hqM); ox.clearRect(x0,pos.y,PAD,ch); x.putImageData(d,0,0); ox.drawImage(c,12,0,PAD,ch,x0,pos.y,PAD,ch) }
  // 羽化橢圓遮罩
  const [cx,cy]=face, ax=AXR[0], ay=AXR[1], mask=new Float32Array(cw*ch);
  for(let y=Math.max(0,cy-ay-FEATHER);y<Math.min(ch,cy+ay+FEATHER);y++) for(let x=Math.max(0,cx-ax-FEATHER);x<Math.min(cw,cx+ax+FEATHER);x++){
    const dn=Math.hypot((x-cx)/ax,(y-cy)/ay), edge=(dn-1)*Math.min(ax,ay); mask[y*cw+x]=edge<=-FEATHER?1:edge>=FEATHER?0:.5-.5*Math.sin(Math.PI*edge/(2*FEATHER)) }
  // 造型圖裁成表情組的框
  const base=canvas(cw,ch), bx=base.getContext("2d",{willReadFrequently:true}); bx.drawImage(oc,-pos.x,-pos.y);
  const bD=bx.getImageData(0,0,cw,ch);
  const GAP=keyed&&hs?gapHoles(rawD,Bf,W,H,pos,cw,ch,face[1]-40):null, gapA=GAP&&canvas(cw,ch); if(GAP){ const q=new ImageData(cw,ch); for(let p=0;p<cw*ch;p++) q.data[p*4+3]=GAP[p]*255; gapA.getContext("2d").putImageData(q,0,0) }
  if(keyed) await fuseWithPrior(bD.data,rawD,Bf,W,H,pos,cw,ch,f,face,pose,nD,hqM,hs&&(p=>hairPrior(p,mid,hs,cw,ch)));
  /* 2026-12-23(使用者回報日和領口有白塊):頭部以下(下巴往下)疊表情組時,表情組是白 T 站姿。白 T 和膚色只差一點點,會被當成「同一張畫」而疊上白領口;
     姿勢不同時,站姿的肩膀也會疊到旁邊的空白處。先比對一小塊的平均顏色,確定真的是同一張畫才疊 */
  const OW=keyed&&hqM?headOwn(bD.data,rawD,Bf,W,H,pos,cw,ch,nD,hqM,mask,face[1]+55,Math.min(ch,face[1]+115),morpher(cw,ch)(hairCore(nD,cw,ch,face),30,false),morpher(cw,ch)(hairCore(nD,cw,ch,face),10,false),RS):null;
  const NECK=face[1]+55, HB=Math.min(ch,face[1]+171), KEEP=new Uint8Array(cw*ch); if(keyed){
    const M=[0,1,2].map(()=>new Float32Array(cw*HB)), N=new Uint8Array(cw*HB), k=3;
    for(let p=0;p<cw*HB;p++){ const i=p*4; if(bD.data[i+3]>=200&&nD[i+3]>=200){ N[p]=1; for(let c=0;c<3;c++) M[c][p]=bD.data[i+c]-nD[i+c] } }
    for(let y=NECK;y<HB;y++) for(let x=0;x<cw;x++){ const p=y*cw+x, i=p*4, ba=bD.data[i+3], ea=nD[i+3]; if(ea<8) continue;
      if(ba<8){ if(!(OW&&gray(nD,i)<165&&OW.db1[p]>OW.n0*1.5&&OW.d0[p]<60)) KEEP[p]=1; continue }                        // 造型圖這裡沒有人:不要把站姿的肩膀疊上來
      if(gray(nD,i)<150) continue;                           // 頭髮照舊
      let n=0,s=[0,0,0]; for(let yy=Math.max(0,y-k);yy<=Math.min(HB-1,y+k);yy++) for(let xx=Math.max(0,x-k);xx<=Math.min(cw-1,x+k);xx++){ const u=yy*cw+xx; if(!N[u]) continue; n++; for(let c=0;c<3;c++) s[c]+=M[c][u] }
      if(!n||(Math.abs(s[0])+Math.abs(s[1])+Math.abs(s[2]))/n>20) KEEP[p]=1 } }
  /* 2026-12-26:有高品質去背時,頭髮和臉以外不讓表情組改透明度。表情組是站姿:它的肩膀輪廓落在澎袖、舉起的手裡面會留下一條虛線;
     它沒有人的地方(舉起的手旁邊)會把手指半透明的邊緣清掉,變成鋸齒 */
  if(keyed&&hqM){ const full=new Uint8Array(cw*ch); for(let p=0;p<cw*ch;p++) if(nD[p*4+3]>=250) full[p]=1;
    const mo=morpher(cw,ch), IN=mo(full,3,true), hair=mo(hairCore(nD,cw,ch,face),10,false); for(let p=0;p<cw*ch;p++) if(!hair[p]&&!IN[p]) KEEP[p]=1 }
  if(OW) for(let p=0;p<cw*ch;p++) if(OW.own[p]) KEEP[p]=1;
  // 膚色對齊用:遮罩中心區、夠亮的像素
  const skin=(D)=>{let r=0,g=0,b=0,n=0; for(let p=0;p<cw*ch;p++){ if(mask[p]<.8) continue; const i=p*4; if(D[i+3]<200) continue; const L=gray(D,i); if(L<150) continue; r+=D[i];g+=D[i+1];b+=D[i+2];n++} return n?[r/n,g/n,b/n]:null};
  const sB=skin(bD.data), out={}, faces={}; let fat=null;
  /* 省雲端空間(2026-10-30):表情之間只有臉不同,其他表情只存臉的那一塊(羽化邊),遊戲讀的時候疊回 neutral;頭髮一律用 neutral 的(換表情時頭髮不會跳動) */
  const H2=ch*K, W2=cw*K;   // 2 倍:身體由造型圖平滑放大,臉再用高清表情組重疊一次,臉部跟白 T 立繪一樣清楚
  const fy0=Math.max(0,cy-ay-FEATHER), fy1=Math.min(ch,cy+ay+FEATHER), fx0=Math.max(0,cx-ax-FEATHER), fx1=Math.min(cw,cx+ax+FEATHER);
  for(const e of EXS){
    const eD=ex[e].getContext("2d",{willReadFrequently:true}).getImageData(0,0,cw,ch).data, sE=skin(eD), sh=sB&&sE?[sB[0]-sE[0],sB[1]-sE[1],sB[2]-sE[2]]:[0,0,0];
    const res=new ImageData(new Uint8ClampedArray(bD.data),cw,ch), R=res.data;
    // 頭部(頭髮)邊緣:姿勢底模的頭完全不動,跟表情組是同一張畫;顏色一致的像素直接用表情組的顏色與透明度(去背品質最好),
    // 顏色不一樣的(耳環、髮飾等造型自己的東西,或對位差一點)保留造型圖。往下 40px 漸變回造型圖自己的去背
    const HY=face[1]+150;
    for(let y=0;y<Math.min(ch,HY+20);y++){ const w=y<HY-20?1:(HY+20-y)/40; for(let x=0;x<cw;x++){ const p=y*cw+x, i=p*4;
      if(mask[p]>=.999||KEEP[p]) continue; const ea=OW?eD[i+3]*OW.haze[p]:eD[i+3], ba=R[i+3], up=OW&&y<NECK&&mask[p]<.35; if(ea<8&&ba<8) continue;
      const diff=Math.abs(R[i]-eD[i])+Math.abs(R[i+1]-eD[i+1])+Math.abs(R[i+2]-eD[i+2]);
      if(ba>=250&&ea>=250&&diff>=60) continue;            // 兩邊都是實心但顏色不同:造型自己的東西
      if(!up&&ba>=250&&ea<250&&diff>=90) continue;             // 造型圖在這裡有東西(例如耳環),表情組是空的:保留
      for(let c=0;c<3;c++) R[i+c]=R[i+c]*(1-w)+eD[i+c]*w; R[i+3]=Math.round(ba*(1-w)+ea*w) } }
    for(let p=0;p<cw*ch;p++){ const a=OW&&OW.own[p]?0:mask[p]; if(!a) continue; const i=p*4; if(eD[i+3]<10) continue; const k=a*eD[i+3]/255;
      for(let c=0;c<3;c++) R[i+c]=R[i+c]*(1-k)+Math.max(0,Math.min(255,eD[i+c]+sh[c]))*k }
    const c1=canvas(cw,ch); c1.getContext("2d").putImageData(res,0,0);
    const c2=canvas(W2,H2), x2=c2.getContext("2d",{willReadFrequently:true}); x2.imageSmoothingQuality="high"; x2.drawImage(c1,0,0,W2,H2);
    if(K>1){ const e2=canvas(W2,H2), ex2=e2.getContext("2d",{willReadFrequently:true}); ex2.drawImage(exI[e],0,0,W2,H2);
      const bx0=fx0*K, by0=fy0*K, bw=(fx1-fx0)*K, bh=(fy1-fy0)*K, E2=ex2.getImageData(bx0,by0,bw,bh).data, Dd=x2.getImageData(bx0,by0,bw,bh), D2=Dd.data;
      for(let y=0;y<bh;y++) for(let x=0;x<bw;x++){ const mp=((fy0+(y/K))|0)*cw+((fx0+(x/K))|0), a=OW&&OW.own[mp]?0:mask[mp]; if(!a) continue; const i=(y*bw+x)*4; if(E2[i+3]<10) continue; const k=a*E2[i+3]/255;
        for(let c=0;c<3;c++) D2[i+c]=D2[i+c]*(1-k)+Math.max(0,Math.min(255,E2[i+c]+sh[c]))*k }
      x2.putImageData(Dd,bx0,by0);
      // 頭髮也用高清表情組:頭部那一段(臉中心往下 150px 以上,再 40px 漸變),顏色一致的像素換成 2 倍表情組
      const HY=face[1]+150, hb=Math.min(H2,(HY+20)*K), HE=ex2.getImageData(0,0,W2,hb).data, Hd=x2.getImageData(0,0,W2,hb), HD=Hd.data;
      for(let y=0;y<hb;y++){ const y1=y/K, w=y1<HY-20?1:(HY+20-y1)/40; if(w<=0) continue;
        for(let x=0;x<W2;x++){ const i=(y*W2+x)*4; const p0=(y1|0)*cw+((x/K)|0); if(mask[p0]>=.999||KEEP[p0]) continue;
          const ea=OW?HE[i+3]*OW.haze[p0]:HE[i+3], ba=HD[i+3]; if(ea<8&&ba<8) continue;
          const diff=Math.abs(HD[i]-HE[i])+Math.abs(HD[i+1]-HE[i+1])+Math.abs(HD[i+2]-HE[i+2]);
          if(diff>=45&&ba>=200&&!(OW&&y1<NECK&&mask[p0]<.35&&nD[p0*4+3]<250)) continue;                       // 造型自己的東西(耳環、髮飾)保留
          for(let c=0;c<3;c++) HD[i+c]=HD[i+c]*(1-w)+HE[i+c]*w; HD[i+3]=Math.round(ba*(1-w)+ea*w) } }
      x2.putImageData(Hd,0,0) }
    if(gapA){ x2.globalCompositeOperation="destination-out"; x2.drawImage(gapA,0,0,W2,H2); x2.globalCompositeOperation="source-over" }
    let fin=c2; if(PAD){ const pw=PAD*K, c3=canvas(W2+2*pw,H2), x3=c3.getContext("2d"); x3.imageSmoothingQuality="high";
      x3.drawImage(oc,pos.x-PAD,pos.y,PAD,ch,0,0,pw,H2); x3.drawImage(oc,pos.x+cw,pos.y,PAD,ch,pw+W2,0,pw,H2); x3.drawImage(c2,pw,0); fin=c3 }   // 左右兩條直接用去背後的造型圖
    if(e==="neutral"){ let u=fin.toDataURL("image/webp",.86); if(!u.startsWith("data:image/webp")) u=fin.toDataURL("image/png"); out[e]=u }
    else{ const fp=facePatch(fin,f,K,PAD); faces[e]=fp.u; fat=fp.at } }
  return {sprites:out,faces,fat,pos,keyed,err:pos.err,pad:PAD,hq,tip:TF?.ov||0};
}

window.__makeSprites=makeSprites; window.__rescueHead=rescueHead; window.__tipFit=tipFit; window.__keyOut2=keyOut2;   // 測試用(r5_sprite.py、去背比較)
/* ---- 遊戲讀取:DYN[code@mid][表情] = 物件網址 ---- */
const DYN={}, LOADING=new Set(); window.DYN=DYN;
function toBlobURL(u){const [h,b]=u.split(","),mime=h.match(/:(.*?);/)[1],bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:mime}))}
/* 2026-12-25:過場、對話、演唱會蓋在上面時,底下的地圖先不重畫(看不到,卻會讓五個人的圖重新解碼、上面的畫面跟著停);結束後再畫 */
const covered=()=>!!(window.cineBusy?.()||document.querySelector("#visit.on,#cnView"));
let rT=0; const rerender=(ms=300)=>{clearTimeout(rT); rT=setTimeout(()=>{ if(covered()) return rerender(700); try{renderAll()}catch(e){window.logErr?.("sprites",e)}},ms)};
const ORDER_EX=["smile","laugh","shy","serious","surprise","sad","pout","moved","wink","tired","angry"];
let CW=null; const cwWait=new Map(); let cwId=0;
function composer(){ if(CW!==null) return CW; try{ if(typeof OffscreenCanvas==="undefined") throw 0;
    const src=`const B=new Map();self.onmessage=async e=>{const m=e.data;if(m.free){B.get(m.free)?.close?.();B.delete(m.free);return}try{if(m.base)B.set(m.bid,await createImageBitmap(m.base));const base=B.get(m.bid);
      const p=await createImageBitmap(m.patch),c=new OffscreenCanvas(base.width,base.height),x=c.getContext("2d");x.drawImage(base,0,0);x.drawImage(p,m.at[0],m.at[1]);
      const b=await c.convertToBlob({type:"image/webp",quality:.9});self.postMessage({id:m.id,blob:b})}catch(err){self.postMessage({id:m.id,err:String(err)})}}`;
    CW=new Worker(URL.createObjectURL(new Blob([src],{type:"text/javascript"}))); CW.onmessage=e=>{ const f=cwWait.get(e.data.id); cwWait.delete(e.data.id); f?.(e.data) } }catch(e){ CW=false } return CW }
const dataBlob=u=>{ const [h,b]=u.split(","),mime=h.match(/:(.*?);/)[1],bin=atob(b),a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return new Blob([a],{type:mime}) };
async function composeMain(baseU,patchU,at){ const ld=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s}); const [b,p]=await Promise.all([ld(baseU),ld(patchU)]);
  const c=canvas(b.naturalWidth,b.naturalHeight),x=c.getContext("2d"); x.drawImage(b,0,0); x.drawImage(p,at[0],at[1]); return await new Promise(r=>c.toBlob(r,"image/webp",.9)) }
/* 2026-11-11 全面審視:表情改成「要用到才合成」。以前每一套衣服一讀進來就把 11 種表情全部合成(每套約 11 張全身圖的編碼,佔工作執行緒和記憶體),
   但地圖、剖面圖上的小人只用平常的表情。現在 needDyn(code,mid) 只讀平常那張;needDyn(code,mid,true)(對話、過場、迎接、要某個表情時)才合成其他表情 */
const DYNFULL=new Set(), WANTFULL=new Set();
window.needDyn=(code,mid,full)=>{ const k=code+"@"+mid; dynUse(k);
  if(LOADING.has(k)){ if(full) WANTFULL.add(k); return }
  if(DYN[k]&&(!full||DYNFULL.has(k))) return;
  LOADING.add(k);
  (async()=>{ const slot=Object.keys(WMEM).find(s=>WMEM[s]===mid), mm=ITEMS[code]?.members?.[slot], sp=mm?.sprites; if(!sp) return;
    /* 髮型、髮色(hair.js):先放原本的讓她有衣服穿,換好髮型的做好就換上;做過的直接從這台裝置拿 */
    const hs=window.hairNeed?.(mid,mm.hs||"0",!!(mid==="ys"&&window.hairBare(mm))); if(hs){ await hairLoad(code,mid,mm,k,full||WANTFULL.has(k)); return }
    if(!mm.faces){ if(DYN[k]){ DYNFULL.add(k); return } const o={}; for(const e of EXS){ const u=await getBlob(sp[e],true); if(u) o[e]=toBlobURL(u) } if(o.neutral){DYN[k]=o; DYNFULL.add(k); rerender(); window.dynArrived?.(code,mid)} return }   // 舊的格式:12 張全身
    const nu=await getBlob(sp.neutral,true); if(!nu) return; let o=DYN[k];
    if(!o){ o={neutral:toBlobURL(nu)}; DYN[k]=o; rerender(); window.dynArrived?.(code,mid) }   // 2.0 第七個大腦:正在顯示的對話立繪換上這套(以前讀好前就畫的人整段都是白 T)
    if(!(full||WANTFULL.has(k))) return;   // 只要平常那張(地圖、剖面圖)
    DYNFULL.add(k); WANTFULL.delete(k);
    const W=composer(), bid=++cwId; let first=true;
    for(const e of ORDER_EX){ const pu=mm.faces[e]&&await getBlob(mm.faces[e],true); if(!pu) continue;
      try{ let blob;
        if(W){ const id=++cwId; blob=await new Promise(r=>{ cwWait.set(id,d=>r(d.blob||null)); W.postMessage({id,bid,at:mm.fat,patch:dataBlob(pu),...(first?{base:dataBlob(nu)}:{})}) }); first=false }
        else blob=await composeMain(nu,pu,mm.fat);
        if(blob) o[e]=URL.createObjectURL(blob) }catch(err){ window.logErr?.("立繪合成",err) } }
    window.dynArrived?.(code,mid);   // 表情都合成好了:正在顯示的表情如果先用代替的,換成正確的
    if(W) W.postMessage({free:bid}) })().finally(()=>{ LOADING.delete(k); if(DYN[k]&&WANTFULL.has(k)&&!DYNFULL.has(k)) window.needDyn(code,mid,true); else WANTFULL.delete(k) }) };   // 每一套各自一個 bid,同時載好幾套也不會拿錯底圖;圖讀不到(沒網路)時不馬上重讀,以前會一直重試,過場跟著白等
/* 換過髮型或髮色的立繪:平常那張整張處理,其他表情把臉部小圖染好疊上去 */
const bareOf=async(mm,h)=>h?window.hairBareGet(mm):null;
async function hairLoad(code,mid,mm,k,full){ const sp=mm.sprites, from=mm.hs||"0", need=window.hairNeed(mid,from,!!(mid==="ys"&&window.hairBare(mm))), sg=window.hairSig(mid), ok=()=>window.hairSig(mid)===sg, id=String(sp.neutral).slice(-24)+(mid==="ys"&&need&&window.hairBare(mm)?"b":""), url=b=>URL.createObjectURL(b); let nu=null; const orig=async()=>nu||(nu=dataBlob(await getBlob(sp.neutral,true)));
  let o=DYN[k]; const put=(e,b)=>{ if(!ok()||DYN[k]!==o) return; const was=o[e]; o[e]=url(b); if(was){ window.hairGone?.(was); setTimeout(()=>URL.revokeObjectURL(was),60000) } };
  if(!o||!o._h){ let b=await window.hairPeek(id,mid); if(!ok()) return;
    if(!b&&!o){ const n=await orig(); if(!n) return; o={neutral:url(n)}; hide(o,"_t"); DYN[k]=o; rerender(); window.dynArrived?.(code,mid) }
    if(!b) b=await window.hairCached(id,mid,async()=>window.hairFull(await orig(),mid,"neutral",from,need,{pose:ITEMS[code]?.pose,bare:await bareOf(mm,need)})); if(!ok()) return; if(!b){ if(DYN[k]) delete DYN[k]._t; DYNFULL.add(k); return }
    if(!DYN[k]) DYN[k]=o={}; hide(o,"_h",b); delete o._t; put("neutral",b); rerender(); window.dynArrived?.(code,mid) }
  if(!(full||WANTFULL.has(k))) return; DYNFULL.add(k); WANTFULL.delete(k); const bm=await createImageBitmap(await orig()), size=[bm.width,bm.height]; bm.close?.();
  for(const e of ORDER_EX){ const ref=mm.faces?mm.faces[e]:sp[e]; if(!ref) continue; const b=await window.hairCached(id+e,mid,async()=>{ const pu=await getBlob(ref,true); return pu&&ok()?(mm.faces?window.hairFace(o._h,dataBlob(pu),mm.fat,mid,e,from,size,need):window.hairFull(dataBlob(pu),mid,e,from,need,{pose:ITEMS[code]?.pose,bare:await bareOf(mm,need)})):null }); if(!ok()) return; if(b) put(e,b) }
  window.dynArrived?.(code,mid) }
const hide=(o,k,v=1)=>Object.defineProperty(o,k,{value:v,enumerable:false,configurable:true});
/* 換了髮型、髮色:放掉這個人做好的立繪,之後重新讀 */
window.dynDrop=mid=>{ const old=[]; for(const k of Object.keys(DYN)) if(k.endsWith("@"+mid)){ old.push(...Object.values(DYN[k])); delete DYN[k]; DYNFULL.delete(k); USED.delete(k) } if(old.length) setTimeout(()=>old.forEach(u=>String(u).startsWith("blob:")&&URL.revokeObjectURL(u)),60000) };
/* 2026-12-26(流暢度與用量):看過的衣服不能一直留在記憶體。以前一位成員一套(12 張表情)約 5 MB,整場遊戲都不放掉,
   衣服越多、玩越久佔越多(16 套五人衣服約 400 MB)。現在表情圖超過 480 張(約 150 MB)時,從最久沒用的開始放掉,降到 400 張。
   十分鐘內用過的、正在畫面上的、每日穿搭排好的都不動;過場、對話、演唱會、打歌轉播進行中也不動。之後再穿到就跟第一次一樣重新讀,畫質不變。
   原始資料(getBlob 的第二個參數 true)也不另外留一份:立繪已經在 DYN 裡 */
const USED=new Map(), DYN_MAX=480, DYN_LOW=400, DYN_KEEP=600000;
function dynUse(k){ USED.delete(k); USED.set(k,Date.now()) }
window.dynUse=dynUse;
window.dynTrim=(o={})=>{ const max=o.max??DYN_MAX, low=o.low??Math.min(DYN_LOW,max), keep=o.keep??DYN_KEEP;
  if(covered()||document.querySelector("#spv,.cine")) return 0;
  let n=0; for(const d of Object.values(DYN)) n+=Object.keys(d).length; if(n<=max) return 0;
  const shown=[...document.querySelectorAll("img,[style*='blob:']")].map(e=>(e.getAttribute("src")||"")+" "+(e.getAttribute("style")||"")).join("\n");
  const wear=new Set(); for(const [mid,w] of Object.entries(S.wear?.m||{})) for(const c of Object.values(w||{})) if(typeof c==="string") wear.add(c+"@"+mid);
  for(const k of Object.keys(DYN)) if(!USED.has(k)) USED.set(k,0);
  const old=[]; let out=0;
  for(const [k,t] of [...USED].sort((a,b)=>a[1]-b[1])){ if(n<=low||Date.now()-t<keep) break;
    const d=DYN[k]; if(!d){ if(!LOADING.has(k)) USED.delete(k); continue } if(LOADING.has(k)||wear.has(k)) continue;
    const us=Object.values(d).filter(u=>String(u).startsWith("blob:")); if(us.some(u=>shown.includes(u))) continue;
    delete DYN[k]; DYNFULL.delete(k); USED.delete(k); n-=Object.keys(d).length; out++; old.push(...us) }
  if(old.length) setTimeout(()=>old.forEach(u=>URL.revokeObjectURL(u)),o.wait??60000);   // 晚一點才真的放掉,剛好有人在讀也不會破圖
  return out };
window.every?.(60000,()=>{ try{ window.dynTrim() }catch(e){ window.logErr?.("立繪記憶體",e) } },{bg:true});
window.dynBusy=k=>LOADING.has(k);   // 2.0 第七個大腦:這一套的表情還在合成(回來時的迎接要等合成完才出場)

/* ---- 立繪瘦身(2026-10-30,省雲端空間):舊格式是 12 張全身,改成 1 張全身+11 張頭部那一段;直接從現有的立繪裁,不用原圖、不重新去背 ---- */
const refsOf=o=>new Set((JSON.stringify(o||{}).match(/blob:[0-9a-f]{8,}/g)||[]).map(x=>x.slice(5)));
window.slimList=()=>{ const L=[]; for(const lk of Object.values(ITEMS)){ if(!lk||lk.deleted) continue; for(const [slot,m] of Object.entries(lk.members||{})) if(m?.sprites&&!m.faces&&Object.keys(m.sprites).length>1&&WMEM[slot]) L.push([lk.code,slot]) } return L };
window.slimOne=async(code,slot)=>{ const lk=JSON.parse(JSON.stringify(ITEMS[code]||{})), m=lk.members?.[slot], mid=WMEM[slot]; if(!m?.sprites||m.faces||!mid) return 0;
  const f=byId(mid).f, nu=await getBlob(m.sprites.neutral); if(!nu) throw new Error("讀不到 neutral");
  const nim=await loadImg(nu), K=Math.max(1,Math.round(nim.naturalHeight/CROP[f][1])), pad=Math.max(0,Math.round((nim.naturalWidth/K-CROP[f][0])/2)), faces={}; let fat=null;
  for(const e of EXS){ if(e==="neutral"||!m.sprites[e]) continue; const u=await getBlob(m.sprites[e]); if(!u) throw new Error("讀不到 "+e);
    const fp=facePatch(await loadImg(u),f,K,pad); faces[e]=fp.u; fat=fp.at }
  const old=refsOf(Object.fromEntries(Object.entries(m.sprites).filter(([e])=>e!=="neutral")));
  m.sprites={neutral:m.sprites.neutral}; m.faces=faces; m.fat=fat; lk.updatedAt=Date.now();
  await saveDoc("items",lk); delete DYN[code+"@"+mid]; await window.dropUnusedBlobs?.(old); return old.size };
/* ---- 上一版備份(重新生圖時留下的舊圖與舊立繪,可以按「回到上一版」)---- */
window.prevList=()=>{ const L=[]; for(const lk of Object.values(ITEMS)){ if(!lk||lk.deleted) continue; for(const [slot,m] of Object.entries(lk.members||{})) if(m?.prev&&(m.prev.img||m.prev.sprites)) L.push([lk.code,slot]) } return L };
window.prevDrop=async(code,slot)=>{ const lk=JSON.parse(JSON.stringify(ITEMS[code]||{})), m=lk.members?.[slot]; if(!m?.prev) return 0; const old=refsOf(m.prev);
  delete m.prev; lk.updatedAt=Date.now(); await saveDoc("items",lk); await window.dropUnusedBlobs?.(old); return old.size };
window.refsOf=refsOf;

/* ---- 造型室用:處理一套的某位成員 ---- */
/* ---- 立繪處理版本(2026-10-27):目前是第 4 版(精準遮罩去背+2 倍輸出、臉用高清表情組)。
   新處理的會記 spriteV;以前處理、沒記版本的,看立繪高度判斷:2 倍輸出高約 2900px,舊版約 1480px。
   判斷只讀圖檔開頭的尺寸欄位(不解碼整張圖),結果記在這台裝置(kpopGame.sprOK),選單只在真的有舊版時才出現更新鍵 ---- */
const SPRITE_V=14, SPRITE_MIN=7; window.SPRITE_V=SPRITE_V;   /* 5(2026-10-29):手伸出表情組的框時左右留邊,手不會被切掉。6(2026-11-08):淺灰底上的白衣服、淺色衣服不會被清成透明。7(2026-12-23):衣服比白 T 窄的地方不留灰邊、低領不會出現白 T 的領口。8(2026-12-24):寬鬆的淺色衣服裡,不會沿著底模的身體輪廓留下透明細縫。9(2026-12-24):有開高品質去背時,顏色跟底色幾乎一樣的衣服(淺藍牛仔褲、灰藍短褲、銀色外套)不會被挖掉一塊一塊。10(2026-12-25):有開高品質去背時,鞋子旁邊不會留下灰色的地面影子。11(2026-12-26):舉起的手、淺色寬袖子、白鞋的邊緣不會有鋸齒和虛線;丹寧、銀色衣服裡面沒有小洞(要開高品質去背才有效)。12(2026-12-26):耳環、髮簪、髮夾、皇冠不會變淡、斷開或不見;脖子旁邊的髮絲沒有灰霧和水平切痕(要開高品質去背才有效)。13(2026-12-27):顏色跟底色很像的髮飾(銀色皇冠、藍白髮帶)不會缺一塊;貓耳、鹿角、小皇冠的尖端不會被圖框切平(要開高品質去背才有效);其他造型跟第 12 版一模一樣,不用重做。14(2026-12-27):臉的亮度跟表情組差很多時,頭不會變成兩層(3 位);其他造型跟第 13 版一模一樣,不用重做。 */
/* 2026-12-23:第 6 版以前的一律重做(以前第 5 版只查破洞、沒有版本的只看高度,灰邊和白領口都會漏掉)。
   2026-12-24:第 7 版只有衣服比底模寬的淺色造型才有細縫,不必全部重做;要挑出來重做的用下面的 spriteHoleJobs */
window.spriteOutdated=async o=>!!o?.sprites&&(o.spriteV||0)<SPRITE_MIN;
/* 第 7 版立繪的細縫檢查:只看立繪和底模,不用造型原圖。細縫 = 底模輪廓上(底模半透明)立繪也跟著半透明,可是輪廓外面 4px 內大部分是不透明的衣服。
   回傳細縫的像素數(1 倍尺寸,下巴以下)。spriteHoleJobs() 列出第 7 版裡有細縫的 [造型代號, 位置, 像素數],多的排前面;逐張丟給 processSprites 重做就會變成第 8 版 */
async function holesIn(u,f,pose){ const [cw,ch]=CROP[f], face=FACE[f];
  const draw=(im,sx,sy,sw,sh)=>{ const c=canvas(cw,ch), x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(im,sx,sy,sw,sh,0,0,cw,ch); return x.getImageData(0,0,cw,ch).data };
  const ni=await loadImg(`assets/chara/${f}_neutral.webp`), nD=draw(ni,0,0,ni.naturalWidth,ni.naturalHeight), P=await priorOf(f,pose,nD,cw,ch,face);
  const im=await loadImg(u), K=Math.max(1,Math.round(im.naturalHeight/ch)), pad=Math.max(0,Math.round((im.naturalWidth/K-cw)/2)), S=draw(im,pad*K,0,cw*K,ch*K);
  const oN=new Float32Array(cw*ch), oC=new Float32Array(cw*ch); for(let p=0;p<cw*ch;p++) if(P[p*4+3]<8){ oN[p]=1; if(S[p*4+3]>200) oC[p]=1 }
  const box=boxer(cw,ch), bN=box(oN,4), bC=box(oC,4); let n=0;
  for(let p=(face[1]+AXR[1])*cw;p<cw*ch;p++){ const Pa=P[p*4+3]; if(Pa>=8&&Pa<250&&S[p*4+3]<200&&bN[p]>.02&&bC[p]>bN[p]*.6) n++ }
  return n }
window.__holesIn=holesIn;   // 測試用
window.spriteHoles=async(code,slot)=>{ const lk=ITEMS[code], o=lk?.members?.[slot], mid=WMEM[slot], m=mid&&byId(mid), ref=o?.sprites?.neutral; if(!m||!ref) return 0;
  const u=await getBlob(ref); return u?holesIn(u,m.f,lk.pose):0 };
window.spriteHoleJobs=async(min=30)=>{ const L=[];
  for(const l of Object.values(ITEMS)){ if(!l||l.deleted) continue;
    for(const [slot,o] of Object.entries(l.members||{})){ if(!o?.img||!o.sprites||!WMEM[slot]||(o.spriteV||0)!==7) continue;
      let n=0; try{ n=await window.spriteHoles(l.code,slot) }catch(e){ window.logErr?.("細縫檢查",e) } if(n>=min) L.push([l.code,slot,n]) } }
  return L.sort((a,b)=>b[2]-a[2]) };
window.processSprites=async(code,slot,opts={})=>{
  const lk=JSON.parse(JSON.stringify(ITEMS[code]||{})), mid=WMEM[slot]; if(!lk.code||!mid) throw new Error("找不到這套造型");
  const oldRefs=new Set((JSON.stringify([lk.members?.[slot]?.sprites||{},lk.members?.[slot]?.faces||{}]).match(/blob:[0-9a-f]{8,}/g)||[]).map(x=>x.slice(5)));   // 被換掉的舊立繪(存完後刪,雲端不會越積越多)
  const src=await getBlob(lk.members?.[slot]?.img); if(!src) throw new Error("這位成員還沒有圖");
  const r=await makeSprites(mid,src,lk.pose,lk.members[slot].hs);
  lk.members[slot].sprites=r.sprites; lk.members[slot].faces=r.faces; lk.members[slot].fat=r.fat; lk.members[slot].spriteAt=Date.now(); lk.members[slot].spriteV=SPRITE_V; lk.updatedAt=Date.now();
  const k=code+"@"+mid; delete DYN[k]; DYNFULL.delete(k); window.needDyn(code,mid,true);
  const ok=await saveDoc("items",lk); ensureWear(true); rerender();
  if(oldRefs.size) window.dropUnusedBlobs?.(oldRefs).catch(e=>window.logErr?.("刪除舊立繪",e));
  return {...r,ok};
};
})();
