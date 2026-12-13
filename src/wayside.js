import {G,V,rod,ball,cone,wood,moving,sin,cos,step} from './kit.js'

// This little spectator watches the approaching hiker. The rock has a
// fixed pose, so its world-to-local transform can be cached before batching.
export function greeting(p,body,head,traveler){
 const frame=p.matrixWorld
 p.updateWorldMatrix(true,false)
 const fromWorld=frame.clone().invert(),focus=V()
 const fur=0xf87816,paw=0x412422
 cone(body,0x217667,0,.347,0,.19,.204,.061,16)
 cone(body,0x4aab93,0,.321,0,.207,.212,.025,16)
 const left=[-.207,.344,.105],knee=[-.146,.244,.208]
 rod(p,fur,[-.162,.462,.034],left,.073,.061)
 rod(p,fur,left,knee,.061,.042)
 ball(p,paw,...knee,.052)
 const elbow=[.317,.416,.118]
 rod(p,fur,[.162,.454,.028],elbow,.071,.054)
 ball(p,fur,...elbow,.056)
 const arm=G(p,...elbow)
 arm.name='greeting-arm'
 rod(arm,fur,[0,0,0],[0,.192,0],.054,.042)
 ball(arm,paw,0,.199,0,.051,.061,.047).name='wave-paw'
 arm.rotation.order='ZXY'
 moving(arm,t=>{
  traveler.localToWorld(focus.set(0,.683,.041)).applyMatrix4(fromWorld)
  const distance=Math.hypot(focus.x,focus.z)
  const near=step(1.539,.947,distance)
  head.rotation.order='YXZ'
  head.rotation.y=.89*Math.tanh(Math.atan2(focus.x,focus.z)*1.24)
  head.rotation.x=-.728*Math.atan2(focus.y-.651,distance)+.029*cos(1.795*t)
  arm.rotation.x=2.364-2.166*near
  arm.rotation.z=.305-.571*near+.293*sin(t*9.3)*near
 })
}
