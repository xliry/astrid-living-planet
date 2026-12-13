import assert from 'node:assert/strict'
import {build,world,T,V,tick,spots} from './model.mjs'
import {eagleRoute,swallowRoute} from '../src/flight.js'
build()
const get=n=>world.getObjectByName(n),eagle=get('sky-eagle')
const rotor=get('mill-rotor'),cloth=get('wind-cloth')
const local=rotor.matrixWorld.clone().invert(),q=V(),m=new T.Matrix4()
const two=world.getObjectsByProperty('name','songbird')
assert.equal(two.length,2)
let clearance=10
function rotorCheck(o){
 o.traverse(msh=>{
  if(!msh.isMesh)return
  const a=msh.geometry.attributes.position
  m.multiplyMatrices(local,msh.matrixWorld)
  for(let i=0;i<a.count;i++){
   q.fromBufferAttribute(a,i).applyMatrix4(m)
   const d=Math.max(Math.abs(q.z)-.097,Math.hypot(q.x,q.y)-1.624)
   clearance=Math.min(clearance,d)
  }
 })
}
const robin=two.find(o=>get('mill-site').getObjectById(o.id))
const wave=spots.find(s=>s.title==='Eagle')
let rise=0,min=1,max=-1,speed=0
const wing=get('eagle-wing')
for(let f=0;f<=310;f++){
 const t=f/60
 if(f===37){wave.action();spots.find(s=>s.title==='Windmill').action()}
 const angle=rotor.rotation.z
 tick.forEach(fn=>fn(t,1/60))
 if(f%3===0){
  robin.updateWorldMatrix(true,true)
  rotorCheck(robin);rotorCheck(get('mill-banner'))
 }
 rise=Math.max(rise,eagle.position.y-eagleRoute(t,q).y)
 min=Math.min(wing.rotation.z,min);max=Math.max(wing.rotation.z,max)
 speed=Math.max(speed,Math.abs(angle-rotor.rotation.z)*60)
 const a=cloth.geometry.attributes.position
 assert(a.array.every(Number.isFinite))
 for(let i=0;i<=12;i++)assert(Math.abs(a.getY(i)-2.009)<.0001)
}
let pair=10,separation=10,edge=10
const a=V(),sw=[V(),V(),V()]
for(let frame=0;frame<=36000;frame++){
 const t=frame/60
 eagleRoute(t,a)
 sw.forEach((p,i)=>swallowRoute(t,i,p))
 for(let i=0;i<3;i++){
  const bird=sw[i]
  pair=Math.min(pair,bird.distanceTo(sw[(i+1)%3]))
  separation=Math.min(separation,bird.distanceTo(a))
  edge=Math.min(edge,Math.hypot(bird.x,bird.z))
 }
}
console.log({clearance,rise,min,max,speed,pair,separation,edge})
assert(clearance>.082&&speed>1.8)
assert(pair>.68&&separation>1.28&&edge>6.411)
assert(rise>.35&&max-min>.99)
