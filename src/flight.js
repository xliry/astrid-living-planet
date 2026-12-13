import {wellVisit} from './spring.js'
import {skimFlight} from './skim.js'
import {T,V,G,grid,rod,ball,world,hot,moving,cos,sin,TAU,mix,step,ink,ivory} from './kit.js'

const bark=0x4d2b24,sepia=0x724024,bronze=0xa25724,gold=0xf5aa29,snow=0xfff3d6
// A tapered, curved feather has two surfaces and a raised central shaft.
// Its long axis can point anywhere on the local wing plane.
function plume(p,tint,a,b,width,camber=.009,bend=0){
 const start=V(...a),end=V(...b),span=end.clone().sub(start)
 const side=V(span.z,0,-span.x).normalize()
 for(let face of [1,-1]){
  grid(p,tint,2,6,(u,t)=>{
   const h=sin(Math.PI*t),profile=(.39+.74*h)*(1-.931*t**7)
   const pt=start.clone().addScaledVector(span,t).addScaledVector(side,(u-.5)*width*profile)
   pt.y+=bend*h+camber*profile*(u===.5?face:-.21)
   const v=(face===1?1:.889)*(u===.5?1.09:.86)
   return [...pt.toArray(),new T.Color(v,v,v)]
  },face<0).userData.plume=true
 }
}
function wing(p,j){
 const arm=G(p,j*.056,.027,.018),hand=G(arm,j*.334,.007,.039)
 arm.name='eagle-wing';hand.name='eagle-wrist'
 arm.userData.live=hand.userData.live=true
 // Secondary feathers overlap like shingles. The five longest
 // primaries diverge at the wrist and flex behind the downstroke.
 ball(arm,sepia,j*.173,0,-.014,.219,.045,.112)
 rod(arm,bronze,[0,.019,.037],[.341*j,.017,.067],.044,.025)
 for(let i=0;i<7;i++){
  const x=.027+.048*i,z=-.247-.025*sin(i*.49)
  plume(arm,i%2?bark:0x583229,[x*j,0,-.042],[(x+.041)*j,-.022,z],.078,.011)
  plume(arm,i%2?sepia:0x884722,[x*j,.032,.031],[(x+.055)*j,.014,z*.629],.084,.014,.009)
  plume(arm,0xca8439,[x*j,-.024,.018],[(x+.074)*j,-.039,-.104],.071,.008)
 }
 ball(hand,sepia,j*.096,.005,-.016,.168,.035,.116)
 const fingers=[[.545,.089],[.568,.005],[.544,-.083],[.501,-.17],[.439,-.233],[.359,-.276],[.261,-.303],[.152,-.295],[.055,-.294]]
 // Anchor the leading and trailing primaries at their shafts. They
 // fan out in the glide and close together on the recovery stroke.
 const outer=G(hand,j*.094,.005,.028),inner=G(hand,j*.049,.005,-.033)
 for(const f of [outer,inner]){f.name='eagle-primaries';f.userData.live=true}
 for(const [i,[x,z]] of fingers.entries()){
  const base=[j*(.107-.014*i),.005,.034-.016*i]
  const fan=i<2?outer:i>3?inner:hand
  const start=V(...base).sub(fan===hand?V():fan.position)
  const end=V(j*x,.016+.035*cos(i*.46),z).sub(fan===hand?V():fan.position)
  plume(fan,i%2?0x402827:0x54312a,start.toArray(),end.toArray(),.093,.011,-.031)
  plume(hand,i%2?0x7e442c:sepia,[base[0],.018,base[2]],[j*x*.71,.011,z*.667],.097,.011,.018)
  plume(hand,i%2?0xb77944:0xe9c98b,[base[0],-.015,base[2]],[j*x*.60,-.021,z*.551],.082,.009,-.018)
 }
 plume(hand,bronze,[0,.021,.041],[.354*j,.006,.09],.072,.018,.018)
 return (beat,weight,bank)=>{
  const flap=.63*sin(beat)*weight
  arm.rotation.z=j*(.126+flap)+.121*bank
  arm.rotation.y=j*(.121-.093*weight*cos(beat))
  const fold=step(-.88,.986,cos(beat))*weight
  hand.rotation.z=j*(-.083-.354*fold+.169*weight*sin(beat-.86))
  hand.rotation.y=j*(.063+.396*fold)
  const pressure=weight*cos(beat-.54)
  const spread=.806-.541*fold+.146*bank*j
  outer.rotation.y=-j*(.052*spread-.032*fold)
  inner.rotation.y=j*(.044*spread-.052*fold)
  outer.rotation.z=j*(.028+.099*pressure+.016*sin(.472*beat))
  inner.rotation.z=-j*(.028-.061*pressure+.018*cos(.389*beat))
  hand.rotation.x=.091*weight*cos(beat-.277)
 }
}

