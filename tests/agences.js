const {chromium}=require('playwright');(async()=>{const br=await chromium.launch();
const errs=[]; const p=await br.newPage({viewport:{width:400,height:1500},deviceScaleFactor:2}); p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('[data-a="slotnew"]'); await p.click('[data-a="slotnew"]'); await p.click('[data-a="startnew"]'); await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{ if(S.tut) S.tut.off=true; const o=[]; S.cash=500e6; const B=S.bank; B.lic=true; B.rep=60; B.dep=0; B.br=14; B.atm=22; B.cty=['croatie','espagne']; B.stg=1;
 const old=(b,a)=>(600000+2600000*Math.pow(b,0.9)+160000*a)*(0.5+0.9*B.rep/100);
 bEnsure(); o.push('migré: br '+B.br+' atm '+B.atm+' pts '+B.pts.length+' lg '+B.lg.toFixed(2)+' lga '+B.lga.toFixed(2)+' eff '+bEff().map(x=>x.toFixed(1)));
 const nw=depTarget(1); B.pts0=B.pts; const keep=B.pts; delete B.pts; const o0=depTarget(1); B.pts=keep; o.push('dépôts cible nouveau '+(nw/1e6).toFixed(1)+' M€ ; ancien '+(o0/1e6).toFixed(1)+' M€');
 // actions
 B.pts=undefined; B.br=1; B.atm=0; bEnsure(); ui.bkc='france'; let r=bOpen('france','lyon'); o.push('open lyon '+JSON.stringify(r)); r=bOpen('france','lyon'); o.push('doublon '+JSON.stringify(r));
 const lyon=B.pts.find(x=>x.k==='lyon'); for(let i=0;i<5;i++) r=bAtm(lyon.id); o.push('5e atm '+JSON.stringify(r)+' atm '+B.atm); r=bUp(lyon.id); o.push('up '+JSON.stringify(r)+' br '+B.br+' lv '+lyon.lv);
 const c0=S.cash; r=bClose(lyon.id); o.push('close '+JSON.stringify(r)+' remb '+Math.round(S.cash-c0)+' br '+B.br+' atm '+B.atm);
 const pts=wBranchPts(); const {M}=glbMask(); o.push('pts globe '+pts.length+' sur mer '+pts.filter(q=>{const [r,c]=glbCell(q[0],q[1]);return M[r*GLB_W+c];}).length);
 return o.join('\n'); }));
for(const dark of [false,true]){
 await p.evaluate(d=>{ const B=S.bank; B.pts=undefined; B.br=14; B.atm=22; bEnsure(); ui.tab='bank'; ui.bk='own'; ui.bkc='france'; ui.bks=B.pts.find(x=>x.t==='b').id; setTheme(d?'dark':'light'); render(); },dark);
 await p.waitForTimeout(1200); await p.screenshot({path:'/home/claude/work/new-'+(dark?'sombre':'clair')+'.png',fullPage:true}); }
console.log('ERR',errs); await br.close();})();
