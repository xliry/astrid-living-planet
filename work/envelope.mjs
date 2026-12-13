import {build,T,V,world,spots,tick} from './model.mjs'
import assert from 'node:assert/strict'
import {eaglePeriod} from '../src/airways.js'
build(true)
const eagle=world.getObjectByName('sky-eagle'),action=spots.find(s=>s.airborne).action
const tips=eagle.getObjectsByProperty('name','eagle-wrist')
const c=Math.cos(.285),s=Math.sin(.285),scale=7.47/24/.918
let x=1,y=1,max=0,spin=0,peak=0,time=0,frames=0,edgeX,edgeY
function edge(p){
 const h=p.y-.259,r=Math.hypot(p.x,p.z),d=24-h*s
 // Exact extrema for the eye-level projection through a full turn.
 const minX=(1-r/Math.sqrt(d*d-r*r*c*c)/scale)/2
 const minY=(1-Math.max((h*c-r*s)/(d-r*c),(h*c+r*s)/(d+r*c))/scale)/2
 if(minX<x){x=minX;edgeX=time}
 if(minY<y){y=minY;edgeY=time}
}
let point=V(),rot=new T.Quaternion(),prev=V()
// Keep the outer halves of the primaries and their coverts, including
// the separate leading and trailing groups that flex around the wrists.
const extremities=[]
for(const hand of tips)hand.traverse(o=>{
 if(!o.isMesh)return
 const a=o.geometry.attributes.position,probes=[]
 for(let i=0;i<a.count;i++){
  const p=V().fromBufferAttribute(a,i)
  if(Math.hypot(p.x,p.z)>.317)probes.push(p)
 }
 if(probes.length)extremities.push({node:o,probes})
})
assert.equal(eagle.getObjectsByProperty('name','eagle-primaries').length,4)
assert.equal(extremities.length,6)
for(let k=0;k<=Math.round(eaglePeriod*60*6);k++){
 time=k/60
 if(time>eaglePeriod&&k%22===0)action()
 tick.forEach(fn=>fn(time,1/60))
 eagle.updateWorldMatrix(true,true)
 if(k){
  max=Math.max(max,eagle.position.distanceTo(prev)*60)
  spin=Math.max(spin,rot.angleTo(eagle.quaternion)*60)
 }
 prev.copy(eagle.position)
 rot.copy(eagle.quaternion)
 for(const {node,probes} of extremities){
  for(const p of probes)edge(point.copy(p).applyMatrix4(node.matrixWorld))
 }
 peak=Math.max(peak,prev.y)
 frames++
}
console.log({frames,x,y,edgeX,edgeY,max,spin,peak})
assert.equal(tips.length,2)
assert(max<2.65&&spin<4.9)
assert(x>.012&&y>.016)