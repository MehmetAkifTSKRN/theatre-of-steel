'use strict';
/* Map renderer. Land, water and borders are three WebGL2 draw calls; ownership lives in a small lookup
   texture, so a province changing hands costs one texel. Counters, names and arrows go on a 2D overlay. */
const TAGS=Object.keys(NATION),TIX=Object.fromEntries(TAGS.map((t,i)=>[t,i]));
const hex=h=>{h=h.replace('#','');if(h.length==3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const COL=TAGS.map(t=>hex(NATION[t][2]));
const M={cam:{x:1150,y:760,z:.6},mode:'pol',sel:-1,hi:new Set(),dirty:true,lut:true,labels:[],lab:true,w:0,h:0,dpr:1};
{
const dec=b=>new Int16Array(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
const meta=dec(MAP.meta),flat=dec(MAP.arcs),Q=MAP.Q;M.arcs=[];let k=0;
for(let i=0;i<meta.length;i+=3){const n=meta[i+2],a=new Float32Array(n*2);let x=0,y=0;for(let j=0;j<n;j++){x+=flat[k++];y+=flat[k++];a[j*2]=x/Q;a[j*2+1]=y/Q}M.arcs.push({l:meta[i],r:meta[i+1],p:a})}
}
M.pair=new Map();M.arcs.forEach((a,i)=>{if(a.l>=0&&a.r>=0&&a.l<NP&&a.r<NP){const k=Math.min(a.l,a.r)*1000+Math.max(a.l,a.r);if(!M.pair.has(k))M.pair.set(k,[]);M.pair.get(k).push(i)}});
function ringsOf(id){ // stitch arcs into closed rings, province always on the same side
  const seg=[],from=new Map();M.arcs.forEach(a=>{if(a.l!=id&&a.r!=id)return;let p=[];for(let i=0;i<a.p.length;i+=2)p.push([a.p[i],a.p[i+1]]);if(a.l!=id)p.reverse();seg.push(p)});
  const key=p=>p[0]+','+p[1];for(const s of seg){const k=key(s[0]);from.has(k)?from.get(k).push(s):from.set(k,[s])}
  const out=[],used=new Set();for(const s of seg){if(used.has(s))continue;used.add(s);const r=s.slice(0,-1);let e=s[s.length-1],g=0;while(key(e)!=key(s[0])&&g++<400){const n=(from.get(key(e))||[]).find(q=>!used.has(q));if(!n)break;used.add(n);for(let i=0;i<n.length-1;i++)r.push(n[i]);e=n[n.length-1]}if(r.length>2)out.push(r)}return out}
const area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=(r[j][0]-r[i][0])*(r[j][1]+r[i][1]);return s/2};
function inRing(r,x,y){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function clipEars(r){ // simple ear clipping; rings are ~60 points so n² is fine
  const n=r.length,ix=[...Array(n).keys()],T=[];if(area(r)<0)ix.reverse();
  const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;
  while(ix.length>3&&g++<n*3){let ok=false;for(let i=0;i<ix.length;i++){const A=ix[(i+ix.length-1)%ix.length],B=ix[i],D=ix[(i+1)%ix.length],a=r[A],b=r[B],c=r[D];if(cr(a,b,c)>=-1e-9&&g<n*2)continue;let bad=false;
      for(const j of ix){if(j==A||j==B||j==D)continue;const p=r[j];if((p[0]==a[0]&&p[1]==a[1])||(p[0]==c[0]&&p[1]==c[1])||(p[0]==b[0]&&p[1]==b[1]))continue;if(cr(a,b,p)<=0&&cr(b,c,p)<=0&&cr(c,a,p)<=0){bad=true;break}}
      if(bad&&g<n*2)continue;T.push(A,B,D);ix.splice(i,1);ok=true;break}if(!ok)g=n*2}
  if(ix.length==3)T.push(...ix);return T}
M.rings=[];M.box=[];
const VS_LAND=`#version 300 es
precision highp float;layout(location=0)in vec3 a;uniform vec4 cam;uniform sampler2D lut;out vec2 p;flat out vec4 c0;flat out vec4 c1;flat out vec4 fl;
void main(){int i=int(a.z);c0=texelFetch(lut,ivec2(i,0),0);c1=texelFetch(lut,ivec2(i,1),0);fl=texelFetch(lut,ivec2(i,2),0);p=a.xy;gl_Position=vec4((a.xy-cam.xy)*cam.zw,0,1);}`;
const FS_LAND=`#version 300 es
precision highp float;in vec2 p;flat in vec4 c0;flat in vec4 c1;flat in vec4 fl;uniform sampler2D rel;uniform vec2 size;uniform float t,px,plain;out vec4 o;
void main(){vec3 r=texture(rel,p/size).rgb;vec3 c=c0.rgb;
 float s=step(.5,fract((p.x+p.y)*.09));c=mix(c,c1.rgb,c1.a*s*.75);
 float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.92);
 float h=(r.r-.5);c*=1.+h*1.75;c+=max(h,0.)*.12;
 c=mix(c,c*vec3(.74,.84,.70),r.b*.75*plain);
 c=mix(c,vec3(.95,.92,.80),fl.g*.32);
 c+=fl.b*(.10+.07*sin(t*4.));
 o=vec4(c,1);}`;
const VS_SEA=`#version 300 es
precision highp float;uniform vec4 cam;uniform vec2 size;out vec2 p;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);p=q*size;gl_Position=vec4((p-cam.xy)*cam.zw,0,1);}`;
const FS_SEA=`#version 300 es
precision highp float;in vec2 p;uniform sampler2D rel;uniform vec2 size;uniform float px;out vec4 o;
void main(){float d=texture(rel,p/size).g;vec3 deep=vec3(.118,.180,.212),mid=vec3(.200,.290,.318),near=vec3(.330,.430,.430);
 vec3 c=mix(near,mid,smoothstep(.12,.5,d));c=mix(c,deep,smoothstep(.45,.98,d));
 float b=smoothstep(.62,.95,abs(sin(d*21.)))*(1.-smoothstep(.12,.62,d));c+=b*.045;
 vec2 g=abs(fract(p/115.)-.5);c+=.018*step(.5-.6*px/115.,max(g.x,g.y));o=vec4(c,1);}`;
const VS_LINE=`#version 300 es
precision highp float;layout(location=0)in vec4 s;layout(location=1)in vec2 lr;uniform vec4 cam;uniform vec2 view;uniform float z,pass,sea;uniform sampler2D lut;out vec4 c;out float e;flat out float W;
void main(){int l=int(lr.x),r=int(lr.y);bool wl=l>=900||l<0,wr=r>=900||r<0;float w=0.;c=vec4(0);
 if(wl&&wr){if(pass<.5&&sea>.0){w=1.;c=vec4(.75,.85,.85,sea);}}
 else if(wl||wr){if(pass<.5){w=4.5;c=vec4(.05,.08,.09,.28);}else{w=clamp(z*1.1,.8,1.8);c=vec4(.06,.08,.08,.95);}}
 else{vec4 a=texelFetch(lut,ivec2(l,2),0),b=texelFetch(lut,ivec2(r,2),0);if(a.r!=b.r){if(pass<.5){w=clamp(z*4.5,3.,9.);c=vec4(.05,.04,.03,.30);}else{w=clamp(z*1.6,1.3,2.8);c=vec4(.07,.05,.04,.95);}}
  else if(pass>.5){w=clamp(z*.8,.5,1.3);c=vec4(.05,.05,.04,smoothstep(.45,1.1,z)*.42);}}
 vec2 d=normalize(s.zw-s.xy+1e-5),n=vec2(-d.y,d.x);float q=float(gl_VertexID&1),k=float(gl_VertexID>>1)*2.-1.;
 float hw=w*.5+.6;e=k*hw;vec2 pos=mix(s.xy,s.zw,q)+d*(q*2.-1.)*hw*.5/z+n*k*hw/z;
 gl_Position=w<=0.?vec4(2,2,2,1):vec4((pos-cam.xy)*cam.zw,0,1);c.a=w<=0.?0.:c.a;W=w*.5;}`;
const FS_LINE=`#version 300 es
precision highp float;in vec4 c;in float e;flat in float W;out vec4 o;void main(){o=vec4(c.rgb,c.a*clamp(W+.5-abs(e),0.,1.));}`;
M.init=function(cv,ov,done){
  M.cv=cv;M.ov=ov;M.x=ov.getContext('2d');const gl=M.gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',desynchronized:true});if(!gl)return false;
  const build=()=>{
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};
    const pr=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
    M.pl=pr(VS_LAND,FS_LAND);M.ps=pr(VS_SEA,FS_SEA);M.pb=pr(VS_LINE,FS_LINE);
    const V=[],I=[];for(let i=0;i<NP;i++){if(!M.rings[i]){const R=ringsOf(i);let big=0;for(const r of R)if(Math.abs(area(r))>Math.abs(big))big=area(r);const outer=R.filter(r=>area(r)*big>0),holes=R.filter(r=>area(r)*big<=0);
        for(const h of holes){const o=outer.find(o=>inRing(o,h[0][0],h[0][1]));if(!o)continue;let bi=0,bj=0,bd=1e18;for(let a=0;a<o.length;a++)for(let b=0;b<h.length;b++){const d=(o[a][0]-h[b][0])**2+(o[a][1]-h[b][1])**2;if(d<bd){bd=d;bi=a;bj=b}}o.splice(bi+1,0,...h.slice(bj),...h.slice(0,bj+1),o[bi])}
        M.rings[i]=outer;const B=[1e9,1e9,-1e9,-1e9];for(const r of outer)for(const p of r){B[0]=Math.min(B[0],p[0]);B[1]=Math.min(B[1],p[1]);B[2]=Math.max(B[2],p[0]);B[3]=Math.max(B[3],p[1])}M.box[i]=B}
      for(const r of M.rings[i]){const o=V.length/3;for(const p of r)V.push(p[0],p[1],i);for(const t of clipEars(r))I.push(o+t)}}
    M.nI=I.length;M.vl=gl.createVertexArray();gl.bindVertexArray(M.vl);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.STATIC_DRAW);
    const S=[];for(const a of M.arcs){if(a.l==-1||a.r==-1)continue;for(let i=0;i<a.p.length-2;i+=2)S.push(a.p[i],a.p[i+1],a.p[i+2],a.p[i+3],a.l,a.r)}M.nS=S.length/6;
    M.vb=gl.createVertexArray();gl.bindVertexArray(M.vb);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(S),gl.STATIC_DRAW);for(const[l,n,o]of[[0,4,0],[1,2,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,24,o);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);
    M.lt=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,M.lt);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    M.rt=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,M.rt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,255,0,255]));
    const up=()=>{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,M.rt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,M.im);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);M.dirty=true};
    if(M.im&&M.im.complete)up();else{M.im=new Image();M.im.onload=()=>{up();done&&done()};M.im.onerror=()=>done&&done();M.im.src=MAP.relief}
    M.lut=true;M.dirty=true};
  build();cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',build);return true};
