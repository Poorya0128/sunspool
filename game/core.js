var Sun=window.Sun=window.Sun||{};
(()=>{
var N=Sun
N.Art={cache:new Map(),
mat(k,f){
var c=this.cache
if(!c.has(k))c.set(k,f())
return c.get(k)
},
tex(k,f){return this.mat(k,f)}}
N.clamp=(v,a,b)=>v<a?a:v>b?b:v
N.lerp=(a,b,t)=>a+(b-a)*t
N.smooth=(cur,target,response,dt)=>
cur+(target-cur)*(1-Math.exp(-response*dt))
N.smoothstep=(a,b,v)=>{
var t=N.clamp((v-a)/(b-a),0,1)
return t*t*(3-2*t)
}
N.wrapAngle=a=>{
while(a>Math.PI)a-=Math.PI*2
while(a<-Math.PI)a+=Math.PI*2
return a
}
N.deg=r=>r*180/Math.PI
N.rad=d=>d*Math.PI/180
N.seedRandom=seed=>{
var s=seed>>>0
return()=>{
s=(s+0x6D2B79F5)>>>0
var t=s
t=Math.imul(t^(t>>>15),t|1)
t^=t+Math.imul(t^(t>>>7),t|61)
return((t^(t>>>14))>>>0)/4294967296
}
}
N.fmtClock=sec=>{
sec=Math.max(0,Math.ceil(sec))
var m=Math.floor(sec/60),s=sec%60
return m+':'+(s<10?'0':'')+s
}
N.DISTRICT_NAMES=[
'Copper Steps','Blue Market','Bell Gardens','West Arcade',
'Glassworks','Orchid Row','Flood Library','Clock Harbour',
'Ember Baths','Silk Exchange','North Foundry','Last Lantern'];
N.districtCentre=i=>{
var r=Math.floor(i/2)
return{x:(i%2?1:-1)*(510+80*Math.sin(r*1.7)),z:-450-910*r}
}
N.RUNWAYS=[{name:'Crown Quay',x:0,y:18,z:600},
{name:'High Lantern',x:0,y:18,z:-5850}]
N.terrainHeight=(x,z)=>{
var d=Math.abs(x)-1250-170*Math.sin(z/630)
var a=N.smoothstep(0,1900,d)
var n=Math.sin(x/271+z/480)*76+Math.sin(z/180-x/390)*51+
Math.cos(x/93+z/127)*19
var h=-20+a*(820+n+240*Math.pow(Math.sin(z/770),2))
h+=730*N.smoothstep(6500,7900,-z)
h+=500*N.smoothstep(1500,2600,z)
return h
}
N.buildingLayout=()=>{
if(N._layout)return N._layout
var rng=N.seedRandom(731942),out=[]
var cols=[-108,-36,36,108],rows=[-205,-123,-41,41,123,205]
for(var d=0;d<12;d++){
var c=N.districtCentre(d),list=[]
for(var i=0;i<24;i++){
var w=39+Math.floor(rng()*17),dep=43+Math.floor(rng()*20)
var h=22+Math.floor(rng()*48)
if(i!==(d%2?11:8))list.push({
x:c.x+cols[i%4]+(rng()*12-6),
z:c.z+rows[Math.floor(i/4)]+(rng()*12-6),w,d:dep,h,
tone:Math.floor(rng()*5),crown:i%6===5})
}
out.push(list)
}
N._layout=out
return out
}
N.AIRCRAFT=[
{id:'marigold',name:'V-17 Marigold',mark:'17',maxSpeed:64,stall:23,
rollLimit:54,rollResp:3.8,capacity:100,fuel:60,loops:14,
primary:0xE74828,stripe:0xFFB935,tip:0xE74828,span:1,chord:1,
len:1,width:1,engineX:3.25,engineR:1,fins:2,finX:2.05,spools:1,
unlock:0,blurb:'Medium solar-thread dayliner. Forgiving, honest, bright.'},
{id:'saffron',name:'V-09 Saffron',mark:'09',maxSpeed:73,stall:21,
rollLimit:62,rollResp:4.7,capacity:80,fuel:48,loops:10,
primary:0xF5A629,stripe:0xA32E28,tip:0xF5A629,span:.86,chord:.9,
len:.91,width:1,engineX:2.72,engineR:1,fins:1,finX:0,finScale:1.24,
spools:1,unlock:3,blurb:'Agile courier. Fast hands, small spool, single fin.'},
{id:'bellfounder',name:'V-28 Bellfounder',mark:'28',maxSpeed:59,
stall:25,rollLimit:48,rollResp:3.1,capacity:130,fuel:76,loops:14,
primary:0x16777A,stripe:0xF6BE48,tip:0xFFF0CF,span:1.18,chord:1.16,
len:1,width:1.18,engineX:3.83,engineR:1.15,fins:2,finX:2.45,
spools:2,unlock:7,
blurb:'Heavy power carrier. Two spools, deep tanks, slow grace.'}];
N.UPGRADES=[
{name:'LONG TANK',desc:'+4 L fuel per level'},
{name:'FINE WINDING',desc:'Thread cost -6% per level'},
{name:'SOFT STRUTS',desc:'Landing sink tolerance +0.3 m/s'},
{name:'ROLL SERVO',desc:'Roll response +6% per level'},
{name:'GUST VANES',desc:'Gust amplitude -10% per level'},
{name:'DEEP CORE',desc:'Charge capacity +8 per level'}]
N.UPGRADE_COSTS=[350,650,950]
N.CONTRACTS=[
['FIRST THREAD',6,55,240,1,68,95,'Connect 2 links'],
['MARKET CURRENT',6,60,225,-3,72,96,'3 clean gates'],
['THE LOW ARCH',7,65,220,3,70,90,'Pass under viaduct'],
['GLASS RUN',7,70,215,-4,76,98,'4 connected links'],
['TWIN REFLECTION',8,75,230,4,72,92,'2 perfect gates'],
['ORCHID FREIGHT',7,65,225,-5,65,84,'Bank never above 40°'],
['THE QUIET STACKS',7,70,235,5,70,88,'Throttle ≤85% at gates'],
['CLOCK HARBOUR',8,80,205,-4,82,105,'Finish operation by 155s'],
['EMBER SHOWER',8,75,225,6,72,95,'Keep wings above 60%'],
['SILK CIRCUIT',8,85,220,-6,75,98,'5 consecutive clean gates'],
['FOUNDRY BLACKOUT',8,80,215,7,70,92,'Land with 15 L reserve'],
['LAST LANTERN',8,90,205,-7,78,100,'5 links and 2 perfect']];
N.BANK_CYCLE=[0,12,-14,18,-12,0,20,-16]
N.COLLECTORS=[[0,85,-180],[-85,109,-820],[74,96,-1450],
[0,75,-1980],[112,129,-2730],[-105,150,-3520],
[60,105,-3970],[0,76,-4380]]
N.RECEIVER=[0,53,-4690]
N.FEATS=N.DISTRICT_NAMES.map(
n=>({name:n.toUpperCase(),req:'Restore power to '+n})).concat([
{name:'FIRST GOLD',req:'Cross a loom perfectly'},
{name:'SIXFOLD',req:'Reach a ×6 multiplier'},
{name:'VELVET',req:'Make a velvet landing'},
{name:'DARK GLIDE',req:'Land safely with empty tanks'},
{name:'MASTER WEAVER',req:'Weave 6 links in one sortie'},
{name:'FULL DAYLIGHT',req:'Earn all 36 stars'}])
N.defaultCareer=()=>({version:1,credits:0,
best:Array(12).fill(0),stars:Array(12).fill(0),
restored:Array(12).fill(!1),upgrades:[0,0,0,0,0,0],
feats:Array(18).fill(!1),plane:0,difficulty:1,
precisionBest:Array(12).fill(0),awardedIds:[],
settings:{audio:75,muted:!1,prevAudio:75,music:!0,
mouse:!0,invert:!1,shake:!0,quality:'HIGH',
units:'AVIATION'},saveOk:!0})
N.DIFFICULTY=[{name:'CADET',wind:.7,gate:3,sink:1,score:.8},
{name:'PILOT',wind:1,gate:0,sink:0,score:1},
{name:'ACE',wind:1.25,gate:-3,sink:0,score:1.35}]
N.createState=()=>{
var S={screen:'title',mode:'campaign',tick:0,elapsed:0,
missionIndex:0,selectedMission:0,contract:null,
objective:null,plane:null,controls:null,
weather:{windX:0,gust:0},score:0,career:N.defaultCareer(),
camera:'chase',events:[],flightLog:[],trace:[],paused:!1,
helpReturn:'title',settingsReturn:'title',focusIndex:0,
confirm:null,message:'',messageUntil:0,radio:null,
result:null,auto:!1,startedAt:0}
Object.defineProperties(S,{
difficulty:{enumerable:!0,
get(){return S.career.difficulty},
set(v){S.career.difficulty=v}},
mission:{enumerable:!0,
get(){return S.selectedMission},
set(v){S.selectedMission=S.missionIndex=v}},
settings:{enumerable:!0,
get(){return S.career.settings},
set(v){S.career.settings=v}}})
return S
}
N.resetFlight=(S,index)=>{
if(index!=null)S.mission=index
if(N.makeContract){
S.contract=N.makeContract(S.missionIndex)
S.objective=N.newObjective?N.newObjective(S.contract):null
}
var spec=N.AIRCRAFT[S.career.plane]||N.AIRCRAFT[0]
if(N.planeUnlocked&&
!N.planeUnlocked(S.career,S.career.plane))spec=N.AIRCRAFT[0]
var p=S.plane=N.newPlane(spec,S.career)
if(S.contract&&S.contract.origin){
var o=S.contract.origin
p.x=p.prevX=o.x
p.z=p.prevZ=o.z+(S.contract.north?300:-300)
p.y=p.prevY=o.y+1.72
p.heading=S.contract.north?0:Math.PI
}
S.controls=N.newControls()
S.elapsed=S.tick=S.score=0
S.events=[];S.flightLog=[];S.trace=[]
S._traceAt=S._endAt=S._bankRelease=S._prevBankCmd=0
S._crashAt=-9
S.result=S.radio=null
S.message='';S.messageUntil=0
S.paused=S.auto=S._fuelWarned=S._engineWarned=!1
S._radioDone={}
return S
}
N.emit=(S,type,data)=>S.events.push({type,data:data||{},tick:S.tick})
N.newPlane=(spec,career)=>{
var up=career?career.upgrades:[0,0,0,0,0,0]
return{spec,x:0,y:19.72,z:600,heading:0,pitch:0,bank:0,
speed:0,vspeed:0,throttle:0,rpm:0,propAngle:0,gear:1,
gearTarget:1,flaps:0,onGround:!0,airborne:!1,
fuel:spec.fuel+4*up[0],fuelMax:spec.fuel+4*up[0],
charge:0,capacity:spec.capacity+8*up[5],
integrity:{engine:100,wingL:100,wingR:100,tank:100,gear:100},
stalled:!1,stallTime:0,recoverTime:0,crashed:!1,
crashCause:'',struckSide:1,landed:!1,touchdown:null,
wheelAngle:0,prevX:0,prevY:19.72,prevZ:600,
engineOut:!1,tailUp:0};
};
N.newControls=()=>({pitch:0,bank:0,rudder:0,throttleDelta:0,
brake:!1,thread:!1,mousePitch:0,mouseBank:0});
N.batch=(root,keep)=>{
var T=THREE,BA=T.BufferAttribute,ks=new Set(keep)
var bk=new Map(),orig=[]
root.updateMatrixWorld(1)
var inv=new T.Matrix4().copy(root.matrixWorld).invert()
const part=(b,geo,mtx,mul,tile)=>{
var g=geo.index?geo.toNonIndexed():geo.clone()
g.applyMatrix4(mtx)
g.attributes.normal||g.computeVertexNormals()
var n=g.attributes.position.count
g.attributes.uv||
g.setAttribute('uv',new BA(new Float32Array(n*2),2))
if(tile){
var uv=g.attributes.uv
for(var u=0;u<n;u++)
uv.setX(u,uv.getX(u)*tile[1]+tile[0])
}
var old=g.attributes.color
var col=new Float32Array(n*3),mc=[mul.r,mul.g,mul.b]
for(var i=0;i<n*3;i++)
col[i]=mc[i%3]*(old?old.array[i]:1)
g.setAttribute('color',new BA(col,3))
for(var k in g.attributes)
if('position normal uv color'.indexOf(k)<0)
g.deleteAttribute(k)
b.parts.push(g)
}
const walk=(o,vis)=>{
if(o!==root&&ks.has(o))return
vis=vis&&(o===root||o.visible)
var m=o.material
if(vis&&o.isMesh&&m&&!Array.isArray(m)&&
o.geometry.attributes.position){
var key=[m.type,Math.round((m.roughness||0)*100),
Math.round((m.metalness||0)*100),m.transparent,
m.opacity,m.side,m.depthWrite,m.map&&m.map.uuid,
m.emissiveMap&&m.emissiveMap.uuid,
m.emissive&&m.emissive.getHex(),m.emissiveIntensity,
o.castShadow,o.receiveShadow,o.renderOrder].join()
var b=bk.get(key)
if(!b){
b={mat:m,castShadow:o.castShadow,
receiveShadow:o.receiveShadow,
renderOrder:o.renderOrder,parts:[]}
bk.set(key,b)
}
var base=m.color?m.color.clone():new T.Color()
var local=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
if(o.isInstancedMesh){
var im=new T.Matrix4(),ic=new T.Color()
for(var i=0;i<o.count;i++){
o.getMatrixAt(i,im)
var mul=base.clone()
if(o.instanceColor){
ic.fromBufferAttribute(o.instanceColor,i)
mul.multiply(ic)
}
part(b,o.geometry,
new T.Matrix4().multiplyMatrices(local,im),
mul,m.userData.uvTile)
}
}else part(b,o.geometry,local,base,m.userData.uvTile)
orig.push(o)
}
o.children.forEach(c=>walk(c,vis))
}
walk(root,!0)
orig.forEach(o=>o.parent.remove(o))
var made=[]
bk.forEach(b=>{
var total=0
b.parts.forEach(g=>{
total+=g.attributes.position.count
})
var geo=new T.BufferGeometry();
['position','normal','uv','color'].forEach(k=>{
var sz=b.parts[0].attributes[k].itemSize
var arr=new Float32Array(total*sz),off=0
b.parts.forEach(g=>{
arr.set(g.attributes[k].array,off)
off+=g.attributes[k].array.length
})
geo.setAttribute(k,new BA(arr,sz))
})
geo.computeBoundingSphere()
var mat=b.mat.clone()
mat.color&&mat.color.setRGB(1,1,1)
mat.vertexColors=!0
var mesh=Object.assign(new T.Mesh(geo,mat),b)
root.add(mesh)
made.push(mesh)
})
return made
}
})();
