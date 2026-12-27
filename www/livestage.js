"use strict";
/* =====================================================================
   打歌舞台 3.0:現場轉播(2026-12-27,使用者:「打歌舞台現在有點廉價,只是立繪在那邊不知道幹嘛的隨便動」)
   WebGL2 一張畫布畫完整個舞台:
     場地   攝影棚背景照曲風換色、中間的大螢幕跟著歌走、亮面地板有倒影、光束跟拍子掃、台口火花、台下的手燈
     鏡頭   一顆一顆切:遠景、低角度、特寫、環繞;切點落在拍子上
     成員   特寫=立繪(網格變形,重心跟拍子走、頭慢半拍、唱到誰誰的嘴在動、會眨眼)
            遠景=有舞蹈片段時放真的在跳的片段(去背,上半彩色下半透明度),沒有時用立繪照編舞的隊形站
   對外:LiveStage.make(opts) → {draw(t),size(),end()};stageplay.js 負責時間、字幕、按鈕與電視台的框。
   分鏡單(shots)的格式見 autoShots;每首歌可以在 assets/stage/<歌曲代號>.json 放自己的分鏡單。
   效能(A55):特寫只畫一到三個人;背景和倒影在同一次全螢幕繪製算完;光暈用四分之一大小。
   ===================================================================== */
