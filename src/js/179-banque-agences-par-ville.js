/* Agences et distributeurs : objets rattachés à une ville. B.pts = [{id,t:'b'|'a',c:pays,k:ville,lv,p:agence mère,cost}] ;
   B.br = somme des niveaux d'agence, B.atm = nombre de distributeurs (les formules existantes restent valables). */
const BCITY={
 france:[['paris','Paris',48.86,2.35,1.5],['lyon','Lyon',45.76,4.84,1.3],['marseille','Marseille',43.30,5.37,1.3],['toulouse','Toulouse',43.60,1.44,1],['bordeaux','Bordeaux',44.84,-0.58,1],['nantes','Nantes',47.22,-1.55,1],['lille','Lille',50.63,3.06,1],['strasbourg','Strasbourg',48.57,7.75,.7],['nice','Nice',43.70,7.27,.7],['dijon','Dijon',47.32,5.04,.5]],
 croatie:[['zagreb','Zagreb',45.81,15.98,1.3],['split','Split',43.51,16.44,1],['rijeka','Rijeka',45.33,14.44,.7],['osijek','Osijek',45.55,18.69,.5],['zadar','Zadar',44.12,15.23,.5],['dubrovnik','Dubrovnik',42.65,18.09,.5]],
 espagne:[['madrid','Madrid',40.42,-3.70,1.5],['barcelone','Barcelone',41.39,2.17,1.5],['valence','Valence',39.47,-0.38,1],['seville','Séville',37.39,-5.98,1],['saragosse','Saragosse',41.65,-0.89,.7],['malaga','Malaga',36.72,-4.42,.7],['bilbao','Bilbao',43.26,-2.93,.7]],
 usa:[['newyork','New York',40.71,-74.01,1.5],['losangeles','Los Angeles',34.05,-118.24,1.5],['chicago','Chicago',41.88,-87.63,1.3],['houston','Houston',29.76,-95.37,1.2],['atlanta','Atlanta',33.75,-84.39,1],['miami','Miami',25.76,-80.19,1],['seattle','Seattle',47.61,-122.33,.9],['denver','Denver',39.74,-104.99,.7]],
 bresil:[['saopaulo','São Paulo',-23.55,-46.63,1.5],['rio','Rio de Janeiro',-22.91,-43.17,1.3],['brasilia','Brasília',-15.79,-47.88,1],['salvador','Salvador',-12.97,-38.50,.9],['belohorizonte','Belo Horizonte',-19.92,-43.94,.9],['fortaleza','Fortaleza',-3.73,-38.53,.8],['portoalegre','Porto Alegre',-30.03,-51.23,.8],['manaus','Manaus',-3.12,-60.02,.5]],
 chine:[['shanghai','Shanghai',31.23,121.47,1.5],['pekin','Pékin',39.90,116.41,1.5],['canton','Canton',23.13,113.26,1.3],['shenzhen','Shenzhen',22.54,114.06,1.3],['chengdu','Chengdu',30.57,104.07,1],['wuhan','Wuhan',30.59,114.31,1],['xian','Xi’an',34.34,108.94,.8],['harbin','Harbin',45.80,126.53,.6]]};
const BLV=5, bAtmCap=p=>2+2*p.lv, bCityOf=(c,k)=>(BCITY[c]||[]).find(x=>x[0]===k), bPt=id=>((S.bank.pts)||[]).find(p=>p.id===id);
const bRiv=k=>{ let h=0; for(const ch of k) h=(h*7+ch.charCodeAt(0))%11; return h%5<2?0:h%5<4?1:2; };
const bCw=p=>{ const x=bCityOf(p.c,p.k); return x? x[4]*(1-.15*bRiv(p.k)) : 1; };
const bCities = () => bCty().reduce((a,c)=>a.concat((BCITY[c]||[]).map(x=>[c,x])),[]);
const bCost = x => Math.max(100,Math.round(D.BANK.branchCost*(1+.15*((S.bank.br||0)-1))*x[4]/100)*100);
const bSum = p => (p.cost||0)+S.bank.pts.filter(a=>a.p===p.id).reduce((s,a)=>s+a.cost,0);
function bSync(){ const B=S.bank; B.br=B.pts.reduce((a,p)=>a+(p.t==='b'?p.lv:0),0); B.atm=B.pts.filter(p=>p.t==='a').length; }
let BX=[0,0];
function bEff(){ const B=S.bank, P=B.pts||[]; let a=B.lg||0, t=B.lga||0;
  P.forEach(p=>{ if(p.t==='b') a+=bCw(p)*p.lv; else { const q=P.find(x=>x.id===p.p); t+=q? bCw(q) : 1; } }); return [a,t]; }
