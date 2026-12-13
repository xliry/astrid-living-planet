import {T,V,G,world,box,rod,cone,rock,ball,beam,grid,ring,bark,wood,grain,ivory,brass,leaves,hot,lamp,light,rand,pick,TAU,sin,cos,district} from './kit.js'
import {floor} from './terrace.js'
import {daylight} from './flow.js'

const earth=0x492b20,frames=0x604027
function deck(p,w,d,n){
 for(let i=0;i<n;i++){
  const x=((i+.5)/n-.5)*w
  box(p,pick([wood,grain,0xa56232,0xbe7743]),x,-.041,0,w/n-.005,.082,d)
  for(let k of [-1,1])cone(p,bark,x,.001,d*.46*k,.009,.01,.004,6)
 }
 for(let j of [-1,1])box(p,bark,0,-.127,d*.372*j,w,.098,.084)
}

function sprig(p,x,y,z,r,a,c){
 const m=G(p,x,y,z,a,r)
 const leaf=rock(m,c,0,.047,.049,.058,.032,.097)
 leaf.rotation.set(-.74,0,.15*sin(a))
 rod(m,0x829136,[0,.024,.016],[.007,.085,.089],.006,.003,4)
}
function squash(p,x,z,row){
 const a=rand(0,TAU),r=rand(.78,1.041),base=G(p,x,.191,z,a,r)
 const c=pick(row===1?[0xe37516,0xf29010,0xffb020]:[0xe45910,0xe8750d,0xff9618,0xe9a322])
 for(let i=0;i<6;i++){
  const u=i*TAU/6
  const lobe=rock(base,c,.042*sin(u),0,.042*cos(u),.067,.079,.064)
  lobe.rotation.set(0,u,0)
 }
 rod(base,0x496124,[0,.04,0],[.017,.117,.013],.018,.011,6)
 for(let i=0;i<3;i++)sprig(base,.021,.07,.005,.713,i*TAU/3,pick(leaves))
}
function beds(mink){
 const g=G(world,3.343,floor,-3.587,Math.PI)
 g.name='squash-garden'
 deck(g,1.419,1.137,10)
 for(const z of [-.405,.411]){
  beam(g,bark,[-.595,-.097,z],[-.595,-.374,z],.101)
  beam(g,wood,[-.615,-.139,z],[-.196,-.763,z*.833],.087)
 }
 district(5834,()=>{
  rock(g,0x8d755c,-.563,-.643,.313,.196,.405,.185)
  rock(g,0x877262,-.424,-.537,-.36,.286,.383,.224)
  rock(g,0x667631,-.455,-.263,-.392,.206,.092,.165)
 })
 for(let j of [-1,1]){
  const plot=G(g,j*.478,0,0)
  box(plot,earth,0,.052,0,.416,.104,1.053)
  for(let side of [-1,1]){
   box(plot,0xa35d34,.214*side,.058,0,.027,.116,1.091)
   box(plot,wood,0,.058,.531*side,.414,.116,.027)
  }
  for(let row=0;row<3;row++){
   const z=(row-1)*.346
   for(let k of [-1,1])squash(plot,.094*k,z+j*k*.037,row)
   for(let i=0;i<5;i++)sprig(plot,rand(-.18,.18),.101,z+rand(-.117,.117),rand(.64,1.01),rand(0,TAU),pick(leaves))
  }
 }
 const grower=mink(g,0,-.006,-.105,-.298,1.035,'farmer')
 hot(g,0,.544,0,.756,'Gardener','One last row of squash to water before sunset.',grower.userData.waterGarden)
 // Tie a little red kerchief to the back of the hat.
 const hat=grower.getObjectByName('farmer-nose').parent
 for(let side of [-1,1]){
  ball(hat,0xbe3821,side*.053,.239,-.237,.058,.025,.037).rotation.z=side*.356
  beam(hat,0xba3521,[0,.23,-.213],[side*.069,.161,-.367],.043,.019)
 }
 ball(hat,0xffbd38,0,.235,-.245,.026)
}

