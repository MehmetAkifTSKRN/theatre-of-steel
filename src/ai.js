'use strict';
/* Computer players: politics, research, economy, armies, air and sea. Everything is spread over days to stay cheap. */
const AICAP={GER:[60,112,145,165],SOV:[95,125,190,275],FRA:[44,50,52,60],ENG:[22,30,42,60],ITA:[36,44,54,58],USA:[14,18,32,105],POL:[32,38,40,40]}; // divisions wanted in 1937, 1939.5, 1941.5, 1944
function capAt(t){const a=AICAP[t],y=1936+G.day/365.25,Y=[1937,1939.5,1941.5,1944];if(!a)return 30;if(y<=Y[0])return a[0];for(let i=1;i<4;i++)if(y<Y[i])return a[i-1]+(a[i]-a[i-1])*(y-Y[i-1])/(Y[i]-Y[i-1]);return a[3]}
const AIW={ // production weights
  def:{inf:10,art:4,sup:2,at:.6,fig:1.2,mot:.4},GER:{inf:8,art:4.5,sup:2.4,at:1,mot:1.8,ltk:2.2,mtk:4.5,fig:4,cas:2.6,bom:.6},SOV:{inf:11,art:5,sup:2,at:1,mot:1,ltk:2.4,mtk:4,fig:3.4,cas:2},ENG:{inf:7,art:4,sup:2,at:1,mot:1.5,mtk:2,fig:5.5,bom:3},USA:{inf:8,art:5,sup:2.5,at:1,mot:3,mtk:5,fig:5,cas:2,bom:3.5},FRA:{inf:9,art:4,sup:2,at:1,ltk:2,fig:3},ITA:{inf:9,art:4,sup:2,at:.6,ltk:1.4,mot:.6,fig:3,cas:1}};
const RORD=['tool1','ind1','inf1','con1','sup1','el1','oil1','tool2','ind2','con2','doc','exc1','inf2','art1','el2','at1','doc','tool3','ind3','mtk0','sup2','con3','fig1','doc','inf3','ltk1','mtk1','cas1','exc2','art2','ado1','ado2','at2','ind4','tool4','dd1','ss1','doc','el3','mtk2','bom1','ado3','con4','ndo1','ndo2','ss2','sup3','fig2','ind5','el4','at3','ltk2','htk0','mot1','night','exc3','syn1','aa1','mtn1','mar1','mar2','dd2','ndo3','cl1','cl2','ado4','cas2','bom2','htk1'];
const AIDOC={GER:'mob',SOV:'mass',FRA:'plan',ENG:'fire',USA:'fire',ITA:'plan'};
function aiSetup(c){c.lines=[];aiProd(c);aiArmies(c,units(c.tag))}
function aiDaily(c,U){
  const d=G.day+c.cap;
  if(!c.focus)aiFocus(c);
  while(c.res.length<c.slots&&aiTech(c));
  if(d%10==0){aiPol(c);aiImport(c)}
  if(d%6==0)aiBuild(c);
  if(d%25==0)aiProd(c);
  if(d%12==0){aiTemplates(c);aiTrain(c,U)}
  if(d%5==0||c.newWar!=Object.keys(c.war).length){c.newWar=Object.keys(c.war).length;aiArmies(c,U)}
  if(d%8==0){aiAir(c);aiNavy(c)}
  if(d%9==0&&c.atWar)aiInvade(c,U);
  if(d%20==0&&c.stock.inf>18000&&MAJORS.includes(c.tag))aiLend(c);
}
function aiLend(c){ // surplus rifles go to whoever is short of them and fighting our enemies, or Germany's
  let b=null,bv=4000;for(const t in G.C){const o=C(t);if(t==c.tag||!o||!o.alive||!o.atWar||hostile(c.tag,t)||o.stock.inf>=bv)continue;const foe=Object.keys(o.war).some(k=>hostile(c.tag,k));if(!allied(c.tag,t)&&!foe&&!(c.tag=='USA'&&G.tension>60&&o.war.GER))continue;b=t;bv=o.stock.inf}if(b)A.lend(c,b)}
