import {G,V,T,box,cone,ball,rod,ring,ivory,ink,wood,grain,bark,brass,step,sin,cos,mix,tick,light} from './kit.js'
import {stoneBlock} from './approach.js'
import {catchLight} from './studio-glass.js'
import {daylight} from './flow.js'

// The front right bevel follows the seat frame rather than cutting through
// a seated knee. The closest key is still on solid wood on either side.
export function writingDesk(room){
 const deck=G(room)
 deck.name='writing-desk'
 const lip=x=>Math.min(.302,.215-1.362*x)
 const pitch=1.461/8
 for(let i=0;i<8;i++){
  const x=-1.036+i*pitch,left=x+.002,right=x+pitch-.002
  const plank=G(deck)
  plank.position.set(x+.5*pitch,.609,-.082)
  const ring=(y,trim)=>{
   const a=left+trim,b=right-trim
   return [[b,-.459+trim],[a,-.459+trim],[a,lip(a)-trim],[b,lip(b)-trim]]
    .map(([u,v])=>[u-plank.position.x,y,v-plank.position.z])
  }
  const m=stoneBlock(plank,[wood,grain,0xbe7743,0xa56232][(i*3+3)%4],
   ring(-.082,0),ring(-.004,0),ring(0,.004))
  m.userData.board=i+1
  m.name='desk-plank'
 }
 for(let [x,z] of [[-.974,-.342],[-.974,.189],[.294,-.352]]){
  box(deck,wood,x,.284,z,.082,.487,.09)
  box(deck,bark,x,.082,z,.087,.081,.092)
  box(deck,grain,x,.476,z,.106,.094,.113)
 }
 box(deck,bark,-.314,.471,-.373,1.331,.112,.063)
 box(deck,wood,-.537,.489,.262,.927,.077,.059)
 box(deck,brass,-.537,.502,.293,.927,.011,.004)
}

// One of eight strokes starts when a paw meets a key. Use elapsed scene
// time for all three tracks so a pause also holds the line on the screen.
const delay=.486,interval=.342
let now=0,begin=-40
export function ageOfDrawing(t){return t-begin}
export function typePose(t,j){
 const age=ageOfDrawing(t)
 const working=step(0,.22,age)*step(3.739,3.266,age)
 const phase=(age-delay)/interval
 const current=(j>0?0:1)
 const idx=Math.max(0,Math.min(3,Math.round((phase-current)/2)))*2+current
 const offset=Math.abs(phase-idx)
 const near=step(.824,.026,offset)
 const idle=.5+.5*sin(7.93*t+j*1.57+.334*sin(t*1.8))
 const closeness=mix(idle,near,working)
 const down=step(.798,.994,closeness)
 const gap=.0173*step(.823,.037,closeness)
 return {key:.003*(1-down),gap,down,working}
}
export function artistLook(head,t,phase){
 const u=ageOfDrawing(t)
 const typing=step(.021,.493,u)*step(3.253,2.671,u)
 const watch=step(2.797,3.41,u)*step(5.734,4.683,u)
 head.rotation.y=.048*sin(t*1.133+phase)-.027+.044*typing*sin(u*9.186)
 head.rotation.x=.061+.037*sin(1.43*t+phase)+.17*typing-.067*watch
 head.rotation.z=-.087*watch
}

