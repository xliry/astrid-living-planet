import assert from 'node:assert/strict'
import {build,T,V,world,spots,tick} from './model.mjs'
import {pondVisitor} from '../src/life.js'
import {basin} from './basin.mjs'
build()
const check=basin(-1.73,2.7,1.31,5.42,.32,1.51)
const b=world.getObjectByName('red-bridge').getObjectByName('songbird')
const toes=b.getObjectByName('perch-feet')
spots.find(s=>s.p===b).action()
const point=V()
let gap=1,checked=0
let contact=0,low=99,touch=0,record,closest=5,where={},first=9,last=0
for(let n=45;n<548;n++){
 const t=n/120
 for(let f of tick)f(t,1/120)
 b.updateWorldMatrix(true,true)
 const visitors=[]
 for(let j=0;j<94;j++){
  const p=pondVisitor(j*.1+t,t-.272,V())
  if(b.getWorldPosition(point).distanceTo(p)<.84)visitors.push(p)
 }
 b.traverseVisible(o=>{
 if(!o.isMesh||o.parent===toes)return
 const v=o.geometry.attributes.position
 for(let i=0;i<v.count;i++){
  point.fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld)
  checked++
  if(i%6===0&&n%2===0)for(const visitor of visitors)gap=Math.min(gap,point.distanceToSquared(visitor))
  let {hi,which,wet}=check(point.x,point.z)
  const d=point.y-hi,key=which?.name||which?.userData.roadTile||which?.userData.origin
  if(which?.userData.origin==='nature')continue
  if(d<low){low=d;record=[t,key,point.toArray(),hi,o.userData.tint.getHexString()]}
  if(d<0){contact++;where[key]=(where[key]||0)+1;first=Math.min(t,first);last=Math.max(t,last)}
  if(o.parent!==toes&&wet){closest=Math.min(closest,point.y-.32);if(point.y<.32)touch++}
 }
 })
}
console.log({contact,first,last,low,record,where,closest,touch})
console.log({checked,butterfly:Math.sqrt(gap)})
assert(gap>.203**2)
assert.equal(contact,0)
assert(low>.008&&closest>.009)
