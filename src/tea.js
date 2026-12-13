import {T,G,cone,rod,ball,ring,ivory,brass,bark,tick,TAU,cos,sin} from './kit.js'
import {daylight} from './flow.js'

// Low contrast curls suspended above the tea. Only a mug-sized area of
// the screen is shaded. The base of both curls stays at the liquid surface.
const time={value:0}
tick.push(t=>time.value=t)
export function teacup(room){
 const g=G(room,-.727,.609,.136,-.325)
 g.name='studio-tea'
 const dye=0x488685
 cone(g,dye,0,.019,0,.064,.053,.038,18)
 cone(g,ivory,0,.092,0,.076,.064,.122,18)
 cone(g,dye,0,.137,0,.075,.074,.015,18)
 cone(g,0x492419,0,.154,0,.071,.071,.004,20)
 ring(g,ivory,0,.157,0,.073,.007).rotation.x=Math.PI/2
 ring(g,ivory,-.078,.08,0,.043,.011)
 const star=G(g,0,.081,.072)
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  rod(star,0xa44725,[0,0,0],[.027*sin(a),.025*cos(a),0],.004,.002,5)
 }
 ball(g,brass,.021,.157,.045,.019,.001,.005)
 const vapour=new T.ShaderMaterial({
  uniforms:{time,daylight},transparent:true,depthWrite:false,side:T.FrontSide,
  vertexShader:`
   varying vec2 st;
   void main(){
    st=uv;
    vec4 eye=modelViewMatrix*vec4(0.,.159,0.,1.);
    eye.xy+=vec2((uv.x-.5)*.254,uv.y*.272);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying vec2 st;
   uniform float time,daylight;
   void main(){
    float u=st.y;
    float s=0.;
    for(int i=0;i<2;i++){
     float k=float(i),t=time*(1.977+.121*k);
     float wind=sin(8.51*u-t+2.93*k);
     float d=st.x-.5-(k-.5)*.087-wind*(.024+.133*u)-.138*u*u;
     float w=.037+.071*u;
     float pulse=.68+.32*cos(11.58*u-2.267*t+2.956*k);
     s+=exp(-d*d/(w*w))*pulse;
    }
    float gate=smoothstep(.0,.147,u)*(1.-smoothstep(.249,.998,u));
    gl_FragColor=vec4(1.,.894,.762,s*gate*(.217+.063*daylight));
   }`
 })
 const steam=new T.Mesh(new T.PlaneGeometry(1,1),vapour)
 steam.name='tea-steam'
 g.add(steam)
}