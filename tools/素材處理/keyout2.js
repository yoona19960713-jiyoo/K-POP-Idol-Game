/* ---- 去背 v2(2026-10-24):灰底 → 透明 ----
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
    const ch=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]); return L<=bL+4&&L>bL-95&&ch<22 };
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
  const gradAt=p=>{const x=p%W; let s=0,n=0; for(const q of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){ if(q<0||q>=N) continue; s+=step(p,q); n++} return n?s/n:0};
  const seen=new Uint8Array(N), SMALL=Math.round(N*.0016), BIG=Math.round(N*.04);
  for(let s0=0;s0<N;s0++){ if(bg[s0]||seen[s0]||dist(s0)>=TOL*.8) continue;
    const comp=[s0]; seen[s0]=1; let k=0, sum=0, gs=0;
    while(k<comp.length){const p=comp[k++],x=p%W; sum+=dist(p); gs+=gradAt(p); for(const n of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){ if(n<0||n>=N||seen[n]||bg[n]) continue; if(dist(n)<TOL*.8){seen[n]=1;comp.push(n)} } }
    const avg=sum/comp.length, flat=gs/comp.length;
    if(comp.length<=SMALL&&avg<TOL*.6 || comp.length<=BIG&&avg<Math.min(9,TOL*.45)&&flat<7) for(const p of comp) bg[p]=1 }
  // ---- 3b. 輪廓附近(離外面的底色 36px 內)跟底色幾乎一樣、沒什麼彩度、很平的像素也是底色:頭髮縫、髮尾和脖子之間 ----
  for(let pass=0;pass<2;pass++){
    const dd=new Uint8Array(N).fill(255), qq=new Int32Array(N); let h0=0,t0=0;
    for(let p=0;p<N;p++) if(bg[p]){dd[p]=0;qq[t0++]=p}
    while(h0<t0){const p=qq[h0++],x=p%W; for(const n of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){ if(n<0||n>=N||dd[n]!==255) continue; dd[n]=dd[p]+1; if(dd[n]<36) qq[t0++]=n } }
    let added=0;
    for(let p=0;p<N;p++){ if(bg[p]||dd[p]>36) continue; const i=p*4;
      const ch=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]);
      if(dist(p)<TOL*.85&&ch<20&&gradAt(p)<12){bg[p]=1;added++} }
    if(!added) break }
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
}
window.__keyOut2=keyOut2;