/* même formule de dépôts qu'avant, appliquée au réseau pondéré par la taille des villes, la concurrence et les niveaux */
{ const _d=depTarget; depTarget=function(sf){ const B=S.bank; if(!B.pts) return _d(sf); const [a,t]=bEff(), r=[B.br,B.atm]; B.br=Math.max(0,a+BX[0]); B.atm=Math.max(0,t+BX[1]);
  try{ return _d(sf); } finally{ B.br=r[0]; B.atm=r[1]; } }; }
const bDelta = (da,dt) => { const v0=depTarget(1); BX=[da,dt]; const v=depTarget(1); BX=[0,0]; return v-v0; };
/* sauvegardes anciennes : agences réparties sur les plus grandes villes, au moins 80 % des dépôts conservés */
function bBuild(){ const B=S.bank, br=B.br||0, at=B.atm||0, cs=bCities().sort((u,v)=>v[1][4]-u[1][4]), P=[], by={}; B.pid=B.pid||1; B.lg=B.lga=0;
  for(let i=0;i<br&&cs.length;i++){ const [c,x]=cs[i%cs.length]; let p=by[x[0]]; if(!p){ p=by[x[0]]={id:B.pid++,t:'b',c,k:x[0],lv:0,cost:0}; P.push(p); } if(p.lv<BLV){ p.lv++; p.cost+=Math.round(D.BANK.branchCost*x[4]); } }
  const bs=P.slice(); for(let j=0;j<at&&bs.length;j++){ const p=bs[j%bs.length]; if(P.filter(a=>a.p===p.id).length<bAtmCap(p)) P.push({id:B.pid++,t:'a',c:p.c,k:p.k,p:p.id,cost:D.BANK.atmCost}); }
  B.pts=P; bSync(); const [a,t]=bEff(); B.lg=Math.max(0,.8*br-a); B.lga=Math.max(0,.8*at-t); }
function bEnsure(){ const B=S.bank; if(!B) return; if(!B.lic){ delete B.pts; return; } const P=B.pts;
  if(P&&P.reduce((a,p)=>a+(p.t==='b'?p.lv:0),0)===B.br&&P.filter(p=>p.t==='a').length===B.atm) return; bBuild(); }
{ const _s=bankStep; bankStep=function(){ bEnsure(); return _s(); }; }
function bOpen(c,k){ const B=S.bank; bEnsure(); if(!bCty().includes(c)) return err('Pays non ouvert.'); const x=bCityOf(c,k); if(!x) return err('Ville inconnue.');
  if(B.pts.some(p=>p.t==='b'&&p.c===c&&p.k===k)) return err('Vous avez déjà une agence dans cette ville.');
  const cost=bCost(x); if(S.cash<cost) return err('Trésorerie insuffisante : '+eur(cost,0)+' requis.');
  payCap('bank','Ouverture d’une agence : '+x[1],-cost); B.pts.push({id:B.pid++,t:'b',c,k,lv:1,cost}); bSync(); return ok(); }
function bUp(id){ const B=S.bank, p=bPt(id); if(!p) return err('Agence introuvable.'); if(p.lv>=BLV) return err('Niveau maximal atteint.');
  const x=bCityOf(p.c,p.k), cost=bCost(x); if(S.cash<cost) return err('Trésorerie insuffisante : '+eur(cost,0)+' requis.');
  payCap('bank','Amélioration de l’agence : '+x[1],-cost); p.lv++; p.cost+=cost; bSync(); return ok(); }
function bAtm(id){ const B=S.bank, p=bPt(id); if(!p) return err('Agence introuvable.'); if(B.pts.filter(a=>a.p===id).length>=bAtmCap(p)) return err('Cette agence n’accueille pas plus de distributeurs : améliorez-la.');
  const cost=D.BANK.atmCost; if(S.cash<cost) return err('Trésorerie insuffisante.');
  payCap('bank','Installation d’un distributeur',-cost); B.pts.push({id:B.pid++,t:'a',c:p.c,k:p.k,p:id,cost}); bSync(); return ok(); }
function bClose(id){ const B=S.bank, p=bPt(id); if(!p) return err('Agence introuvable.'); const x=bCityOf(p.c,p.k), ref=Math.round(.6*bSum(p));
  B.pts=B.pts.filter(a=>a.id!==id&&a.p!==id); bSync(); payCap('bank','Fermeture de l’agence : '+(x?x[1]:''),ref); return ok(); }
/* globe : une agence = un point, un distributeur = un point plus petit autour de son agence, sur la terre ferme */
function bNearLand(la,lo,used){ const {M}=glbMask(), [r0,c0]=glbCell(la,lo);
  for(let d=0;d<12;d++) for(let dr=-d;dr<=d;dr++) for(let dc=-d;dc<=d;dc++){ if(Math.max(Math.abs(dr),Math.abs(dc))!==d) continue; const r=r0+dr; if(r<0||r>=GLB_H) continue; const c=(c0+dc+GLB_W)%GLB_W, k=r*GLB_W+c; if(M[k]||used.has(k)) continue; used.add(k); return [90-(r+.5)/2,(c+.5)/2-180]; }
  return [la,lo]; }
