import {hhmm,minuteOfDay,lightAt} from '../src/daylight.js'
import assert from 'node:assert/strict'
assert.equal(hhmm(0),'00:00')
assert.equal(hhmm(23.9999),'00:00')
assert.equal(hhmm(-2.75),'21:15')
assert.equal(hhmm(241.5),'01:30')
assert.equal(lightAt(13).noon,1)
assert.equal(lightAt(16).day,1)
assert.equal(lightAt(22).day,0)
assert.equal(lightAt(22).night,1)
assert(lightAt(7).dawn>.99&&lightAt(19).sunset>.99)
let largest=0
for(let m=-1440;m<1440;m++){
 const a=lightAt(m/60),b=lightAt((m+1)/60),c=lightAt(m/60+24)
 assert.equal(minuteOfDay(m/60),(m+1440)%1440)
 for(const [k,v] of Object.entries(a)){
  assert(v>=((k==='west'||k==='altitude')?-1:0)&&v<=1)
  assert(Math.abs(v-c[k])<1e-12,k)
  largest=Math.max(largest,Math.abs(v-b[k]))
 }
 assert(a.dawn+a.noon+a.sunset<=1.0000001)
}
assert(largest<.023)
console.log({minutes:2880,largest})