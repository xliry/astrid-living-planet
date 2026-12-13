import {V,G,world,rod,cone,rock,ball,ring,bark,brass,grain,ivory,ink,rand,pick,cos,sin,TAU,step,mix,hot,moving,district} from './kit.js'
import {H} from './terrain.js'
const chocolate=0x56382d,cream=0xfff1d5
const flock=[
 [3.267,.047,.882,.872],[2.926,-.576,2.644,.793],[3.172,.807,.607,.831],
 [3.831,-.638,-.394,.736],[3.357,-1.328,1.357,.894]
]
const stag=[3.331,-2.106,1.984]
export function grazed(x,z){
 if(Math.hypot(x-stag[0],z-stag[1])<.524)return true
 return flock.some(([a,b])=>Math.abs(x-a)<.299&&Math.abs(z-b)<.286)
}
function toe(g,x,z){
 const v=g.localToWorld(V(x,0,z))
 v.y=H(v.x,v.z)
 return g.worldToLocal(v).y
}
function eyes(h,x,y,z,r,phase){
 const pair=G(h,0,y,z)
 for(let j of [-1,1]){
  ball(pair,0x27181b,j*x,0,0,r,r*1.13,r*.89)
  ball(pair,0xfff7d8,j*(x+.25*r),r*.4,r*.71,.268*r)
 }
 moving(pair,t=>{
  const f=(t+phase*3.12)%4.683
  pair.scale.y=1-.957*step(0,.07,f)*step(.174,.097,f)
 })
}
function sheep(x,z,yaw,s,index){
 const g=G(world,x,H(x,z),z,yaw,s)
 g.name='woolly'
 const wool=[cream,0xf6dfb8,0xfff4df,cream,0xffe9c8][index]
 for(let j of [-1,1])for(let k of [-1,1]){
  const u=j*.131,v=k*.17+j*.021,foot=toe(g,u,v)
  rod(g,chocolate,[u,foot+.021,v],[j*.127,.268,k*.156],.026,.044)
  cone(g,ink,u,foot+.021,v,.031,.037,.048,7).name='hoof'
  ball(g,wool,u,.196,v,.068,.086,.069)
 }
 ball(g,wool,0,.349,0,.243,.223,.311)
 for(let k=0;k<22;k++){
  const h=(k+.5)/22,r=Math.sqrt(1-(h*2-1)**2),a=2.4*k
  rock(g,wool,.201*sin(a)*r,.164+.36*h,.253*cos(a)*r,.114,.114,.122)
 }
 rock(g,wool,0,.361,-.341,.098,.091,.092)
 const neck=G(g,0,.364,.179)
 neck.name='grazing'
 const h=G(neck,0,-.022,.121)
 ball(h,0x80534a,0,0,0,.133,.145,.148)
 ball(h,0x95695b,0,-.055,.095,.103,.092,.108)
 ball(h,chocolate,0,-.035,.185,.054,.042,.038).name='sheep-nose'
 eyes(h,.084,.027,.112,.023,index+.18)
 for(let j of [-1,1]){
  ball(h,chocolate,j*.149,.052,-.017,.085,.048,.039).rotation.z=-j*.357
  ball(h,0xcc8d73,j*.164,.039,.007,.058,.028,.029).rotation.z=-j*.357
  rock(h,wool,j*.072,.125,.014,.088,.076,.102)
 }
 rock(h,wool,0,.129,.072,.086,.068,.081)
 if(index===4){
  cone(h,0xb63c17,0,-.11,-.082,.119,.101,.045,14)
  cone(h,brass,0,-.151,.021,.021,.048,.063)
 }
 const phase=index*1.978
 // Sample the grass across the grazing arc once. On rising ground,
 // a small reduction in pitch keeps the muzzle clear of the turf.
 let incline=0
 for(const a of [-.29,0,.29])for(const r of [.156,.192]){
  incline=Math.max(incline,toe(g,r*sin(a),.179+r*cos(a)))
 }
 const graze=.96-5*Math.max(0,incline-.017)
 moving(neck,t=>{
  const f=.61*sin(t*(1.056+.087*index)+phase)+.39*cos(t*.641+phase)
  const down=step(-.398,.551,f)
  neck.rotation.order='YXZ'
  neck.rotation.y=.189*sin(.913*t+phase)+.103*sin(.63*t)
  neck.rotation.x=.016+graze*down+.031*sin(t*5.28+phase)
  neck.rotation.z=.051*cos(.573*t+phase)
 })
}

