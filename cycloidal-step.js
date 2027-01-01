/* STEP (AP214) export for the cycloidal gearbox parts.
   A part is a union of "prisms": {outer, z0, z1, feats:[hole loops with their own z0,z1]}.
   A loop is {c:[x,y,r]} (circle), {pts} with pts.d=[r,flat] (D shape), or {pts} (smooth closed profile).
   The output is one exact B-rep solid: planes, cylinders and cubic B-splines (no triangles). Units: mm. */
(()=>{
const PI=Math.PI,TAU=2*PI,EPS=1e-5;
// ---------- 2D curves ----------
const norm=a=>((a%TAU)+TAU)%TAU;
function classify(l){
 if(l.c)return{t:'c',x:l.c[0],y:l.c[1],r:l.c[2]};
 if(l.pts.d){const[r,f]=l.pts.d;return f>=r-1e-6?{t:'c',x:0,y:0,r}:{t:'d',r,f}}
 return{t:'s',pts:l.pts}}
const keyOf=s=>s.t=='c'?['c',s.x,s.y,s.r].map(v=>typeof v=='number'?v.toFixed(6):v).join():s.t=='d'?'d,'+s.r.toFixed(6)+','+s.f.toFixed(6):s;
function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function inside(s,x,y){
 if(s.t=='c')return(x-s.x)**2+(y-s.y)**2<s.r*s.r;
 if(s.t=='d')return x*x+y*y<s.r*s.r&&x<s.f;
 const r2=x*x+y*y;if(r2<s.min2)return true;if(r2>s.max2)return false;return inPoly(s.pts,x,y)}
// periodic cubic B-spline through the points; returns control points
function fit(p){const n=p.length,c=p.map(q=>q.slice());for(let it=0;it<60;it++)for(let i=0;i<n;i++){const a=c[(i+n-1)%n],b=c[(i+1)%n];for(let k=0;k<2;k++)c[i][k]=(6*p[i][k]-a[k]-b[k])/4}return c}
// clamped control polygon for the parameter range [i0,i1] of that periodic spline
function piece(c,i0,i1){const n=c.length,C=i=>c[((i%n)+n)%n],w=(a,b,u,v)=>[(u*a[0]+v*b[0])/(u+v),(u*a[1]+v*b[1])/(u+v)],
 P=i=>[(C(i-1)[0]+4*C(i)[0]+C(i+1)[0])/6,(C(i-1)[1]+4*C(i)[1]+C(i+1)[1])/6],q=[P(i0),w(C(i0),C(i0+1),2,1)];
 for(let i=i0+1;i<i1;i++)q.push(C(i).slice());q.push(w(C(i1-1),C(i1),1,2),P(i1));return{ctrl:q,n:i1-i0}}
function prepare(s){if(s.t!='s')return;let p=s.pts.map(q=>[q[0],q[1]]),A=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]});if(A<0)p.reverse();
 const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),n=p.length;
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]);for(let j=i+2;j<n-(i?0:1);j++){const c=p[j],d=p[(j+1)%n];if(Math.min(c[0],d[0])>x1||Math.max(c[0],d[0])<x0)continue;
  if(turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0)throw new Error('the disc profile crosses itself, so it is not a valid solid. Use a smaller roller, a smaller E or a larger pin circle')}}
 s.pts=p;const rr=p.map(q=>q[0]*q[0]+q[1]*q[1]);s.min2=Math.min(...rr)*.999;s.max2=Math.max(...rr)*1.001}
function circInt(a,b){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<1e-9||d>a.r+b.r-1e-9||d<Math.abs(a.r-b.r)+1e-9)return[];
 const l=(a.r*a.r-b.r*b.r+d*d)/(2*d),h=Math.sqrt(Math.max(0,a.r*a.r-l*l)),mx=a.x+l*dx/d,my=a.y+l*dy/d;return[[mx-h*dy/d,my+h*dx/d],[mx+h*dy/d,my-h*dx/d]]}
