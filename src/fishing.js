import {T,V,G,world,box,ball,cone,rod,beam,ring,wood,bark,grain,brass,ivory,ink,TAU,sin,cos,pick,clamp,step,moving,tick,hot,lamp,light} from './kit.js'
import {ripple} from './flow.js'
export const pond={x:5.219,z:-.18,y:-2.21,width:.904,depth:2.407}
export function lakeRadius(x,z){return Math.hypot((x-pond.x)/pond.width,(z-pond.z)/pond.depth)}
const ruby=0xd24223,charcoal=0x432929,pewter=0x557479
let cast=-40,now=0
const tug=t=>step(.12,.43,t-cast)*step(1.82,.84,t-cast)
const up=V(0,1,0)

// The unit segment is the child of an animated group. Its local origin is
// one endpoint, so rotations don't pull the other end out of the paw.
function segment(p,c,r,r2=r,name=""){

 const g=G(p),delta=V()
 g.name=name
 rod(g,c,[0,0,0],[0,1,0],r,r2)
 g.userData.live=true
 return (a,b)=>{
  delta.subVectors(b,a)
  g.position.copy(a)
  g.scale.y=delta.length()
  g.quaternion.setFromUnitVectors(up,delta.normalize())
 }
}
export function anglerRig(p,head){
 const pivot=V(.043,.371,.309)
 const pole=G(p,...pivot.toArray())
 pole.name='fishing-pole'
 const endpoint=V(-1.197,.548,-.073)
 rod(pole,0xb06937,[.131,-.06,.008],endpoint.toArray(),.025,.009,10)
 rod(pole,bark,[.131,-.06,.008],endpoint.clone().multiplyScalar(.224).toArray(),.034,.027)
 for(let f of [.09,.244,.516,.776,.967]){
  const r=.028-.016*f
  rod(pole,brass,endpoint.clone().multiplyScalar(f).toArray(),endpoint.clone().multiplyScalar(f+.021).toArray(),r)
 }
 ball(pole,ink,...endpoint.toArray(),.016).name='line-eye'
 ring(pole,brass,-.096,-.014,.021,.041,.01)
 rod(pole,pewter,[-.096,-.014,-.014],[-.096,-.014,.028],.032)
 const right=V(0,0,0),left=endpoint.clone().multiplyScalar(.206)
 for(const grip of [left,right])ball(pole,charcoal,...grip.toArray(),.059,.055,.064)
 const elbow=V(-.244,.342,.111)
 for(const j of [-1,1]){
  const e=j<0?elbow:V(.22,.314,.111)
  rod(p,0xf87816,[j*.155,.463,.024],e.toArray(),.076,.065)
  ball(p,0xf87816,...e.toArray(),.065)
  if(j===1)rod(p,0xf87816,e.toArray(),pivot.toArray(),.066,.049)
 }
 const reach=segment(p,0xf87816,.066,.049)
 const float=G(p)
 float.name='bobber'
 ball(float,ruby,0,.006,0,.044,.061,.044)
 cone(float,ivory,0,.019,0,.039,.045,.021,14)
 cone(float,ink,0,.074,0,.01,.011,.051)
 ball(float,0xf7c33e,0,.106,0,.018)
 const floatBase=p.worldToLocal(V(5.896,pond.y,-.043))
 const upper=segment(p,0x524037,.005,.005,"leader"),lower=segment(p,0x524037,.005,.005,"tippet")
 const tip=V(),bend=V(),tie=V(),wrist=V()
 let last=-1
 moving(pole,t=>{
  now=t
  const jerk=tug(t),elapsed=t-cast
  pole.rotation.z=.015*sin(2.32*t)-jerk*.183
  wrist.copy(left).applyQuaternion(pole.quaternion).add(pivot)
  reach(elbow,wrist)
  head.rotation.y=-.46-.16*sin(.88*t)-jerk*.31
  head.rotation.x=.159+.038*sin(t*2.87)-jerk*.155
  const dip=step(.014,.157,elapsed)*step(.323,.158,elapsed)
  float.position.copy(floatBase)
  float.position.x+=.024*cos(t*1.6)+jerk*.049
  float.position.y+=.011*sin(t*3.1)-dip*.051+jerk*.006
  float.position.z+=.017*sin(t*1.21)-.028*jerk
  float.rotation.z=.097*sin(2.5*t)+jerk*.186
  tie.set(0,.104,0).applyQuaternion(float.quaternion).add(float.position)
  tip.copy(endpoint).applyQuaternion(pole.quaternion).add(pivot)
  bend.lerpVectors(tip,tie,.57);bend.x+=.027*(1-jerk)+.011*sin(1.78*t)
  upper(tip,bend);lower(bend,tie)
  if(Math.floor(t/3.39)!==last){
   last=Math.floor(t/3.39)
   if(elapsed>2.58&&t>1)ripple(5.896,pond.y,-.043,t,.178)
  }
 })
 float.userData.live=true
}

