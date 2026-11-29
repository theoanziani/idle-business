const {chromium}=require('playwright');(async()=>{const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:400,height:800}});
const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('[data-a="slotnew"]'); await p.click('[data-a="slotnew"]'); await p.click('[data-a="startnew"]'); await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{ if(S.tut) S.tut.off=true; ui.bar={l:['bank','logi'],r:['rivals']}; saveUI(); SV.dirty=true; svFlush(); return JSON.stringify(S.bar); }));
await p.waitForTimeout(1500); await p.evaluate(()=>localStorage.removeItem('grandlivre.ui')); await p.reload(); await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>'avant chargement '+JSON.stringify(navBar())));
const b=await p.$('[data-a="continue"]'); console.log('bouton',b&&await b.getAttribute('data-a')); if(b){ await b.click(); await p.waitForTimeout(1500); }
console.log(await p.evaluate(()=>'après '+JSON.stringify(navBar())+' S '+(!!S)));
console.log('ERR',errs); await br.close();})();
