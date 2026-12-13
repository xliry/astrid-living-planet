import {T,world,G,box,ball,rock,rod,beam,cone,ring,mesh,grid,wood,grain,bark,ivory,ink,brass,stone,leaves,rand,pick,V,TAU,sin,cos,clamp,mix,step,tick,lamp,glow,light,hot,moving,glass} from './kit.js'
import {lightScatter,atmosphereGLSL} from './air.js'
import {ageOfStar,meteorShader} from './meteor.js'
import {reflectWater} from './reflections.js'
import {moonlight} from './finishes.js'
import {lights,glows} from './kit.js'
const canvas=document.querySelector('#world')
export const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(), sky=new T.HemisphereLight(),sun=new T.DirectionalLight(),rim=new T.DirectionalLight()
scene.add(world,sky,sun,rim)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-7.5,right:7.5,top:7.5,bottom:-7.5,near:1,far:39})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.017;sun.shadow.bias=-.00021
export const camera=new T.PerspectiveCamera(35,1,10,40)
const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4})
target.depthTexture=new T.DepthTexture(1,1)
const pass=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const halo=lightScatter()
const post=new T.ShaderMaterial({
 uniforms:{twilight:{value:new T.Vector2()},bloomNear:halo.near,bloomWide:halo.wide,clock:{value:0},azimuth:{value:0},meteorTime:{value:-100},img:{value:target.texture},zbuf:{value:target.depthTexture},res:{value:new T.Vector2()},focal:{value:1},day:{value:1}},
 vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 uniform sampler2D img,zbuf;
 uniform vec2 res;
 uniform float focal,day;
 ${meteorShader}
 ${atmosphereGLSL}
 vec3 pos(vec2 uv){
  float z=400./(40.-textureLod(zbuf,uv,0.).x*30.);
  return vec3((uv-.5)*res*z/focal,-z);
 }
 float rnd(vec2 v){return fract(52.982*.999*fract(dot(v,vec2(.06711056,.00583715))));}
 void main(){
  vec2 uv=gl_FragCoord.xy/res;
  vec4 col=texture2D(img,uv);
  vec3 bloom=radiance(uv);
  if(col.a<.01){
   vec4 streak=shootingStar(uv),sky=highSky(uv);
   gl_FragColor=streak+sky*(1.-streak.a);
   gl_FragColor.rgb+=bloom*(.64-.29*day);
   return;
  }
  vec3 p=pos(uv);
  vec2 e=1./res;
  vec3 a=pos(uv+vec2(e.x,0.))-p,b=p-pos(uv-vec2(e.x,0.));
  vec3 c=pos(uv+vec2(0.,e.y))-p,d=p-pos(uv-vec2(0.,e.y));
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float angle=rnd(gl_FragCoord.xy)*6.283;
  vec2 dir=vec2(cos(angle),sin(angle));
  float occ=0.;
  for(int i=0;i<28;i++){
   float k=(float(i)+.5)/28.;
   vec3 v=pos(uv+dir*e*(1.6+.937*k*k*focal/(-p.z)))-p;
   float r=length(v);
   occ+=max(0.,dot(n,v)/max(r,.0001)-.053)/(1.+r*r*4.672);
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  vec3 rgb=col.rgb/col.a;
  rgb*=max(vec3(.28,.195,.18),exp(-occ*vec3(.172,.201,.226)));
  rgb+=vec3(.047,.028,.031)*day*smoothstep(22.5,33.,-p.z);
  rgb+=bloom;
  rgb+=vec3(.083,.055,.114)*smoothstep(22.5,33.,-p.z)*(twilight.x+twilight.y);
  rgb*=mix(vec3(.994,1.027,1.053),vec3(1.023,1.016,.998),day);
  rgb=rgb*(1.188+rgb*.111)/(1.+.467*rgb);
  rgb+=vec3(.014,.009,.016)*day+vec3(.005,.006,.022)*(1.-day);
  rgb=mix(vec3(dot(rgb,vec3(.279,.623,.098))),rgb,mix(1.082,1.046,day));
  gl_FragColor=vec4(max(rgb,vec3(0.)),col.a);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(rnd(gl_FragCoord.yx)-.5)*.018;
  gl_FragColor.rgb*=col.a;
 }`
})
pass.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
const palette=new Map()
function paint(hex){
 if(!palette.has(hex))palette.set(hex,new T.Color(hex))
 return palette.get(hex)
}
function lightScene({west,day,night,dawn,sunset,noon},t){
 const border=dawn+sunset
 moonlight.value=night
 sky.color.copy(paint(0x99b4ff)).lerp(paint(0xf4ebfa),day)
  .lerp(paint(0xd2edff),noon*.75).lerp(paint(0xf6c7e1),dawn*.41).lerp(paint(0xe39ac0),sunset*.43)
 sky.groundColor.copy(paint(0x8374ac)).lerp(paint(0xffb68b),day)
  .lerp(paint(0xc17a76),border*.7)
 sky.intensity=.834+day*.428+border*.105
 // Arc from the eastern ridge through a short noon shadow to the
 // afternoon key. Fade to a higher moon while the sun is below the rim.
 const lunar=night*night
 sun.position.set(-14*west*(1-lunar)-10.35*lunar,
  6.1+11.42*day*(1-.862*west*west)+6.52*lunar,7.5-3.8*border)
 sun.color.copy(paint(0x9dcaff)).lerp(paint(0xffe5b3),day)
  .lerp(paint(0xfff1d4),noon*.827).lerp(paint(0xffb679),dawn).lerp(paint(0xff9957),sunset)
 sun.intensity=1.689+day*2.893+1.496*border-.379*noon
 rim.position.set(4*west+1,5.2,-8)
 rim.color.copy(paint(0x8eb4ff)).lerp(paint(0xffdd93),day)
  .lerp(paint(0xb9c2ff),dawn).lerp(paint(0xe282b6),sunset)
 rim.intensity=1.383+day*.583+border*.293
 for(const [l,p] of lights)l.intensity=p*(l.powerFactor??1)*(2.018-1.033*day)
 glows.forEach((s,i)=>s.material.opacity=(1.128-.45*day)*(.93+.072*sin(4.3*t+i)))
}
let w,h
export function render(a,elev,zoom,light,t,aim){
 const {day,dawn,sunset}=light
 let cw=canvas.clientWidth,ch=canvas.clientHeight
 if(w!==cw||h!==ch){
  w=cw;h=ch
  let scale=Math.min(2,Math.max(1.32,devicePixelRatio),1800/Math.max(w,h))
  renderer.setPixelRatio(scale);renderer.setSize(w,h,false)
  target.setSize(canvas.width,canvas.height)
  post.uniforms.res.value.set(canvas.width,canvas.height)
 }
 camera.aspect=w/h;camera.fov=Math.atan(7.47/Math.min(1,camera.aspect)/24/zoom)*360/Math.PI
 camera.position.set(sin(a)*cos(elev)*24,.259+24*sin(elev),cos(a)*cos(elev)*24)
 camera.position.add(aim);camera.lookAt(aim.x,aim.y+.259,aim.z);camera.updateProjectionMatrix()
 post.uniforms.focal.value=.5*canvas.height*camera.projectionMatrix.elements[5]
 post.uniforms.day.value=day
 post.uniforms.twilight.value.set(dawn,sunset)
 post.uniforms.meteorTime.value=ageOfStar(t)
 post.uniforms.clock.value=t
 post.uniforms.azimuth.value=a
 lightScene(light,t)
 reflectWater(renderer,scene,camera,aim,day)
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 halo.draw(renderer,target,day)
 renderer.setRenderTarget(null);renderer.render(pass,flat)
}