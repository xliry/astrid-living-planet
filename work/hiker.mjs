import {build,T,V,world,tick} from './model.mjs'
import assert from 'node:assert/strict'
build()
const walker=world.getObjectByName('mink-walker')
const nose=walker.getObjectByName('walker-nose')
const face=nose.parent,pack=walker.getObjectByName('satchel'),tail=walker.getObjectByName('walker-tail')
const paper=walker.getObjectByName('trail-map')
const v=V()
function meshes(n){const all=[];n.traverse(o=>{if(o.isMesh)all.push(o)});return all}
function localPoints(obj,frame){
 const points=[]
 for(let o of meshes(obj)){
  let m=frame.matrixWorld.clone().invert().multiply(o.matrixWorld)
  const a=o.geometry.attributes.position
  for(let i=0;i<a.count;i++)points.push(V().fromBufferAttribute(a,i).applyMatrix4(m))
 }
 return points
}
const ranges={}
function save(id,d,t){
 if(!ranges[id]||ranges[id].min>d)ranges[id]={min:d,t}
}
function outside(p,half){
 return Math.max(Math.abs(p.x)-half.x,Math.abs(p.y)-half.y,Math.abs(p.z)-half.z)
}
let skull=localPoints(face,face),tips=localPoints(tail,tail)
const leaves=walker.getObjectsByProperty('name','map-sheet')
const dims=V(.129/2,.219/2,.0045),bag=V(.18,.1,.085)
const signSize=V(.45,.446,.091)
const hands=walker.getObjectsByProperty('name','map-paw')
const roll=walker.getObjectByName('blanket-roll').position
const post=world.getObjectByName('trail-sign')
const observer=world.getObjectByName('spectator-rock').getObjectByName('mink-spectator')
const table=localPoints(paper,paper)
const sphere=V(),ov=V()
assert.equal(hands.length,2);assert.equal(leaves.length,3)
for(const [n,o] of hands.entries()){
 const home=leaves[n*2].parent
 const distance=outside(home.worldToLocal(o.getWorldPosition(V())),dims)
 assert(distance<.016,'The map should be held on both sides')
}
for(let i=0;i<=480;i++){
 let t=i/30
 for(let fn of tick)fn(t,1/30)
 walker.updateMatrixWorld(true)
 for(let page of leaves){
  let trans=page.parent.matrixWorld.clone().invert().multiply(face.matrixWorld)
  let d=Infinity
  for(let point of skull)d=Math.min(d,outside(v.copy(point).applyMatrix4(trans),dims))
  save('head to paper',d,t)
 }
 for(let [object,pts] of [[face,skull],[paper,table],[tail,tips]]){
  const delta=post.matrixWorld.clone().invert().multiply(object.matrixWorld)
  const m=observer.matrixWorld.clone().invert().multiply(object.matrixWorld)
  for(let a of pts){
   sphere.copy(a).applyMatrix4(delta)
   if(sphere.y<.331&&sphere.y>-.358)save('signpost',Math.hypot(sphere.x,sphere.z+.085)-.058,t)
   sphere.y-=.78
   save('sign '+(object.name||'head'),outside(sphere,signSize),t)
   ov.copy(a).applyMatrix4(m)
   save('spectator head',Math.hypot(ov.x,ov.y-.689,ov.z-.089)-.247,t)
   save('spectator body',Math.hypot(ov.x,ov.y-.294,ov.z)-.247,t)
  }
 }
 const mat=pack.matrixWorld.clone().invert().multiply(tail.matrixWorld)
 for(let point of tips){
  v.copy(point).applyMatrix4(mat)
  save('pack to tail',outside(v,bag),t)
  save('roll to tail',Math.hypot(Math.max(0,Math.abs(v.x)-.228),v.y-roll.y,v.z-roll.z)-.093,t)
 }
 mat.copy(pack.matrixWorld).invert().multiply(face.matrixWorld)
 for(let point of skull){
  v.copy(point).applyMatrix4(mat)
  save('roll to head',Math.hypot(Math.max(0,Math.abs(v.x)-.228),v.y-roll.y,v.z-roll.z)-.093,t)
 }
}
console.table(ranges)
for(let [label,result] of Object.entries(ranges))assert(result.min>0,label+' collision at '+result.t)