// A short ballistic arc. Time the two rings to the trajectory's roots
// instead of generating a splash at an arbitrary animation frame.
const launch=V(5.785,pond.y,-.495),travel=V(-.203,0,.785)
const fall=3.873,depth=.345,duration=.985,delay=.237
const first=(1-Math.sqrt(1-4*depth/fall))*.5
function fishPosition(f,out){
 out.copy(launch).addScaledVector(travel,f)
 out.y+=fall*f*(1-f)-depth
 return out
}
function jumper(){
 const fish=G(world);fish.name='silver-fish'
 const fin=G(fish)
 ball(fish,0x2b8a9d,0,0,0,.073,.089,.189)
 ball(fish,0xe6efcf,0,-.039,.016,.07,.058,.164)
 for(const j of [-1,1]){
  ball(fish,ink,j*.057,.024,.091,.017)
  ball(fish,ivory,j*.069,.032,.096,.005)
  ball(fish,0xffa538,j*.073,-.01,-.019,.022,.033,.064).rotation.y=-.38*j
  ball(fin,0xffa739,0,.046*j,-.198,.024,.046,.081).rotation.x=.68*j
  for(let i=0;i<4;i++)ball(fish,0xb9efda,j*.071,.024,-.079+.036*i,.008)
 }
 ball(fish,0x329fa1,0,.084,-.057,.023,.038,.065)
 fish.rotation.order='YXZ'
 fish.rotation.y=Math.atan2(travel.x,travel.z)
 moving(fish,t=>{
  const f=clamp((t-cast-delay)/duration)
  fish.visible=f>0&&f<1
  fishPosition(f,fish.position)
  fish.rotation.x=-Math.atan2(fall*(1-2*f),travel.length())
  fish.rotation.z=.216*sin(f*TAU)
 })
 moving(fin,t=>fin.rotation.y=.388*sin(t*26))
 const spray=G(world);spray.name='fish-drops'
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshPhongMaterial({
  color:0xb0f4ff,specular:0xffffff,shininess:96,transparent:true,opacity:.81,depthWrite:false
 }),26)
 drops.frustumCulled=false;spray.add(drops)
 const at=V(),droplet=new T.Object3D()
 moving(spray,t=>{
  const end=t-cast-delay>duration*.68
  const f=end?1-first:first,age=t-cast-delay-duration*f
  spray.visible=age>0&&age<.553
  if(!spray.visible)return
  fishPosition(f,at)
  spray.position.copy(at)
  for(let i=0;i<drops.count;i++){
   const a=2.4*i,life=.205+.319*(.5+.5*sin(12.16*i)),u=clamp(age/life)
   const v=(end?.53:.395)*(.6+.4*sin(i*2.24)),r=(end?.019:.016)*(.83+.28*sin(i*7.1))
   droplet.position.set(cos(a)*v*age,3.97*age*(life-age),sin(a)*v*age)
   droplet.scale.setScalar(u<1?r*(1-u**4):0);droplet.scale.y*=1.43
   droplet.updateMatrix();drops.setMatrixAt(i,droplet.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 })
 return ()=>{
  if(now-cast<delay+duration)return
  cast=now
  for(const f of [first,1-first]){
   fishPosition(f,at)
   ripple(at.x,pond.y,at.z,now+delay+duration*f)
  }
 }
}

export function pier(mink){
 const dock=G(world,5.095,-1.279,-1.326,1.97)
 dock.name='east-pier';dock.userData.live=true
 const pitch=1.921/11
 for(let i=0;i<11;i++){
  const x=(i-5)*pitch,back=[-.35,-.35,-.325,-.291,-.266,-.247,-.243,-.202,-.182,-.107,-.067][i]
  const edge=.624+.006*sin(i*2.62)
  box(dock,pick([wood,grain,0xa35f38,0xb4743c]),x,0,(edge+back)/2,pitch-.006,.08,edge-back)
  for(let z of [.551,back+.077])cone(dock,0x5a3424,x,.042,z,.011,.011,.006,7)
 }
 for(const z of [-.011,.505]){
  beam(dock,bark,[-.928,-.096,z],[.928,-.096,z],.12,.101)
  for(const j of [-1,1]){
   const x=j*.733
   rod(dock,wood,[x,-1.18,z],[x,-.038,z],.081,.072,10).name='pier-post'
   for(const y of [-.685,-.66,-.635,-.23,-.205])cone(dock,y<-.3?0x875531:0xd4a358,x,y,z,.084,.084,.023,12)
   beam(dock,bark,[x,-.578,z],[j*.284,-.096,z],.085,.08)
  }
 }
 for(let x of [-.733,.733])beam(dock,bark,[x,-.141,-.093],[x,-.141,.602],.092,.082)
 mink(dock,-.112,.024,.531,-.382,1.157,'angler')
 hot(dock,-.112,.479,.531,.645,'Angler','The float just dipped. That silver fish is back!',jumper())
 const x=-.81,z=-.134
 cone(dock,wood,x,.173,z,.089,.099,.266)
 cone(dock,bark,x,.3,z,.12,.119,.035)
 lamp(dock,x,.433,z,.804);light(dock,x,.495,z,.83,1.89)
 const tub=G(dock,.552,.04,.412,.212)
 cone(tub,grain,0,.132,0,.135,.113,.26,13)
 cone(tub,0x482b25,0,.263,0,.121,.121,.006,13)
 for(const y of [.046,.226])cone(tub,pewter,0,y,0,.122+y*.083,.122+y*.083,.026,13)
 for(let i=0;i<12;i++){
  const pt=a=>[.14*cos(a),.202+.164*sin(a),-.034*sin(a)]
  rod(tub,pewter,pt(i*Math.PI/12),pt((i+1)*Math.PI/12),.009)
 }
 for(let k=0;k<4;k++)ring(dock,0xdaa864,-.734,.055+k*.029,.336,.137-.006*k,.017).rotation.x=Math.PI/2
}
