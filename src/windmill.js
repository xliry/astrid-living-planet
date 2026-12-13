import {T,G,V,world,ball,rod,cone,ring,beam,grid,box,wood,bark,grain,stone,ivory,brass,rock,leaves,rand,pick,sin,cos,step,TAU,hot,moving,light,glow,tick} from './kit.js'
import {H} from './terrain.js'
import {robin} from './flight.js'
import {daylight} from './flow.js'
let gust=0,wind=0

function pennant(){
 const x=3.137,z=-.098,p=G(world,x,H(x,z),z,.486)
 p.name='mill-banner'
 rod(p,bark,[0,-.189,0],[0,2.18,0],.047,.043)
 rod(p,wood,[-.102,2.059,0],[.773,2.059,0],.036)
 cone(p,grain,0,2.19,0,.061,.059,.051)
 ball(p,brass,0,2.255,0,.054)
 for(let h of [2.024,1.999,2.102])cone(p,0xeabaa5,0,h,0,.057,.057,.019)
 for(let i=0;i<4;i++)ring(p,brass,.135+i*.176,2.047,0,.048,.011).rotation.y=Math.PI*.5
 const geo=new T.PlaneGeometry(1,1,12,16)
 const mat=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide})
 // Draw the small cream profile directly in the cloth coordinates.
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 cloth;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncloth=uv;')
  s.fragmentShader=`
   varying vec2 cloth;
   float oval(vec2 p,vec2 c,vec2 radii){
    return length((p-c)/radii)-1.;
   }
   float stroke(vec2 p,vec2 a,vec2 b){
    vec2 d=b-a;
    return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
   }
   float fill(float d){
    float aa=max(fwidth(d)*.63,.0001);
    return 1.-smoothstep(-aa,aa,d);
   }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=(cloth-vec2(.51,.522))*vec2(1.,1.24);
   vec3 cinnabar=vec3(.584,.121,.027);
   float profile=min(oval(p,vec2(-.069,.116),vec2(.189,.155)),oval(p,vec2(-.188,.242),vec2(.066)));
   float nose=stroke(p,vec2(.057,.103),vec2(.254,.054))-.126+.22*max(0.,p.x);
   float neck=stroke(p,vec2(-.098,.116),vec2(-.243,-.264))-.11+.18*p.y;
   float chin=oval(p,vec2(.129,-.234),vec2(.208,.237));
   float mark=fill(max(min(min(profile,nose),neck),-chin));
   float dotEye=fill(length(p-vec2(.008,.16))-.034);
   float dotNose=fill(length(p-vec2(.302,.083))-.039);
   float dotEar=fill(length(p-vec2(-.183,.237))-.032);
   float seam=fill(abs(min(cloth.x,1.-cloth.x)-.048)-.009)+fill(abs(cloth.y-.948)-.008);
   vec3 dye=mix(cinnabar,vec3(1.,.841,.551),mark*(1.-clamp(dotEye+dotNose+dotEar,0.,1.)));
   diffuseColor.rgb=mix(dye,vec3(.958,.489,.184),.61*min(1.,seam));
  `)
 }
 const flag=new T.Mesh(geo,mat)
 flag.name='wind-cloth';flag.castShadow=flag.receiveShadow=true
 p.add(flag)
 const pos=geo.attributes.position,uv=geo.attributes.uv
 moving(flag,t=>{
  const amplitude=.71+gust*.11
  for(let i=0;i<pos.count;i++){
   const u=uv.getX(i),v=1-uv.getY(i)
   const y=v*(.794-.126*(1-Math.abs(2*u-1)))
   const wave=sin(5.4*v-3.1*wind+2.13*u)
   const bend=amplitude*y*(.21+.136*wave)
   pos.setXYZ(i,.108+.576*u+bend*.52,2.009-y+.068*bend+.009*sin(8*u+wind)*v,
    y*amplitude*(.23*wave+.056*cos(7.7*u+wind)))
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 })
}

function sail(rot,i){
 const p=G(rot)
 p.rotation.z=i*TAU/4
 const fabric=(u,v)=>{
  const x=(u-.5)*(.432+.073*v)
  return [x,.529+v*1.052,.013+.022*x+.074*sin(u*Math.PI)*sin(2*Math.PI*v)**2]
 }
 for(const flip of [true,false])grid(p,0xffe0ae,8,14,(u,v)=>{
  const [x,y,z]=fabric(u,v)
  return [x,y,z+(flip?.011:-.011),new T.Color(u<.04||u>.96?0xc59058:0xfffdf5)]
 },flip)
 box(p,bark,0,.768,-.044,.066,1.665,.068)
 for(let j of [-1,1])beam(p,wood,[.217*j,.505,.011],[.253*j,1.602,.018],.044,.064)
 for(let k=0;k<3;k++){
  const y=.529+k*.526,w=.232+.019*k
  box(p,grain,0,y,.029,w*2+.023,.038,.071)
  for(const j of [-1,1])ball(p,bark,w*.93*j,y,.066,.012)
 }
 for(let v of [.345,.39,.435])box(p,brass,0,v,-.042,.079,.021,.082)
}

