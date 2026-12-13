import {build,T,V,tick,world} from './model.mjs'
import {cloth} from '../src/awning.js'
import assert from 'node:assert/strict'
build()
const g=world.getObjectByName('market'),inv=g.matrixWorld.clone().invert()
const supports=g.getObjectsByProperty('name','awning-post')
const tails=['maker','builder','pupil'].map(s=>g.getObjectByName(s+'-tail'))
const furniture=[]
g.traverse(o=>{
 if(!o.isMesh||o.geometry.type!=='BoxGeometry'||o.name==='map-sheet')return
 if(!o.name&&o.parent.name?.startsWith('mink-'))return
 if(o.getWorldPosition(V()).applyMatrix4(inv).y>.481)return
 const b=new T.Box3().setFromObject(o)
 const local=o.matrixWorld.clone().invert()
 furniture.push({o,local,b})
})
let frame=0,box=5,post=5,wall=5,green=0
const m=new T.Matrix4(),v=V(),test=V()
const posts=supports.map(o=>new T.Box3().setFromObject(o))
for(let i=0;i<128;i++){
 tick.forEach(fn=>fn(i/20,.05))
 for(const tail of tails){
  tail.updateWorldMatrix(true,true)
  tail.traverse(obj=>{
   if(!obj.isMesh)return
   const a=obj.geometry.attributes.position
   for(let k=0;k<a.count;k++){
    v.fromBufferAttribute(a,k).applyMatrix4(obj.matrixWorld)
    for(const {o,local,b} of furniture){
     if(b.distanceToPoint(v)>.093)continue
     test.copy(v).applyMatrix4(local)
     box=Math.min(box,Math.max((Math.abs(test.x)-.5)*o.scale.x,(Math.abs(test.y)-.5)*o.scale.y,(Math.abs(test.z)-.5)*o.scale.z))
    }
    for(const pillar of posts)post=Math.min(post,pillar.distanceToPoint(v))
   }
  })
 }
 frame++
}
const other=[]
world.traverseVisible(o=>{
 if(!o.isMesh||o.isInstancedMesh||o.material.transparent||g.getObjectById(o.id))return
 if(o.userData.origin==='trails'||o.name==='meadow-blooms'||o.geometry.attributes.bladeHeight){
  const a=o.geometry.attributes.position
  m.multiplyMatrices(inv,o.matrixWorld)
  for(let k=0;k<a.count;k++){
   v.fromBufferAttribute(a,k).applyMatrix4(m)
   if(Math.abs(v.x)<1.115&&v.z>.09&&v.z<(v.x>.079&&v.x<1.031?.981:.704)&&v.y>.039&&v.y<.48)green++
  }
 }
 const b=new T.Box3().setFromObject(o)
 if(b.min.y<.553&&b.max.y>-.174&&b.max.x>-3.95&&b.min.x<-.72&&b.max.z>3.58)other.push(o)
})
const dir=V(0,0,-1).transformDirection(g.matrixWorld)
for(let i=0;i<=36;i++){
 const [x,y,z]=cloth(i/36,0)
 const ray=new T.Raycaster(g.localToWorld(V(x,y,1)),dir,.001,2)
 const hit=ray.intersectObjects(other,false)[0]
 if(hit)wall=Math.min(wall,hit.distance+z-1)
}
console.log({box,post,wall,green,frame})
assert.equal(g.getObjectsByProperty('name','market-brace').length,3)
assert.equal(supports.length,4)
assert(post>.011&&box>0&&wall>.041&&green===0)