const circleOf=s=>s.t=='c'?s:{x:0,y:0,r:s.r};
// split every boundary curve where it meets another one
function edges2d(shapes){
 const V=[],vid=(x,y)=>{for(let i=0;i<V.length;i++)if(Math.abs(V[i][0]-x)<1e-6&&Math.abs(V[i][1]-y)<1e-6)return i;V.push([x,y]);return V.length-1};
 const E=new Map(),add=e=>{const k=[e.t,e.a,e.b,e.mx.toFixed(5),e.my.toFixed(5)].join();if(!E.has(k))E.set(k,e)};
 const circ=shapes.filter(s=>s.t!='s'),chord=s=>Math.sqrt(s.r*s.r-s.f*s.f);
 // a smooth profile must not be crossed by any hole
 shapes.filter(s=>s.t=='s').forEach(s=>circ.forEach(o=>{const c=circleOf(o);let i=0,j=0;s.pts.forEach(p=>{Math.hypot(p[0]-c.x,p[1]-c.y)<c.r?i++:j++});if(i&&j)throw new Error('a hole crosses the disc profile; fix the geometry warnings first')}));
 circ.forEach(s=>{const c=circleOf(s),cuts=[];
  circ.forEach(o=>{if(o===s)return;circInt(c,circleOf(o)).forEach(p=>cuts.push(p));
   if(o.t=='d'){const h=chord(o),dx=o.f-c.x;if(Math.abs(dx)<c.r-1e-9){const k=Math.sqrt(c.r*c.r-dx*dx);[c.y+k,c.y-k].forEach(y=>{if(Math.abs(y)<=h)cuts.push([o.f,y])})}}});
  let from=0,span=TAU,base=[0,PI];
  if(s.t=='d'){from=Math.acos(Math.max(-1,s.f/s.r));span=TAU-2*from;base=[from,PI,from+span]}
  const at=cuts.map(p=>Math.atan2(p[1]-c.y,p[0]-c.x)).concat(base).map(a=>from+norm(a-from)).filter(a=>a<=from+span+1e-9).sort((a,b)=>a-b);
  const u=at.filter((a,i)=>!i||a-at[i-1]>1e-7);if(s.t=='c')u.push(u[0]+TAU);
  for(let i=0;i<u.length-1;i++){const a0=u[i],a1=u[i+1],m=(a0+a1)/2,P=a=>[c.x+c.r*Math.cos(a),c.y+c.r*Math.sin(a)],p=P(a0),q=P(a1);
   add({t:'arc',a:vid(...p),b:vid(...q),cx:c.x,cy:c.y,r:c.r,a0,a1,mx:P(m)[0],my:P(m)[1],nx:-Math.cos(m),ny:-Math.sin(m)})}});
 // flats of D shapes (run upwards, so the D is on their left)
 shapes.filter(s=>s.t=='d').forEach(s=>{const h=chord(s),ys=[-h,h];circ.forEach(o=>{if(o===s)return;const c=circleOf(o),dx=s.f-c.x;if(Math.abs(dx)<c.r-1e-9){const k=Math.sqrt(c.r*c.r-dx*dx);[c.y+k,c.y-k].forEach(y=>{if(y>-h+1e-7&&y<h-1e-7)ys.push(y)})}});
  ys.sort((a,b)=>a-b);for(let i=0;i<ys.length-1;i++)add({t:'line',a:vid(s.f,ys[i]),b:vid(s.f,ys[i+1]),mx:s.f,my:(ys[i]+ys[i+1])/2,nx:-1,ny:0})});
 shapes.filter(s=>s.t=='s').forEach(s=>{const c=fit(s.pts),n=s.pts.length,h=n>>1;[[0,h],[h,n]].forEach(([i0,i1])=>{const m=(i0+i1)>>1,p=s.pts[m],q=s.pts[(m+1)%n],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);
  const sm=[];for(let i=i0;i<=i1;i++)sm.push(s.pts[i%n]);
  add({t:'spl',a:vid(...s.pts[i0%n]),b:vid(...s.pts[i1%n]),mx:(p[0]+q[0])/2,my:(p[1]+q[1])/2,nx:-dy/l,ny:dx/l,sm,...piece(c,i0,i1)})})});
 return{V,E:[...E.values()]}}
