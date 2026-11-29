const {chromium}=require('playwright');(async()=>{const br=await chromium.launch(); const errs=[];
for(const dark of [false,true]){ const p=await br.newPage({viewport:{width:400,height:900},deviceScaleFactor:2}); p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('[data-a="slotnew"]'); await p.click('[data-a="slotnew"]'); await p.click('[data-a="startnew"]'); await p.waitForTimeout(500);
for(const sel of [null,'l1']){ await p.evaluate(([d,s])=>{ if(S.tut) S.tut.off=true; setTheme(d?'dark':'light'); ui.bar={l:['markets'],r:['immo']}; ui.barSel=s; ui.modal={type:'baredit'}; render(); },[dark,sel]); await p.waitForTimeout(600);
 await p.screenshot({path:'/home/claude/work/barre-'+(sel?'choix':'base')+(dark?'-sombre':'-clair')+'.png'}); } await p.close(); }
console.log('ERR',errs); await br.close();})();