M.resize=function(){const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,M.maxDpr||2);M.w=w;M.h=h;M.dpr=d;for(const c of[M.cv,M.ov]){c.width=Math.round(w*d);c.height=Math.round(h*d);c.style.width=w+'px';c.style.height=h+'px'}M.clamp();M.dirty=true};
M.clamp=function(){const c=M.cam,mn=Math.max(M.w/MAP.W,M.h/MAP.H)*.98;c.z=clamp(c.z,mn,7);const hw=M.w/2/c.z,hh=M.h/2/c.z,pad=80/c.z;c.x=clamp(c.x,Math.min(hw-pad*.2,MAP.W/2),Math.max(MAP.W-hw+pad*.2,MAP.W/2));c.y=clamp(c.y,hh-pad,Math.max(MAP.H-hh+pad*1.6,hh-pad))};
M.toMap=(x,y)=>[(x-M.w/2)/M.cam.z+M.cam.x,(y-M.h/2)/M.cam.z+M.cam.y];M.toScr=(x,y)=>[(x-M.cam.x)*M.cam.z+M.w/2,(y-M.cam.y)*M.cam.z+M.h/2];
M.pick=function(x,y){for(let i=0;i<NP;i++){const b=M.box[i];if(!b||x<b[0]||y<b[1]||x>b[2]||y>b[3])continue;for(const r of M.rings[i])if(inRing(r,x,y))return i}return-1};
M.pickSea=function(x,y){let b=-1,v=1e9;if(!M.sr)M.sr=SZ.map(s=>ringsOf(MAP.S0+s.i));for(let i=0;i<NS;i++)for(const r of M.sr[i])if(inRing(r,x,y))return i;return b};
/* colour lookup */
const RAMP=(t,a,b,c)=>{t=clamp(t,0,1);const m=t<.5?[a,b,t*2]:[b,c,t*2-1];return m[0].map((v,i)=>v+(m[1][i]-v)*m[2])};
const TCOL={p:[164,168,112],f:[92,118,78],h:[158,140,96],m:[134,118,104],u:[150,146,142],d:[206,184,132],s:[104,124,104]};
M.fillLut=function(){
  const gl=M.gl,D=M.ld||(M.ld=new Uint8Array(NP*4*3)),me=G&&G.C[G.player],md=M.mode;
  for(let i=0;i<NP;i++){const P=G?G.P[i]:{c:SP[i].core,o:SP[i].core},s=SP[i];let c=COL[TIX[P.c]],c2=COL[TIX[P.o]],a2=P.c!=P.o?255:0;
    if(md=='ter'){c=TCOL[s.t];a2=0}else if(md=='sup'){const v=me&&me.supM?me.supM[i]:0;const f=me&&canPass(me.tag,P.c);c=f?RAMP(v/26,[150,48,40],[196,168,84],[84,140,92]):[72,74,72];a2=0}
    else if(md=='fac'){const v=P.civ+P.mil+P.dock;c=RAMP(v/12,[84,84,78],[170,144,84],[214,96,52]);a2=0}
    else if(md=='dip'){const t=P.c;c=!me?c:t==me.tag?[86,132,96]:hostile(me.tag,t)?[164,52,44]:allied(me.tag,t)?[74,112,150]:me.gua.includes(t)?[110,150,160]:me.nap[t]?[150,140,170]:[128,126,116];a2=0}
    else if(md=='air'){const z=s.az,A=me&&AS[z+me.tag];const base=(z*47)%30;c=A?RAMP(A.sup*.5+.5,[168,56,48],[170,160,120],[70,130,160]):[104+base,108+base,104+base];a2=0}
    else if(md=='res'){const r=M.res||'O',v=s.res[r]||0;c=v?RAMP(v/80,[120,116,92],[196,160,72],[220,96,44]):[78,80,76];a2=0}
    else if(md=='build'){const ok=me&&canBuild(me,M.bt||'civ',i);c=ok?RAMP(LEVEL[M.bt]?1-P[M.bt]/LEVEL[M.bt]:slotsLeft(me,i)/12,[126,140,96],[104,150,96],[84,170,104]):P.c==G.player?[118,92,84]:[74,76,74];a2=0}
    D.set([c[0],c[1],c[2],255],i*4);D.set([c2[0],c2[1],c2[2],a2],(NP+i)*4);D.set([TIX[P.c],i==M.sel?255:0,M.hi.has(i)?255:0,255],(NP*2+i)*4)}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,M.lt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,NP,3,0,gl.RGBA,gl.UNSIGNED_BYTE,D);M.lut=false};