const ahead=V(),behind=V(),velocity=V(),accel=V(),right=V()
// Derive pitch and bank from the flight path. The local +Z axis points
// along the tangent, and the inside wing lowers during a coordinated turn.
function orient(g,path,t,bankLimit){
 const h=.119
 path(t,g.position);path(t+h,ahead);path(t-h,behind)
 velocity.subVectors(ahead,behind).multiplyScalar(.5/h)
 accel.addVectors(ahead,behind).addScaledVector(g.position,-2).multiplyScalar(1/(h*h))
 right.set(velocity.z,0,-velocity.x).normalize()
 const yaw=Math.atan2(velocity.x,velocity.z)
 const pitch=-Math.atan2(velocity.y,Math.hypot(velocity.x,velocity.z))
 const bank=-bankLimit*Math.tanh(accel.dot(right)*.83)
 g.rotation.set(pitch,yaw,bank,'YXZ')
 return bank
}

import {eagleRoute} from './airways.js'
export {eagleRoute}
function eagle(){
 const g=G(world)
 g.name='sky-eagle'
 const body=G(g),tail=G(body,0,.009,-.119),head=G(body,0,.026,.168)
 const gaze=G(head,0,.041,0)
 gaze.userData.live=true
 tail.name='eagle-tail';head.name='eagle-head'
 body.userData.live=tail.userData.live=head.userData.live=true
 ball(body,sepia,0,0,0,.106,.112,.244)
 ball(body,0x95603d,0,-.047,.036,.092,.081,.174)
 ball(body,bark,0,.041,-.091,.089,.077,.182)
 for(let i=-3;i<=3;i++){
  const x=i*.041
  plume(tail,0xefd6a2,[x*.19,0,0],[x,-.033,-.293+.004*i*i],.061,.009)
  plume(tail,0x49231a,[x*.19,.013,0],[x*.719,.003,-.182],.048)
 }
 ball(head,snow,0,.031,.022,.098,.098,.124)
 ball(head,0xffe8bd,0,-.01,-.036,.099,.098,.091)
 for(let j of [-1,1]){
  for(let i=0;i<4;i++){
   const y=.077-i*.039
   plume(head,i%2?snow:0xf6d49e,[j*.076,y,.021],[j*.091,y-.028,-.118+.009*i],.042,.009)
  }
  ball(gaze,0xba6c18,j*.074,0,.087,.019,.02,.02)
  ball(gaze,ink,j*.078,0,.089,.015,.015,.018)
  ball(gaze,0xffffff,j*.083,.007,.104,.005)
  rod(head,ivory,[j*.081,.055,.114],[j*.077,.075,.043],.012,.019)
  ball(body,bark,j*.048,-.07,-.101,.046,.048,.083)
  for(let k=0;k<3;k++)rod(body,gold,[j*.045+.011*(k-1),-.098,-.124],[j*.051+.013*(k-1),-.094,-.19],.008,.005,5)
 }
 rod(head,gold,[0,.029,.107],[0,.019,.195],.042,.018,9)
 rod(head,0xe38012,[0,.019,.191],[0,-.017,.204],.019,.003)
 rod(head,0xe58d20,[0,.002,.09],[0,-.004,.172],.031,.011)
 const wings=[wing(body,-1),wing(body,1)]
 let now=0,start=-20
 const active=t=>step(0,.389,t-start)*step(4.1,2.769,t-start)
 const path=(t,out)=>{
  eagleRoute(t,out)
  const u=t-start
  out.y+=(.047+.498*step(6.41,5.502,out.y))*step(0,1.179,u)*step(5.693,1.86,u)
  return out
 }
 moving(g,t=>{
  now=t
  const bank=orient(g,path,t,.776)
  const cycle=(t+.866)%7.721
  const glide=1-step(.297,.562,Math.abs(bank))
  const climbing=step(.218,.49,velocity.y)
  const effort=Math.max(active(t),climbing*.856,glide*step(0,.683,cycle)*step(2.875,1.993,cycle))
  const beat=t*8.083+.314*sin(t*1.26)
  wings.forEach(move=>move(beat,effort,bank))
  body.position.y=-.034*sin(beat-.736)*effort+.017*sin(t*1.819)
  tail.rotation.x=.063+.062*sin(t*2.271)+.046*effort*cos(beat)+.27*g.rotation.x
  tail.rotation.y=-.246*bank+.073*sin(t*1.893)
  tail.scale.x=.931+.418*Math.abs(bank)+.204*climbing+.052*effort*cos(beat-.753)
  tail.rotation.z=-bank*.449
  gaze.scale.y=1-.896*step(.994,1,cos(1.35*t+.612*sin(t*1.022)))
  head.rotation.x=.185+.198*sin(.98*t)-g.rotation.x*.56
  head.rotation.y=.236*Math.tanh(2.13*sin(1.249*t))-.382*bank
  head.rotation.z=-.746*bank
 })
 const s=hot(g,0,0,.027,.597,'Eagle','The eagle catches a rising current of warm air and glides over the ridge.',()=>{
  if(now-start>5.829)start=now
 })
 s.airborne=true
}

