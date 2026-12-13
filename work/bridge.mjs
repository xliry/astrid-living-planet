import {build,world,T,V,spots,tick} from './model.mjs'
import {bridgeLevel,bridgePoint} from '../src/crossing.js'
import assert from 'node:assert/strict'
build()
const p=world.getObjectByName('suspension-bridge'),ham=world.getObjectByName('hammock-landing'),camp=world.getObjectByName('campsite')
const ray=new T.Raycaster(),lane=[]
for(const o of [p,ham,camp])o.traverse(m=>{if(m.isMesh&&!m.material.transparent)lane.push(m)})
let max=0,gaps=0
const probe=(x,y,z)=>{
 ray.set(V(-x,y+.45,-z),V(0,-1,0))
 const hit=ray.intersectObjects(lane,false)[0]
 if(!hit||Math.abs(hit.point.y-y)>.05){
  console.log('gap',x,y,z,hit?.point.y,hit?.object.name)
  gaps++
 }else max=Math.max(max,Math.abs(hit.point.y-y))
}
for(const side of [-.12,0,.12]){
 for(let i=0;i<17;i++)probe(...bridgePoint((i+.5)/17,side).toArray())
 for(const [i,x] of [1.31,1.445,1.59,1.742,1.907,2.056].entries())probe(x,bridgeLevel+Math.min(i+1,4)*.10025,5.363+side)
 for(let d of [5.291,5.152,5.072,5.049,4.942])probe(1.875+side,-.027,d)
 for(const x of [1.302,1.45,1.586,1.733])probe(-x,bridgeLevel,5.341+side*.74)
}
const sling=ham.getObjectByName('hammock'),button=spots.find(o=>o.title==='Hammock')
const ends=[-.707,.707].map(x=>V(x,0,0)),original=ends.map(q=>sling.localToWorld(q.clone()))
let pivot=0,low=10,peak=0
button.action()
for(let i=0;i<=300;i++){
 tick.forEach(fn=>fn(i/60,1/60))
 ham.updateMatrixWorld(true)
 ends.forEach((q,j)=>pivot=Math.max(pivot,sling.localToWorld(q.clone()).distanceTo(original[j])))
 const bounds=new T.Box3().setFromObject(sling,true)
 low=Math.min(low,bounds.min.y-bridgeLevel)
 peak=Math.max(peak,Math.abs(sling.rotation.x))
}
console.log({max,gaps,pivot,low,peak})
assert.equal(gaps,0)
assert(peak>.271&&low>.097&&pivot<1e-6)