function aiFocus(c){const T=focusTree(c);let b=null,bv=1e9,i=0;for(const id in T){i++;const f=T[id],o=f[6]||{};if(focusState(c,id)!='ok')continue;if(o.war&&!c.atWar)continue;if(id=='barb'&&(hostile('GER','FRA')&&C('FRA').alive))continue;if(id=='join'&&!(C('FRA').alive?C('FRA').sur>.12:C('GER').alive&&hostile('GER','ENG')))continue;if(id=='gre'&&!c.atWar)continue;if(id=='war'&&c.tag=='USA'&&!hostile('GER','ENG'))continue;
    let v=G.hist||!MAJORS.includes(c.tag)?(o.ai||50+i*.5+(id.startsWith('int')||id=='mil'?RND()*4:0)):RND()*40+(o.ai||30)*.5;if(o.date)v-=30;if(v<bv){bv=v;b=id}}if(b)A.focus(c,b)}
function aiTech(c){const doc=AIDOC[c.tag]||['plan','mass','fire'][c.cap%3];let nd=0;for(const k of RORD){let id=k;if(k=='doc'){nd++;id=doc+nd}if(!TECH[id])continue;if(canTech(c,id)&&TECH[id][2]<=1936+G.day/365.25+.6){if((id.startsWith('bb')||id.startsWith('cl'))&&!c.fleets.length)continue;return research(c,id)}}
  return false}
function aiPol(c){
  const want=c.atWar||G.tension>25;if(c.pp>=100){const L=(k,i)=>c.laws[k]<i&&A.law(c,k,i);
    if(c.atWar&&(L('eco',4)||L('eco',3)))return;if(L('eco',2)||L('eco',1))return;if(mpPool(c)<c.mpMax*.25||want){if((c.atWar&&c.sur>.2&&L('con',4))||(c.atWar&&mpPool(c)<60&&L('con',3))||L('con',2)||L('con',1))return}}
  if(c.pp>=120){for(const k of['pp','cap','sci','war','army','off','mob','stab'])if(!c.adv.includes(k)&&A.adv(c,k))break}
}
function aiImport(c){const n=RESN(c),h=c.prod,ex=1-c.m.exp;c.imp={};let civ=Math.max(c.civF>4?1:0,Math.floor((c.civF-c.cg)*.35));for(const r of['S','T','R','A','K']){let d=n[r]-h[r]*ex;if(d>(h[r]>1?3:.5)&&civ>0){const k=Math.min(civ,Math.ceil(d/8));c.imp[r]=k;civ-=k}}if(h.O*ex<20&&c.civF>12&&civ>0)c.imp.O=Math.min(civ,3)}
function aiBuild(c){if(c.build.length>=Math.max(2,Math.ceil((c.freeCiv||0)/9)))return;if(c.milF>({GER:190,SOV:300,USA:320}[c.tag]||150))return;const y=1936+G.day/365.25,mj=MAJORS.includes(c.tag),danger=c.atWar||y>({GER:1937.3,SOV:1938,ITA:1937,ENG:1938.5,FRA:1937.5,USA:1940.5}[c.tag]||1938.3);
  let t=!danger?(RND()<.8?'civ':'mil'):RND()<.72?'mil':RND()<.6?'civ':c.dockF&&mj&&RND()<.5?'dock':'infra';let p=t=='infra'?-1:bestSpot(c,t=='dock');
  if(t=='infra'){const l=SP.filter(s=>G.P[s.i].o==c.tag&&G.P[s.i].c==c.tag&&G.P[s.i].infra<4&&s.vp>1);if(l.length)p=l[Math.floor(RND()*l.length)].i}
  if(p>=0&&!A.build(c,t,p)&&c.atWar){const l=SP.filter(s=>G.P[s.i].c==c.tag&&s.adj.some(a=>hostile(c.tag,G.P[a].c)));if(l.length)A.build(c,'fort',l[Math.floor(RND()*l.length)].i)}}
