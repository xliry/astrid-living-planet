import {build,world,V,T,spots,tick} from './model.mjs'
import assert from 'node:assert/strict'
import {floor} from '../src/terrace.js'
build()
const get=n=>world.getObjectByName(n)
const g=get('squash-garden'),p=get('mink-farmer'),arm=get('watering-arm'),grip=get('watering-grip'),tail=get('farmer-tail')
const stream=get('watering-drops'),drops=stream.children[0],matrix=new T.Matrix4()
const boots=p.children.filter(o=>o.scale.z===.126)
assert.equal(boots.length,2)
for(const boot of boots)assert(Math.abs(new T.Box3().setFromObject(boot).min.y-floor)<.003)
const points=[]
tail.traverse(o=>{
 if(!o.isMesh)return
 const a=o.geometry.attributes.position
 for(let i=0;i<a.count;i++)points.push([o,V().fromBufferAttribute(a,i)])
})
let hits=0,total=0,bounds=new T.Box3(),dist=0
const trigger=spots.find(o=>o.title==='Gardener').action
trigger()
for(let i=0;i<=240;i++){
 tick.forEach(fn=>fn(i/60,1/60))
 g.updateMatrixWorld(true)
 const inv=g.matrixWorld.clone().invert()
 for(let [o,pt] of points)bounds.expandByPoint(pt.clone().applyMatrix4(o.matrixWorld).applyMatrix4(inv))
 dist=Math.max(dist,grip.getWorldPosition(V()).distanceTo(arm.localToWorld(V(0,1,0))))
 if(!stream.visible)continue
 for(let j=0;j<drops.count;j++){
  drops.getMatrixAt(j,matrix)
  const q=V().setFromMatrixPosition(matrix).applyMatrix4(stream.matrixWorld).applyMatrix4(inv)
  if(q.y<.137||q.y>.171||matrix.elements[0]<.0003)continue
  if(q.x<-.257&&q.x>-.703&&Math.abs(q.z)<.52)hits++
  total++
 }
}
console.log({frames:241,hitRate:hits/total,distance:dist,min:bounds.min,max:bounds.max})
assert(total>60&&hits/total>.975)
assert(bounds.min.y>0&&bounds.min.x>-.232&&bounds.max.x<.232)
assert(dist<1e-6)