M.draw=function(t){
  const gl=M.gl,c=M.cam;if(M.lut)M.fillLut();gl.viewport(0,0,M.cv.width,M.cv.height);
  const cam=[c.x,c.y,2*c.z/M.w,-2*c.z/M.h];gl.disable(gl.BLEND);gl.clearColor(.118,.18,.212,1);gl.clear(gl.COLOR_BUFFER_BIT);
  let p=M.ps;gl.useProgram(p.p);gl.uniform4fv(p.u.cam,cam);gl.uniform2f(p.u.size,MAP.W,MAP.H);gl.uniform1f(p.u.px,1/c.z);gl.uniform1i(p.u.rel,1);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  p=M.pl;gl.useProgram(p.p);gl.uniform4fv(p.u.cam,cam);gl.uniform2f(p.u.size,MAP.W,MAP.H);gl.uniform1i(p.u.rel,1);gl.uniform1i(p.u.lut,0);gl.uniform1f(p.u.t,(t/1000)%628);gl.uniform1f(p.u.px,1/c.z);gl.uniform1f(p.u.plain,M.mode=='pol'||M.mode=='ter'?1:.4);gl.bindVertexArray(M.vl);gl.drawElements(gl.TRIANGLES,M.nI,gl.UNSIGNED_INT,0);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);p=M.pb;gl.useProgram(p.p);gl.uniform4fv(p.u.cam,cam);gl.uniform1i(p.u.lut,0);gl.uniform1f(p.u.z,c.z);gl.uniform1f(p.u.sea,M.mode=='nav'?.45:clamp(c.z-.9,0,1)*.12);gl.bindVertexArray(M.vb);
  for(const k of[0,1]){gl.uniform1f(p.u.pass,k);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,M.nS)}gl.bindVertexArray(null)};

