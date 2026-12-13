import {T,world,G,box,ball,rock,rod,beam,cone,ring,mesh,grid,wood,grain,bark,ivory,ink,brass,stone,leaves,rand,pick,V,TAU,sin,cos,clamp,mix,step,tick,lamp,glow,light,hot,moving,glass} from './kit.js'
import {roof} from './sod.js'
import {teacup} from './tea.js'
import {eastWindow} from './studio-glass.js'
import {studioSite,studioFootings} from './approach.js'
import {wayfinder} from './shop.js'
import {market} from './market.js'
import {hush} from './quiet.js'
import {observatory} from './observatory.js'
import {writingDesk,starScreen} from './starwork.js'
import {studioFrame,chair,keyboard} from './studio.js'
import {mink} from './folk.js'
import {H} from './terrain.js'
import {skyEvents} from './life.js'
export function fence(p,pts,h=.4){
 pts.forEach(([x,y,z],i)=>{
  rod(p,wood,[x,y-.141,z],[x,y+h,z],.055,.048)
  cone(p,grain,x,y+h,z,.047,.055,.047)
  if(i)for(let f of [.25,.81]){
   let [a,b,c]=pts[i-1]
   rod(p,f>.5?grain:wood,[a,b+f*h,c],[x,y+f*h,z],.029)
  }
 })
}
function planks(g,x,y,z,w,d,n,post=false){
 for(let i=0;i<n;i++){
  let a=x+w*((i+.5)/n-.5)
  box(g,pick([wood,0xbe7743,grain,0xa56232]),a,y,z,w/n-.009,.08,d)
  for(let j of [-1,1])ball(g,bark,a,y+.039,z+j*(d/2-.068),.014)
 }
 if(post)for(let i of [-1,1])for(let j of [-1,1])
  rod(g,bark,[x+i*(w/2-.103),y-1.22,z+j*(d/2-.097)],[x+i*(w/2-.103),y,z+j*(d/2-.097)],.083)
}
export {planks}
function rune(g,x,y,z,r){
 for(let j=0;j<8;j++){
  let a=j*TAU/8
  rod(g,ivory,[x+.16*r*sin(a),y+.16*r*cos(a),z],[x+.71*r*sin(a),y+.71*r*cos(a),z],r*.064)
  ball(g,ivory,x+r*.93*sin(a),y+r*.93*cos(a),z,r*.082)
 }
}
function code(g,x,y,z,r,c){
 let p=G(g,x,y,z,0,r)
 for(let j of [-1,1])for(let k of [-1,1])beam(p,c,[j*.98,0,0],[j*.52,k*.39,0],.119,.087)
 beam(p,c,[-.16,-.53,0],[.16,.53,0],.104,.083)
}
function cottage(){
 const p=studioSite()
 studioFootings(p)
 // Tie the projecting edge to the slope without overhanging the path.
 box(p,bark,-.594,-.08,.723,1.316,.125,.166)
 for(let x of [-.732,-.309]){
  beam(p,wood,[x,-.09,.71],[x,-.89,.338],.113)
  ball(p,brass,x,-.082,.808,.026)
 }
 planks(p,0,0,0,2.58,1.64,14,false)
 for(let j of [-1,1]){
  beam(p,bark,[j*1.17,-.012,.701],[j*.876,-.448,.326],.126)
  beam(p,wood,[j*1.17,-.012,.701],[j*1.17,-.502,.701],.124)
 }
 for(let i=-6;i<=6;i++){
  let h=2.18-.126*Math.abs(i)
  box(p,pick([0x774128,0x67371d,0x834726]),i*.188,h/2,-.69,.184,h,.086)
 }
 for(let j of [-1,1]){
  for(let i=0;i<10;i++){
   const y=.109+.136*i,c=i%2?wood:0x824827
   if(j===1&&i>=3&&i<7){
    for(const [a,b] of [[-.715,-.204],[.354,.531]])box(p,c,j*1.156,y,(a+b)*.5,.079,.13,b-a)
   }else box(p,c,j*1.156,y,-.092,.079,.13,1.246)
  }
  for(let z of [-.724,.695])rod(p,bark,[j*1.19,0,z],[j*1.19,1.49,z],.092)
 }
 roof(p)
 district(110200675,()=>furnish(p))
}
function furnish(p){
 box(p,wood,0,1.649,.592,1.925,.077,.103)
 rod(p,bark,[-1.019,1.514,.803],[-1.019,1.199,.803],.013);lamp(p,-1.019,1.061,.803)
 lamp(p,.407,1.828,.733,.8);light(p,-.72,1.06,.83,.75,1.9)
 for(let k=0;k<2;k++){
  box(p,grain,.765,.695+.42*k,-.52,.683,.056,.29)
  for(let i=0;i<5;i++){
   let h=rand(.16,.34)
   box(p,pick([wood,ivory,0xb74c27,0x62733b]),.52+i*.117,.73+.42*k+h/2,-.519,.092,h,.19)
  }
 }
 writingDesk(p)
 const draw=starScreen(p)
 rune(p,-.489,1.829,.763,.118)
 teacup(p)
 eastWindow(p)
 const frame=studioFrame(p)
 chair(frame);keyboard(frame)
 mink(frame,0,0,0,0,1,'artist')
 const s=hot(p,0,.91,.43,1.12,'Artist’s studio','With each keystroke, Astrid adds another ray to the star on the screen.',draw)
 s.zoom=2.079
}
import {windmill} from './windmill.js'
import {district} from './kit.js'
export function front(){
 district(1850040866,()=>windmill(fence))
 district(4149252876,cottage)
 district(4080763871,villagers)
}
function villagers(){
 market(mink,planks)
 wayfinder(code)
 const traveler=mink(world,0,0,0,0,1.052,'walker')
 hot(traveler,0,.519,0,.49,'Traveler','Astrid has walked this stretch twice. One trail is still missing from the map.')
 let ledge=G(world,1.812,-1.063,5.657)
 ledge.name='spectator-rock'
 rock(ledge,0x88684a,0,-.224,0,.497,.248,.342)
 cone(ledge,0x9b7859,0,-.061,.012,.297,.367,.156,9)
 mink(ledge,0,.005,0,-2.316,.719,'spectator',traveler)
 let crag=G(world,-3.692,2.859,1.606,-.55)
 cone(crag,0x81705e,0,-.648,0,.45,.525,1.247,9)
 for(let i=0;i<9;i++){
  let a=TAU*i/9,x=sin(a)*.415,z=cos(a)*.409,h=rand(.417,.619)
  rock(crag,pick(stone),x,-h-.067,z,rand(.22,.31),h,rand(.234,.36))
  rock(crag,pick(leaves),1.29*x,-.074,1.29*z,.15,.062,.113)
 }
 cone(crag,0x9f8869,0,-.063,0,.582,.543,.154,9)
 cone(crag,0x99a135,0,.014,0,.549,.582,.045,9)
 mink(crag,0,.029,0,0,1.22,'elder')
 hot(world,-3.692,3.385,1.606,.602,'Astrid the Wise','Astrid closes her eyes. Beyond the leaves, the stream murmurs.',hush(crag))
 let l=G(world,-1.358,3.406,-.018,-1.104)
 observatory(l,mink)
 hot(l,0,.748,.144,.653,'Stargazer','The stargazer just made a wish. Did you see the shooting star?',()=>skyEvents.shoot=true)
}