function sample(e,V,fwd){let p;if(e.t=='arc'){const n=Math.max(4,Math.ceil((e.a1-e.a0)/.01));p=Array.from({length:n+1},(_,i)=>{const a=e.a0+(e.a1-e.a0)*i/n;return[e.cx+e.r*Math.cos(a),e.cy+e.r*Math.sin(a)]})}else p=e.t=='spl'?e.sm.slice():[V[e.a],V[e.b]];return fwd?p:p.reverse()}
// ---------- B-rep topology ----------
function brep(prisms){
 const cache=new Map(),shape=l=>{const s=classify(l),k=keyOf(s);if(!cache.has(k)){prepare(s);cache.set(k,s)}return cache.get(k)};
 const PR=prisms.map(p=>({z0:p.z0,z1:p.z1,o:shape(p.outer),f:p.feats.filter(f=>Math.min(f.z1,p.z1)-Math.max(f.z0,p.z0)>1e-4).map(f=>({z0:f.z0,z1:f.z1,s:shape(f)}))}));
 const zs=[];PR.flatMap(p=>[p.z0,p.z1].concat(p.f.flatMap(f=>[f.z0,f.z1]).filter(z=>z>p.z0&&z<p.z1))).sort((a,b)=>a-b).forEach(z=>{if(!zs.length||z-zs[zs.length-1]>1e-4)zs.push(z)});
 const L=zs.length-1,layers=Array.from({length:L},(_,i)=>{const m=(zs[i]+zs[i+1])/2;return PR.filter(p=>p.z0<m&&p.z1>m).map(p=>({o:p.o,h:p.f.filter(f=>f.z0<m&&f.z1>m).map(f=>f.s)}))});
 const solidAt=(i,x,y)=>i>=0&&i<L&&layers[i].some(p=>inside(p.o,x,y)&&!p.h.some(h=>inside(h,x,y)));
 const{V,E}=edges2d([...cache.values()]);
 const side=E.map(e=>Array.from({length:L},(_,i)=>[solidAt(i,e.mx+EPS*e.nx,e.my+EPS*e.ny),solidAt(i,e.mx-EPS*e.nx,e.my-EPS*e.ny)]));
 const faces=[];
 // walls: merge consecutive layers in which the material is on the same side of the edge
 E.forEach((e,j)=>{for(let i=0;i<L;){const[l,r]=side[j][i];if(l==r){i++;continue}let k=i+1;while(k<L&&side[j][k][0]==l&&side[j][k][1]==r)k++;
  const lp=[{e:j,k:i,f:true}];for(let z=i;z<k;z++)lp.push({v:e.b,k:z,f:true});lp.push({e:j,k,f:false});for(let z=k-1;z>=i;z--)lp.push({v:e.a,k:z,f:false});
  faces.push({wall:j,z0:i,z1:k,left:l,loops:[l?lp:lp.slice().reverse().map(u=>({...u,f:!u.f}))]});i=k}});
 // floors and ceilings
 for(let k=0;k<=L;k++)for(const up of[true,false]){
  const has=(j,s)=>{const b=k>0&&side[j][k-1][s],a=k<L&&side[j][k][s];return up?b&&!a:a&&!b};
  const half=[];E.forEach((e,j)=>{const l=has(j,0),r=has(j,1);if(l!=r)half.push({e:j,f:l,from:l?e.a:e.b,to:l?e.b:e.a})});
  if(!half.length)continue;
  const out=new Map();half.forEach(h=>{if(!out.has(h.from))out.set(h.from,[]);out.get(h.from).push(h)});
  const dir=(h,end)=>{const p=sample(E[h.e],V,h.f),n=p.length,a=end?p[n-2]:p[0],b=end?p[n-1]:p[1];return Math.atan2(b[1]-a[1],b[0]-a[0])};
  const loops=[];half.forEach(start=>{if(start.used)return;const lp=[];let h=start;
   while(h&&!h.used){h.used=true;lp.push(h);const c=(out.get(h.to)||[]).filter(n=>!n.used||n===start),back=dir(h,true)+PI;
    h=c.length>1?c.sort((a,b)=>(norm(back-dir(a))||TAU)-(norm(back-dir(b))||TAU))[0]:c[0]}
   if(h!==start)throw new Error('could not close a face outline (check for touching or overlapping holes)');
   const pts=lp.flatMap(h=>sample(E[h.e],V,h.f).slice(0,-1));let A=0;pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];A+=a[0]*b[1]-b[0]*a[1]});
   const e=E[lp[0].e],s=lp[0].f?1:-1;loops.push({lp,pts,A:A/2,probe:[e.mx,e.my],in:[e.mx+s*EPS*e.nx,e.my+s*EPS*e.ny]})});
  const outer=loops.filter(l=>l.A>0).map(l=>({o:l,h:[]})).sort((a,b)=>a.o.A-b.o.A);
  loops.filter(l=>l.A<0).forEach(h=>{const t=outer.find(o=>o.o.A>-h.A&&inPoly(o.o.pts,h.probe[0],h.probe[1]));if(!t)throw new Error('a face hole has no outline');t.h.push(h)});
  outer.forEach(g=>faces.push({flat:k,up,area:g.o.A+g.h.reduce((s,h)=>s+h.A,0),loops:[g.o,...g.h].map(l=>{const q=l.lp.map(h=>({e:h.e,k,f:h.f}));return up?q:q.reverse().map(u=>({...u,f:!u.f}))})}))}
 // group connected faces into bodies
 const id=u=>u.e!=null?'e'+u.e+'_'+u.k:'v'+u.v+'_'+u.k,parent=faces.map((_,i)=>i),find=i=>parent[i]==i?i:parent[i]=find(parent[i]),seen=new Map();
 faces.forEach((f,i)=>f.loops.forEach(l=>l.forEach(u=>{const k=id(u);if(seen.has(k))parent[find(i)]=find(seen.get(k));else seen.set(k,i)})));
 const bodies=new Map();faces.forEach((f,i)=>{const r=find(i);if(!bodies.has(r))bodies.set(r,[]);bodies.get(r).push(f)});
 return{V,E,zs,faces,bodies:[...bodies.values()]}}
