# 第六個大腦:整年+出道宣傳期模擬(有〈Chase〉與編舞第 3 版、四套打歌服,像使用者的存檔)。從上任只讓時間走(或每天互動)到宣傳期結束,
# 記每場打歌(自動上台)的舞台分、評價、一位、失誤、上台前的平均體力
import asyncio,os,json,sys
from playwright.async_api import async_playwright
from s12_base import boot
from r56_tv import ADD_LOOKS
MODE=sys.argv[1] if len(sys.argv)>1 else 'idle'; SEED=int(sys.argv[2]) if len(sys.argv)>2 else 1; PORT=int(sys.argv[3]) if len(sys.argv)>3 else 8766
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx,pg,errs,w=await boot(b,784,354,port=PORT)
    await pg.evaluate(ADD_LOOKS); await pg.evaluate("closeStagePlay?.(); document.querySelector('#songFac')?.classList.add('hide')")
    await pg.evaluate("s=>{ let x=s*99991; Math.random=()=>{ x=(x*16807)%2147483647; return x/2147483647 } }",SEED)
    r=await pg.evaluate("""(async(mode)=>{ const t0=performance.now(); window.toast=()=>{}; window.toast2=()=>{}; window.showCard=()=>{}; window.confirm=()=>true; window.alert=()=>{};
      const MAIN={ys:["vocal","dance"],tr:["rap","dance"],hy:["dance","expr"],he:["expr","vocal"],hr:["vocal"]}; const out={debut:null,shows:[],throws:{}};
      const st=()=>{ try{ return JSON.parse(localStorage.getItem('kpopGame.stage')||'{}') }catch(e){ return {} } };
      const o0=window.onShowResult; window.onShowResult=(r)=>{ const m=st().m||{}; out.shows.push({i:r.i,g:r.grade,s:Math.round(r.stage),w:r.win?1:0,auto:r.auto?1:0,mis:(r.mistakes||[]).length+(r.dmiss||[]).length,
          sta:Math.round(Object.values(m).reduce((a,x)=>a+(x.stamina||0),0)/5),sick:Object.values(m).filter(x=>x.cond==='sick').length}); return o0?.(r) };
      const END=(window.DEBUT_DAY||366)+30;
      while(S.day<=END){
        if(mode==='active'&&S.slot===3){ for(const id of [M[S.day%5].id,M[(S.day+2)%5].id]){ try{ coachGrowth(id,S.day%2?"practice":"studio") }catch(e){} } }
        const d0=S.day; try{ S.min=SLOTS[S.slot].to; passSlots() }catch(e){ out.throws[e.message]=(out.throws[e.message]||0)+1 }
        if(S.day!==d0) await new Promise(r=>setTimeout(r,90));
        document.querySelectorAll('.bigev,.cine,#cgView,.evbox').forEach(e=>e.remove()); ['bigev','card','cine','visit','eval'].forEach(k=>{ try{setPause(k,false)}catch(e){} });
        if(S.day===window.DEBUT_DAY&&!out.debut) out.debut={main:Object.fromEntries(M.map(m=>[m.id,MAIN[m.id].map(k=>Math.round(S.skill[m.id][k]))])),bond:Math.round(window.teamBond?.()||0),song:Math.round(SONGS_API.cur()?.score||0)}
      }
      const S2=st(); out.wins=S2.wins; out.idx=S2.idx; out.log=(S2.log||[]).map(x=>x.cancel?'休':(x.grade+(x.win?'1':''))).join(' ');
      out.fans=window.fansText?.(); out.ms=Math.round(performance.now()-t0); out.errlog=JSON.parse(localStorage.getItem('kpopGame.errlog')||'[]').map(x=>x.w+'|'+x.m).slice(-6); return out })""",MODE)
    r['pageerrors']=list(dict.fromkeys(errs))[:6]; print(json.dumps({'mode':MODE,'seed':SEED,**r},ensure_ascii=False))
    await b.close()
asyncio.run(main())
