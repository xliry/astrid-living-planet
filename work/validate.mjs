import assert from 'node:assert/strict'
import {world,spots,tick,district,batch} from '../src/kit.js'
import {land} from '../src/terrain.js'
import {rivers} from '../src/water.js'
import {front} from '../src/village.js'
import {forest} from '../src/wild.js'
import {finish,lanterns} from '../src/details.js'
import {trails} from '../src/trails.js'
import {nature} from '../src/life.js'
// Isolate the procedural model from the DOM when checking transforms.
global.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
for(const [seed,fn] of [[92371,land],[2215003590,rivers],[1850040866,front],[2201389431,forest],[3736092064,finish],[90286,trails],[216335,nature]])district(seed,fn)
lanterns();batch(world)
let triangles=0
world.traverse(o=>{
 if(!o.isMesh)return
 let g=o.geometry
 for(let att of Object.values(g.attributes))assert(att.array.every(Number.isFinite))
 triangles+=(g.index?.count??g.attributes.position.count)/3
})
assert.equal(spots.length,16)
let traveler=spots.find(s=>s.title==='Traveler'),xs=[]
for(let i=0;i<580;i++){
 if(i===15)spots.forEach(s=>s.action?.())
 tick.forEach(f=>f(i/30,1/30));world.updateMatrixWorld(true)
 world.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 const pos=traveler.pos.clone().applyMatrix4(traveler.p.matrixWorld)
 xs.push(pos.x)
}
assert(Math.max(...xs)-Math.min(...xs)>1.8)
console.log({triangles,hotspots:spots.length,frames:xs.length,travelerRange:[Math.min(...xs),Math.max(...xs)]})