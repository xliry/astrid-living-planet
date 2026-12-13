import assert from 'node:assert/strict'
import {build,world,T,V} from './model.mjs'
build()
const dirt=world.children[0]
const ray=new T.Raycaster(),down=V(0,-1,0)
const road=world.children.filter(o=>o.userData.roadTile>=25)
const obstacles=[]
for(const root of world.children){
 if(road.includes(root))continue
 root.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.isInstancedMesh)return
  const b=new T.Box3().setFromObject(o)
  if(b.min.x>1.94||b.max.x<-.34||b.min.z>4.3||b.max.z<3||b.max.y<.47||b.min.y>1)return
  obstacles.push(o)
 })
}
let piers=0,beds=0,treads=0,risers=0
for(const o of world.getObjectsByProperty('name','porch-footing').concat(world.getObjectsByProperty('name','inlet-pier'))){
 piers++
 const b=new T.Box3().setFromObject(o)
 const top=o.getWorldPosition(V())
 for(const side of [-1,0,1]){
  const at=top.clone().add(V(.062*side,.3,0))
  ray.set(at,down)
  const y=ray.intersectObject(dirt)[0].point.y
  assert(b.min.y<y,'floating support '+o.name)
  beds++
 }
}
assert.equal(piers,6)
for(let i=0;i<road.length;i++){
 const p=road[i]
 for(const dx of [-.197,-.122,-.071,0,.071,.122,.197])for(const dz of [-.082,-.035,0,.035,.082]){
  const at=p.localToWorld(V(dx,.027,dz))
  ray.set(at.clone().add(V(0,.33,0)),down)
  const h=ray.intersectObject(p.children[0])[0]
  assert(h&&Math.abs(h.point.y-at.y)<.001)
  if(at.x>-.33){
   const hit=ray.intersectObjects(obstacles,false)[0]
   assert(!hit||hit.point.y<=at.y+.001,'blocked path at '+at.toArray())
   treads++
  }
 }
 if(i){
  const prev=road[i-1]
  for(let x of [-.17,0,.17]){
   const a=prev.localToWorld(V(x,.023,.104)),b=p.localToWorld(V(x,.023,-.104))
   assert(a.distanceTo(b)<.011,'stone joint gap '+a.distanceTo(b))
   risers++
  }
 }
}
console.log({piers,beds,risers,treads})
