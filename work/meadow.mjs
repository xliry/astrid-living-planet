import {build,world,V,T,spots,tick} from './model.mjs'
import assert from 'node:assert/strict'
import {H} from '../src/terrain.js'
import {batch} from '../src/kit.js'
build()
const byName=n=>world.getObjectsByProperty('name',n)
const terrain=world.children[0]
const hooves=byName('hoof')
assert.equal(hooves.length,24)
const ray=new T.Raycaster(),down=V(0,-1,0)
const ground=q=>{
 ray.set(V(q.x,5,q.z),down)
 return ray.intersectObject(terrain,false)[0].point.y
}
let min=1,max=-1
for(const m of hooves){
 const q=m.localToWorld(V(0,-m.geometry.parameters.height/2,0))
 const gap=q.y-ground(q)
 min=Math.min(min,gap);max=Math.max(max,gap)
}
const noses=byName('sheep-nose')
const ranges=noses.map(()=>[1,-1])
for(let f=0;f<450;f++){
 tick.forEach(fn=>fn(f/30,1/30))
 noses.forEach((m,j)=>{
  const q=m.getWorldPosition(V()),d=q.y-H(q.x,q.z)
  ranges[j][0]=Math.min(ranges[j][0],d)
  ranges[j][1]=Math.max(ranges[j][1],d)
 })
}
console.log({min,max,ranges})
assert(max<.01&&min>-.026)
for(const [a,b] of ranges)assert(a>.034&&b-a>.105)
batch(world)
const head=byName('stag-head')[0],butterfly=byName('meadow-visitor')[0]
spots.find(o=>o.title==='Meadow deer').action()
let still=0
for(let i=0;i<330;i++){
 const dt=i/60
 tick.forEach(fn=>fn(449/30+dt,1/60))
 const q=head.worldToLocal(butterfly.getWorldPosition(V()))
 if(dt>1.46&&dt<3.15){
  assert(q.distanceTo(V(0,.003,.326))<1e-6)
  still++
 }
 if(dt>5)assert(q.length()>.5)
}
console.log('24 hooves, 5 grazing arcs, visitor tracks the nose for',still,'frames')