(()=>{
const IDS=["ys","tr","hy","he","hr"], TAU=Math.PI*2;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,k)=>a+(b-a)*k, sm=k=>{ k=cl(k,0,1); return k*k*(3-2*k) }, fract=x=>x-Math.floor(x);
const hash=n=>fract(Math.sin(n*127.1+311.7)*43758.5453);
const hex=h=>{ const v=parseInt(String(h).replace("#",""),16); return [(v>>16&255)/255,(v>>8&255)/255,(v&255)/255] };
/* 立繪裡臉的位置(1 倍座標,和 sprites.js 的 CROP、FACE 相同)與嘴巴中心(臉部小圖 280×256 裡的位置) */
const CROPW={ys:480,tr:450,hy:433,he:466,hr:460}, FACE={ys:[258,133],tr:[208,158],hy:[216,140],he:[235,151],hr:[200,168]};
const MOUTH={ys:[147,172],tr:[160,185],hy:[152,180],he:[160,188],hr:[178,163]};
/* 曲風 → 燈光三色:主色、副色、亮部;LED 的圖樣 0 光痕 1 圓環 2 緩緩的光點 */
const LOOK={神祕:["#F0143C","#3426B0","#FFE3E6",0],狂野:["#FF2A2A","#7A0F5C","#FFE9D2",0],自信:["#FF9A2E","#C21E6B","#FFF3DC",1],甜蜜:["#FF6FB1","#8E7BFF","#FFF0F6",1],
  清涼:["#26C6F5","#3BE3B0","#F0FFFF",1],療癒:["#FFB36B","#5F9BFF","#FFF7E8",2],悲傷:["#4F7BFF","#6B3FA8","#E8EEFF",2]};

/* ---------- 著色器 ---------- */
const VQ=`#version 300 es
in vec2 p; out vec2 v; void main(){ v=p; gl_Position=vec4(p,0.,1.); }`;
const FBG=`#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D paint,title; uniform vec3 C,F,R,U; uniform float t,bp,bi,lod,wall,led,ledm,strobe,ring,floorE,ttl; uniform vec3 A,B,H; uniform vec4 pool[5]; uniform vec3 poolc[5];
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=h1(i.x+i.y*57.),b=h1(i.x+1.+i.y*57.),c=h1(i.x+(i.y+1.)*57.),d=h1(i.x+1.+(i.y+1.)*57.); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
vec3 ledc(vec2 q,float l,float tt){ /* q: 0~1, 左下原點, 寬高比約 2.3 */
  vec3 c=B*.05; float asp=2.3;
  if(ledm<.5){ /* 光痕:斜的車燈拖曳 */
    for(int i=0;i<3;i++){ float fi=float(i), k=mix(9.,30.,fi/2.); float s=q.y+q.x*.42*asp*.5; float row=floor(s*k), sp=.35+h1(row+fi*17.)*1.5; float x=fract(q.x*.55-t*sp*.55+h1(row*3.1+fi)*7.);
      float tail=smoothstep(0.,.72,x)*smoothstep(1.,.985,x), ln=smoothstep(.5,.1+l*.06,abs(fract(s*k)-.5)); float on=step(.42,h1(row*7.7+fi*3.+floor(bi/8.)));
      float pick=h1(row*1.7+fi); c+=(pick>.90?H:pick>.62?mix(A,B,.8)*.9:A)*tail*ln*on*(fi<.5?1.15:.7); }
    c+=A*.16*smoothstep(.9,.0,q.y);
  } else if(ledm<1.5){ vec2 d=(q-.5)*vec2(asp,1.); float r=length(d); float w=fract(r*2.2-t*.55); c+=mix(A,B,.5+.5*sin(r*6.-t*2.))*(.35+.9*smoothstep(.72,1.,w)*smoothstep(1.,.96,w)); 
  } else { for(int i=0;i<14;i++){ float f=float(i); vec2 c0=vec2(h1(f)+.04*sin(t*.3+f),fract(h1(f*3.3)+t*(.02+.03*h1(f*5.)))); float d=length((q-c0)*vec2(asp,1.)); c+=mix(A,B,h1(f*9.))*.55*smoothstep(.05+.13*h1(f*2.),0.,d); } c+=mix(B,A,q.y)*.22; }
  if(ttl*tt>.001){ vec2 g=q; float gl=step(.86,h1(floor(q.y*14.)+floor(t*24.)))*smoothstep(.35,0.,bp)*.05; g.x+=gl; vec2 tq=(g-.5)/vec2(.92,.92*2.3/4.)+.5;
    if(tq.x>0.&&tq.x<1.&&tq.y>0.&&tq.y<1.){ float a=textureLod(title,vec2(tq.x,1.-tq.y),l*.6).r, e=textureLod(title,vec2(tq.x+.008,1.-tq.y),l*.6).r; c=mix(c,A*.35,a*ttl*.0); c+=(H*a*1.15+A*max(e-a,0.)*1.4)*ttl; } }
  c+=H*strobe*.55; float fl=.82+.35*exp(-4.*bp); return c*fl; }
vec3 wallc(vec2 w,float l){ /* w: 公尺;背景畫 24×8,上半用畫好的攝影棚、照歌換色 */
  vec2 uv=vec2(w.x/24.+.5,(8.-w.y)/8.*.5926); float top=1.; if(uv.y<0.){ top=exp(uv.y*9.); uv.y=-uv.y*.35; }
  float side=smoothstep(1.03,.97,abs(uv.x-.5)*2.); uv.x=clamp(uv.x,.001,.999);
  vec3 c=textureLod(paint,uv,l).rgb; float L=dot(c,vec3(.4,.35,.25)), hu=clamp((c.r-c.b)*1.7+.45,0.,1.);
  vec3 g=mix(B,A,hu)*pow(L,1.25)*2.1+H*pow(L,4.)*1.5; g*=wall*(.72+.38*exp(-3.5*bp))*top*side;
  vec2 q=(w-vec2(-3.25,.62))/vec2(6.5,3.2); /* 中間的大螢幕 */
  vec2 e=min(q,1.-q); float in1=smoothstep(-.002-l*.012,.004+l*.012,min(e.x*2.03,e.y));
  if(in1>0.){ vec3 s=ledc(clamp(q,0.,1.),l,1.)*led; float px=.86+.14*cos(q.x*760.)*cos(q.y*374.)*smoothstep(2.,0.,l); g=mix(g,s*px,in1); }
  g+=A*led*.22*exp(-max(0.,length(max(abs(w-vec2(0.,2.2))-vec2(3.2,1.6),0.)))*1.6)*(1.-in1);
  /* 兩側直立的螢幕 */
  float ax=abs(w.x); for(int i=0;i<3;i++){ float x0=4.15+float(i)*1.55; vec2 b=vec2(ax-x0,w.y-.7-float(i)*.12)/vec2(1.02,4.3+float(i)*.35); vec2 be=min(b,1.-b); float ib=smoothstep(-.004-l*.02,.01+l*.02,min(be.x,be.y*4.));
    if(ib>0.){ vec3 s=ledc(vec2(clamp(b.x,0.,1.)*.25+.12*float(i)+(w.x>0.?.5:0.),clamp(b.y,0.,1.)),l+.5,0.)*led*.62; float seq=.55+.45*step(.5,fract(bi*.5+float(i)*.5)); g=mix(g,s*seq,ib*.94); } }
  return g; }
void main(){ vec3 d=normalize(F+R*v.x+U*v.y); float zw=-7.; vec3 col=vec3(0.);
  float tw=(zw-C.z)/d.z; vec3 w=C+d*tw;
  if(w.y>0.){ col=wallc(w.xy,lod); }
  else { float tf=-C.y/d.y; vec3 f=C+d*tf; vec3 r=vec3(d.x,-d.y,d.z); float t2=(zw-f.z)/r.z; vec3 m=f+r*t2; float rough=.055+.02*n2(f.xz*vec2(2.,.6)); m.x+=(n2(f.xz*vec2(7.,1.3))-.5)*.28;
    vec3 refl=vec3(0.); for(int i=0;i<4;i++){ float k=(float(i)-1.5)*rough*7.; refl+=wallc(vec2(m.x,abs(m.y+k*(.25+m.y*.22))),max(lod,2.6)); } refl*=.25;
    float fr=mix(.62,.26,clamp(-d.y*2.2,0.,1.)); col=refl*fr+B*.012;
    float seam=smoothstep(.016,.0,abs(fract(f.x*.5+.5)-.5)*2.)*0.+smoothstep(.985,1.,cos(f.x*TAU2))*.0; col*=1.-seam;
    float rr=length((f.xz-vec2(0.,-1.6))*vec2(1.,1.35)); /* 圓形燈條,跟拍子往外跑一圈 */
    float rg=smoothstep(.05,.0,abs(rr-3.9))*.9+smoothstep(.035,.0,abs(rr-2.5))*.55, run=smoothstep(.6,0.,abs(rr-bp*6.5))*(1.-bp)*ring; col+=mix(A,H,.35)*rg*(.18+ring*.55*exp(-3.*bp))*floorE; col+=A*run*.3*floorE;
    for(int i=0;i<5;i++){ if(pool[i].w<=0.) continue; vec2 q=(f.xz-pool[i].xy)/vec2(pool[i].z,pool[i].z*.8); float a=smoothstep(1.,.55,length(q)); col+=poolc[i]*a*pool[i].w*(.8+.2*n2(f.xz*9.)); }
    if(f.z>1.9){ float e=smoothstep(1.9,1.96,f.z); col=mix(col,vec3(.004),e); col+=mix(A,H,.5)*smoothstep(.05,0.,abs(f.z-1.93))*.9; }
  }
  o=vec4(col,1.); }`.replace("TAU2","6.28318");
const VFIG=`#version 300 es
in vec2 p; out vec2 uv; out vec2 wp; uniform mat4 M; uniform vec4 box; uniform float mirror; uniform vec4 Y; /* 髖、胸、脖子、膝(0=腳 1=頭頂) */
uniform vec4 J; /* 髖左右、下沉、軀幹角度、頭角度 */ uniform vec4 K; /* 膝外開、手臂抬、吸氣、整體角度 */ uniform float cx,hw,asp,lagx,rig;
vec2 rot(vec2 q,vec2 c,float a){ float s=sin(a),k=cos(a); q-=c; return vec2(q.x*k-q.y*s,q.x*s+q.y*k)+c; }
void main(){ uv=vec2(p.x,1.-p.y); vec2 q=vec2((p.x-cx)*asp,p.y);
  if(rig>.5){ float leg=smoothstep(.03,Y.x,q.y), x0=q.x;
    float ar=smoothstep(hw,hw*2.4,abs(x0))*smoothstep(Y.x*.9,Y.y,q.y)*(1.-smoothstep(Y.z,Y.z+.05,q.y)); 
    q.x+=J.x*leg; q.y-=J.y*leg; q.x+=sign(x0)*K.x*exp(-pow((p.y-Y.w)/.11,2.))*smoothstep(.0,.03,abs(x0));
    q=mix(q,rot(q,vec2(J.x,Y.x-J.y),J.z),smoothstep(Y.x-.06,Y.y,p.y));
    q.x*=1.+K.z*exp(-pow((p.y-Y.y)/.07,2.)); q.y+=K.z*.35*smoothstep(Y.x,Y.y,p.y);
    q=mix(q,rot(q,vec2(J.x*.6,Y.z-J.y),J.w),smoothstep(Y.z-.02,Y.z+.05,p.y)*(1.-ar));
    q.y+=K.y*ar*(abs(x0)-hw)*2.2; q.x-=sign(x0)*abs(K.y)*ar*.03;
    float hair=smoothstep(hw*.9,hw*1.9,abs(x0))*smoothstep(Y.x-.12,Y.x+.08,p.y)*(1.-smoothstep(Y.z+.03,1.,p.y)); q.x+=lagx*hair;
    q=rot(q,vec2(0.),K.w); }
  wp=q; vec3 w=vec3(box.x+q.x*box.w,q.y*box.w,box.z); if(mirror>.5) w.y=-w.y; w.y+=box.y; gl_Position=M*vec4(w,1.); }`;
const FFIG=`#version 300 es
precision highp float; in vec2 uv; in vec2 wp; out vec4 o; uniform sampler2D tx,fc; uniform vec4 crop; uniform float stacked,mirror,lod,key,rim,op,sil,wash; uniform vec3 A,B,H,keyc; uniform vec2 px; uniform vec4 face; uniform vec4 fsel; uniform vec2 mouth; uniform float hasF;
float al(vec2 q){ if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 0.; if(stacked>.5) return smoothstep(.06,.94,textureLod(tx,vec2(q.x,.5+q.y*.5),lod).r); return textureLod(tx,q,lod).a; }
vec4 px4(vec2 q){ if(stacked>.5){ float a=al(q); vec3 c=textureLod(tx,vec2(q.x,min(q.y*.5,.4985)),lod).rgb; return vec4(c*a,a); } vec4 c=textureLod(tx,q,lod); return c; }
void main(){ vec2 q=crop.xy+uv*crop.zw; vec4 c=px4(q); if(stacked<.5&&lod>.8){ float w=exp2(lod)*1.2; c*=smoothstep(0.,w*px.y,q.y)*smoothstep(0.,w*px.x,min(q.x,1.-q.x)); } if(c.a<.004&&rim<.001) discard;
  if(hasF>.5){ vec2 f=(q-face.xy)/face.zw; if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){ /* 臉部小圖:表情、嘴、眨眼 */
      vec2 g=f*.98+.01; if(fsel.x>.001){ vec4 e=textureLod(fc,vec2((fsel.y+g.x)*.25,g.y),lod); c=mix(c,vec4(e.rgb/max(e.a,.001)*c.a,c.a),e.a*fsel.x); }
      float mm=smoothstep(1.,.55,length((f-mouth)/vec2(.21,.17))); if(mm>0.&&fsel.z>.001){ vec4 e=textureLod(fc,vec2((fsel.w+g.x)*.25,g.y),lod); c=mix(c,vec4(e.rgb/max(e.a,.001)*c.a,c.a),e.a*mm*fsel.z); } } }
  vec3 k=c.rgb; float L=dot(k,vec3(.35,.45,.2));
  float up=1.-uv.y; vec3 lit=k*keyc*key*(.72+.36*up); lit+=k*mix(A,B,clamp(uv.x*1.2-.1,0.,1.))*.20*(1.-L*.6); /* 正面光+兩側染色 */
  float ax=al(q+vec2(px.x*1.7,0.)), bx=al(q-vec2(px.x*1.7,0.)), ay=al(q-vec2(0.,px.y*2.)); float ed=clamp((c.a-min(min(ax,bx),ay)),0.,1.);
  float ex=clamp(c.a-bx,0.,1.); vec3 rc=mix(mix(A,B,uv.x*.6),H,.22); lit=mix(lit,k*.10+mix(B,A,.5)*.028*c.a,sil); lit+=rc*ed*rim*(1.+sil*.8)*c.a;
  lit/=1.+.42*smoothstep(.55,1.15,max(lit.r,max(lit.g,lit.b))); lit+=mix(A,B,.4)*wash*c.a; float a=c.a; if(mirror>.5){ float f=exp(-(1.-uv.y)*3.4)*.34; lit*=f; a*=f*1.5; }
  o=vec4(lit*op,clamp(a,0.,1.)*op); }`;
const VBM=`#version 300 es
in vec4 a; in vec4 c; out vec2 q; out vec4 k; void main(){ q=a.zw; k=c; gl_Position=vec4(a.xy,0.,1.); }`;
const FBM=`#version 300 es
precision highp float; in vec2 q; in vec4 k; out vec4 o; void main(){ float e; if(q.y>2.){ float r=length(q-vec2(0.,4.)); e=exp(-r*r*5.)*.55+exp(-r*r*60.)*1.4+max(0.,1.-abs(q.y-4.)*22.)*exp(-abs(q.x)*3.2)*.35; } else { float x=abs(q.x); e=exp(-x*x*5.5)*(1.-smoothstep(.8,1.,x))*pow(max(0.,1.-q.y),1.15)*.6; } o=vec4(k.rgb*k.a*e,0.); }`;
const VPT=`#version 300 es
in vec4 a; in vec4 c; uniform mat4 M; uniform float ps; out vec4 k; out float s; void main(){ gl_Position=M*vec4(a.xyz,1.); gl_PointSize=clamp(abs(a.w)*ps/gl_Position.w,1.,420.); k=c; s=a.w; }`;
const FPT=`#version 300 es
precision highp float; in vec4 k; in float s; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q); if(r>1.) discard; float e=s<0.?smoothstep(1.,.86,r)*(.55+.45*r):exp(-r*r*4.5)*(1.-smoothstep(.7,1.,r)); o=vec4(k.rgb*e*k.a,s<0.?0.:0.); }`;
const FCR=`#version 300 es
precision highp float; in vec2 uv; in vec2 wp; out vec4 o; uniform sampler2D tx; uniform vec4 crop; uniform vec3 A; uniform float op; void main(){ vec4 c=texture(tx,crop.xy+uv*crop.zw); o=vec4(vec3(.006,.004,.01)*c.a+A*c.r*.5,c.a)*op; }`;
const FDN=`#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D s; uniform vec2 d; uniform float th; void main(){ vec2 u=v*.5+.5; vec3 c=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float g=exp(-float(i*i)*.12); vec3 x=textureLod(s,u+d*float(i),0.).rgb; if(th>0.){ vec4 y=textureLod(s,u+d*float(i),0.); x=max(y.rgb-th,0.)*1.25*mix(.10,1.,y.a); } c+=x*g; w+=g; } o=vec4(c/w,1.); }`;
const FPO=`#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D s,b; uniform float t,ab,fl,bl,dk,haze; uniform vec3 A,H; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
void main(){ vec2 u=v*.5+.5; vec2 e=v*dot(v,v)*ab*.004; vec3 c=vec3(texture(s,u+e).r,texture(s,u).g,texture(s,u-e).b); vec3 g=texture(b,u).rgb; c+=g*bl; c+=A*haze*(.35+.65*u.y)*.5; c+=H*fl;
  c=c*1.12; c=mix(c,1.-exp(-c*1.25),smoothstep(.45,1.3,c)); float Y=dot(c,vec3(.3,.55,.15)); c=mix(vec3(Y),c,1.12); c=c*c*(3.-2.*min(c,1.))*.35+c*.65; c*=1.-.34*pow(length(v*vec2(.78,.9)),2.6); c+=(h(u*vec2(917.,533.)+fract(t))-.5)*.016; o=vec4(max(c,0.)*(1.-dk),1.); }`;

/* ---------- 小數學 ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], nrm=a=>{ const l=Math.hypot(...a)||1; return a.map(x=>x/l) }, crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

/* 立繪的比例(0=腳 1=頭頂);五個人的底圖站法相同,差別很小 */
const RIG={hip:.56,chest:.74,neck:.853,knee:.31,hw:.078};
/* 舞步 → 身體怎麼動:sw 重心左右、dn 每拍下沉、tw 軀幹、hd 頭、arm 手臂、sp 幾拍一個來回 */
const DANCE={groove:[.013,.012,.030,.045,.25,2],power:[.020,.026,.050,.060,.55,2],unison:[.017,.020,.042,.050,.45,2],bounce:[.006,.026,.020,.040,.30,1],sway:[.024,.006,.045,.060,.18,4],jump:[.004,.040,.015,.030,.60,1],
  catwalk:[.022,.008,.040,.030,.15,2],body:[.026,.010,.070,.050,.12,4],hairflip:[.012,.012,.060,.130,.20,4],slow:[.012,.004,.030,.045,.12,8],acting:[.007,.003,.018,.035,.06,8],freeze:[.001,.000,.004,.008,0,8],popping:[.010,.022,.055,.040,.55,1],
  footwork:[.018,.022,.030,.030,.35,1],aegyo:[.018,.014,.035,.110,.30,2],heart:[.014,.010,.030,.080,.10,2],point:[.012,.014,.035,.045,.35,2],spin:[.016,.014,.060,.050,.45,2],walk:[.012,.014,.020,.025,.15,1]};

function make(o){ const cv=o.canvas, gl=cv.getContext("webgl2",{alpha:false,antialias:false,depth:false,powerPreference:"high-performance",preserveDrawingBuffer:!!o.capture}); if(!gl) return null;
  const sh=(ty,s)=>{ const x=gl.createShader(ty); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost()) throw new Error("著色器:"+gl.getShaderInfoLog(x)); return x };
  const prog=(v,f,at)=>{ const p=gl.createProgram(); gl.attachShader(p,sh(gl.VERTEX_SHADER,v)); gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f)); at.forEach((n,i)=>gl.bindAttribLocation(p,i,n)); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost()) throw new Error("著色器連結:"+gl.getProgramInfoLog(p));
    const u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); for(let i=0;i<n;i++){ const a=gl.getActiveUniform(p,i), nm=a.name.replace("[0]",""); u[nm]=gl.getUniformLocation(p,a.name) } return {p,u} };
  const P={bg:prog(VQ,FBG,["p"]),fig:prog(VFIG,FFIG,["p"]),beam:prog(VBM,FBM,["a","c"]),pt:prog(VPT,FPT,["a","c"]),crowd:prog(VFIG,FCR,["p"]),blur:prog(VQ,FDN,["p"]),post:prog(VQ,FPO,["p"])};
  const buf=d=>{ const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); if(d) gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW); return b };
  const quad=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])), unit=buf(new Float32Array([0,0,1,0,0,1,1,1])), dyn=buf();
  const GX=26, GY=60, gv=new Float32Array((GX+1)*(GY+1)*2), gi=new Uint16Array(GX*GY*6); { let k=0; for(let y=0;y<=GY;y++) for(let x=0;x<=GX;x++){ gv[k++]=x/GX; gv[k++]=y/GY } k=0; for(let y=0;y<GY;y++) for(let x=0;x<GX;x++){ const a=y*(GX+1)+x, b=a+1, c=a+GX+1, d=c+1; gi.set([a,b,c,b,d,c],k); k+=6 } }
  const grid=buf(gv), gridI=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gridI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,gi,gl.STATIC_DRAW);
  const tex=(src,mip=true)=>{ const x=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); if(src) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR); if(src&&mip) gl.generateMipmap(gl.TEXTURE_2D); return x };
  const mkc=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return c };

  /* ---------- 素材 ---------- */
  const T={paint:tex(o.paint)}, FIG={};
  { const c=mkc(1024,256), x=c.getContext("2d"), s=String(o.title||"").toUpperCase(); x.fillStyle="#fff"; x.textAlign="center"; x.textBaseline="middle"; let z=210; const ft=()=>x.font=`italic 900 ${z}px "Arial Black","Noto Sans TC","Noto Sans KR",sans-serif`; ft(); while(z>40&&x.measureText(s).width>980){ z-=8; ft() } x.fillText(s,512,134); T.title=tex(c) }
  /* 觀眾:四種剪影,拿著手燈 */
  { const c=mkc(1024,256), x=c.getContext("2d"); for(let i=0;i<4;i++){ const X=i*256+128, s=i%2?1:-1; x.fillStyle="#000"; x.strokeStyle="#000"; x.lineCap="round"; x.beginPath(); x.ellipse(X,150,31+i*2,37,0,0,TAU); x.fill(); if(i===1||i===3){ x.beginPath(); x.ellipse(X-s*8,128,15,15,0,0,TAU); x.fill() } if(i===2) x.fillRect(X-35,150,70,60);
      x.beginPath(); x.ellipse(X,262,84,66,0,0,TAU); x.fill(); x.lineWidth=25; x.beginPath(); x.moveTo(X+s*66,240); x.lineTo(X+s*80,165); x.lineTo(X+s*66,92); x.stroke(); x.beginPath(); x.arc(X+s*66,84,15,0,TAU); x.fill() } T.crowd=tex(c) }
  /* 一位成員:立繪縮到 2048 高,再把表情的臉切成一張小圖(0 閉嘴、1 微笑、2 張嘴、3 眨眼) */
  function addFig(id,img,faces,cm){ const H=Math.min(2048,img.naturalHeight||img.height), W=Math.round(H*(img.naturalWidth||img.width)/(img.naturalHeight||img.height)), c=mkc(W,H); const x=c.getContext("2d"); x.imageSmoothingQuality="high"; x.drawImage(img,0,0,W,H);
    const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height, K=iw>700?2:1, pad=(iw/K-CROPW[id])/2, bx=(pad+FACE[id][0]-70)*K, by=(FACE[id][1]-64)*K, bw=140*K, bh=128*K;
    const a=mkc(1024,256), y=a.getContext("2d"), one=mkc(256,256), z=one.getContext("2d"); (faces||[]).forEach((f,i)=>{ if(!f) return; z.clearRect(0,0,256,256); const fw=f.naturalWidth||f.width; if(fw>400) z.drawImage(f,bx,by,bw,bh,0,0,256,256); else z.drawImage(f,0,0,256,256);
      z.globalCompositeOperation="destination-in"; const g=z.createRadialGradient(128,128,84,128,128,126); g.addColorStop(0,"#000"); g.addColorStop(1,"rgba(0,0,0,0)"); z.fillStyle=g; z.fillRect(0,0,256,256); z.globalCompositeOperation="source-over"; y.drawImage(one,i*256,0) });
    FIG[id]={t:tex(c),f:tex(a),has:(faces||[]).map(f=>!!f),asp:iw/ih,W,H,face:[bx/iw,by/ih,bw/iw,bh/ih],mouth:[MOUTH[id][0]/280,MOUTH[id][1]/256],cx:(pad+CROPW[id]/2)*K/iw,m:(cm||165)/100}; c.width=a.width=one.width=0 }
  /* 舞蹈片段:src(片段) 每一格回傳可以貼的東西(video 或圖) */
  const CLIP={};
  function addClip(k,c){ CLIP[k]={...c,t:tex(null,false),last:null} }

  /* ---------- 畫布大小 ---------- */
  let W=0,Hh=0,fb=null,fa=null,fc=null; const target=(w,h)=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null); for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D,a,b);
    const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0); return {t,f,w,h} };
  let Q=1; function size(){ const w=cv.clientWidth||832, h=cv.clientHeight||384, d=Math.min(o.dpr||1.75,window.devicePixelRatio||1)*Q, nw=Math.round(w*d), nh=Math.round(h*d); if(nw===W&&nh===Hh) return; W=cv.width=nw; Hh=cv.height=nh; for(const x of [fb,fa,fc]) if(x){ gl.deleteFramebuffer(x.f); gl.deleteTexture(x.t) } fb=target(W,Hh); fa=target(W>>2,Hh>>2); fc=target(W>>2,Hh>>2) }
  size();

  /* ---------- 歌:拍子、段落、唱到誰 ---------- */
  let cA,cB,cH; const L=o.L, bs=o.bs, pal=(o.pal||LOOK[o.mood]||LOOK.自信), pC=pal.slice(0,3).map(hex), pat=pal[3]||0, fanc=hex(o.fan||"#FF8DB0"); [cA,cB,cH]=pC;
  const secAt=t=>L.secs.find(s=>t>=s.t0&&t<s.t1)||L.secs.at(-1);
  const EN=s=>s.chorus?1:/舞蹈/.test(s.n)?1:/導歌/.test(s.n)?.6:/橋/.test(s.n)?.35:/前奏|尾奏/.test(s.n)?.3:.5;
  /* 每一句的嘴型:照韓文字數平均分,一個字張一次;最後一個字拖長 */
  const LIP=L.ev.map((e,i)=>{ const n=Math.max(1,(String(e.ko||e.zh||"").match(/[\uAC00-\uD7A3\u4E00-\u9FFF]|[A-Za-z]+/g)||[1]).length), nx=L.ev.slice(i+1).find(x=>x.t0>e.t0+.2&&x.who.some(w=>e.who.includes(w))); return {n,t0:e.t0,t1:Math.max(e.t0+.35,Math.min(e.t1,nx?nx.t0:1e9)-.12),who:e.who} });
  const mouthAt=(id,t)=>{ let r=0; for(const l of LIP){ if(t<l.t0-.05||t>l.t1+.15||!l.who.includes(id)) continue; const u=(t-l.t0)/(l.t1-l.t0)*l.n, k=Math.floor(u), f=u-k; if(u<0||u>l.n){ continue } const big=.62+.38*hash(k*3.1+l.t0); r=Math.max(r,big*Math.pow(Math.sin(Math.PI*cl(f,0,1)),.62)) } return r };

  /* ---------- 自動分鏡:一段一段排,唱到誰就給誰鏡頭,切點落在拍子上;有舞蹈片段的地方放片段 ---------- */
  function autoShots(){ const out=[], bars=[]; for(const s of L.secs){ const n=Math.max(1,Math.round((s.t1-s.t0)/bs)); let b=0, k=0; while(b<n){ const E=EN(s), len=Math.min(n-b,E>.8?4:E>.5?6:8), t0=s.t0+b*bs, t1=Math.min(s.t1,t0+len*bs), e=L.ev.filter(x=>x.t0<t1-.3&&x.t1>t0+.3).sort((a,c)=>(Math.min(c.t1,t1)-Math.max(c.t0,t0))-(Math.min(a.t1,t1)-Math.max(a.t0,t0)))[0], h=hash(s.t0+b);
        const solo=e&&e.who.length===1, all=!e||e.who.length>2; let v; if(k===0||(all&&k%2===0)) v={v:"wide",cam:["push","crane","low","side"][Math.floor(h*4)]}; else if(solo) v={v:"solo",id:e.who[0],cam:["bust","waist","orbit","tilt"][Math.floor(h*4)]}; else if(e&&e.who.length===2) v={v:"duo",ids:e.who,cam:"waist"}; else v={v:"solo",id:IDS[Math.floor(h*5)],cam:"knee"};
        out.push({t:t0,...v}); b+=len; k++ } } return out }
  const plan=()=>{ const A=autoShots(), B=o.blocks||[]; if(!B.length) return A; const out=B.flatMap(k=>k.shots.map((x,i)=>({...x,to:x.to??k.shots[i+1]?.t??k.t1}))).map(x=>!x.clip||o.clips?.[x.clip]?x:x.v==="full"?{t:x.t,to:x.to,v:"solo",id:x.id||"hy",cam:"face",e:x.e}:{...x,v:"wide",clip:null,a:null,z:null});
    for(let i=0;i<A.length;i++){ const x=A[i]; let t=x.t, e=A[i+1]?.t??L.total; for(const k of B){ if(t>=k.t0-.01&&t<k.t1) t=k.t1; if(e>k.t0&&t<k.t0) e=k.t0 } if(e-t>.5) out.push({...x,t}) } return out.sort((a,b)=>a.t-b.t) };
  const MAIN=plan(); let shots=MAIN; const setFan=id=>{ shots=id?autoShots().map((s,i)=>({...s,v:"solo",id,cam:["knee","waist","full","bust","orbit"][i%5]})):MAIN };

  /* ---------- 鏡頭:看的點、看得到幾公尺高、焦段、左右繞、上下、歪 ---------- */
  const CAM={push:[{x:0,y:1.15,h:3.5,f:34,yaw:0,pit:4},{h:2.55,y:1.05}],crane:[{x:0,y:1.9,h:5.6,f:40,yaw:-10,pit:11},{y:1.15,h:3.3,yaw:4,pit:3}],low:[{x:-.3,y:1.25,h:2.9,f:44,yaw:12,pit:-1.5,rol:-3},{x:.3,yaw:4,h:2.6}],side:[{x:.8,y:1.1,h:2.7,f:36,yaw:-20,pit:4,rol:2},{x:-.6,yaw:-9}],
    pull:[{x:0,y:1.1,h:2.2,f:36,yaw:0,pit:2},{h:4.4,y:1.5,pit:7}],hold:[{x:0,y:1.1,h:3,f:32,yaw:0,pit:3},{h:2.8}],
    bust:[{y:.865,h:.80,f:20,yaw:-5,pit:0},{h:.70,yaw:-1}],face:[{y:.905,h:.50,f:18,yaw:3,pit:0},{h:.44}],waist:[{y:.80,h:1.12,f:22,yaw:7,pit:1},{h:.98,yaw:1}],orbit:[{y:.84,h:.94,f:24,yaw:-15,pit:1,rol:-2},{yaw:9,rol:1.5,h:.86}],tilt:[{y:.66,h:.92,f:24,yaw:6,pit:-3},{y:.875,h:.76,yaw:-2,pit:0}],knee:[{y:.66,h:1.5,f:26,yaw:-7,pit:2},{h:1.35,yaw:1}],full:[{y:.52,h:2.05,f:28,yaw:5,pit:3},{h:1.9,yaw:-3}]};
  const ORDER={}; let last=-1;
  function camOf(s,u,t,bp,E){ const c=CAM[s.cam]||CAM.push, a={...c[0],...(s.a||{})}, z={...a,...c[1],...(s.z||{})}, k=s.lin?u:sm(u)*.6+u*.4, g=q=>mix(a[q]??0,z[q]??a[q]??0,k), M=s.cy||1; const fig=s.v==="solo"||s.v==="duo", m=fig?M:1;
    const punch=(s.kick??(E>.8?.022:.008))*Math.exp(-6*bp), sk=(s.shake??.4)*(fig?.004:.012); const n=(q)=>(Math.sin(t*1.7+q*9)+Math.sin(t*2.9+q*4.1)*.6)*sk;
    const h=g("h")*(1-punch)*(fig?m/1.65:1), f=g("f")*Math.PI/180, d=h/2/Math.tan(f/2), yw=g("yaw")*Math.PI/180, pi=g("pit")*Math.PI/180, tx=[(s.x0||0)+g("x")+n(1),g("y")*(fig?m:1)+n(2),s.z0??-1];
    const C=[tx[0]+d*Math.sin(yw)*Math.cos(pi),Math.max(.12,tx[1]+d*Math.sin(pi)),tx[2]+d*Math.cos(yw)*Math.cos(pi)], F=nrm(sub(tx,C)); let R=nrm(crs(F,[0,1,0])), U=crs(R,F); const ro=(g("rol")+n(3)*30)*Math.PI/180, cr=Math.cos(ro), sr=Math.sin(ro); [R,U]=[R.map((x,i)=>x*cr+U[i]*sr),U.map((x,i)=>x*cr-R[i]*sr)];
    const as=W/Hh, th=Math.tan(f/2), n0=.05, f0=60, A=(f0+n0)/(n0-f0), B=2*f0*n0/(n0-f0), e=[-dot(R,C),-dot(U,C),dot(F,C)];
    const V=[[R[0],R[1],R[2],e[0]],[U[0],U[1],U[2],e[1]],[-F[0],-F[1],-F[2],e[2]]], X=V[0].map(q=>q/(th*as)), Y=V[1].map(q=>q/th), Z=V[2].map((q,i)=>q*A+(i===3?B:0)), Q=V[2].map(q=>-q);
    return {C,F,R:R.map(q=>q*th*as),U:U.map(q=>q*th),M:new Float32Array([X[0],Y[0],Z[0],Q[0],X[1],Y[1],Z[1],Q[1],X[2],Y[2],Z[2],Q[2],X[3],Y[3],Z[3],Q[3]]),h,d,X,Y,Q,fig,th} }
  const proj=(K,p)=>{ const q=K.Q[0]*p[0]+K.Q[1]*p[1]+K.Q[2]*p[2]+K.Q[3]; return [(K.X[0]*p[0]+K.X[1]*p[1]+K.X[2]*p[2]+K.X[3])/q,(K.Y[0]*p[0]+K.Y[1]*p[1]+K.Y[2]*p[2]+K.Y[3])/q,q] };
  const U1=(p,n,v)=>{ const l=p.u[n]; if(l==null) return; if(typeof v==="number") gl.uniform1f(l,v); else if(v.length===2) gl.uniform2fv(l,v); else if(v.length===3) gl.uniform3fv(l,v); else if(v.length===4) gl.uniform4fv(l,v); else gl.uniformMatrix4fv(l,false,v) };
  const use=(p,b,n)=>{ gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0,n,gl.FLOAT,false,0,0) };
  const bind=(p,n,u,t)=>{ gl.activeTexture(gl.TEXTURE0+u); gl.bindTexture(gl.TEXTURE_2D,t); if(p.u[n]!=null) gl.uniform1i(p.u[n],u) };

  /* 一個人的律動:照這一拍編的舞步;每個人的相位差一點點,看起來是五個人不是一個人複製 */
  function poseOf(id,t,b,mv,amp){ const D=DANCE[mv]||DANCE.groove, sp=D[5], i=IDS.indexOf(id), ph=b-(hash(i+3)-.5)*.10, half=sp/2, k=Math.floor(ph/half), f=ph/half-k, sd=k%2?1:-1, e=1-Math.pow(1-cl(f*(half>1?1.5:1.9),0,1),3), s=mix(-sd,sd,e)*(((k>>2)+i)%5===4?.6:1);
    const bf=fract(ph), dn=Math.exp(-5*bf)*.75+Math.exp(-9*(1-bf))*.25, lag=(()=>{ const p2=ph-.28, k2=Math.floor(p2/half), f2=p2/half-k2, d2=k2%2?1:-1; return mix(-d2,d2,1-Math.pow(1-cl(f2*1.3,0,1),3)) })(), br=Math.sin(t*1.9+i*1.3);
    return {J:[s*D[0]*amp,dn*D[1]*amp,-s*D[2]*.55*amp,(lag*D[3]*.55+Math.sin(t*.9+i*2)*.012)*amp],K:[dn*D[1]*.55*amp,(dn-.35)*D[4]*amp*.34,br*.0035,s*D[2]*.10*amp],lag:-lag*D[0]*.9*amp} }
  function drawFig(K,id,x,z,t,b,L0,q){ const F=FIG[id]; if(!F) return; const p=P.fig, hgt=F.m, ps=poseOf(id,t,b,q.mv||"groove",q.amp??1); use(p,grid,2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gridI);
    U1(p,"M",K.M); U1(p,"cx",F.cx); U1(p,"asp",F.asp); U1(p,"hw",RIG.hw); U1(p,"Y",[RIG.hip,RIG.chest,RIG.neck,RIG.knee]); U1(p,"rig",1); U1(p,"J",ps.J); U1(p,"K",ps.K); U1(p,"lagx",ps.lag); U1(p,"crop",[0,0,1,1]); U1(p,"stacked",0); bind(p,"tx",0,F.t); bind(p,"fc",1,F.f);
    const mo=q.mouth?mouthAt(id,t):0, bl=(()=>{ const c=t*.31+hash(IDS.indexOf(id))*7, f=fract(c)/.31; return f<.13?Math.sin(f/.13*Math.PI):0 })(); const ex=q.ex!=null&&F.has[q.ex]?q.ex:-1; const blk=F.has[3]&&bl>.45&&ex<0;
    U1(p,"hasF",q.face?1:0); U1(p,"face",F.face); U1(p,"mouth",F.mouth); U1(p,"fsel",[blk?1:ex>=0?1:0,blk?3:Math.max(0,ex),mo>.12&&F.has[2]?sm((mo-.1)*2.1):0,2]);
    const dz=Math.abs(z-(q.foc??z)), lod=dz>.05?cl(Math.log2(1+dz*(2.4/K.h)*4),0,5.5):Math.max(0,Math.log2(F.H*F.m/ (Hh/K.h*F.m) )-.15); U1(p,"lod",lod); U1(p,"px",[1/F.W*Math.max(1,F.H/Hh*K.h/2.2),1/F.H*Math.max(1,F.H/Hh*K.h/2.2)]);
    light(p,L0,q); if(q.refl){ U1(p,"mirror",1); U1(p,"box",[x,0,z,hgt]); gl.drawElements(gl.TRIANGLES,gi.length,gl.UNSIGNED_SHORT,0) } U1(p,"mirror",0); U1(p,"box",[x,0,z,hgt]); gl.drawElements(gl.TRIANGLES,gi.length,gl.UNSIGNED_SHORT,0) }
  function light(p,L0,q){ U1(p,"A",cA); U1(p,"B",cB); U1(p,"H",cH); U1(p,"keyc",L0.keyc); U1(p,"key",L0.key*(q.key??1)); U1(p,"rim",L0.rim*(q.rim??1)); U1(p,"sil",cl(L0.sil+(q.sil||0),0,1)); U1(p,"wash",L0.wash); U1(p,"op",q.op??1) }
  function drawClip(K,s,t,L0,q){ const c=CLIP[s.clip]; if(!c) return false; if(c.shot!==s){ c.shot=s; c.ok=0 } const src=c.at(s,t); if(src){ gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,c.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); c.ok=1 } if(!c.ok) return false;
    const p=P.fig, hm=c.h/c.ppm, as=c.w/c.h; use(p,grid,2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gridI); U1(p,"M",K.M); U1(p,"rig",0); U1(p,"asp",as); U1(p,"cx",c.cx??.5); U1(p,"crop",[0,0,1,1]); U1(p,"stacked",1); U1(p,"hasF",0); U1(p,"lod",0); bind(p,"tx",0,c.t); U1(p,"px",[1.1/c.w,1.1/c.h]); light(p,L0,q);
    const z=s.z0??-1, y=-(c.h-c.foot)/c.ppm, x=s.cx0||0, G=[x,y,z,hm]; if(q.refl){ U1(p,"mirror",1); U1(p,"box",[x,-y,z,hm]); gl.drawElements(gl.TRIANGLES,gi.length,gl.UNSIGNED_SHORT,0) } U1(p,"mirror",0); U1(p,"box",G); gl.drawElements(gl.TRIANGLES,gi.length,gl.UNSIGNED_SHORT,0); return true }

  /* ---------- 光束 ---------- */
  const BV=[]; const bq=(a,b,wa,wb,c,al)=>{ const dx=(b[0]-a[0])*W/Hh, dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, nx=-dy/l*Hh/W, ny=dx/l; const v=(p,w,s,u)=>BV.push(p[0]+nx*w*s,p[1]+ny*w*s,s,u,c[0],c[1],c[2],al); v(a,wa,-1,0); v(a,wa,1,0); v(b,wb,-1,1); v(a,wa,1,0); v(b,wb,1,1); v(b,wb,-1,1) };
  const fl=(p,r,c,al)=>{ const v=(x,y)=>BV.push(p[0]+x*r*Hh/W,p[1]+y*r,x,y+4,c[0],c[1],c[2],al); v(-1,-1); v(1,-1); v(-1,1); v(1,-1); v(1,1); v(-1,1) };
  function beams(K,t,b,L0,front){ BV.length=0; const N=16, m=L0.beam; if(m.i<=.01) return; for(let i=0;i<N;i++){ const back=i<11, fx=back?(i-5)*1.75:(i-13)*2.9, fy=back?6.3-Math.abs(i-5)*.13:.18, fz=back?-5.6:-6.4; if(front!==(i%6===2&&back)) continue; const A=[fx,fy,fz], j=back?i-5:i-13; let ang=0, pt=0; const sp=t*m.v;
        if(m.p===0){ ang=Math.sin(sp*.9+i*.55)*.5; pt=.35+.25*Math.sin(sp*.6+i) } else if(m.p===1){ ang=-j*.12*Math.sin(Math.floor(b/2)*Math.PI+.5*Math.PI); pt=.25 } else if(m.p===2){ ang=(Math.floor(b)+i)%2?.42:-.42; pt=.2+.2*hash(i+Math.floor(b)) } else { ang=j*.10; pt=.5 }
        const d=back?[Math.sin(ang),-Math.cos(ang)*(1-pt*.5),pt]:[Math.sin(ang*1.2+j*.16),1,.12]; const B=[A[0]+d[0]*8.5,A[1]+d[1]*8.5,A[2]+d[2]*8.5], on=m.p===2?(((Math.floor(b*2)+i)%3)?1:.15):1; const pa=proj(K,A), pb=proj(K,B); if(pa[2]<.3||pb[2]<.3) continue; const c=i%4===0?cH:(i%2?cA:cB), al=m.i*on*(front?.35:1)*(back?1:.8), wd=1/K.th;
        bq(pa,pb,.13*wd/pa[2],1.7*wd/pb[2],c,al*2.1); if(!front) fl(pa,.52*wd/pa[2],c,al*.9) }
    if(!BV.length) return; drawV(P.beam,BV,8,gl.TRIANGLES) }
  function drawV(p,arr,st,mode){ gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER,dyn); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0,4,gl.FLOAT,false,32,0); gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16); gl.drawArrays(mode,0,arr.length/st) }

  /* ---------- 火花、飄塵、手燈 ---------- */
  function points(K,t,b,s,L0,bp){ const V=[], add=(x,y,z,r,c,a)=>V.push(x,y,z,r,c[0],c[1],c[2],a); 
    if(!K.fig&&s.sparks!=null){ const age=t-s.sparks; if(age>0&&age<4.2) for(const X of [-5.1,-3.7,3.7,5.1]) for(let i=0;i<190;i++){ const h=hash(i*1.7+X), lf=.55+.55*hash(i*3.3+X), a0=fract(age/lf+h); if(age<h*lf) continue; const born=age-a0*lf; if(born>2.7) continue; const v=6.2+hash(i*5.1)*2.2, T0=a0*lf, y=v*T0-4.9*T0*T0; for(let q=0;q<4;q++){ const T1=Math.max(0,T0-q*.011); add(X+(hash(i*9.7)-.5)*1.1*T1,Math.max(.02,v*T1-4.9*T1*T1),-4.8+(hash(i*2.9)-.5)*.5*T1,.026+.012*(1-a0),[1,.80-.05*q,.50-.08*q],(1-a0)*(1.9-q*.35)) } } }
    const nd=K.fig?26:46; for(let i=0;i<nd;i++){ const h=hash(i*7.3), z=K.C[2]-K.d*(.35+1.3*hash(i*1.9)), sp=K.h*2.4; add(K.C[0]+K.F[0]*K.d*.6+(hash(i*4.1)-.5)*sp*1.6+Math.sin(t*.3+i)*.1,fract(h+t*.018*(1+h))*Math.max(2.4,K.h)+(K.fig?K.C[1]-K.h:0),z,(K.fig?.010:.022)*(1+h*1.4),i%3?cA:cH,.16+.2*h) }
    /* 特寫時背後的失焦燈點 */
    if(K.fig) for(let i=0;i<20;i++){ const x=(i-9.5)*.78+Math.sin(i*3.3)*.3, y=2.05+Math.sin(i*1.7)*.35+(i%3)*.5, on=.35+.65*Math.exp(-3*fract(b*.5+hash(i)*2)); add(x,y,-6.6,-.30-.12*hash(i*2.2),i%3===0?cH:(i%2?cA:cB),.34*on*L0.bk) }
    if(V.length){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); const p=P.pt; gl.useProgram(p.p); U1(p,"M",K.M); U1(p,"ps",Hh/K.th); drawV(p,V,8,gl.POINTS) } }
  function crowd(K,t,b,s,bp){ const op=s.crowd??1; if(op<=0) return; const p=P.crowd, V=[]; gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); const zc=K.C[2], rows=[[3.4,17],[4.4,13]]; 
    rows.forEach(([z0,n],r)=>{ const z=zc-z0*.62; if(z<.5) return; use(p,unit,2); bind(p,"tx",0,T.crowd); U1(p,"M",K.M); U1(p,"rig",0); U1(p,"asp",1); U1(p,"cx",.5); U1(p,"mirror",0); U1(p,"A",cA); U1(p,"op",op);
      for(let i=0;i<n;i++){ const h=hash(i*3.7+r*11), k=Math.floor(h*4), d=zc-z, half=K.th*d, x=K.C[0]+K.F[0]/-K.F[2]*d+(i-(n-1)/2)*half*W/Hh*2.3/n+(h-.5)*.12, sz=half*(.62+.14*h)*(r?1:.82), yb=K.C[1]+K.F[1]/-K.F[2]*d-half*1.04-sz*(r?.30:.13)+Math.abs(Math.sin(Math.PI*(b*.5+h*.12)))*sz*.05; U1(p,"crop",[k*.25+.002,0,.246,1]); U1(p,"box",[x,yb,z,sz]); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        const sd=k%2?1:-1, sw=Math.sin(Math.PI*b+h*.7)*.045; { const X0=x+sd*.258*sz, Y0=yb+sz*.70; V.push(X0+sw*sz*1.1,Y0+sz*.13,z+.01,sz*.24,fanc[0],fanc[1],fanc[2],.42*op); for(let q=0;q<7;q++) V.push(X0+sw*sz*(.5+q*.24),Y0+sz*q*.034,z+.011,sz*.036,mix(fanc[0],1,.25),mix(fanc[1],1,.25),mix(fanc[2],1,.25),1.1*op) } } });
    if(V.length){ gl.blendFunc(gl.ONE,gl.ONE); const q=P.pt; gl.useProgram(q.p); U1(q,"M",K.M); U1(q,"ps",Hh/K.th); drawV(q,V,8,gl.POINTS) } }

  /* ---------- 燈光:照段落的強弱、第幾拍、這顆鏡頭的指定 ---------- */
  function lights(t,s,sec,b,bp){ const E=s.e??EN(sec), hit=Math.exp(-3.2*bp), dn=Math.exp(-2.4*fract(b/4)*4), t0=t-(s.slam??-9), sl=t0>=0?Math.exp(-t0*4.5):0, d=s.dark||0;
    return {E,key:mix(.70,.80,E)*(1-d*.82)+sl*.35,keyc:[1,.955,.94],rim:(.42+.5*E)*(.75+.5*hit)*(1+d*.6),sil:s.sil||0,wash:.004+.006*E+sl*.08,wall:(.13+.40*E)*(1-d*.8)+sl*.5,led:(s.led??(.26+.36*E))*(s.v==="solo"?.72:1)*(1-d*.55),strobe:(s.strobe?(fract(b*4)<.4?.6:0):0)+sl*.9,bk:(.35+.65*E)*(1-d*.6),
      ring:E>.8?1:.35,floorE:.35+.65*E,haze:.004+.012*E*(.7+.5*hit),fl:sl*.20,beam:{i:(s.beam??mix(.22,.85,E))*(.62+.5*hit)*(1-d*.55)+sl*.5,p:s.bp??(E>.8?[2,1,0,2][Math.floor(b/8)%4]:E>.45?0:3),v:mix(.5,1.5,E)}} }

  function draw(t){ size(); let i=shots.length-1; while(i>0&&shots[i].t>t+1e-4) i--; const s=shots[i], nx=shots[i+1], end=s.to??nx?.t??L.total, u=cl((t-s.t)/Math.max(.1,end-s.t),0,1), sec=secAt(t), b=(t-sec.t0)/bs, bp=fract(b+1e-4), E=s.e??EN(sec);
    [cA,cB,cH]=s.pal?s.pal.map(hex):pC; const id0=s.id||s.ids?.[0], fg=FIG[id0], st=o.at?.(t)||null; s.cy=fg?.m; const K=camOf(s,u,t,bp,E), L0=lights(t,s,sec,b,bp), wide=!K.fig;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb.f); gl.viewport(0,0,W,Hh); gl.disable(gl.BLEND);
    /* 場地 */
    { const p=P.bg; use(p,quad,2); bind(p,"paint",0,T.paint); bind(p,"title",1,T.title); U1(p,"C",K.C); U1(p,"F",K.F); U1(p,"R",K.R); U1(p,"U",K.U); U1(p,"t",t); U1(p,"bp",bp); U1(p,"bi",Math.floor(b+1e-4)); U1(p,"lod",s.blur??(K.fig?cl(4.7-K.h*1.1,2,4.6):.4)); U1(p,"wall",L0.wall); U1(p,"led",L0.led); U1(p,"ledm",pat); U1(p,"strobe",L0.strobe); U1(p,"ring",L0.ring); U1(p,"floorE",L0.floorE); U1(p,"ttl",s.ttl??(wide&&s.slam!=null&&E>.8?1:0)); U1(p,"A",cA); U1(p,"B",cB); U1(p,"H",cH);
      const po=new Float32Array(20), pc=new Float32Array(15), pls=s.pool||(wide?[[0,-1.1,2.6,.16*E+.05]]:[]); pls.slice(0,5).forEach((q,k)=>{ po.set(q,k*4); pc.set(q[4]||cH,k*3) }); gl.uniform4fv(p.u.pool,po); gl.uniform3fv(p.u.poolc,pc); gl.drawArrays(gl.TRIANGLE_STRIP,0,4) }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); beams(K,t,b,L0,false);
    gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);   // 人蓋過的地方透明度變 0:光暈不抓皮膚
    if(s.v==="full"){ /* 整格特寫片段:鋪滿畫面 */ const c=CLIP[s.clip], src=c?.at(s,t); if(src){ gl.bindTexture(gl.TEXTURE_2D,c.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,c.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); c.ok=1 }
      if(c?.ok){ const p=P.fig, z=mix(s.zm?.[0]||1,s.zm?.[1]||1.06,sm(u)), as=c.w/c.h, ca=W/Hh, sy=2*z*Math.max(1,ca/as), cy=s.cy0??0; use(p,grid,2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gridI); const k=sy, kx=sy/ca; U1(p,"M",new Float32Array([kx,0,0,0,0,k,0,0,0,0,0,0,0,0,0,1])); U1(p,"rig",0); U1(p,"asp",as); U1(p,"cx",.5); U1(p,"crop",[0,0,1,1]); U1(p,"stacked",1); U1(p,"hasF",0); U1(p,"lod",0); bind(p,"tx",0,c.t); U1(p,"px",[1/c.w,1/c.h]); light(p,{...L0,rim:L0.rim*.4},{key:s.key??1}); U1(p,"mirror",0); U1(p,"box",[0,-.5+cy,0,1]); gl.drawElements(gl.TRIANGLES,gi.length,gl.UNSIGNED_SHORT,0) } }
    else if(s.v==="clip"&&CLIP[s.clip]) drawClip(K,s,t,L0,{refl:true,key:s.key??1.15,rim:s.rim??1});
    else if(wide){ const pos=st?.pos||{}; IDS.filter(id=>FIG[id]).map(id=>({id,p:pos[id]||[.5,.5]})).sort((a,c)=>c.p[1]-a.p[1]).forEach(({id,p})=>drawFig(K,id,(p[0]-.5)*5.8,-3.6*p[1]-.1,t,b,L0,{mv:st?.mv?.[id],refl:true,mouth:true,face:true,amp:1.15,sil:st?.deg?.[id]>120?.8:0})) }
    else { const foc=-1, bg=s.bg||(s.v==="solo"?IDS.filter(x=>x!==s.id).slice(0,2):[]), sd=hash(s.t)>.5?1:-1; bg.forEach((id,k)=>{ if(FIG[id]) drawFig(K,id,(k?-sd:sd)*(1.15+k*.25)*Math.max(.75,K.h*.9)+(s.x0||0),-3.1-k*.5,t,b+.1,L0,{mv:st?.mv?.[id]||"groove",foc,key:.62,amp:1.1,op:1}) });
      const ids=s.ids||[s.id], mv=s.mv||(E>.8?"point":"groove"); ids.forEach((id,k)=>drawFig(K,id,(s.x0||0)+(ids.length>1?(k-(ids.length-1)/2)*.62:0)+(s.off||0),foc-k*.12,t,b,L0,{mv,face:true,mouth:s.sing!==false,ex:s.ex!=null&&t>=(s.exAt??0)?s.ex:null,amp:s.amp??1.15,refl:K.h>1.4})) }
    gl.blendFunc(gl.ONE,gl.ONE); if(s.v!=="full"){ beams(K,t,b,L0,true); points(K,t,b,s,L0,bp) } gl.enable(gl.BLEND); if(wide&&s.v!=="full") crowd(K,t,b,s,bp);
    /* 光暈 → 合成 */
    gl.disable(gl.BLEND); const bl=(src,dst,d,th)=>{ gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f); gl.viewport(0,0,dst.w,dst.h); const p=P.blur; use(p,quad,2); bind(p,"s",0,src.t); U1(p,"d",d); U1(p,"th",th); gl.drawArrays(gl.TRIANGLE_STRIP,0,4) }; bl(fb,fa,[1.6/fa.w,0],.55); bl(fa,fc,[0,1.8/fa.h],0); bl(fc,fa,[3.4/fa.w,0],0); bl(fa,fc,[0,3.6/fa.h],0);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,W,Hh); { const p=P.post; use(p,quad,2); bind(p,"s",0,fb.t); bind(p,"b",1,fc.t); const fi=s.fi?1-cl((t-s.t)/s.fi,0,1):0, fo=s.fo?cl((t-(end-s.fo))/s.fo,0,1):0; U1(p,"t",t); U1(p,"ab",.2+.7*(E>.8?Math.exp(-7*bp):0)+(t-s.t<.12?.9:0)); U1(p,"fl",L0.fl); U1(p,"bl",.72); U1(p,"dk",Math.max(fi,fo)); U1(p,"haze",L0.haze); U1(p,"A",cA); U1(p,"H",cH); gl.drawArrays(gl.TRIANGLE_STRIP,0,4) }
    if(nx?.clip&&nx.t-t<1.2&&nx.clip!==s.clip) CLIP[nx.clip]?.cue?.(nx); for(const k in CLIP) if(k!==s.clip) CLIP[k].rest?.(nx?.clip===k);
    return s }
  return {draw,setFan,quality:q=>{ Q=q },size,addFig,addClip,shots:()=>shots,end:()=>{ for(const c of Object.values(CLIP)) c.stop?.(); gl.getExtension("WEBGL_lose_context")?.loseContext() },gl} }