function monitorCase(p){
 const frame=G(p,-.341,1.043,-.273)
 frame.name='studio-monitor'
 box(frame,ink,0,-.339,-.021,.084,.167,.097)
 box(frame,0xd09c6f,0,-.419,.008,.296,.03,.197)
 box(frame,ivory,0,0,0,.926,.651,.074)
 box(frame,0x572d24,0,.006,.036,.88,.591,.019)
 for(let j of [-1,1])rod(frame,0xffe5b4,[j*.452,-.301,.014],[j*.452,.307,.014],.015)
 for(let i=0;i<3;i++)ball(frame,i===0?0x639c78:grain,.323+.038*i,-.308,.038,.009)
 return frame
}
export function starScreen(p){
 const panel=monitorCase(p),clock={value:0},amount={value:8},inkOn={value:1},burst={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{clock,daylight,amount,inkOn,burst},
  vertexShader:`
   varying vec2 st;
   void main(){
    st=(uv-.5)*vec2(1.479,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 st;
   uniform float clock,amount,inkOn,burst,daylight;
   float band(float d,float r,float w){return 1.-smoothstep(r-w,r+w,d);}
   float star(vec2 p,float r,float w){
    vec2 q=abs(p);
    float d=(q.x+q.y)+sqrt(q.x*q.y)*2.1;
    return band(d,r,w*1.36);
   }
   void main(){
    vec2 p=st;
    float aa=max(.0016,fwidth(st.y)*.63);
    float radius=length(p);
    vec3 dusk=mix(vec3(.02,.027,.102),vec3(.269,.057,.118),daylight);
    vec3 base=mix(dusk,vec3(.96,.263,.083),(.61-.41*st.y)*(.33+.67*daylight));
    float haze=exp(-radius*radius*4.);
    vec3 rgb=base+haze*vec3(.132,.047,.023);
    rgb+=vec3(.301,.079,.045)*band(abs(radius-.385),.0023,aa);
    float lines=0.,knots=0.,pen=0.;
    for(int i=0;i<8;i++){
     float n=float(i);
     float a=n*.78539816;
     vec2 axis=vec2(sin(a),cos(a));
     float span=mod(n,2.)<.5?.347:.243;
     float travel=clamp(amount-n,0.,1.);
     float along=dot(p,axis);
     float d=length(p-axis*clamp(along,.061,.061+travel*(span-.103)));
     float stroke=band(d,mix(.027,.008,smoothstep(.07,span,along)),aa);
     lines=max(lines,stroke*smoothstep(.0,.14,travel));
     knots=max(knots,band(distance(p,axis*span),.022,aa)*smoothstep(.71,1.,travel));
     float alive=smoothstep(.0,.076,travel)*(1.-smoothstep(.81,1.,travel));
     pen+=alive*star(p-axis*(.06+travel*(span-.06)),.099,aa);
    }
    float glow=(max(lines,knots)+star(p,.11+.066*burst,aa))*inkOn;
    rgb+=vec3(1.74,1.27,.582)*glow*(.937+.063*sin(2.31*clock)+.82*burst);
    rgb+=vec3(2.73,1.78,.853)*pen;
    rgb+=burst*vec3(.934,.463,.112)*haze;
    // Small points in the margins stay outside the drawn motif.
    for(int i=0;i<6;i++){
     float n=float(i);
     vec2 point=vec2((i<3?-1.:1.)*(.486+.096*cos(3.36*n)),.263*sin(2.094*n+.56));
     rgb+=vec3(.873,.653,.363)*star(p-point,.041+.019*sin(n*3.27+clock*2.),aa);
    }
    gl_FragColor=vec4(rgb,1.);
   }`
 })
 const display=new T.Mesh(new T.PlaneGeometry(.852,.576),material)
 display.name='star-panel';display.position.set(0,.006,.047)
 panel.add(display)
 const glow=light(p,-.373,1.078,-.087,.64,1.431)
 const warm=new T.Color(0xffae71),cream=new T.Color(0xffe5ae)
 tick.push(t=>{
  now=clock.value=t
  const u=t-begin
  const s=(u-delay)/interval
  amount.value=u<.276?8:Math.max(0,Math.min(8,s))
  inkOn.value=1-step(0,.251,u)*step(.446,.298,u)
  const pulse=burst.value=step(3.027,3.341,u)*step(4.756,3.522,u)
  catchLight(pulse)
  glow.powerFactor=.813+.163*daylight.value+.741*pulse
  glow.color.copy(warm).lerp(cream,pulse)
 })
 return ()=>{if(now-begin>3.808)begin=now}
}