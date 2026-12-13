import assert from 'node:assert/strict'
import {build,world,tick,spots,T,V} from './model.mjs'
build()
const s=spots.find(o=>o.title==='Robin'),g=s.p
const bill=g.getObjectByName('bill'),feet=g.getObjectsByProperty('name','claw')
const ripple=world.getObjectByName('spring-ring'),basin=world.getObjectByName('spring-water')
const point=basin.localToWorld(V(0,.006,0)),first=g.getWorldPosition(V())
const rotor=world.getObjectByName('mill-rotor')
const plane=rotor.matrixWorld.clone().invert(),v=V(),m=new T.Matrix4()
let crossings=0,dipped=false,min=10,clearance=10,previous=new T.Quaternion(),speed=0,depth=0
let inWater=0,splashes=0,flashes=false
s.action()
for(let i=0;i<=720;i++){
 const t=i/120
 if(i===90||i===290)s.action()
 tick.forEach(fn=>fn(t,1/120))
 g.updateWorldMatrix(true,true)
 const tip=bill.localToWorld(V(0,bill.geometry.parameters.height/2,0))
 const contact=tip.y<=point.y
 if(contact&&!dipped)crossings++
 if(ripple.visible&&!flashes)splashes++
 flashes=ripple.visible
 dipped=contact
 if(contact){
  const ring=ripple.getWorldPosition(V())
  const offset=Math.hypot(ring.x-tip.x,ring.z-tip.z)
  assert(offset<.015)
  depth=Math.max(depth,point.y-tip.y)
  inWater++
 }
 min=Math.min(min,tip.y)
 if(t>1.3&&t<3.86)for(const toe of feet){
  const foot=toe.getWorldPosition(V())
  const d=Math.hypot(foot.x-point.x,foot.z-point.z)
  assert(d>.197&&d<.233)
  assert(Math.abs(foot.y-point.y-.012-.009*1.131)<.003)
 }
 if(i)speed=Math.max(speed,previous.angleTo(g.quaternion)*120)
 previous.copy(g.quaternion)
 g.traverseVisible(o=>{
  if(!o.isMesh)return
  m.multiplyMatrices(plane,o.matrixWorld)
  const a=o.geometry.attributes.position
  for(let j=0;j<a.count;j++){
   v.fromBufferAttribute(a,j).applyMatrix4(m)
   clearance=Math.min(clearance,Math.max(Math.abs(v.z)-.097,Math.hypot(v.x,v.y)-1.624))
  }
 })
}
console.log({crossings,splashes,clearance,speed,depth,inWater})
assert.equal(splashes,2)
assert.equal(crossings,2)
assert(inWater>25&&depth<.005)
assert(speed<9&&clearance>.08)
assert(g.getWorldPosition(V()).distanceTo(first)<.0001)