/* 舞蹈片段的影片:照分鏡單的 k=[[歌曲秒,影片格]…] 對時間,差太多才跳,平常用播放速度追 */
const frameAt=(k,t)=>{ let i=0; while(i<k.length-2&&t>=k[i+1][0]) i++; const a=k[i], z=k[i+1]||a, r=z[0]>a[0]?(z[1]-a[1])/(z[0]-a[0]):0; return {f:a[1]+r*cl(t-a[0],0,z[0]-a[0]),r} };
function videoClip(url,c,playing){ const v=document.createElement("video"); v.muted=true; v.playsInline=true; v.preload="auto"; v.src=url; v.load(); const fps=c.fps||24; let last=0, wait=null;
  const go=(x)=>{ try{ v.currentTime=x }catch(e){} };
  return {...c,v,at:(s,t)=>{ const {f,r}=frameAt(s.k,t), x=f/fps, rate=cl(r/fps,.1,3); if(playing()&&r>0){ if(v.paused&&v.readyState>=2) v.play().catch(()=>{}); if(Math.abs(v.playbackRate-rate)>.02) v.playbackRate=rate } else if(!v.paused) v.pause();
      const df=v.currentTime-x, now=performance.now(); if(Math.abs(df)>(playing()?.14:.03)&&!v.seeking&&now-last>250){ last=now; go(x) } wait=null; return v.readyState>=2&&!v.seeking?v:null },
    cue:s=>{ if(wait===s) return; wait=s; v.pause(); go(s.k[0][1]/fps) },rest:n=>{ if(!v.paused) v.pause() },stop:()=>{ v.pause(); v.removeAttribute("src"); v.load() }} }
window.LiveStage={make,videoClip,frameAt,IDS,LOOK,ok:()=>{ try{ const c=document.createElement("canvas"), g=c.getContext("webgl2"); const r=!!g; g?.getExtension("WEBGL_lose_context")?.loseContext(); return r }catch(e){ return false } }};
})();
