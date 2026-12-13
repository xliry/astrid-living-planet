import {T,G,V,world,box,rod,beam,cone,ring,rock,lamp,light,wood,grain,bark,brass,pick,rand,sin,cos,step,moving,hot,grid,ivory,ball} from './kit.js'
import {stoneBlock} from './approach.js'

export const bridgeLevel=-.428
const h=bridgeLevel,u0=-1.222,u1=1.221,len=u1-u0
const catenary=t=>.661*(Math.cosh(1.58*(t-.5))-Math.cosh(.79))
export function bridgePoint(t,side=0){
 const a=.0598
 return V(u0+t*len-a*side,h+catenary(t),5.221+.146*t+side)
}

function peg(p,at,height=.436){
 const high=at.clone(),low=at.clone()
 high.y+=height;low.y-=.152
 rod(p,wood,low.toArray(),high.toArray(),.049,.043,9)
 cone(p,bark,high.x,high.y,high.z,.049,.048,.038)
 cone(p,brass,high.x,high.y+.019,high.z,.036,.046,.018)
 for(let i of [0,1,2,3])cone(p,0xcd9e69,high.x,high.y-.069-.017*i,high.z,.05,.05,.016,11)
 high.y-=.086
 return high
}
function rope(p,a,b,dip=.042,r=.018){
 let last=a
 for(let i=1;i<=7;i++){
  const q=a.clone().lerp(b,i/7)
  q.y-=dip*sin(Math.PI*i/7)
  rod(p,0xc29864,last.toArray(),q.toArray(),r)
  last=q
 }
}
function landing(p){
 // First three risers face along the bridge. The final landing is
 // trimmed to the rotated front plank of the campsite.
 const edges=[1.221,1.368,1.515,1.662,1.822,1.982,2.131]
 const rear=x=>5.113-(x-1.405)*Math.tan(.170407)
 for(let i=0;i<edges.length-1;i++){
  const a=edges[i],b=edges[i+1],y=h+(Math.min(i,3)+1)*.10025
  const bounds=[[a,i===0?5.081:rear(a)+.009],[a,5.668],[b,5.668],[b,rear(b)+.009]]
  const line=(height,inset)=>bounds.map(([x,z],j)=>{
   const [u,v]=bounds[(j+2)%4]
   return [x+inset*(u-x),height,z+inset*(v-z)]
  })
  const m=stoneBlock(p,pick([0xb27542,wood,grain]),line(y-.139,.007),line(y-.012,.007),line(y,.028))
  m.name='camp-tread'
  for(let z of [rear(a)+.068,5.612])cone(p,bark,(a+b)/2,y+.002,z,.012,.012,.004,7)
 }
 for(let z of [5.203,5.558]){
  beam(p,bark,[1.193,-.542,z],[1.717,-.151,z],.081,.101)
  beam(p,bark,[1.709,-.16,z],[2.129,-.16,z],.094,.124)
 }
 const corner=V(2.116,-.027,5.608)
 const b=peg(p,V(1.696,-.027,5.608),.361),c=peg(p,corner,.361)
 rope(p,b,c,.027)
 rope(p,b,V(1.207,-.025,5.633),.081)
 const d=peg(p,V(2.116,-.027,5.255),.351)
 rope(p,c,d,.023)
 for(const u of [1.691,2.067])beam(p,wood,[u,-.179,5.529],[u,-.682,4.834],.079)
}
export function suspension(){
 // Local +x travels from the hammock to the camp. Local +z faces out.
 const p=G(world,0,0,0,Math.PI)
 p.name='suspension-bridge';p.userData.live=true
 const n=17
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,a=bridgePoint(i/n),b=bridgePoint((i+1)/n),v=bridgePoint(t)
  const plank=G(p,v.x,v.y,v.z,-.0597)
  plank.rotation.order='YXZ'
  plank.rotation.z=Math.atan2(b.y-a.y,len/n)
  box(plank,pick([wood,0xb56e3e,grain,0x90512c]),0,-.043,0,a.distanceTo(b)-.005,.086,.608)
  for(let j of [-1,1])cone(plank,bark,0,.001,.237*j,.012,.012,.004)
 }
 for(let j of [-1,1]){
  let last=null
  for(let i=0;i<=4;i++){
   const t=i*.25,at=bridgePoint(t,j*.267)
   const q=peg(p,at,i===0||i===4?.511:.396)
   if(last){
    rope(p,last,q,.057,.019)
    const h=V(0,.17,0)
    rope(p,last.clone().sub(h),q.clone().sub(h),.052,.013)
    for(let k=1;k<4;k++){
     const u=k/4,r=last.clone().lerp(q,u),d=.057*sin(u*Math.PI)
     r.y-=d
     const bottom=bridgePoint(t-.25+.25*u,j*.266)
     bottom.y-=.047
     rod(p,0x95633f,r.toArray(),bottom.toArray(),.009)
    }
   }
   last=q
  }
  let a=bridgePoint(0,.236*j);a.y-=.094
  for(let i=1;i<=n;i++){
   const b=bridgePoint(i/n,.236*j);b.y-=.094
   rod(p,bark,a.toArray(),b.toArray(),.043)
   a=b
  }
  const te=bridgePoint(1,.244*j),th=bridgePoint(0,.244*j)
  for(const [pt,dir] of [[te,1],[th,-1]]){
   const base=pt.clone();base.y-=.646
   rod(p,wood,pt.toArray(),base.toArray(),.069)
   const brace=pt.clone().add(V(-.428*dir,-.283,0))
   beam(p,bark,base.toArray(),brace.toArray(),.077)
   beam(p,wood,base.toArray(),[pt.x+.41*dir,-.739,pt.z-.236],.095)
  }
 }
 landing(p)
}

