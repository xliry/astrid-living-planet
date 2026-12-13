import {T,G,V,box,cone,rod,ball,ring,mesh,moving,grain,ivory,brass,ink,sin,cos} from './kit.js'

import {typePose} from './starwork.js'

// Seat, paws and keyboard share a frame. Local +z points to the screen.
const scale=1.04,seatY=.345,floorY=(.04-seatY)/scale
const chestnut=0x713c27,cushion=0xb94a21,trim=0xe58b46,shoe=0x402521
export function studioFrame(room){
 const frame=G(room,.358,seatY,.341,-2.205,scale)
 frame.name='studio-seat-frame'
 return frame
}
function pillow(p,c,x,y,z,w,h,d,r){
 let f=new T.Shape(),l=-w/2+r,b=-h/2+r
 f.moveTo(l+r,b);f.lineTo(-l-r,b);f.quadraticCurveTo(-l,b,-l,b+r)
 f.lineTo(-l,-b-r);f.quadraticCurveTo(-l,-b,-l-r,-b)
 f.lineTo(l+r,-b);f.quadraticCurveTo(l,-b,l,-b-r)
 f.lineTo(l,b+r);f.quadraticCurveTo(l,b,l+r,b)
 let geo=new T.ExtrudeGeometry(f,{depth:d-2*r,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:4})
 geo.center()
 return mesh(p,geo,c,x,y,z)
}
export function chair(frame){
 const p=G(frame)
 p.name='studio-chair'
 // Four splayed feet, shallow seat pan, upholstered pad and a short backrest.
 for(let j of [-1,1]){
  for(let k of [-1,1]){
   let z=-.054+k*.132
   rod(p,chestnut,[j*.195,floorY,z+k*.025],[j*.17,-.088,z],.026,.034)
   cone(p,brass,j*.195,floorY+.015,z+k*.025,.028,.027,.03)
  }
  rod(p,chestnut,[j*.169,-.067,-.267],[j*.169,.309,-.334],.027)
 }
 pillow(p,grain,0,-.088,-.054,.498,.366,.047,.011).rotation.x=-Math.PI/2
 pillow(p,cushion,0,-.025,-.065,.531,.394,.093,.026).rotation.x=-Math.PI/2
 pillow(p,trim,0,-.043,-.065,.534,.395,.012,.004).rotation.x=-Math.PI/2
 let back=G(p,0,.305,-.331)
 back.rotation.x=-.176
 pillow(back,chestnut,0,0,-.023,.477,.311,.069,.015)
 pillow(back,cushion,0,.012,.017,.476,.327,.087,.022)
 for(let j of [-1,1])ball(back,brass,j*.155,-.086,-.06,.015)
}
// The pelvis is stationary. Only the free end of the tail moves, well
// beyond the far edge of the cushion. Follow the curved edge, then drop.
export function artistTail(frame){
 const p=G(frame);p.name='studio-tail'
 const anchors=[[-.081,.154,-.097],[-.192,.151,-.112],[-.287,.138,-.118],
  [-.366,.084,-.143],[-.398,-.025,-.132],[-.437,-.169,-.111],[-.525,-.217,-.066]]
 const curve=new T.CatmullRomCurve3(anchors.map(a=>V(...a)))
 const pts=curve.getSpacedPoints(18)
 for(let k=0;k<18;k++){
  const r=.079-.00185*k
  rod(p,0xf87816,pts[k].toArray(),pts[k+1].toArray(),r,r-.00185,12)
  ball(p,0xf87816,...pts[k],r)
 }
 const tip=G(p,...pts[18])
 rod(tip,shoe,[0,0,0],[-.079,.006,.064],.046,.036)
 ball(tip,shoe,-.079,.006,.064,.036)
 moving(tip,t=>tip.rotation.y=.204*sin(t*1.7))
}
export function headphones(head){
 const frame=G(head,0,.061,.021)
 frame.name='artist-headphones'
 for(let i=0;i<16;i++){
  const pad=(a,z)=>[.268*cos(a),.273*sin(a),z-.049*sin(a)]
  const a=i*Math.PI/16,b=(i+1)*Math.PI/16
  rod(frame,chestnut,pad(a,0),pad(b,0),.021,.021)
  rod(frame,brass,pad(a,.019),pad(b,.019),.008,.008,6)
 }
 for(const j of [-1,1]){
  ball(frame,ivory,j*.245,-.013,0,.056,.124,.116)
  ball(frame,0x85432b,j*.284,-.013,0,.037,.094,.088)
  rod(frame,0x754026,[j*.292,-.013,0],[j*.331,-.013,0],.065,.056,16)
  ring(frame,brass,j*.328,-.013,0,.056,.005).rotation.y=Math.PI/2
  for(let k=0;k<4;k++){
   const a=k*Math.PI/4
   const x=.036*sin(a),y=.036*cos(a)
   rod(frame,ivory,[j*.334,x-.013,y],[j*.334,-x-.013,-y],.003,.003,5)
  }
 }
}
export function artistLimb(p,j,coat){
 const leg=G(p);leg.name='studio-leg'
 const knee=[j*.114,.061,.226],toe=[j*.118,floorY+.057,.251]
 rod(leg,0x8b4e2c,[j*.107,.112,0],knee,.094,.081)
 ball(leg,0x8b4e2c,...knee,.081)
 rod(leg,0x94562f,knee,toe,.076,.051)
 cone(leg,0xab7046,j*.117,-.164,.246,.066,.061,.045)
 ball(leg,shoe,toe[0],toe[1],toe[2]+.036,.076,.057,.111).name='studio-shoe'
 const elbow=[j*.215,.312,.192]
 rod(p,coat,[j*.149,.452,.018],elbow,.083,.068)
 ball(p,coat,...elbow,.069)
 const arm=G(p,...elbow)
 const w=[-j*.123,(.609-seatY)/scale+.0275+.048-elbow[1],.301]
 rod(arm,coat,[0,0,0],[-j*.109,.023,.269],.067,.041)
 rod(arm,ivory,[-j*.077,.027,.19],[-j*.098,.026,.246],.061,.054).name='artist-cuff'
 rod(arm,grain,[-j*.096,.026,.239],[-j*.099,.026,.248],.055,.054)
 const paw=ball(arm,shoe,...w,.053,.048,.062)
 paw.name='studio-paw'
 paw.userData.side=j
 arm.name='typing-arm'
 moving(arm,t=>{
  const {key,gap}=typePose(t,j)
  // At full pressure the wrist is level and the lower pole meets
  // the cap exactly. Lift before making any sideways movement.
  arm.rotation.order='YXZ'
  arm.rotation.x=-Math.asin((key+gap)/w[2])
  arm.rotation.y=.031*sin(2.31*t+j)*gap/.0173
 })
}
export function keyboard(frame){
 let g=G(frame,0,(.609-seatY)/scale,.493)
 g.name='studio-keyboard'
 box(g,ink,0,.007,0,.438,.014,.146)
 for(let i=0;i<3;i++)for(let j=-4;j<=4;j++){
  let key=box(g,j===4&&i===0?brass:ivory,j*.046,.021,(i-1)*.044,.039,.013,.037)
  if(i===1&&Math.abs(j)===2){
   key.name='active-key';key.userData.side=Math.sign(j)
   moving(key,t=>{key.position.y=.021+typePose(t,key.userData.side).key})
  }
 }
}
