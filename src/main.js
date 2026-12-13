import {T,world,tick,batch,district,spots,V,clamp,mix,step,rand,TAU,sin,cos} from './kit.js'
import {land} from './terrain.js'
import {rivers,touchWater} from './water.js'
import {front} from './village.js'
import {forest} from './wild.js'
import {trails} from './trails.js'
import {skyEvents,nature,season} from './life.js'
import {finish,lanterns} from './details.js'
import {frameLoop,settled} from './schedule.js'
import {attachGestures,anchorZoom} from './gestures.js'
import {targetAt,warmPicking} from './picking.js'
import {clockMenu,lightAt,hhmm,minuteOfDay} from './daylight.js'
import {discovery} from './guide.js'
import {diagnostics} from './readout.js'
import {renderer,render,camera} from './renderer.js'

const $=s=>document.querySelector(s),canvas=$('#world'),rad=Math.PI/180,level=.285
const icons={
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0',
 moon:'M20.6 14.2A9.1 9.1 0 0 1 9.8 3.4a9 9 0 1 0 10.8 10.8Z',
 split:'M12 2v20M9 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-5',
 reset:'M3 11a9 9 0 1 1 2.3 7M3 4v7h7',minus:'M5 12h14',plus:'M5 12h14M12 5v14',left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6',
 pause:'M9 5v14M15 5v14',play:'M7 4v16l12-8z',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9.5 9a2.6 2.6 0 1 1 3.7 2.4c-1.1.6-1.2 1-1.2 2.2M12 17h.01',close:'M6 6l12 12M6 18 18 6'
}
function icon(b,k){b.querySelector('svg')?.remove();b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>')}
document.querySelectorAll('[data-icon]').forEach(b=>icon(b,b.dataset.icon))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const mod=(n,m)=>(n%m+m)%m
const dirs=['Front','Front right','Right','Rear right','Rear','Rear left','Left','Front left']
const opts=new URLSearchParams(location.search)
const stats=opts.has('stats')?diagnostics(renderer):null
let targetA=Number(opts.get('angle'))||0,angle=targetA,tilt=level,targetTilt=level,zoom=1,targetZoom=1
const initial=Number(opts.get('hour'))
let hours=opts.has('night')?22:opts.has('hour')&&Number.isFinite(initial)&&initial>=0&&initial<24?initial:16,clock=hours,paused=reduced,compare=false,selected=null
let aim=V(),point=V(),buttons=[],lastLabel='',lastIndex=-1,lastClock='',t=0,intro=reduced?2:0
function failure(error){
 const notice=$('#load')
 notice.hidden=false
 notice.textContent='The planet couldn’t load. Refresh the page to try again.'
 console.error(error)
}
const frames=frameLoop(loop,requestAnimationFrame.bind(window),cancelAnimationFrame.bind(window),failure)
const invalidate=frames.invalidate
let guide
function press(b,v){b.setAttribute('aria-pressed',String(v))}
function reset(){invalidate();hideHint();targetTilt=level;targetZoom=1;point.setScalar(0);selected=null;$('#story').hidden=true}
function goto(a){reset();targetA+=mod(a-targetA+180,360)-180}
for(let i=0;i<8;i++){
 let b=document.createElement('button');b.title=(45*i)+'° · '+dirs[i];b.setAttribute('aria-label',b.title)
 b.onclick=()=>goto(i*45);buttons.push(b);$('#dots').append(b)
}
function turn(d){goto((Math.round(targetA/45)+d)*45)}
function setTime(h,instant=false){
 invalidate()
 hours+=mod(h-hours+12,24)-12
 if(instant)clock=hours
}
const sunDial=clockMenu($('#time'),$('#clock-menu'),setTime)
function motion(){
 $('#resume').hidden=!paused
 let b=$('#motion');icon(b,paused?'play':'pause')
 b.title=paused?'Resume animation':'Pause animation';b.setAttribute('aria-label',b.title)
}
function match(){
 compare=!compare;reset()
 document.body.classList.toggle('compare',compare)
 $('#ref').hidden=!compare;press($('#compare'),compare)
 if(compare){goto(Math.round(targetA/45)*45);setTime(16);lastIndex=-1}
}
$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1)
$('#compare').onclick=match;$('#reset').onclick=reset
$('#sun').onclick=()=>setTime(16);$('#moon').onclick=()=>setTime(22)
$('#motion').onclick=()=>{paused=!paused;motion();invalidate()};motion()
$('#resume').onclick=()=>{
 if(paused)$('#motion').click()
 canvas.focus({preventScroll:true})
}
$('#help').onclick=()=>{sunDial.close();$('dialog').showModal()}
function magnify(d,from,to){
 invalidate()
 const prior=targetZoom
 targetZoom=Math.min(2.42,Math.max(.73,targetZoom*d))
 if(!selected){
  const rect=canvas.getBoundingClientRect()
  const center={x:rect.left+rect.width*.5,y:rect.top+rect.height*.5}
  anchorZoom(point,rect,from||center,to||center,prior,targetZoom,targetA*rad,targetTilt,compare?1.061:.918)
 }
}
$('#plus').onclick=()=>magnify(1.2);$('#minus').onclick=()=>magnify(1/1.2)
const hint=$('#hover')
let cursor=null
function hideHint(){hint.hidden=true;cursor=null}
function over(e){
 let b=canvas.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top
 const local=new T.Vector2(2*mx/b.width-1,1-2*my/b.height)
 return targetAt(camera,local,b.width,b.height,e.pointerType==='touch'?24:17)
}
function explore(s,keyboard=false){
 hideHint()
 invalidate()
 if(!s){reset();return}
 s.action?.()
 if(skyEvents.shoot){skyEvents.shoot=false;skyEvents.start=t+.55;setTime(22)}
 selected=s
 $('#story').classList.toggle('above',s.pos.clone().applyMatrix4(s.p.matrixWorld).project(camera).y<-.106)
 $('#story b').textContent=s.title;$('#story p').textContent=s.desc;$('#story').hidden=false
 if(keyboard)$('#close').focus({preventScroll:true})
 if(s.airborne){point.setScalar(0);targetZoom=1;return}
 let focus=s.focus?.clone()||s.pos.clone().applyMatrix4(s.p.matrixWorld)
 focus.y-=.259
 targetZoom=s.zoom||1.71;point.copy(focus).multiplyScalar(.741)
}
function slope(delta){invalidate();targetTilt=Math.max(-.21,Math.min(1.22,targetTilt+delta))}
const gestures=attachGestures(canvas,{
 hover(e){cursor={clientX:e.clientX,clientY:e.clientY};if(paused)updateHover()},
 leave:hideHint,
 orbit(dx,dy){
  if(selected)reset()
  const delta=-dx*155/Math.min(canvas.clientWidth,canvas.clientHeight)
  targetA+=delta
  hours+=delta/15
  slope(dy*2.14/canvas.clientHeight)
 },
 zoom:magnify,
 tap(e){
  invalidate()
  const spot=over(e),rect=canvas.getBoundingClientRect()
  const position=new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
  if(spot||!touchWater(camera,position))explore(spot)
 }
})
function dismiss(){
 const restore=$('#story').contains(document.activeElement)
 reset()
 if(restore){
  if(guide.active)guide.update(true,true)
  else canvas.focus({preventScroll:true})
 }
}
$('#close').onclick=dismiss
window.onkeydown=e=>{
 if($('dialog').open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select')||e.isComposing)return
 const k=e.key.toLowerCase()
 if(e.repeat&&['e','k',' ','?','escape'].includes(k))return
 switch(k){
  case 'arrowleft':turn(-1);break
  case 'arrowright':turn(1);break
  case 'arrowup':slope(.099);break
  case 'arrowdown':slope(-.099);break
  case 'home':reset();break
  case 'escape':
   if(!selected&&guide.active)guide.update(false,true)
   else dismiss()
   break
  case 'k':match();break
  case 'e':guide.update(!guide.active,true);break
  case '?':$('#help').click();break
  case '+':case '=':magnify(1.2);break
  case '-':magnify(1/1.2);break
  case ' ':
   if(e.target.closest('button'))return
   $('#motion').click()
   break
  default:if(/^[1-8]$/.test(k))goto((+k-1)*45);else return
 }
 e.preventDefault()
}
const sky=$('#sky'),stars=sky.getContext('2d'),sparks=$('#sparks'),ctx=sparks.getContext('2d')
const motes=Array.from({length:245},()=>[rand(),rand(),rand(.51,1.83),rand(0,TAU)])
function resize(){for(let c of [sky,sparks]){c.width=innerWidth;c.height=innerHeight}}
window.addEventListener('resize',()=>{resize();invalidate()})
document.addEventListener('visibilitychange',()=>{
 hideHint()
 frames.visibility(!document.hidden)
})
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 frames.context(false)
 $('#load').hidden=false
 $('#load').textContent='Restoring the scene…'
})
canvas.addEventListener('webglcontextrestored',()=>frames.context(true))
resize()
function atmosphere({day,night,sunset,dawn,noon,stars:starLight}){
 $('#noon').style.opacity=noon*.896
 $('#dawn').style.opacity=dawn*.932
 $('#night').style.opacity=night
 $('#dusk').style.opacity=sunset*.96
 document.body.classList.toggle('dark',night>.38)
 stars.clearRect(0,0,innerWidth,innerHeight)
 stars.fillStyle='#fff8cb'
 for(let [u,v,r,a] of motes){
  const visibility=r>1.42?.716+.284*starLight:starLight
  if(visibility<.018)continue
  let x=mod((u-angle/360)*innerWidth,innerWidth),y=v*innerHeight+sin(t*.46+a)*8
  stars.globalAlpha=(.57+.29*cos(t*1.168+a))*visibility
  stars.beginPath();stars.arc(x,y,r,0,TAU);stars.fill()
  if(r>1.69){stars.fillRect(x-4.5,y-.55,9,1.1);stars.fillRect(x-.55,y-4.5,1.1,9)}
 }
 if(intro<1.59){
  let w=innerWidth,h=innerHeight,rad=Math.min(w,h),s=step(0,1.324,intro)
  canvas.style.opacity=step(.015,.66,intro);canvas.style.transform='scale('+(s*.146+.854)+')'
  ctx.clearRect(0,0,w,h)
  for(let [u,v,r,a] of motes){
   let f=step(0,1+v*.56,intro),rho=rad*(.12+u*.41)*(1.57-f)
   let x=w/2+rho*sin(a+f*2),y=h/2+rho*cos(a+f*2)
   ctx.globalAlpha=(1-f)*.862;ctx.fillStyle=u<.53?'#e69530':'#fffdf0'
   ctx.beginPath();ctx.arc(x,y,r*1.79,0,TAU);ctx.fill()
  }
 }else if(!sparks.hidden){sparks.hidden=true;canvas.style.opacity='1';canvas.style.transform=''}
}
function hud(){
 document.body.classList.toggle('zoomed',zoom>1.115)
 let deg=mod(Math.round(angle),360),idx=mod(Math.round(deg/45),8),label=deg+'° · '+dirs[idx]
 if(label!==lastLabel){$('#angle').textContent=label;lastLabel=label}
 if(lastIndex!==idx){
  buttons.forEach((b,i)=>press(b,i===idx))
  if(compare)$('#ref img').src='./references/reference-angle-'+idx*45+'.png'
  $('#ref img').alt=idx*45+'° · '+dirs[idx]+' concept art'
  lastIndex=idx
 }
 sunDial.sync(hours)
 let mins=minuteOfDay(clock),txt=hhmm(clock)
 if(lastClock!==txt){
  $('#time').textContent=txt;lastClock=txt
  $('#time').setAttribute('aria-label',txt+' · Set the time')
  press($('#sun'),mins>=390&&mins<1140);press($('#moon'),mins<390||mins>=1140)
 }
}
function updateHover(){
 if(!cursor)return
 const spot=over(cursor)
 hint.hidden=!spot||spot===selected
 canvas.style.cursor=spot?'pointer':'grab'
 if(hint.hidden)return
 if(hint.textContent!==spot.title)hint.textContent=spot.title
 const edge=hint.offsetWidth*.5+8
 hint.style.left=Math.max(edge,Math.min(innerWidth-edge,cursor.clientX))+'px'
 hint.style.top=Math.max(54,cursor.clientY-21)+'px'
}
function loop(now,dt){
 stats?.begin(now)
 let f=reduced?1:1-Math.exp(-(gestures.count?33:10)*dt)
 angle=mix(angle,targetA,f);tilt=mix(tilt,targetTilt,f);zoom=mix(zoom,targetZoom,f);clock=mix(clock,hours,f);aim.lerp(point,f)
 if(!paused||t===0){t+=dt;for(let fn of tick)fn(t,paused?0:dt)}
 let light=lightAt(clock),{day}=light
 if(selected?.p.userData.live&&!selected.airborne&&!selected.focus){
  selected.p.updateWorldMatrix(true,false)
  point.copy(selected.pos).applyMatrix4(selected.p.matrixWorld)
  point.y-=.259;point.multiplyScalar(.741)
 }
 const done=paused&&intro>=1.59&&settled({angle,targetA,zoom,targetZoom,tilt,targetTilt,hours,clock,aim,point})
 if(done){angle=targetA;zoom=targetZoom;tilt=targetTilt;clock=hours;aim.copy(point)}
 intro+=dt;atmosphere(light);season(day,t);hud()
 render(angle*rad,tilt,(compare?1.061:.918)*zoom,light,t,aim)
 if(!$('#load').hidden)$('#load').hidden=true
 guide.paint(camera,now,!!selected||!!gestures.count||intro<1.33,done)
 updateHover()
 stats?.end(done)
 return !done
}
try{
 district(92371,land)
 district(2215003590,rivers)
 district(1850040866,front)
 district(2201389431,forest)
 district(3736092064,finish)
 district(90286,trails)
 district(216335,nature)
 lanterns();batch(world);warmPicking()
 guide=discovery($('#points'),$('#guide'),explore,()=>{
  if(guide?.active&&selected)reset()
  hideHint();invalidate()
 })
 if(opts.has('compare'))match()
 frames.visibility(!document.hidden)
}catch(e){failure(e)}
