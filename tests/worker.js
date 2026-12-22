let O='';const P=(...a)=>{O+=a.join(' ')+'\n'};
importScripts('../src/mapdata.js','../src/data.js','../src/sim.js','../src/ai.js');
onmessage=e=>{const o=e.data,t0=performance.now();O='';
UI.note=(k,t)=>{if(o.all||k=='war'&&!t.includes('enters')||k=='dip'&&!t.includes('joins'))P(dateStr(G.day),'['+k+']',t)};
const row=()=>P('--',dateStr(G.day),'tension',G.tension.toFixed(0),(o.tags||MAJORS.concat('POL')).map(t=>{const c=C(t);return c.alive?`${t} div${c.nu} c${c.civF}/m${c.milF}/d${c.dockF} mp${Math.round(mpPool(c))} rif${Math.round(c.stock.inf)} pl${c.air.reduce((a,w)=>a+w.n,0)|0} cas${Math.round(c.cas/1000)}k sur${c.sur.toFixed(2)}/${(c.capAt||0).toFixed(2)} ${c.armies.filter(a=>a.front&&hostile(t,a.front)).map(a=>a.front+(a.atk?'>':'|')+(a.r||0).toFixed(1)).join(' ')}`:t+' dead'}).join('\n     '));
try{newGame(o.player||'',{seed:o.seed,hist:o.hist});P('seed',o.seed,'init',Math.round(performance.now()-t0),'ms');
const slow=[];const end=dayOf(o.to);let n=0,w=0,t1=performance.now();while(G.day<end&&performance.now()-t0<(o.ms||45000)){const a=performance.now();step();{const d=performance.now()-a;w=Math.max(w,d);if(d>16)slow.push(dateStr(G.day)+' h'+G.h+' '+d.toFixed(0))}n++;if(G.h==0&&G.day%(o.every||183)==0)row()}
P('slow',slow.length,slow.slice(0,12).join('; '));row();const ms=performance.now()-t1;P('reached',dateStr(G.day),'steps',n,'avg',(ms/n).toFixed(3),'ms/step worst',w.toFixed(1),Object.keys(G.U).length,'saveKB',saveStr().length>>10,'gone',Object.keys(G.C).filter(t=>!C(t).alive).join(' '));
}catch(x){P('CRASH',G&&dateStr(G.day),x.stack)}postMessage(O)};
