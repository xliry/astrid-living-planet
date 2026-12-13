import {V,step} from './kit.js'

// Closed, uniform cubic B-spline. Position, tangent and acceleration
// stay continuous through the joins, including the last-to-first join.
// The distance-to-time table slows a climb and speeds a descending glide.
function lane(nodes,cruise){
 const curve=nodes.map(v=>V(...v)),n=curve.length
 function sample(s,out){
  const k=Math.floor(s),f=s-k,g=1-f
  const i=((k%n)+n)%n
  const a=g*g*g/6,b=(4+f*f*(3*f-6))/6,c=(4+g*g*(3*g-6))/6,d=f*f*f/6
  return out.copy(curve[(i+n-1)%n]).multiplyScalar(a)
   .addScaledVector(curve[i],b)
   .addScaledVector(curve[(i+1)%n],c)
   .addScaledVector(curve[(i+2)%n],d)
 }
 const count=n*44,time=new Float64Array(count+1)
 const a=sample(0,V()),b=V()
 for(let k=1;k<=count;k++){
  sample(k*n/count,b)
  const length=b.distanceTo(a),grade=(b.y-a.y)/Math.max(length,.0001)
  const speed=cruise*(1-.414*grade+.087*step(5.9,4.2,b.y))
  time[k]=time[k-1]+length/speed
  a.copy(b)
 }
 const period=time[count]
 function move(t,v){
  const phase=((t%period)+period)%period
  let lo=0,hi=count
  while(hi-lo>1){
   const mid=(lo+hi)>>1
   if(time[mid]<=phase)lo=mid
   else hi=mid
  }
  const f=(phase-time[lo])/(time[hi]-time[lo])
  return sample((lo+f)*n/count,v)
 }
 return {move,period}
}

// Alternate a long rim glide with a rising thermal over the western
// escarpment. The return crosses the headwaters inside the first circuit.
// Waypoints stay in world space regardless of the camera and zoom.
// The outer edge of a banked wing extends almost one unit beyond
// the body. Reserve that span on the narrower portrait projection too.
function flightEnvelope([x,y,z]){
 const radius=Math.hypot(x,z)
 const limit=6.103-.224*step(5.382,6.48,y)
 const f=Math.min(1,limit/radius)
 return [x*f,y,z*f]
}
const soaring=lane([
 [-6.53,4.992,2.353],[-4.718,5.215,5.006],[-1.235,5.618,6.563],
 [2.381,5.671,6.263],[5.659,5.388,3.592],[6.824,4.776,.427],
 [6.273,4.318,-2.715],[3.644,4.162,-5.546],[.524,4.389,-6.761],
 [-2.891,4.633,-6.274],[-5.811,4.965,-4.641],
 [-6.532,5.352,-2.192],[-6.494,5.624,-.667],[-5.621,5.94,.294],
 [-4.066,6.117,.332],[-2.932,6.254,-.417],[-2.818,6.321,-1.903],
 [-3.814,6.396,-3.124],[-5.624,6.452,-3.139],[-6.673,6.343,-1.789],
 [-6.492,6.04,.397],[-5.066,5.902,2.327],[-2.277,5.669,3.303],
 [.053,5.367,3.553],[2.724,5.292,4.134],[5.477,4.732,3.608],
 [6.741,4.145,1.364],[6.632,4.042,-1.726],[4.861,4.352,-4.496],
 [1.968,5.155,-5.597],[-1.037,5.859,-4.656],[-3.517,6.136,-4.289],
 [-5.976,5.784,-3.018],[-6.639,5.363,-.628]
].map(flightEnvelope),1.694)
export const eaglePeriod=soaring.period
export const eagleRoute=soaring.move
