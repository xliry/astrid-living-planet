import assert from 'node:assert/strict'
import {contacts,anchorZoom} from '../src/gestures.js'
import {V} from '../src/kit.js'
let taps=0,dx=0,dy=0,factor=1
const rect={left:15,top:81,width:390,height:602}
const target=V()
const live=contacts({
 orbit(x,y){dx+=x;dy+=y},
 tap(){taps++},
 zoom(r,a,b){
  anchorZoom(target,rect,a,b,factor,factor*r,0,0,.918)
  factor*=r
 }
})
const p=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch'})
live.down(p(4,141,254));live.move(p(4,142,256));live.up(p(4,144,257))
assert.equal(taps,1)
assert.equal(dx,0)
live.down(p(10,65,183));live.move(p(10,83,186));live.up(p(10,98,202))
assert.equal(taps,1)
assert.equal(dx,33);assert.equal(dy,19)
live.down(p(2,160,382));live.down(p(3,260,382))
assert(!live.down(p(9,132,382)))
live.move(p(2,110,382));live.move(p(3,310,382))
assert.equal(factor,2)
assert(target.length()<.00001)
live.up(p(3,310,382))
live.up(p(2,110,382))
assert.equal(taps,1)
assert.equal(dx,33)
live.down(p(4,0,0));live.up(p(4,0,0),true);live.up(p(4,0,0))
assert.equal(taps,1)
live.down(p(6,11,11));live.clear();live.up(p(6,11,11));assert.equal(taps,1)
for(let angle=0;angle<6.28;angle+=.291){
 const cursor={x:274,y:245},q=V()
 anchorZoom(q,rect,cursor,cursor,1,1.51,angle,.384,.918)
 assert(q.y>0&&q.length()<4.2)
 anchorZoom(q,rect,cursor,cursor,1.51,1,angle,.384,.918)
 assert.equal(q.length(),0)
}
console.log('OK: tap, drag, centered pinch, third finger, cancel, blur, 22 zoom angles')
