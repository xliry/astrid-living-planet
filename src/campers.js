import {T,G,V,ball,cone,rod,ring,bark,ivory,brass,moving,step,sin,cos,TAU} from './kit.js'
import {kindle} from './hearth.js'

const orange=0xf87816,coffee=0x412422
const up=V(0,1,0)
function sleeve(p,prop,j,grip){
 const end=V(j*.238,.315,.125)
 rod(p,orange,[j*.139,.461,.012],end.toArray(),.075,.062)
 ball(p,orange,...end.toArray(),.061)
 const arm=G(p)
 arm.name='camper-arm';arm.userData.live=true
 rod(arm,orange,[0,0,0],[0,1,0],.061,.048)
 arm.position.copy(end)
 const paw=ball(prop,coffee,...grip.toArray(),.053,.056,.064)
 paw.name='camper-paw'
 const delta=V()
 return ()=>{
  delta.copy(grip).applyQuaternion(prop.quaternion).add(prop.position).sub(end)
  arm.scale.y=delta.length()
  arm.quaternion.setFromUnitVectors(up,delta.normalize())
 }
}
function mug(p,head){
 const cup=G(p,0,.345,.338)
 cup.name='tea'
 cone(cup,0x28787c,0,0,0,.089,.08,.156,18)
 cone(cup,ivory,0,.068,0,.094,.094,.024,18)
 cone(cup,0x592922,0,.081,0,.08,.08,.006,18)
 cone(cup,brass,0,-.073,0,.082,.084,.018,18)
 ring(cup,0x35767a,.09,-.008,0,.052,.013)
 for(let i=0;i<8;i++){
  const a=i*TAU/8
  ball(cup,0xffdc86,.084*sin(a),0,.084*cos(a),.012)
 }
 const joints=[sleeve(p,cup,-1,V(-.096,0,0)),sleeve(p,cup,1,V(.114,.009,0))]
 const time={value:0}
 // Low opacity wisps of steam on the far side of the cup.
 const steam=new T.Mesh(new T.PlaneGeometry(.127,.255),new T.ShaderMaterial({
  uniforms:{time},side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 local;
   void main(){
    local=uv;
    vec4 eye=modelViewMatrix*vec4(0.,0.,0.,1.);
    eye.xy+=position.xy;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   uniform float time;
   varying vec2 local;
   void main(){
    float h=local.y;
    float p=sin(5.9*h-3.44*time);
    float x=local.x-.5-.127*p-.087*sin(h*9.4-time*2.1);
    float puff=.59+.41*cos(11.*h-time*4.);
    float alpha=exp(-x*x*51.)*smoothstep(.0,.086,h)*(1.-smoothstep(.14,1.,h))*puff;
    gl_FragColor=vec4(.94,.827,.644,.39*alpha);
   }`
 }))
 steam.position.set(.017,.203,.047);cup.add(steam)
 moving(cup,t=>{
  const warming=step(-.08,.972,cos(.824*t))
  time.value=t
  cup.position.set(.012*sin(1.36*t),.322+.055*warming,.344+.037*warming)
  cup.rotation.z=.034*cos(1.41*t)
  head.rotation.y=-.107+.095*sin(t*.994)+.137*kindle(t)
  head.rotation.x=.045+.113*warming-.258*kindle(t)
  for(const f of joints)f()
 })
}
function toasting(p,head){
 const stick=G(p)
 stick.name='toasting-stick'
 rod(stick,bark,[.113,.023,-.14],[-.109,0,.063],.02,.016)
 rod(stick,0x9c6737,[-.109,0,.063],[-.016,.112,.536],.015,.008)
 for(const k of [0,1]){
  const m=G(stick,-.043+.016*k,.079+.018*k,.401+.083*k)
  m.rotation.order='YXZ';m.rotation.y=.194;m.rotation.x=1.34
  cone(m,k?0xe5a358:0xfedc97,0,0,0,.048,.047,.078,14)
  cone(m,k?0xb56331:0xe4a667,0,.026,0,.049,.05,.023,14)
  cone(m,ivory,0,.042,0,.041,.046,.009,14)
 }
 const joints=[sleeve(p,stick,-1,V(-.107,.001,.066)),sleeve(p,stick,1,V(.071,.019,-.105))]
 moving(stick,t=>{
  const f=kindle(t),turn=.51*sin(2.379*t)
  stick.position.set(.008,.376+.018*cos(1.71*t)+f*.061,.338)
  stick.rotation.order='YXZ'
  stick.rotation.y=.084+.069*cos(t*1.251)
  stick.rotation.x=-.148-.063*sin(t*1.57)-.426*f
  stick.rotation.z=turn*.31
  head.rotation.y=.12+.14*cos(t*.99)-.104*f
  head.rotation.x=.154+.083*sin(t*1.442)-.283*f
  for(const fn of joints)fn()
 })
}
export function camper(p,body,head){
 const tea=p.position.x<0,color=tea?0xb6391d:0x256961
 cone(body,color,0,.342,.002,.198,.214,.094,15)
 cone(body,tea?0xdb5618:0x50a68b,0,.315,.002,.211,.214,.022,15)
 const side=tea?1:-1
 ball(body,color,side*.183,.343,-.071,.061)
 for(let j of [-1,1]){
  const a=[side*.187,.329,-.096],b=[side*(.193+.053*j),.143+j*.031,-.171]
  rod(body,color,a,b,.041,.029)
 }
 if(tea)mug(p,head)
 else toasting(p,head)
}