// ---------- STEP writing ----------
const num=v=>{if(Math.abs(v)<1e-9)v=0;let s=v.toFixed(9).replace(/0+$/,'');return s};
const str=s=>"'"+String(s).replace(/\\/g,'\\\\').replace(/'/g,"''").replace(/[^\x20-\x7e]/g,c=>'\\X2\\'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0')+'\\X0\\')+"'";
function step(prisms,name){
 const B=brep(prisms),{V,E,zs}=B,out=[];let n=0;const w=s=>{out.push('#'+(++n)+'='+s+';');return'#'+n},list=a=>'('+a.join(',')+')',tf=b=>b?'.T.':'.F.';
 const memo=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)},PT=new Map(),DR=new Map(),VX=new Map(),ED=new Map(),SF=new Map();
 const pt=(x,y,z)=>{const s=`CARTESIAN_POINT('',(${num(x)},${num(y)},${num(z)}))`;return memo(PT,s,()=>w(s))},dr=(x,y,z)=>{const s=`DIRECTION('',(${num(x)},${num(y)},${num(z)}))`;return memo(DR,s,()=>w(s))};
 const axis=(p,d,x)=>w(`AXIS2_PLACEMENT_3D('',${p},${d},${x})`);
 const vx=(v,k)=>memo(VX,v+'_'+k,()=>w(`VERTEX_POINT('',${pt(V[v][0],V[v][1],zs[k])})`));
 const line=(p,d,len)=>w(`LINE('',${pt(...p)},${w(`VECTOR('',${dr(...d)},${num(len)})`)})`);
 const knots=m=>{const mult=Array.from({length:m+1},(_,i)=>i==0||i==m?4:1),k=Array.from({length:m+1},(_,i)=>num(i));return[list(mult),list(k)]};
 const edge=u=>u.e!=null?memo(ED,'e'+u.e+'_'+u.k,()=>{const e=E[u.e],z=zs[u.k];let c;
   if(e.t=='arc')c=w(`CIRCLE('',${axis(pt(e.cx,e.cy,z),dr(0,0,1),dr(1,0,0))},${num(e.r)})`);
   else if(e.t=='line'){const a=V[e.a],b=V[e.b],l=Math.hypot(b[0]-a[0],b[1]-a[1]);c=line([a[0],a[1],z],[(b[0]-a[0])/l,(b[1]-a[1])/l,0],l)}
   else{const[m,k]=knots(e.n);c=w(`B_SPLINE_CURVE_WITH_KNOTS('',3,${list(e.ctrl.map(p=>pt(p[0],p[1],z)))},.UNSPECIFIED.,.F.,.F.,${m},${k},.UNSPECIFIED.)`)}
   return w(`EDGE_CURVE('',${vx(e.a,u.k)},${vx(e.b,u.k)},${c},.T.)`)})
  :memo(ED,'v'+u.v+'_'+u.k,()=>w(`EDGE_CURVE('',${vx(u.v,u.k)},${vx(u.v,u.k+1)},${line([V[u.v][0],V[u.v][1],zs[u.k]],[0,0,1],zs[u.k+1]-zs[u.k])},.T.)`));
 const surface=f=>{if(f.flat!=null)return[memo(SF,'p'+f.flat+f.up,()=>w(`PLANE('',${axis(pt(0,0,zs[f.flat]),dr(0,0,f.up?1:-1),dr(1,0,0))})`)),true];
  const e=E[f.wall],z=zs[f.z0];
  if(e.t=='arc')return[w(`CYLINDRICAL_SURFACE('',${axis(pt(e.cx,e.cy,z),dr(0,0,1),dr(1,0,0))},${num(e.r)})`),f.left];
  if(e.t=='line'){const a=V[e.a],b=V[e.b],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,s=f.left?1:-1;return[w(`PLANE('',${axis(pt(a[0],a[1],z),dr(s*dy,-s*dx,0),dr(0,0,1))})`),true]}
  const[m,k]=knots(e.n),grid=list(e.ctrl.map(p=>list([pt(p[0],p[1],z),pt(p[0],p[1],zs[f.z1])])));
  return[w(`B_SPLINE_SURFACE_WITH_KNOTS('',3,1,${grid},.UNSPECIFIED.,.F.,.F.,.F.,${m},(2,2),${k},(0.,1.),.UNSPECIFIED.)`),f.left]};
 const solids=B.bodies.map(body=>{const fs=body.map(f=>{const bounds=f.loops.map((l,i)=>{const oe=l.map(u=>w(`ORIENTED_EDGE('',*,*,${edge(u)},${tf(u.f)})`));return w(`${i==0&&f.flat!=null?'FACE_OUTER_BOUND':'FACE_BOUND'}('',${w(`EDGE_LOOP('',${list(oe)})`)},.T.)`)});
   const[s,sense]=surface(f);return w(`ADVANCED_FACE('',${list(bounds)},${s},${tf(sense)})`)});
  return w(`MANIFOLD_SOLID_BREP(${str(name)},${w(`CLOSED_SHELL('',${list(fs)})`)})`)});
 const app=w("APPLICATION_CONTEXT('automotive design')");w(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,${app})`);
 const prod=w(`PRODUCT(${str(name)},${str(name)},'',(${w(`PRODUCT_CONTEXT('',${app},'mechanical')`)}))`);w(`PRODUCT_RELATED_PRODUCT_CATEGORY('part',$,(${prod}))`);
 const pd=w(`PRODUCT_DEFINITION('design','',${w(`PRODUCT_DEFINITION_FORMATION('','',${prod})`)},${w(`PRODUCT_DEFINITION_CONTEXT('part definition',${app},'design')`)})`),shp=w(`PRODUCT_DEFINITION_SHAPE('','',${pd})`);
 const mm=w('(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))'),rad=w('(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))'),sr=w('(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())');
 const unc=w(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-4),${mm},'distance_accuracy_value','')`);
 const ctx=w(`(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((${unc}))GLOBAL_UNIT_ASSIGNED_CONTEXT((${mm},${rad},${sr}))REPRESENTATION_CONTEXT('',''))`);
 const rep=w(`ADVANCED_BREP_SHAPE_REPRESENTATION('',${list([axis(pt(0,0,0),dr(0,0,1),dr(1,0,0)),...solids])},${ctx})`);w(`SHAPE_DEFINITION_REPRESENTATION(${shp},${rep})`);
 return new TextEncoder().encode(`ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('Cycloidal gearbox part'),'2;1');\nFILE_NAME(${str(name+'.step')},'${new Date().toISOString().slice(0,19)}',(''),(''),'Robot Design Lab','Robot Design Lab','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));\nENDSEC;\nDATA;\n${out.join('\n')}\nENDSEC;\nEND-ISO-10303-21;\n`)}
window.CYCSTEP={step,brep,inside};
})();
