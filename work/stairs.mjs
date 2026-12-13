import {build,world,T,V} from './model.mjs'
import assert from 'node:assert/strict'
build()
const steps=world.children.filter(o=>o.userData.stepIndex!=null)
const boxes=steps.map(o=>o.children[0])
const environment=[]
const ray=new T.Raycaster()
for(let o of world.children){
 if(o.userData.stepIndex!=null||o.userData.origin==='nature')continue
 o.traverse(m=>{
  if(!m.isMesh||m.material.transparent||m.userData.live)return
  if(m.isInstancedMesh||m.material.vertexColors&&m.userData.tint==null)return
  let b=new T.Box3().setFromObject(m)
  if(b.max.x>=-.22||b.min.z>4.8||b.max.z< -2.23||b.min.x>-.5) return
  environment.push({m,b,source:o.userData.origin,id:o.id})
 })
}
function height(m,x,y,z){
 ray.set(V(x,y,z),V(0,-1,0))
 let hit=ray.intersectObject(m,false)[0]
 return hit?.point.y??-1000
}
let overlaps=[],lines=[],terrain=[]
for(let [index,o] of steps.entries()){
 const {x,y,z}=o.position
 if(x>-1.82||z>4.13)continue
 const pTop=height(boxes[index],x,y+1,z)
 assert(Number.isFinite(pTop)&&Math.abs(pTop-y-.064)<.001,'step '+index+' top')
 const bury=height(world.children[0],x,y+.6,z)-pTop
 if(bury>-.005)terrain.push([index,Math.round(bury*1000)])
 let obj={},max=0,covered=0
 for(let sign of [-1,0,1]){
  const edge=V(.147*sign,0,0).applyMatrix4(o.matrixWorld)
  const pos=V(edge.x,pTop+.218,edge.z)
  const collisions=environment.filter(({b})=>pos.x>=b.min.x&&pos.x<=b.max.x&&pos.z>=b.min.z&&pos.z<=b.max.z&&b.min.y<pTop+.66&&b.max.y>pTop+.025)
  for(let {m,source,id} of collisions){
    let h=height(m,edge.x,pTop+.91,edge.z)-pTop
    if(h>.015&&h>max){max=h;obj={source,id,c:m.userData.tint?.getHexString()}}
    if(h>.043&&sign===0)covered++
  }
 }
 if(covered||max>.072)overlaps.push({index,x:x.toFixed(2),z:z.toFixed(2),max:max.toFixed(3),covered,...obj})
 if(index%4===0)lines.push([index,...o.position.toArray().map(v=>v.toFixed(2))])
}
assert(steps.length>50)
console.table(overlaps);console.log('steps',steps.length,'blocked',overlaps.filter(r=>r.covered).length)
if(process.argv.includes('-v'))console.table(lines)
assert.equal(terrain.length,0,'terrain protruding through a tread')
assert(!overlaps.some(row=>row.covered),'obstruction across the middle of the stair')