// Thin panes, not solid cubes. Combine all greenhouse glazing into one
// shell, with one-sided highlights and a band of moisture near the soil.
function glazing(p,profile,len){
 const vertices=[],indices=[]
 function pane(a,b,c,d){
  const i=vertices.length/3
  vertices.push(...a,...b,...c)
  indices.push(i,i+1,i+2)
  if(d){vertices.push(...d);indices.push(i+2,i+3,i)}
 }
 for(let i=1;i<profile.length;i++){
  let a=profile[i-1],b=profile[i]
  pane([...a,-len],[...a,len],[...b,len],[...b,-len])
 }
 for(let z of [-len,len]){
  for(let i=1;i<profile.length-1;i++)pane([...profile[0],z],[...profile[i],z],[...profile[i+1],z])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices)
 geo.computeVertexNormals()
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{daylight},
  vertexShader:`
   varying vec3 view,n,local;
   void main(){
    local=position;
    n=normalMatrix*normal;
    vec4 eye=modelViewMatrix*vec4(position,1.);
    view=-eye.xyz;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying vec3 view,n,local;
   uniform float daylight;
   void main(){
    vec3 dir=normalize(view);
    float edge=pow(1.-abs(dot(dir,normalize(n))),3.);
    float fog=1.-smoothstep(.09,.45,local.y);
    float s=dot(local,vec3(.94,.54,.79))+dir.x*.18;
    float stripe=1.-smoothstep(.03,.12,abs(fract(s*1.74)-.61));
    float reflection=.152+.373*edge+.105*stripe+.108*fog;
    vec3 sky=mix(vec3(.061,.166,.328),vec3(.34,.63,.61),daylight);
    gl_FragColor=vec4(sky*(.89+stripe*.31+edge*.26),reflection);
   }`
 })
 mat.forceSinglePass=true
 const m=new T.Mesh(geo,mat);m.name='greenhouse-glass';p.add(m)
}
function tomato(p,x,z){
 const m=G(p,x,.151,z)
 cone(m,0xc56539,0,.082,0,.119,.083,.153,10)
 cone(m,0xe0894a,0,.155,0,.13,.13,.035,10)
 cone(m,earth,0,.175,0,.115,.115,.006,10)
 const h=rand(.489,.713)
 rod(m,0x6b7525,[0,.174,0],[.018,h,0],.014,.007)
 for(let i=0;i<6;i++){
  const a=i*2.4+z,h0=.21+(h-.21)*(i/6)
  sprig(m,.02,h0,0,rand(.814,1.199),a,pick(leaves))
  if(i%2){
   rod(m,0x496120,[.02,h0,0],[.078*sin(a),h0+.015,.077*cos(a)],.009,.003)
   ball(m,pick([0xc13313,0xeba921,0xef5a16]),.078*sin(a),h0-.026,.077*cos(a),.049)
  }
 }
}
function greenhouse(){
 const g=G(world,2.085,floor,-3.584,Math.PI)
 g.name='greenhouse'
 deck(g,1.109,.963,9)
 box(g,wood,0,-.04,.525,1.109,.08,.084)
 const profile=[[-.502,.028],[-.502,.742],[-.374,.956],[0,1.197],[.374,.956],[.502,.742],[.502,.028]]
 for(let i=0;i<=4;i++){
  const z=(i-2)*.225
  profile.forEach(([x,y],j)=>{
   if(j)rod(g,frames,[...profile[j-1],z],[x,y,z],.024)
   if(!i)rod(g,frames,[x,y,z],[x,y,-z],.023)
  })
 }
 glazing(g,profile,.45)
 for(let z of [-.452,.452]){
  for(let j of [-1,1])rod(g,bark,[j*.191,0,z],[j*.191,1.065,z],.021)
  rod(g,frames,[-.485,.796,z],[.484,.796,z],.019)
  for(const j of [-1,1])box(g,wood,j*.347,.094,z,.274,.158,.032)
 }
 for(const j of [-1,1]){
  box(g,bark,j*.346,.098,0,.244,.112,.849)
  for(let i=-1;i<=1;i++)tomato(g,.349*j,.267*i)
 }
 for(let y of [.021,.199,.746])box(g,wood,0,y,.467,.367,.034,.033)
 for(let j of [-1,1])box(g,wood,j*.168,.384,.467,.025,.74,.033)
 box(g,grain,0,.105,.467,.312,.154,.017)
 ball(g,brass,.12,.431,.497,.028)
 beam(g,bark,[0,1.193,.067],[0,.938,.067],.02)
 lamp(g,0,.87,.067,.629)
 light(g,0,.743,0,.742,1.883)
 for(let x of [-.466,.456]){
  beam(g,wood,[x,-.097,.382],[x,-.641,.17],.091)
 }
}
export function orchard(mink){
 district(2946032658,()=>beds(mink))
 district(1101902915,greenhouse)
}