function sling(p){
 const g=G(p,0,.875,-.136)
 g.name='hammock'
 const half=.707
 const cloth=(u,v)=>{
  const f=Math.sin(u*Math.PI),curve=v*2-1
  return [(u-.5)*1.226,-.082-f*(.572-.162*curve*curve),curve*.282*(.482+.518*f)]
 }
 for(const face of [-1,1]){
  grid(g,0xffffff,38,18,(u,v)=>{
   const [x,y,z]=cloth(u,v)
   const edge=Math.abs(v-.5)
   const color=edge>.464?0xc46a3b:edge>.409?0xcd874f:
     Math.abs(u-.191)<.02||Math.abs(u-.809)<.02?0xffcb78:0xffe6c0
   return [x,y+.008*face,z,new T.Color(color)]
  },face<0)
 }
 for(let j of [-1,1]){
  const target=V(half*j,0,0)
  const u=j===-1?0:1
  rod(g,wood,cloth(u,0),cloth(u,1),.017)
  for(let k=0;k<7;k++)rod(g,0xd5aa76,cloth(u,k/6),target.toArray(),.006)
  for(let k=1;k<=24;k++)rod(g,0xe4b779,cloth((k-1)/24,u),cloth(k/24,u),.012)
  for(let k=2;k<18;k++){
   const [x,y,z]=cloth(k/20,u)
   rod(g,0xffe1aa,[x,y,z],[x+.01,y-.059,z+.017*j],.007,.003)
  }
 }
 // The embroidered cushion is part of the swinging frame.
 const cushion=G(g,-.307,-.425,-.018)
 cushion.rotation.z=-.781
 ball(cushion,0xd56039,0,0,0,.166,.069,.189)
 for(const x of [-.086,.086])ball(cushion,0xffcb76,x,.034,0,.011,.032,.137)
 let now=0,start=-40
 moving(g,t=>{
  now=t
  const dt=t-start
  g.rotation.x=.058*sin(t*1.706)+.384*Math.exp(-dt*.396)*sin(dt*3.811)
 })
 hot(p,0,.432,-.085,.509,'Hammock','A little shade, a quiet moment. Tap the hammock to set it swaying.',()=>start=now)
}
export function hammock(tree){
 const p=G(world,2.106,bridgeLevel,-5.10,Math.PI)
 p.name='hammock-landing';p.userData.live=true
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.147
  const edge=.451-.063*step(.4,.87,-x)
  box(p,pick([wood,grain,0xa56232,0xbe7743]),x,-.042,(edge-.449)*.5,.141,.084,edge+.449)
  for(const z of [edge-.071,-.388])cone(p,bark,x,.002,z,.011,.011,.004,6)
 }
 for(const z of [-.291,.301])box(p,bark,0,-.128,z,1.709,.107,.078)
 for(const x of [-.651,-.276,.274,.714]){
  const a=V(x,-.137,.343),b=V(x,-.772,-.181)
  beam(p,wood,a.toArray(),b.toArray(),.092)
  rod(p,bark,[x,-.116,-.176],b.toArray(),.056)
 }
 // Stone toe follows the curved side of the planet, under the planks.
 for(const [x,z] of [[1.286,-5.119],[1.769,-5.174],[2.183,-5.069],[2.623,-5.022],[2.847,-4.794]]){
  for(let i=0;i<4;i++){
   const r=1-.02*i
   rock(world,pick([0x796958,0x896852,0x93765c,0x80674e]),x*r,-.831-i*.373,z*r,.342,.317,.337)
  }
  rock(world,0x768536,x,-.583,z-.131,.286,.081,.211)
 }
 for(const j of [-1,1]){
  const x=.742*j
  rod(p,bark,[x,-.14,-.136],[x,1.046,-.136],.059)
  for(let k=0;k<5;k++)cone(p,0xc68c4b,x,.831+.022*k,-.136,.068,.068,.019)
  cone(p,grain,x,1.033,-.136,.067,.069,.041)
 }
 sling(p)
 lamp(p,.742,1.175,-.136,.831)
 light(p,.742,1.133,-.103,.729,1.951)
 const oak=tree(2.924,-5.014,.783,'oak',-.525)
 oak.scale.z*=.783
}
