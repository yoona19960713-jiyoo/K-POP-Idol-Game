// 多年模擬(2026-11-15 第八個大腦,第 2 包之二)。計分照 www/stage.js perform()/applyResult() 與 www/growth.js onShowResult/settle 的寫法;
// 規則(粉絲怎麼漲、知名度、對手強度、獎項門檻)做成可以換的參數。2026-11-30:對手改成跟著名氣變強(R.grow)。用法:node balance.mjs [old|new] [每年發行幾次] [次數]
const SH=[{digital:.35,sales:.1,views:.2,social:.15,stage:.2},{digital:.35,sales:.15,views:.15,social:.1,stage:.25},{digital:.45,sales:.15,views:.15,social:.15,stage:.1},{digital:.6,sales:.1,views:.1,social:.1,stage:.1},{digital:.5,sales:.1,views:.1,social:.1,stage:.2},{digital:.55,sales:.1,views:.15,social:.1,stage:.1}];
const PW=[1.08,1.03,1.0,.98,.96,.95,.94];
export const PROF={
  "普通":{song:78,stage:74,sd:5,hook:60,kpm:45,pr:50,killer:.2,mood:60},
  "良好":{song:86,stage:84,sd:5,hook:72,kpm:65,pr:70,killer:.5,mood:70},
  "非常好":{song:93,stage:91,sd:4,hook:86,kpm:88,pr:90,killer:.7,mood:85}};
export const RULES={
  old:{ fame:f=>Math.min(1,f/420), rivalGrow:0,
    gainWin:v=>3+Math.min(6,v/80), gainLose:(v,r)=>1+Math.min(3,v/150), settle:(w,score)=>8+w*4+score/10,
    awards:(w,fans,first)=>({rookie:first,bonsang:w>=3,best:w>=6,daesang:w>=12&&fans>=60}) },
  // 2026-11-15 定案(和 www/growth.js 的 BALANCE、www/stage.js 的對手成長一致)
  // 2026-11-30(第十個大腦 3B):對手 = 1 + 6.5% × 知名度 + 每年 0.5%(和 www/stage.js、www/growth.js 的 BALANCE.rivalFame / rivalGrow 一致)
  new:{ fame:f=>Math.min(1,f/420), rivalGrow:.005, grow:(y,f)=>1+.065*Math.min(1,f/420)+.005*Math.max(0,y-2017),
    gainWin:v=>3+Math.min(6,v/80), gainLose:(v,r)=>.7+Math.min(1.8,v/200), settle:(w,score)=>6+w*4+Math.max(0,score-70)/4,
    awards:(w,fans,first)=>({rookie:first,bonsang:w>=5,best:w>=12,daesang:w>=30&&fans>=420}) }};   // 2026-11-25 收緊(第九個大腦)
