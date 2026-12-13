import {build,V,T,world,spots,tick} from './model.mjs'
import assert from 'node:assert/strict'
import {skim} from '../src/skim.js'
build(true)
const bridge=world.getObjectByName('red-bridge'),bird=bridge.getObjectByName('songbird')
const feet=bird.getObjectByName('perch-feet')
const visitor=spots.find(s=>s.title==='Bridge bird')
const drops=world.getObjectByName('bridge-drops')
const leaves=world.getObjectByName('sage-leaves')
let waves
world.traverse(o=>{
 if(o.material?.customProgramCacheKey?.()!=='cherry'||waves)return
 const s={uniforms:{},vertexShader:'',fragmentShader:''}
 o.material.onBeforeCompile(s)
 waves=s.uniforms.waves.value
})
const foot=()=>feet.localToWorld(V(0,-.058,.002))
const start=foot()
const at=bridge.localToWorld(skim(2.211,V()))
const ray=new T.Raycaster()
const pools=[]
world.traverse(o=>{if(o.isMesh&&o.material.customProgramCacheKey()==='cherry')pools.push(o)})
ray.set(at.clone().add(V(0,.328,0)),V(0,-1,0))
const surface=ray.intersectObjects(pools,false)[0].point
assert(Math.abs(surface.y-.32)<.001)
let low=9,when=0,splash=null,active=0,turnRate=0
const previous=new T.Quaternion()
visitor.action()
for(let i=0;i<660;i++){
 const t=i/120
 if(i===141||i===313)visitor.action()
 tick.forEach(fn=>fn(t,1/120))
 const pos=foot(),h=pos.y
 if(h<low){low=h;when=t}
 if(drops.visible)active++
 if(!splash)for(const wave of waves){
  if(Math.hypot(wave.x-surface.x,wave.z-surface.z)<.007)splash=wave.w
 }
 if(i)turnRate=Math.max(turnRate,previous.angleTo(bird.quaternion)*120)
 previous.copy(bird.quaternion)
}
const cap=bridge.localToWorld(V(1.125,.513,.32))
const clearance=feet.localToWorld(V(.021,-.058,.002)).distanceTo(cap)-.052-.009*1.224
console.log({low,when,splash,active,turnRate,clearance})
assert.equal(start.distanceTo(foot()),0)
assert(Math.abs(low-.32)<.009&&Math.abs(when-splash)<.025)
assert(active>50&&active<84)
assert(Math.abs(clearance)<.006)
assert(turnRate<8)
