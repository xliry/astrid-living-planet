import assert from 'node:assert/strict'
import {build,world,T,V} from './model.mjs'
import {H,nearPath} from '../src/terrain.js'
build()
const tree=world.getObjectByName('hill-tree'),tube=world.getObjectByName('scope-frame').children[0]
assert(Math.abs(H(tree.position.x,tree.position.z)-tree.position.y)<1e-5)
assert(!nearPath(tree.position.x,tree.position.z,.428))
const eye=world.getObjectByName('scout-eye').getWorldPosition(V())
const markers=[
 tube.localToWorld(V(0,0,1.014)),tube.localToWorld(V(0,0,.648)),tube.localToWorld(V(0,0,.301)),
 eye,eye.clone().add(V(.086,0,-.14)),eye.clone().add(V(.025,.12,-.099))
]
const noble=[V(-3.692,4.126,1.606),V(-3.692,3.888,1.606)]
const blocked=[]
function check(angle,elev,points){
 const a=angle*Math.PI/180
 const camera=V(24*Math.sin(a)*Math.cos(elev),.259+24*Math.sin(elev),24*Math.cos(a)*Math.cos(elev))
 for(const [i,p] of points.entries()){
  const ray=new T.Raycaster(p,camera.clone().sub(p).normalize(),.005,17)
  if(ray.intersectObject(tree,true).length)blocked.push([angle,elev,i])
 }
}
for(let a=246;a<=373;a++){
 check(a,.285,markers)
 check(a,.285,noble)
 check(a,.389,markers)
}
console.log({rays:128*14,obstructions:blocked.length},blocked.slice(0,8))
assert.equal(blocked.length,0)