export function swallowRoute(t,index,out){
 const phase=index*2.213
 const a=1.169-t*.412+index*.133+.067*sin(t*1.38+index*.254)
 const r=6.764+.215*cos(t*1.739+phase)+.074*index
 const altitude=1.924+.633*sin(t*.696+.66)+.307*sin(2.2*t-phase)+.117*(index-1)
 return out.set(r*sin(a),altitude,r*cos(a))
}
function swallow(index){
 const g=G(world,0,0,0,0,index===1?.841:.979)
 g.name='swallow'
 const blue=0x1e2a46
 ball(g,blue,0,0,0,.044,.046,.124)
 ball(g,0xffebc4,0,-.016,.008,.038,.038,.096)
 ball(g,blue,0,.019,.1,.041,.041,.053)
 ball(g,0xd95e28,0,-.004,.121,.035,.024,.029)
 rod(g,ink,[0,.019,.134],[0,.013,.181],.023,.002,5)
 const arms=[]
 for(let j of [-1,1]){
  plume(g,blue,[0,0,-.041],[.069*j,-.007,-.242],.044,.007)
  const arm=G(g,.023*j,.013,.031)
  arm.userData.live=true
  const tip=G(arm,.133*j,0,.031)
  tip.userData.live=true
  plume(arm,blue,[0,0,-.029],[.167*j,0,-.016],.137,.012,.019)
  plume(arm,0x344762,[.019*j,-.003,-.043],[.137*j,-.007,-.069],.083,.009,.012)
  plume(tip,blue,[-.057*j,.006,-.038],[.174*j,.025,-.121],.094,.011,.011)
  plume(tip,0x325581,[-.04*j,0,-.057],[.099*j,.005,-.131],.066,.008)
  arms.push({j,arm,tip})
 }
 const path=(t,out)=>swallowRoute(t,index,out)
 moving(g,t=>{
  orient(g,path,t,.779)
  const beat=t*(23.5+index*.77)+index*2.32
  const flap=step(-.452,.72,sin(t*3.817-index*.942))
  for(const {j,arm,tip} of arms){
   arm.rotation.z=j*(.167+flap*.863*sin(beat))
   tip.rotation.z=j*(-.193+flap*.38*sin(beat-1.19))
   tip.rotation.y=j*flap*(.322+.23*cos(beat))
  }
 })
}

