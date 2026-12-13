import {T,G,V,world,grid,box,ball,cone,rod,ring,beam,rock,wood,bark,ivory,grain,brass,lamp,light,sin,cos,TAU,pick} from './kit.js'
import {hearth} from './hearth.js'

function tent(g){
 const t=G(g,-.097,-.029,-.391,-.093)
 t.name='tent'
 const w=.521,d=.406,h=1.057
 // Sew the awning from two sloping panels and folded fly sheets. A
 // slight sag along the ridge helps it read as canvas at close range.
 function fabric(j,u,v){
  const slack=.063*sin(u*Math.PI)*(.59+.41*sin(v*Math.PI))
  return [j*(u*w-slack),h*(1-u)-.041*sin(v*Math.PI)*(1-u),d*(2*v-1)]
 }
 for(let j of [-1,1]){
  const panel=grid(t,0xffe2af,13,12,(u,v)=>{
   const trim=u>.944||v<.065||v>.935
   return [...fabric(j,u,v),new T.Color(trim?0xcf622d:0xfff5d1)]
  },j!==1)
  panel.name='tent-panel'
  grid(t,0xeac991,6,6,(u,v)=>fabric(j,u,v),j===1)
  for(let side of [-1,1]){
   const b=[j*(w-.024),.008,d*side],a=[-j*.064,h+.097,d*side]
   rod(t,grain,b,a,.023)
   rod(t,wood,[w*j,.013,d*side],[.64*j,.004,d*side],.012)
   cone(t,bark,j*.642,.019,d*side,.019,.016,.094)
   for(let k=0;k<11;k++)rod(t,0xbe592a,fabric(j,k/11,side>0?1:0),fabric(j,(k+1)/11,side>0?1:0),.011)
  }
  const flap=(u,v)=>[j*(w-u*.339)*(1-v),h*v,d+.005-u*(1-v)*.078+.045*sin(Math.PI*u)*sin(6.28*v)]
  grid(t,0xffc884,6,12,flap,j!==1)
  grid(t,ivory,6,12,flap,j===1)
  const tie=flap(.644,.277)
  rod(t,0x904524,tie,[j*.402,.329,.396],.014)
  ball(t,0x994028,...tie,.025)
 }
 grid(t,0xeac695,2,1,(u,v)=>[(u-.5)*2*w*(1-v),v*h,-d],false)
 rod(t,bark,[0,h,-d-.072],[0,h,d+.062],.026)
 for(let k of [-1,1])for(let i=0;i<3;i++)cone(t,0xb06431,0,h-.003-i*.024,d*k,.066,.065,.019,10)
 rod(t,bark,[0,h,.156],[0,.636,.156],.009)
 lamp(t,0,.545,.156,.557);light(t,0,.427,.08,.413,1.207)
 box(t,0xa45229,0,.024,-.057,.79,.043,.591)
 box(t,0x547d64,.072,.076,-.085,.536,.073,.521)
 ball(t,0xf4c285,.043,.133,-.229,.246,.051,.083)
 for(let i=0;i<3;i++)box(t,0xeac48b,.072,.115,.059+i*.042,.534,.005,.018)
}
function stump(g,x,z){
 const stool=G(g,x,-.029,z)
 stool.name='camp-seat'
 cone(stool,0x643821,0,.021,0,.319,.327,.042,17)
 cone(stool,0xc5894c,0,.046,0,.313,.312,.014,17)
 for(let i=0;i<3;i++)ring(stool,0x985835,0,.054,0,.166+.057*i,.006).rotation.x=Math.PI*.5
 for(let k=0;k<16;k++){
  const a=k*TAU/16
  rod(stool,k%2?bark:0x724125,[.319*cos(a),0,.319*sin(a)],[.312*cos(a),.049,.312*sin(a)],.013)
 }
}
export function camp(mink){
 const g=G(world,-2.601,.002,-4.173,3.312)
 g.name='campsite'
 // Leave a gap for the bridge at the front left corner.
 for(let i=0;i<18;i++){
  const x=(i-8.5)*.15,front=i<5?.724:.881,back=-.852
  box(g,pick([0xa56335,0x895030,wood,0x994d30]),x,-.069,(front+back)*.5,.146,.08,front-back)
  for(const z of [back+.064,front-.064])cone(g,bark,x,-.027,z,.011,.011,.005)
 }
 for(let z of [-.691,.213,.663])box(g,bark,0,-.157,z,2.648,.113,.102)
 for(let x of [-1.231,-.569,.329]){
  box(g,0x63341e,x,-.196,.169,.107,.129,1.09)
  beam(g,wood,[x,-.214,.593],[x,-.856,.016],.102)
 }
 for(let j=-2;j<=2;j++){
  const x=-1.311+.318*(j+2)
  rock(g,pick([0x80634e,0x735746,0x997558]),x,-.418,.118,.322,.305,.279)
 }
 tent(g)
 stump(g,-.798,.261);stump(g,.798,.328)
 mink(g,-.798,.009,.261,1.324,1.012,'camp')
 mink(g,.798,.01,.328,-1.438,.975,'camp')
 hearth(g)
}
