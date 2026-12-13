import {build,world,V,T} from './model.mjs'
import assert from 'node:assert/strict'
build()
const road=world.children.filter(o=>Number.isInteger(o.userData.roadTile))
const stairs=world.getObjectByName('studio-steps')
const house=world.getObjectByName('studio-house')
const sites=stairs.children.map(o=>o.children[0])
const path=i=>road.find(o=>o.userData.roadTile===i).children[0]
const probe=new T.Raycaster(),solid=[]
house.traverse(o=>{if(o.isMesh) solid.push(o)})
function sample(o){
 const bounds=new T.Box3().setFromObject(o),center=bounds.getCenter(V())
 probe.set(center.clone().add(V(0,1.3,0)),V(0,-1,0))
 const top=probe.intersectObject(o)[0].point.y
 const dirt=probe.intersectObject(world.children[0])[0].point.y
 const roof=probe.intersectObjects(solid,false).filter(i=>i.point.y-top>.025&&i.point.y-top<1.1)
 const clear=top-dirt
 assert(clear>-.001,'ground over steps')
 assert.equal(roof.length,0,'steps underneath house')
 center.y=top
 return {center,top,clear}
}
assert.equal(sites.length,9)
let all=[path(16),...sites,path(25)].map(sample),rise=0,span=0
for(let i=1;i<all.length;i++){
 const a=all[i-1],b=all[i]
 const diff=b.top-a.top
 assert(diff>-.001&&diff<.161,'uneven rise '+diff)
 rise=Math.max(diff,rise)
 span=Math.max(a.center.distanceTo(b.center),span)
 if(process.argv.includes("-v"))console.log(i,...b.center.toArray().map(x=>x.toFixed(3)),a.center.distanceTo(b.center))
}
assert(span<.27,'missing stair')
console.log({treads:sites.length,rise,span,clear:Math.min(...all.map(a=>a.clear))})
