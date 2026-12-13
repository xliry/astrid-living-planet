import {build,T,V,world} from './model.mjs'
import {outflow} from '../src/cascade.js'
import assert from 'node:assert/strict'
build()
const shell=world.children.find(o=>o.userData.ground),ray=new T.Raycaster()
const falls=world.getObjectsByProperty('name','cascade')
const overflow=falls.find(o=>o.parent.position.y<0),cave=world.getObjectByName('grotto')
const low=[world.getObjectByName('pier-bank'),world.getObjectByName('rear-bank')]
const rear=overflow.parent
let closure=0
function buried(q){
 const d=q.clone().setY(0).normalize()
 ray.set(d.clone().multiplyScalar(8).setY(q.y),d.negate())
 const h=ray.intersectObject(shell,false)[0]
 assert(h&&h.distance<8-Math.hypot(q.x,q.z),'lower lip outside shell '+q.toArray())
 closure++
}
for(let i=0;i<=16;i++)buried(rear.localToWorld(outflow(i/16,1)))
for(const side of low){
 const pos=side.geometry.attributes.position
 let bottom=0
 for(let i=0;i<pos.count;i++){
  const p=V().fromBufferAttribute(pos,i).applyMatrix4(side.matrixWorld)
  if(p.y>-3.73)continue
  buried(p);bottom++
 }
 assert(bottom>0)
}
const top=world.getObjectsByProperty('name','mine-step')
assert.equal(top.length,8)
const verts=top.map(t=>new T.Box3().setFromObject(t).max.y)
for(let i=2;i<verts.length;i++)assert(Math.abs(verts[i-2]-verts[i]-.087)<1e-5)
let projected=0
for(const [x,y] of [[290,617],[297,620],[301,625],[283,607]]){
 const w=1143,h=848
 const camera=new T.PerspectiveCamera(2*Math.atan(7.47/24/.918)*180/Math.PI,w/h,10,40)
 camera.position.set(0,.259-24*Math.sin(.012),-24*Math.cos(.012))
 camera.lookAt(0,.259,0);camera.updateMatrixWorld()
 ray.setFromCamera(new T.Vector2(2*x/w-1,1-2*y/h),camera)
 assert(ray.intersectObjects([shell,...low],false).length)
 projected++
}
for(const x of [.4,.49]){
 ray.set(V(x,-3.06,-8),V(0,0,1))
 const front=ray.intersectObject(rear,true)[0]
 assert.equal(front?.object?.name,'cascade')
}
console.log({closure,projected,stairs:top.length})