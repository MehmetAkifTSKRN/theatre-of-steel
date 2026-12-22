'use strict';
/* Simulation core. No DOM in here: the UI reads G (saved state) and calls the actions at the bottom.
   One step = 4 hours; six steps = one day. Countries do their daily work on staggered steps. */
const NP=MAP.prov.length, NS=MAP.seas.length, STEPS=6;
const SP=MAP.prov.map((a,i)=>({i,n:a[0],core:a[1],t:a[2],vp:a[3],x:a[4],y:a[5],rad:a[6],area:a[7],infra:a[8],civ:a[9],mil:a[10],dock:a[11],fort:a[12],port:!!a[13]&&a[17].length>0,res:a[14]||{},cl:a[15]||[],adj:a[16],sea:a[17],sx:a[19],sy:a[20]}));
const SZ=MAP.seas.map((s,i)=>({i,n:s[0],x:s[1],y:s[2],adj:s[3]}));
const PORTS=SP.filter(p=>p.port).map(p=>p.i), PIX=Object.fromEntries(SP.map(p=>[p.n,p.i]));
const AZ=['Berlin','Paris','London','Roma','Beograd','Warszawa','København','Trondheim','Helsinki','Minsk','Moskva','Kiev','Stalingrad','Tbilisi','Sverdlovsk','Madrid','Alger','Tripoli','Cairo','Ankara','Baghdad','Tehran','New York'].map(n=>({n,x:SP[PIX[n]].x,y:SP[PIX[n]].y,i:PIX[n]}));
AZ[4].n='Balkans';AZ[7].n='Norway';AZ[22].n='North America';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
SP.forEach(p=>{let b=1e9;AZ.forEach((z,k)=>{const d=dist(p,z)*(p.core=='USA'&&k!=22?99:1);if(d<b){b=d;p.az=k}})});
const AZN=AZ.map((z,k)=>AZ.map((y,j)=>j).filter(j=>j!=k&&dist(z,AZ[j])<330));
/* sea distance between zones (hops weighted by length) */
const SD=SZ.map((s,i)=>{const d=new Float32Array(NS).fill(1e9);d[i]=0;const q=[i];while(q.length){q.sort((a,b)=>d[a]-d[b]);const a=q.shift();for(const b of SZ[a].adj){const n=d[a]+Math.hypot(SZ[a].x-SZ[b].x,SZ[a].y-SZ[b].y);if(n<d[b]-.01){d[b]=n;q.push(b)}}}return d});
const PIDX=new Int16Array(NP).fill(-1);PORTS.forEach((p,i)=>PIDX[p]=i);const NPO=PORTS.length;
function seaDist0(a,b){let m=1e9;for(const x of SP[a].sea)for(const y of SP[b].sea){const v=SD[x][y];if(v<m)m=v}return m>=1e8?1e9:m+60}
const PSD=new Float32Array(NPO*NPO);for(let i=0;i<NPO;i++)for(let j=0;j<NPO;j++)PSD[i*NPO+j]=seaDist0(PORTS[i],PORTS[j]);
const seaDist=(a,b)=>PIDX[a]>=0&&PIDX[b]>=0?PSD[PIDX[a]*NPO+PIDX[b]]:seaDist0(a,b);
function seaRoute(a,b){let m=1e9,f=0,t=0;for(const x of SP[a].sea)for(const y of SP[b].sea)if(SD[x][y]<m){m=SD[x][y];f=x;t=y}
  const r=[f];let g=0;while(f!=t&&g++<30){let n=-1,bv=1e9;for(const z of SZ[f].adj){const v=SD[z][t]+Math.hypot(SZ[f].x-SZ[z].x,SZ[f].y-SZ[z].y);if(v<bv){bv=v;n=z}}f=n;r.push(f)}return r}