function rotor(g){
 const rot=G(g,0,1.912,1.059)
 rot.name='mill-rotor'
 rod(g,wood,[0,1.912,.43],[0,1.912,1.078],.147)
 rod(g,bark,[0,1.912,.853],[0,1.912,.966],.164)
 for(let i=0;i<4;i++)sail(rot,i)
 rod(rot,wood,[0,0,-.092],[0,0,.119],.188,.177,14)
 ring(rot,brass,0,0,.114,.143,.021)
 ball(rot,0x805031,0,0,.13,.11,.11,.042)
 for(let k=0;k<8;k++)ball(rot,0xffc46c,.089*sin(k*TAU/8),.089*cos(k*TAU/8),.162,.015)
 rod(rot,brass,[0,0,.148],[0,0,.201],.049,.043)
 let angle=.76,speed=0
 moving(rot,(t,dt)=>{
  const damping=Math.exp(-dt*1.1)
  speed+= (gust-speed)*(1-Math.exp(-dt*8))
  angle-=dt*(.247+.046*sin(.725*t)+speed)
  wind+=dt*(1+speed*.619)
  gust*=damping
  rot.rotation.z=angle
 })
 hot(g,0,1.721,.556,1.439,'Windmill','A gust catches the flag and the sails spin faster.',()=>gust=3.352)
}

function windows(g){
 const pane=new T.MeshBasicMaterial({color:0xffbf51})
 tick.push(()=>pane.color.setRGB(1.764-.614*daylight.value,.91-.336*daylight.value,.286-.213*daylight.value))
 const casing=0x713d21
 for(let i=0;i<4;i++){
  const r=G(g,0,i===2?.492:0,0,i*TAU/4)
  const z=i===2?.646:.708
  box(r,bark,0,.916,z,.347,.436,.091)
  box(r,ivory,0,.915,z+.048,.272,.396,.017).material=pane
  ball(r,ivory,0,1.095,z+.044,.14,.122,.014).material=pane
  for(let j of [-1,1]){
   beam(r,casing,[j*.189,1.091,z+.042],[0,1.251,z+.05],.052)
   beam(r,wood,[j*.156,.697,z+.052],[j*.156,1.112,z+.052],.035)
  }
  box(r,casing,0,.959,z+.067,.029,.51,.033)
  box(r,wood,0,.943,z+.071,.289,.029,.03)
  box(r,grain,0,.692,z+.046,.437,.064,.184)
  box(r,casing,0,.644,z+.019,.338,.034,.119)
  glow(r,0,.961,z+.019,.017,.876)
 }
}
function door(g){
 const p=G(g,0,0,0,Math.PI)
 box(p,bark,0,.482,.774,.436,.964,.104)
 for(let i=-3;i<=3;i++)box(p,i%2?wood:0xa66331,i*.052,.438,.832,.048,.834,.027)
 for(let y of [.16,.664])box(p,0x524036,-.063,y,.857,.287,.046,.023)
 box(p,grain,0,.924,.825,.481,.054,.145)
 ring(p,brass,.109,.42,.871,.048,.011)
 ball(p,brass,.109,.463,.86,.019)
 box(p,0xa88a6b,0,.004,.909,.471,.073,.244)
}
export function windmill(fence){
 const site=G(world,1.51,3.456,-.019)
 site.name='mill-site'
 const g=G(site,0,0,0,.557)
 cone(g,0xffdda1,0,.989,0,.552,.784,1.984,32)
 for(let i=0;i<18;i++)for(let j=0;j<2;j++){
  const a=i*TAU/18+j*.173
  if(Math.abs(a-Math.PI)<.308)continue
  const stoneFace=G(g,.749*sin(a),.081+j*.177,.749*cos(a),a)
  box(stoneFace,pick(stone),0,j===0?-.042:0,0,.255,j===0?.253:.176,.183)
 }
 cone(g,0x775137,0,.353,0,.763,.791,.046,32)
 windows(g);door(g)
 cone(g,0x6b3723,0,1.814,0,.774,.757,.097,22)
 for(let i=0;i<18;i++){
  const r=G(g,0,1.784,0,i*TAU/18)
  beam(r,bark,[0,-.182,.562],[0,.013,.713],.049)
 }
 for(let i=0;i<4;i++){
  const r=.857-i*.176,h=1.858+i*.19,n=26-4*i
  cone(g,0x7c381c,0,h+.093,0,r-.244,r-.076,.29,n)
  for(let j=0;j<n;j++){
   const a=(j+.5*i)*TAU/n
   const t=G(g,0,h,0,a)
   const width=r*TAU/n
   const tile=box(t,pick([0xb5511e,0x9d4018,0x9d4c27,0xb35c29,0xb26430]),0,.083,r-.106,width*.994,.333,.051)
   tile.rotation.x=-.737
  }
 }
 cone(g,bark,0,2.653,0,0,.251,.302,15)
 rod(g,bark,[0,2.731,0],[0,2.849,0],.046,.03)
 ball(g,brass,0,2.873,0,.071)
 rotor(g)
 const warm=light(g,0,.997,.94,.552,1.433)
 tick.push(()=>warm.powerFactor=.763+.137*gust)
 const boundary=G(site,0,0,0,.703)
 fence(boundary,Array.from({length:11},(_,i)=>{let a=-1.41+i*.417;return[1.462*sin(a),0,1.366*cos(a)]}))
 const perch=-1.41
 robin(boundary,1.462*sin(perch),.423,1.366*cos(perch),-.557,1.131,.39)
 pennant()
}
