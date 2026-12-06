window.__audit=function(scopeSel){
  const root=scopeSel?document.querySelector(scopeSel):document.body; if(!root) return [];
  const stage=document.querySelector('#stage').getBoundingClientRect();
  const out=[]; const seen=new Set();
  const visible=el=>{ if(el.closest('.drawer:not(.on)')) return false; for(let e=el;e&&e!==document.body;e=e.parentElement){const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0) return false} const r=el.getBoundingClientRect(); return r.width>1&&r.height>1 };
  const path=el=>{const p=[];for(let e=el;e&&e.id!=='stage'&&p.length<4;e=e.parentElement){p.unshift(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):''))} return p.join('>')};
  const all=root.querySelectorAll('*');
  for(const el of all){
    const own=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');
    if(!own) continue; if(!visible(el)) continue;
    const r=el.getBoundingClientRect(), cs=getComputedStyle(el);
    const txt=own.slice(0,30);
    // text clipped by own box
    if((cs.overflowX==='hidden'||cs.overflowX==='clip'||cs.textOverflow==='ellipsis')&&el.scrollWidth>el.clientWidth+2) out.push(['clipX',path(el),txt,el.scrollWidth-el.clientWidth]);
    if((cs.overflowY==='hidden'||cs.overflowY==='clip')&&el.scrollHeight>el.clientHeight+2) out.push(['clipY',path(el),txt,el.scrollHeight-el.clientHeight]);
    // escapes clipping ancestor
    for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){const acs=getComputedStyle(a);
      if(acs.overflow!=='visible'){ if(acs.overflowY==='auto'||acs.overflowY==='scroll'||acs.overflowX==='auto'||acs.overflowX==='scroll') break;
        const ar=a.getBoundingClientRect(); const d=Math.max(ar.left-r.left,r.right-ar.right,ar.top-r.top,r.bottom-ar.bottom);
        if(d>3) out.push(['escape',path(el),txt,Math.round(d)]); break } }
    // text node wider than element (nowrap overflow, visible)
    if(cs.whiteSpace.includes('nowrap')&&el.scrollWidth>el.clientWidth+2&&cs.overflowX==='visible') out.push(['nowrapOver',path(el),txt,el.scrollWidth-el.clientWidth]);
    if(r.right>stage.right+2||r.left<stage.left-2) out.push(['offStage',path(el),txt,Math.round(Math.max(r.right-stage.right,stage.left-r.left))]);
  }
  // 按鈕整顆要在舞台內(捲動區裡的不算),不然手機上會按不到、卡住
  for(const el of root.querySelectorAll('button,select,input,textarea,[role=button]')){
    if(!visible(el)) continue; let sc=false;
    for(let a=el.parentElement;a&&a.id!=='stage';a=a.parentElement){const c=getComputedStyle(a); if(/(auto|scroll)/.test(c.overflowX+c.overflowY)){sc=true;break}}
    if(sc) continue; const r=el.getBoundingClientRect();
    const d=Math.max(stage.left-r.left,r.right-stage.right,stage.top-r.top,r.bottom-stage.bottom);
    if(d>2) out.push(['btnOff',path(el),(el.textContent||el.getAttribute('aria-label')||'').trim().slice(0,20),Math.round(d)]);
  }
  return out.filter(x=>{const k=x.join('|');if(seen.has(k))return false;seen.add(k);return true});
};
