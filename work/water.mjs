import assert from 'node:assert/strict'
import {T,world,district,batch,tick,V,spots} from '../src/kit.js'
import {rivers,touchWater} from '../src/water.js'
import {land} from '../src/terrain.js'
import {front} from '../src/village.js'
import {forest} from '../src/wild.js'
import {finish} from '../src/details.js'
import {trails} from '../src/trails.js'
global.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
for(const [seed,fn] of [[92371,land],[2215003590,rivers],[1850040866,front],[2201389431,forest],[3736092064,finish],[90286,trails]])district(seed,fn)
batch(world)
for(let f of tick)f(0,0)
world.updateMatrixWorld(true)
const camera=new T.PerspectiveCamera(35,1,10,40)
camera.position.set(0,16,18)
camera.lookAt(0,0,0)
camera.updateMatrixWorld()
const click=(x,y,z)=>touchWater(camera,V(x,y,z).project(camera))
assert.equal(click(-1.53,.32,3.04),false,'bridge should intercept the click')
assert.equal(click(-.26,.32,3.91),true,'open water should accept the click')
assert.equal(click(5,2.1,1.2),false)
let shader
world.traverse(o=>{
 if(!o.isMesh||o.material.customProgramCacheKey()!=='cherry')return
 shader={uniforms:{},vertexShader:T.ShaderLib.phong.vertexShader,fragmentShader:T.ShaderLib.phong.fragmentShader}
 o.material.onBeforeCompile(shader)
})
const waves=shader.uniforms.waves.value
assert(waves.some(p=>Math.abs(p.x+.26)<.002 && Math.abs(p.z-3.91)<.002))
spots.find(s=>s.title==='Angler').action()
const splash=waves.filter(p=>p.y===-2.21)
assert.equal(splash.length,2)
assert(splash[0].w<splash[1].w)
for(let i=1;i<=300;i++)for(let f of tick)f(i/30,1/30)
assert(waves.some(p=>p.w>0 && Math.abs(p.y-.32)<.001))
console.log('OK: exposed water, bridge occlusion, fish splash pair and petal impacts')
