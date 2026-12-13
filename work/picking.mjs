import {build,world,V,T,spots} from './model.mjs'
import {targetAt,warmPicking,occluded} from '../src/picking.js'
import assert from 'node:assert/strict'
build(true)
warmPicking()
const camera=new T.PerspectiveCamera(35,1,10,40)
const faces=[
 ['Robin',0,315],['Bridge bird',0],['Windmill',0,45,90,135,180,225,270,315],
 ['Artist’s studio',0,45],['Makers’ stall',0,315],['Traveler',0,315],
 ['Astrid the Wise',270,315],['Stargazer',270,315],['Meadow deer',90,112.5,135],
 ['Angler',90,135],['Gardener',135,180],['Campfire',180,225],
 ['Crystal cave',180,225],['Treehouse',180,225,270],['Hammock',135,180],['Eagle',0]
]
const point=s=>s.p.localToWorld(s.pos.clone()).project(camera)
function view(angle,w,h){
 const a=angle*Math.PI/180
 camera.position.set(23.032*Math.sin(a),7.006,23.032*Math.cos(a))
 camera.aspect=w/h
 camera.fov=2*Math.atan(7.47/24/.918/Math.min(1,w/h))*180/Math.PI
 camera.lookAt(0,.259,0)
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}
const byName=title=>spots.find(s=>s.title===title)
let checks=0
for(let [w,h] of [[1380,810],[960,810],[386,628]]){
 for(const [title,...angles] of faces){
  const s=byName(title)
  for(let angle of angles){
   view(angle,w,h)
   const actual=targetAt(camera,point(s),w,h)
   assert.equal(actual?.title,title,'expected '+title+' at '+angle+' got '+actual?.title)
   checks++
  }
 }
 view(0,w,h)
 for(let title of ['Hammock','Campfire','Crystal cave','Gardener']){
  const s=byName(title)
  assert.notEqual(targetAt(camera,point(s),w,h)?.title,title,'far side clickable: '+title)
 }
}
const opaque=[]
world.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent&&!o.geometry.isInstancedBufferGeometry)opaque.push(o)})
const cast=new T.Raycaster()
for(let i=0;i<24;i++){
 view(15*i,900,720)
 const ndc=new T.Vector2(.558*Math.sin(4.31*i),.617*Math.cos(5.66*i))
 cast.setFromCamera(ndc,camera)
 const dist=cast.intersectObjects(opaque,false)[0]?.distance
 for(let offset of [-.011,.011]){
  cast.far=(dist||32)+offset
  assert.equal(occluded(cast),!!dist&&offset>0,'box hierarchy disagrees at '+i)
 }
 cast.far=40
}
console.log({checks,depthQueries:48})