function aiProd(c){
  const w={...(AIW[c.tag]||AIW.def)},m=c.milF,nd=c.need||{};if(!c.un.mtk){w.ltk=(w.ltk||0)+(w.mtk||0)*.7;delete w.mtk}else if(w.ltk)w.ltk*=.3;if(!c.un.atk)delete w.at;if(!c.un.eng)delete w.sup;if(m<10){delete w.fig;delete w.cas;delete w.bom;delete w.ltk}if(m<4){delete w.at;delete w.mot}
  for(const e in w){const s=c.stock[e]||0,n=nd[e]||0,ref={inf:6000,art:300,sup:200,at:150,mot:300,ltk:120,mtk:120}[e];if(ref){if(s<n*.5+ref*.1)w[e]*=1.8;else if(s>ref*6+n*2)w[e]=.01;else if(s>ref*4+n*2)w[e]*=.12;else if(s>ref*2+n*2)w[e]*=.5}}
  let pl=0;for(const x of c.air)pl+=x.n;if(pl>400+c.milF*22){delete w.fig;delete w.cas;delete w.bom}
  const W=Object.values(w).reduce((a,b)=>a+b,0)||1;let left=m;for(const l of c.lines)if(!EQ[l.e][5])l.f=0;const E=Object.keys(w).sort((a,b)=>w[b]-w[a]);for(const e of E){const n=Math.min(left,Math.round(m*w[e]/W));if(n>0){A.line(c,e).f=n;left-=n}}if(left>0&&(c.stock.inf||0)<30000)A.line(c,'inf').f+=left;
  let d=c.dockF;for(const l of c.lines)if(EQ[l.e][5])l.f=0;if(d){const nv=c.tag=='GER'?{ss:.6,dd:.25,con:.15}:c.tag=='ENG'||c.tag=='USA'?{con:.3,dd:.4,cl:.2,bb:.1}:{con:.3,dd:.35,ss:.35};for(const e in nv){const n=Math.min(d,Math.ceil(c.dockF*nv[e]));if(n>0){A.line(c,e).f=n;d-=n}}}
  c.lines=c.lines.filter(l=>l.f>0);
}
function aiTemplates(c){const T=k=>c.tpls.find(t=>t.k==k),inf=T('inf'),arm=T('arm'),set=(t,l,s)=>{const a=tst(c,t).cost;t.l=l;t.s=s.filter(x=>c.un[x]);c._t={};const b=tst(c,t).cost;if(b>a)for(const u of units(c.tag))if(u.t==t.id)u.eq*=a/b};
  if(inf&&!inf.l.art&&(c.stock.art||0)>250&&c.milF>12)set(inf,{inf:7,art:2},['eng','sar','rec']);
  if(inf&&inf.l.art&&!inf.s.includes('sat')&&c.un.sat&&(c.stock.at||0)>300)set(inf,inf.l,['eng','sar','rec','sat']);
  if(arm&&!arm.up&&c.un.mtk&&(c.stock.mtk||0)>150){arm.up=1;arm.n='Armoured Division';set(arm,{mtk:5,mot:4},['eng','rec','sar','log'])}}
function aiTrain(c,U){
  const n=U.length,cap=Math.min(Math.round(capAt(c.tag)),Math.round(c.milF*(c.tag=='SOV'?2.6:2.2)+10+(c.tag=='POL'?22:0))),q=c.train.length;if(n+q>=cap||q>=trainMax(c,n))return;const inf=c.tpls.find(t=>t.k=='inf'),arm=c.tpls.find(t=>t.k=='arm');if(!inf)return;const s=tst(c,inf);
  if(mpPool(c)<s.mp/1000*(3+q))return;let k=Math.min(cap-n-q,trainMax(c,n)-q,Math.max(1,Math.floor(((c.stock.inf||0)-(c.need&&c.need.inf||0)*.5)/900)));if(k<=0)return;const as=arm&&tst(c,arm),te=c.un.mtk&&arm&&arm.l.mtk?'mtk':'ltk';
  if(arm&&(c.stock[te]||0)>as.eq[te]*1.2&&U.filter(u=>u.t==arm.id).length<n*(c.tag=='GER'?.16:.1)){A.train(c,arm.id,1);k--}
  if(k>0)A.train(c,inf.id,Math.min(k,6))}
