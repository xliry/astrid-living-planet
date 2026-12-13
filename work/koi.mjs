import assert from 'node:assert/strict'
import {build,V,world} from './model.mjs'
import {swim,spine,swimmer,disturbKoi} from '../src/koi.js'
import {basin} from './basin.mjs'
build();const check=basin(-2.14,2.8,.62,4.5,.32)
let min=99,bad=0,record,count=0,sep=9,speed=0;const last=V()
for(let i=0;i<4800;i++){
 const t=i/60
 if(i%294===0)disturbKoi(spine[2].x,.32,spine[2].y,t,1)
 swim(t,1/60)
 for(let j=0;j<18;j++){
  const s=spine[j],id=+(j>8)
  if(!id)for(let k=9;k<18;k++)sep=Math.min(sep,Math.hypot(s.x-spine[k].x,s.y-spine[k].y)-s.z-spine[k].z)
  if(j===2){const pp=V(s.x,0,s.y);if(i)speed=Math.max(speed,last.distanceTo(pp)*60);last.copy(pp)}
  const w=s.z+(j%9===3?.014:0)
  for(let side=-1;side<2;side++){
   const b=spine[id*9+Math.max(j%9-1,0)],a=spine[id*9+Math.min(j%9+1,8)],h=Math.atan2(a.y-b.y,a.x-b.x)
   const x=s.x+side*w*Math.sin(h),z=s.y-side*w*Math.cos(h)
   let {depth,which}=check(x,z),margin=depth-swimmer[id].y-.021
   count++
   if(margin<0)bad++
   if(margin<min){min=margin;record=[t,j,side,x,z,depth,which?.name,which?.userData.origin]}
  }
 }
}
console.log({min,bad,record,sep,speed,count})
assert(min>.01&&bad===0)
assert(sep>.075)
assert(speed>.88&&speed<1.4)