/* ---------------- country names ---------------- */
M.buildLabels=function(){
  M.lab=false;const seen=new Uint8Array(NP),best={};
  for(let i=0;i<NP;i++){if(seen[i])continue;const t=G.P[i].c,q=[i],m=[];seen[i]=1;let w=0;while(q.length){const a=q.pop();m.push(a);w+=SP[a].area;for(const b of SP[a].adj)if(!seen[b]&&G.P[b].c==t){seen[b]=1;q.push(b)}}(best[t]=best[t]||[]).push([w,m])}
  M.labels=[];for(const t in best){best[t].sort((a,b)=>b[0]-a[0]);best[t].slice(0,3).forEach(([w,m],k)=>{if(k&&w<60000)return;let W=0,x=0,y=0;for(const i of m){const a=SP[i].area;W+=a;x+=SP[i].x*a;y+=SP[i].y*a}x/=W;y/=W;let xx=0,yy=0,xy=0;for(const i of m){const a=SP[i].area,dx=SP[i].x-x,dy=SP[i].y-y;xx+=a*(dx*dx+a/12);yy+=a*(dy*dy+a/12);xy+=a*dx*dy}xx/=W;yy/=W;xy/=W;
    let an=.5*Math.atan2(2*xy,xx-yy);const l=Math.sqrt((xx+yy)/2+Math.sqrt(((xx-yy)/2)**2+xy*xy)),s=Math.sqrt(Math.max(1,(xx+yy)/2-Math.sqrt(((xx-yy)/2)**2+xy*xy)));if(Math.abs(an)>1.1)an=an>0?1.1:-1.1;if(l/s<1.25)an*=.35;
    const n=upper(tr(C(t).name));const len=Math.min(l*2.9,900),fs=Math.min(len/(n.length*.78),s*1.15,120);M.labels.push({n,x,y,an,fs,len:Math.min(len,fs*n.length*1.5)})})}};

