import {ShaderChunk} from 'three'

// Skip attenuation, normalization and BRDF evaluation outside a lamp's
// exact radius. A zero radius means infinite reach in Three.js. Scope this
// to Astrid's chosen materials, leaving Three's own shader chunks intact.
function finiteLights(chunk){
 const source='getPointLightInfo( pointLight, geometryPosition, directLight );'
 const start=chunk.indexOf(source)
 const end=chunk.indexOf('RE_Direct(',start)
 const after=chunk.indexOf(';',end)+1
 if(start<0||end<0||!after)return chunk
 return chunk.slice(0,start)+`{
  vec3 toLamp=pointLight.position-geometryPosition;
  if(pointLight.distance<=0.0||dot(toLamp,toLamp)<pointLight.distance*pointLight.distance){
   ${chunk.slice(start,after)}
  }
 }`+chunk.slice(after)
}
const local=finiteLights(ShaderChunk.lights_fragment_begin)
export function localLights(s){
 s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',local)
}