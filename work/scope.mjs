import {build,world,T,V,tick} from './model.mjs'
import assert from 'node:assert/strict'
build()
const body=world.getObjectByName('scope-frame')
const scope=body.children[0]
const eye=world.getObjectByName('scout-eye')
const ocular=world.getObjectByName('eyecup')
const direction=V(0,0,1).transformDirection(scope.matrixWorld)
const normal=V(0,0,1).transformDirection(eye.matrixWorld)
const point=scope.getWorldPosition(V())
const eyePoint=eye.getWorldPosition(V())
console.log('direction',direction.toArray(), 'eye',eyePoint.toArray())
const offset=point.clone().sub(eyePoint)
console.log('ocular distance',offset.length(),'forward',direction.dot(normal))
assert(direction.dot(normal)>.9999)
assert(offset.dot(direction)>.032 && offset.dot(direction)<.05)
assert(offset.cross(direction).length()<.001)
let count=0
const solid=[]
world.traverse(o=>{if(o.isMesh&&!o.material.transparent)solid.push(o)})
for(let i=0;i<9;i++){
 let origin=scope.localToWorld(V(i?Math.cos(i*Math.PI/4)*.11:0,i?Math.sin(i*Math.PI/4)*.11:0,1.014))
 let hits=new T.Raycaster(origin,direction,0,15).intersectObjects(solid,false)
 if(hits.length){let o=hits[0].object;while(o.parent!==world)o=o.parent
 if(!count)console.log(o.name,o.userData.origin,hits[0].distance,hits[0].point.toArray());count++}
}
console.log('blocked',count)

assert.equal(count,0,'trees block the line of sight')
