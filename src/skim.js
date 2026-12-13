import {G,T,V,step,sin,cos,moving,hot} from './kit.js'
import {ripple} from './flow.js'

// Timed cubic Hermite spans in bridge coordinates. Each knot carries
// velocity as well as position, including a level tangent at the pond.
const knots=[
 [0,1.125,.562,.32,0,0,0],
 [.43,.724,1.023,.834,-1.191,.547,1.398],
 [.981,.419,.837,1.538,.63,-.84,.744],
 [1.503,.818,.284,1.243,.643,-1.15,-1.065],
 [1.897,1.074,-.151,.808,1.122,-.817,-.747],
 [2.211,1.428,-.313,.683,1.132,0,-.115],
 [2.589,1.865,-.086,.651,1.097,1.092,-.392],
 [3.199,2.186,.694,.103,-.512,1.123,-.893],
 [3.681,1.731,.952,-.061,-1.371,-.299,.348],
 [4.393,1.125,.562,.32,0,0,0]
]
const end=knots.at(-1)[0],impact=knots[5][0]
export function skim(t,p){
 if(t<=0||t>=end)return p.set(1.125,.562,.32)
 let k=0
 while(knots[k+1][0]<t)k++
 const a=knots[k],b=knots[k+1],dt=b[0]-a[0],u=(t-a[0])/dt,v=1-u
 for(let i=1;i<=3;i++){
  p.setComponent(i-1,(1+2*u)*v*v*a[i]+(1+2*v)*u*u*b[i]+dt*u*v*(v*a[i+3]-u*b[i+3]))
 }
 return p
}
export let birdAge=-8
export function skimFlight(anchor,parent,feet,arms){
 let now=0,start=9.611,hit=false
 const from=V(),to=V(),forward=V(),tip=V(),yaw=anchor.rotation.y
 const heading=t=>{
  skim(t-.133,from);skim(t+.159,to)
  forward.subVectors(to,from)
  const a=Math.atan2(forward.x,forward.z)
  return Math.atan2(sin(a-yaw),cos(a-yaw))
 }
 const splash=drops(parent)
 const focus=parent.localToWorld(V(1.21,.291,.672))
 const s=hot(anchor,0,.112,.028,.265,'Bridge bird','The blue bird skims the pond and lands back on the same post.',()=>{
  if(now<start-.3||now-start>end+.361){start=now+.272;hit=false}
 })
 s.focus=focus
 const motion={flight:0,crouch:0,flap:0}
 moving(anchor,t=>{
  now=t
  if(t-start>26.7){start=t;hit=false}
  const age=birdAge=t-start
  const f=motion.flight=step(0,.297,age)*step(end,end-.267,age)
  motion.crouch=step(-.264,-.028,age)*step(.109,0,age)+step(end-.034,end+.05,age)*step(end+.256,end+.056,age)
  const skimWater=step(impact-.401,impact-.128,age)*step(impact+.464,impact+.082,age)
  // Cup the primaries above the head along the narrow inlet. Keep the
  // leading wing clear of the post until the feet have left the cap.
  const cup=step(1.319,1.792,age)*step(3.023,2.698,age)
  const launch=step(-.126,.085,age)*step(.563,.336,age)
  const effort=(1-cup)*step(-.104,.319,age)*step(end+.083,end-.19,age)*(1-.65*launch)
  const beat=age*32.4+sin(4.78*age)*.613
  motion.flap=effort*sin(beat)
  skim(age,anchor.position)
  const spread=step(-.118,.238,age)*step(end+.146,end-.269,age)
  for(const {j,root,tip} of arms){
   root.rotation.order='ZYX'
   root.rotation.y=j*(1-spread)*1.31
   root.rotation.z=j*(.91*motion.flap+.227*spread+(.841+.067*cos(age*8.83))*cup+.734*launch)
   tip.rotation.z=-j*(.198+.228*effort*cos(beat)+(.169-.081*sin(7.87*age))*cup)
   tip.rotation.y=j*(.289+.256*cos(beat)*effort+.31*cup)
   root.scale.setScalar(.15+.85*spread)
   root.visible=spread>.051
  }
  // Average headings on the unit circle. The turn is anticipated
  // with the head, while the wing drops towards the inside of the bend.
  const before=heading(Math.max(0,age-.173))
  const mid=heading(age),after=heading(Math.min(end,age+.192))
  const align=step(-.079,.176,age)*step(end+.039,end-.171,age)
  const diff=a=>Math.atan2(sin(a-mid),cos(a-mid))
  const turn=diff(after)-diff(before)
  anchor.rotation.y=yaw+(mid+.327*(diff(before)+diff(after)))*align
  anchor.rotation.z=-.619*Math.tanh(.718*turn)*f*(1-skimWater)
  feet.rotation.x=1.132*f*(1-skimWater)
  splash(age-impact)
  if(!hit&&age>=impact){
   hit=true
   // Keep the splash anchored even when the bridge is batched.
   parent.localToWorld(skim(impact,tip))
   ripple(tip.x,.32,tip.z,start+impact,.96)
  }
 })
 return motion
}

function drops(p){
 const center=skim(impact,V())
 center.y=-.31
 const g=G(p,...center.toArray())
 g.name='bridge-drops';g.userData.live=true
 const count=12
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshPhongMaterial({
  color:0xc7f4f5,shininess:92,specular:0xffffff,transparent:true,opacity:.83,depthWrite:false
 }),count)
 spray.frustumCulled=false;g.add(spray)
 const particle=new T.Object3D()
 return dt=>{
  g.visible=dt>=0&&dt<.647
  if(!g.visible)return
  for(let i=0;i<count;i++){
   const angle=2.4*i,age=dt-(i%4)*.034
   const duration=.324+.156*sin(i*1.387)
   const size=step(0,.037,age)*step(duration,duration*.526,age)*(.011+.004*cos(9.36*i))
   const speed=.336+.26*sin(i*4.16)
   particle.position.set(.037*(i%4-1.5)+age*(cos(angle)*speed+.191),age*4.9*(duration-age),sin(angle)*age*.766)
   particle.scale.set(size,size*1.35,size)
   particle.rotation.z=-.293*cos(angle)
   particle.updateMatrix()
   spray.setMatrixAt(i,particle.matrix)
  }
  spray.instanceMatrix.needsUpdate=true
 }
}
