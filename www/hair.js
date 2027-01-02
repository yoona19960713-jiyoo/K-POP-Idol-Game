"use strict";
/* =====================================================================
   髮型與髮色(2026-12-29,使用者:「衣櫃要新增髮型、髮色讓我可以選擇變換,不要跟衣服綁死」)
   衣服是連頭髮一起畫的,所以換的時候在背景(Worker)把舊頭髮拿掉、疊上另外做好的頭髮層;髮色只改頭髮那一塊。
   衣服資料、雲端的圖都不動,選回「原本」就是原來的樣子。
   素材 assets/hair/成員_*.webp(都是表情組座標的 2 倍):
     _m 原本頭髮的範圍(1 倍)、_x 12 種表情臉部那塊的頭髮範圍、_1 _2 髮型的頭髮、_1s _2s 那個髮型露出來的耳朵和脖子、o 不染色的髮飾
   做素材的工具在 tools/髮型層/。存檔:S.hair[成員]={s:髮型, c:髮色};沒有就是照衣服畫的
   ===================================================================== */
(()=>{
const META={"yeseul":{"1":{"h":[-23,0],"s":[337,104],"f":[[255,-9],[1300,-9],[1300,700],[360,700],[330,420],[275,330]]},"x":[372,134],"skin":[[450,100],[500,83],[575,166],[596,250],[575,316],[541,375],[575,458],[700,516],[416,541],[425,433],[450,358],[400,341],[338,325],[338,271],[391,250],[425,150]],"inner":[[410,208],[482,194],[485,225],[512,195],[570,164],[582,200],[592,230],[590,290],[562,350],[530,379],[430,344],[410,290],[402,250]],"sh":480,"low":1330,"3":{"h":[-7,7],"s":[338,109],"f":[[-240,-9],[1300,-9],[1300,420],[800,500],[800,740],[778,770],[778,930],[765,985],[740,1022],[712,1056],[700,1046],[692,985],[690,930],[672,880],[640,840],[610,640],[510,500],[440,640],[430,960],[385,1005],[345,1050],[315,1088],[292,1130],[283,1150],[264,1136],[250,1110],[253,1078],[268,1040],[285,1000],[272,930],[235,850],[225,500],[140,430],[-240,420]]},"4":{"h":[264,7],"s":[337,109]},"5":{"o":[273,239],"h":[238,7],"s":[337,108],"f":[[-240,-9],[1300,-9],[1300,470],[705,480],[702,820],[692,850],[676,890],[656,915],[641,922],[650,890],[655,850],[650,760],[642,700],[626,640],[604,570],[592,530],[580,495],[552,478],[400,480],[382,650],[380,800],[384,880],[391,930],[387,952],[366,922],[346,882],[330,800],[312,700],[312,480],[-240,470]]},"2":{"h":[241,7],"s":[338,109]}},"taeri":{"1":{"h":[232,0],"s":[307,138]},"2":{"h":[179,0],"s":[307,137]},"x":[272,184],"skin":[[300,150],[400,110],[520,160],[560,205],[592,212],[592,280],[567,315],[535,330],[530,420],[590,500],[330,500],[400,470],[410,405],[345,370],[310,330]],"inner":[[315,280],[385,275],[440,255],[512,232],[515,290],[518,340],[500,410],[450,437],[400,412],[340,352]],"sh":480,"low":500,"3":{"h":[235,3],"s":[307,137]},"5":{"h":[243,5],"s":[306,141],"f":[[-240,-9],[1200,-9],[1200,480],[690,500],[690,800],[600,870],[560,870],[560,700],[370,700],[370,870],[330,870],[280,760],[280,500],[-240,480]]},"4":{"h":[197,5],"s":[306,137]}},"hiyori":{"1":{"h":[40,3],"s":[281,111],"f":[[-240,-9],[1100,-9],[1100,330],[770,450],[724,540],[716,840],[668,860],[668,1000],[560,1000],[520,560],[330,500],[330,1000],[160,1000],[176,520],[-240,330]]},"2":{"o":[495,55],"h":[71,3],"s":[281,111],"f":[[-240,-9],[1300,-9],[1300,440],[-240,440]]},"x":[288,148],"skin":[[395,110],[430,130],[520,190],[545,198],[572,196],[572,240],[552,288],[530,292],[508,350],[513,430],[590,500],[310,500],[390,440],[388,370],[330,333],[290,305],[280,262],[310,258],[330,200],[380,130]],"inner":[[335,222],[392,198],[400,235],[430,240],[438,190],[505,174],[525,215],[532,260],[530,300],[507,350],[455,397],[393,372],[340,325],[325,268],[322,250]],"sh":480,"low":590,"3":{"h":[222,3],"s":[281,111]},"4":{"h":[222,5],"s":[281,111]},"5":{"o":[505,336],"h":[222,3],"s":[281,111]}},"haeun":{"1":{"h":[224,3],"s":[308,140]},"2":{"h":[191,4],"s":[308,140]},"x":[326,170],"skin":[[405,140],[440,145],[480,165],[560,225],[588,278],[588,312],[560,330],[543,380],[550,480],[590,560],[600,620],[390,620],[400,560],[410,400],[370,374],[308,335],[308,300],[340,290],[350,220]],"inner":[[360,248],[425,230],[432,262],[480,255],[484,215],[535,198],[545,235],[568,262],[566,300],[547,365],[514,428],[408,399],[368,350],[350,300],[356,285]],"sh":500,"low":640,"4":{"h":[216,3],"s":[308,140],"f":[[-240,-9],[1300,-9],[1300,516],[706,516],[672,516],[676,558],[1300,558],[1300,893],[-240,893],[-240,556],[260,556],[260,514],[-240,514]]},"5":{"h":[156,3],"s":[307,140]},"3":{"h":[77,3],"s":[308,140]}},"haram":{"1":{"h":[157,8],"s":[314,159]},"x":[256,204],"skin":[[400,160],[430,160],[470,200],[540,255],[578,257],[580,300],[562,325],[530,332],[525,420],[590,520],[590,580],[360,580],[380,490],[410,440],[390,410],[325,385],[316,330],[310,280],[350,200]],"inner":[[316,272],[368,248],[375,268],[410,262],[415,238],[484,208],[512,243],[524,280],[524,345],[497,403],[463,438],[405,418],[355,385],[335,330]],"sh":500,"low":505,"3":{"h":[157,7],"s":[314,159]},"4":{"h":[193,9],"s":[314,159]},"5":{"h":[142,10],"s":[314,159]},"2":{"h":[146,7],"s":[312,159]}}};
const CROP={yeseul:[480,1472],taeri:[450,1478],hiyori:[433,1461],haeun:[466,1486],haram:[460,1477]};
const EXS=["neutral","smile","laugh","sad","angry","shy","tired","surprise","pout","moved","serious","wink"];
/* 每人的髮型;藝瑟的長髮蓋住衣服,每套衣服要有補圖才能換 */
/* 2026-12-29 使用者:辮子不符合審美。藝瑟 2、泰梨 4、夏恩 3、河嵐 2 原本是編髮,換成現在這四款;編號沒變,選過的存檔會自動變成新的 */
const STYLE={ys:[["0","原本長直髮"],["1","高馬尾"],["2","低馬尾"],["3","大波浪長捲髮"],["4","優雅低盤髮"],["5","半盤長直髮"]],tr:[["0","原本短髮"],["1","半束丸子"],["2","外翹短髮"],["3","公主切長髮"],["4","高層次長捲髮"],["5","半束長馬尾"]],hy:[["0","原本低盤髮"],["1","長捲髮"],["2","公主頭緞帶"],["3","短鮑伯"],["4","鎖骨內彎髮"],["5","低馬尾絲帶"]],
  he:[["0","原本中長捲"],["1","低雙馬尾"],["2","內彎軟捲"],["3","大波浪"],["4","及胸層次直髮"],["5","半束小雙馬尾"]],hr:[["0","原本短髮"],["1","小揪揪"],["2","及肩外翹髮"],["3","及肩狼尾"],["4","圓弧短鮑伯"],["5","及肩自然捲"]]};
/* 髮色:暗部、中間、亮部、反光四個顏色 */
const COLOR={
  ashbrown:["冷棕",[34,28,32],[92,80,82],[160,146,144],[226,216,212]], berry:["紅紫",[48,10,34],[124,34,84],[206,104,148],[250,206,224]], lavender:["銀紫",[74,66,96],[160,150,184],[226,220,240],[250,248,255]],
  black:["黑棕",[16,13,18],[48,42,50],[112,102,112],[186,176,184]], wine:["酒紅",[34,6,14],[98,18,34],[168,56,70],[240,170,170]], silver:["銀灰",[56,56,70],[140,142,156],[218,220,228],[250,250,255]],
  mocha:["摩卡",[44,28,24],[104,74,62],[176,138,118],[238,214,198]], milktea:["奶茶",[92,66,54],[182,146,122],[236,212,190],[255,246,236]], rosegold:["粉金",[126,70,74],[222,160,156],[250,216,206],[255,244,238]],
  hazel:["榛果",[60,36,22],[138,92,60],[208,162,118],[250,230,204]], peach:["蜜桃",[92,40,26],[190,104,74],[246,176,140],[255,232,214]], coral:["珊瑚",[116,36,42],[224,106,102],[252,178,166],[255,232,226]],
  caramel:["焦糖",[70,38,18],[160,98,48],[226,170,104],[255,234,196]], blonde:["米金",[104,80,58],[204,172,132],[246,228,194],[255,250,236]], orange:["橘色",[104,34,8],[222,104,32],[254,180,96],[255,232,190]],
  /* 2027-01-02 使用者要髮色也增加:再加 8 種,每人合計 24 種(含原本) */
  blueblack:["藍黑",[10,14,30],[30,42,78],[84,106,158],[170,190,226]], cobalt:["寶藍",[12,26,86],[34,76,178],[104,154,236],[204,224,255]], skyblue:["天藍",[46,84,124],[112,166,210],[186,220,244],[240,250,255]], mint:["薄荷",[34,86,80],[104,182,166],[184,232,216],[240,255,250]], khaki:["橄欖",[40,40,28],[100,98,70],[170,166,130],[232,228,204]], sakura:["櫻粉",[160,84,108],[246,176,194],[255,222,230],[255,248,250]], hotpink:["桃紅",[92,10,52],[206,40,118],[248,126,178],[255,214,232]], platinum:["白金",[158,146,146],[230,221,219],[251,248,247],[255,255,255]]};
const PICKS={ys:["ashbrown","berry","lavender"],tr:["black","wine","silver"],hy:["mocha","milktea","rosegold"],he:["hazel","peach","coral"],hr:["caramel","blonde","orange"]};

/* ---------- 背景處理 ---------- */
const SRC=()=>{ /* 這個函式的內容整段放進 Worker */
  let META,CROP,EXS,COLOR,URLB; const IM=new Map(), P=240, SRCL={yeseul:[18,72],taeri:[14,66],hiyori:[16,70],haeun:[18,76],haram:[20,82]}, HAB={yeseul:[8,-12],taeri:[38,18],hiyori:[7,5],haeun:[12,14],haram:[8,12]};
  const CHIN={yeseul:200,taeri:178,hiyori:196,haeun:208,haram:196};   // 下巴以下:高領、頸鍊跟皮膚顏色接近,要幾乎一樣才當成脖子
  const CHN={yeseul:[[-400,400],[395,372],[430,380],[530,412],[600,372],[1400,372],[1400,3000],[-400,3000]],hiyori:[[-400,410],[345,374],[385,388],[455,428],[530,372],[1400,372],[1400,3000],[-400,3000]],haeun:[[-400,430],[360,396],[405,412],[515,460],[600,392],[1400,392],[1400,3000],[-400,3000]]};   // 下巴以下用補圖,界線照每個人的下巴
  const ARM={hiyori:["heart","drink","phone","mic","bag","wave","point","peace"],haeun:["heart","point","drink","phone","mic"],taeri:["heart","mic","bag","point"],yeseul:["heart","drink","phone","mic","bag","wave","point","peace","clasp","hipone"]};   // 成員_a.webp 裡的順序
  const cv=(w,h)=>new OffscreenCanvas(w,h), cx=c=>c.getContext("2d",{willReadFrequently:true});
  const load=u=>{ if(!IM.has(u)) IM.set(u,fetch(URLB+u).then(r=>{ if(!r.ok) throw new Error(u); return r.blob() }).then(b=>createImageBitmap(b)).catch(e=>{ IM.delete(u); throw e })); return IM.get(u) };
  const LIN=new Float32Array(256); for(let i=0;i<256;i++){ const v=i/255; LIN[i]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4 }
  const FT=new Float32Array(4097); for(let i=0;i<=4096;i++){ const t=i/4096; FT[i]=t>.008856?Math.cbrt(t):7.787*t+16/116 }
  const LAB=[0,0,0]; const lab=(r,g,b)=>{ const R=LIN[r],G=LIN[g],B=LIN[b], X=FT[Math.min(4096,(R*.412453+G*.35758+B*.180423)/.950456*4096|0)], Y=FT[(R*.212671+G*.71516+B*.072169)*4096|0], Z=FT[Math.min(4096,(R*.019334+G*.119193+B*.950227)/1.088754*4096|0)]; LAB[0]=116*Y-16; LAB[1]=500*(X-Y); LAB[2]=200*(Y-Z) };
  const cl=v=>v<0?0:v>1?1:v;
  const dark=n=>{ const L=LAB[0],A=LAB[1],B=LAB[2]; if(n==="taeri") return cl(cl((A-20)/12)*cl((80-L)/10)+(L<24?1:0)); if(n==="yeseul") return Math.max(cl((58-L)/14),cl((-5-B)/7)*cl((84-L)/10)*cl((A-1)/4)); return cl((72-L)/14) };
  /* 染色:照明暗換成新的顏色,m 是要染的程度(沒給就整張) */
  const lut=(n,c)=>{ const q=COLOR[c].slice(1), xs=[0,.45,1,1.25], [lo,hi]=SRCL[n], T=new Uint8ClampedArray(101*3); for(let L=0;L<=100;L++){ const t=Math.max(0,Math.min(1.25,(L-lo)/(hi-lo))); let k=0; while(k<2&&t>xs[k+1]) k++; const f=(t-xs[k])/(xs[k+1]-xs[k]); for(let j=0;j<3;j++) T[L*3+j]=q[k][j]+(q[k+1][j]-q[k][j])*f } return T };
  const YL=new Uint8Array(4097); for(let i=0;i<=4096;i++) YL[i]=Math.max(0,Math.min(100,Math.round(116*FT[i]-16)));
  const dye=(x,w,h,n,c)=>{ const im=x.getImageData(0,0,w,h), D=im.data, T=lut(n,c); for(let i=0;i<D.length;i+=4){ if(!D[i+3]) continue; const k=YL[(LIN[D[i]]*.212671+LIN[D[i+1]]*.71516+LIN[D[i+2]]*.072169)*4096|0]*3; D[i]=T[k]; D[i+1]=T[k+1]; D[i+2]=T[k+2] } x.putImageData(im,0,0) };
  const path=(x,pts,ox)=>{ x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(a+ox,b):x.moveTo(a+ox,b)); x.closePath() };
  const toAlpha=bm=>{ const c=cv(bm.width,bm.height), x=cx(c); x.drawImage(bm,0,0); const im=x.getImageData(0,0,c.width,c.height), D=im.data; for(let i=0;i<D.length;i+=4){ D[i+3]=D[i]; D[i]=D[i+1]=D[i+2]=0 } x.putImageData(im,0,0); return c };
  const memo=new Map(), once=(k,f)=>{ if(!memo.has(k)) memo.set(k,f().catch(e=>{ memo.delete(k); throw e })); return memo.get(k) };
  const maskOf=n=>once("m"+n,async()=>toAlpha(await load(`assets/hair/${n}_m.webp`)));            // 原本頭髮(1 倍)
  const maskX=n=>once("x"+n,async()=>toAlpha(await load(`assets/hair/${n}_x.webp`)));
  const baseOf=n=>load(`assets/chara/${n}_neutral.webp`);
  /* 頭髮層:{h:頭髮(整個框,2 倍、左右多 P), s:露出來的皮膚, o:髮飾, f:哪一塊在衣服前面} */
  const HH=1440;
  const layer=(n,s)=>once(`l${n}${s}`,async()=>{ const W=CROP[n][0]*2+2*P, h=cv(W,HH), sk=cv(W,HH), x=cx(h), y=cx(sk), M=META[n];
    if(s==="0"){ const b=await baseOf(n), m=await maskOf(n); x.drawImage(b,P,0); x.globalCompositeOperation="destination-in"; x.imageSmoothingQuality="high"; x.drawImage(m,P,0,m.width*2,m.height*2); path(y,M.skin,P); y.fill(); y.globalCompositeOperation="source-in"; y.drawImage(b,P,0); y.globalCompositeOperation="destination-out"; path(y,M.inner,P); y.fill(); y.drawImage(m,P,0,m.width*2,m.height*2); return {h,s:sk,o:null,f:null} }
    const q=M[s]; x.drawImage(await load(`assets/hair/${n}_${s}.webp`),q.h[0]+P,q.h[1]); y.drawImage(await load(`assets/hair/${n}_${s}s.webp`),q.s[0]+P,q.s[1]);
    return {h,s:sk,o:q.o?{im:await load(`assets/hair/${n}_${s}o.webp`),at:q.o}:null,f:q.f||null} });
  const dyed=(n,s,c)=>c?once(`d${n}${s}`+c,async()=>{ for(const k of [...memo.keys()]) if(k.startsWith(`d${n}`)) memo.delete(k); const L=await layer(n,s), h=cv(L.h.width,HH), x=cx(h); x.drawImage(L.h,0,0); dye(x,h.width,HH,n,c); if(L.o) x.drawImage(L.o.im,L.o.at[0]+P,L.o.at[1]); return {...L,h} }):layer(n,s);
  /* 這張圖原本是哪個髮型畫的(from),那個髮型的白 T 圖和頭髮範圍(1 倍) */
  const ref=(n,from)=>once(`r${n}${from}`,async()=>{ const w=CROP[n][0]+P, h=HH/2, b=cv(w,h), m=cv(w,h), x=cx(b), y=cx(m); x.imageSmoothingQuality=y.imageSmoothingQuality="high"; const N=await baseOf(n), mm=await maskOf(n);
    x.drawImage(N,P/2,0,N.width/2,N.height/2); y.drawImage(mm,P/2,0);
    if(from!=="0"){ const L=await layer(n,from); y.clearRect(0,0,w,h); x.globalCompositeOperation="destination-out"; x.drawImage(mm,P/2,0); x.globalCompositeOperation="source-over"; x.drawImage(L.s,0,0,w,h); x.drawImage(L.h,0,0,w,h); y.drawImage(L.h,0,0,w,h) }
    const B=x.getImageData(0,0,w,h).data, a=y.getImageData(0,0,w,h).data, M=new Float32Array(w*h); for(let i=0;i<M.length;i++) M[i]=a[i*4+3]/255; return {B,M,w,h} });
  const poly=(w,h,pts)=>{ const c=cv(w,h), x=cx(c); x.scale(.5,.5); path(x,pts,P); x.fill(); const D=x.getImageData(0,0,w,h).data, o=new Uint8Array(w*h); for(let i=0;i<o.length;i++) o[i]=D[i*4+3]>127?1:0; return o };
  const morph=(A,w,h,r,mx)=>{ const T=new Uint8Array(w*h), O=new Uint8Array(w*h); for(let y=0;y<h;y++){ let c=0; for(let x=-r;x<w;x++){ if(x+r<w) c+=A[y*w+x+r]; if(x-r-1>=0) c-=A[y*w+x-r-1]; if(x>=0) T[y*w+x]=mx?(c>0?1:0):(c===Math.min(w-1,x+r)-Math.max(0,x-r)+1?1:0) } }
    for(let x=0;x<w;x++){ let c=0; for(let y=-r;y<h;y++){ if(y+r<h) c+=T[(y+r)*w+x]; if(y-r-1>=0) c-=T[(y-r-1)*w+x]; if(y>=0) O[y*w+x]=mx?(c>0?1:0):(c===Math.min(h-1,y+r)-Math.max(0,y-r)+1?1:0) } } return O };
  const comps=(A,w,h,f)=>{ const seen=new Uint8Array(w*h), q=new Int32Array(w*h); for(let p0=0;p0<w*h;p0++){ if(!A[p0]||seen[p0]) continue; let a=0,b=0; q[b++]=p0; seen[p0]=1; while(a<b){ const p=q[a++], x=p%w; for(const t of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(t>=0&&t<w*h&&A[t]&&!seen[t]){ seen[t]=1; q[b++]=t } } f(q.subarray(0,b)) } };
  const maskCv=(A,w,h,k=255)=>{ const c=cv(w,h), x=cx(c), im=x.createImageData(w,h); for(let i=0;i<w*h;i++) im.data[i*4+3]=A[i]*k; x.putImageData(im,0,0); return c };
  /* 整張立繪換髮型、髮色。n 成員、e 表情、s 髮型(null=照圖上的)、c 髮色、from 圖上的髮型 */
  async function full(blob,{n,e,s,c,from,pose,bare}){
    const S0=await createImageBitmap(blob), [cw,ch]=CROP[n], K=S0.height/ch, k2=2/K, W0=Math.round(S0.width*k2), H0=Math.round(S0.height*k2), pad=Math.round((W0-cw*2)/2), M=META[n], W=cw*2+2*P, ox=P-pad;   // ox:立繪左邊在框裡的位置
    const src=cv(W,HH), sx=cx(src); sx.imageSmoothingQuality="high"; sx.drawImage(S0,ox,0,W0,H0);
    const w=W/2,h=HH/2, s1=cv(w,h), s1x=cx(s1); s1x.imageSmoothingQuality="high"; s1x.drawImage(src,0,0,w,h);
    const D=s1x.getImageData(0,0,w,h).data, {B,M:mo}=await ref(n,from), N=w*h, same=new Float32Array(N), dk=new Float32Array(N), Lb=new Float32Array(N), ab=new Uint8Array(N), old=new Float32Array(N), hue=n==="yeseul"&&from==="0"?new Uint8Array(N):null, [ha,hb]=HAB[n], low=(from==="0"?M.low:1200)/2;
    for(let p=0;p<N;p++){ const i=p*4, a=D[i+3]/255; if(!a) continue; const df=(Math.abs(D[i]-B[i])+Math.abs(D[i+1]-B[i+1])+Math.abs(D[i+2]-B[i+2]))*a+Math.abs(D[i+3]-B[i+3])/255*120; same[p]=cl((100-df)/50); lab(D[i],D[i+1],D[i+2]); const L=LAB[0]; Lb[p]=L; dk[p]=dark(n); ab[p]=Math.hypot(LAB[1]-ha,LAB[2]-hb)>20?1:0;
      if(hue){ const A=LAB[1],b=LAB[2]; hue[p]=((A>1&&b<-6&&L<64&&b<-.55*A)||(L<32&&Math.abs(A)<14&&b<4&&b>-22)?1:0)|(A>5&&b<-5&&b>-1.6*A?4:0)|(A>5&&b<-10&&L>22&&L<92&&b<-.6*A&&b>-1.75*A?2:0) }
      let o=mo[p]*same[p]; if(mo[p]>.05&&(p/w|0)<low+30){ lab(B[i],B[i+1],B[i+2]); if(Math.abs(L-LAB[0])<22) o=Math.max(o,dk[p]*Math.min(1,mo[p]*2)) } old[p]=o }
    if(hue){ const near=morph(Uint8Array.from(mo,v=>v>.25?1:0),w,h,22,1), core=poly(w,h,[[330,560],[660,560],[700,1130],[290,1130]]); let hit=0,all=0,viv=0; for(let p=0;p<N;p++) if(core[p]&&mo[p]<.05&&D[p*4+3]>230){ all++; hit+=hue[p]&1; viv+=hue[p]>>1&1 } const sameCol=hit/Math.max(1,all)>.12;
      for(let p=220*w;p<N;p++) if((hue[p]&1)&&near[p]&&mo[p]>.03&&same[p]>(sameCol?.45:.12)&&(!sameCol||mo[p]>.3)) old[p]=1;
      if(sameCol){ // 衣服和頭髮的顏色很像(黑、深藍、紫):頭髮有一絲一絲的明暗,布是平的,平的地方不染
        const R=5, I=new Float64Array((w+1)*(h+1)), I2=new Float64Array((w+1)*(h+1)); for(let y=0;y<h;y++){ let a=0,b=0; for(let x=0;x<w;x++){ const v=Lb[y*w+x]; a+=v; b+=v*v; I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+a; I2[(y+1)*(w+1)+x+1]=I2[y*(w+1)+x+1]+b } }
        const flat=new Uint8Array(N); for(let y=236;y<h-R-1;y++) for(let x=R;x<w-R-1;x++){ const p=y*w+x; if(old[p]<.05) continue; const q=(J,X,Y)=>J[Y*(w+1)+X], bx=J=>q(J,x+R+1,y+R+1)-q(J,x-R,y+R+1)-q(J,x+R+1,y-R)+q(J,x-R,y-R), n=(2*R+1)**2, m=bx(I)/n, sd=Math.sqrt(Math.max(0,bx(I2)/n-m*m)); if(sd<3.2) flat[p]=1 }
        const lock=poly(w,h,[[245,430],[480,430],[480,640],[425,810],[310,810],[245,640]]), big=new Uint8Array(N); for(let p=0;p<N;p++) if(lock[p]||(hue[p]&2)) flat[p]=0;   // 胸前那一束一定是頭髮
        comps(morph(flat,w,h,4,0),w,h,q=>{ if(q.length>60) for(const p of q) big[p]=1 }); const F=morph(big,w,h,8,1); for(let p=236*w;p<N;p++) if(!lock[p]&&!(hue[p]&2)&&(F[p]||(p>=280*w&&!(hue[p]&4)))) old[p]=0;
        const isl=new Uint8Array(N), air=morph(Uint8Array.from(mo,(v,p)=>D[p*4+3]<60?1:0),w,h,7,1); for(let p=250*w;p<N;p++) if(old[p]>.05&&!lock[p]&&!(hue[p]&2)) isl[p]=1;   // 袖子、衣身中間一塊一塊的、旁邊沒有背景的,是布的亮面
        comps(isl,w,h,q=>{ let t=0; for(const p of q) t+=air[p]; if(t<q.length*.3) for(const p of q) old[p]=0 }) }
      /* 髮尾的亮紫色每張飄的位置都不一樣:找一塊一塊的亮紫色,旁邊大多是透明的背景才算髮尾(袖口、口袋上的紫色四周是衣服,不會染到) */
      { const wide=morph(near,w,h,26,1), cand=new Uint8Array(N); for(let p=220*w;p<N;p++) if((hue[p]&2)&&wide[p]&&old[p]<.5) cand[p]=1;
        comps(cand,w,h,q=>{ if(q.length<6) return; let air=0,hair=0,edge=0; for(const p of q){ let e=0,a=0,t=0; for(const r of [p-1,p+1,p-w,p+w,p-3,p+3]){ if(r<0||r>=N||cand[r]) continue; e=1; if(D[r*4+3]<90) a=1; if(old[r]>.4) t=1 } edge+=e; air+=a; hair+=t } edge=Math.max(1,edge); if(air/edge>.28||(hair/edge>.5&&viv/Math.max(1,all)<.03)) for(const p of q) old[p]=1 });
        const soft=morph(Uint8Array.from(old,v=>v>.6?1:0),w,h,2,1); for(let p=220*w;p<N;p++) if(soft[p]&&old[p]<.6&&(hue[p]&2||(D[p*4+3]<200&&B[p*4+3]<40))) old[p]=1 } }
    /* 夏恩:手臂和身體中間露出來的一小撮後面的頭髮(每個姿勢都在同一個地方),一起染、一起換 */
    const bk=n==="haeun"&&from==="0"?new Uint8Array(N):null; if(bk){ const zn=poly(w,h,[[185,600],[352,600],[352,970],[185,970]]), zr=poly(w,h,[[640,720],[752,720],[752,970],[640,970]]), c0=new Uint8Array(N); for(let p=290*w;p<490*w;p++) if((zn[p]||zr[p])&&old[p]<.5&&D[p*4+3]>40){ lab(D[p*4],D[p*4+1],D[p*4+2]); if(LAB[0]>12&&LAB[0]<64&&LAB[1]>3&&LAB[1]<24&&LAB[2]>4&&LAB[2]<28) c0[p]=1 }
      comps(c0,w,h,q=>{ if(q.length<12||q.length>2000) return; let air=0; for(const p of q) if(D[p*4-1]<90||D[p*4+7]<90||D[(p+w)*4+3]<90||D[(p-w)*4+3]<90) air++; if(air>q.length*.06) for(const p of q) bk[p]=1 }); const b1=morph(bk,w,h,2,1); for(let p=0;p<N;p++) if(b1[p]&&D[p*4+3]>0){ lab(D[p*4],D[p*4+1],D[p*4+2]); if(bk[p]||(LAB[0]<74&&LAB[1]>2&&LAB[2]>2)||D[p*4+3]<200) old[p]=Math.max(old[p],bk[p]=1) } }
    const out=cv(W0,H0), g=out.getContext("2d");
    const to=s===null||s===undefined?from:s;
    /* 藝瑟的長髮蓋住衣服:每套另外畫了一張「頭髮盤起來」的補圖(bare,1 倍、左右各多 120、高 720),衣服就不用猜。先對齊到這張立繪 */
    let PB=null, PD=null; if(bare){ const bm=await createImageBitmap(bare), c1=cv(w,h), x1=cx(c1); x1.drawImage(bm,0,0); let Q=x1.getImageData(0,0,w,h).data; const fr0=morph(Uint8Array.from(mo,v=>v>.02?1:0),w,h,14,1); let best=1e9, bx=0, by=0;
      for(let dy=-5;dy<=5;dy++) for(let dx=-5;dx<=5;dx++){ let t=0,k=0; for(let y=430;y<650;y+=4) for(let x=8;x<w-8;x+=4){ const p=y*w+x, q=(y-dy)*w+x-dx; if(fr0[p]||D[p*4+3]<250||Q[q*4+3]<250) continue; t+=Math.abs(D[p*4]-Q[q*4])+Math.abs(D[p*4+1]-Q[q*4+1])+Math.abs(D[p*4+2]-Q[q*4+2]); k++ } if(k>60&&t/k+Math.hypot(dx,dy)*.05<best){ best=t/k+Math.hypot(dx,dy)*.05; bx=dx; by=dy } }
      PB={bm,bx,by}; x1.clearRect(0,0,w,h); x1.drawImage(bm,bx,by); PD=x1.getImageData(0,0,w,h).data;
      /* 補圖和立繪不一樣的地方就是頭髮:染髮時衣服不會染到 */
      const T0=CHIN[n]+12, zn=morph(Uint8Array.from(mo,v=>v>.1?1:0),w,h,34,1), d1=new Uint8Array(N), DF=new Float32Array(N); for(let p=(T0-6)*w;p<690*w;p++){ const i=p*4; DF[p]=Math.min(90,Math.abs(D[i]-PD[i])+Math.abs(D[i+1]-PD[i+1])+Math.abs(D[i+2]-PD[i+2])) }
      const near=p=>{ let t=0; for(let dy=-4;dy<=4;dy+=2) for(let dx=-4;dx<=4;dx+=2) t+=DF[p+dy*w+dx]; return t/25 };   // 布料的紋路也會差一點點,要一整片都不一樣才是頭髮
      for(let p=T0*w;p<680*w;p++){ const i=p*4, a=D[i+3]; if(!zn[p]||a<8) continue; const b=PD[i+3], q=Math.abs(D[i]-PD[i])+Math.abs(D[i+1]-PD[i+1])+Math.abs(D[i+2]-PD[i+2]); if(b<90||(old[p]>.4&&q>9&&near(p)>30)||(q>70&&near(p)>42&&(!hue||(hue[p]&3)))) d1[p]=1 }
      const op=morph(morph(d1,w,h,1,0),w,h,2,1), hv=new Uint8Array(N); for(let p=T0*w;p<N;p++) if(d1[p]&&(op[p]||PD[p*4+3]<90)) hv[p]=1; const big=new Uint8Array(N); comps(hv,w,h,q=>{ let o=0; if(q.length<400) for(const p of q) if(PD[p*4+3]<90) o++; if(q.length>26&&(q.length>=400||o>q.length*.3)) for(const p of q) big[p]=1 });
      for(let p=T0*w;p<N;p++){ const k=Math.min(1,((p/w|0)-T0)/8), v=big[p]?1:0; old[p]=old[p]*(1-k)+v*k } }
    if(to===from){ // 只換髮色:把頭髮那塊染好疊回去
      g.imageSmoothingQuality="high"; g.drawImage(S0,0,0,W0,H0); if(c){ const t=cv(W,HH), x=cx(t); const mc=maskCv(old,w,h);
        if(from==="0"){ const X=await maskX(n), i=Math.max(0,EXS.indexOf(e)), mx=cx(mc), [x0,y0]=M.x; mx.clearRect((x0+P)/2,y0/2,144,132); mx.imageSmoothingQuality="high"; mx.drawImage(X,(i%4)*288,(i>>2)*264,288,264,(x0+P)/2,y0/2,144,132) }
        x.imageSmoothingQuality="high"; x.drawImage(mc,0,0,W,HH); x.globalCompositeOperation="source-in"; x.drawImage(src,0,0); dye(x,W,HH,n,c); g.drawImage(t,-ox,0) }
      return out.convertToBlob({type:"image/webp",quality:.9}) }
    const L=await dyed(n,to,c), SH=M.sh/2, face=poly(w,h,M.skin), inn=poly(w,h,M.inner), zone=morph(Uint8Array.from(mo,v=>v>.3?1:0),w,h,6,1);
    const tx=cv(w,h), txx=cx(tx); txx.drawImage(L.h,0,0,w,h); const HA=txx.getImageData(0,0,w,h).data; txx.clearRect(0,0,w,h); txx.drawImage(L.s,0,0,w,h); const SA=txx.getImageData(0,0,w,h).data;
    let ne=new Uint8Array(N); for(let p=0;p<N;p++) if(old[p]>.1||(zone[p]&&D[p*4+3]>0&&D[p*4+3]<247)) ne[p]=1; ne=morph(ne,w,h,1,1);
    /* 髮飾、帽子:頭髮範圍裡跟底圖差很多、又不像頭髮的東西。整個落在新頭髮上的留著;會變成半截或浮在空中的拿掉 */
    const acc=new Uint8Array(N), keep=new Uint8Array(N); for(let y=0;y<SH-8;y++) for(let x=0;x<w;x++){ const p=y*w+x; if((zone[p]||face[p])&&!inn[p]&&same[p]<.3&&D[p*4+3]>120&&(dk[p]<.35||ab[p])) acc[p]=1 }
    const grow=morph(acc,w,h,2,1); for(let p=0;p<N;p++) if(grow[p]&&(same[p]>.5||D[p*4+3]<60||inn[p])) grow[p]=0;
    comps(grow,w,h,q=>{ let bot=0,on=0; for(const p of q){ const y=p/w|0; if(y>bot) bot=y; if(HA[p*4+3]>120||SA[p*4+3]>120||face[p]) on++ } if(q.length<14||bot>=SH-14||(q[0]>(CHIN[n]+4)*w&&q.length<60)) return; if(q.length<40){ let e=0; for(const p of q) if(D[p*4-1]<60||D[p*4+7]<60||D[(p-w)*4+3]<60||D[(p+w)*4+3]<60) e++; if(e>q.length*.25) on=0 }   // 頭髮和臉中間的縫
      if(on>q.length*.8) for(const p of q) keep[p]=1; else for(const p of q) ne[p]=1 });
    for(let p=0;p<N;p++) if(inn[p]||keep[p]) ne[p]=0;
    /* 頭旁邊只剩一小塊飄著的(髮簪露在外面的那頭):一起拿掉 */
    const left=new Uint8Array(N); for(let p=0;p<(SH-14|0)*w;p++) if(!ne[p]&&!inn[p]&&!keep[p]&&D[p*4+3]>20) left[p]=1; comps(left,w,h,q=>{ let bot=0,on=0; for(const p of q){ const y=p/w|0; if(y>bot) bot=y; if(HA[p*4+3]>120||SA[p*4+3]>60||face[p]) on++ } if(bot<SH-16&&on<q.length*.35) for(const p of q) ne[p]=1 });
    /* 肩膀附近飄著的一小塊(髮尾的緞帶,頭髮換短就沒地方綁):一起拿掉 */
    const lone=new Uint8Array(N); for(let p=0;p<N;p++) if(!ne[p]&&!keep[p]&&D[p*4+3]>20) lone[p]=1; comps(lone,w,h,q=>{ if(q.length>1500||(q[0]>(SH+90)*w&&!(bk&&q.length<200&&q[0]<500*w))) return; let on=0; for(const p of q) if(HA[p*4+3]>120||SA[p*4+3]>60) on++; if(on<q.length*.6) for(const p of q) ne[p]=1 });
    /* 被舊頭髮蓋住的衣服:四周還有衣服的才用旁邊的顏色補 */
    const al=new Uint8Array(N); for(let p=0;p<N;p++) al[p]=!ne[p]&&D[p*4+3]>127?1:0; const cz=morph(morph(al,w,h,10,1),w,h,10,0), need=new Uint8Array(N); let any=0; for(let p=Math.floor(SH-15)*w;p<N;p++) if(ne[p]&&cz[p]&&SA[p*4+3]<128&&!bk?.[p]){ need[p]=1; any++ }
    const body=cv(W,HH), b=cx(body); b.imageSmoothingQuality="high";
    if(PB){ const t=cv(W,HH), y=cx(t); y.imageSmoothingQuality="high"; y.drawImage(PB.bm,PB.bx*2,PB.by*2,PB.bm.width*2,PB.bm.height*2); y.globalCompositeOperation="destination-in"; y.save(); y.filter="blur(2px)"; path(y,CHN[n],P); y.fill(); y.restore();   // 下巴以下用補圖
      const fade=(q,a,b0)=>{ const G=q.createLinearGradient(0,1412,0,1438); G.addColorStop(0,a); G.addColorStop(1,b0); q.fillStyle=G; q.fillRect(0,0,W,HH) }; fade(y,"rgba(0,0,0,1)","rgba(0,0,0,0)");
      const low=cv(W,HH), l=cx(low); l.drawImage(src,0,0); l.globalCompositeOperation="destination-in"; fade(l,"rgba(0,0,0,0)","rgba(0,0,0,1)"); b.drawImage(L.s,0,0); b.globalCompositeOperation="lighter"; const mx=cv(W,HH), m=cx(mx); m.drawImage(t,0,0); m.globalCompositeOperation="lighter"; m.drawImage(low,0,0); b.globalCompositeOperation="source-over"; b.drawImage(mx,0,0);
      for(const A of [inn,keep]){ const q=cv(W,HH), z=cx(q); z.imageSmoothingQuality="high"; z.drawImage(maskCv(A,w,h),0,0,W,HH); z.globalCompositeOperation="source-in"; z.drawImage(src,0,0); b.drawImage(q,0,0) } any=0 } else {
    b.drawImage(src,0,0); b.globalCompositeOperation="destination-out"; b.drawImage(maskCv(ne,w,h),0,0,W,HH) }
    if(any){ const F=new Float32Array(N*3), ok=al.slice(), wide=morph(need,w,h,2,1); let q=[]; for(let p=0;p<N;p++) if(ok[p]) for(let j=0;j<3;j++) F[p*3+j]=D[p*4+j]; const inner=morph(al,w,h,1,0); for(let p=0;p<N;p++) if(wide[p]&&!inner[p]) ok[p]=0;   // 邊緣沾到頭髮顏色的一圈不拿來補
      for(let it=0;it<60;it++){ q=[]; for(let p=w;p<N-w;p++){ if(ok[p]||!wide[p]) continue; let c0=0,r=0,gg=0,bb=0; for(const t of [p-1,p+1,p-w,p+w,p-w-1,p-w+1,p+w-1,p+w+1]) if(ok[t]){ c0++; r+=F[t*3]; gg+=F[t*3+1]; bb+=F[t*3+2] } if(c0>1){ F[p*3]=r/c0; F[p*3+1]=gg/c0; F[p*3+2]=bb/c0; q.push(p) } } if(!q.length) break; for(const p of q) ok[p]=1 }
      const fc=cv(w,h), fx=cx(fc), im=fx.createImageData(w,h); for(let p=0;p<N;p++) if(ok[p]&&wide[p]&&(need[p]||al[p])){ im.data[p*4]=F[p*3]; im.data[p*4+1]=F[p*3+1]; im.data[p*4+2]=F[p*3+2]; im.data[p*4+3]=255 } fx.putImageData(im,0,0); b.globalCompositeOperation="destination-over"; b.drawImage(fc,0,0,W,HH) }
    /* 新髮型露出來的耳朵、脖子、臉的外圈 */
    if(!PB){ const sm=new Uint8Array(N); for(let p=0;p<N;p++) if((ne[p]&&!need[p])||(same[p]>((p/w|0)>CHIN[n]?.96:.5)&&face[p])) sm[p]=1; const sk=cv(W,HH), k=cx(sk); k.imageSmoothingQuality="high"; k.drawImage(maskCv(sm,w,h),0,0,W,HH); k.globalCompositeOperation="source-in"; k.drawImage(L.s,0,0); b.globalCompositeOperation="source-over"; b.drawImage(sk,0,0) }
    const fr=cv(W,HH), f=cx(fr); if(L.f){ path(f,L.f,P); f.fill(); f.globalCompositeOperation="source-in" } f.drawImage(L.h,0,0); f.globalCompositeOperation="destination-out"; f.imageSmoothingQuality="high"; f.drawImage(maskCv(keep,w,h),0,0,W,HH);
    /* 舉到身前的手、袖子、手上的東西在頭髮前面(2026-12-29,使用者:「髮型如果跟手重疊的部分,要微調一下重疊先後順序」)。
       每個姿勢的手和前臂在哪裡先描好(成員_a.webp,255 手和前臂、128 手上的東西);穿長袖的地方袖子比手臂寬,往外、往下多留一點 */
    const AI=(ARM[n]||[]).indexOf(pose), occ=AI>=0&&to!==from, DD=PD||D; if(occ){ const am=await load(`assets/hair/${n}_a.webp`), ac=cv(640,400), ax=cx(ac); ax.drawImage(am,-640*AI,0); const Z=ax.getImageData(0,0,640,400).data, arm=new Uint8Array(N), obj=new Uint8Array(N), slv=new Uint8Array(N);
      for(let y=0;y<400;y++) for(let x=0;x<640;x++){ const v=Z[(y*640+x)*4], X=x-100+P/2, Y=y+200; if(v<64||X<0||X>=w||Y>=h) continue; const p=Y*w+X; if(v>190) arm[p]=1; else obj[p]=1 }
      for(let p=0;p<N;p++) if(arm[p]&&DD[p*4+3]>200){ lab(DD[p*4],DD[p*4+1],DD[p*4+2]); if(!(LAB[0]>52&&LAB[1]>3&&LAB[1]<34&&LAB[2]>-1&&LAB[2]<34)) slv[p]=1 }
      const cloth=morph(morph(slv,w,h,3,0),w,h,3,1), big=new Uint8Array(N); comps(cloth,w,h,q=>{ if(q.length>250) for(const p of q) big[p]=1 }); const wd=morph(big,w,h,11,1), dn=new Uint8Array(N); for(let x=0;x<w;x++){ let k=0; for(let y=0;y<h;y++){ const p=y*w+x; if(big[p]) k=34; else if(k) k--; if(k||wd[p]) dn[p]=1 } }
      const a1=morph(arm,w,h,1,1), O=new Uint8Array(N); for(let p=0;p<N;p++) if(DD[p*4+3]>100&&(a1[p]||obj[p]||dn[p])) O[p]=1;
      const near=morph(O,w,h,2,1), fp=L.f?poly(w,h,L.f):null, vis=new Uint8Array(N); for(let p=250*w;p<N;p++) if(!O[p]&&HA[p*4+3]>50&&(!fp||fp[p])) vis[p]=1; comps(vis,w,h,q=>{ if(q.length<150&&q.some(p=>near[p])) for(const p of q) O[p]=1 });   // 手旁邊剩下的一兩點頭髮
      f.drawImage(maskCv(O,w,h),0,0,W,HH) }
    /* 疊回去:HH 以下照原圖;頭髮比立繪寬的話把框放寬(左右一樣多) */
    const wide=L.f||["yeseul","hiyori","haeun"].includes(n)?Math.max(pad,130):pad, OW=cw*2+2*wide, o2=cv(OW,H0), z=o2.getContext("2d"), dx=wide-P; z.imageSmoothingQuality="high";
    z.save(); z.beginPath(); z.rect(0,HH,OW,H0); z.clip(); z.drawImage(S0,wide-pad,0,W0,H0); z.restore();
    if(L.f||occ) z.drawImage(L.h,dx,0); z.drawImage(body,dx,0); z.drawImage(fr,dx,0);
    return o2.convertToBlob({type:"image/webp",quality:.9}) }
  /* 在換好的立繪上疊一個表情(臉部小圖) */
  async function face(base,patch,at,{n,e,s,c,from,w0,h0}){
    const b=await createImageBitmap(base), p=await createImageBitmap(patch), [cw,ch]=CROP[n], K=h0/ch, k=2/K, pad0=(w0*k-cw*2)/2, X=at[0]*k-pad0, Y=at[1]*k, pw=Math.round(p.width*k), ph=Math.round(p.height*k), M=META[n], to=s===null||s===undefined?from:s;   // X、Y:小圖在表情組座標(2 倍)的位置
    const t=cv(pw,ph), x=cx(t); x.imageSmoothingQuality="high"; x.drawImage(p,0,0,pw,ph);
    if(c){ const X2=await maskX(n), i=Math.max(0,EXS.indexOf(e)), q=cv(pw,ph), y=cx(q); y.drawImage(X2,(i%4)*288,(i>>2)*264,288,264,M.x[0]-X,M.x[1]-Y,288,264); y.globalCompositeOperation="source-in"; y.drawImage(t,0,0); dye(y,pw,ph,n,c); x.globalCompositeOperation="source-atop"; x.drawImage(q,0,0) }
    if(to!==from){ x.globalCompositeOperation="destination-in"; x.save(); x.translate(-X,-Y); x.filter="blur(2px)"; path(x,M.skin,0); x.fill(); x.restore() }
    const o=cv(b.width,b.height), g=o.getContext("2d"); g.drawImage(b,0,0); g.drawImage(t,X+(b.width-cw*2)/2,Y); return o.convertToBlob({type:"image/webp",quality:.9}) }
  const Q=[]; let busy=false;   // 一次做一張;整張的先做(先看到人),表情排後面
  const run=async()=>{ if(busy) return; busy=true; while(Q.length){ const i=Math.max(0,Q.findIndex(m=>!m.face)), m=Q.splice(i,1)[0]; try{ self.postMessage({id:m.id,blob:m.face?await face(m.base,m.patch,m.at,m.o):await full(m.blob,m.o)}) }catch(e){ self.postMessage({id:m.id,err:String(e&&e.message||e)}) } } busy=false };
  self.onmessage=ev=>{ const m=ev.data; if(m.init){ ({META,CROP,EXS,COLOR,URLB}=m.init); return } Q.push(m); run() };
};
let WK=null; const wait=new Map(); let wid=0;
function worker(){ if(WK!==null) return WK; try{ if(typeof OffscreenCanvas==="undefined") throw 0; const s=SRC.toString(); WK=new Worker(URL.createObjectURL(new Blob([s.slice(s.indexOf("{")+1,s.lastIndexOf("}"))],{type:"text/javascript"})));
    WK.postMessage({init:{META,CROP,EXS,COLOR,URLB:new URL("./",location.href).href}}); WK.onmessage=e=>{ const f=wait.get(e.data.id); wait.delete(e.data.id); if(e.data.err) window.logErr?.("換髮型",new Error(e.data.err)); f?.(e.data.blob||null) }; WK.onerror=e=>{ window.logErr?.("換髮型",new Error(e.message||"worker")); for(const f of wait.values()) f(null); wait.clear() } }catch(e){ WK=false } return WK }
const ask=m=>{ const w=worker(); if(!w) return Promise.resolve(null); return new Promise(r=>{ const id=++wid; wait.set(id,r); w.postMessage({id,...m}) }) };

/* ---------- 現在的髮型、髮色 ---------- */
const st=()=>window.gameState?.()||null, fOf=mid=>byId(mid).f;
const okS=(mid,s)=>STYLE[mid]?.some(x=>x[0]===s), get=mid=>{ const h=st()?.hair?.[mid]; if(!h) return null; const s=okS(mid,h.s)?h.s:null, c=COLOR[h.c]?h.c:""; return s===null&&!c?null:{s,c} };
/* 這張圖要不要處理:from 是圖上畫的髮型(大部分衣服是原本的 "0") */
/* 藝瑟的補圖(頭髮盤起來、衣服完整):assets/hair/bare/原圖編號前 6 碼.webp;原圖重畫過編號會變,就不會拿到舊的。工具 tools/髮型層/bare.py。
   2027-01-02 起新衣服的補圖放公開圖庫(bare.txt,見 wardrobe.js),不包進安裝檔,編號用前 12 碼(幾千套也不會撞號);這份清單只留原本就在 App 裡的 */
const BARE=new Set("013083 017a31 031b5a 06dd72 09de48 0a0cf1 0a1b34 0d17ce 0d742a 0e8bd2 0e932b 0f88f2 0f9157 0fe83c 14e7f6 15e184 181ea3 188f38 194a5e 1c833c 1df9bd 1e5291 1f8209 1f87cb 20074b 20c5b2 250ab5 2763e5 29395a 299dee 2d5894 2f6873 30ed40 32f698 384ddd 38dd5e 3917e3 395957 3cd46c 3fb33f 405fe4 40a185 424def 440823 458c50 46ef91 4807a8 48c78a 48d856 498aef 49a664 49e52c 4c7414 4cb516 52d92e 55f29f 5745e9 577a93 5cf2d3 5e8488 5fc866 60fb65 614eb1 62c689 64d368 66d3a5 67d5bf 6b6c6c 6bb80f 6dcafb 6f1df1 708b38 72e4da 75969b 781ac2 783c73 7857aa 7b7e88 7c5b74 7c983a 7e0145 7e4efe 7e5ab7 7ed648 861849 890f78 8b093f 8b5788 8d9dc2 8f6dd6 8f83f1 9016b4 9017c1 9376f2 9392a7 95ee89 98eb7e 9a18b2 9a50dd 9cddac 9dae90 9e5f98 a1232e a34856 a569b5 a6b604 a6e98a a84eb5 abf096 add8ea afa416 afd51e b4fecc b8f161 bb5b25 bc2299 bce67f bdc337 c0704d c0ac2e c26f18 c324ef c653f5 c66eb8 c695b3 c6dc67 c79f9b c84e35 c9250c ca2696 d13846 d1e7e0 d3d9c4 d42f38 d4b75e d51a66 d61a6d d8ce94 d9505c d9fc69 db0d94 dca4b3 ddacad de28e5 e05ce1 e0dda3 e18e66 e2bf28 e61106 e92dc7 e92f15 e9b535 ea6d28 ec8d16 eccd2f ecd76a edd9be ee2951 ee5a71 eea2e1 ef85dd f02044 f23f30 f36fec f8beaf f98f5d fba4ae fe99b5 ff275c".split(" ")), bareKey=mm=>{ const k=String(mm?.img||"").slice(5,11); if(BARE.has(k)) return k; const g=String(mm?.img||"").slice(5,17); return window.galBare?.(g)?g:"" };
window.hairBare=bareKey; window.hairBareGet=async mm=>{ const k=bareKey(mm); if(!k) return null; if(!BARE.has(k)){ const s=await getBlob("blob:"+window.galBare(k),true); if(!s) throw new Error("補圖讀不到"); return (await fetch(s)).blob() } const r=await fetch(`assets/hair/bare/${k}.webp`); if(!r.ok) throw new Error("補圖讀不到 "+r.status); return r.blob() };
/* 長髮蓋住衣服的,要有那一套的補圖才能換髮型(藝瑟每一套;日和、夏恩的舞台服 C-01~06),還沒有補圖的先只換髮色 */
const plain=(mid,h,from,bare)=>!h?h:h.s==="0"?{...h,s:null}:h.s&&h.s!==from&&!bare&&(mid==="ys"||(from!=="0"&&(mid==="hy"||mid==="he")))?{...h,s:null}:h;   // 選「原本的髮型」:衣服上畫什麼就是什麼(舞台服 C-01~06 本來就畫了新髮型)
const need=(mid,from="0",bare=true)=>{ const h=plain(mid,get(mid),from,bare); return h&&(h.c||(h.s!==null&&h.s!==from))?h:null };
const sig=mid=>{ const h=get(mid); return h?`${h.s??""}|${h.c}`:"" };
const opt=(mid,e,from,h)=>({n:fOf(mid),e:e||"neutral",s:h.s,c:h.c,from});
window.hairSig=sig; window.hairNeed=need; window.hairPlain=plain;
/* 做好的圖存在這台裝置(CacheStorage),下次直接用;只留最近 240 張(換回用過的髮型不用重做) */
const CN="kpop-hair-3", ckey=k=>new URL("hair-cache/"+encodeURIComponent(k),location.href).href;
try{ caches.delete("kpop-hair-1"); caches.delete("kpop-hair-2") }catch(e){}   // 舊版做的圖(手的前後順序不對)不再用
const cGet=async k=>{ try{ const r=await (await caches.open(CN)).match(ckey(k)); return r?await r.blob():null }catch(e){ return null } };
const cPut=async(k,b)=>{ try{ const c=await caches.open(CN); await c.put(ckey(k),new Response(b)); const ks=await c.keys(); if(ks.length>240) for(const q of ks.slice(0,ks.length-200)) await c.delete(q) }catch(e){} };
window.hairCached=async(key,mid,make)=>{ const k=`${mid}|${sig(mid)}|${key}`, c=await cGet(k); if(c) return c; const b=await make(); if(b) cPut(k,b); return b };
window.hairPeek=(key,mid)=>cGet(`${mid}|${sig(mid)}|${key}`);
window.hairSeed=(key,mid,b)=>cPut(`${mid}|${sig(mid)}|${key}`,b);   // 衣櫃裡預覽時已經做好的,換上後直接用
/* 畫面上這張是不是已經換掉的(過場裡出場後才做好髮型的,用來判斷可以換過去) */
const WAS=new Set(); window.hairWas=u=>WAS.has(u)||[...BASE.values()].includes(u); window.hairGone=u=>{ WAS.add(u); if(WAS.size>200) WAS.delete(WAS.values().next().value) };
window.hairFull=(blob,mid,e,from="0",h=need(mid,from),x={})=>h?ask({blob,o:{...opt(mid,e,from,h),pose:x.pose||"stand",bare:x.bare||null}}):Promise.resolve(blob);
window.hairFace=(base,patch,at,mid,e,from,size,h=need(mid,from))=>ask({face:1,base,patch,at,o:{...opt(mid,e,from,h),w0:size[0],h0:size[1]}});

/* 沒有換衣服的基本立繪(assets/chara):需要時才做,做好把畫面上同一張換掉 */
const BASE=new Map(), BUSY=new Set();
window.hairBase=(mid,ex)=>{ const h=need(mid); if(!h) return null; const k=mid+"|"+ex+"|"+sig(mid), u=BASE.get(k); if(u) return u; if(!BUSY.has(k)){ BUSY.add(k); const url=`assets/chara/${fOf(mid)}_${ex}.webp`;
    window.hairCached("base_"+ex,mid,()=>Promise.all([fetch(url).then(r=>r.blob()),mid==="ys"&&h.s!==null&&h.s!=="0"?fetch("assets/hair/yeseul_b.webp").then(r=>r.blob()):null]).then(([b,bare])=>window.hairFull(b,mid,ex,"0",h,{bare}))).then(b=>{ if(!b||!k.endsWith("|"+sig(mid))) return; const nu=URL.createObjectURL(b); BASE.set(k,nu); swap(url,nu) }).catch(e=>window.logErr?.("換髮型",e)).finally(()=>BUSY.delete(k)) } return null };
function swap(a,b){ for(const im of document.querySelectorAll("img")) if(im.getAttribute("src")===a) im.src=b; for(const el of document.querySelectorAll(`[style*="${a}"]`)) el.setAttribute("style",el.getAttribute("style").split(a).join(b)) }
/* 換了髮型或髮色:這個人的立繪全部重新做 */
function refresh(mid){ const old=[]; for(const [k,u] of [...BASE]) if(k.startsWith(mid+"|")){ BASE.delete(k); old.push(u); swap(u,`assets/chara/${fOf(mid)}_${k.split("|")[1]}.webp`) }
  window.dynDrop?.(mid); if(old.length) setTimeout(()=>old.forEach(u=>URL.revokeObjectURL(u)),60000);
  if(need(mid)) for(const e of ["neutral","smile"]) window.hairBase(mid,e); try{ window.renderAll?.() }catch(e){ window.logErr?.("換髮型",e) } }
window.hairBareNew=()=>{ let n=0; for(const mid of ["ys","hy","he"]) if(get(mid)?.s){ window.dynDrop?.(mid); n++ } if(n) try{ window.renderAll?.() }catch(e){ window.logErr?.("換髮型",e) } };   // 圖庫多了補圖:換過髮型的人重做,這次才看得到
window.setHair=async(mid,v,seed)=>{ const S=st(); if(!S) return; const H=S.hair=S.hair||{}, n={...(H[mid]||{}),...v}; if(n.s===null||n.s===undefined) delete n.s; if(!n.c) delete n.c; if(Object.keys(n).length) H[mid]=n; else delete H[mid]; if(typeof save==="function") save(true); if(seed&&need(mid)) await window.hairSeed(seed.key,mid,seed.b); refresh(mid) };
window.HAIR={STYLE,COLOR,PICKS,META,get,refresh,preview:async(mid,h,blob,from="0",x={})=>window.hairFull(blob,mid,"neutral",from,plain(mid,h,from,x.bare),x)};
})();
