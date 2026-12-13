import {frameLoop} from '../src/schedule.js'
import assert from 'node:assert/strict'
const queue=new Map(),samples=[]
let index=0,continuous=false,failure=null
const frames=frameLoop((t,dt)=>{
 samples.push(dt)
 if(t===901)throw Error('test error')
 return continuous
},fn=>{queue.set(++index,fn);return index},id=>queue.delete(id),e=>failure=e)
function tick(t){
 assert.equal(queue.size,1)
 const [id,fn]=queue.entries().next().value
 queue.delete(id);fn(t)
}
for(let i=0;i<50;i++)frames.invalidate()
tick(0);assert.equal(queue.size,0)
continuous=true;frames.invalidate()
tick(100);tick(118);tick(350)
assert.deepEqual(samples,[1/60,1/60,.018,.067])
frames.visibility(false)
frames.invalidate()
assert.equal(queue.size,0)
frames.context(false);frames.visibility(true)
assert.equal(queue.size,0)
frames.context(true)
tick(848)
assert.equal(samples.at(-1),1/60)
tick(901)
assert.equal(failure.message,'test error')
frames.invalidate();assert.equal(queue.size,0)
console.log('OK: invalidation, pause, visibility, context restore and error handling')
