import {T,V,world,tick,district} from '../src/kit.js'
import {H} from '../src/terrain.js'
import {front} from '../src/village.js'
import assert from 'node:assert/strict'

global.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
district(1850040866,front)
const p=world.getObjectByName('studio-seat-frame')
const artist=p,walker=world
const box=new T.Box3(),pos=V(),mat=new T.Matrix4()
let frame
function bounds(o,base){
 mat.copy(base.matrixWorld).invert().multiply(o.matrixWorld)
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
 return box.copy(o.geometry.boundingBox).applyMatrix4(mat).clone()
}
function meshes(root){let list=[];root.traverse(o=>{if(o.isMesh)list.push(o)});return list}
const seat=meshes(p.getObjectByName('studio-chair')),tail=meshes(p.getObjectByName('studio-tail'))
const paws=meshes(artist).filter(o=>o.name==='studio-paw'),shoes=meshes(artist).filter(o=>o.name==='studio-shoe')
const keys=meshes(p.getObjectByName('studio-keyboard'))
const walkingTail=meshes(walker.getObjectByName('walker-tail'))
let ranges={},collisions=0
function range(k,v){
 if(!ranges[k])ranges[k]={min:Infinity,max:-Infinity}
 if(v<ranges[k].min){ranges[k].min=v;ranges[k].at=frame/30;if(k.startsWith('walker'))ranges[k].atPos=pos.toArray().map(x=>x.toFixed(3)).join(',')}
 ranges[k].max=Math.max(ranges[k].max,v)
}
for(frame=0;frame<=2400;frame++){
 const t=frame/30
 tick.forEach(fn=>fn(t,1/30))
 world.updateMatrixWorld(true)
 const solids=seat.map(o=>bounds(o,p))
 for(const m of tail){
  const b=bounds(m,p)
  for(let a of solids)if(b.intersectsBox(a)){
    if(!frame)console.log(tail.indexOf(m),solids.indexOf(a),JSON.stringify(b),JSON.stringify(a))
    collisions++
   }
  range('tail above floor',b.min.y*1.04+.345-.04)
 }
 for(const m of shoes)range('boot sole above floor',bounds(m,p).min.y*1.04+.345-.04)
 // Depressed keys are lower than the unpressed key under the other paw.
 // Use each cap's upper face and the actual mesh vertices of its paw.
 for(const m of paws){
  const key=keys.find(k=>k.name==='active-key'&&k.userData.side===m.userData.side)
  const top=bounds(key,p).max.y
  mat.copy(p.matrixWorld).invert().multiply(m.matrixWorld)
  const vertices=m.geometry.attributes.position
  let y=Infinity
  for(let i=0;i<vertices.count;i++)y=Math.min(y,pos.fromBufferAttribute(vertices,i).applyMatrix4(mat).y)
  range('paw gap',y-top)
 }
 for(const o of walkingTail){
  const a=o.geometry.attributes.position
  for(let j=0;j<a.count;j++){
   pos.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld)
   range('walker ground',pos.y-H(pos.x,pos.z))
   if(pos.y<-.56)range('walker lamp',Math.hypot(pos.x-1.259,pos.z-4.775))
   const d=Math.hypot(pos.x-1.812,pos.y+.792,pos.z-5.657)
   range('walker spectator',d)
  }
 }
}
console.table(ranges);console.log({collisions})

assert(seat.length && tail.length && walkingTail.length && keys.length)
assert.equal(paws.length,2)
assert.equal(shoes.length,2)
assert.equal(collisions,0,'Tail intersects chair')
assert(ranges['tail above floor'].min>=0)
const sole=ranges['boot sole above floor'],paw=ranges['paw gap']
assert(Math.abs(sole.min)<1e-5 && Math.abs(sole.max)<1e-5)
assert(paw.min>=0 && paw.max<.023)
assert(ranges['walker ground'].min>0)
assert(ranges['walker lamp'].min>.2 && ranges['walker spectator'].min>.2)
