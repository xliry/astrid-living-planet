import {build,world,V,T,tick,spots} from './model.mjs'
import {projectSign,arrange} from '../src/guide.js'
import assert from 'node:assert/strict'
build(true)
const signs=spots.map(spot=>({spot})),camera=new T.PerspectiveCamera(35,1,10,40)
let count=0,hidden=0,check=0
for(const [w,h] of [[1143,848],[320,428],[286,175],[390,705],[198,186]]){
 const covered=new Set()
 for(let i=0;i<64;i++){
  const angle=i*Math.PI/32,elev=i%2===0?.285:Math.sin(i*4.11)*.67+.497
  const dist=Math.cos(elev)*24
  camera.position.set(dist*Math.sin(angle),.259+24*Math.sin(elev),dist*Math.cos(angle))
  camera.lookAt(0,.259,0)
  camera.aspect=w/h
  camera.fov=2*Math.atan(7.47/24/.918/Math.min(1,w/h))*180/Math.PI
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  tick.forEach(fn=>fn((64*check+i)*.73,.016))
  world.updateMatrixWorld()
  const shown=signs.filter(s=>projectSign(s,camera,w,h,true))
  const placed=arrange(shown,w,h)
  assert(placed.length>0)
  hidden+=shown.length-placed.length
  for(const s of placed){
   if(i%8===0)covered.add(s.spot.title)
   assert(s.x>=14&&s.x<=w-14&&s.y>=14&&s.y<=h-14)
   assert(placed.every(o=>o===s||Math.hypot(o.x-s.x,o.y-s.y)>=29))
   count++
  }
 }
 assert.equal(covered.size,spots.length,'missing at '+w+'x'+h+': '+spots.filter(s=>!covered.has(s.title)).map(s=>s.title))
 check++
}
console.log({count,hidden,views:64*check})