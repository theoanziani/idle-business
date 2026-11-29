/* Réglages de la barre du bas : un aperçu fidèle de la barre, on touche un emplacement puis la page voulue */
const BQ_CSS=`
.bq-p{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;padding:8px;background:var(--paper-2);border-radius:20px}
.bq-c{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 0;border-radius:14px;border:2px dashed var(--ink-3,#8a93a8);background:transparent;color:var(--ink-2);min-width:0;font:700 10px var(--f-body)}
.bq-c svg{width:22px;height:22px;fill:none;stroke:currentColor}
.bq-c b{max-width:100%;overflow:hidden;text-overflow:clip;white-space:nowrap;font-size:9px;letter-spacing:-.2px}
.bq-c.fx{border-color:transparent;opacity:.5}
.bq-c.on{border:2px solid var(--blue);background:var(--card);color:var(--ink)}
.bq-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.bq-t{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:16px;border:2px solid transparent;background:var(--paper-2);color:var(--ink);font:700 12px var(--f-body);min-width:0;min-height:64px}
.bq-t svg{width:24px;height:24px;fill:none;stroke:currentColor}
.bq-t small{font-weight:600;color:var(--ink-2);font-size:10px}
.bq-t.cur{border-color:var(--blue)}
`;
const bqCss = () => { if(document.getElementById('bq-css')) return; const st=document.createElement('style'); st.id='bq-css'; st.textContent=BQ_CSS; document.head.appendChild(st); };
function barSlots(){ const B=navBar(); return {l0:B.l[0],l1:B.l[1],r0:B.r[0],r1:B.r[1]}; }
function barApply(a){ ui.bar={l:[a.l0,a.l1].filter(Boolean),r:[a.r0,a.r1].filter(Boolean)}; saveUI(); }
function barEditor(){ bqCss(); const a=barSlots(), sel=ui.barSel, lab=k=>NAVSHORT[k]||NAVLBL(k), used=Object.values(a).filter(Boolean);
  const fx=k=>'<div class="bq-c fx">'+icon(k)+'<b>'+lab(k)+'</b></div>';
  const sl=id=>'<button class="bq-c'+(sel===id?' on':'')+'" data-a="barpick" data-v="'+id+'" aria-label="Emplacement '+id+'">'+(a[id]? icon(a[id])+'<b>'+esc(lab(a[id]))+'</b>' : '<span style="font-size:22px;line-height:22px">+</span><b>Vide</b>')+'</button>';
  let h='<div class="stack"><div class="bq-p">'+sl('l0')+sl('l1')+fx('biz')+fx('home')+sl('r0')+sl('r1')+fx('plus')+'</div>';
  if(!sel) return h+'<div class="sub">Touchez un emplacement pour choisir la page qui s’y affiche. Sociétés, Accueil et Plus sont fixes.</div><div>'+btn('Rétablir par défaut','barreset',{c:'sm ghost'})+'</div></div>';
  h+='<div class="tag">Page de cet emplacement</div><div class="bq-g">'+MENU.map(x=>{ const k=x[0], here=used.includes(k)&&a[sel]!==k;
    return '<button class="bq-t'+(a[sel]===k?' cur':'')+'" data-a="barset" data-v="'+k+'">'+icon(k)+'<span>'+esc(lab(k))+'</span>'+(here?'<small>échange</small>':'')+'</button>'; }).join('')+'</div>';
  return h+(a[sel]? '<div>'+btn('Vider cet emplacement','barclear',{c:'sm ghost'})+'</div>' : '')+'</div>'; }
ACT.barpick=el=>{ ui.barSel=ui.barSel===el.dataset.v? null : el.dataset.v; render(); };
ACT.barset=el=>{ const a=barSlots(), id=ui.barSel, k=el.dataset.v, from=Object.keys(a).find(x=>a[x]===k); if(from) a[from]=a[id]; a[id]=k; barApply(a); ui.barSel=null; render(); };
ACT.barclear=()=>{ const a=barSlots(); a[ui.barSel]=undefined; barApply(a); ui.barSel=null; render(); };
{ const _e=ACT.baredit; ACT.baredit=function(){ ui.barSel=null; _e.apply(this,arguments); }; }
