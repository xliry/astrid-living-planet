import {T,V,G,world,box,ball,cone,rod,beam,mesh,ring,grid,wood,bark,grain,ivory,ink,brass,TAU,sin,cos,step,moving,hot,glow,lamp,light} from './kit.js'
import {awning,awningBack} from './awning.js'
import {shopFrame} from './shop.js'
const russet=0xa43b21,leather=0x733525,teal=0x235259,coffee=0x412422
const bench={x:0,y:.384,z:.421,width:.821,depth:.53}
const top=bench.y+.04
let activated=-12,now=0
function pull(t){
 const a=t-activated
 return step(0,.24,a)*step(1.09,.63,a)
}

export function apron(body,right){
 const cloth=right?teal:russet
 ball(body,cloth,0,.134,.107,.173,.182,.114)
 for(let j of [-1,1]){
  rod(body,leather,[.117*j,.358,.109],[.1*j,.24,.189],.018)
  ball(body,brass,.1*j,.238,.194,.016)
 }
 box(body,cloth,0,.116,.216,.197,.094,.032)
 box(body,right?0x456970:0xc46a38,0,.159,.233,.202,.016,.01)
}
export function workArm(p,j,right){
 const near=(right?1:-1)===j
 const side=right?1:-1
 const target=near?[side*.319,.523,.536]:[side*.35,top+.052,.299]
 const hand=p.worldToLocal(p.parent.localToWorld(V(...target)))
 const elbow=[j*.237,near?.428:.482,.137]
 rod(p,0xf87816,[j*.15,.572,.024],elbow,.08,.067)
 ball(p,0xf87816,...elbow,.068)
 const arm=G(p,...elbow)
 hand.sub(V(...elbow))
 rod(arm,0xf87816,[0,0,0],hand.toArray(),.066,.05)
 const wrist=hand.clone().multiplyScalar(.69)
 rod(arm,right?teal:leather,wrist.toArray(),hand.clone().multiplyScalar(.827).toArray(),.054)
 const paw=ball(arm,coffee,...hand.toArray(),.054,.05,.054)
 paw.name='maker-hand'
 if(near){
  paw.name='maker-control'
  moving(arm,t=>arm.rotation.x=.115*pull(t))
 }
}
function shade(g){
 for(const j of [-1,1])for(const k of [-1,1]){
  let h=k<0?1.439:1.396
  const z=k<0?awningBack(j*1.038)+.056:.584
  // Short rear corbel clears the builder's tail where the cliff
  // projects into the stall. Transfer its load to the front upright.
  const corbel=j>0&&k<0
  if(corbel){
   beam(g,bark,[1.038,1.269,z],[1.038,.936,.584],.063,.063)
   beam(g,grain,[1.038,1.304,z],[1.038,1.304,.583],.081,.062)
   ball(g,brass,1.081,1.301,z+.042,.021)
  }
  rod(g,wood,[j*1.038,corbel?1.249:0,z],[j*1.038,h+.111,z],.052).name='awning-post'
  for(let l=0;l<3;l++)cone(g,0xd7ad6d,j*1.038,h+.023*l,z,.063,.063,.018)
  if(!corbel)cone(g,bark,j*1.038,.117,z,.061,.077,.152)
 }
 awning(g)
 rod(g,bark,[-1.038,1.297,.565],[-1.038,1.297,.788],.024)
 rod(g,brass,[-1.038,1.297,.775],[-1.038,1.164,.775],.012)
 lamp(g,-1.038,1.007,.775,.786)
 light(g,-.95,1.024,.823,.33,1.492)
}
function shelving(g){
 // A backboard against the cliff, with storage above the moving tails.
 for(let i=-6;i<=6;i++){
  const h=1.357-.151*cos(Math.PI*Math.max(0,Math.abs(i)*.16-.077)/2.271)
  box(g,i%2?0x72402a:0x643523,i*.16,h*.5,-.036,.157,h,.058)
 }
 for(let j of [-1,1]){
  beam(g,wood,[j*1.035,1.25,-.059],[j*1.035,1.296,awningBack(j*1.035)+.056],.085)
  box(g,grain,j*.656,.354,.026,.625,.053,.149)
  box(g,wood,j*.659,.528,.027,.605,.294,.111)
  for(let i of [-1,1]){
   box(g,0xaa642e,j*.65+i*.143,.53,.09,.26,.234,.028)
   ball(g,brass,j*.65+i*.143,.532,.124,.021)
  }
 }
 box(g,grain,0,.935,.044,.754,.037,.172)
 for(let i=-3;i<=3;i++){
  let h=.131+.061*cos(3*i+.41)
  box(g,[0xa64c2a,0x537274,0xcb8940,0x864022][(i+3)%4],i*.085,.954+h/2,.061,.076,h,.108)
  box(g,ivory,i*.085,.989,.116,.071,.009,.005)
 }
}
function engine(g){
 const lens=G(g,0,.744,.416),size=.143
 lens.name='makers-cube'
 // A very thin glass skin shares the axes of the wire frame.
 const c=box(lens,ivory,0,0,0,.283,.283,.283)
 const film=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{power:{value:0}},
  vertexShader:`
   varying vec3 local,view,n;
   void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    local=position;
    n=normalMatrix*normal;
    view=-pos.xyz;
    gl_Position=projectionMatrix*pos;
   }`,
  fragmentShader:`
   varying vec3 local,view,n;
   uniform float power;
   void main(){
    float rim=pow(1.-abs(dot(normalize(view),normalize(n))),2.);
    float shine=pow(max(0.,cos(dot(local,vec3(6.,3.,-4.))-.4)),14.);
    vec3 colour=mix(vec3(1.,.55,.11),vec3(.12,.93,1.),power);
    gl_FragColor=vec4(colour+shine*.5,.065+rim*.31+shine*.12+.09*power);
   }`
 })
 c.material=film
 const gold=new T.MeshBasicMaterial({color:0xffdf7a})
 for(const j of [-1,1])for(const k of [-1,1]){
  for(let axis=0;axis<3;axis++){
   const a=[j*size,k*size],b=[...a];a.splice(axis,0,-size);b.splice(axis,0,size)
   rod(lens,ivory,a,b,.009).material=gold
  }
  for(let q of [-1,1])ball(lens,ivory,j*size,k*size,q*size,.016).material=gold
 }
 const core=glow(lens,0,0,0,.045,.818)
 const power=light(g,0,.69,.427,.257,.941)

 const hue=new T.Color(0x70eeee),sunlight=new T.Color(0xffdf7a)
 // Use a single animated frame for the orbiting flecks so they batch together.
 const orbit=G(g,0,.74,.416)
 for(let i=0;i<9;i++){
  const a=i*TAU/9,x=.196*sin(a),z=.196*cos(a),y=.163*sin(2*a)
  ball(orbit,ivory,x,y,z,.014).material=gold
 }
 orbit.userData.live=true
 moving(lens,t=>{
  now=t
  const elapsed=t-activated-.119,u=step(0,.45,elapsed)*step(2.89,1.28,elapsed)
  const spin=step(0,2.89,elapsed)
  lens.rotation.y=.72*t+spin*TAU
  lens.rotation.z=.092*sin(2*t)+u*.337
  lens.position.y=.735+.024*sin(2.25*t)+u*.09
  core.scale.setScalar(.039+.007*sin(t*3.53)+u*.039)
  film.uniforms.power.value=u
  gold.color.copy(sunlight).lerp(hue,u)
  power.color.copy(gold.color);power.powerFactor=1+1.55*u
  orbit.visible=u>.02
  orbit.position.y=lens.position.y
  orbit.rotation.y=-spin*TAU
  orbit.scale.setScalar(.39+u*.91)
 })
 return ()=>activated=now
}

