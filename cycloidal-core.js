(()=>{
const PI=Math.PI;
const SCREW={'M2':{clr:2.4,head:3.8,hh:2,ins:3.2,insL:3,tap:1.6},'M2.5':{clr:2.9,head:4.5,hh:2.5,ins:3.6,insL:4,tap:2.05},'M3':{clr:3.4,head:5.5,hh:3,ins:4.0,insL:5.7,tap:2.5},'M4':{clr:4.5,head:7,hh:4,ins:5.6,insL:8.1,tap:3.3},'M5':{clr:5.5,head:8.5,hh:5,ins:6.4,insL:9.5,tap:4.2},'M6':{clr:6.6,head:10,hh:6,ins:8,insL:12,tap:5}};
// Approximate typical catalogue holding torques (N·m). Always check your own motor's datasheet.
const MOT={n11:{n:'NEMA 11 (28×31 mm)',face:28.2,pitch:23,pilot:22,shaft:5,flat:4.5,shaftLen:20,screw:'M2.5',T:0.10,kg:0.14},
n14:{n:'NEMA 14 (35×36 mm)',face:35.3,pitch:26,pilot:22,shaft:5,flat:4.5,shaftLen:22,screw:'M3',T:0.17,kg:0.22},
n17_20:{n:'NEMA 17 pancake (42×20 mm)',face:42.3,pitch:31,pilot:22,shaft:5,flat:4.5,shaftLen:22,screw:'M3',T:0.11,kg:0.13},
n17_34:{n:'NEMA 17 "4234" (42×34 mm)',face:42.3,pitch:31,pilot:22,shaft:5,flat:4.5,shaftLen:24,screw:'M3',T:0.26,kg:0.22},
n17_40:{n:'NEMA 17 "4240" (42×40 mm)',face:42.3,pitch:31,pilot:22,shaft:5,flat:4.5,shaftLen:24,screw:'M3',T:0.40,kg:0.28},
n17_48:{n:'NEMA 17 (42×48 mm)',face:42.3,pitch:31,pilot:22,shaft:5,flat:4.5,shaftLen:24,screw:'M3',T:0.52,kg:0.35},
n17_60:{n:'NEMA 17 (42×60 mm)',face:42.3,pitch:31,pilot:22,shaft:5,flat:4.5,shaftLen:24,screw:'M3',T:0.70,kg:0.45},
n23_41:{n:'NEMA 23 (57×41 mm)',face:56.4,pitch:47.14,pilot:38.1,shaft:6.35,flat:0,shaftLen:21,screw:'M5',T:0.55,kg:0.45},
n23_56:{n:'NEMA 23 (57×56 mm)',face:56.4,pitch:47.14,pilot:38.1,shaft:6.35,flat:0,shaftLen:21,screw:'M5',T:1.26,kg:0.7},
n23_76:{n:'NEMA 23 (57×76 mm)',face:56.4,pitch:47.14,pilot:38.1,shaft:8,flat:0,shaftLen:21,screw:'M5',T:2.0,kg:1.0},
custom:{n:'Custom motor'}};
const MAT={'PLA':{E:3500,nu:.36,sy:50,rho:1.24,pr:1},'ABS':{E:2200,nu:.35,sy:40,rho:1.05,pr:1},'PETG':{E:2100,nu:.38,sy:45,rho:1.27,pr:1},'Nylon (PA12)':{E:1700,nu:.40,sy:45,rho:1.01,pr:1},'Resin (standard)':{E:2500,nu:.38,sy:50,rho:1.15,pr:1,kd:.7},'TPU (95A)':{E:26,nu:.48,sy:8,rho:1.21,pr:1,kd:.8},'Aluminum 6061':{E:69000,nu:.33,sy:276,rho:2.70,pr:0},'Steel (mild/1045)':{E:200000,nu:.29,sy:350,rho:7.85,pr:0},'Stainless 304':{E:193000,nu:.29,sy:215,rho:8.0,pr:0}};
const BRG={'custom':null,'6800 (10×19×5)':[10,19,5],'6801 (12×21×5)':[12,21,5],'6802 (15×24×5)':[15,24,5],'6803 (17×26×5)':[17,26,5],'6804 (20×32×7)':[20,32,7],'6805 (25×37×7)':[25,37,7],'6806 (30×42×7)':[30,42,7],'6900 (10×22×6)':[10,22,6],'6901 (12×24×6)':[12,24,6],'6902 (15×28×7)':[15,28,7],'6903 (17×30×7)':[17,30,7],'6904 (20×37×9)':[20,37,9],'6905 (25×42×9)':[25,42,9],'608 (8×22×7)':[8,22,7],'607 (7×19×6)':[7,19,6],'606 (6×17×6)':[6,17,6],'605 (5×14×5)':[5,14,5],'625 (5×16×5)':[5,16,5],'626 (6×19×6)':[6,19,6],'6000 (10×26×8)':[10,26,8],'6001 (12×28×8)':[12,28,8],'6002 (15×32×9)':[15,32,9],'6003 (17×35×10)':[17,35,10],'6004 (20×42×12)':[20,42,12],'6005 (25×47×12)':[25,47,12],'MR105 (5×10×4)':[5,10,4],'MR126 (6×12×4)':[6,12,4]};
const mk=(o,v)=>Object.keys(o).map(k=>[k,k]);
// id, label, default, kind (n number | s select | c checkbox), step/options
const SPEC=[
['Gear geometry',[['N','Ring pins N (ratio = N−1)',21,'n',1],['pcd','Pin circle Ø (mm)',60,'n',.5],['pinOut','Ring pin exterior Ø – roller (mm)',6,'n',.1],['pinIn','Ring pin interior Ø – dowel (mm)',3,'n',.1],['E','Eccentricity E (mm)',1,'n',.05],['nd','Discs',2,'s',[1,2]],['discThk','Disc thickness (mm)',6,'n',.5],['pts','Profile points',900,'n',100],['gap','Axial clearance (mm)',.6,'n',.1]]],
['Output pins',[['outN','Output pins',6,'n',1],['outIn','Output pin interior Ø – dowel (mm)',3,'n',.1],['outOut','Output pin exterior Ø – roller/bearing (mm)',6,'n',.1],['Ro','Output pin circle radius (0 = auto)',0,'n',.1],['opThk','Output plate thickness (mm)',5,'n',.5],['opFloor','Plate floor above the pin pockets (mm)',1.5,'n',.1]]],
['Camshaft & bearing',[['camPre','Camshaft bearing preset','6803 (17×26×5)','s',Object.keys(BRG)],['camId','Bearing interior Ø (mm)',17,'n',.1],['camOd','Bearing exterior Ø (mm)',26,'n',.1],['camW','Bearing width (mm)',5,'n',.1],['shaftType','Motor shaft type','D shaft','s',['D shaft','Round shaft']],['tolShaft','Tolerance on shaft (mm, diametral)',.1,'n',.05],['camC0','Bearing static load rating C0 (N, optional)',0,'n',50]]],
['Tolerances',[['tolGen','General clearance (mm)',.15,'n',.05],['tolBrg','Bearing fit tolerance (mm)',.1,'n',.05],['tolPin','Pin hole tolerance (mm)',.1,'n',.05]]],
['Motor',[['motor','Motor','n17_40','s',Object.keys(MOT).map(k=>[k,MOT[k].n])],['cFace','Custom: face width (mm)',42.3,'n',.1],['cPitch','Custom: hole spacing (mm)',31,'n',.1],['cPilot','Custom: pilot Ø (mm)',22,'n',.1],['cShaft','Custom: shaft Ø (mm)',5,'n',.05],['cFlat','Custom: D flat-to-opposite-side (0 = round)',4.5,'n',.05],['cSL','Custom: shaft length (mm)',24,'n',1],['cScrew','Custom: screw','M3','s',Object.keys(SCREW)],['cT','Custom: holding torque (N·m)',.4,'n',.01],['cKg','Custom: motor mass (kg)',.3,'n',.01],['derate','Usable % of holding torque',70,'n',5],['rpm','Motor speed (rpm)',600,'n',50]]],
['Case, cap & screws',[['wallMin','Minimum case wall (mm)',4,'n',.5],['edge','Minimum distance from any hole to an outer wall (mm)',2,'n',.5],['floorThk','Case floor thickness (mm)',5,'n',.5],['cavClr','Cavity clearance past pins (mm)',1.5,'n',.5],['ddCase','Ring dowel hole depth in case (mm)',3,'n',.5],['ddCap','Ring dowel hole depth in cap (mm)',3,'n',.5],['closeScrew','Case-closing screw','M3','s',Object.keys(SCREW)],['closeN','Closing screws',6,'n',1],['closeType','Closing holes in case','Heat-set inserts','s',['Heat-set inserts','Through holes']],['cbMotor','Counterbore motor screw heads',true,'c'],['capThk','Cap thickness (mm)',6,'n',.5]]],
['Output & cap bearing',[['capBrg','Bearing in the cap (off = solid output)',true,'c'],['capPre','Cap bearing preset','6804 (20×32×7)','s',Object.keys(BRG)],['capId','Cap bearing interior Ø (mm)',20,'n',.1],['capOd','Cap bearing exterior Ø (mm)',32,'n',.1],['capW','Cap bearing width (mm)',7,'n',.1],['hubSolid','Solid output hub Ø (mm)',18,'n',.5],['hubStick','Hub protrusion past cap (mm)',8,'n',.5],['hubBore','Hub through-bore Ø (mm, 0 = none)',0,'n',.5],['omN','Output mounting holes',4,'n',1],['omScrew','Output mounting screw','M3','s',Object.keys(SCREW)],['osType','Output shaft hole','D shaft','s',['D shaft','Round shaft','None']],['osD','Output shaft Ø (mm)',6,'n',.05],['osFlat','Output D flat-to-opposite-side (mm)',5.5,'n',.05],['osTol','Output shaft hole tolerance (mm, diametral)',.1,'n',.05],['osDepth','Output shaft hole depth (mm)',12,'n',1]]],
['Materials & loads',[['matDisc','Disc & camshaft material','PLA','s',Object.keys(MAT)],['matCase','Case, cap & output plate','PLA','s',Object.keys(MAT)],['pinMat','Pins & rollers','Steel (mild/1045)','s',Object.keys(MAT)],['kd','Print strength factor (printed parts)',.6,'n',.05],['sf','Target safety factor',2,'n',.1],['tTarget','Target output torque (N·m, 0 = motor max)',3,'n',.1],['eta','Efficiency η',.8,'n',.05]]],['Load to move',[['useLoad','Use this load as the target torque',false,'c'],['loadM','Load mass at the end of the lever (kg)',0,'n',.1],['loadL','Lever arm length (mm)',300,'n',10],['armM','Arm / link mass (kg, acts at half the length)',.3,'n',.05],['dynF','Dynamic factor (× for acceleration)',1.5,'n',.1]]]];
const DEF={};SPEC.forEach(s=>s[1].forEach(f=>DEF[f[0]]=f[2]));
// ---------- maths ----------
function prof(R,Rr,E,N,n){const o=[];for(let i=0;i<n;i++){const t=2*PI*i/n,psi=Math.atan2(Math.sin((1-N)*t),R/(E*N)-Math.cos((1-N)*t));o.push([R*Math.cos(t)-Rr*Math.cos(t+psi)-E*Math.cos(N*t),-R*Math.sin(t)+Rr*Math.sin(t+psi)+E*Math.sin(N*t)])}return o}
function curv(p){const n=p.length;let A=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const s=A>=0?1:-1,k=new Float64Array(n);
 for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-b[0],vy=c[1]-b[1],wx=c[0]-a[0],wy=c[1]-a[1];k[i]=s*2*(ux*vy-uy*vx)/((Math.hypot(ux,uy)*Math.hypot(vx,vy)*Math.hypot(wx,wy))||1)}return k}
const stdLen=l=>[4,5,6,8,10,12,14,16,18,20,25,30,35,40,45,50].find(x=>x>=l-1e-6)||Math.ceil(l/5)*5;
function analyze(P){
 const W=[],mot=P.motor=='custom'?{n:'Custom motor',face:P.cFace,pitch:P.cPitch,pilot:P.cPilot,shaft:P.cShaft,flat:P.cFlat,shaftLen:P.cSL,screw:P.cScrew,T:P.cT,kg:P.cKg}:MOT[P.motor];
 const N=Math.max(6,Math.round(P.N)),R=P.pcd/2,Rr=P.pinOut/2,Rrp=Rr+P.tolGen,E=P.E,nd=P.nd==1?1:2,ratio=N-1;
 const dM=MAT[P.matDisc],cM=MAT[P.matCase],pM=MAT[P.pinMat],kdOf=m=>m.pr?(m.kd||P.kd):1;
 const pr=prof(R,Rrp,E,N,Math.max(200,Math.round(P.pts))),pc=prof(R,Rrp,E,N,3600),kc=curv(pc);
 let rmin=1e9,rmax=0;pc.forEach(p=>{const r=Math.hypot(p[0],p[1]);if(r<rmin)rmin=r;if(r>rmax)rmax=r});
 if(E*N>=R*.98)W.push(['bad','Eccentricity is too large for this pin circle (E × N must stay below R). The disc profile will have cusps. Reduce E or increase the pin circle.']);
 let kmax=0;kc.forEach(k=>{if(k>kmax)kmax=k});if(kmax>0&&1/kmax<.5)W.push(['warn','Disc lobe tips are very sharp (radius '+(1/kmax).toFixed(2)+' mm). Reduce the roller Ø or increase E.']);
 const bs=SCREW[P.closeScrew],ms=SCREW[mot.screw]||SCREW.M3,os=SCREW[P.omScrew];
 const seatR=(P.camOd+P.tolBrg)/2,lobeD=P.camId-P.tolBrg,holeD=P.outOut+2*E+P.tolGen,holeR=holeD/2,wMinOut=Math.max(1.6,P.edge);
 let Ro=P.Ro;const lo=seatR+holeR+wMinOut,hi=rmin-holeR-wMinOut;if(!(Ro>0))Ro=(lo+hi)/2;
 if(hi<lo&&!(P.Ro>0))W.push(['bad','The output pin holes do not fit between the camshaft bearing bore and the disc root. Use a smaller bearing, smaller output pins, or a larger pin circle.']);
 const wallBore=Ro-holeR-seatR,wallRoot=rmin-(Ro+holeR);
 const rb=(mot.shaft+P.tolShaft)/2,isD=P.shaftType=='D shaft'&&mot.flat>0,fb=mot.flat-mot.shaft/2+P.tolShaft/2;
 const wallCam=lobeD/2-E-.2-rb;if(wallCam<P.edge)W.push([wallCam<1.2?'bad':'warn','Camshaft wall around the motor shaft bore is only '+wallCam.toFixed(2)+' mm. Use a bearing with a larger interior Ø or a smaller E.']);
 if(P.shaftType=='D shaft'&&!(mot.flat>0))W.push(['warn','This motor has a round shaft, so the camshaft bore is round (it needs a set screw or clamp).']);
 // heights
 const cbD=P.cbMotor?ms.hh+.5:0,tf=Math.max(P.floorThk,cbD+1.5,P.ddCase+1.5),g=P.gap,td=P.discThk;
 const zd1=tf+g,zd2=zd1+td+g,zStackEnd=nd==2?zd2+td:zd1+td,zop=zStackEnd+g,zcap=zop+P.opThk+g;
 const tcap=P.capBrg?Math.max(P.capThk,P.capW+1.5):P.capThk,hubD=P.capBrg?P.capId-P.tolBrg:P.hubSolid;
 const Rcav=R+Rr+P.cavClr,cH=P.closeType=='Through holes'?bs.clr:bs.ins,hr=Math.max(cH/2,(bs.head+.4)/2),wall=Math.max(P.wallMin,2*(hr+P.edge)),Rout=Rcav+wall,Rb=Rcav+wall/2,insD=bs.insL+1;
 const Rop=R-Rr-.8,hubLen=g+tcap+P.hubStick;
 const shOn=P.osType!='None',shRb=(P.osD+P.osTol)/2,shFb=P.osFlat-P.osD/2+P.osTol/2,shIsD=P.osType=='D shaft'&&P.osFlat<P.osD,shDepth=Math.max(2,Math.min(P.osDepth,hubLen+P.opThk-2)),pinDepth=Math.max(1,P.opThk-P.opFloor);
 const rLo=(shOn?shRb:(P.hubBore||0)/2)+os.tap/2+1.5,rHi=hubD/2-os.tap/2-P.edge,mR=rHi>=rLo?(rLo+rHi)/2:rHi,mPcd=2*Math.max(mR,os.tap);
 if(P.opFloor<.8||pinDepth<2.5)W.push(['warn','The output plate pin pockets are only '+pinDepth.toFixed(1)+' mm deep or the floor is thin. Increase the plate thickness for a firmer pin hold.']);
 if(shOn&&hubD/2-shRb<P.edge)W.push([hubD/2-shRb<1.2?'bad':'warn','The output hub wall around the shaft hole is only '+(hubD/2-shRb).toFixed(2)+' mm. Use a larger cap bearing/hub or a smaller shaft.']);
 if(shOn&&P.omN>0&&rHi<rLo-1e-6)W.push(['warn','The output mounting holes cannot stay '+P.edge+' mm from the hub\'s outer wall and 1.5 mm from the shaft hole. Use a bigger hub, a smaller shaft hole or smaller mounting screws.']);
 if(shOn&&P.hubBore>0)W.push(['warn','The hub through-bore is ignored because the output shaft hole is enabled.']);
 if(P.osType=='D shaft'&&P.osFlat>=P.osD)W.push(['warn','The D flat dimension must be smaller than the shaft Ø; the output hole will be round.']);
 if(P.capBrg&&hubD<P.camId*0+4)W.push(['bad','Hub is too small.']);
 if(Rop<Ro+P.outOut/2+1)W.push(['warn','The output plate is crowded by the ring pins. Use a larger pin circle or a smaller output pin circle.']);
 if(Rop-(Ro+(P.outIn+P.tolPin)/2)<P.edge)W.push(['warn','The output pin pockets are closer than '+P.edge+' mm to the edge of the output plate.']);
 if(Math.abs(mot.pitch/Math.SQRT2)+(ms.head+.4)/2>Rcav-P.edge)W.push(['bad','The motor screw heads would sit closer than '+P.edge+' mm to the cavity wall. Increase the pin circle or cavity clearance.']);
 let hit=false;for(let k=0;k<N&&!hit;k++){const a=2*PI*k/N,px=R*Math.cos(a),py=R*Math.sin(a);for(const sx of[-1,1])for(const sy of[-1,1])if(Math.hypot(px-sx*mot.pitch/2,py-sy*mot.pitch/2)<ms.head/2+P.pinIn/2+1)hit=true}
 if(hit)W.push(['bad','A motor screw hole collides with a ring-pin hole. Change the pin count, pin circle, or motor.']);
 if(P.closeType!='Through holes'&&insD>zcap-tf)W.push(['warn','Heat-insert pocket is deeper than the case rim.']);
 if(P.wallMin<2)W.push(['warn','Case wall under 2 mm may print weak.']);
 if(Math.min(wallBore,wallRoot)<P.edge-1e-6)W.push([Math.min(wallBore,wallRoot)<1.2?'bad':'warn','Disc webs are thinner than '+P.edge+' mm (bore side '+wallBore.toFixed(2)+' mm, root side '+wallRoot.toFixed(2)+' mm).']);
 if(P.camW>td)W.push(['bad','Camshaft bearing is wider than the disc.']);
 if(P.capBrg&&hubD>Rop*2-4)W.push(['bad','Cap bearing is too large for the output plate.']);
 // loads
 const Tload=(P.loadM*P.loadL/1000+P.armM*P.loadL/2000)*9.81*P.dynF,tT=P.useLoad?Tload:P.tTarget,Tmot=mot.T*P.derate/100,Tout_max=Tmot*ratio*P.eta,Tan=tT>0?tT:Tout_max,Tin=Tan/(ratio*P.eta);
 if(tT>0&&Tan>Tout_max)W.push(['warn','Target torque ('+Tan.toFixed(2)+' N·m) is higher than this motor can deliver ('+Tout_max.toFixed(2)+' N·m).']);
 const Td=Tan*1000/nd,K=Math.floor(N/2);let sL2=0;const L0=R-E;for(let k=0;k<=K;k++)sL2+=Math.pow(L0*Math.cos(PI*k/N),2);const Fmax=Td*L0/sL2;
 // Hertz contact at the pin positions (disc placed at phase 0 with centre (E,0))
 const Es=1/((1-dM.nu*dM.nu)/dM.E+(1-pM.nu*pM.nu)/pM.E),b=Math.max(1,td-.5);let pH=0,kH=0;
 for(let k=0;k<=K;k++){const a=2*PI*k/N,ax=R*Math.cos(a),ay=R*Math.sin(a);let bj=0,bd=1e9;for(let j=0;j<pc.length;j+=1){const d=Math.hypot(pc[j][0]+E-ax,pc[j][1]-ay);if(d<bd){bd=d;bj=j}}
  const inv=Math.max(1/Rr+kc[bj],.02/Rr),Fk=Fmax*Math.cos(PI*k/N),p=Math.sqrt(Fk/b*Es*inv/PI);if(p>pH){pH=p;kH=k}}
 const syD=dM.sy*kdOf(dM),syC=cM.sy*kdOf(cM),syP=pM.sy;
 const rows=[];const add=(n,v,u,al,note,pw)=>rows.push({n,v,u,al,f:al&&v>0?al/v:null,note,pw:pw||1});
 add('Disc–pin contact (Hertz)',pH,'MPa',1.67*syD,'Most loaded pin #'+kH+'. Allowable = 1.67 × yield (first-yield limit).',.5);
 const zs1=tf-P.ddCase/2,zs2=zcap+P.ddCap/2,Ls=zs2-zs1;let Mpin=0;[zd1+td/2].concat(nd==2?[zd2+td/2]:[]).forEach(zm=>{const a=zm-zs1;Mpin=Math.max(Mpin,Fmax*a*(Ls-a)/Ls)});
 add('Ring pin dowel bending',32*Mpin/(PI*Math.pow(P.pinIn,3)),'MPa',syP,'Dowel treated as simply supported between the case and cap holes.');
 const Fop=Tan*1000/Ro/Math.max(1,P.outN/2);let Mop=0;[zd1+td/2].concat(nd==2?[zd2+td/2]:[]).forEach(zm=>{Mop+=Fop/nd*(zop-zm)});
 add('Output pin bending',32*Mop/(PI*Math.pow(P.outIn,3)),'MPa',syP,'Cantilever from the output plate, half the pins loaded.');
 add('Output pin shear',4*Fop/3/(PI*P.outIn*P.outIn/4),'MPa',.58*syP,'Allowable = 0.58 × yield.');
 add('Output hole bearing stress (disc)',Fop/nd/(P.outOut*td),'MPa',syD,'Roller pressing on the disc hole wall.');
 const Fcam=Tin*1000/nd/E;
 add('Camshaft bearing radial load',Fcam,'N',P.camC0>0?P.camC0:null,P.camC0>0?'Compared with the C0 rating you entered.':'Enter the bearing C0 rating to get a safety factor.');
 if(isD){const ch=2*Math.sqrt(Math.max(0,rb*rb-fb*fb)),eng=Math.min(mot.shaftLen-(tf+.3)-1,(nd==2?zStackEnd:zStackEnd)-(tf+.3)-2);add('Camshaft D-flat bearing stress',Tin*1000/(ch/4)/(ch*Math.max(1,eng)),'MPa',syD,'Torque carried by the flat of the D shaft.')}
 else rows.push({n:'Camshaft drive (round shaft)',v:null,u:'',al:null,f:null,note:'Torque transfer relies on a set screw or clamp, not calculated.'});
 add2(rows,'Disc web: bore to output hole',wallBore,'mm',wallRoot,'Disc web: output hole to lobe root',P.edge);
 rows.push({n:'Camshaft wall at the shaft bore',v:wallCam,u:'mm (min wall)',al:P.edge,f:wallCam/P.edge,geo:1,note:'Thinnest section of the eccentric lobe.'});
 const minF=Math.min(...rows.filter(r=>r.f!=null).map(r=>r.f));
 let Tstruct=Infinity,limName='';rows.forEach(r=>{if(r.f!=null&&!r.geo){const t=Tan*Math.pow(r.f/P.sf,1/(r.pw||1));if(t<Tstruct){Tstruct=t;limName=r.n}}});if(!isFinite(Tstruct)){Tstruct=Tout_max;limName='motor'}
 const ratioHint=ratio>=30?'high ratio: hard to back-drive':'moderate ratio: can often be back-driven';
 // motor recommendations
 const need=Tan/(ratio*P.eta)/(P.derate/100),recs=Object.keys(MOT).filter(k=>k!='custom'&&MOT[k].T>=need).sort((a,c)=>MOT[a].T-MOT[c].T).slice(0,5).map(k=>MOT[k]);
 const Rd=R*(N-1)/N,bklDeg=P.tolGen/Rd*180/PI;
 const D={N,R,Rr,Rrp,E,nd,ratio,pr,rmin,rmax,seatR,lobeD,holeD,Ro,rb,fb,isD,tf,zd1,zd2,zop,zcap,tcap,hubD,hubLen,shOn,shRb,shFb,shIsD,shDepth,pinDepth,mPcd,Rcav,Rout,Rb,wall,cH,insD,Rop,cbD,mot,ms,bs,os,td,g,zStackEnd,cam0:tf+.3};
 return{P,D,W,rows,minF,mot,Tmot,Tout_max,Tan,Tin,Fmax,pH,need,recs,bklDeg,ratioHint,Rd,Tstruct,Trated:Math.min(Tstruct,Tout_max),Tload,tT,limName,
  speed:P.rpm/ratio,power:Tan*(P.rpm/ratio)*2*PI/60,dowelL:zcap+P.ddCap-(tf-P.ddCase),rollerL:zcap-tf-.4,opDowelL:zop+pinDepth-(zd1-.3),
  screwL:stdLen(tcap-(P.closeType=='Through holes'?0:0)+(P.closeType=='Through holes'?zcap-tf+tf:bs.insL)-bs.hh*0-.5)}}
function add2(rows,n1,v1,u,v2,n2,min){[[n1,v1],[n2,v2]].forEach(([n,v])=>rows.push({n,v,u:'mm (min wall)',al:min,f:v/min,geo:1,note:'Printability check, minimum about '+min+' mm.'}))}

function massEst(A){const{P,D}=A,pi=PI,m=k=>MAT[k].rho/1000;
 const vCase=pi*(D.Rout**2*D.zcap-D.Rcav**2*(D.zcap-D.tf)),vCap=pi*D.Rout**2*D.tcap,vDisc=D.nd*pi*((D.rmax**2+D.rmin**2)/2)*D.td*.85,vCam=pi*(D.lobeD/2)**2*((D.nd==2?D.zStackEnd:D.zd1+D.td)-D.cam0)*.9,vPlate=pi*D.Rop**2*P.opThk+pi*(D.hubD/2)**2*D.hubLen;
 const printed=vCase*m(P.matCase)*.8+vCap*m(P.matCase)*.9+(vDisc+vCam)*m(P.matDisc)+vPlate*m(P.matCase)*.85;
 const st=MAT['Steel (mild/1045)'].rho/1000,pins=(D.N*pi*(P.pinIn/2)**2*A.dowelL+D.N*pi*((P.pinOut/2)**2-(P.pinIn/2)**2)*A.rollerL+P.outN*pi*(P.outIn/2)**2*A.opDowelL+P.outN*D.nd*pi*((P.outOut/2)**2-(P.outIn/2)**2)*D.td)*m(P.pinMat),
  brg=(D.nd*pi*(P.camOd**2-P.camId**2)/4*P.camW+(P.capBrg?pi*(P.capOd**2-P.capId**2)/4*P.capW:0))*st*.6;
 return(printed+pins+brg)/1000+(D.mot.kg||.3)}
// Summary used by the linkage analysis page
function spec(P0){const P={...DEF,...P0},A=analyze(P),D=A.D;
 return{ratio:D.ratio,eta:P.eta,Tstruct:A.Tstruct,Tmotor:A.Tout_max,motorT:A.Tmot,rpm:P.rpm,mass:massEst(A),dia:D.Rout*2,len:D.zcap+D.tcap+P.hubStick,sf:P.sf,motorName:D.mot.n,limName:A.limName,minF:A.minF}}
window.CYC={SCREW,MOT,MAT,BRG,SPEC,DEF,analyze,prof,spec,massEst};
})();
