import assert from 'node:assert/strict'
import {build,world,V,T,tick,spots} from './model.mjs'
import {stillness} from '../src/quiet.js'
build(true)
const get=n=>world.getObjectByName(n),campers=world.getObjectsByProperty('name','toasting-stick')
assert.equal(campers.length,1,'only one character at the fire toasts a sweet')
const arm=get('greeting-arm'),leaves=get('sage-leaves'),leavesMesh=leaves.children[0]
assert(arm&&leavesMesh.isInstancedMesh)
spots.find(o=>o.title==='Astrid the Wise').action()
let shut=0,raised=0,first=Infinity,last=0
for(let i=0;i<481;i++){
 const t=i/30
 tick.forEach(fn=>fn(t,1/30))
 if(leaves.visible){
  first=Math.min(first,t);last=t
  assert(leavesMesh.instanceMatrix.array.every(Number.isFinite))
 }
 if(stillness(t)>.99)shut++
 if(arm.rotation.x<.51)raised++
}
assert(raised>36&&raised<276)
assert(first===0&&last>6&&last<7&&shut>98)
console.log({shut,raised,first,last})
