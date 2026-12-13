import {T,V,G,world,box,ball,cone,grid,rock,beam,rod,ring,ink,brass,wood,grain,bark,rand,pick,sin,cos,mix,step,lamp,light,hot} from './kit.js'
import {recess} from './recess.js'
import {vein} from './geode.js'
import {hanging} from './undergrowth.js'

const x0=-1.817,y0=-2.504,z0=-5.012,angle=3.439,cs=cos(angle),sn=sin(angle)
export function inGrotto({x,y,z}){
 const u=(x-x0)*cs-(z-z0)*sn,v=(x-x0)*sn+(z-z0)*cs,b=y-y0
 return Math.abs(u)<.971&&b>-.411&&b<1.396&&v> -1.661&&v<.917
}
export function grottoCut(x,y,z){
 const u=(x-x0)*cs-(z-z0)*sn,v=(x-x0)*sn+(z-z0)*cs,b=y-y0
 if(Math.abs(u)>1.115||b<-.192||b>1.41||v< -1.77)return [x,z]
 const arch=step(1.14,.774,Math.hypot(u,Math.max(0,b-.367)))*step(-.192,.016,b)
 const d=Math.min(0,-1.615-v)*arch
 return [x+sn*d,z+cs*d]
}

const basalt=[0x66514b,0x584540,0x654c3e,0x735f52,0x786154],russet=[0x90694e,0x855937,0x84614d,0x764d38,0x735447]
function tunnel(p){
 // Taper successive rings towards the back. Vary both depth and radius
 // independently so the far wall catches several pools of lantern light.
 for(let i=0;i<5;i++){
  const z=.427-i*.421,w=1.013-i*.103
  const count=i===0?12:10
  for(let j=0;j<=count;j++){
   const a=(j/count-.5)*Math.PI,r=w*rand(.951,1.031)
   const x=r*sin(a),y=.237+cos(a)*r*1.129
   const c=pick(i===0?russet:basalt)
   const m=rock(p,c,x,y,z+rand(-.091,.062),.295,.294,.359)
   m.rotation.z=-a
   if(i===0&&(j===0||j===count))rock(p,c,x,.012,z,.35,.23,.373)
  }
 }
 rock(p,0x382623,0,.276,-1.388,.817,1.132,.296)
 for(let i=0;i<8;i++){
  rock(p,0x635044,rand(-.621,.502),rand(.027,.976),-1.207,.191,.247,.18)
 }
 for(const j of [-1,1]){
  const z=j===1?.484:.433
  const dark=j<0?0x633720:0x704224
  beam(p,dark,[j*.722,-.079,z],[j*.639,.997,z],.124,.131)
  beam(p,wood,[j*.665,.689,z],[j*.42,1.074,z],.062,.092)
  for(const v of [.128,.747])box(p,0x513b33,j*(.725-.081*v),v,z,.136,.038,.142)
  box(p,dark,j*.48,.42,-.647,.074,.962,.074)
 }
 box(p,0x76401e,0,1.032,.461,1.623,.137,.161).rotation.y=-.029
 box(p,bark,0,.917,-.647,1.093,.079,.096)
 for(let j of [-1,1])for(let y of [.99,1.062])ball(p,0x452e29,j*.641,y,.545+j*.019,.014)
 const lantern=G(p,-.551,.708,.668)
 lamp(lantern,0,0,0,.911)
 rod(lantern,bark,[0,.339,-.181],[0,.339,.018],.029)
 rod(lantern,bark,[0,.341,0],[0,.169,0],.009)
 light(lantern,.058,0,.072,.848,1.77)
 lamp(p,.382,.571,-.424,.613)
 rod(p,bark,[.382,.945,-.424],[.382,.655,-.424],.008)
 // The shelf above the timber frame carries the upper seam.
 rock(p,0x7c5948,-.075,1.187,.673,.386,.172,.302)
 hanging(p,.728,1.31,.532,.26,.428,.476,5)
 hanging(p,-.76,1.224,.581,-.279,.333,.358,4)
}
function floor(p){
 box(p,0x564438,0,-.117,-.282,1.608,.217,1.826)
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const x=(j-1.5)*.315,z=.479-i*.305
  box(p,pick([0x8c7052,0xa88a69,0x785944,0x846344,0x896249]),x,-.011,z,.306,.077,.291)
 }
 recess(p)
}
function boxes(p){
 const crate=G(p,-.442,.026,.134,-.098)
 box(crate,wood,0,.11,0,.269,.231,.259)
 for(const s of [-1,1]){
  box(crate,grain,s*.13,.11,.142,.029,.251,.022)
  box(crate,grain,0,.109+s*.101,.146,.288,.031,.021)
  box(crate,bark,s*.067,.229,0,.019,.019,.231)
 }
 beam(crate,grain,[-.11,.028,.144],[.11,.202,.144],.021)
 cone(p,bark,.438,.112,-.181,.112,.114,.223)
 for(let y of [.046,.188])cone(p,0x474044,.438,y,-.181,.12,.12,.031)
}
export function grotto(){
 const p=G(world,x0,y0,z0,angle)
 p.name='grotto'
 tunnel(p)
 floor(p)
 boxes(p)
 hot(p,0,.457,.546,.736,'Crystal cave','Follow the amber glow through the crystals and into the cave.',vein(p))
}
