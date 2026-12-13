import {build,T,V,world,spots,tick} from './model.mjs'
import assert from 'node:assert/strict'
build()
const g=world.getObjectByName('market'),cube=g.getObjectByName('makers-cube')
const people=['maker','builder','pupil'].map(n=>g.getObjectByName('mink-'+n))
const grips=g.getObjectsByProperty('name','maker-grip')
const tips=people.slice(0,2).map(n=>n.getObjectByName('maker-control'))
const action=spots.find(s=>s.title==='Makers’ stall').action
const inv=g.matrixWorld.clone().invert(),q=V(),center=V(),mat=new T.Matrix4()
const ranges={}
function measure(k,v){
 if(!ranges[k])ranges[k]={min:Infinity,max:-Infinity}
 ranges[k].min=Math.min(v,ranges[k].min)
 ranges[k].max=Math.max(v,ranges[k].max)
}
function toFrame(part,fn,rel=inv){
 mat.multiplyMatrices(rel,part.matrixWorld)
 const a=part.geometry.attributes.position
 for(let i=0;i<a.count;i++)fn(q.fromBufferAttribute(a,i).applyMatrix4(mat))
}
let frame=0
function gapToTable({x,y,z}){
 return Math.max(Math.abs(x)-.411,Math.abs(y-.384)-.04,Math.abs(z-.421)-.265)
}
for(frame=0;frame<=240;frame++){
 if(frame===9||frame===171)action()
 tick.forEach(fn=>fn(frame/30,1/30))
 g.updateMatrixWorld(true)
 const spin=cube.matrixWorld.clone().invert()
 for(let i=0;i<2;i++)measure('paw to grip',tips[i].getWorldPosition(q).distanceTo(grips[i].getWorldPosition(center)))
 cube.traverse(o=>{
  if(o.isMesh)toFrame(o,v=>measure('cube base',v.y-.486))
 })
 for(let person of people){
  const child=person===people[2]
  person.traverse(o=>{
   if(!o.isMesh)return
   toFrame(o,v=>measure('cube to faces and paws',Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))-.158),spin)
   toFrame(o,v=>{
    if(!frame&&gapToTable(v)<-.019&&process.argv.includes('-v'))console.log(o.name,o.userData.tint.getHexString(),v.toArray().map(x=>x.toFixed(3)))
    measure((child?'child':'maker')+' to table',gapToTable(v))
    measure((child?'child':'maker')+' to deck',v.y-(child?.0375:.04))
   })
  })
 }
}
console.table(ranges)
assert(ranges['paw to grip'].max<.023)
assert(ranges['cube base'].min>0)
assert(ranges['cube to faces and paws'].min>0)
for(let who of ['maker','child']){
 assert(ranges[who+' to table'].min>=0)
 assert(Math.abs(ranges[who+' to deck'].min)<.001)
}
