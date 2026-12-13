import {T,world,G,box,ball,rock,rod,beam,cone,ring,mesh,grid,wood,grain,bark,ivory,ink,brass,stone,leaves,rand,pick,V,TAU,sin,cos,clamp,mix,step,tick,lamp,glow,light,hot,moving,glass} from './kit.js'

import {stillness} from './quiet.js'
import {greeting} from './wayside.js'
import {camper} from './campers.js'
import {waterGarden} from './watering.js'
import {anglerRig} from './fishing.js'
import {apron,workArm} from './market.js'
import {guideArm,neckerchief,pitch} from './observatory.js'
import {artistLook} from './starwork.js'
import {artistTail,artistLimb,headphones} from './studio.js'
import {walkRoad,travelPack,trailMap} from './hike.js'
const fur=0xf87816,cream=0xffedca,coffee=0x412422
export function mink(parent,x,y,z,r=0,s=1,job='maker',traveler=null){
 const watcher=job==='spectator',camp=job==='camp',builder=job==='builder',maker=job==='maker'||builder,pupil=job==='pupil'
 const p=G(parent,x,y,z,r,s),old=job==='elder',fish=job==='angler',farm=job==='farmer',art=job==='artist',walk=job==='walker',look=job==='scout',sit=fish||art||old||pupil||camp||watcher
 p.name='mink-'+job
 const coat=old?0x814427:art?0xeee5cd:fur,body=G(p,0,sit?.16:.27,0)
 const phase=rand(0,6.28),legs=[]
 if(!look)moving(body,t=>{body.rotation.x=.029*sin(t*2.1+phase);body.scale.y=1+.018*cos(phase+2.1*t)})
 ball(body,coat,0,.2,0,.21,.32,.174)
 ball(body,farm?0x526075:cream,0,.193,.107,.151,.256,.103)
 ball(body,coat,0,.037,-.039,.214,.18,.194)
 if(art)artistTail(p)
 else{
  const tail=G(sit?p:body,walk?.021:0,sit?.153:walk?-.041:-.008,-.12)
  tail.name=job+'-tail'
  const side=camp?(x<0?-1:1):builder?-1:1
  const q=maker?[[0,0,0],[0,-.064,-.13],[.042*side,-.143,-.223],[.113*side,-.164,-.257],[.186*side,-.16,-.217]]
             :farm?[[0,0,0],[-.046,-.102,-.087],[-.087,-.169,-.183],[-.136,-.182,-.249],[-.207,-.173,-.229]]
             :walk?[[0,0,0],[.037,.045,-.111],[.056,.171,-.219],[.053,.273,-.308],[.015,.328,-.379]]
             :watcher?[[0,0,0],[.053,-.034,-.141],[.116,-.063,-.219],[.228,-.077,-.339],[.337,-.216,-.392]]
             :camp?[[0,0,0],[side*.059,-.043,-.105],[side*.151,-.077,-.205],[side*.274,-.123,-.227],[side*.392,-.124,-.146]]
             :sit?[[0,0,0],[.077,-.046,-.135],[.174,-.084,-.237],[.299,-.085,-.306],[.432,-.065,-.271]]
             :[[0,0,0],[.08,-.089,-.195],[.18,-.148,-.378],[.32,-.115,-.531],[.389,-.024,-.595]]
  for(let i=0;i<4;i++){
   rod(tail,i===3?coffee:fur,q[i],q[i+1],.094-i*.012,.081-i*.012)
   ball(tail,fur,...q[i],.094-i*.012)
  }
  ball(tail,coffee,...q[4],.045)
  moving(tail,t=>tail.rotation.y=(maker?.079:farm?.066:sit?.075:walk?.138:.23)*sin(t*2.5+phase))
 }
 for(let j of [-1,1]){
  if(art){artistLimb(p,j,coat);continue}
  let knee=[j*(old?.235:.134),sit?.139:.175,sit?.197:.053+(walk?j*.11:0)],foot=[j*(old?.085:.136),fish?-.14:.065,sit?.248:(walk?j*.17:0)]
  let trousers=fish||farm?0x434257:old?0x583224:fur
  if(walk){
   const thigh=G(p),shin=G(p),boot=G(p)
   rod(thigh,trousers,[0,0,0],[0,1,0],.093,.078)
   rod(shin,trousers,[0,0,0],[0,1,0],.078,.059)
   boot.name='walker-boot'
   ball(boot,coffee,0,0,0,.075,.061,.104).name='walker-sole'
   for(let piece of [thigh,shin,boot])piece.userData.live=true
   legs.push({side:j,thigh,shin,boot})
  }else{
   rod(p,trousers,[j*.122,sit?.16:.295,0],knee,.112,.088)
   ball(p,trousers,...knee,.092)
   rod(p,trousers,knee,foot,.084,.059)
   ball(p,coffee,foot[0],foot[1],foot[2]+.038,.079,.058,.126)
  }
  if(look){guideArm(p,j);continue}
  if(maker){workArm(p,j,builder);continue}
  if(farm)rod(body,0x596b83,[j*.082,.19,.195],[j*.133,.387,.077],.027)
  if(walk||fish||farm||camp||watcher)continue
  let hand=[j*.135,old?.075:.225,old?.235:.264]
  if(pupil)hand=[j*.098,.181,.272]
  let elbow=[j*.236,.149,.104]
  rod(body,coat,[j*.153,.31,0],elbow,.078,.066)
  ball(body,coat,...elbow,.067)
  rod(body,coat,elbow,hand,.064,.046)
  ball(body,coffee,...hand,.052)
 }
 let head=G(body,0,.503,art?.072:.035)
 if(look){head.rotation.x=-pitch;neckerchief(body)}
 else if(fish||farm||camp||watcher)head.userData.live=true
 else if(pupil)moving(head,t=>{head.rotation.y=-.38+.081*cos(t*1.477);head.rotation.x=-.341+.068*sin(2.03*t)})
 else if(maker)moving(head,t=>{head.rotation.y=.07*cos(t*1.28+phase);head.rotation.x=.106+.087*sin(t*1.64+phase)})
 else if(old)moving(head,t=>{
  const breath=stillness(t)
  head.rotation.y=.126*sin(t*.806+phase)*(1-.87*breath)
  head.rotation.x=.106+.043*sin(t*1.5+phase)+.149*breath
 })
 else if(art)moving(head,t=>artistLook(head,t,phase))
 ball(head,fur,0,.03,0,.245,.211,.222)
 rod(head,fur,[0,.029,.041],[0,-.011,.366],.189,.054,14)
 ball(head,cream,0,-.069,.118,.208,.125,.216)
 ball(head,cream,0,-.059,.251,.111,.065,.102)
 ball(head,ink,0,.006,.36,.052,.04,.039).name=job+"-nose"
 const eyes=G(head,0,.068,.178)
 moving(eyes,t=>{
  const period=4.32+.78*cos(phase)
  const cycle=(t+phase*.721)%period
  const shut=step(0,.058,cycle)*step(.164,.087,cycle)
  const blink=Math.max(shut,old?stillness(t):0)
  eyes.scale.y=1-.928*blink
  eyes.position.z=.178-.005*blink
 })
 for(let j of [-1,1]){
  ball(head,fur,j*.187,.166,-.036,.083,.089,.057)
  ball(head,coffee,j*.193,.171,.001,.054,.055,.033)
  const eye=ball(eyes,ink,j*.15,0,0,.034,.042,.03)
  if(look&&j===-1)eye.name='scout-eye'
  const highlight=ball(eyes,0xffffff,j*.15,.015,.024,.011)
  if(old)moving(highlight,t=>highlight.visible=stillness(t)<.32)
  if(old){
   ball(head,0xfff7de,j*.157,.127,.174,.081,.027,.041).rotation.z=-.246*j
   ball(head,cream,j*.165,-.115,.138,.087,.109,.095)
   ball(head,0xffecd3,j*.109,-.126,.217,.086,.071,.072).rotation.z=j*.42
  }
 }
 if(watcher)greeting(p,body,head,traveler)
 if(camp)camper(p,body,head)
 if(maker)apron(body,builder)
 if(pupil){
  cone(body,0xebaa39,0,.357,0,.204,.22,.071,14)
  ring(body,brass,0,.185,.27,.103,.017)
  for(let k=0;k<6;k++){
   let a=k*TAU/6
   rod(body,brass,[0,.185,.27],[.097*cos(a),.185+.097*sin(a),.27],.009)
  }
 }
 if(old){
  ball(head,0xfff5e6,0,.167,-.042,.262,.155,.226)
  ball(head,0xfff5e6,0,.335,-.052,.105)
  cone(head,0xa44b1c,0,.289,-.052,.099,.105,.029,16)
  for(let i=0;i<7;i++){
   const a=i*TAU/7
   ball(head,0xfff1db,.044*sin(a),.358,-.052+.044*cos(a),.063,.078,.064)
  }
  ball(head,cream,0,-.172,.173,.142,.13,.126)
  for(let j of [-1,1]){
   rod(body,0x592c20,[j*.182,.341,.023],[j*.153,.196,.142],.042,.034)
   rod(body,0x592c20,[j*.153,.196,.142],[0,.082,.197],.033,.027)
   ball(body,0xb57b35,j*.116,.076,.196,.018)
  }
  for(let j=0;j<13;j++){
   const a=(j-6)*.24
   ball(body,j%3===1?brass:0xb6772d,.173*sin(a),.294-.131*cos(a),.094+.12*cos(a),.023)
  }
  ball(body,0xffb94d,0,.126,.219,.031)
 }else if(walk){
  travelPack(body)
  trailMap(body)
 }else if(fish||farm){
  let c=fish?0xbf8346:0xf4ac32
  cone(head,c,0,.201,-.01,farm?.22:.34,farm?.402:.36,.062,18)
  cone(head,c,0,.29,-.012,.142,.231,.19,14)
  cone(head,fish?bark:0xc95329,0,.236,-.012,.221,.228,.05,16)
  cone(body,fish?0xed5620:0xcd3b1c,0,.356,0,.19,.224,.074)
  if(fish)anglerRig(p,head)
  if(farm)waterGarden(p,head)
 }else if(art){
  ball(head,coffee,0,.106,-.068,.257,.214,.232)
  ball(head,coffee,0,.28,-.154,.133)
  headphones(head)
  cone(body,ivory,0,.358,-.047,.239,.224,.122)
 }
 if(walk)walkRoad(p,body,legs,head)
 return p
}
