const {chromium}=require('playwright');(async()=>{const br=await chromium.launch();
const errs=[]; const p=await br.newPage({viewport:{width:400,height:900}}); p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('[data-a="slotnew"]'); await p.click('[data-a="slotnew"]'); await p.click('[data-a="startnew"]'); await p.waitForTimeout(500);
console.log(await p.evaluate(async()=>{ if(S.tut) S.tut.off=true; S.cash=5e9; const B=S.bank; B.lic=true; B.rep=60; B.dep=0; B.br=60; B.atm=100; B.cty=['croatie','espagne','usa','bresil','chine']; B.stg=5; bEnsure();
 const p0=B.pts.find(x=>x.t==='b'&&x.lv<BLV), r=bUp(p0.id); const o=['br '+B.br+' up '+JSON.stringify(r)];
 ui.tab='bank'; ui.bk='own'; ui.bkw='mgmt'; render(); await new Promise(r=>setTimeout(r,300)); const y0=scrollY||document.scrollingElement.scrollTop;
 document.querySelector('[data-a="bkcty"]').click(); await new Promise(r=>setTimeout(r,1200)); o.push('scroll après Ouvrir ici '+Math.round((document.getElementById('bk-open').getBoundingClientRect().top)));
 const g=document.querySelector('[data-a="bksel"]'); if(g){ g.click(); await new Promise(r=>setTimeout(r,1200)); o.push('scroll après Gérer '+Math.round(document.getElementById('bk-fiche').getBoundingClientRect().top)); }
 return o.join('\n'); }));
console.log('ERR',errs); await br.close();})();
