import {build,world,T,V} from './model.mjs'
import {dockFlight,hillFlight,floor} from '../src/terrace.js'
import assert from 'node:assert/strict'
build()
const surfaces=[]
const terrain=world.children[0]
for(let o of world.children){
 if(o===terrain)continue
 o.traverse(m=>{
  if(!m.isMesh||m.material.transparent||m.isInstancedMesh||m.name==='plunge-foam')return
  const b=new T.Box3().setFromObject(m)
  if(b.max.x<.71||b.min.x>5.6||b.min.z>-.15||b.max.z< -4.9||b.max.y< -1.539)return
  surfaces.push({m,b,origin:o.name||o.userData.origin,id:o.id})
 })
}
const ray=new T.Raycaster()
const report=[]
let count=0
function test(pt,y,key){
 const {x,z}=pt
 count++
 ray.set(V(x,y+.752,z),V(0,-1,0))
 const top=m=>ray.intersectObject(m,false)[0]?.point.y??-100
 const grade=top(terrain)
 let max=-100,block,low
 for(const {m,b,origin,id} of surfaces){
  if(b.min.x>x||b.max.x<x||b.min.z>z||b.max.z<z||b.max.y<y-.26||b.min.y>y+.748)continue
  const d=top(m)-y
  if(d>max){max=d;block=[origin,id,m.userData.tint?.getHexString()]}
  low=Math.min(low??100,Math.abs(d))
 }
 if(grade>y+.006||max>.02||!(low<.008))report.push([key,x.toFixed(2),z.toFixed(2),Math.round((grade-y)*1000),Math.round(max*1000),...block||[]])
}
for(const stair of [dockFlight,hillFlight]){
 for(const [i,{a,b,level}] of stair.treads.entries()){
  for(const j of [-.49,0,.49])test(a.edge(j).lerp(b.edge(j),.5),level,(stair===dockFlight?'d':'h')+i+':'+j)
 }
}
for(let i=0;i<11;i++)for(const j of [-1,0,1])test(V(2.5+(i-5)*.158,floor,-4.368+j*.097),floor,'porch'+i+':'+j)
console.table(report)
console.log(count,'clearance samples',report.length,'issues')

assert.equal(report.length,0)
