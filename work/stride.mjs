import {build,world,T,V,tick} from './model.mjs'
import assert from 'node:assert/strict'
build()
const tiles=world.children.filter(o=>Number.isInteger(o.userData.roadTile)).map(o=>o.children[0])
tiles.push(...world.getObjectByName('market-walk').children.filter(o=>o.geometry?.attributes.color))
tiles.push(...world.getObjectByName('studio-steps').children.map(o=>o.children[0]))
const centers=tiles.map(m=>new T.Box3().setFromObject(m).getCenter(V()))
const walker=world.getObjectByName('mink-walker')
const boots=walker.getObjectsByProperty('name','walker-sole')
assert.equal(boots.length,2)
assert(tiles.length>30)
const probe=new T.Raycaster()
const down=V(0,-1,0),pos=V(),origin=V(),foot=V(),last=[V(),V()]
let min=1,max=-1,air=0,clip=0,drift=0,airAt,clipAt,worstStep=0
for(let i=0;i<=960;i++){
 const t=i/60
 tick.forEach(fn=>fn(t,1/60))
 walker.updateMatrixWorld(true)
 let contact=Infinity
 let slide=Infinity
 for(const [j,boot] of boots.entries()){
  const a=boot.geometry.attributes.position
  let low=Infinity
  boot.getWorldPosition(foot)
  const near=tiles.filter((o,index)=>centers[index].distanceTo(foot)<.81)
  for(let k=0;k<a.count;k++){
   if(a.getY(k)>-.41)continue
   pos.fromBufferAttribute(a,k).applyMatrix4(boot.matrixWorld)
   origin.copy(pos);origin.y+=.36
   probe.set(origin,down)
   const hit=probe.intersectObjects(near,false)[0]
   if(!hit)continue

   low=Math.min(low,hit.distance-.36)
  }
  if(low<.017)slide=Math.min(slide,foot.distanceTo(last[j]))
  if(i)worstStep=Math.max(worstStep,foot.distanceTo(last[j]))
  last[j].copy(foot)
  contact=Math.min(contact,low)
 }
 if(contact<min){min=contact;clipAt=t}
 if(contact>max){max=contact;airAt=t}
 if(contact<-.006)clip++
 if(contact>.006)air++
 if(slide>.003&&i){drift++; if(process.argv.includes("-v"))console.log(t,slide)}
}
console.log({min,max,airAt,clipAt,clip,air,drift,worstStep})
// Six thousandths of a model unit is under one CSS pixel at the principal close-up.
assert.equal(clip+air+drift,0,'planted foot has slipped or lost the road')
assert(worstStep<.031,'discontinuous gait')
