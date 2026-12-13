import assert from 'node:assert/strict'
import {build,T,V,world} from './model.mjs'
import {reflectWater} from '../src/reflections.js'
import {gardenSurface,lowerSurface} from '../src/flow.js'
build(true)
const falls=world.getObjectsByProperty('name','cascade')
assert.equal(falls.length,5)
for(const o of falls){
 const shader={uniforms:{},vertexShader:T.ShaderLib.phong.vertexShader,fragmentShader:T.ShaderLib.phong.fragmentShader}
 o.material.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('dropHeight,daylight;')&&shader.uniforms.daylight)
 assert(shader.vertexShader.includes('transformed.z+='))
 const g=o.geometry
 g.computeBoundingBox()
 assert(g.boundingBox.max.y>=0)
 if(o.position.y>-2)assert(g.boundingBox.min.y<=-shader.uniforms.dropHeight.value)
 for(const i of g.index.array)assert(i<g.attributes.position.count)
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
}
for(const key of ['plunge-foam','water-mist']){
 const g=world.getObjectByName(key).geometry
 assert(g.instanceCount===g.attributes.source.count)
 assert(g.attributes.source.array.every(Number.isFinite))
 if(key==='plunge-foam')assert(g.instanceCount===g.attributes.motion.count)
}
const camera=new T.PerspectiveCamera(35,1,10,40)
const captures=[]
const renderer={
 domElement:{width:1440,height:900},shadowMap:{autoUpdate:true},
 setRenderTarget(){},render(scene,eye){
  const plane=eye.layers.isEnabled(2)?-2.215:.32
  const down=V(0,plane-.1,0).project(eye)
  const up=V(0,plane+.1,0).project(eye)
  assert(down.z< -1&&up.z> -1)
  captures.push(plane)
 }
}
for(const a of [0,.72,Math.PI/2,Math.PI,-Math.PI/2]){
 camera.position.set(Math.sin(a)*22,9,Math.cos(a)*22)
 reflectWater(renderer,world,camera,V(),1)
 assert(renderer.shadowMap.autoUpdate)
}
assert(captures.includes(.32)&&captures.includes(-2.215))
assert.notEqual(gardenSurface.mirror.value,lowerSurface.mirror.value)
console.log('OK: 5 joined streams, 2 particle layers, mirrors clipped at both water levels')