wBranchPts=function(){ bEnsure(); const P=S.bank.pts||[], used=new Set(), pos={}, cnt={}, out=[], h=glbCell(48.86,2.35); used.add(h[0]*GLB_W+h[1]);
  P.filter(p=>p.t==='b').forEach(p=>{ const x=bCityOf(p.c,p.k); if(!x) return; pos[p.id]=x; const q=bNearLand(x[2],x[3],used); out.push([q[0],q[1],0]); });
  P.filter(p=>p.t==='a').forEach(p=>{ const x=pos[p.p]; if(!x) return; const i=cnt[p.p]=(cnt[p.p]||0)+1, a=i*2.4, r=.7+.35*Math.sqrt(i), q=bNearLand(x[2]+r*Math.sin(a),x[3]+r*Math.cos(a)/Math.max(.3,Math.cos(x[2]*Math.PI/180)),used); out.push([q[0],q[1],2]); });
  return out; };
/* écrans */
const bE = n => n>=1e6? fmtN(n/1e6,1)+' M€' : fmtN(n/1e3,0)+' k€';
const bAq = (x,sub,tags,pr,b) => '<div class="wq-aq"><div class="wq-al"><b style="font-size:15px">'+x[1].normalize('NFD').replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()+'</b></div><div class="wq-ad"><b>'+x[1]+'</b><small>'+sub+'</small><div class="wq-tags">'+tags+'</div></div><div class="wq-ap"><b class="num">'+pr+'</b>'+b+'</div></div>';
function bkNet(){ try{ nfCssOnce(); }catch(e){} bEnsure(); const B=S.bank, P=B.pts||[], cs=bCty(), t=ui.bkt||'b', c=cs.includes(ui.bkc)?ui.bkc:null, sel=bPt(ui.bks), dot='background:#fff;border:1.5px solid #0A1428';
  let h='<section class="card wq-hero">'+wGlobe()+'<div class="wq-leg"><span><i style="background:#FFC93C"></i>Siège</span><span><i style="'+dot+'"></i>Agence</span><span><i style="'+dot+';transform:scale(.65)"></i>Distributeur</span></div>'+
    '<div class="emp-k"><div><div class="tag">Agences</div><b class="num">'+B.br+'</b></div><div><div class="tag">Distributeurs</div><b class="num">'+B.atm+'</b></div><div><div class="tag">Dépôts</div><b class="num pos">'+eur(B.dep,0)+'</b></div></div></section>';
  h+=card('Mon réseau',cs.map(id=>{ const nb=P.filter(p=>p.t==='b'&&p.c===id).reduce((a,p)=>a+p.lv,0), na=P.filter(p=>p.t==='a'&&p.c===id).length;
    return '<div class="row sp" style="padding:8px 0"><div><b>'+ctyName(id)+'</b><div class="sub">'+plu(nb,'agence')+' · '+plu(na,'distributeur')+'</div></div>'+btn(c===id?'Masquer':'Ouvrir ici','bkcty',{c:'sm pri',v:id})+'</div>'; }).join('<div class="sep"></div>'));
  if(sel&&sel.t==='b'&&(!c||sel.c===c)){ const x=bCityOf(sel.c,sel.k), n=P.filter(a=>a.p===sel.id).length, cap=bAtmCap(sel), up=bCost(x), ref=Math.round(.6*bSum(sel)), riv=bRiv(sel.k);
    h+='<section id="bk-fiche" class="card" style="scroll-margin-top:96px"><div class="ch-row"><b>Agence de '+x[1]+'</b><span class="sub">'+ctyName(sel.c)+' · niveau '+sel.lv+'</span></div><div class="emp-k"><div><div class="tag">Dépôts</div><b class="num pos">+'+bE(-bDelta(-bCw(sel)*sel.lv,-n*bCw(sel)))+'</b></div><div><div class="tag">Réputation</div><b class="num">'+Math.round(B.rep)+' / 100</b></div><div><div class="tag">Rivales</div><b class="num">'+riv+'</b></div></div>'+
      '<div class="sep"></div><div class="row sp"><span><b>'+n+'</b> / '+cap+' distributeurs rattachés</span>'+btn('Distributeur · '+eur(D.BANK.atmCost,0),'bkatm',{c:'sm pri',v:sel.id,dis:n>=cap||S.cash<D.BANK.atmCost,why:n>=cap?'Améliorez l’agence pour accueillir plus de distributeurs.':'Trésorerie insuffisante.'})+'</div>'+
      '<div class="sep"></div><div class="row sp"><span class="sub">Améliorer : plus de dépôts, 2 distributeurs de plus</span>'+(sel.lv>=BLV? '<span class="sub">Niveau max.</span>' : btn('Améliorer · '+eur(up,0),'bkup',{c:'sm',v:sel.id,dis:S.cash<up,why:'Trésorerie insuffisante.'}))+'</div>'+
      '<div class="sep"></div><div class="row sp"><span class="sub">Fermeture : remboursement de 60 % de '+eur(bSum(sel),0)+'</span>'+btn('Fermer · +'+eur(ref,0),'bkclose',{c:'sm',v:sel.id})+'</div></section>'; }
  if(c){ const list=BCITY[c]||[];
    h+=card('Ouvrir en '+ctyName(c),'<div class="row"><b>Type</b><div class="seg">'+[['b','Agence'],['a','Distributeur']].map(([v,l])=>'<button class="'+(t===v?'on':'')+'" data-a="bktype" data-v="'+v+'">'+l+'</button>').join('')+'</div></div><div class="sub" style="margin-top:6px">Trésorerie '+eur(S.cash,0)+'. Une agence rivale dans la ville réduit votre gain.</div>').replace('<section class="card','<section id="bk-open" style="scroll-margin-top:96px" class="card');
    h+=card(t==='b'?'Villes':'Agences',list.map(x=>{ const own=P.find(p=>p.t==='b'&&p.c===c&&p.k===x[0]), riv=bRiv(x[0]), rt=riv? plu(riv,'agence rivale')+'' : 'aucune rivale', pot=x[4]>=1.3?'élevé':x[4]>=.9?'moyen':'faible', w=x[4]*(1-.15*riv);
      if(t==='a'){ if(!own) return ''; const n=P.filter(a=>a.p===own.id).length, cap=bAtmCap(own);
        return bAq(x,n+' / '+cap+' distributeurs rattachés','<span class="pos">+'+bE(bDelta(0,w))+' dépôts</span>',eur(D.BANK.atmCost,0),btn('Installer','bkatm',{c:'sm pri',v:own.id,dis:n>=cap||S.cash<D.BANK.atmCost,why:n>=cap?'Améliorez l’agence pour accueillir plus de distributeurs.':'Trésorerie insuffisante.'})); }
      if(own) return bAq(x,'Agence niveau '+own.lv+' · '+plu(P.filter(a=>a.p===own.id).length,'distributeur'),'','',btn('Gérer','bksel',{c:'sm',v:own.id}));
      const cost=bCost(x);
      return bAq(x,'Potentiel '+pot+' · '+rt,'<span class="'+(riv?'warn':'pos')+'">+'+bE(bDelta(w,0))+' dépôts</span>',eur(cost,0),btn('Ouvrir','bkopen',{c:'sm pri',v:x[0],dis:S.cash<cost,why:'Trésorerie insuffisante.'})); }).join('')||'<div class="sub">Ouvrez d’abord une agence dans ce pays.</div>'); }
  return h; }
