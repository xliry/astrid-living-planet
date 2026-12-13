import assert from 'node:assert/strict'
import {build,T,V,world,tick,spots} from './model.mjs'
build()
const camp=world.getObjectByName('campsite'),tent=world.getObjectByName('tent')
const tea=camp.getObjectByName('tea'),stick=camp.getObjectByName('toasting-stick')
const poses=camp.getObjectsByProperty('name','mink-camp').map(o=>{
 const tail=o.getObjectByName('camp-tail'),pts=[]
 tail.traverse(m=>{
  if(!m.isMesh)return
  const a=m.geometry.attributes.position
  for(let i=0;i<a.count;i++)pts.push([m,V().fromBufferAttribute(a,i)])
 })
 return {o,pts,arms:o.getObjectsByProperty('name','camper-arm'),paws:o.getObjectsByProperty('name','camper-paw')}
})
const trigger=spots.find(s=>s.title==='Campfire').action
const inv=camp.matrixWorld.clone().invert()
let seat=10,plank=10,arms=0,tipH=1,reach=1,min=10
for(let frame=0;frame<=420;frame++){
 if(frame===30||frame===287)trigger()
 tick.forEach(fn=>fn(frame/60,1/60))
 camp.updateMatrixWorld(true)
 const tip=stick.localToWorld(V(-.016,.112,.536)).applyMatrix4(inv)
 const center=tea.getWorldPosition(V()).applyMatrix4(inv)
 tipH=Math.min(tipH,tip.y)
 reach=Math.min(reach,tip.distanceTo(center))
 for(const {o,pts,arms:a,paws} of poses){
  for(const [i,arm] of a.entries()){
   const dist=arm.localToWorld(V(0,1,0)).distanceTo(paws[i].getWorldPosition(V()))
   arms=Math.max(arms,dist)
  }
  for(const [m,pt] of pts){
   const v=pt.clone().applyMatrix4(m.matrixWorld).applyMatrix4(inv)
   if(Math.hypot(v.x-o.position.x,v.z-o.position.z)<.315)seat=Math.min(seat,v.y-.025)
   plank=Math.min(plank,v.y+.029)
   min=Math.min(min,1.35-Math.abs(v.x),(v.x<-.75?.724:.881)-v.z)
  }
 }
}
console.log({seat,plank,arms,tipH,reach,min})
assert.equal(poses.length,2)
assert(arms<1e-6&&plank>0&&seat>-.001)
assert(min>.03&&tipH>.385&&reach>.237)
