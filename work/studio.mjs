import {build,world,tick,T,V,spots} from './model.mjs'
import {typePose} from '../src/starwork.js'
import assert from 'node:assert/strict'
build()
const seat=world.getObjectByName('studio-seat-frame'),room=world.getObjectByName('studio-house')
const keyboard=seat.getObjectByName('studio-keyboard'),artist=world.getObjectByName('mink-artist')
const screen=world.getObjectByName('star-panel').material.uniforms
const all=seat.getObjectsByProperty('name','studio-paw')
const planks=room.getObjectsByProperty('name','desk-plank')
const keyCaps=keyboard.getObjectsByProperty('isMesh',true)
const mm=new T.Matrix4(),vv=V()
const inv=seat.matrixWorld.clone().invert()
const toRoom=room.matrixWorld.clone().invert()
const base=keyboard.children[0]
const ray=new T.Raycaster()
let taps=0,contacts=0,top=0,desk=0,missed=0
for(const x of [-.5,.5])for(const z of [-.5,.5]){
 const pt=base.localToWorld(V(x,0,z))
 ray.set(pt,V(0,-1,0))
 const hit=ray.intersectObjects(planks,false)[0]
 assert(hit&&hit.distance<.015)
 desk++
}
keyCaps.forEach(o=>o.geometry.computeBoundingBox())
const box=keyCaps.map(k=>new T.Box3())
const pads=[...all,...seat.getObjectsByProperty('name','artist-cuff')]
spots.find(s=>s.title==='Artist’s studio').action()
let flashed=0
for(let frame=0;frame<720;frame++){
 const time=frame/120
 tick.forEach(fn=>fn(time,1/120))
 room.updateWorldMatrix(true,true)
 if(time>.41&&time<3.31){
  if(screen.amount.value>taps){
   const side=taps%2>0?-1:1
   assert(typePose(time,side).down>.985,'stroke started before press')
   taps++
  }
 }
 if(screen.burst.value>.9)flashed++
 if(time>4.91)assert.equal(screen.amount.value,8)
 for(const [i,k] of keyCaps.entries())box[i].copy(k.geometry.boundingBox).applyMatrix4(mm.multiplyMatrices(inv,k.matrixWorld))
 for(const pad of pads){
  mm.multiplyMatrices(inv,pad.matrixWorld)
  const xyz=pad.geometry.attributes.position
  for(let j=0;j<xyz.count;j++){
   vv.fromBufferAttribute(xyz,j).applyMatrix4(mm)
   if(vv.y>.295)continue
   for(const cap of box){
    if(vv.x<cap.min.x||vv.x>cap.max.x||vv.z<cap.min.z||vv.z>cap.max.z)continue
    if(vv.y<cap.max.y-.000001)missed++
    if(Math.abs(vv.y-cap.max.y)<.0001)contacts++
   }
  }
 }
 if(frame%5===0)artist.traverse(o=>{
  if(!o.isMesh)return
  mm.multiplyMatrices(toRoom,o.matrixWorld)
  const a=o.geometry.attributes.position
  for(let j=0;j<a.count;j++){
   vv.fromBufferAttribute(a,j).applyMatrix4(mm)
   if(vv.y<=.527||vv.y>=.609)continue
   if(vv.x<=-1.036||vv.x>=.425||vv.z<=-.459||vv.z>=Math.min(.302,.215-1.362*vv.x))continue
   top++
  }
 })
}
console.log({desk,contacts,taps,flashed,missed,top})
assert.equal(taps,8)
assert.equal(missed,0)
assert.equal(top,0)
assert(contacts>72&&flashed>23)