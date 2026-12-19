var TH=THREE;
(()=>{
const M=(g,m)=>new TH.Mesh(g,m),
G=()=>new TH.Group(),
C=h=>new TH.Color(h),
V=a=>new TH.Vector3(a[0],a[1],a[2]),
S=Sun,
BG=TH.BoxGeometry,
CG=TH.CylinderGeometry,
SG=TH.SphereGeometry,
TG=TH.TorusGeometry,
CiG=TH.CircleGeometry,
PG=TH.PlaneGeometry,
BuG=TH.BufferGeometry,
F32=TH.Float32BufferAttribute,
MSM=TH.MeshStandardMaterial,
MBM=TH.MeshBasicMaterial,
TubeG=TH.TubeGeometry,
Cat=TH.CatmullRomCurve3,
ExtG=TH.ExtrudeGeometry;
const add=(o,p)=>(p.add(o),o)
const tube=(pts,r,mat,p,seg)=>
add(M(new TubeG(new Cat(pts.map(V)),seg||36,r,6),mat),p);
S.makeMaterials=spec=>{
const std=(color,rough,metal,extra)=>S.Art.mat(
color+'/'+rough+'/'+metal+'/'+(extra?extra.emissive:''),
()=>new MSM(Object.assign(
{color,roughness:rough,metalness:metal},extra||{})));
return{
primary:std(spec.primary,.31,.24),
shadowRed:std(0x912E25,.48,.15),
ivory:std(0xFFF0CF,.35,.18),
stripe:std(spec.stripe,.32,.25),
brass:std(0xD99843,.25,.64),
graphite:std(0x23343B,.47,.34),
rubber:std(0x17242B,.84,.02),
glass:std(0x184A5B,.17,.38),
filament:std(0xFFF6B0,.4,.1,
{emissive:0xFFAC37,emissiveIntensity:1.8}),
wingUnder:std(0xD7C5A8,.5,.12),
seam:std(0x854A35,.62,.08),
steel:std(0x809294,.31,.59),
leather:std(0x77472E,.82,.03)};
};
const catmull=(p0,p1,p2,p3,t)=>{
const t2=t*t,t3=t2*t;
return .5*((2*p1)+(-p0+p2)*t+
(2*p0-5*p1+4*p2-p3)*t2+
(-p0+3*p1-3*p2+p3)*t3);
};
S.loft=(sections,around,subdiv,colourAt)=>{
const rings=[];
for(let i=0;i<sections.length-1;i++)
for(let s=0;s<subdiv;s++){
const t=s/subdiv,
a=sections[Math.max(0,i-1)],
b=sections[i],c=sections[i+1],
d=sections[Math.min(sections.length-1,i+2)],
ring=[b[0]+(c[0]-b[0])*t];
for(let k=1;k<4;k++)ring.push(S.clamp(
catmull(a[k],b[k],c[k],d[k],t),
Math.min(b[k],c[k]),Math.max(b[k],c[k])));
rings.push(ring);
}
rings.push(sections[sections.length-1].slice());
const pos=[],col=[],idx=[],angs=[];
for(let j=0;j<around;j++)
angs.push(j/around*Math.PI*2);
[-.28,-.20].forEach(v=>{
const ba=Math.asin(v);
[ba,Math.PI-ba].forEach(x=>angs.push(
(x-.0015+6.2832)%6.2832,
(x+.0015+6.2832)%6.2832));
});
angs.sort((x,y)=>x-y);
angs.push(Math.PI*2);
rings.forEach(ring=>{
angs.forEach(ang=>{
const sn=Math.sin(ang);
pos.push(Math.cos(ang)*ring[2],
ring[1]+sn*ring[3],ring[0]);
const cc=colourAt(sn,ring[0]);
col.push(cc.r,cc.g,cc.b);
});
});
const stride=angs.length;
for(let r=0;r<rings.length-1;r++)
for(let j=0;j<stride-1;j++){
const a=r*stride+j,b=a+stride;
idx.push(a,a+1,b,b,a+1,b+1);
}
[0,rings.length-1].forEach((ri,end)=>{
const ring=rings[ri],ci=pos.length/3;
pos.push(0,ring[1],ring[0]);
const cc=colourAt(0,ring[0]);
col.push(cc.r,cc.g,cc.b);
for(let j=0;j<stride-1;j++){
const a=ri*stride+j;
if(end===0)idx.push(ci,a+1,a);
else idx.push(ci,a,a+1);
}
});
const geo=new BuG();
geo.setAttribute('position',new F32(pos,3));
geo.setAttribute('color',new F32(col,3));
geo.setIndex(idx);
geo.computeVertexNormals();
return geo;
};
S.wingGeometry=(stations,sign,spec,mats,paint)=>{paint=paint||{tipX:7.05*spec.span,stripes:true,ss:spec.span,ch:spec.chord,hinge:[[1.4,4.4,.57,.54],[4.6,7.75,.62,.58]]};
const steps=24,pos=[],col=[],idx=[],ivory=C(0xFFF0CF),under=C(0xD7C5A8),tip=C(spec.tip),stripe=C(spec.stripe);
const surf=(st,u,top)=>{if(paint.hinge){const ax=Math.abs(st[0])/paint.ss;for(const h of paint.hinge)if(ax>=h[0]&&ax<=h[1]){const hz=S.lerp(h[2],h[3],(ax-h[0])/(h[1]-h[0]))*paint.ch;u*=S.clamp((hz-st[2])/(st[3]-st[2]),0,1);break;}}
const lift=st[4]*Math.sin(Math.PI*Math.pow(u,.72));let y=st[1]+(top?lift:-lift*.35);
if(top&&paint.stripes&&((st[0]>=6.45*paint.ss&&st[0]<=6.61*paint.ss)||(st[0]>=6.83*paint.ss&&st[0]<=6.99*paint.ss)))y+=.012;
return[sign*st[0],y,S.lerp(st[2],st[3],u)];};
[true,false].forEach(top=>stations.forEach(st=>{for(let i=0;i<=steps;i++){const p=surf(st,i/steps,top),ax=Math.abs(st[0]);pos.push(p[0],p[1],p[2]);
let c=top?ivory:under;if(ax>paint.tipX)c=tip;if(top&&paint.stripes&&((ax>=6.45*paint.ss&&ax<=6.61*paint.ss)||(ax>=6.83*paint.ss&&ax<=6.99*paint.ss)))c=stripe;col.push(c.r,c.g,c.b);}}));
const stride=steps+1,rows=stations.length;
for(let side=0;side<2;side++){const base=side*rows*stride;for(let r=0;r<rows-1;r++)for(let i=0;i<steps;i++){const a=base+r*stride+i,b=a+stride;
if((side===0)===(sign>0))idx.push(a,a+1,b,b,a+1,b+1);else idx.push(a,b,a+1,b,b+1,a+1);}}
const rowA=(rows-1)*stride,rowB=rows*stride+(rows-1)*stride;
for(let i=0;i<steps;i++){const a=rowA+i,b=rowB+i;if(sign>0){if(i>0)idx.push(a,a+1,b);if(i<steps-1)idx.push(b,a+1,b+1);}else{if(i>0)idx.push(a,b,a+1);if(i<steps-1)idx.push(b,b+1,a+1);}}
const geo=new BuG();geo.setAttribute('position',new F32(pos,3));geo.setAttribute('color',new F32(col,3));geo.setIndex(idx);geo.computeVertexNormals();return geo;};
S.numberTexture=text=>S.Art.tex('num'+text,()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
g.clearRect(0,0,256,256);g.fillStyle='#FFF4D7';g.font='900 138px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,134);
const tex=new TH.CanvasTexture(cv);tex.anisotropy=4;tex.colorSpace=TH.SRGBColorSpace;return tex;});
const lampTex=()=>S.Art.tex('lamp',()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,32);
gr.addColorStop(0,'rgba(255,255,255,0.65)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new TH.CanvasTexture(cv);});
const vcMat=(r,m)=>S.Art.mat('vc'+r+'/'+m,()=>new MSM({vertexColors:true,roughness:r,metalness:m}));

const vcAdd=(geo,parent,classes)=>{const g=G(),col=geo.attributes.color.array,idx=geo.index.array,buckets=new Map();
for(let i=0;i<idx.length;i+=3){let r=0,gg=0,b=0;for(let k=0;k<3;k++){const o=idx[i+k]*3;r+=col[o];gg+=col[o+1];b+=col[o+2];}
let best=classes[0],bd=1e9;for(const cl of classes){const d=(r/3-cl[0].r)**2+(gg/3-cl[0].g)**2+(b/3-cl[0].b)**2;if(d<bd){bd=d;best=cl;}}
const key=best[1]+'/'+best[2];if(!buckets.has(key))buckets.set(key,{cl:best,idx:[]});buckets.get(key).idx.push(idx[i],idx[i+1],idx[i+2]);}
buckets.forEach(bk=>{const sub=new BuG();sub.setAttribute('position',geo.attributes.position);sub.setAttribute('normal',geo.attributes.normal);sub.setAttribute('color',geo.attributes.color);sub.setIndex(bk.idx);g.add(M(sub,vcMat(bk.cl[1],bk.cl[2])));});
parent.add(g);return g;};
const lamp=(c,x,y,z,color,parent)=>{const s=add(M(new SG(.085,12,10),new MBM({color})),parent||c.group);s.position.set(x,y,z);
const sprite=new TH.Sprite(new TH.SpriteMaterial({map:lampTex(),color,transparent:true,depthWrite:false}));sprite.scale.set(.47,.47,1);sprite.position.set(x,y,z);(parent||c.group).add(sprite);return s;};
const controlSurface=(c,sign,root,tip,parent)=>{const spec=c.spec,pivot=G();pivot.position.set(sign*root[0]*spec.span,root[1],root[2]*spec.chord);
const E=[root,tip].map(e=>[sign*(e[0]-root[0])*spec.span,e[1]-root[1],(e[2]-root[2])*spec.chord,(e[3]-root[2])*spec.chord]);
const U=[0,.16,.42,.72,1],P=[.45,1,.78,.38,.03],pos=[],col=[],idx=[],ivory=C(0xF4DFB4),under=C(0xD7C5A8);
[1,-1].forEach(sd=>E.forEach(e=>U.forEach((u,i)=>{const ch=e[3]-e[2],h=Math.min(.075,ch*.085);
pos.push(e[0],e[1]+(1-u)*.07-u*.01+sd*P[i]*h*(sd>0?1:.55),e[2]+ch*u);const cc=sd>0?ivory:under;col.push(cc.r,cc.g,cc.b);})));
const quad=(a,b,cc,d,f)=>{if(f)idx.push(a,cc,b,b,cc,d);else idx.push(a,b,cc,b,d,cc);};
for(let sd=0;sd<2;sd++)for(let i=0;i<4;i++)quad(sd*10+i,sd*10+i+1,sd*10+5+i,sd*10+6+i,(sd===0)===(sign<0));
quad(0,10,5,15,sign>0);quad(4,14,9,19,sign<0);
for(let j=0;j<4;j++){quad(j,j+1,10+j,11+j,sign>0);quad(5+j,6+j,15+j,16+j,sign<0);}
const geo=new BuG();geo.setAttribute('position',new F32(pos,3));geo.setAttribute('color',new F32(col,3));geo.setIndex(idx);geo.computeVertexNormals();
vcAdd(geo,pivot,[[ivory,.35,.18],[under,.5,.12]]);(parent||c.group).add(pivot);return pivot;};
S.buildWing=(c,sign)=>{const sp=c.spec,P=c.parts,pivot=G();P.wingPivots[sign>0?0:1]=pivot;c.group.add(pivot);
P.wings.push(vcAdd(S.wingGeometry(c.stations,sign,sp,c.mats),pivot,c.paintClasses));
const stationAt=ax=>{let i=0;while(i<c.stations.length-2&&c.stations[i+1][0]<ax)i++;const a=c.stations[i],b=c.stations[i+1],t=S.clamp((ax-a[0])/Math.max(.001,b[0]-a[0]),0,1);return a.map((v,k)=>S.lerp(v,b[k],t));};
const wingPoint=(ax,u,top)=>{const st=stationAt(ax),lift=st[4]*Math.sin(Math.PI*Math.pow(u,.72));return[sign*ax,st[1]+(top?lift+.007:-lift*.35-.007),S.lerp(st[2],st[3],u)];};
[1.6,4.55,5.7,6.3].forEach(sx=>[true,false].forEach(top=>{const pts=[];for(let i=0;i<=8;i++)pts.push(wingPoint(sx*sp.span,.05+i*.079,top));tube(pts,.009,c.mats.seam,pivot);}));
[true,false].forEach(top=>{const pts=[];for(let x=.85;x<=6.95;x+=.55)pts.push(wingPoint(x*sp.span,.30,top));tube(pts,.009,c.mats.seam,pivot);});
P[sign>0?'aileronR':'aileronL']=controlSurface(c,sign,[4.6,-.07,.62,1.28],[7.75,.42,.58,1.00],pivot);
P[sign>0?'flapR':'flapL']=controlSurface(c,sign,[1.4,-.12,.57,1.44],[4.4,-.08,.54,1.29],pivot);
[[1.4,-.12,.57,1.44,4.4,-.08,.54,1.29],[4.6,-.07,.62,1.28,7.75,.42,.58,1.00]].forEach(q=>{[true,false].forEach(top=>{const pts=[];
for(let i=0;i<=6;i++){const t=i/6,ax=S.lerp(q[0],q[4],t)*sp.span,hz=S.lerp(q[2],q[6],t)*sp.chord,st=stationAt(ax),u=S.clamp((hz-st[2])/Math.max(.01,st[3]-st[2]),.02,.98);pts.push(wingPoint(ax,u,top));}
tube(pts,.009,c.mats.seam,pivot);});
[[q[0],q[1],q[2],q[3]],[q[4],q[5],q[6],q[7]]].forEach(e=>tube([[sign*e[0]*sp.span,e[1]+.042,e[2]*sp.chord],[sign*e[0]*sp.span,e[1]+.042,e[3]*sp.chord]],.009,c.mats.seam,pivot,4));});
lamp(c,sign*8.34*sp.span,.51,.08*sp.chord,sign>0?0x54FFAC:0xFF453A,pivot);return pivot;};
S.buildEngine=(c,sign)=>{const sp=c.spec,P=c.parts,mt=c.mats,ex=sign*sp.engineX,ey=-.13;
const nacSections=[[-3.15,ey,.53,.53],[-2.70,ey,.76,.76],[-.94,ey,.755,.755],[-.86,ey,.754,.754],[.10,ey,.73,.73],[1.32,ey+.03,.43,.43]].map(s=>[s[0]*sp.chord,s[1],s[2]*sp.engineR,s[3]*sp.engineR]);
const nac=vcAdd(S.loft(nacSections,24,6,(ny,z)=>z<-.90*sp.chord?c.primary:c.graphiteC),c.group,[[c.primary,.31,.24],[c.graphiteC,.47,.34]]);nac.position.x=ex;
const trim=add(M(new TG(.757*sp.engineR,.027,8,36),mt.brass),c.group);trim.position.set(ex,ey,-.90*sp.chord);
const ring=add(M(new TG(.76*sp.engineR,.055,10,36),mt.brass),c.group);ring.position.set(ex,ey,-3.16*sp.chord);
const rad=add(M(new CiG(.62*sp.engineR,28),mt.graphite),c.group);rad.position.set(ex,ey,-3.14*sp.chord);rad.rotation.y=Math.PI;
for(let f=0;f<12;f++){const fin=add(M(new BG(.055,.48,.06),mt.brass),c.group),a=f/12*Math.PI*2;
fin.position.set(ex+Math.cos(a)*.34*sp.engineR,ey+Math.sin(a)*.34*sp.engineR,-3.17*sp.chord);fin.rotation.z=a+Math.PI/2;}
for(let e=0;e<6;e++){const pipe=add(M(new CG(.074,.074,.34,8),mt.graphite),c.group);
pipe.position.set(ex+(e<3?1:-1)*.70*sp.engineR,ey-.37,(-.7+(e%3)*.35)*sp.chord);pipe.rotation.x=Math.PI/2-.31;P.exhausts.push(pipe);}
const prop=G();prop.position.set(ex,ey,-3.38*sp.chord);
const spinner=M(new SG(.26,20,14),mt.ivory);spinner.scale.set(1,1,1.42);spinner.position.z=-.12;prop.add(spinner);
for(let b=0;b<3;b++){const ta=b*Math.PI*2/3,blade=M(c.bladeGeo,c.bladeMat);blade.rotation.z=ta;prop.add(blade);
const tipMesh=M(c.tipGeo,c.tipMat);tipMesh.position.set(-Math.sin(ta)*1.405,Math.cos(ta)*1.405,.01);tipMesh.rotation.z=ta;prop.add(tipMesh);}
c.group.add(prop);P.props.push(prop);
const disc=M(new CiG(1.55,36),new MBM({color:0xD9D2B8,transparent:true,opacity:0,side:TH.DoubleSide,depthWrite:false}));
disc.position.copy(prop.position);c.group.add(disc);P.propDiscs.push(disc);return prop;};
S.buildTail=c=>{const sp=c.spec,P=c.parts,mt=c.mats,cz=5.18*sp.len;
const stab=[[0.3,.47,4.47,5.90,.16],[1.8,.47,4.62,5.86,.13],[2.53,.499,4.813,5.778,.095],[2.55,.500,4.818,5.776,.095],[2.72,.507,4.863,5.757,.086],[3.05,.52,4.95,5.72,.07]]
.map(s=>[s[0]*sp.span,s[1],cz+(s[2]-5.18)*sp.chord,cz+(s[3]-5.18)*sp.chord,s[4]]);
[1,-1].forEach(sign=>vcAdd(S.wingGeometry(stab,sign,Object.assign({},sp,{tip:sp.primary}),mt,
{tipX:2.53*sp.span,stripes:false,ss:1,ch:1,hinge:[[.15*sp.span,2.72*sp.span,cz+.34*sp.chord,cz+.24*sp.chord]]}),c.group,c.paintClasses));
const elevator=G();elevator.position.set(0,.47,cz+.34*sp.chord);
[1,-1].forEach(sign=>{const half=controlSurface(c,sign,[.15,.47,(cz+.34*sp.chord)/sp.chord,(cz+.71*sp.chord)/sp.chord],
[2.72,.50,(cz+.24*sp.chord)/sp.chord,(cz+.57*sp.chord)/sp.chord],c.group);
c.group.remove(half);half.position.set(sign*.15*sp.span,-.03,0);elevator.add(half);});
c.group.add(elevator);P.elevator=elevator;
[1,-1].forEach(sign=>tube([[sign*.18*sp.span,.565,cz+.34*sp.chord],[sign*1.5*sp.span,.575,cz+.29*sp.chord],[sign*2.50*sp.span,.582,cz+.26*sp.chord]],.009,mt.seam,c.group));
const outline=[[4.32,.42],[4.69,1.65],[5.24,2.27],[5.88,2.22],[6.02,.52]],fy=sp.finScale||1,numTex=S.numberTexture(sp.mark);
const finGeo=(pts,depth,bev)=>{const shape=new TH.Shape();pts.forEach((pt,i)=>{if(i===0)shape.moveTo(pt[0]*sp.len,pt[1]*fy);else shape.lineTo(pt[0]*sp.len,pt[1]*fy);});
shape.closePath();return new ExtG(shape,{depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2});};
(sp.fins===2?[sp.finX,-sp.finX]:[0]).forEach(fx=>{
const fin=add(M(finGeo(outline,.05,.045),mt.primary),c.group);fin.rotation.y=-Math.PI/2;fin.position.x=fx+.025;
const band=add(M(finGeo([[4.78,1.46],[4.87,1.62],[4.95,1.77],[5.92,1.77],[5.93,1.62],[5.94,1.46]],.17,.01),mt.ivory),c.group);
band.rotation.y=-Math.PI/2;band.position.x=fx+.085;
const rudder=G();rudder.position.set(fx,1.22*fy,5.60*sp.len);
const rudMesh=M(finGeo([[5.62,.52],[5.70,2.20],[5.88,2.22],[6.02,.52]],.13,.01),mt.primary);
rudMesh.rotation.y=-Math.PI/2;rudMesh.position.set(.065,-1.22*fy,-5.60*sp.len);rudder.add(rudMesh);c.group.add(rudder);P.rudders.push(rudder);
const rSeam=add(M(new BG(.15,1.38,.022),mt.shadowRed),c.group);rSeam.position.set(fx,1.26*fy,5.585*sp.len);rSeam.scale.y=fy;
(sp.fins===2?[Math.sign(fx)]:[1,-1]).forEach(side=>{const num=M(new PG(.82,.78),
new MBM({map:numTex,transparent:true,alphaTest:.25,depthWrite:false}));
num.position.set(fx+side*.076,1.02*fy,5.28*sp.len);num.rotation.y=side>0?Math.PI/2:-Math.PI/2;c.group.add(num);});});
lamp(c,0,.5,6.21*sp.len,0xFFF4DA);};
S.buildGear=c=>{const sp=c.spec,P=c.parts,mt=c.mats;
[1,-1].forEach(sign=>{const gear=G();gear.position.set(sign*sp.engineX,-.55,-.35);
const strut=M(new CG(.075,.075,1.05,10),mt.brass);strut.position.y=-.42;gear.add(strut);
const oleo=M(new CG(.05,.05,.42,10),mt.steel);oleo.position.y=-.68;gear.add(oleo);
const fairing=M(new SG(1,20,14),mt.primary);fairing.scale.set(.165,.54,.41);fairing.position.set(0,-.44,.09);gear.add(fairing);
const spat=M(new SG(1,20,12),mt.primary);spat.scale.set(.175,.20,.47);spat.position.set(0,-.52,.03);gear.add(spat);
const fork=M(new BG(.30,.44,.1),mt.graphite);fork.position.y=-.86;gear.add(fork);
const wheel=G();wheel.position.y=-.78;
const tyre=M(new CG(.39,.39,.25,24),mt.rubber);tyre.rotation.z=Math.PI/2;wheel.add(tyre);
const hub=M(new CG(.18,.18,.27,16),mt.graphite);hub.rotation.z=Math.PI/2;wheel.add(hub);
const axle=M(new CG(.085,.085,.31,14),mt.steel);axle.rotation.z=Math.PI/2;wheel.add(axle);
gear.add(wheel);P.wheels.push(wheel);c.group.add(gear);P.gearGroups.push(gear);});
const tailGear=G();tailGear.position.set(0,.1,5.45*sp.len);
const tStrut=M(new CG(.05,.05,1.62,8),mt.brass);tStrut.position.y=-.81;tailGear.add(tStrut);
const tFairing=M(new SG(1,16,12),mt.primary);tFairing.scale.set(.06,.46,.13);tFairing.position.set(0,-.82,.04);tailGear.add(tFairing);
const tAxle=M(new CG(.06,.06,.18,12),mt.steel);tAxle.rotation.z=Math.PI/2;tAxle.position.y=-1.62;tailGear.add(tAxle);
const tWheel=G();tWheel.position.y=-1.62;const tTyre=M(new CG(.20,.20,.14,24),mt.rubber);tTyre.rotation.z=Math.PI/2;tWheel.add(tTyre);
tailGear.add(tWheel);P.wheels.push(tWheel);c.group.add(tailGear);P.gearGroups.push(tailGear);};
S.buildDayliner=sp=>{const mt=S.makeMaterials(sp),group=G();
const P={group,mats:mt,spec:sp,cockpitHide:[],wings:[],wingPivots:[],props:[],propDiscs:[],exhausts:[],spoolLoops:[],spoolRotors:[],spools:[],rudders:[],gearGroups:[],wheels:[],scratches:[],contactY:-1.72,propClearance:.07};
const primary=C(sp.primary),ivoryC=C(0xFFF0CF),stripeC=C(sp.stripe),graphiteC=C(0x23343B),underC=C(0xD7C5A8);
const bladeShape=new TH.Shape();bladeShape.moveTo(-.09,.18);bladeShape.quadraticCurveTo(-.09,.9,-.055,1.40);
bladeShape.quadraticCurveTo(0,1.52,.055,1.40);bladeShape.quadraticCurveTo(.09,.9,.09,.18);bladeShape.closePath();
const bladeMat=mt.graphite.clone(),tipMat=mt.stripe.clone();bladeMat.transparent=tipMat.transparent=true;bladeMat.side=TH.DoubleSide;
const c={spec:sp,mats:mt,group,parts:P,primary,ivoryC,stripeC,graphiteC,bladeMat,tipMat,
bladeGeo:new TH.ShapeGeometry(bladeShape),tipGeo:new BG(.18,.23,.02),
paintClasses:[[primary,.31,.24],[ivoryC,.35,.18],[stripeC,.32,.25],[underC,.5,.12],[graphiteC,.47,.34]],
stations:(()=>{const base=[[.65,-.02,-2.15,1.5,.48],[2.9,-.3,-1.96,1.32,.45],[5.7,.03,-1.48,1.23,.31],[7.9,.44,-.86,.98,.19],[8.4,.52,-.36,.51,.08]];
return [.65,1.4,2.9,4.4,4.6,5.7,6.44,6.46,6.6,6.62,6.82,6.84,6.98,7,7.04,7.06,7.75,7.9,8.4].map(x=>{let i=0;while(i<3&&base[i+1][0]<x)i++;const a=base[i],b=base[i+1],t=(x-a[0])/(b[0]-a[0]);
return[x*sp.span,S.lerp(a[1],b[1],t),S.lerp(a[2],b[2],t)*sp.chord,S.lerp(a[3],b[3],t)*sp.chord,S.lerp(a[4],b[4],t)];});})()};
const sections=[[-6.3,.03,.08,.08],[-5.9,.04,.57,.57],[-5.2,.06,.87,.83],[-3.6,.09,1.00,.96],[-1.2,.10,1.06,1.01],[1.1,.09,.94,.94],[3.1,.18,.66,.68],[5.4,.37,.34,.39],[6.3,.45,.11,.16]]
.map(s=>[s[0]*sp.len,s[1],s[2]*sp.width,s[3]]);
P.fuselage=vcAdd(S.loft(sections,32,8,ny=>ny<-.28?ivoryC:ny<-.20?stripeC:primary),group,c.paintClasses);
S.buildWing(c,1);S.buildWing(c,-1);S.buildEngine(c,1);S.buildEngine(c,-1);
const canopy=add(M(new SG(1,28,18,0,Math.PI*2,0,Math.PI/2),mt.glass),group);
canopy.scale.set(.83*sp.width,.86,1.72*sp.len);canopy.position.set(0,.85,-2.30*sp.len);P.canopy=canopy;P.cockpitHide.push(canopy);
const glintMat=new MBM({color:0x8ABCC4,transparent:true,opacity:.55});
[-.34,.30].forEach(gx=>{const pts=[];for(let z=-3.5;z<=-1.1;z+=.4)pts.push([gx*sp.width,.85+.86*Math.sqrt(Math.max(.01,1-(gx/.83)**2-((z+2.3)/1.72)**2))+.004,z*sp.len]);
P.cockpitHide.push(tube(pts,.0075,glintMat,group,32));});
const coaming=add(M(new CG(1,1.07,.24,36,1,true),mt.primary),group);
coaming.scale.set(.780*sp.width,1,1.700*sp.len);coaming.position.set(0,.76,-2.30*sp.len);P.cockpitHide.push(coaming);
[[.850,.032,mt.brass],[.795,.030,mt.graphite]].forEach(rim=>{const sill=add(M(new TG(1,rim[1],10,48),rim[2]),group);
sill.rotation.x=Math.PI/2;sill.scale.set(.795*sp.width,1.700*sp.len,1);sill.position.set(0,rim[0],-2.30*sp.len);P.cockpitHide.push(sill);});
[-3.05,-2.3,-1.55].forEach(z=>{const f=Math.sqrt(Math.max(.05,1-((z+2.3)/1.72)**2)),pts=[];
for(let i=0;i<16;i++){const a=Math.PI*i/15;pts.push([.83*sp.width*f*Math.cos(a),.85+.86*f*Math.sin(a),z*sp.len]);}
P.cockpitHide.push(tube(pts,.032,mt.brass,group,32));});
const spinePts=[];for(let z=-3.62;z<=-.98;z+=.44)spinePts.push([0,.85+.86*Math.sqrt(Math.max(.05,1-((z+2.3)/1.72)**2))+.01,z*sp.len]);
P.cockpitHide.push(tube(spinePts,.03,mt.ivory,group,32));
const spool=(x,y,z,radius,length,loops)=>{const g=G();g.position.set(x,y,z);const rotor=G();g.add(rotor);P.spoolRotors.push(rotor);
const core=M(new CG(radius,radius,length,24),mt.graphite);core.rotation.z=Math.PI/2;rotor.add(core);
[1,-1].forEach(sign=>{const discM=M(new CG(radius+.14,radius+.14,.10,28),mt.brass);
discM.rotation.z=Math.PI/2;discM.position.x=sign*(length/2+.03);rotor.add(discM);
const leg=M(new BG(.09,.55,.3),mt.graphite);leg.position.set(sign*(length/2-.1),-.55,0);g.add(leg);
const faceX=sign*(length/2+.082);
[[radius+.135,.030,mt.graphite],[(radius+.14)*.74,.020,mt.graphite],[(radius+.14)*.46,.018,mt.ivory]].forEach(rg=>{
const ringM=M(new TG(rg[0],rg[1],8,40),rg[2]);ringM.rotation.y=Math.PI/2;ringM.position.x=faceX;rotor.add(ringM);});
for(let sp=0;sp<6;sp++){const sa=sp/6*Math.PI*2+.26,sd=(radius+.14)*.52,spoke=M(new BG(.032,radius+.06,.062),mt.graphite);
spoke.position.set(faceX,Math.cos(sa)*sd,Math.sin(sa)*sd);spoke.rotation.x=sa;rotor.add(spoke);}
const hubM=M(new CG(.135,.135,.17,20),mt.graphite);hubM.rotation.z=Math.PI/2;hubM.position.x=sign*(length/2+.10);rotor.add(hubM);
const cap=M(new CG(.062,.062,.20,14),mt.ivory);cap.rotation.z=Math.PI/2;cap.position.x=sign*(length/2+.115);rotor.add(cap);});
const marker=M(new BG(.04,.22,.07),mt.brass);marker.position.set(length/2+.09,(radius+.14)*.55,0);rotor.add(marker);
for(let i=0;i<loops;i++){const loop=M(new TG(radius+.01,.035,8,36),mt.filament.clone());
loop.rotation.y=Math.PI/2;loop.position.x=-length/2+.08+i*(length-.16)/Math.max(1,loops-1);rotor.add(loop);P.spoolLoops.push(loop);}
group.add(g);P.cockpitHide.push(g);P.spools.push(g);return g;};
const mainSpool=spool(0,1.0,.90*sp.len,.47,1.46,sp.loops);
P.spool=sp.spools>1?spool(0,.88,2.12,.40,1.16,11):mainSpool;
P.threadOutlet=new TH.Object3D();
P.threadOutlet.position.copy(P.spool.position);P.threadOutlet.position.y+=sp.spools>1?.445:.515;group.add(P.threadOutlet);
S.buildTail(c);S.buildGear(c);
[1,-1].forEach(sign=>{const sg=G();[.38,.53,.29].forEach((len,i)=>{const sc=M(new BG(len,.015,.05),mt.graphite);
sc.position.set(sign*(1.6+i*.3),.16,-.6+i*.45);sc.rotation.y=sign*.5;sg.add(sc);});sg.visible=false;P.wingPivots[sign>0?0:1].add(sg);P.scratches.push(sg);});
const frame=G();P.cockpitFrame=frame;frame.visible=false;
const frameMat=S.Art.mat('frame',()=>new MSM({color:0x3D5A66,roughness:.5,metalness:.35,emissive:0x16262E}));
[1,-1].forEach(sign=>{tube([[sign*.77,.88,-2.74],[sign*.68,1.42,-3.18],[sign*.60,1.92,-3.47],[sign*.30,2.08,-3.60],[0,2.14,-3.64]],.042,frameMat,frame,40);
tube([[sign*.72,.90,-2.76],[sign*.63,1.44,-3.20],[sign*.56,1.90,-3.48],[sign*.28,2.13,-3.61],[0,2.19,-3.65]],.018,mt.ivory,frame,40);
const va=V([sign*.77,.88,-2.74]),vb=V([sign*1.18,.58,-2.30]),d=vb.clone().sub(va);
const side=M(new CG(.032,.032,d.length(),10),frameMat);side.position.copy(va).add(vb).multiplyScalar(.5);
side.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),d.normalize());frame.add(side);});
const dash=M(new BG(2.35,.13,1.0),mt.leather);dash.position.set(0,.60,-2.85);dash.rotation.x=.16;frame.add(dash);
const dashEdge=M(new BG(2.35,.045,.07),mt.steel);dashEdge.position.set(0,.70,-3.32);frame.add(dashEdge);group.add(frame);
group.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingSphere();const bs=o.geometry.boundingSphere;
o.castShadow=!!bs&&bs.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)>.9;}});
frame.traverse(o=>{o.castShadow=false;});
const B=S.batch,hg=G();P.cockpitHide.forEach(m=>{if(m.parent===group)hg.add(m);});group.add(hg);B(hg);P.cockpitHide=[hg];
B(group,[P.elevator,frame,hg].concat(P.wingPivots,P.props,P.propDiscs,P.rudders,P.gearGroups));
P.propMats=[];P.props.forEach(prop=>B(prop).forEach(m=>{if(m.material.transparent)P.propMats.push(m.material);}));
P.spoolRotors.forEach(r=>B(r,P.spoolLoops));
P.wingPivots.forEach((p,i)=>B(p,[i===0?P.aileronR:P.aileronL,i===0?P.flapR:P.flapL,P.scratches[i]]));
[P.aileronL,P.aileronR,P.flapL,P.flapR,P.elevator,frame].concat(P.rudders,P.scratches,P.wheels).forEach(g=>B(g));
P.gearGroups.forEach(g=>B(g,P.wheels));return P;};
S.animateAircraft=(P,st,t)=>{const p=st.plane,ctl=st.controls;
const dt=S.clamp(t-(P._t==null?t:P._t),0,.1);P._t=t;
if(p.crashed&&P._crashAngle==null)P._crashAngle=p.propAngle;if(!p.crashed)P._crashAngle=null;
const angle=p.crashed?P._crashAngle:p.propAngle;
P.props.forEach((prop,i)=>{prop.rotation.z=angle*(i===0?1:-1);});
const blur=S.smoothstep(700,780,p.rpm);P.propMats.forEach(m=>{m.opacity=1-.82*blur;});
P.propDiscs.forEach(disc=>{disc.material.opacity=.09*blur;});
const threading=(st.objective&&st.objective.threadActive)||(ctl&&ctl.thread);
P._spoolAngle=(P._spoolAngle||0)+(p.crashed?0:dt*(threading?7.8:.65));
P.spoolRotors.forEach(r=>{r.rotation.x=-P._spoolAngle;});
const bankIn=ctl?(ctl.bank||ctl.mouseBank||0):0,pitchIn=ctl?(ctl.pitch||ctl.mousePitch||0):0;
P.aileronR.rotation.x=-bankIn*S.rad(19);P.aileronL.rotation.x=bankIn*S.rad(19);
P.flapR.rotation.x=P.flapL.rotation.x=S.rad(p.flaps*15);P.elevator.rotation.x=-pitchIn*S.rad(16);
P.rudders.forEach(r=>{r.rotation.y=(ctl?ctl.rudder:0)*S.rad(18);});
const eased=S.smoothstep(0,1,1-p.gear);
P.gearGroups.forEach(g=>{g.rotation.x=eased*S.rad(88);g.visible=true;});
P.wheels.forEach(w=>{w.rotation.x=p.wheelAngle;});
P.wingPivots.forEach((pivot,i)=>{const side=i===0?1:-1;
pivot.rotation.z=p.crashed&&side===(p.struckSide||1)?-side*S.rad(17):0;});
const ratio=S.clamp(p.charge/Math.max(1,p.capacity),0,1),n=P.spoolLoops.length;
const pulse=st.screen==='debrief'&&st.result&&st.result.success?.75+.45*Math.sin(t*Math.PI*2*.65):1;
P.spoolLoops.forEach((loop,i)=>{const fill=p.crashed?0:S.clamp(ratio*n-i,0,1);
loop.material.emissiveIntensity=p.crashed?0:.08+fill*1.82*pulse;loop.material.color.setHex(fill>0?0xFFF6B0:0x6A5A3A);});
P.scratches[0].visible=p.integrity.wingR<60;P.scratches[1].visible=p.integrity.wingL<60;};
})();