export function market(mink,planks){
 const g=shopFrame()
 planks(g,0,0,0,2.264,1.411,11,false)
 shade(g);shelving(g)
 const table=G(g,0,0,0);table.name='makers-table'
 planks(table,0,bench.y,bench.z,bench.width,bench.depth,6)
 for(const j of [-1,1])for(const k of [-1,1]){
  box(table,wood,j*.327,.209,bench.z+k*.187,.067,.352,.077)
 }
 cone(table,0x432626,0,.446,.416,.186,.202,.041,14)
 cone(table,brass,0,.472,.416,.155,.173,.014,14)
 cone(table,teal,0,.481,.416,.117,.119,.009,16)
 for(const j of [-1,1]){
  cone(table,leather,j*.319,top+.014,.536,.042,.055,.031)
  const key=G(table,j*.319,.523,.536)
  rod(key,brass,[0,-.091,0],[0,0,0],.018)
  ball(key,bark,0,0,0,.035).name='maker-grip'
  moving(key,t=>key.position.y=.523-.031*pull(t))
 }
 const activate=engine(g)
 mink(g,-.683,.0335,.327,1.439,.934,'maker')
 mink(g,.683,.0335,.327,-1.439,.958,'builder')
 const stoop=G(g,.555,0,.823)
 for(let j of [-1,1]){
  box(stoop,wood,0,-.003,.082*j,.951,.081,.163)
  beam(stoop,bark,[j*.32,-.061,.109],[j*.32,-.324,-.213],.063)
 }
 mink(g,.571,.0385,.828,-1.451,.624,'pupil')
 // A narrow book chest fits between the builder's tail and the bluff.
 const chest=G(g,1.247,.041,.348)
 chest.name='book-chest'
 box(chest,bark,0,-.048,0,.234,.098,.374)
 box(chest,wood,0,.146,0,.234,.293,.346)
 for(const j of [-1,1]){
  box(chest,grain,0,.144,.166*j,.249,.302,.031)
  box(chest,bark,j*.107,.141,.184,.022,.296,.021)
  box(chest,brass,0,.077*j+.141,.198,.037,.041,.012)
 }
 box(chest,grain,0,.298,0,.251,.029,.37)
 for(let i=0;i<3;i++){
  const book=G(chest,0,.343+.061*i,.032,.141*i)
  box(book,[0x673621,0x496557,0x93462c][i],0,0,0,.203,.061,.241)
  box(book,ivory,.002,0,.121,.179,.032,.004)
 }
 hot(g,0,.61,.32,.98,'Makers’ stall','When the makers press both buttons together, the cube glows turquoise.',activate)
}
