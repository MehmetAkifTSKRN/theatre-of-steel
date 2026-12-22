/* Finds text with no Turkish translation. Load src/index.html, paste this into the console, then for example:
   langTest('GER','1939-10-10',20000)  -> untranslated phrases, dialogs seen and sample messages */
window.langTest=(tag,date,ms,choice=0)=>{
  const evs=new Set(),logs=new Map(),t=performance.now(),modal=$('modal'),skip=new Set([...SP.map(p=>p.n),...Object.values(GENERALS).flat(),'Novak','Marin','Petrov','Lund','Costa','Berg','Theatre of Steel','Franklin D','Roosevelt',...Object.values(LANGS),...Object.values(NATION).map(n=>n[8]),'I','II','III','IV','V']);
  const screens=()=>{const c=me(),show=()=>hud(true);S.ed=S.dip=null;for(const k in PAN){S.panel=k;show()}
    S.panel='pol';S.tab.pol='foc';for(const f in focusTree(c)){S.foc=f;show()}S.tab.pol='gov';
    S.panel='res';for(const k in CATS){S.tab.res=k;for(const x in TECH)if(TECH[x][1]==k){S.tsel=x;show()}}
    S.panel='dip';for(const x of alive())if(x.tag!=c.tag){S.dip=x.tag;show()}S.dip=null;
    S.panel='bld';for(const b in BLD){M.bt=b;show()}S.panel='arm';for(const x of c.tpls){S.ed=x.id;show()}S.ed=S.panel=null;
    for(const m of['goal','line','front','box']){S.mode=m;show()}S.mode=null;S.modes=1;show();S.modes=0;
    for(const a of c.armies){ACT.army(a.id);show()}ACT.desel();for(let p=0;p<SP.length;p+=3){M.sel=p;show()}M.sel=-1;
    const u=units(c.tag);for(const n of[1,3])if(u.length>=n){pick(u.slice(0,n));S.touch=!S.touch;show()}ACT.desel();
    for(const m of['nav','air','pol']){setMode(m);M.draw(0);M.overlay(0)}};
  TRMISS.clear();newGame(tag,{seed:7});begin();me().ai=true;screens();
  while(G.day<dayOf(date)&&performance.now()-t<ms&&me().alive){step();
    while(G.evq.length){event$();if(modal.hidden)continue;evs.add(modal.innerText.replace(/\n+/g,' / '));const b=modal.querySelectorAll('[data-o]');b[Math.min(choice,b.length-1)].click()}
    for(const l of S.log){const k=l.k+l.t.split(' ').filter(w=>/^[a-z]/.test(w)).slice(0,4).join(' ');if(!logs.has(k))logs.set(k,tr(l.t))}}
  if(me().alive)screens();me().ai=false;
  return{reached:dateStr(G.day),missing:[...new Set([...TRMISS].filter(s=>!skip.has(s)).map(s=>s.replace(/[\uE000-\uF8FF]/g,'#')))],dialogs:[...evs],messages:[...logs.values()]}};
