import {build,T,V,world,shot} from './model.mjs'
import assert from 'node:assert/strict'
import {eaglePeriod,eagleRoute} from '../src/airways.js'
build()
const route=t=>eagleRoute(t,V())
const velocity=t=>route(t+.02).sub(route(t-.02)).multiplyScalar(25)
const origin=route(0)
assert(route(eaglePeriod).distanceTo(origin)<1e-7)
assert(velocity(0).distanceTo(velocity(eaglePeriod))<1e-7)

const eagle=world.getObjectByName('sky-eagle')
const meshes=[]
const limit=1.3
world.traverseVisible(o=>{
 if(!o.isMesh||o.material.transparent||o.isInstancedMesh||eagle.getObjectById(o.id))return
 const b=new T.Box3().setFromObject(o)
 if(b.max.y<2.5)return
 const a=o.geometry.attributes.position
 const g=o.geometry.index
 const id=k=>g?g.getX(k):k
 const tri=new T.Triangle()
 const d=V(),local=V(),matrix=o.matrixWorld.clone().invert()
 const point=(index,v)=>v.fromBufferAttribute(a,id(index))
 const size=o.getWorldScale(V())
 const scale=Math.min(size.x,size.y,size.z)
 function nearest(v,range){
  if(b.distanceToPoint(v)>range)return range
  local.copy(v).applyMatrix4(matrix)
  const radius=range/scale
  let min=radius*radius
  for(let j=0;j<(g?.count??a.count);j+=3){
   point(j,tri.a);point(j+1,tri.b);point(j+2,tri.c)
   if(Math.max(tri.a.y,tri.b.y,tri.c.y)<local.y-radius)continue
   tri.closestPointToPoint(local,d)
   min=Math.min(min,d.distanceToSquared(local))
  }
  return Math.sqrt(min)*scale
 }
 meshes.push(nearest)
})
let closest=limit,when=0,max=0,slow=10
const angles=Array.from({length:8},(_,i)=>shot({angle:i*45,w:940,h:864}))
for(let t=0;t<eaglePeriod;t+=.064){
 const p=route(t),v=velocity(t).length()
 max=Math.max(max,v);slow=Math.min(slow,v)
 for(let m of meshes){
  const d=m(p,closest)
  if(d<closest){closest=d;when=t}
 }
 for(const view of angles){
  const [x,y]=view.project(p)
  assert(x>50&&x<890&&y>49&&y<400,'eagle framing at '+t)
 }
}
console.log({period:eaglePeriod,closest,when,max,slow})
assert(closest>1.109)
assert(max<2.449&&slow>1.266)
