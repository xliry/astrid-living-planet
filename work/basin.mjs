import {T,V,world} from './model.mjs'

// Project static geometry into cells around each pool. Keep the actual
// triangles for vertical ray contacts rather than sampling a height texture.
export function basin(x0,z0,x1,z1,level,limit=.157){
 const unit=.088,n=Math.ceil((x1-x0)/unit)+1
 const col=x=>Math.floor((x-x0)/unit),row=z=>Math.floor((z-z0)/unit)
 const map=new Map(),top=level+limit,low=level-.36
 const at=V(),ray=new T.Ray(V(),V(0,-1,0)),vertices=[V(),V(),V()]
 const unitName=new Set(['inlet','cherry','lagoon'])
 function visit(obj,root){
  if(obj.name==='water-lily'||obj.name==='shimmers'||obj.name==='songbird'||obj.name==='bridge-drops')return
  if(obj.isMesh&&!obj.isInstancedMesh&&!obj.material.transparent){
   const {geometry,material}=obj
   const b=new T.Box3().setFromObject(obj,true)
   if(b.max.x<x0||b.min.x>x1||b.max.z<z0||b.min.z>z1||b.max.y<low||b.min.y>top)return
   const water=unitName.has(material.customProgramCacheKey())
   if(material.customProgramCacheKey()==='cascade')return
   const index=geometry.index?.array,positions=geometry.attributes.position
   for(let i=0;i<(index?.length??positions.count);i+=3){
    for(let j=0;j<3;j++)vertices[j].fromBufferAttribute(positions,index?index[i+j]:i+j).applyMatrix4(obj.matrixWorld)
    const [a,b,c]=vertices
    if(Math.min(a.y,b.y,c.y)>top||Math.max(a.y,b.y,c.y)<low)continue
    const u=Math.max(Math.min(a.x,b.x,c.x),x0), v=Math.max(Math.min(a.z,b.z,c.z),z0)
    const r=Math.min(Math.max(a.x,b.x,c.x),x1), s=Math.min(Math.max(a.z,b.z,c.z),z1)
    if(u>r||v>s)continue
    const tri={a:a.clone(),b:b.clone(),c:c.clone(),water,root,obj}
    for(let ii=col(u);ii<=col(r);ii++)for(let jj=row(v);jj<=row(s);jj++){
     const key=ii+jj*n
     if(!map.has(key))map.set(key,[])
     map.get(key).push(tri)
    }
   }
  }
  for(const o of obj.children)visit(o,root)
 }
 for(const o of world.children)visit(o,o)
 return function check(x,z){
  let wet=false,hi=low,which
  ray.origin.set(x,top,z)
  for(const tri of map.get(col(x)+row(z)*n)??[]){
   if(!ray.intersectTriangle(tri.a,tri.b,tri.c,false,at)||at.y<low)continue
   if(tri.water)wet=true
   else if(at.y>hi){hi=at.y;which=tri.root}
  }
  return {depth:wet?level-hi:-1,wet,which,hi}
 }
}