/* ---------------- overlay ---------------- */
const SPR=new Map(),FONT="'Barlow Condensed','Roboto Condensed','Arial Narrow',sans-serif-condensed,sans-serif";
function counter(tag,kind,own){ // cached NATO-style counter, drawn once per nation and branch
  const k=tag+kind+own+M.dpr;let c=SPR.get(k);if(c)return c;c=document.createElement('canvas');const d=M.dpr*1.0,w=38,h=26;c.width=w*d;c.height=h*d;const x=c.getContext('2d');x.scale(d,d);
  const col=COL[TIX[tag]],g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgb(${col.map(v=>Math.min(255,v*1.18+18)|0)})`);g.addColorStop(1,`rgb(${col.map(v=>v*.8|0)})`);
  x.fillStyle='rgba(0,0,0,.45)';x.fillRect(1.5,2.5,w-2,h-2);x.fillStyle=g;x.fillRect(0,0,w-2,h-2);x.strokeStyle=own==2?'#f3e6b0':own==1?'#1a1c17':'#140c0a';x.lineWidth=own==2?2:1;x.strokeRect(.5,.5,w-3,h-3);
  x.fillStyle='rgba(240,236,220,.92)';x.fillRect(4,4,17,12);x.strokeStyle='#1c1d18';x.lineWidth=1.1;x.strokeRect(4,4,17,12);x.beginPath();
  if(kind=='t'){x.ellipse(12.5,10,5.6,3,0,0,7)}else{x.moveTo(4,4);x.lineTo(21,16);x.moveTo(21,4);x.lineTo(4,16)}if(kind=='c'){x.beginPath();x.moveTo(4,16);x.lineTo(21,4)}x.stroke();if(kind=='m'){x.fillStyle='#1c1d18';x.beginPath();x.moveTo(12.5,10);x.lineTo(16,16);x.lineTo(9,16);x.fill()}if(kind=='o'){x.beginPath();x.moveTo(12.5,4);x.lineTo(12.5,16);x.stroke()}
  SPR.set(k,c);return c}
const kindOf=u=>{const l=tplOf(u).l;return(l.ltk||l.mtk||l.htk)?'t':l.mot>2?'o':l.mtn?'m':(l.cav&&!l.inf)?'c':'i'};
M.hit=[];
M.overlay=function(t){
  const x=M.x,z=M.cam.z,d=M.dpr;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,M.w,M.h);M.hit.length=0;if(!G)return;if(M.lab)M.buildLabels();
  const sx=v=>(v-M.cam.x)*z+M.w/2,sy=v=>(v-M.cam.y)*z+M.h/2,vis=(a,b,p)=>a>-p&&b>-p&&a<M.w+p&&b<M.h+p;
  // inset frame for North America
  {const u=MAP.us,a=sx(u[0]),b=sy(u[1]);x.strokeStyle='rgba(225,220,200,.35)';x.lineWidth=1;x.setLineDash([6,4]);x.strokeRect(a,b,u[2]*z,u[3]*z);x.setLineDash([]);if(z>.5){x.fillStyle='rgba(225,220,200,.55)';x.font=`500 ${Math.min(15,11*z+4)}px ${FONT}`;x.textAlign='left';x.fillText(tr('Eastern United States (not to scale)'),a+4,b+u[3]*z-6)}}
  x.strokeStyle='rgba(235,230,210,.4)';x.lineWidth=1.2;x.setLineDash([3,4]);x.beginPath();for(const[a,b]of MAP.strait){const p=SP[a],q=SP[b];const mx=(p.x+q.x)/2,my=(p.y+q.y)/2,e=.28;x.moveTo(sx(mx+(p.x-mx)*e),sy(my+(p.y-my)*e));x.lineTo(sx(mx+(q.x-mx)*e),sy(my+(q.y-my)*e))}x.stroke();x.setLineDash([]);
  x.textAlign='center';x.textBaseline='middle';
  if(M.mode=='nav'||z>1.5){x.fillStyle=`rgba(200,220,220,${M.mode=='nav'?.85:.4})`;x.font=`italic 500 ${M.mode=='nav'?14:13}px ${FONT}`;for(const s of SZ){const a=sx(s.x),b=sy(s.y);if(vis(a,b,60)){x.fillText(tr(s.n),a,b);if(M.mode=='nav'&&G.C[G.player]){const v=zoneCtl(G.player,s.i),f=G.C[G.player].fleets.filter(f=>f.z==s.i).length;if(f||v!=.5)x.fillText(tr((v*100|0)+'% control'+(f?' · '+f+' fleet'+(f>1?'s':''):'')),a,b+15)}}}}
  if(M.mode=='air'&&z>.45){x.font=`600 14px ${FONT}`;AZ.forEach((q,i)=>{const a=sx(q.x),b=sy(q.y);if(vis(a,b,60)){x.fillStyle='rgba(20,22,18,.7)';const n=tr(q.n),w=x.measureText(n).width+12;x.fillRect(a-w/2,b-10,w,20);x.fillStyle='#ece6d2';x.fillText(n,a,b)}})}
  // country names
  const la=clamp((1.9-z)*1.6,0,1)*(M.mode=='air'?.3:1);if(la>0)for(const l of M.labels){const fs=l.fs*z;if(fs<8.5||fs>150)continue;const a=sx(l.x),b=sy(l.y);if(!vis(a,b,l.len*z))continue;x.save();x.translate(a,b);x.rotate(l.an);x.font=`600 ${fs}px ${FONT}`;const n=l.n.length,st=Math.min(l.len*z/n,fs*1.25);x.fillStyle=`rgba(24,20,14,${.62*la})`;let tw=0;const ws=[...l.n].map(c=>{const w=x.measureText(c).width+Math.max(0,(st-fs*.5)*.6);tw+=w;return w});let o=-tw/2;[...l.n].forEach((c,i)=>{x.fillText(c,o+ws[i]/2,0);o+=ws[i]});x.restore()}
  // cities
  if(z>.75){const mn=z>3?0:z>2.1?2:z>1.4?5:z>1?10:20;x.font=`500 ${z>2?14:13}px ${FONT}`;for(const p of SP){if(p.vp<mn)continue;const a=sx(p.sx),b=sy(p.sy);if(!vis(a,b,40))continue;const r=p.vp>=20?3.6:p.vp>=10?3:2.2;x.fillStyle='#17170f';x.beginPath();x.arc(a,b,r+1.2,0,7);x.fill();x.fillStyle=p.vp>=20?'#f2dfa0':'#ddd6bf';x.beginPath();x.arc(a,b,r,0,7);x.fill();x.lineWidth=3;x.strokeStyle='rgba(236,230,208,.55)';const pn=tr(p.n);x.strokeText(pn,a,b+12);x.fillStyle='#17170f';x.fillText(pn,a,b+12)}}
  if(M.hideUnits)return;
  const pl=G.player,me=G.C[pl];
  // the player's front lines and objectives
  if(me&&me.armies){me.armies.forEach((A,i)=>{const on=S&&S.army==A.id;if(!A.front&&!A.line)return;const col=ACOL[i%ACOL.length];if(!A.front){x.fillStyle=col;for(const p of A.line){const a=sx(SP[p].x),b=sy(SP[p].y);if(vis(a,b,20)){x.globalAlpha=on?.9:.5;x.beginPath();x.moveTo(a-7,b+9);x.lineTo(a+7,b+9);x.lineTo(a,b+15);x.fill()}}x.globalAlpha=1;return}
      if(!A._l||A._d!=G.day){A._d=G.day;A._l=frontArcs(me.tag,A)}x.strokeStyle=col;x.globalAlpha=on?1:.6;x.lineWidth=on?4.5:3;x.lineJoin='round';x.beginPath();for(const k of A._l){const p=M.arcs[k].p;x.moveTo(sx(p[0]),sy(p[1]));for(let j=2;j<p.length;j+=2)x.lineTo(sx(p[j]),sy(p[j+1]))}x.stroke();
      if(A.goal>=0&&A._l.length){const p=M.arcs[A._l[A._l.length>>1]].p,g=SP[A.goal];arrow(x,sx(p[0]),sy(p[1]),sx(g.x),sy(g.y),A.atk?col:'rgba(230,224,200,.6)',on?9:6)}x.globalAlpha=1})}
  // orders of selected divisions
  if(S&&S.units.size){x.lineWidth=2.5;const dn=new Set();for(const id of S.units){const u=G.U[id];if(!u||!u.path.length)continue;const k=u.p+'>'+u.path.join();if(dn.has(k))continue;dn.add(k);let px=sx(SP[u.p].x),py=sy(SP[u.p].y);const en=u.path[u.path.length-1],at=hostile(u.c,G.P[en].c);x.strokeStyle=at?'#d8452f':'#e9dfae';x.beginPath();x.moveTo(px,py);let ax=px,ay=py;for(const q of u.path){ax=px;ay=py;px=sx(SP[q].x);py=sy(SP[q].y);x.lineTo(px,py)}x.stroke();head(x,ax,ay,px,py,at?'#d8452f':'#e9dfae',9)}}
  // divisions, one counter per country, province and heading
  const sm=z<.95,cw=sm?22:38,ch=sm?14:26;
  for(let p=0;p<NP;p++){const L=UP[p];if(!L.length)continue;const s=SP[p],a0=sx(s.x),b0=sy(s.y);if(!vis(a0,b0,90))continue;const gr=[];
    for(const u of L){const nx=u.path.length&&SP[p].adj.includes(u.path[0])?u.path[0]:-1;let q=null;for(const g of gr)if(g.t==u.c&&g.n==nx){q=g;break}if(!q)gr.push(q={t:u.c,n:nx,l:[],pr:0,o:0,m:0,s:0,sel:false});q.l.push(u);q.pr+=u.pr;const st=tst(G.C[u.c],tplOf(u));q.o+=u.org/st.org;q.s+=u.str;if(S.units.has(u.id))q.sel=true}
    if(gr.length>5)gr.length=5;gr.forEach((q,i)=>{const n=q.l.length;let a=a0,b=b0+(z>1.4?-16:0)+(i-(gr.length-1)/2)*(ch+2);if(q.n>=0){const f=clamp(q.pr/n,0,1)*.55,e=SP[q.n];a+=(e.x-s.x)*z*f;b+=(e.y-s.y)*z*f}
      const own=q.sel?2:q.t==pl?1:0;if(sm){const c=COL[TIX[q.t]];x.fillStyle=q.sel?'#f3e6b0':'#15150f';x.fillRect(a-cw/2-1,b-ch/2-1,cw+2,ch+2);x.fillStyle=`rgb(${c})`;x.fillRect(a-cw/2,b-ch/2,cw,ch);x.fillStyle=c[0]+c[1]+c[2]>330?'#15150f':'#f0ead6';x.font=`600 13px ${FONT}`;x.fillText(n,a,b+.5);x.fillStyle='#101008';x.fillRect(a-cw/2,b+ch/2-2,cw,2);x.fillStyle='#7fb06a';x.fillRect(a-cw/2,b+ch/2-2,cw*q.o/n,2)}
      else{x.drawImage(counter(q.t,kindOf(q.l[0]),own),a-19,b-13,38,26);x.fillStyle='#f4eedb';x.font=`600 15px ${FONT}`;x.lineWidth=2.5;x.strokeStyle='rgba(16,16,10,.75)';x.strokeText(n,a+10,b-2);x.fillText(n,a+10,b-2);x.fillStyle='#14140e';x.fillRect(a-16,b+6,32,4.5);x.fillStyle='#7fb06a';x.fillRect(a-16,b+6,32*q.o/n,2);x.fillStyle='#c99b45';x.fillRect(a-16,b+8.4,32*q.s/n,2)}
      M.hit.push([a-Math.max(cw/2,15),b-Math.max(ch/2,12),a+Math.max(cw/2,15),b+Math.max(ch/2,12),q.l,q.t])})}
  // battles
  for(const[p,b]of BTL){const a=sx(SP[p].x),c=sy(SP[p].y)+(sm?-14:-38);if(!vis(a,c,30))continue;const mine=allied(b.a,pl),r=mine?b.r:allied(b.d,pl)?1-b.r:b.r,w=sm?9:13,pu=1+.06*Math.sin(t/180);x.fillStyle='#15150f';x.beginPath();x.arc(a,c,(w+2)*pu,0,7);x.fill();x.fillStyle=mine||allied(b.d,pl)?(r>.55?'#5f9a55':r>.42?'#c79a3e':'#c0402e'):'#8c8878';x.beginPath();x.arc(a,c,w*pu,0,7);x.fill();x.strokeStyle='#f4eedb';x.lineWidth=sm?1.4:2;const k=w*.48;x.beginPath();x.moveTo(a-k,c-k);x.lineTo(a+k,c+k);x.moveTo(a+k,c-k);x.lineTo(a-k,c+k);x.stroke();M.hit.push([a-15,c-15,a+15,c+15,null,p])}
  if(S.box){x.strokeStyle='#f3e6b0';x.fillStyle='rgba(243,230,176,.12)';x.lineWidth=1.5;const b=S.box;x.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1]);x.strokeRect(b[0],b[1],b[2]-b[0],b[3]-b[1])}
};
const ACOL=['#e8d27a','#7fc4d6','#e58f6a','#a9d37c','#d39ad0','#f0f0e0','#8fa8f0','#e7b8a0'];
function frontArcs(tag,A){const E=t=>t==A.front||(hostile(tag,A.front)&&hostile(tag,t)&&allied(t,A.front)),r=[];for(let i=0;i<NP;i++){const c=G.P[i].c;if(c!=tag&&!canPass(tag,c))continue;if(A.line&&!A.line.includes(i)&&!A.line.some(q=>dist(SP[i],SP[q])<95))continue;for(const j of SP[i].adj)if(E(G.P[j].c)){const l=M.pair.get(Math.min(i,j)*1000+Math.max(i,j));if(l)r.push(...l)}}return r}
function head(x,ax,ay,bx,by,c,s){const a=Math.atan2(by-ay,bx-ax);x.fillStyle=c;x.beginPath();x.moveTo(bx,by);x.lineTo(bx-s*Math.cos(a-.5),by-s*Math.sin(a-.5));x.lineTo(bx-s*Math.cos(a+.5),by-s*Math.sin(a+.5));x.fill()}
function arrow(x,ax,ay,bx,by,c,w){const a=Math.atan2(by-ay,bx-ax),l=Math.hypot(bx-ax,by-ay);if(l<20)return;x.save();x.translate(ax,ay);x.rotate(a);x.globalAlpha*=.8;x.fillStyle=c;x.beginPath();x.moveTo(0,-w*.35);x.quadraticCurveTo(l*.5,-w*.9-l*.05,l-w*2,-w*.5);x.lineTo(l-w*2,-w*1.2);x.lineTo(l,0);x.lineTo(l-w*2,w*1.2);x.lineTo(l-w*2,w*.5);x.quadraticCurveTo(l*.5,w*.2-l*.05,0,w*.35);x.fill();x.restore()}
