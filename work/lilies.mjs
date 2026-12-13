import assert from 'node:assert/strict'
import {build,T,V,world,tick} from './model.mjs'
import {openLilies} from '../src/lily.js'
import {ripple,waveLift} from '../src/flow.js'
import {basin} from './basin.mjs'
build()
let count=0,clearance=9
for(const [x0,z0,x1,z1,y] of [[-2.2,3.1,.89,4.62,.32],[4.2,-2.62,6.24,2.38,-2.21],[-1,-6.1,1.42,-3.3,-2.22]]){
 const check=basin(x0,z0,x1,z1,y)
 for(const pad of world.getObjectsByProperty('name','water-lily').filter(o=>o.parent.position.y===y)){
 let p=pad.getWorldPosition(V()),r=pad.userData.radius+.007
 let bad=[],min=99
 for(let d=0;d<=r+.001;d+=r/4)for(let j=0;j<64;j++){
 const t=j*Math.PI/32
 let {depth,which}=check(p.x+Math.cos(t)*d,p.z+Math.sin(t)*d)
 min=Math.min(depth,min)
 if(depth<.008)bad.push(which?.name||which?.userData.origin||'shore')
 }
 count++
 clearance=Math.min(clearance,min)
 assert(!bad.length,'leaf meets bank '+bad[0]+' at '+p.toArray())
 }
}
assert.equal(count,14)
const blooms=world.getObjectsByProperty('name','lily-bloom')
assert.equal(blooms.length,4)
for(const day of [0,1]){
 openLilies(day)
 for(const b of blooms)assert(day?b.scale.x>.99:b.scale.x<.49)
}
ripple(-.91,.32,3.9,1,.83)
assert(waveLift(-.694,.32,3.9,1.3)>.4)
assert.equal(waveLift(-.694,-2.21,3.9,1.3),0)
assert.equal(waveLift(-.694,.32,3.9,3),0)
console.log({count,clearance})
const p=world.getObjectByName('sakura-pool'),g=p.geometry,v=g.attributes.position
const seams=new Map()
let areas=0,bad=0
for(let i=0;i<g.index.count;i+=3){
 const pts=Array.from(g.index.array.slice(i,i+3))
 const [a,b,c]=pts.map(k=>V().fromBufferAttribute(v,k))
 let n=b.sub(a).cross(c.sub(a)).y
 if(n<=0)bad++
 areas+=n/2
 pts.forEach((k,j)=>{const u=pts[(j+1)%3];let key=k>u?u+' '+k:k+' '+u;seams.set(key,(seams.get(key)||0)+1)})
}
console.log(g.index.count,areas,bad)
const rim=new Set()
for(const [key,n] of seams)if(n===1)for(const k of key.split(' '))rim.add(Number(k))
let coast=world.children[0],ray=new T.Raycaster(),min=100,exposed=[]
for(let k of rim){
 let at=p.localToWorld(V().fromBufferAttribute(v,k));ray.set(at.clone().setY(9),V(0,-1,0))
 let h=ray.intersectObjects([coast,world.getObjectByName("pond-ledge")],true)[0].point.y;min=Math.min(min,h);if(h<.325)exposed.push(at.toArray().map(x=>+x.toFixed(2)))}
console.log(rim.size,min,exposed.length,exposed.slice(0,12))
assert.equal(bad,0)
assert.equal(exposed.length,0)
assert(Math.max(...seams.values())===2)
assert(areas>5&&areas<5.2)
