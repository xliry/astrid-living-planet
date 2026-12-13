import {T,V,world,build} from './model.mjs'
import {solid,mesh,G,rod,box,ball,wood,ring} from '../src/kit.js'
import {packGeometry} from '../src/packing.js'
import {stock} from '../src/finishes.js'
import assert from 'node:assert/strict'
build(true)
let bytes=0,original=0,groups=0,corners=0
world.traverse(o=>{
 if(o.material!==solid)return
 const g=o.geometry
 groups++
 for(const a of [...Object.values(g.attributes),g.index]){
  bytes+=a.array.byteLength
  original+=4*a.array.length
 }
 corners+=g.index.count
 const n=g.attributes.position.count
 for(let i of g.index.array)assert(i<n)
})
assert(groups>100&&bytes/original<.76)
assert.equal(solid.color.r,2)
const p=new T.Group(),root=G(p,1,7,1,.456,1.71),frame=G(root,0,1,0,1.23)
const nodes=[
 rod(frame,wood,[1,0,0],[2,-.17,.11],.092,.107),
 ball(root,0xf87816,2,0,0,.31,.18,.29),
 box(root,wood,2,0,0,.063,.47,.351),
 ring(frame,0xdc9812,1,.22,.1,.09,.026)
]
p.updateMatrixWorld(true)
const inv=root.matrixWorld.clone().invert(),geo=packGeometry(nodes,inv)
const vector=V(),normal=V(),color=new T.Color()
let k=0
for(const o of nodes){
 const mat=inv.clone().multiply(o.matrixWorld)
 const n=new T.Matrix3().getNormalMatrix(mat),local=stock(o)
 const a=o.geometry.attributes
 for(const i of o.geometry.index.array){
  const j=geo.index.getX(k++)
  const v=V().fromBufferAttribute(a.position,i).applyMatrix4(mat)
  const nv=V().fromBufferAttribute(a.normal,i).applyNormalMatrix(n)
  assert(vector.fromBufferAttribute(geo.attributes.position,j).distanceTo(v)<1e-6)
  assert(normal.fromBufferAttribute(geo.attributes.normal,j).distanceTo(nv)<.00003)
  color.fromBufferAttribute(geo.attributes.color,j).multiplyScalar(2)
  assert(color.getHex()===o.userData.tint.getHex())
  const actual=geo.attributes.stock
  for(let d=0;d<3;d++){
   const b=local?(d+local.k)%3:0
   const f=local?a.position.getComponent(i,b)*local.scale[b]:0
   assert(Math.abs(actual.getComponent(j,d)*8-f)<.000123)
  }
  assert(Math.abs(actual.getW(j)*8-(local?.id||0))<.000123)
 }
}
assert.equal(k,geo.index.count)
console.log({bytes,groups,corners,samples:k})