const bkGo = id => { render(); setTimeout(()=>{ const e=document.getElementById(id); if(e) e.scrollIntoView({behavior:'smooth',block:'start'}); },30); };
ACT.bkcty=el=>{ ui.bkc=ui.bkc===el.dataset.v?null:el.dataset.v; ui.bks=null; ui.bkc? bkGo('bk-open') : render(); };
ACT.bktype=el=>{ ui.bkt=el.dataset.v; render(); };
ACT.bksel=el=>{ ui.bks=+el.dataset.v; bkGo('bk-fiche'); };
ACT.bkopen=el=>after(bOpen(ui.bkc,el.dataset.v));
ACT.bkatm=el=>after(bAtm(+el.dataset.v));
ACT.bkup=el=>after(bUp(+el.dataset.v));
ACT.bkclose=el=>{ const p=bPt(+el.dataset.v); if(!p) return; ask('Fermer l’agence de '+bCityOf(p.c,p.k)[1],'Vous récupérez <b>'+eur(Math.round(.6*bSum(p)),0)+'</b> (60 % du coût). Ses distributeurs ferment aussi.','Fermer',()=>{ ui.modal=null; ui.bks=null; after(bClose(p.id)); }); };
/* barre du bas : mémorisée aussi dans la partie (elle suit la sauvegarde, même si le stockage de l'interface est vidé) */
{ const _su=saveUI; saveUI=function(){ _su(); if(S){ S.bar=navBar(); scheduleSave(); } }; }
{ const _r=render; render=function(){ if(S&&ui.barS!==S){ ui.barS=S; if(S.bar&&Array.isArray(S.bar.l)&&Array.isArray(S.bar.r)) ui.bar=S.bar; else S.bar=navBar(); } return _r.apply(this,arguments); }; }
