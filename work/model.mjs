import {T,V,world,spots,tick,district,batch} from '../src/kit.js'
import {land} from '../src/terrain.js'
import {rivers} from '../src/water.js'
import {front} from '../src/village.js'
import {forest} from '../src/wild.js'
import {finish,lanterns} from '../src/details.js'
import {trails} from '../src/trails.js'
import {nature} from '../src/life.js'
global.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
export function build(combine=false){
 for(const [seed,fn] of [[92371,land],[2215003590,rivers],[1850040866,front],[2201389431,forest],[3736092064,finish],[90286,trails],[216335,nature]]){
  let old=world.children.length
  district(seed,fn)
  for(const o of world.children.slice(old))o.userData.origin=fn.name
 }
 let old=world.children.length
 lanterns()
 for(const o of world.children.slice(old))o.userData.origin='lighting'
 if(combine)batch(world)
 tick.forEach(fn=>fn(0,0));world.updateMatrixWorld(true)
}
export function shot({angle=0,elev=.285,zoom=1,focus='',w=1280,h=720}={}){
 const target=spots.find(s=>s.title===focus)
 const aim=target?target.pos.clone().applyMatrix4(target.p.matrixWorld).sub(V(0,.259,0)).multiplyScalar(.741):V()
 const a=angle*Math.PI/180
 const camera=new T.PerspectiveCamera(Math.atan(7.47/Math.min(1,w/h)/24/(.918*zoom))*360/Math.PI,w/h,10,40)
 camera.position.set(Math.sin(a)*Math.cos(elev)*24,.259+24*Math.sin(elev),Math.cos(a)*Math.cos(elev)*24)
 camera.position.add(aim);camera.lookAt(aim.x,aim.y+.259,aim.z);camera.updateMatrixWorld()
 return {
  project(p){let q=p.clone().project(camera);return [w*(1+q.x)*.5,h*(1-q.y)*.5].map(x=>+x.toFixed(1))},
  trace(x,y){
   let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x*2/w-1,1-y*2/h),camera)
   return ray.intersectObject(world,true).filter(h=>h.object.isMesh&&!h.object.material.transparent).map(h=>{
    let o=h.object;while(o.parent!==world&&o.parent)o=o.parent
    return [o.userData.origin,o.name||o.id,h.point.toArray().map(x=>+x.toFixed(2)),h.object.userData.tint?.getHexString()]
   })
  }
 }
}
export {world,T,V,tick,spots}