let G=null, UP=[], BTL=new Map(), UI={note(){},event(){},owner(){},over(){}};
const winter=()=>{const m=new Date(START+G.day*DAY).getUTCMonth();return m>10||m<3};
const COLD=new Uint8Array(NP);SP.forEach(p=>{if(p.core=='SOV'&&p.y<SP[PIX.Rostov].y+20||p.core=='FIN')COLD[p.i]=1});
const RND=()=>{G.rng=(G.rng+0x6D2B79F5)|0;let t=Math.imul(G.rng^G.rng>>>15,1|G.rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v, C=t=>G.C[t], alive=()=>Object.values(G.C).filter(c=>c.alive);
const hostile=(a,b)=>!!(a!=b&&G.C[a].war[b]!==undefined);
const allied=(a,b)=>{if(a==b)return true;const x=G.C[a],y=G.C[b];return!!x&&!!y&&((!!x.fac&&x.fac==y.fac)||x.over==b||y.over==a)};
function cobel(a,b){const x=G.C[a].war,y=G.C[b].war;for(const k in x)if(y[k]!==undefined&&MAJORS.includes(k))return true;return false}
const canPass=(a,b)=>allied(a,b)||(!hostile(a,b)&&cobel(a,b));
const note=(kind,txt,p,tag)=>{G.log.unshift({d:G.day,k:kind,t:txt,p});if(G.log.length>120)G.log.pop();UI.note(kind,txt,p,tag)};

/* ---------------- new game ---------------- */
function newGame(player,opts={}){
  G={v:3,day:0,h:0,rng:opts.seed||(Date.now()&0x7fffffff),player,tension:2,hist:opts.hist!==false,diff:opts.diff||1,C:{},P:SP.map(p=>({o:p.core,c:p.core,civ:p.civ,mil:p.mil,dock:p.dock,infra:p.infra,fort:p.fort,ref:0,dmg:0})),U:{},id:1,log:[],evq:[],fired:{}};
  UP=SP.map(()=>[]);BTL=new Map();
  for(const t in NATION)mkCountry(t);
  for(const t in NATION){const c=C(t);if(t=='SPN'){c.alive=false;continue}spawnArmy(c);daily(c,true)}
  G.C.ENG.fac=G.C.FRA.fac='ALLIES';G.C.SOV.fac='COMINTERN';G.C.GER.fac='AXIS';
  if(C(player))C(player).ai=false;
  for(const t in NATION)if(C(t).alive){refresh(C(t));supplyMap(C(t))}
  const p=C(player);if(p){p.armies=[];for(const u of units(player))u.a=0;const v=units(player),k=Math.ceil(v.length/24);for(let i=0;i<k;i++){const a=mkArmy(p);v.slice(i*24,i*24+24).forEach(u=>u.a=a.id)}autoLines(p)}
  for(const c of alive())if(c.ai)aiSetup(c);
  return G;
}
function mkCountry(t){
  const n=NATION[t],cap=MAP.caps[t]!==undefined?MAP.caps[t]:PIX['Burgos'];
  const c=G.C[t]={tag:t,name:n[0],adj:n[1],ideo:n[3],pop:n[4],alive:true,ai:true,stab:n[5],ws:n[6],pp:MAJORS.includes(t)?80:40,pm:{},laws:{con:n[7][0]>20||t=='SOV'?1:0,eco:n[3]=='fas'||n[3]=='com'?1:0,trd:1},adv:[],fac:null,over:null,cap,
    focus:null,done:{},res:[],slots:MAJORS.includes(t)?3:2,tech:{},un:{inf:1,cav:1,mot:MAJORS.includes(t)?1:0,ltk:1,art:1},bonus:{},doc:null,maxT:{},tier:{},stock:{inf:n[7][0]*130+500,sup:n[7][0]*4,art:n[7][0]*6,mot:MAJORS.includes(t)?400:60,ltk:n[7][2]*60,con:({ENG:400,USA:300,FRA:140,ITA:120,GER:60,HOL:90,NOR:120,GRE:60,DEN:50})[t]||12},
    lines:[],build:[],imp:{},tpls:[],train:[],armies:[],air:[],fleets:[],lost:0,used:0,fuel:3000,xp:15,war:{},gua:[],nap:{},rel:{},just:null,cb:{},con:{},cas:0,sur:0,leader:n[8]};
  for(const e in EQ){c.maxT[e]=0;c.tier[e]=0}
  const start={GER:['inf1','tool1','ltk1','at1','sup1','oil1','con1'],ENG:['inf1','tool1','el1','ss1','dd1','sup1'],FRA:['tool1','at1','sup1','ltk1'],ITA:['tool1','sup1','mtn1','cl1'],SOV:['inf1','tool1','ltk1','sup1','oil1'],USA:['inf1','tool1','ind1','con1','el1','oil1','sup1','dd1'],POL:['at1','sup1'],CZE:['inf1','tool1','sup1','ltk1'],SWI:['mtn1'],AUS:['mtn1']}[t]||[];
  for(const k of start)gainTech(c,k,true);
  for(const k in TPL0){if(k=='mar')continue;if(k=='arm'&&!n[7][2]&&!MAJORS.includes(t))continue;if(k=='mtn'&&!n[7][3])continue;const T0=TPL0[k];c.tpls.push({id:G.id++,k,n:T0.n,l:{...T0.l},s:T0.s.filter(s=>c.un[s])})}
  const nv=NAVY0[t],ar=AIR0[t];if(nv){const s={dd:nv[0],cl:nv[1],bb:nv[2],ss:nv[3]};c.fleets.push({id:G.id++,n:'Battle Fleet',s:{dd:Math.round(s.dd*.55),cl:Math.round(s.cl*.6),bb:s.bb,ss:0},z:-1,m:'patrol'},{id:G.id++,n:'Escort Force',s:{dd:s.dd-Math.round(s.dd*.55),cl:s.cl-Math.round(s.cl*.6),bb:0,ss:0},z:-1,m:'escort'},{id:G.id++,n:'Submarine Arm',s:{dd:0,cl:0,bb:0,ss:s.ss},z:-1,m:'raid'})}
  if(ar)ar.forEach((k,i)=>{for(let j=0;j<k;j+=100)c.air.push({id:G.id++,t:PLANES[i],n:100,z:-1})});
  return c;
}
function spawnArmy(c,scale=1){
  const n=NATION[c.tag][7],own=SP.filter(p=>G.P[p.i].c==c.tag),keys=['inf','mob','arm','mtn'];
  const border=own.filter(p=>p.adj.some(a=>G.P[a].c!=c.tag)&&(p.vp||p.t!='d')),big=own.filter(p=>p.vp>=5),spots=[...border,...big,SP[c.cap],SP[c.cap]].filter(p=>c.tag!='ENG'||p.x<900||p.vp>=3);
  keys.forEach((k,i)=>{const tp=c.tpls.find(t=>t.k==k)||c.tpls[0];for(let j=0;j<Math.round(n[i]*scale);j++)mkUnit(c,tp,spots[Math.floor(RND()*spots.length)].i,1)});
}
function mkUnit(c,tp,p,q=1){const u={id:G.id++,c:c.tag,t:tp.id,p,org:0,str:1,eq:q,xp:.1,path:[],pr:0,dig:0,a:0,sup:1,cut:0,plan:0,ret:0,n:0};c.dn=(c.dn||0)+1;u.n=c.dn;G.U[u.id]=u;UP[p].push(u);u.org=tst(c,tp).org;return u}
function killUnit(u){const l=UP[u.p],i=l.indexOf(u);if(i>=0)l.splice(i,1);delete G.U[u.id]}
function place(u,p){const l=UP[u.p],i=l.indexOf(u);if(i>=0)l.splice(i,1);u.p=p;UP[p].push(u)}
const units=t=>{const r=[];for(const k in G.U)if(G.U[k].c==t)r.push(G.U[k]);return r};
const tplOf=u=>{const c=G.C[u.c];return c.tpls.find(t=>t.id==u.t)||c.tpls[0]};
function mkArmy(c,name){const pool=GENERALS[c.tag]||['Novak','Marin','Petrov','Lund','Costa','Berg'],used=c.armies.map(a=>a.gen.n),n=pool.find(x=>!used.includes(x))||('General '+(c.armies.length+1));
  const s=1+Math.floor(RND()*3)+(GENERALS[c.tag]?1:0),a={id:G.id++,n:name||ord(c.armies.length+1)+' Army',gen:{n,s,a:Math.round(s*RND()*1.3)+1,d:Math.round(s*RND()*1.3)+1,x:0},front:null,line:null,goal:-1,atk:false,st:1};c.armies.push(a);return a}
const ord=n=>n+(n%10==1&&n!=11?'st':n%10==2&&n!=12?'nd':n%10==3&&n!=13?'rd':'th');

/* ---------------- stats ---------------- */
function refresh(c){ // modifiers, factories, resources
  const m=c.m={manpower:0,facOut:0,conSpd:0,conMil:0,consumer:0,exp:0,research:0,ppGain:0,stab:0,ws:0,effCap:.5,slots:0,resGain:0,refOut:0,fuel:0,orgMax:0,orgRec:0,infAtk:0,infDef:0,artAtk:0,armAtk:0,armSpd:0,plan:.2,entr:.1,supply:0,airAtk:0,casAtk:0,bomAtk:0,navAtk:0,escort:0,raid:0,amph:0,train:0,divAtk:0,divDef:0};
  const add=o=>{for(const k in o)m[k]=(m[k]||0)+o[k]};
  add(c.pm);for(const k in LAWS)add(LAWS[k][1][c.laws[k]][1]);for(const a of c.adv)add(ADV[a][1]);for(const t in c.tech)if(TECH[t][5].mod)add(TECH[t][5].mod);
  c.atWar=Object.keys(c.war).length>0;c.S=clamp(c.stab+m.stab,0,1);c.W=clamp(c.ws+m.ws+(c.atWar?.15:0),0,1);
  let civ=0,mil=0,dock=0,infra=0,vpc=0,vpt=0,popf=0,ref=0;const R={S:0,A:0,R:0,O:0,T:0,K:0};c.np=0;
  for(let i=0;i<NP;i++){const p=G.P[i],s=SP[i];if(s.core==c.tag||(c.tag=='SPN'&&s.core=='SPR'&&p.o=='SPN')){vpt+=s.vp;if(p.c==c.tag||allied(c.tag,p.c))vpc+=s.vp}
    if(p.c!=c.tag)continue;c.np++;const core=s.core==c.tag||s.cl.includes(c.tag)||(c.tag=='SPN'&&s.core=='SPR')||(c.tag=='GER'&&s.core=='AUS'),k=(core?1:.22)*(1-p.dmg);
    civ+=p.civ*k;mil+=p.mil*k;dock+=p.dock*k;popf+=(core?1:.12)*(s.vp+2);ref+=p.ref*k;for(const r in s.res)R[r]+=s.res[r]*(core?1:.6)*(1-p.dmg*.5)}
  const pup=c.alive?Object.values(G.C).filter(x=>x.alive&&x.over==c.tag):[];for(const x of pup)civ+=(x.civF||0)*.25;
  c.civF=Math.floor(civ);c.milF=Math.floor(mil);c.dockF=Math.floor(dock);c.sur=vpt?1-vpc/vpt:0;
  for(const r in R)R[r]*=1+m.resGain;R.O+=ref*4*(1+m.refOut);R.R+=ref*5*(1+m.refOut);c.prod=R;
  if(c.baseVP===undefined)c.baseVP=popf||1;c.mpMax=c.pop*Math.max(.005,m.manpower)*(popf/c.baseVP);
  const stf=c.S<.5?-(0.5-c.S)*.8:(c.S-.5)*.2;c.out=Math.max(.2,1+m.facOut+stf);
  c.cg=Math.max(0,Math.ceil((c.civF+c.milF)*clamp(m.consumer-(c.S-.5)*.1,.05,.5)));c._t={};
}
const MOBK={mot:1,ltk:1,mtk:1,htk:1};
function tst(c,t){ // template stats with technology and equipment tiers applied
  if(!c._t)c._t={};if(c._t[t.id])return c._t[t.id];const m=c.m||{},T=c.tier,o={w:0,org:0,sa:0,ha:0,def:0,brk:0,spd:99,mp:0,eq:{},arm:0,prc:0,hard:0,sup:0,entr:0,atk:0,loss:0,mtn:0,mar:0,fuel:0,n:0,arty:0};
  let og=0,hp=0;const eq=(e,n)=>o.eq[e]=(o.eq[e]||0)+n;
  for(const k in t.l){const n=t.l[k],b=BN[k];if(!n)continue;const ten=b[14]=='t',ty=b[14],tr=ten?T[k]:ty=='a'?T[k=='atk'?'at':k=='aab'?'aa':'art']:T.inf;
    const at=1+(ty=='i'?(m.infAtk||0)+tr*.25:ty=='a'?(m.artAtk||0)+tr*.3:(m.armAtk||0)+tr*.35),df=1+(ty=='t'?tr*.25:(m.infDef||0)+tr*.2);
    o.n+=n;o.w+=n*b[1];og+=n*b[3];o.sa+=n*b[4]*at;o.ha+=n*b[5]*at;o.def+=n*b[6]*df;o.brk+=n*b[7]*(ty=='i'?1+(m.infAtk||0)+tr*.1:at);o.spd=Math.min(o.spd,b[8]*(ten||k=='mot'?1+(m.armSpd||0):1));o.mp+=n*b[9];for(const e in b[10])eq(e,n*b[10][e]);
    o.arm=Math.max(o.arm,0)+n*b[11]*(1+tr*.3);o.prc=Math.max(o.prc,b[12]*(1+tr*.35));o.hard+=n*b[13];if(k=='mtn')o.mtn+=n;if(k=='mar')o.mar+=n;if(MOBK[k])o.fuel+=n*(ten?1.2:.5);if(k=='art')o.arty+=n;o.sup+=n*({inf:.07,cav:.11,mot:.12,mtn:.08,mar:.08,art:.12,atk:.08,aab:.08,ltk:.2,mtk:.22,htk:.3}[k])}
  if(!o.n){o.spd=4;o.n=1}o.org=og/o.n*(1+(m.orgMax||0));o.arm/=o.n;o.hard/=o.n;o.mtn/=o.n;o.mar/=o.n;
  for(const k of t.s){const s=SUP[k];if(!s)continue;o.mp+=s[1];for(const e in s[2])eq(e,s[2][e]);const f=s[3];if(f.entr)o.entr+=f.entr;if(f.def)o.def*=1+f.def;if(f.atk)o.atk+=f.atk;if(f.spd)o.spd*=1+f.spd;if(f.soft){o.sa+=f.soft*(1+T.art*.3);o.brk+=f.brk;o.def+=f.dfn}if(f.hard){o.ha+=f.hard*(1+T.at*.3);o.prc=Math.max(o.prc,f.prc*(1+T.at*.35))}if(f.loss)o.loss+=f.loss;if(f.sup)o.sup*=1+f.sup;if(f.org)o.org+=f.org}
  o.sup=(o.sup+.2)*(1+(m.supply||0));o.cost=0;for(const e in o.eq)o.cost+=o.eq[e]*EQ[e][1];return c._t[t.id]=o;
}
const pw=u=>{const s=tst(G.C[u.c],tplOf(u));return(s.sa+s.ha*.5+s.def*.35+s.brk*.5)*u.str*(.3+.7*u.eq)*(.25+.75*u.org/s.org)*(.4+.6*u.sup)};
const mpPool=c=>Math.max(0,Math.floor(c.mpMax-c.used-c.lost/1000));

/* ---------------- paths ---------------- */
const HQ=[];function hpush(d,n){let i=HQ.length;HQ.push([d,n]);while(i){const p=(i-1)>>1;if(HQ[p][0]<=d)break;HQ[i]=HQ[p];i=p}HQ[i]=[d,n]}
function hpop(){const r=HQ[0],l=HQ.pop();if(HQ.length){let i=0;const n=HQ.length;for(;;){let k=2*i+1;if(k>=n)break;if(k+1<n&&HQ[k+1][0]<HQ[k][0])k++;if(HQ[k][0]>=l[0])break;HQ[i]=HQ[k];i=k}HQ[i]=l}return r}
const legCost=(a,b)=>dist(SP[a],SP[b])/(TERR[SP[b].t][2]*(.7+.08*G.P[b].infra));
const _d=new Float64Array(NP),_f=new Int16Array(NP);
function search(tag,from,to,hos){ // Dijkstra over land and friendly ports
  _d.fill(1e9);_f.fill(-1);HQ.length=0;_d[from]=0;hpush(0,from);
  while(HQ.length){const[d,a]=hpop();if(d>_d[a]+1e-6)continue;if(a==to)return true;const enA=hostile(tag,G.P[a].c);
    for(const b of SP[a].adj){const cb=G.P[b].c,h=hostile(tag,cb);if(h?!hos&&b!=to:!canPass(tag,cb))continue;let w=legCost(a,b);if(h)w*=UP[b].length&&b!=to?6:1.6;const v=d+w;if(v<_d[b]){_d[b]=v;_f[b]=a;hpush(v,b)}}
    if(SP[a].port&&!enA)for(let k=0,o=PIDX[a]*NPO;k<NPO;k++){const b=PORTS[k],v=d+110+PSD[o+k]*.6;if(v>=_d[b]||!canPass(tag,G.P[b].c))continue;if(v<_d[b]){_d[b]=v;_f[b]=a;hpush(v,b)}}}
  return to<0;
}
function path(tag,from,to){if(from==to)return[];if(!search(tag,from,to,true))return null;const r=[];let k=to;while(k!=from){r.push(k);k=_f[k];if(k<0)return null}return r.reverse()}
function order(u,to){const c=u.c;if(u.ret)return false;if(to==u.p){u.path=[];u.pr=0;return true}const o=G.P[to].c;
  let r=(hostile(c,o)||canPass(c,o))?path(c,u.p,to):null;
  if(!r&&hostile(c,o)&&SP[to].sea.length)r=invasion(c,u.p,to);if(!r)return false;if(u.path[0]!=r[0])u.pr=0;u.path=r;return true}
function invasion(tag,from,to){ // march to a port, then land on a hostile coast
  let best=null,bv=1e9;search(tag,from,-1,false);const dd=Float64Array.from(_d);for(const p of PORTS)if(dd[p]<1e8&&canPass(tag,G.P[p].c)){const v=dd[p]+seaDist(p,to)*.6;if(v<bv){bv=v;best=p}}
  if(best===null||bv>1e8)return null;if(seaCtl(tag,to)<.5)return null;const r=best==from?[]:path(tag,from,best);return r?[...r,to]:null}
function seaCtl(tag,prov){let b=0;for(const z of SP[prov].sea){const v=zoneCtl(tag,z);if(v>b)b=v}return b}
function zoneCtl(tag,z){let f=0,e=0;for(const t in G.C){const c=G.C[t];if(!c.alive)continue;const h=hostile(tag,t),a=allied(tag,t);if(!h&&!a)continue;for(const l of c.fleets)if(l.z==z&&l.m!='raid'){const w=flP(c,l);h?e+=w:f+=w}}return e==0?(f>0?1:.5):f/(f+e)}
const flP=(c,l)=>{let s=0;for(const k of SHIPS)s+=l.s[k]*SHIPP[k]*(1+c.tier[k]*.25);return s*(1+(c.m?c.m.navAtk:0))};

/* ---------------- one step: movement and battles ---------------- */
function step(){
  const atk=new Map();
  for(const id in G.U){const u=G.U[id];if(!u.path.length)continue;const to=u.path[0],land=SP[u.p].adj.includes(to),cto=G.P[to].c,h=hostile(u.c,cto);
    if(!h&&!canPass(u.c,cto)&&!u.ret){u.path=[];u.pr=0;continue}
    const c=G.C[u.c],s=tst(c,tplOf(u));
    if(!land){ // sea leg
      if(h&&u.pr==0&&seaCtl(u.c,to)<.5){u.path=[];continue}
      const T=Math.max(6,seaDist(u.p,to)/22)+(h?12:0);u.pr+=1/T;
      if(u.pr>.1&&u.pr<.95&&RND()<.05){const w=1-zoneCtl(u.c,SP[to].sea[0]);if(w>.5&&RND()<w-.4){const l=.12*w;hurt(u,l);c.stock.con=Math.max(0,c.stock.con-3)}}
      if(u.pr<1)continue;
    }
    const foes=h?UP[to].filter(x=>!x.ret&&hostile(u.c,x.c)):0;
    if(h&&foes.length&&!u.ret){if(u.org<s.org*.1){u.path=[];u.pr=0;continue}let b=atk.get(to);if(!b)atk.set(to,b=[]);b.push(u);if(land)u.pr=Math.min(u.pr,.6);else u.pr=1;continue}
    if(land){const fuel=s.fuel&&c.fuel<=0?.4:1;u.pr+=s.spd*4/2.7*fuel*(.5+.5*u.sup)*(h?.42:1)*(s.mtn>.5&&SP[to].t=='m'?1.4:1)/legCost(u.p,to);if(s.fuel)c.fuel-=s.fuel*.12}
    if(u.pr>=1){u.pr=0;u.path.shift();u.dig=0;const was=u.p;place(u,to);if(h&&hostile(u.c,G.P[to].c)){capture(to,u.c);if(!land)u.org=Math.min(u.org,s.org*.6)}if(u.ret){if(!u.path.length)u.ret=0}
      if(u.ret==0&&UP[to].some(x=>x.ret&&hostile(x.c,u.c)))for(const x of UP[to].slice())if(x.ret&&hostile(x.c,u.c)&&!x.path.length)overrun(x)}
  }
  for(const k of [...BTL.keys()])if(!atk.has(k))BTL.delete(k);
  for(const[p,a]of atk)battle(p,a);
  const i=G.h;let k=0;for(const t in G.C){if(k++%STEPS==i&&G.C[t].alive)daily(G.C[t])}
  if(++G.h>=STEPS){G.h=0;G.day++;world()}
}
function hurt(u,f){f*=1+tst(G.C[u.c],tplOf(u)).loss;const m=tst(G.C[u.c],tplOf(u)).mp*Math.min(f,u.str);u.str-=f;u.eq=Math.max(0,u.eq-f*.9);G.C[u.c].cas+=m;G.C[u.c].lost+=m;if(u.str<=.06){killUnit(u);return true}return false}
function overrun(u){const c=G.C[u.c],m=tst(c,tplOf(u)).mp*u.str;c.cas+=m;c.lost+=m;if(u.c==G.player)note('bad',ord(u.n)+' '+tplOf(u).n+' was destroyed near '+SP[u.p].n,u.p);killUnit(u)}
function gen(u){if(!u.a)return null;const a=G.C[u.c].armies.find(x=>x.id==u.a);return a?a.gen:null}
function battle(p,A){
  const S=SP[p],P=G.P[p],D=UP[p].filter(u=>!u.ret&&A.some(a=>hostile(a.c,u.c)));if(!D.length)return;
  let b=BTL.get(p);if(!b)BTL.set(p,b={n:0,r:.5,a:A[0].c,d:D[0].c});b.n++;
  const dirs=new Set(A.map(u=>u.p)).size,W=70+35*(dirs-1),pick=L=>{L.sort((x,y)=>y.org-x.org);let w=0;const r=[];for(const u of L){const s=tst(G.C[u.c],tplOf(u));if(w&&w+s.w>W*1.12)continue;w+=s.w;r.push(u);if(w>=W)break}return r};
  const FA=pick(A),FD=pick(D),tm=TERR[S.t][1];
  let as=0,ah=0,abr=0,aA=0,aP=0,aH=0,ds=0,dh=0,dd=0,dA=0,dP=0,dH=0;
  const cold=COLD[p]&&winter()&&NATION[A[0].c]&&!['SOV','FIN','SWE','NOR'].includes(A[0].c)?.62:1;const airA=airFx(FA[0].c,D[0].c,S.az),airD=-airA.sup;
  for(const u of FA){const c=G.C[u.c],s=tst(c,tplOf(u)),g=gen(u),sea=!S.adj.includes(u.p);let tt=tm;if(S.t=='m'||S.t=='h')tt+=s.mtn*.3;
    const f=u.str*(.3+.7*u.eq)*(.4+.6*u.sup)*(1+u.xp*.3)*(1+(g?g.a*.03+g.s*.02:0))*(1+u.plan)*(1+s.atk+c.m.divAtk)*Math.max(.25,1+tt-P.fort*.13)*(sea?Math.min(1,.4+c.m.amph+s.mar*.35):1)*(s.fuel&&c.fuel<=0?.6:1)*(1+Math.min(0,airA.sup)*.25)*(c.ai?1:1/G.diff);
    as+=s.sa*f*cold;ah+=s.ha*f*cold;abr+=s.brk*f;aA+=s.arm;aP=Math.max(aP,s.prc);aH+=s.hard;if(s.fuel)c.fuel-=s.fuel*.15}
  for(const u of FD){const c=G.C[u.c],s=tst(c,tplOf(u)),g=gen(u);const f=u.str*(.3+.7*u.eq)*(.4+.6*u.sup)*(1+u.xp*.3)*(1+(g?g.d*.03+g.s*.02:0))*(1+u.dig)*(1+s.atk*.5+c.m.divDef)*(1+Math.min(0,airD)*.3)*(u.path.length&&G.P[u.path[0]].c!=u.c?.85:1)*(c.ai?1:1/G.diff);
    ds+=s.sa*f;dh+=s.ha*f;dd+=s.def*f;dA+=s.arm;dP=Math.max(dP,s.prc);dH+=s.hard}
  aA/=FA.length;dA/=FD.length;aH/=FA.length;dH/=FD.length;
  let hitD=hits(as*(1-dH)+ah*dH,dd)+airA.cas*(1+.0),hitA=hits(ds*(1-aH)+dh*aH,abr);
  if(aA>8&&aA>dP){hitA*=.6;hitD*=1.25}if(dA>8&&dA>aP){hitD*=.6;hitA*=1.15}
  const r1=.8+RND()*.4,r2=.8+RND()*.4,K=.2;b.r=b.r*.7+.3*(hitD*orgS(FA)/(hitD*orgS(FA)+hitA*orgS(FD)+1e-6));b.fa=FA.length;b.fd=FD.length;b.ta=A.length;b.td=D.length;
  let lost=dmg(FD,hitD*r1*K),l2=dmg(FA,hitA*r2*K);
  for(const u of FA){u.plan=Math.max(0,u.plan-.012);u.xp=Math.min(1,u.xp+.0008);G.C[u.c].xp=Math.min(500,G.C[u.c].xp+.012);const g=gen(u);if(g){g.x+=.004;if(g.x>1.5*g.s&&g.s<9){g.x=0;g.s++;RND()<.5?g.a++:g.d++}}}
  for(const u of FD){u.xp=Math.min(1,u.xp+.0008);G.C[u.c].xp=Math.min(500,G.C[u.c].xp+.008)}
  addCon(D[0].c,A[0].c,lost*4);addCon(A[0].c,D[0].c,l2*4);
  for(const u of D)if(G.U[u.id]&&u.org<=1.5)retreat(u,A[0].c);
  for(const u of A)if(G.U[u.id]&&u.org<tst(G.C[u.c],tplOf(u)).org*.12){u.path=[];u.pr=0}
  const left=UP[p].some(u=>!u.ret&&hostile(A[0].c,u.c));
  if(!left){const pl=G.player;if(b.n>5&&(A.some(u=>u.c==pl)||D.some(u=>u.c==pl)))note(A.some(u=>u.c==pl)?'good':'bad',(A.some(u=>u.c==pl)?'Victory at ':'Defeat at ')+S.n,p);BTL.delete(p);for(const u of A)if(G.U[u.id])u.pr=Math.max(u.pr,.45)}
}
const orgS=L=>{let s=0;for(const u of L)s+=u.org;return s};
const hits=(a,d)=>.1*Math.min(a,d)+.4*Math.max(0,a-d);
function dmg(L,h){let t=0;const per=h/L.length;for(const u of L){const m=tst(G.C[u.c],tplOf(u)).org,o=Math.min(u.org,per);u.org-=o;const sl=per/m*.105;t+=sl;hurt(u,sl)}return t}
function retreat(u,by){let best=-1,bv=-1e9;for(const a of SP[u.p].adj){const c=G.P[a].c;if(!canPass(u.c,c)||hostile(u.c,c))continue;if(UP[a].some(x=>!x.ret&&hostile(u.c,x.c)))continue;const v=(BTL.has(a)?-60:0)-UP[a].length*2+(G.P[a].o==u.c?8:0)-SP[a].adj.filter(k=>hostile(u.c,G.P[k].c)).length*9;if(v>bv){bv=v;best=a}}
  if(best<0&&SP[u.p].port&&seaCtl(u.c,u.p)>.55){for(const q of PORTS)if(G.P[q].c==u.c&&seaDist(u.p,q)<420&&q!=u.p){best=q;hurt(u,.3);break}if(!G.U[u.id])return}
  if(best<0){overrun(u);return}u.path=[best];u.pr=0;u.ret=1;u.dig=0;u.org=Math.max(u.org,2)}
function evacuate(p){ // Soviet plants are loaded on trains and rebuilt behind the Volga
  const P=G.P[p],L=SP.filter(s=>s.x>SP[PIX.Saratov].x&&s.i!==p&&G.P[s.i].c=='SOV'&&s.t!='m');if(!L.length)return;const m=Math.floor(P.mil*.6),v=Math.floor(P.civ*.4);P.mil-=m;P.civ-=v;for(let k=0;k<m+v;k++){const q=G.P[L[Math.floor(RND()*L.length)].i];k<m?q.mil++:q.civ++;q.dmg=Math.min(.7,q.dmg+.1)}}
function capture(p,tag){const P=G.P[p],was=P.c;let t=tag;const ow=P.o;if(ow!=tag&&!hostile(tag,ow)&&G.C[ow].alive&&canPass(tag,ow))t=ow;else if(!hostile(tag,SP[p].core)&&SP[p].core!=tag&&G.C[SP[p].core].alive&&allied(tag,SP[p].core))t=SP[p].core;
  if(was=='SOV'&&P.o=='SOV'&&P.mil+P.civ>1)evacuate(p);P.c=t;P.dmg=Math.min(.7,P.dmg+.15);if(P.fort)P.fort=Math.max(0,P.fort-1);addCon(was,tag,SP[p].vp*.5+.5);UI.owner(p);G.C[was].dirty=G.C[t].dirty=1;
  if(SP[p].vp>=10&&(allied(tag,G.player)||allied(was,G.player)))note(allied(tag,G.player)?'good':'bad',SP[p].n+' taken by '+C(tag).name,p);
  refreshSur(C(was))}
function refreshSur(c){let a=0,b=0;for(let i=0;i<NP;i++)if(SP[i].core==c.tag||(c.tag=='SPN'&&SP[i].core=='SPR'&&G.P[i].o=='SPN')){b+=SP[i].vp;if(G.P[i].c==c.tag||allied(c.tag,G.P[i].c))a+=SP[i].vp}c.sur=b?1-a/b:0;c.capAt=clamp(.42+.5*c.W+({SOV:.12,ENG:.15,FRA:-.16,GER:.1,USA:.1}[c.tag]||0),.3,.97);if(c.alive&&(c.sur>=c.capAt||(!b&&!SP.some(p=>G.P[p.i].c==c.tag))))c.fall=1}
const addCon=(victim,by,v)=>{const k=G.C[victim].con;k[by]=(k[by]||0)+v};

/* ---------------- daily country work ---------------- */
function daily(c,init){
  refresh(c);if(init){c.fuelMax=20000;return}
  const m=c.m;c.pp=Math.min(999,c.pp+(2+(c.S-.5)*1)*(1+m.ppGain)-(c.focus?1:0));
  if(c.atWar)c.stab=clamp(c.stab-.0002-c.sur*.0006,.05,1);else if(c.stab<.5)c.stab+=.0002;
  if(c.sur>.1&&c.atWar)c.ws=clamp(c.ws-.0002,.05,1);
  if(c.focus){c.focus.d++;const f=focusTree(c)[c.focus.id];if(!f)c.focus=null;else if(c.focus.d>=f[3]){const id=c.focus.id;c.focus=null;c.done[id]=1;if(c.tag==G.player)note('focus','National focus complete: '+f[0]);applyFx(c,f[5]);if(!c.alive)return}}
  for(const r of c.res){const t=TECH[r.id];r.p+=techSpeed(c,r.id,r.b);if(r.p>=techDays(r.id)){gainTech(c,r.id);r.done=1;if(c.tag==G.player)note('tech','Research complete: '+t[0])}}c.res=c.res.filter(r=>!r.done);
  if(c.just&&++c.just.d>=c.just.t){c.cb[c.just.k]=1;if(c.tag==G.player)note('good','War goal against '+C(c.just.k).name+' is ready');c.just=null}
  trade(c);construct(c);produce(c);const U=units(c.tag);training(c,U);
  if((G.day+c.np)%3==0||c.dirty){supplyMap(c);c.dirty=0}
  c.used=0;const need={};let wantE=0;
  for(const u of U){const tp=tplOf(u),s=tst(c,tp);c.used+=s.mp*u.str/1000;const p=u.p,ft=c.supM?c.supM[p]:20;
    let nd=0;for(const x of UP[p])if(canPass(c.tag,x.c))nd+=tst(G.C[x.c],tplOf(x)).sup;u.sup=ft<=0?0:clamp(ft/nd,.1,1);
    if(ft<=0){u.cut++;if(u.cut>4){u.org*=.93;if(hurt(u,.018))continue}}else u.cut=0;if(u.sup<.3&&ft>0&&c.atWar&&hurt(u,.002))continue;
    const fighting=(u.path.length&&BTL.has(u.path[0]))||BTL.has(p);
    if(!fighting){u.org=Math.min(s.org,u.org+s.org*(.085+m.orgRec)*(.2+.8*u.sup)*(u.path.length?.5:1));if(!u.path.length)u.dig=Math.min(m.entr+s.entr,u.dig+.015);
      const a=u.a&&c.armies.find(x=>x.id==u.a);if(a&&a.front&&!u.path.length&&!a.atk)u.plan=Math.min(m.plan,u.plan+.012);else if(!a||!a.front)u.plan=Math.max(0,u.plan-.01)}
    if(u.sup>.3){if(u.str<1){const d=Math.min(1-u.str,fighting?.008:.03),mp=d*s.mp/1000;if(mpPool(c)>mp){u.str+=d;c.used+=mp}}
      if(COLD[p]&&u.org>5&&!['SOV','FIN','SWE','NOR'].includes(c.tag)&&winter()){u.org*=.985;if(hurt(u,.0012))continue}
      if(u.eq<1){const d=Math.min(1-u.eq,fighting?.01:.05);let g=0;for(const e in s.eq){const n=s.eq[e]*d,got=Math.min(n,Math.max(0,c.stock[e]||0));c.stock[e]=(c.stock[e]||0)-got;g+=got*EQ[e][1]/s.cost;need[e]=(need[e]||0)+(1-u.eq)*s.eq[e]}u.eq=Math.min(1,u.eq+g)}}
  }
  c.need=need;c.nu=U.length;
  c.fuelMax=20000+c.civF*300;c.fuel=clamp(c.fuel+((c.oilLeft||0)*14+30+c.civF*1.5)*(1+m.fuel),0,c.fuelMax);
  for(const w of c.air)if(w.z>=0){c.fuel-=w.n*.06}
  for(const a of c.armies)if(a.front||a.line)runArmy(c,a,U);
  if(c.ai)aiDaily(c,U);
  if(c.fall&&c.alive)capitulate(c);
}
const focusTree=c=>FOCUS[c.tag]||F_GENERIC;
const techDays=id=>TECH[id][1]=='doc'?110:125;
function techSpeed(c,id,b){const yr=1936+G.day/365.25,a=Math.max(0,TECH[id][2]-yr);return(1+c.m.research)*(b?1.6:1)/(1+a*1.6)}
function gainTech(c,id,free){c.tech[id]=1;const f=TECH[id][5];if(f.eq)for(const e in f.eq)c.maxT[e]=Math.max(c.maxT[e],f.eq[e]);if(f.un)for(const u of f.un)c.un[u]=1;if(f.doc)c.doc=f.doc;if(free&&f.eq)for(const e in f.eq)c.tier[e]=f.eq[e]*.6;
  if(id=='mar1')c.tpls.push({id:G.id++,k:'mar',n:'Marine Division',l:{mar:6},s:['eng','sar'].filter(s=>c.un[s])});if(id=='mtn1'&&!c.tpls.some(t=>t.k=='mtn'))c.tpls.push({id:G.id++,k:'mtn',n:'Mountain Division',l:{mtn:6},s:[]});c._t={}}
const canTech=(c,id)=>!c.tech[id]&&TECH[id][4].every(p=>c.tech[p])&&!c.res.some(r=>r.id==id)&&!(TECH[id][5].doc&&c.doc&&c.doc!=TECH[id][5].doc)&&!(TECH[id][5].doc&&c.res.some(r=>TECH[r.id][5].doc&&TECH[r.id][5].doc!=TECH[id][5].doc));
function research(c,id){if(!canTech(c,id)||c.res.length>=c.slots)return false;const k=TECH[id][1],b=c.bonus[k]>0;if(b)c.bonus[k]--;c.res.push({id,p:0,b});return true}
function trade(c){ // buy with civilian factories, sell what the trade law puts on the market
  const h=c.have={},ex=c.m.exp;c.expU=c.expU||{};let paid=0;for(const r in RES)h[r]=c.prod[r]*(1-ex);c.exF=0;
  for(const r in c.imp){let n=c.imp[r];if(!n)continue;while(n>0&&paid<c.civF-c.cg){let best=null,bv=0;for(const t in G.C){const s=G.C[t];if(!s.alive||t==c.tag||hostile(t,c.tag)||!s.prod)continue;const av=s.prod[r]*s.m.exp-((s.sold||{})[r]||0);if(av<4)continue;const v=Math.min(av,8)*(allied(t,c.tag)?3:1)*(1+(c.rel[t]||0)/100)*(blocked(c,t)?.0:1);if(v>bv){bv=v;best=s}}
      if(!best)break;best.sold=best.sold||{};best.sold[r]=(best.sold[r]||0)+8;best.exN=(best.exN||0)+1;h[r]+=8*(c.convEff===undefined?1:c.convEff);paid++;n--}}
  c.paid=paid;c.exGain=Math.min(c.exN||0,40);c.exN=0;c.sold={};
}
function blocked(c,t){return (c.tag=='GER'||c.tag=='ITA')&&t=='USA'&&hostile(c.tag,'ENG')}
const RESN=(c)=>{const n={S:0,A:0,R:0,O:0,T:0,K:0};for(const l of c.lines)for(const r in EQ[l.e][2])n[r]+=EQ[l.e][2][r]*l.f;return n};
const LEVEL={infra:5,fort:8};
function slotsLeft(c,p){const P=G.P[p],s=SP[p],q=c.build.filter(b=>b.p==p&&(b.t=='civ'||b.t=='mil'||b.t=='dock'||b.t=='ref')).length;return Math.floor((3+s.vp*.42+(s.core=='USA'?14:0)+(s.civ+s.mil+s.dock)*.5)*(1+c.m.slots))-P.civ-P.mil-P.dock-P.ref-q}
function canBuild(c,t,p){const P=G.P[p];if(P.c!=c.tag||P.o!=c.tag)return false;if(LEVEL[t])return P[t]+c.build.filter(b=>b.p==p&&b.t==t).length<LEVEL[t];if(t=='dock'&&!SP[p].port)return false;if(t=='ref'&&!c.un.ref)return false;return slotsLeft(c,p)>0}
function construct(c){let f=Math.max(0,c.civF-c.cg-(c.paid||0)+(c.exGain||0));c.freeCiv=f;c.busy=0;for(const b of c.build){if(f<=0)break;const n=Math.min(15,f);f-=n;c.busy+=n;b.n=n;const P=G.P[b.p];b.left-=n*5*(1+c.m.conSpd+(b.t=='mil'?c.m.conMil:0))*(1+P.infra*.1)*(1+(c.S-.5)*.2);if(b.left<=0){b.done=1;if(P.c==c.tag){P[b.t]++;if(c.tag==G.player)note('build',BLD[b.t][0]+' completed in '+SP[b.p].n,b.p)}}}
  c.build=c.build.filter(b=>!b.done&&G.P[b.p].c==c.tag)}
function produce(c){
  let mil=c.milF,dk=c.dockF;const H=c.have||{},N={};let need=RESN(c);
  for(const l of c.lines){const d=EQ[l.e][5];if(d){l.a=Math.min(l.f,dk);dk-=l.a}else{l.a=Math.min(l.f,mil);mil-=l.a}for(const r in EQ[l.e][2])N[r]=(N[r]||0)+EQ[l.e][2][r]*l.a}
  c.freeMil=mil;c.freeDock=dk;c.short={};for(const r in N)c.short[r]=N[r]>H[r]?Math.max(0,1-H[r]/N[r]):0;
  c.oilLeft=(H.O||0);const cap=c.m.effCap;
  for(const l of c.lines){const e=EQ[l.e],d=e[5];if(!l.a)continue;let sh=0;for(const r in e[2])sh=Math.max(sh,c.short[r]||0);l.sh=sh;if(d)l.eff=1;else l.eff=Math.min(cap,l.eff+(cap-l.eff)*.014+.0008);
    const o=l.a*(d?2.5:4.5)*l.eff*c.out*(1-sh*.75);l.o=o/e[1];l.pr=(l.pr||0)+l.o;const n=Math.floor(l.pr);if(n>0){l.pr-=n;gainEq(c,l.e,n)}}
}
function gainEq(c,e,n){const mx=c.maxT[e];if(SHIPS.includes(e)){const f=(e=='ss'?c.fleets.find(f=>f.m=='raid'):e=='bb'?c.fleets.find(f=>f.m=='patrol'):c.fleets[(G.day%2)])||c.fleets[0]||(c.fleets.push({id:G.id++,n:'1st Fleet',s:{dd:0,cl:0,bb:0,ss:0},z:-1,m:'patrol'}),c.fleets[0]);f.s[e]+=n;c.tier[e]+=(mx-c.tier[e])*Math.min(1,n*.04);return}
  c.stock[e]=(c.stock[e]||0)+n;let fielded=1;if(!PLANES.includes(e)&&e!='con'){fielded=(c.nu||10)*({inf:900,art:40,sup:25,at:20,aa:20,mot:30,ltk:20,mtk:20,htk:20}[e]||20)}else fielded=300;if(c.tier[e]<mx)c.tier[e]+=(mx-c.tier[e])*Math.min(1,n/(fielded*.7+c.stock[e]*.3));
  if(PLANES.includes(e)){const w=c.air.find(w=>w.t==e&&w.n<100);if(w){const k=Math.min(100-w.n,c.stock[e]);w.n+=k;c.stock[e]-=k}if(c.stock[e]>=100){c.stock[e]-=100;c.air.push({id:G.id++,t:e,n:100,z:-1})}}}
function training(c,U){const lim=trainMax(c,U.length);let i=0;for(const t of c.train){if(i++>=lim)break;const tp=c.tpls.find(x=>x.id==t.t);if(!tp){t.done=1;continue}const s=tst(c,tp);
    if(t.eq<1){let g=0;const d=Math.min(1-t.eq,.05);for(const e in s.eq){const n=s.eq[e]*d,got=Math.min(n,Math.max(0,c.stock[e]||0));c.stock[e]=(c.stock[e]||0)-got;g+=got*EQ[e][1]/s.cost}t.eq=Math.min(1,t.eq+g)}
    if(t.mp<1){const d=Math.min(1-t.mp,.05),mp=d*s.mp/1000;if(mpPool(c)>mp){t.mp+=d;c.used+=mp}}
    t.d++;if(t.d>=trainDays(c)&&t.eq>=.8&&t.mp>=.99){const p=deploySpot(c,t.p);if(p>=0){const u=mkUnit(c,tp,p,t.eq);u.a=t.a||0;t.done=1;if(c.tag==G.player)note('army','New division deployed in '+SP[p].n+': '+ord(u.n)+' '+tp.n,p)}}}
  const rep=c.train.filter(t=>t.done&&t.rep);c.train=c.train.filter(t=>!t.done);for(const t of rep)c.train.push({t:t.t,d:0,eq:0,mp:0,p:t.p,a:t.a,rep:1})}
const trainDays=c=>Math.round(100*(1+c.m.train)*(c.atWar?.8:1)),trainMax=(c,n)=>Math.max(3,Math.round((n===undefined?c.nu||0:n)*.12)+Math.floor(c.milF/12));
function deploySpot(c,p){if(p>=0&&G.P[p]&&G.P[p].c==c.tag&&!BTL.has(p))return p;if(G.P[c.cap].c==c.tag)return c.cap;let b=-1,v=-1;for(const s of SP)if(G.P[s.i].c==c.tag&&s.vp>v){v=s.vp;b=s.i}return b}
function supplyMap(c){ // reach of the supply network, 0 = cut off
  const S=c.supM||(c.supM=new Float32Array(NP));_d.fill(1e9);HQ.length=0;const src=[];if(G.P[c.cap].c==c.tag||canPass(c.tag,G.P[c.cap].c))src.push(c.cap);for(const t in G.C){const o=G.C[t];if(t!=c.tag&&o.alive&&allied(t,c.tag)&&G.P[o.cap].c==t)src.push(o.cap)}
  if(!src.length){let b=-1;for(const s of SP)if(G.P[s.i].c==c.tag&&(b<0||s.vp>SP[b].vp))b=s.i;if(b>=0)src.push(b)}
  for(const s of src){_d[s]=s==c.cap?0:2;hpush(_d[s],s)}const ce=c.convEff===undefined?1:c.convEff;
  while(HQ.length){const[d,a]=hpop();if(d>_d[a]+1e-6)continue;for(const b of SP[a].adj){if(!canPass(c.tag,G.P[b].c))continue;const v=d+(1.55-.2*G.P[b].infra)/Math.max(.6,TERR[SP[b].t][2]);if(v<_d[b]){_d[b]=v;hpush(v,b)}}
    if(SP[a].port)for(let k=0,o=PIDX[a]*NPO;k<NPO;k++){const b=PORTS[k],v=d+3+PSD[o+k]/260+(1-ce)*6;if(v>=_d[b]||!canPass(c.tag,G.P[b].c))continue;if(v<_d[b]){_d[b]=v;hpush(v,b)}}}
  for(let i=0;i<NP;i++)S[i]=_d[i]>=1e8?0:Math.max(1.2,(13+4.5*G.P[i].infra-1.15*_d[i])*(SP[i].t=='d'?.55:1));
}

/* ---------------- front-line orders (player armies and AI armies share this) ---------------- */
function frontProvs(tag,E,line){const r=[],own=[];for(let i=0;i<NP;i++){const c=G.P[i].c;if(c!=tag&&!canPass(tag,c))continue;let k=0;for(const a of SP[i].adj)if(E.includes(G.P[a].c)){k=1;break}if(k){r.push(i);if(c==tag)own.push(i)}}
  return r}
function runArmy(c,a,U){
  const mine=U.filter(u=>u.a==a.id&&G.U[u.id]);if(!mine.length)return;
  if(a.line&&!a.front){spread(c,mine.filter(u=>!u.path.length&&!u.ret),a.line.filter(p=>canPass(c.tag,G.P[p].c)),p=>1+SP[p].vp*.03,mine);return}
  let E=[a.front];if(hostile(c.tag,a.front)){for(const t in c.war)if(G.C[t].alive&&t!=a.front&&allied(t,a.front))E.push(t)}
  let F=frontProvs(c.tag,E);if(a.line)F=F.filter(p=>a.line.includes(p)||a.line.some(q=>dist(SP[p],SP[q])<95));if(!F.length){return}
  const eS={};for(const p of F){let s=0;for(const q of SP[p].adj)if(E.includes(G.P[q].c))for(const u of UP[q])if(!u.ret)s+=pw(u)/120;eS[p]=s}
  const own=F.filter(p=>G.P[p].c==c.tag),set=own.length>=F.length*.35?own:F;
  spread(c,mine.filter(u=>!u.path.length&&!u.ret),set,p=>1+Math.min(6,eS[p]*.5)+SP[p].vp*.02,mine);
  if(!a.atk||!E.some(t=>hostile(c.tag,t)))return;
  const thr=[1.75,1.2,.85][a.st],goal=SP[a.goal>=0?a.goal:G.C[a.front].cap],cand=new Map();
  for(const u of mine){if(u.path.length||u.ret||BTL.has(u.p))continue;const s=tst(c,tplOf(u));if(u.org<s.org*.62||u.sup<.3||u.str<.45)continue;for(const q of SP[u.p].adj)if(hostile(c.tag,G.P[q].c)){let l=cand.get(q);if(!l)cand.set(q,l=[]);l.push(u)}}
  const L=[];for(const[q,l]of cand){let e=0;for(const u of UP[q])if(!u.ret&&hostile(c.tag,u.c))e+=pw(u)*(1+u.dig);e*=1/Math.max(.35,1+TERR[SP[q].t][1]*.8-G.P[q].fort*.12);let f=0;for(const u of l)f+=pw(u);const r=e?f/e:9;if(r<thr)continue;const adv=(dist(SP[l[0].p],goal)-dist(SP[q],goal))/60;L.push([adv*1.2+Math.min(r,4)*.5+SP[q].vp*.05+(e?0:1.2)+(BTL.has(q)?1:0),q,l,e])}
  L.sort((x,y)=>y[0]-x[0]);const usedU=new Set(),left={};for(const u of mine)if(!u.path.length)left[u.p]=(left[u.p]||0)+1;
  for(const[v,q,l,e]of L){if(v<-.8)continue;let f=0;l.sort((x,y)=>pw(y)-pw(x));for(const u of l){if(usedU.has(u.id))continue;if(f>e*Math.max(thr*1.5,1.6)&&f>0)break;const danger=eS[u.p]>.4;if(left[u.p]<=1&&danger&&!(e==0&&eS[u.p]<1.2))continue;usedU.add(u.id);left[u.p]--;u.path=[q];u.pr=0;f+=pw(u)}}
}
function spread(c,free,set,wf,mine){ // even out divisions along a set of provinces
  if(!set.length||!free.length)return;const w=set.map(wf),W=w.reduce((a,b)=>a+b,0),n=mine.length,have={},ix={};set.forEach((p,i)=>{ix[p]=i;have[p]=0});for(const u of mine){const p=u.path.length?u.path[u.path.length-1]:u.p;if(have[p]!==undefined)have[p]++}
  const want=set.map((p,i)=>Math.max(n>=set.length?1:0,n*w[i]/W));
  const mv=free.filter(u=>ix[u.p]===undefined||have[u.p]>want[ix[u.p]]+.99);let k=0;
  for(const u of mv){if(k>14)break;if(ix[u.p]!==undefined&&have[u.p]<=want[ix[u.p]]+.99)continue;let b=-1,bv=1e9;for(let i=0;i<set.length;i++){const p=set[i],gap=want[i]-have[p];if(gap<=.4&&!(ix[u.p]===undefined&&gap>-.6))continue;const v=dist(SP[u.p],SP[p])-gap*70;if(v<bv){bv=v;b=p}}
    if(b<0||b==u.p)continue;const o=u.p;if(moveSafe(u,b)){k++;have[b]++;if(have[o]!==undefined)have[o]--}}
}
function moveSafe(u,to){if(!search(u.c,u.p,to,false))return false;const r=[];let k=to;while(k!=u.p){r.push(k);k=_f[k];if(k<0)return false}u.path=r.reverse();u.pr=0;return true}
function autoLines(c){ // starting suggestion: cover the most dangerous borders
  const nb={};for(const p of SP)if(G.P[p.i].c==c.tag)for(const a of p.adj){const t=G.P[a].c;if(t!=c.tag&&!allied(c.tag,t))nb[t]=(nb[t]||0)+1}
  const l=Object.keys(nb).sort((a,b)=>threat(c,b)*nb[b]-threat(c,a)*nb[a]);c.armies.forEach((a,i)=>{if(l.length)a.front=l[i%l.length]})}
const armyP=t=>{let s=0;for(const k in G.U)if(G.U[k].c==t)s+=pw(G.U[k]);return s};
function threat(c,t){const d=G.C[t];return(d.nu||20)*(d.ideo==c.ideo?.6:1)*(MAJORS.includes(t)?2:1)}

/* ---------------- daily world work: air, sea, tension, history ---------------- */
const AS={}; // air superiority cache: zone|tag
function airFx(a,d,z){const k=z+a,s=AS[k];return s?{sup:s.sup,cas:s.cas}:{sup:0,cas:0}}
function world(){
  for(const k in AS)delete AS[k];const Z={},A=alive();
  for(const c of A)for(const w of c.air)if(w.z>=0&&w.n>0){(Z[w.z]=Z[w.z]||{})[c.tag]=Z[w.z][c.tag]||{fig:0,cas:0,bom:0,w:[]};const q=Z[w.z][c.tag];q[w.t]+=w.n*(1+c.tier[w.t]*.35)*(1+c.m.airAtk)*(c.fuel<=0?.4:1);q.w.push(w)}
  for(const z in Z){for(const c of A){let f=0,e=0,cs=0,ef=0;for(const t in Z[z]){const q=Z[z][t];if(allied(c.tag,t)){f+=q.fig;cs+=q.cas*(1+G.C[t].m.casAtk)}else if(hostile(c.tag,t)){e+=q.fig;ef+=q.fig}}if(f+e+cs==0)continue;const s=(f-e)/(f+e+60);AS[z+c.tag]={sup:s,cas:cs*.07*clamp(.6+s*.5,.1,1)}}
    for(const t in Z[z]){const c=G.C[t],q=Z[z][t];let e=0,f=0,en=[];for(const o in Z[z]){if(hostile(t,o)){e+=Z[z][o].fig;en.push(o)}else if(allied(t,o))f+=Z[z][o].fig}
      if(e>0){const l=Math.min(.02,.007*e/(f+40));for(const w of q.w){w.n-=w.n*l*(w.t=='fig'?1:.8)*(.6+RND()*.8)}}
      if(q.bom>0){const tg=SP.filter(p=>p.az==z&&hostile(t,G.P[p.i].c)&&(G.P[p.i].mil+G.P[p.i].civ+G.P[p.i].dock)>0);if(tg.length){const s=(AS[z+t]||{sup:0}).sup;const p=tg[Math.floor(RND()*tg.length)];G.P[p.i].dmg=Math.min(.8,G.P[p.i].dmg+q.bom*.0004*(1+c.m.bomAtk)*clamp(.6+s*.4,.2,1))}}}}
  for(const c of A){for(const w of c.air)if(w.n<100&&c.stock[w.t]>0){const k=Math.min(8,100-w.n,c.stock[w.t]);w.n+=k;c.stock[w.t]-=k}}
  for(const P of G.P)if(P.dmg>0)P.dmg=Math.max(0,P.dmg-.004);
  navy(A);
  G.tension=clamp(G.tension-.004,0,100);
  for(const c of A)if(c.war)for(const t in c.war)if(!G.C[t].alive)delete c.war[t];
  history();if(G.day%30==15)for(const c of A)if(c.nap)for(const t in c.nap)if(c.nap[t]<G.day){delete c.nap[t]}
}
function navy(A){
  const Z={};for(const c of A)for(const f of c.fleets){let n=0;for(const k of SHIPS)n+=f.s[k];if(!n)continue;if(f.z>=0){(Z[f.z]=Z[f.z]||[]).push([c,f]);c.fuel-=n*.6}}
  for(const z in Z){const L=Z[z];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const[a,f]=L[i],[b,g]=L[j];if(!hostile(a.tag,b.tag))continue;const raid=f.m=='raid'||g.m=='raid';if(RND()>(raid?.12:.16))continue;const pa=flP(a,f),pb=flP(b,g);if(!pa||!pb)continue;
      const la=sink(f,Math.min(.35,.05*pb/pa*(raid&&f.m=='raid'?1.3:1))),lb=sink(g,Math.min(.35,.05*pa/pb*(raid&&g.m=='raid'?1.3:1)));if((la.bb||lb.bb||la.cl+lb.cl>2)&&(allied(a.tag,G.player)||allied(b.tag,G.player)))note('navy','Naval battle in the '+SZ[z].n+': '+a.adj+' losses '+shipStr(la)+'; '+b.adj+' losses '+shipStr(lb))}}
  for(const c of A){let raid=0,esc=0;if(c.atWar)for(const t in c.war){const e=G.C[t];if(!e||!e.alive)continue;for(const f of e.fleets)if(f.z>=0&&f.m=='raid')raid+=(f.s.ss*1.2+f.s.cl*2+f.s.dd*.5)*(1+e.tier.ss*.3)*(1+e.m.raid)*(MAP.seas[f.z][0]=='Black Sea'?.2:1)}for(const f of c.fleets)if(f.z>=0||f.m=='escort')esc+=(f.m=='escort'?1.6:.35)*(f.s.dd+f.s.cl*1.4)*(1+c.tier.dd*.3);esc*=1+c.m.escort;const isl=c.tag=='ENG'||c.tag=='USA'?1:.5;c.convEff=raid?clamp(1-raid/(raid+esc*2.2+30)*isl,.25,1):1;if(raid)c.stock.con=Math.max(0,(c.stock.con||0)-raid*.004);if((c.stock.con||0)<10&&isl==1&&c.atWar)c.convEff*=.6}
}
const shipStr=l=>SHIPS.filter(k=>l[k]).map(k=>l[k]+' '+EQ[k][0].toLowerCase()+(l[k]>1?'s':'')).join(', ')||'none';
function sink(f,r){const o={dd:0,cl:0,bb:0,ss:0};for(const k of SHIPS){let n=f.s[k]*r*(k=='bb'?.6:1),i=Math.floor(n);if(RND()<n-i)i++;i=Math.min(i,f.s[k]);f.s[k]-=i;o[k]=i}return o}

/* ---------------- diplomacy ---------------- */
function declareWar(a,b,quiet){const A=C(a),B=C(b);if(!A||!B||!A.alive||!B.alive||hostile(a,b)||a==b)return;if(allied(a,b)){if(A.fac&&FACTIONS[A.fac][1]==a)leaveFac(B);else leaveFac(A)}
  A.war[b]=G.day;B.war[a]=G.day;delete A.nap[b];delete B.nap[a];A.con[b]=0;B.con[a]=0;G.tension=Math.min(100,G.tension+(MAJORS.includes(b)?9:4));A.dirty=B.dirty=1;refresh(A);refresh(B);B.ws=clamp(B.ws+.15,0,1);
  if(!quiet)note('war',A.name+' declares war on '+B.name,B.cap,a);
  for(const t in G.C){const c=G.C[t];if(!c.alive||t==a||t==b)continue;
    const helpB=(c.fac&&c.fac==B.fac&&c.fac!=A.fac)||c.over==b||c.gua.includes(b)&&t!=a&&!allied(t,a),helpA=(c.fac&&c.fac==A.fac&&c.fac!=B.fac)||c.over==a;
    if(helpB&&!hostile(t,a)){c.gua=c.gua.filter(x=>x!=b);if(c.fac&&!B.fac&&!B.over)joinFac(B,c.fac,true);joinWar(t,a)}
    else if(helpA&&!hostile(t,b)){if(t==G.player&&!c.over)G.evq.push({t:'Call to arms',x:A.name+' has gone to war with '+B.name+' and asks you to join.',o:[['Join the war',[['war',b]]],['Stay out and leave the faction',[['leave']]]]});else joinWar(t,b)}}
  if(!B.fac&&!B.over)for(const f in FACTIONS){const l=FACTIONS[f][1];if(hostile(l,a)&&C(l).alive&&C(l).fac==f&&!hostile(l,b)&&B.ideo!='com'){joinFac(B,f,true);break}}
}
function joinWar(t,e){if(t==e||hostile(t,e)||!C(t).alive||!C(e).alive)return;if(allied(t,e))return;C(t).war[e]=G.day;C(e).war[t]=G.day;C(t).dirty=1;refresh(C(t));refresh(C(e));note('war',C(t).name+' enters the war against '+C(e).name,C(t).cap,t)}
function joinFac(c,f,quiet){if(c.fac==f)return;c.fac=f;c.dirty=1;note('dip',c.name+' joins '+FACTIONS[f][0],c.cap,c.tag);const l=C(FACTIONS[f][1]);for(const e in l.war)if(!allied(c.tag,e))joinWar(c.tag,e);for(const e in c.war)if(!allied(l.tag,e)&&!hostile(l.tag,e)&&C(e).alive){for(const t in G.C)if(G.C[t].alive&&G.C[t].fac==f&&t!=c.tag)joinWar(t,e)}}
function leaveFac(c){c.fac=null;c.dirty=1}
function makePeace(a,b){delete C(a).war[b];delete C(b).war[a];for(const k in G.U){const u=G.U[k];if(u.c==a||u.c==b){if(!canPass(u.c,G.P[u.p].c)&&G.P[u.p].c!=u.c)sendHome(u)}}}
function sendHome(u){const c=C(u.c);let b=-1,v=1e9;for(const s of SP)if(G.P[s.i].c==u.c){const d=dist(s,SP[u.p]);if(d<v){v=d;b=s.i}}if(b<0)killUnit(u);else{place(u,b);u.path=[];u.pr=0;u.ret=0}}
function setOwner(p,t){const P=G.P[p];P.o=P.c=t;UI.owner(p);C(t).dirty=1;C(t).build=C(t).build}
function capitulate(c){
  c.fall=0;const foes=Object.keys(c.war).filter(t=>C(t).alive);if(!foes.length){c.fall=0;return}
  let top=foes[0],bv=-1;for(const t of foes){let v=c.con[t]||0;for(const p of SP)if(G.P[p.i].c==t&&p.core==c.tag)v+=p.vp;if(v>bv){bv=v;top=t}}
  if(C(top).over&&hostile(C(top).over,c.tag))top=C(top).over;
  note('war',c.name+' has capitulated',c.cap,c.tag);G.tension=Math.min(100,G.tension+3);
  if(c.tag==G.player){UI.over(c,top)}
  if(top==G.player){G.evq.push({t:'Peace conference: '+c.name,x:c.name+' has surrendered. As the leading victor you decide its fate.',peace:c.tag,o:[['Annex the territory we hold',[['settle',c.tag,'annex']]],['Install a puppet government',[['settle',c.tag,'puppet']]],['Take only what we claim',[['settle',c.tag,'claims']]],['Restore free governments',[['settle',c.tag,'free']]]]});c.pend=1;return}
  const T=C(top),id=T.ideo;settle(c.tag,top,id=='dem'?'free':id=='com'?(G.day<dayOf('1941-06-01')?'claims':'puppet'):id=='fas'?'annex':'claims')}
function disband(c){for(const u of units(c.tag))killUnit(u);c.train=[];c.air=[];c.fleets.forEach(f=>{for(const k in f.s)f.s[k]=0;f.z=-1});c.armies=[];c.used=0}
function endWars(c){for(const t in c.war)delete C(t).war[c.tag];c.war={};for(const t in G.C)G.C[t].gua=G.C[t].gua.filter(x=>x!=c.tag)}
function settle(tag,top,mode){
  const c=C(tag),foes=Object.keys(c.war),fac=c.fac&&FACTIONS[c.fac][1],pact=c.tag=='POL'&&top=='GER'&&C('GER').nap.SOV!==undefined&&C('SOV').alive;c.pend=0;
  const lead=fac&&fac!=tag&&C(fac).alive&&Object.keys(C(fac).war).length?fac:null;const mineAll=SP.filter(p=>G.P[p.i].c==tag||G.P[p.i].o==tag).map(p=>p.i);disband(c);
  const revive=new Set();
  for(const i of mineAll){const P=G.P[i],s=SP[i],hold=P.c;
    if(P.o!=tag&&P.o!=hold&&C(P.o).alive&&hold==tag){setOwner(i,P.o);continue} // occupied land goes home
    const by=hold!=tag?hold:null,B=by?C(by):null;let w=by||top;
    if(!by&&lead&&mode!='claims'&&mode!='puppet'&&(s.core==tag)&&s.x>0&&!SP[i].adj.some(a=>foes.includes(G.P[a].c))&&seaOnly(i,tag,foes)){setOwner(i,lead);continue}
    if(pact&&s.cl.includes('SOV')){setOwner(i,'SOV');continue}
    const claim=foes.find(f=>C(f).alive&&s.cl.includes(f)&&(C(f).fac==C(top).fac||f==top));
    if(mode=='annex')setOwner(i,claim||w);
    else if(mode=='claims'){if(claim)setOwner(i,claim);else setOwner(i,tag)}
    else if(mode=='puppet'){if(claim&&claim!=tag)setOwner(i,claim);else if(s.core!=tag&&!C(s.core).alive&&s.core!=w){revive.add(s.core);setOwner(i,s.core)}else if(s.core!=tag&&C(s.core).alive)setOwner(i,s.core);else setOwner(i,tag)}
    else{ // free: every nation gets its land back
      if(s.core!=tag){if(!C(s.core).alive&&s.core!='SPN')revive.add(s.core);setOwner(i,s.core)}else setOwner(i,tag)}}
  endWars(c);c.con={};
  for(const r of revive){const x=C(r);x.alive=true;x.ai=r!=G.player;x.war={};x.fac=C(top).fac;x.over=mode=='puppet'?top:null;x.ideo=C(top).ideo;x.sur=0;x.fall=0;x.baseVP=undefined;x.lost=0;x.build=[];note('dip',x.name+' is restored',x.cap,r);refresh(x);if(x.fac)for(const e in C(top).war)if(!allied(r,e))joinWar(r,e)}
  if(!SP.some(p=>G.P[p.i].c==tag)){c.alive=false;c.fac=null}
  else{refresh(c);if(G.P[c.cap].c!=tag){let b=-1;for(const s of SP)if(G.P[s.i].c==tag&&(b<0||s.vp>SP[b].vp))b=s.i;c.cap=b}c.ws=.2;c.sur=0;if(mode=='puppet'||mode=='free'){c.ideo=C(top).ideo;c.over=mode=='puppet'?top:null;c.fac=C(top).fac;if(c.fac)for(const e in C(top).war)if(!allied(tag,e))joinWar(tag,e)}else c.fac=null;c.lost=0;c.focus=null;c.baseVP=undefined;c.dirty=1}
  for(const k in G.U){const u=G.U[k],o=G.P[u.p].c;if(o!=u.c&&!canPass(u.c,o)&&!hostile(u.c,o))sendHome(u);else if(u.path.length&&!hostile(u.c,G.P[u.path[0]].c)&&!canPass(u.c,G.P[u.path[0]].c)){u.path=[];u.pr=0;u.ret=0}}
  for(const x of alive()){x.dirty=1;for(const a of x.armies)if(a.front&&!C(a.front).alive){a.front=null;a.goal=-1}}
  if(mode=='annex'&&tag=='FRA'&&top=='GER')note('dip','French overseas territories rally to London');UI.owner(-1);
  if(tag==G.player&&c.alive)c.ai=false;
}
function seaOnly(i,tag,foes){const st=[i],sn=new Set(st);while(st.length){const a=st.pop();for(const b of SP[a].adj){const c=G.P[b].c;if(foes.includes(c)&&SP[b].core==tag)return false;if(!sn.has(b)&&c==tag){sn.add(b);st.push(b)}}}return true}
function annex(tag,by){const c=C(tag);if(!c.alive)return;for(const u of units(tag))killUnit(u);for(const p of SP)if(G.P[p.i].o==tag)setOwner(p.i,by);const B=C(by);for(const e in c.stock)B.stock[e]=(B.stock[e]||0)+c.stock[e]*.6;endWars(c);c.alive=false;c.fac=null;B.dirty=1;G.tension+=2;note('dip',C(by).name+' annexes '+c.name,c.cap,by);for(const k in G.U)if(!canPass(G.U[k].c,G.P[G.U[k].p].c)&&!hostile(G.U[k].c,G.P[G.U[k].p].c))sendHome(G.U[k]);for(const x of alive())for(const a of x.armies)if(a.front==tag)a.front=null;UI.owner(-1)}

/* commands used by focuses, events and buttons: always plain arrays, so events can be saved */
function exec(c,k){const[n,a,b]=k;switch(n){
  case'war':if(C(a).alive&&!allied(c.tag,a))declareWar(c.tag,a);break;
  case'leave':leaveFac(c);break;
  case'joinfac':{const l=C(a);if(l.alive&&l.fac&&!c.fac)joinFac(c,l.fac);break}
  case'join':{const l=C(a);if(l.alive&&l.fac&&!c.fac&&!hostile(c.tag,a))joinFac(c,l.fac);break}
  case'invite':{const t=C(a);if(!t.alive||t.fac||t.over||hostile(c.tag,a))break;if(a==G.player)G.evq.push({t:'An invitation to '+FACTIONS[c.fac][0],x:c.name+' invites us to join the alliance. Its wars would become ours.',o:[['Accept',[['joinfac',c.tag]]],['Decline',[]]]});else if(t.ideo!='dem'&&t.ideo!='com')joinFac(t,c.fac);break}
  case'guarantee':if(C(a).alive&&!allied(c.tag,a)&&!c.gua.includes(a)){c.gua.push(a);note('dip',c.name+' guarantees '+C(a).name,C(a).cap,c.tag)}break;
  case'pact':if(C(a).alive&&!hostile(c.tag,a)){c.nap[a]=C(a).nap[c.tag]=G.day+900;note('dip',c.name+' and '+C(a).name+' sign a non-aggression pact',C(a).cap,c.tag)}break;
  case'anschluss':{const t=C('AUS');if(!t.alive)break;if('AUS'==G.player)G.evq.push({t:'The Anschluss',x:'Berlin demands that Austria joins the Reich. German divisions wait at the border.',o:[['We will fight',[['defy',c.tag]]],['Yield to Berlin (game over)',[['yield',c.tag]]]]});else annex('AUS',c.tag);break}
  case'defy':declareWar(a,c.tag);break;case'yield':annex(c.tag,a);UI.over(c,a);break;
  case'demand':{const t=C(a),by=C(b);if(!t.alive||hostile(a,b))break;const L=SP.filter(p=>G.P[p.i].o==a&&p.cl.includes(b));if(!L.length)break;const all=SP.filter(p=>G.P[p.i].o==a).length==L.length;
    if(a==G.player)G.evq.push({t:by.name+' makes demands',x:by.name+' demands '+(all?'our submission':L.slice(0,4).map(p=>p.n).join(', ')+(L.length>4?' and '+(L.length-4)+' more':''))+'. Refusal means war.',o:[['Refuse',[['defy',b]]],['Give in',[['cede',a,b]]]]});
    else{const yes={CZE:.95,LIT:1,EST:.97,LAT:.97,ROM:1,POL:0,FIN:.02}[a];if(RND()<(yes===undefined?(armyP(a)<armyP(b)*.35?.6:.1):yes))exec(c,['cede',a,b]);else{note('dip',t.name+' rejects the demands of '+by.name,t.cap,a);if(b==G.player){by.cb[a]=1;G.evq.push({t:t.name+' refuses',x:'Our demands were rejected. We now hold a war goal against '+t.name+'.',o:[['Declare war now',[['war',a]]],['Wait',[]]]})}else declareWar(b,a)}}break}
  case'cede':{const L=SP.filter(p=>G.P[p.i].o==a&&p.cl.includes(b));if(SP.filter(p=>G.P[p.i].o==a).length==L.length){annex(a,b);if(a==G.player)UI.over(C(a),b);break}for(const p of L){setOwner(p.i,b)}for(const u of units(a))if(!canPass(a,G.P[u.p].c))sendHome(u);G.tension+=2;C(a).baseVP=undefined;note('dip',C(a).name+' cedes territory to '+C(b).name,L[0].i,b);break}
  case'breakup':{const t=C('CZE');if(!t.alive)break;if('CZE'==G.player){G.evq.push({t:'The end of Czechoslovakia?',x:'Germany demands a protectorate over our country.',o:[['Fight',[['defy',c.tag]]],['Accept (game over)',[['yield',c.tag]]]]});break}if(hostile(c.tag,'CZE'))break;if(C('HUN').alive&&!allied('HUN','CZE'))for(const p of SP)if(G.P[p.i].o=='CZE'&&p.cl.includes('HUN'))setOwner(p.i,'HUN');annex('CZE',c.tag);break}
  case'settle':settle(a,c.tag,b);break;
  case'urals':for(const n of['Sverdlovsk','Magnitogorsk','Perm','Kazan','Kuibyshev'])if(G.P[PIX[n]].o==c.tag){G.P[PIX[n]].civ++;G.P[PIX[n]].mil++}break;
  case'fort':for(const p of SP)if(G.P[p.i].c==c.tag&&p.adj.some(q=>G.P[q].c==a))G.P[p.i].fort=Math.min(8,G.P[p.i].fort+b);break;
  case'oil':SP[PIX[a]].res.O=(SP[PIX[a]].res.O||0)+b;G.xr=(G.xr||[]).concat([[a,b]]);break;
  case'ref':for(let i=0;i<a;i++){const p=bestSpot(c);if(p>=0)G.P[p].ref++}break;
}}
function bestSpot(c,port){let b=-1,v=-1;for(const p of SP)if(G.P[p.i].c==c.tag&&G.P[p.i].o==c.tag&&(!port||p.port)){const s=slotsLeft(c,p.i)+G.P[p.i].infra*.8+(p.core==c.tag?6:0)-(p.adj.some(a=>G.P[a].c!=c.tag)?3:0)+RND()*2;if(s>v){v=s;b=p.i}}return b}
function applyFx(c,f){if(f.pp)c.pp+=f.pp;if(f.stab)c.stab=clamp(c.stab+f.stab,0,1);if(f.ws)c.ws=clamp(c.ws+f.ws,0,1);if(f.xp)c.xp+=f.xp;if(f.mpw)c.pop+=f.mpw/Math.max(.01,c.m.manpower)*.5;if(f.slot)c.slots+=f.slot;if(f.tension)G.tension=Math.min(100,G.tension+f.tension);
  for(const k of['civ','mil','dock'])for(let i=0;i<(f[k]||0);i++){const p=bestSpot(c,k=='dock');if(p>=0)G.P[p][k]++}for(let i=0;i<(f.infra||0);i++){const l=SP.filter(p=>G.P[p.i].o==c.tag&&G.P[p.i].infra<5);if(l.length)G.P[l[Math.floor(RND()*l.length)].i].infra++}
  if(f.mod)for(const k in f.mod)c.pm[k]=(c.pm[k]||0)+f.mod[k];if(f.bonus)for(const k in f.bonus)c.bonus[k]=(c.bonus[k]||0)+f.bonus[k];if(f.stock)for(const e in f.stock)SHIPS.includes(e)||PLANES.includes(e)?gainEq(c,e,f.stock[e]):c.stock[e]=(c.stock[e]||0)+f.stock[e];
  if(f.cmd)for(const k of f.cmd)exec(c,k);if(c.alive)refresh(c)}
function focusState(c,id){const f=focusTree(c)[id],o=f[6]||{};if(c.done[id])return'done';if(c.focus&&c.focus.id==id)return'now';if((o.x||[]).some(x=>c.done[x]))return'no';if(!f[4].every(p=>Array.isArray(p)?p.some(q=>c.done[q]):c.done[p]))return'lock';if(o.date&&G.day<dayOf(o.date))return'date';return'ok'}
function history(){ // scripted history for AI countries; every entry checks that it still makes sense
  const on=(id,date,fn)=>{if(!G.fired[id]&&G.day>=dayOf(date)){G.fired[id]=1;fn()}},ai=t=>C(t).alive&&C(t).ai;
  on('scw','1936-07-17',civilWar);if(!G.hist)return;
  on('hun','1940-11-20',()=>{for(const t of['HUN','ROM'])if(ai(t)&&!C(t).fac&&C('GER').alive&&C('GER').fac&&C('GER').done.danz)joinFac(C(t),'AXIS')});
  on('bul','1941-03-01',()=>{if(ai('BUL')&&!C('BUL').fac&&C('GER').alive&&C('GER').done.danz)joinFac(C('BUL'),'AXIS')});
  on('fin','1941-06-26',()=>{if(ai('FIN')&&!C('FIN').fac&&C('GER').alive&&hostile('GER','SOV'))joinFac(C('FIN'),'AXIS')});
  on('irq','1941-08-25',()=>{});
}
function civilWar(){const s=C('SPR');if(!s.alive||s.atWar)return;const nat=['Sevilla','Cádiz','Cáceres','Salamanca','Valladolid','Burgos','Pamplona','La Coruña','Zaragoza','Tetuán','Palma','Badajoz','Oviedo'];const n=C('SPN');n.alive=true;n.cap=PIX.Burgos;n.ai=true;
  for(const k of nat){const i=PIX[k];if(G.P[i].o=='SPR')setOwner(i,'SPN')}for(const u of units('SPR'))if(G.P[u.p].c=='SPN')sendHome(u);refresh(n);n.baseVP=undefined;s.baseVP=undefined;refresh(n);refresh(s);spawnArmy(n);n.stock.inf+=4000;n.stock.art+=100;n.pm.divAtk=-.1;s.pm.divAtk=-.5;s.pm.divDef=-.1;s.pm.orgRec=n.pm.orgRec=-.05;daily(n,true);spawnArmy(n,.9);
  s.stab=.3;declareWar('SPN','SPR',true);for(const t of['SPN','SPR']){refresh(C(t));if(C(t).ai)aiSetup(C(t))}G.tension+=4;note('war','Civil war breaks out in Spain',PIX.Madrid,'SPN')}

/* ---------------- player and AI actions ---------------- */
const A={
  focus(c,id){if(focusState(c,id)!='ok')return false;c.focus={id,d:0};return true},
  law(c,k,i){const L=LAWS[k][1][i];if(i==c.laws[k]||c.pp<100||(L[2]&&!L[2]({ws:c.W,ideo:c.ideo,atWar:c.atWar,sur:c.sur})))return false;c.pp-=100;c.laws[k]=i;refresh(c);return true},
  adv(c,k){if(c.adv.includes(k)||c.pp<120||c.adv.length>=5)return false;c.pp-=120;c.adv.push(k);refresh(c);return true},
  fire(c,k){c.adv=c.adv.filter(x=>x!=k);refresh(c)},
  build(c,t,p){if(!canBuild(c,t,p))return false;c.build.push({t,p,left:BLD[t][1]});return true},
  line(c,e){let l=c.lines.find(l=>l.e==e);if(!l){l={e,f:0,eff:.1,pr:0,a:0,o:0};c.lines.push(l)}return l},
  train(c,t,n,p,a,rep){for(let i=0;i<n;i++)c.train.push({t,d:0,eq:0,mp:0,p:p===undefined?-1:p,a:a||0,rep:rep?1:0})},
  justify(c,t){if(c.just||c.pp<50||hostile(c.tag,t)||allied(c.tag,t))return false;if(c.ideo=='dem'&&G.tension<30)return false;c.pp-=50;const cl=SP.some(p=>G.P[p.i].o==t&&(p.cl.includes(c.tag)||p.core==c.tag));c.just={k:t,d:0,t:cl?25:MAJORS.includes(t)?110:65};G.tension=Math.min(100,G.tension+1.5);return true},
  improve(c,t){if(c.pp<15)return false;c.pp-=15;c.rel[t]=Math.min(100,(c.rel[t]||0)+12);C(t).rel[c.tag]=Math.min(100,(C(t).rel[c.tag]||0)+12);return true},
  nap(c,t){const o=C(t);if(c.pp<25||hostile(c.tag,t)||c.nap[t])return false;c.pp-=25;const v=(o.rel[c.tag]||0)+(o.ideo==c.ideo?20:0)+(armyP(c.tag)>armyP(t)?20:0);if(v<25)return'refused';c.nap[t]=o.nap[c.tag]=G.day+730;return true},
  invite(c,t){const o=C(t);if(!c.fac||o.fac||c.pp<30)return false;c.pp-=30;const v=(o.rel[c.tag]||0)+(o.ideo==c.ideo?30:-15)+G.tension*.4+(o.atWar?30:0);if(v<45)return'refused';joinFac(o,c.fac);return true},
  joinf(c,t){const o=C(t);if(!o.fac||c.fac||c.pp<30)return false;c.pp-=30;const v=(o.rel[c.tag]||0)+(o.ideo==c.ideo?40:-10)+(o.atWar?25:0);if(v<25)return'refused';joinFac(c,o.fac);return true},
  guarantee(c,t){if(c.pp<25||c.gua.includes(t))return false;c.pp-=25;c.gua.push(t);return true},
  lend(c,t){let n=0;for(const e of['inf','art','sup','mot','ltk']){const k=Math.floor((c.stock[e]||0)*.15);c.stock[e]-=k;C(t).stock[e]=(C(t).stock[e]||0)+k;n+=k}c.rel[t]=C(t).rel[c.tag]=Math.min(100,(C(t).rel[c.tag]||0)+10);return n},
  declare(c,t){if(!c.cb[t]||c.nap[t]>G.day)return false;delete c.cb[t];declareWar(c.tag,t);return true},
};
function saveStr(){return JSON.stringify(G,(k,v)=>k=='_t'||k=='supM'?undefined:v)}
function loadStr(s){const g=JSON.parse(s);if(!g||g.v!=3)throw Error('This save is from another version.');G=g;UP=SP.map(()=>[]);BTL=new Map();for(const[a,b]of G.xr||[])if(!SP[PIX[a]].xr){SP[PIX[a]].res.O=(SP[PIX[a]].res.O||0)+b;SP[PIX[a]].xr=1}for(const k in G.U)UP[G.U[k].p].push(G.U[k]);for(const t in G.C){const c=G.C[t];if(c.alive){refresh(c);supplyMap(c)}}return G}