// The butterfly can touch the moving muzzle even after geometry batching.
// Track the head's transform instead of replaying a fixed path in space.
let head,last=-30,clock=0
const rest=V()
const approach=t=>step(.18,1.43,t-last)*step(4.87,3.168,t-last)
export function visitor(t,b){
 if(!head)return
 const f=approach(t)
 if(!f)return
 head.localToWorld(rest.set(0,.003,.326))
 b.position.lerp(rest,f)
 b.position.y+=.243*4*f*(1-f)
 b.rotation.x*=1-f
 b.rotation.y+=Math.atan2(sin(1.831-b.rotation.y),cos(1.831-b.rotation.y))*f
}
export function visiting(t){return approach(t)}
function buck(x,z,a){
 const g=G(world,x,H(x,z),z,a)
 g.name='meadow-buck'
 const chestnut=0xb26530,light=0xe6a466
 ball(g,chestnut,0,.583,0,.212,.223,.413)
 ball(g,0xffdfb4,0,.493,.012,.168,.153,.381)
 ball(g,chestnut,0,.623,-.199,.209,.222,.225)
 for(let j of [-1,1]){
  for(let i=0;i<7;i++){
   const h=.626+.082*(i%2),u=-.32+.063*i
   const hind=1-((u+.199)/.225)**2-((h-.623)/.222)**2
   const flank=1-(u/.413)**2-((h-.583)/.223)**2
   const r=.211*Math.sqrt(Math.max(hind,flank))
   ball(g,0xffe2a5,j*r,h,u,.014+.005*sin(i),.017,.026)
  }
  for(let k of [-1,1]){
   const u=j*.133,v=k*.235+j*.039,y=toe(g,u,v)
   const knee=[j*.137,.241,k*.225+(k<0?-.04:.013)]
   ball(g,chestnut,j*.131,.486,k*.209,.087,.132,.106)
   rod(g,chestnut,[j*.131,.52,k*.216],knee,.076,.039)
   ball(g,0x8a4828,...knee,.041)
   rod(g,0x75432b,knee,[u,y+.054,v],.04,.025)
   cone(g,ink,u,y+.032,v,.034,.045,.066,8).name='hoof'
  }
 }
 const tail=G(g,0,.682,-.371)
 ball(tail,ivory,0,.071,-.039,.069,.107,.059).rotation.x=-.4
 moving(tail,t=>tail.rotation.z=.463*sin(t*6.7)*step(.382,.819,sin(1.24*t)))
 const neck=G(g,0,.614,.207)
 rod(neck,chestnut,[0,0,0],[0,.399,.158],.142,.088)
 rod(neck,0xffdab2,[0,-.024,.086],[0,.34,.214],.084,.054)
 head=G(neck,0,.401,.163)
 head.name='stag-head'
 ball(head,chestnut,0,0,0,.143,.166,.176)
 ball(head,light,0,-.052,.123,.107,.096,.154)
 ball(head,0xffe3b9,0,-.097,.177,.097,.059,.119)
 ball(head,0x2a191e,0,-.054,.277,.061,.044,.046).name='stag-nose'
 ball(head,0x997061,-.018,-.036,.315,.012,.006,.008)
 eyes(head,.112,.011,.102,.028,1.98)
 for(let j of [-1,1]){
  const ear=G(head,j*.097,.046,-.039)
  ball(ear,chestnut,j*.082,0,0,.113,.055,.047)
  ball(ear,0xf5b786,j*.09,-.002,.026,.077,.039,.031)
  moving(ear,t=>ear.rotation.z=j*(.469+.162*sin(2*t+j)+.27*sin(t*13)*step(.69,.998,sin(t*1.623+j))))
  const path=[[.058,.101,.001],[.145,.209,-.028],[.213,.313,-.075],[.256,.444,-.03],[.282,.495,.003]]
  const fork=(a,b,r,d)=>rod(head,0x70402b,[a[0]*j,a[1],a[2]],[b[0]*j,b[1],b[2]],r,d)
  for(let i=1;i<path.length;i++)fork(path[i-1],path[i],.042-.007*i,.035-.007*i)
  fork(path[1],[.285,.294,.052],.024,.009)
  fork(path[2],[.143,.461,.017],.022,.007)
  fork(path[3],[.337,.479,-.009],.016,.006)
 }
 moving(neck,t=>{
  clock=t
  const f=approach(t+.157)
  neck.rotation.x=.087+.139*sin(.89*t)+.037*sin(2.582*t)-.188*f
  head.rotation.order='YXZ'
  head.rotation.y=mix(-.19+.41*sin(.733*t),-.182+.042*cos(3.24*t),f)
  head.rotation.x=mix(.075+.094*sin(t*1.177),-.19,f)
  head.rotation.z=.039*sin(t*1.69)+f*.117
 })
 head.userData.live=true
 hot(g,0,.753,.071,.537,'Meadow deer','The deer lifts its head as a butterfly lands on its nose.',()=>{
  if(clock-last>4.87)last=clock
 })
}
export function meadowAnimals(){
 district(21758,()=>{
  flock.forEach((q,i)=>sheep(...q,i))
  buck(...stag)
 })
}