const rnd=Math.random, U=(a,b)=>a+rnd()*(b-a);
function promo(P,G,year,R){ let hype=0, wins=0; const pop=[20,20,20,20,20], grow=R.grow?R.grow(year,G.fans):1+R.rivalGrow*Math.max(0,year-2017); let pw=1; const rows=[];
  for(let i=0;i<24;i++){ const wk=Math.floor(i/6)+1, w=SH[i%6]; if(i%6===0) pw=PW[Math.floor(rnd()*PW.length)]*grow;
    const stage=Math.max(20,Math.min(100,P.stage+U(-P.sd,P.sd))), grade=stage>=90?"S":stage>=80?"A":"B";
    const kill=rnd()<P.killer, cam=kill?0:1+Math.floor(rnd()*4);
    let views=Math.round((40+pop[cam]*1.5+(kill?30:0)+stage*.6)*(.8+rnd()*.5)); views=Math.round(views*1.6);
    let social=stage*.5+views*.2; const endViral=rnd()<.18+P.mood/500; if(endViral) social+=12; if(year>=2020) social+=5;
    let viral=false, kp=0; social+=(P.hook-50)*.12; if(P.hook>=70&&rnd()<.12+P.hook/400+(P.kpm-40)/600){ viral=true; social+=10 }
    const q=P.kpm*.6+P.pr*.4+U(-10,10); if(q>=65){ kp=1; social+=6 } else if(q<35){ kp=-1; social-=3 }
    const decay=[0,.92,1,.9,.78,.72][Math.min(5,wk)], fame=R.fame(G.fans), reach=Math.min(1,fame+hype/65);
    const us={digital:P.song*decay*(.6+.4*reach),sales:21+74*fame,views:Math.min(100,views*(.45+.55*reach)/3.4),social:Math.min(100,social*(.45+.55*reach)*.95),stage};
    const rv={digital:Math.min(100,(79+rnd()*12)*[0,1,.96,.88,.78,.74][Math.min(5,wk)]*pw),sales:Math.min(100,82*pw),views:Math.min(100,(58+rnd()*24)*pw),social:Math.min(100,(52+rnd()*28)*pw),stage:Math.min(100,(70+rnd()*14)*pw)};
    const pts=o=>Math.round(Object.entries(w).reduce((x,[k,ww])=>x+o[k]*ww,0)*100), up=pts(us), rp=pts(rv), win=up>rp;
    hype=hype*.81+(viral?13:0)+(grade==="S"?2.5:0)+(kp>0?1:0)+(endViral?1:0);
    pop[cam]+=Math.round(views/40); if(endViral) pop[cam]+=6;
    G.fans+=win?R.gainWin(views):R.gainLose(views,up/rp); if(win) wins++; rows.push({win,us,rv,up,rp}) }
  G.fans+=Math.round(R.settle(wins,P.song)); return {wins,rows} }
export function career(P,per,R,years=4,profByYear=null){ const G={fans:0}, out=[];
  for(let y=0;y<years;y++){ let w=0; const pp=[]; const Q=profByYear?profByYear[y]:P; for(let c=0;c<per;c++){ const r=promo(Q,G,2017+y,R); w+=r.wins; pp.push(r.wins) }
    out.push({wins:w,fans:G.fans,promos:pp,aw:R.awards(w,G.fans,y===0)}) }
  return out }
const pct=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))];
export function table(R,per,N=600,years=4){ const res={};
  for(const [name,P] of Object.entries(PROF)){ const C=[...Array(N)].map(()=>career(P,per,R,years));
    res[name]=[...Array(years)].map((_,y)=>({w:[pct(C.map(c=>c[y].wins),.1),pct(C.map(c=>c[y].wins),.5),pct(C.map(c=>c[y].wins),.9)],fans:Math.round(pct(C.map(c=>c[y].fans),.5)),
      bon:C.filter(c=>c[y].aw.bonsang).length/N,best:C.filter(c=>c[y].aw.best).length/N,dae:C.filter(c=>c[y].aw.daesang).length/N}));
    res[name].firstDae=[...Array(years)].map((_,y)=>C.filter(c=>c.findIndex(x=>x.aw.daesang)===y).length/N) }
  return res }
if(process.argv[1].endsWith("balance.mjs")){ const which=process.argv[2]||"old", per=+(process.argv[3]||2), N=+(process.argv[4]||600), R=RULES[which], T=table(R,per,N,5);
  console.log(`== 規則 ${which},一年發行 ${per} 次,${N} 次模擬(一位:第 10 百分位~中位數~第 90 百分位;共 ${per*24} 場)`);
  for(const [n,ys] of Object.entries(T)){ console.log(n.padEnd(4), ys.map((y,i)=>`${2017+i}: ${y.w.join("~")} 次・粉絲 ${y.fans} 萬・本賞 ${(y.bon*100).toFixed(0)}% 女團 ${(y.best*100).toFixed(0)}% 大賞 ${(y.dae*100).toFixed(0)}%`).join(" | "));
    console.log("     第一次拿大賞在哪一年:", ys.firstDae.map((p,i)=>`${2017+i}:${(p*100).toFixed(0)}%`).join(" ")) } }