/* fronts */
function aiArmies(c,U){ // border provinces are clustered into theatres; each theatre gets one army
  const t=c.tag,war=Object.keys(c.war).filter(e=>C(e).alive),y=1936+G.day/365.25,fp=[],key={};
  for(let i=0;i<NP;i++){const o=G.P[i].c;if(o!=t&&!(c.atWar&&canPass(t,o)))continue;let e0=null,h0=0;for(const a of SP[i].adj){const e=G.P[a].c;if(e==t||e==o)continue;const h=hostile(t,e);if(h||(o==t&&!canPass(t,e)))if(!e0||h&&!h0||(h==h0&&(C(e).nu||0)>(C(e0).nu||0))){e0=e;h0=h}}if(e0){fp.push(i);key[i]=[e0,h0]}}
  const TH=[],seen=new Set();for(const s of fp){if(seen.has(s))continue;const q=[s],k=key[s],m=[];seen.add(s);while(q.length){const a=q.pop();m.push(a);for(const b of fp)if(!seen.has(b)&&key[b][1]==k[1]&&(k[1]||key[b][0]==k[0])&&(SP[a].adj.includes(b)||k[1]&&dist(SP[a],SP[b])<70)){seen.add(b);q.push(b)}}
    const cnt={};for(const i of m)cnt[key[i][0]]=(cnt[key[i][0]]||0)+1+(C(key[i][0]).nu||0)*.02;const e=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];TH.push({e,h:k[1],ps:m,n:m.length,own:m.filter(i=>G.P[i].c==t).length})}
  let tot=0;const major=MAJORS.includes(t);
  for(const q of TH){const e=q.e,E=C(e);let near=0,cap=0;const sn=new Set();for(const i of q.ps){cap+=clamp((c.supM?c.supM[i]:12)*.8,1,7);for(const a of SP[i].adj)if(q.h?hostile(t,G.P[a].c):G.P[a].c==e)if(!sn.has(a)){sn.add(a);near+=UP[a].length}}q.cap=cap;let w;
    if(q.h){if(!q.own&&!['ENG','USA','FRA','GER','SOV'].includes(t)){q.w=0;continue}w=5+near*1.1+q.n;if(!q.own)w*=t=='ENG'||t=='USA'?1:.4;if(t=='ENG'&&y<1943&&!q.own)q.max=y<1940.6?9:6;if(t=='ENG'&&q.own&&y<1944)w+=9}
    else{w=q.n*.35*(MAJORS.includes(e)?1.5:.6)*(c.nap[e]?.5:1);if(E.ideo==c.ideo)w*=.5;if(allied(t,e))w=0;if(t=='GER'&&e=='SOV')w*=y>1941.1?14:1.5;if(t=='SOV'&&['GER','HUN','ROM','POL'].includes(e))w*=y>1940.8?6:2.2;if(t=='SOV'&&e=='FIN'&&y>1939.7&&y<1940.6)w*=6;if(t=='GER'&&e=='POL')w*=y>1939.3?14:3;if(t=='GER'&&['BEL','HOL','LUX'].includes(e))w*=y>1939.7?14:1;if(t=='POL'&&e=='GER')w*=5;if((t=='FRA'||t=='BEL'||t=='HOL')&&(e=='GER'||e=='BEL'))w*=4;if(t=='FRA'&&e=='BEL'&&c.atWar)w*=2.5;if(t=='ITA'&&e=='FRA')w*=2;if(e=='SWI')w*=.15;if(t=='YUG'&&['GER','ITA'].includes(e))w*=2;if((t=='GER'||t=='ITA')&&(e=='YUG'||e=='GRE'))w*=y>1941.1&&t=='GER'?6:1.6;if(t=='CZE'&&e=='GER')w*=4;if(t=='ENG'&&e=='ITA')w*=2.5;else if(q.ps.every(i=>SP[i].t=='d'))w*=.3}
    q.w=Math.min(w,cap*(q.h?1.5:1));tot+=q.w}
  const sea=war.some(e=>C(e).fleets.some(f=>f.s.dd+f.s.bb>5)),res=sea&&MAJORS.includes(t)?(t=='ENG'||t=='USA'?.35:.1):t=='SOV'?.03:.05,n=U.length;
  if(!c.armies.some(a=>a.k=='res')){const a=mkArmy(c,'Reserve');a.k='res'}const R=c.armies.find(a=>a.k=='res');
  R.front=null;R.line=SP.filter(p=>G.P[p.i].c==t&&(p.i==c.cap||(p.sea.length&&p.vp>=5&&p.core==t))).map(p=>p.i);if(!R.line.length)R.line=[c.cap];
  const want={};want[R.id]=Math.max(tot?1:n,Math.round(n*res));let rem=n-want[R.id];const Q={},taken=new Set([R.id]);
  TH.sort((a,b)=>b.w-a.w);for(const q of TH){if(!q.w)continue;let a=null,bs=0;for(const x of c.armies){if(taken.has(x.id)||!x.line)continue;let k=0;for(const i of x.line)for(const j of q.ps)if(i==j||SP[i].adj.includes(j)){k++;break}if(x.front==q.e)k+=.5;if(k>bs){bs=k;a=x}}
    if(!a)a=mkArmy(c);taken.add(a.id);a.front=q.e;a.line=q.ps;Q[a.id]=q;let k=Math.round(rem*q.w/tot);if(q.h)k=Math.min(k,Math.ceil(q.cap*1.3));if(q.max)k=Math.min(k,q.max);want[a.id]=k}
  const other=c.armies.filter(a=>want[a.id]===undefined);for(const a of other)a.dead=1;c.armies=c.armies.filter(a=>!a.dead);
  const cnt={},ids={};for(const a of c.armies){cnt[a.id]=0;ids[a.id]=a}for(const u of U){if(!ids[u.a])u.a=0;else cnt[u.a]++}
  for(const a of c.armies){let ex=cnt[a.id]-want[a.id];if(ex>1)for(const u of U){if(ex<=0)break;if(u.a==a.id&&!BTL.has(u.p)&&!u.path.length){u.a=0;ex--;cnt[a.id]--}}}
  const free=U.filter(u=>!u.a),cen={};for(const a of c.armies){const q=Q[a.id];let x=SP[c.cap].x,y0=SP[c.cap].y;if(q){x=y0=0;for(const i of q.ps){x+=SP[i].x;y0+=SP[i].y}x/=q.n;y0/=q.n}cen[a.id]={x,y:y0}}
  for(const u of free){let b=null,bv=-1e9;for(const a of c.armies){const g=want[a.id]-cnt[a.id];if(g<=0)continue;const v=Math.min(g,8)*22-dist(SP[u.p],cen[a.id])*.8;if(v>bv){bv=v;b=a}}if(!b)b=R;u.a=b.id;cnt[b.id]++}
  // a side that outproduces its enemies keeps attacking at worse local odds
  let our=0,opp=0;for(const k in G.C){const o=G.C[k];if(!o.alive||!o.atWar)continue;if(k==t||allied(t,k))our+=o.milF;else if(hostile(t,k))opp+=o.milF}
  const edge=mpPool(c)>150&&c.stock.inf>3000?clamp(1.35-.35*our/(opp+1),.55,1):1.1;
  for(const a of c.armies)if(a.front&&hostile(t,a.front)){const q=Q[a.id];let m=0,f=0;if(q){const seen=new Set();for(const i of q.ps)for(const p of SP[i].adj)if(hostile(t,G.P[p].c)&&!seen.has(p)){seen.add(p);for(const u of UP[p])f+=pw(u)}for(const u of U)if(u.a==a.id)m+=pw(u)}const r=m/(f+1);
      const old=G.hist&&['FRA','BEL','HOL','LUX','ENG'].includes(a.front)&&t=='GER'&&G.day<dayOf('1940-05-10')&&a.line.some(i=>SP[i].x<SP[PIX.Berlin].x&&SP[i].y>SP[PIX.Hamburg].y),meek=(t=='FRA'||t=='ENG'||t=='POL'||t=='BEL'||t=='HOL')&&G.day<dayOf('1943-01-01')&&C('GER').alive&&t!='SPR'&&(MAJORS.includes(a.front)||C(a.front).fac=='AXIS');
      a.q=a.atk||edge>=.98?0:Math.min(60,(a.q||0)+1);a.atk=!old&&r>(meek?1.7:a.atk?.62*edge:Math.max(.5,.9*edge-a.q*.012));a.st=r>1.7?2:1;if(t=='SOV'&&G.day<dayOf('1942-11-01')&&r<1.5)a.atk=false;a.r=r;
      const g=SP[C(a.front).cap];a.goal=-1;if(q&&hostile(t,G.P[g.i].c))a.goal=g.i;else if(q){let b=-1,bv=-1e9;for(const p of SP)if(hostile(t,G.P[p.i].c)){const v=p.vp-dist(p,cen[a.id])*.05;if(v>bv){bv=v;b=p.i}}a.goal=b}}
}
function aiAir(c){if(!c.air.length)return;const Z={};if(c.atWar){for(const p of BTL.keys()){const k=SP[p].az,b=BTL.get(p);if(allied(b.a,c.tag)||allied(b.d,c.tag))Z[k]=(Z[k]||0)+(b.a==c.tag||b.d==c.tag?3:1)}for(let i=0;i<NP;i++)if(G.P[i].c==c.tag&&SP[i].adj.some(a=>hostile(c.tag,G.P[a].c)))Z[SP[i].az]=(Z[SP[i].az]||0)+.5}
  const L=Object.keys(Z).sort((a,b)=>Z[b]-Z[a]).map(Number),home=SP[c.cap].az;c.air.forEach((w,i)=>{if(!c.atWar){w.z=-1;return}if(w.t=='bom'){let b=-1,bv=0;for(let k=0;k<AZ.length;k++){if(k!=home&&!AZN[home].includes(k)&&!L.includes(k))continue;let v=0;for(const p of SP)if(p.az==k&&hostile(c.tag,G.P[p.i].c))v+=G.P[p.i].mil+G.P[p.i].civ;if(v>bv){bv=v;b=k}}w.z=b;return}
    if(w.t=='fig'&&i%5==0&&MAJORS.includes(c.tag)){w.z=home;return}w.z=L.length?L[i%Math.min(L.length,3)]:w.t=='fig'?home:-1})}