// The two small birds share a folded wing rig and use different flight paths.
export function robin(parent,x,y,z,yaw,scale=1,phase=0){
 const anchor=G(parent,x,y,z,yaw,scale),blue=phase>1,coat=blue?0x385575:0x76503e
 anchor.name='songbird'
 const feet=G(anchor,0,.063,0)
 feet.userData.live=true
 feet.name='perch-feet'
 for(const j of [-1,1]){
  rod(feet,0x513121,[j*.021,-.057,.019],[j*.026,.008,0],.008)
  rod(feet,0x513121,[j*.021,-.057,-.009],[j*.019,-.059,.042],.007,.002)
  ball(feet,0x503128,j*.021,-.058,.002,.009).name='claw'
 }
 const bird=G(anchor,0,.056,0),head=G(bird,0,.119,.048)
 ball(bird,coat,0,.056,0,.089,.089,.114)
 ball(bird,blue?0xffe496:0xe96c25,0,.04,.046,.073,.078,.087)
 ball(bird,ivory,0,.016,.024,.064,.049,.074)
 ball(head,coat,0,.017,.018,.079,.078,.081)
 for(let j of [-1,1]){
  ball(head,0xffefc3,j*.041,.007,.062,.028,.031,.021)
  ball(head,ink,j*.049,.014,.078,.014)
  ball(head,0xffffff,j*.053,.018,.09,.004)
  ball(bird,blue?0x50779a:0x5a3c2d,j*.074,.063,-.024,.034,.06,.098).rotation.x=-.251
  plume(bird,coat,[j*.027,.053,-.067],[j*.041,.113,-.213],.048,.007,.012)
 }
 const arms=[]
 for(let j of [-1,1]){
  const root=G(bird,j*.067,.087,.023),tip=G(root,j*.126,.006,-.006)
  root.userData.live=tip.userData.live=true
  ball(root,blue?0x476c90:0x885233,j*.067,0,-.02,.099,.022,.068)
  for(let i=0;i<4;i++){
   plume(root,blue?0x344f76:0x613828,[.036*j,0,.024],[(.054+i*.037)*j,0,-.129],.052)
   plume(tip,blue?(i%2?0x354e72:0x263658):(i%2?0x643c31:0x402422),[0,0,.015],[j*(.175-.019*i),.001,-.042-i*.043],.066)
   plume(tip,blue?0x6993a7:0xcb8650,[-.012*j,.011,.024],[j*(.132-.018*i),.009,-.012-i*.029],.042)
  }
  arms.push({j,root,tip})
 }
 const pose=blue?skimFlight(anchor,parent,feet,arms):wellVisit(anchor,parent,feet,arms)
 const beak=G(head,0,-.002,.086)
 rod(head,0xeeb145,[0,.004,.087],[0,.006,.137],.022,.002,6).name='bill'
 rod(beak,0xdb7622,[0,-.005,-.004],[0,.008,.048],.017,.001,6)
 beak.userData.live=true
 head.userData.live=true
 moving(bird,t=>{
  const q=t+phase*3.01
  const sip=pose.sip||0,rest=pose.rest||0
  const peck=step(.65,1,cos(q*1.417))*(1-rest)
  const call=step(.49,.965,sin(2.415*q))*(1-rest)
  const f=pose.flight
  bird.rotation.x=mix(peck*.788+.07*sin(q*4.12),.297-.041*pose.flap,f)
  bird.position.y=.056-.014*peck*(1-f)-.02*pose.crouch+.012*f
  head.rotation.x=mix(.631*peck-.312*call,-.19,f)
  head.rotation.y=.79*Math.tanh(2.87*sin(1.771*q))*(1-.86*peck)*(1-f)
  head.rotation.z=.136*sin(t*2.6+phase)
  beak.rotation.x=.489*call*(.5+.5*cos(23.61*t))
  if(rest){
   bird.rotation.x=mix(bird.rotation.x,.021+.759*sip,rest)
   bird.position.y=mix(bird.position.y,.069,rest)
   head.rotation.x=mix(head.rotation.x,-.29+1.116*sip,rest)
   head.rotation.y*=1-rest
   head.rotation.z*=1-rest
  }
 })
}
export function flight(){
 eagle()
 for(let i=0;i<3;i++)swallow(i)
}
