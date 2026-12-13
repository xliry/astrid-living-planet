import {T,world,G,rod,ball,rock,mesh,cone,light,V,rand,pick,sin,cos} from './kit.js'
import {H} from './terrain.js'
const glades=[]
export function duskOnRidge(day,t){
 for(let {m,l,x} of glades){
  const warmth=(1-day)*(.91+.09*sin(t*1.7+x))
  m.emissiveIntensity=.043+.89*warmth
  l.powerFactor=.018+warmth
 }
}

// Sample the vertical outline looking out from the plateau. Embed each ledge
// into that contour so the path at the foot of the crag stays clear.
function face(a,height){
 let lo=.15,hi=1.57
 for(let j=0;j<12;j++){
  let r=(hi+lo)*.5
  if(H(-3.6-r*cos(a),1.22+r*sin(a))>height)lo=r
  else hi=r
 }
 const r=lo-.055
 return G(world,-3.6-r*cos(a),height,1.22+r*sin(a),a-Math.PI/2)
}

const moss=[0x637531,0x6d832b,0x829132,0x98a83b]
function fern(p,x,y,z,s){
 let f=G(p,x,y,z,0,s)
 for(let i=0;i<6;i++){
  let leaf=G(f,0,0,0,i*2.4)
  let len=rand(.168,.274),rise=rand(.128,.297)
  let point=t=>V(0,rise*t*(1.85-1.12*t),len*t)
  for(let k=0;k<5;k++){
   let t=(k+.2)/5,b=point(t)
   rod(leaf,0x739332,point(k/5).toArray(),point((k+1)/5).toArray(),.007,.004,4)
   let w=.019+.049*sin(Math.PI*t)
   if(!k)continue
   for(let side of [-1,1]){
    const tip=b.clone().add(V(w*side,.019,.044))
    rod(leaf,pick(moss),b.toArray(),tip.toArray(),.023,.002,4)
   }
  }
 }
}
function hanging(p,x,y,z,len){
 for(let i=0;i<3;i++){
  let b=V(x+.083*i,y,z)
  const n=Math.ceil(len/.082)-i*2
  for(let j=1;j<=n;j++){
   let a=b
   b=V(x+.083*i+.037*sin(j*.99+i),y-j*.082,z+.044*sin(j*.67)+j*.007)
   rod(p,0x48562b,a.toArray(),b.toArray(),.009,.007,5)
   let side=(j%2)*2-1
   let size=.106-.043*j/n
   const l=rock(p,pick(moss),b.x+.036*side,b.y,b.z+.019,size*.66,size,.031)
   l.rotation.z=side*.52
  }
 }
}

// The caps keep their warm daylight colour and pick up a dim amber glow after dusk.
function fungi(p,x,y,z){
 const nest=G(p,x,y,z)
 const m=new T.MeshLambertMaterial({color:0xed8226,emissive:0xff8028})
 for(let [u,v,s] of [[-.079,.005,.67],[.025,.028,1],[.113,-.019,.5]]){
  const mushroom=G(nest,u,0,v,0,s)
  mushroom.rotation.z=-u*1.71
  cone(mushroom,0xffdd99,0,.076,0,.022,.031,.172,7)
  ball(mushroom,0xffdfad,0,.143,0,.083,.019,.085)
  const cap=mesh(mushroom,new T.SphereGeometry(.091,10,5,0,Math.PI*2,0,1.56),0xffffff,0,.148,0,1,.817,1)
  cap.material=m
  for(let j=0;j<4;j++)ball(mushroom,0xffedbf,.063*cos(j*1.57),.201,.062*sin(j*1.57),.012)
 }
 const l=light(nest,0,.18,.133,.126,.745)
 glades.push({m,l,x})
}

export function ridge(){
 const umber=[0x806353,0x907362,0x74594b,0x856e61,0xa48467]
 // azimuth, centre height, lateral radius, height radius, depth, plant
 const slabs=[
  [.17,1.52,.346,.656,.256,0],[.31,.767,.283,.377,.238,1],
  [.437,1.655,.239,.471,.285,0],[.567,1.158,.327,.569,.319,2],
  [.645,.381,.336,.352,.232,0],[.897,.312,.261,.53,.256,1],
  [.826,1.426,.291,.644,.288,0],[.951,1.879,.307,.426,.245,0],
  [1.093,1.29,.375,.364,.376,3],[1.13,.77,.312,.337,.289,0],
  [1.19,.306,.223,.382,.252,1],[.412,2.171,.284,.318,.226,0],
  [-.596,1.786,.265,.417,.256,0],[-.373,1.302,.282,.386,.249,0],
  [-.183,1.724,.224,.378,.264,3],[-.121,.576,.231,.321,.199,0],
  [-.043,1.003,.172,.333,.215,0]
 ]
 for(let [a,y,w,h,d,plant] of slabs){
  let p=face(a,y)
  const slab=rock(p,pick(umber),0,0,0,w,h,d)
  slab.rotation.set(-.12,rand(-.26,.26),rand(-.22,.22))
  if(!plant)continue
  let ledge=h*.674
  rock(p,0xa58263,0,ledge-.055,.105,w*1.07,.126,d)
  rock(p,0x728034,0,ledge+.01,.123,w*1.04,.091,d*.937)
  for(let k=0;k<7;k++){
   const t=k*.449
   rock(p,pick(moss),.86*w*cos(t),ledge+.029,.108+d*.8*sin(t),rand(.068,.105),.068,.091)
  }
  if(plant===1)fern(p,0,ledge+.054,.194,.84)
  if(plant===2)fungi(p,.006,ledge+.078,.284)
  if(plant===3){
   fern(p,.122,ledge+.068,.199,a<0?.68:1.076)
   hanging(p,a<0?-.109:-.231,ledge+.05,d+.063,a<0?.405:.583)
  }
 }
}
