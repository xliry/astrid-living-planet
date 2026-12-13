import assert from 'node:assert/strict'
import {build,T,V,world,tick,spots} from './model.mjs'
import {pond,lakeRadius} from '../src/fishing.js'
build(true)
const get=name=>world.getObjectByName(name)
const where=(o,y=0)=>o.localToWorld(V(0,y,0))
const float=get('bobber'),fish=get('silver-fish'),a=get('leader'),b=get('tippet')
const pole=get('fishing-pole'),spray=get('fish-drops')
const start=spots.find(s=>s.title==='Angler').action
let crossings=0,above=false,air=0,min=1,radius=0,bursts=0
for(let i=0;i<=336;i++){
 const t=i/120
 if(i===0||i===74)start()
 tick.forEach(f=>f(t,1/120))
 world.updateMatrixWorld(true)
 const center=where(float)
 radius=Math.max(radius,lakeRadius(center.x,center.z))
 assert(Math.abs(center.y-pond.y)<.075)
 assert(where(b,1).distanceTo(where(float,.104))<1e-6)
 assert(where(b).distanceTo(where(a,1))<1e-6)
 assert(where(a).distanceTo(pole.localToWorld(V(-1.197,.548,-.073)))<1e-6)
 const q=where(fish)
 if(q.y>pond.y!==above){above=!above;crossings++}
 if(above){
  air++
  assert(fish.visible)
  for(const o of [a,b]){
   const line=new T.Line3(where(o),where(o,1))
   min=Math.min(min,q.distanceTo(line.closestPointToPoint(q,true,V())))
  }
 }
 if(spray.visible)bursts++
}
assert.equal(crossings,2)
assert(bursts>106&&air>=93)
assert(radius<.81&&min>.155)
assert(!fish.visible&&!spray.visible)
console.log({frames:337,crossings,air,bursts,min,radius})
