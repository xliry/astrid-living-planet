import {world,V,T,spots,tick,build} from './model.mjs'
import assert from 'node:assert/strict'
build()
const get=n=>world.getObjectByName(n)
const loft=get('loft'),camp=get('campsite'),ladder=get('tree-ladder'),tent=get('tent')
for(let j of [-1,1]){
 const foot=ladder.localToWorld(V(j*.209,-2.347,.178))
 const c=camp.worldToLocal(foot.clone()),p=tent.worldToLocal(foot.clone())
 assert(Math.abs(c.y+.029)<.002)
 assert(Math.abs(c.x)<1.292&&Math.abs(c.z)<.838)
 assert(p.x>.60)
}
assert.equal(ladder.getObjectsByProperty('name','rung').length,11)
const crown=get('living-crown'),ray=new T.Raycaster()
const focus=get('tree-cabin').localToWorld(V(0,.448,.218))
for(let deg=166;deg<=235;deg+=3){
 const a=deg*Math.PI/180
 const eye=V(23*Math.sin(a),7.033,23*Math.cos(a))
 ray.set(eye,focus.clone().sub(eye).normalize())
 ray.far=eye.distanceTo(focus)-.05
 assert.equal(ray.intersectObject(crown,false).length,0,'blocked by leaves at '+deg)
}
const owl=get('owl-head')
spots.find(s=>s.title==='Treehouse').action()
let peak=0
for(let i=0;i<253;i++){
 tick.forEach(f=>f(i/60,1/60))
 peak=Math.max(peak,Math.abs(owl.rotation.z))
}
assert(peak>.284)
console.log('Ladder ends on deck, tent clear, 24 crown checks, owl peak',peak)