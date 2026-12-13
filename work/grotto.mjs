import {build,world,V,T,spots,tick} from './model.mjs'
import assert from 'node:assert/strict'
build()
const cave=world.getObjectByName('grotto'),seam=world.getObjectByName('crystal-seam')
const ray=new T.Raycaster(),solid=[]
world.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)solid.push(o)})
const aim=V(0,0,-1).transformDirection(cave.matrixWorld)
let count=0,found=0
for(let x of [-.21,-.09,0,.061,.113,.162])for(let y of [.231,.362,.505,.661]){
 ray.set(cave.localToWorld(V(x,y,2)),aim)
 const hit=ray.intersectObjects(solid,false)[0]
 assert(hit&&hit.distance>2.451,'blocked at '+[x,y,hit?.distance,hit?.object.id])
 assert(hit.distance<3.692)
 if(hit.object===seam)found++
 count++
}
assert(found>=3)
const bounce=cave.children.find(o=>o.isPointLight&&o.position.z<-.5)
spots.find(s=>s.title==='Crystal cave').action()
const power=[]
for(let t of [0,2,6]){
 tick.forEach(f=>f(t,0))
 power.push(bounce.powerFactor)
}
assert(power[0]<.95&&power[1]>2&&power[2]<.95)
console.log({count,found,power})