function aiNavy(c){if(!c.fleets.length)return;if(!c.atWar){c.fleets.forEach(f=>f.z=-1);return}const id=n=>SZ.findIndex(s=>s.n==n),home=SP[c.cap].sea.length?SP[c.cap].sea:PORTS.filter(p=>G.P[p].c==c.tag&&SP[p].core==c.tag).slice(0,3).flatMap(p=>SP[p].sea);
  const plan={ENG:['English Channel','North Sea','Western Mediterranean'],GER:['Western Baltic','Western Baltic','Western Approaches'],ITA:['Ionian Sea','Tyrrhenian Sea','Western Mediterranean'],USA:['Western Approaches','North Atlantic','US East Coast'],FRA:['Western Mediterranean','Bay of Biscay','Tyrrhenian Sea'],SOV:['Gulf of Finland','Black Sea','Central Baltic']}[c.tag];
  c.fleets.forEach((f,i)=>{let n=0;for(const k of SHIPS)n+=f.s[k];if(!n){f.z=-1;return}f.z=plan?id(plan[Math.min(i,2)]):home[i%Math.max(1,home.length)]??-1;if(c.inv!==undefined&&i==0)f.z=c.inv})}
function aiInvade(c,U){ // seaborne landings when there is no land front worth fighting on
  if(!['ENG','USA','GER','ITA'].includes(c.tag))return;const y=1936+G.day/365.25;if((c.tag=='ENG'||c.tag=='USA')&&y<(C('ITA').alive&&hostile(c.tag,'ITA')?1943.3:1944.2))return;if((c.tag=='GER'||c.tag=='ITA'))return;
  if(c.armies.some(a=>a.line&&a.front&&hostile(c.tag,a.front)&&a.line.some(i=>SP[i].x<SP[PIX.Berlin].x&&SP[i].y>SP[PIX.Hamburg].y&&SP[i].y<SP[PIX.Alger].y-30)&&U.filter(u=>u.a==a.id).length>5)){c.inv=undefined;return}
  const idle=U.filter(u=>!u.path.length&&!BTL.has(u.p)&&u.org>40&&u.str>.8&&(!u.a||c.armies.find(a=>a.id==u.a)?.k=='res'));if(idle.length<8)return;
  let b=-1,bv=-1e9;for(const p of SP){if(!p.port||!hostile(c.tag,G.P[p.i].c)||p.core=='SPR')continue;const from=PORTS.filter(q=>G.P[q].c==c.tag&&SP[q].core==c.tag||allied(c.tag,G.P[q].c)&&G.P[q].c=='ENG');if(!from.length)continue;const d=Math.min(...from.map(q=>seaDist(q,p.i)));if(d>520)continue;let e=0;for(const u of UP[p.i])e+=pw(u);const v=-e*.02-d*.02+(p.core=='FRA'?9:p.core=='ITA'?6:0)+p.vp*.2+(seaCtl(c.tag,p.i)>=.5?6:0);if(v>bv){bv=v;b=p.i}}
  if(b<0)return;c.inv=SP[b].sea[0];if(seaCtl(c.tag,b)<.5){aiNavy(c);return}let k=0;for(const u of idle.sort((x,y)=>dist(SP[x.p],SP[b])-dist(SP[y.p],SP[b]))){if(k>=10)break;if(order(u,b))k++}
}
