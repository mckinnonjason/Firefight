import * as T from 'three'
import {houses,woods,type Point} from '../data/district'
import {cleared} from '../data/forest'

export const country={value:false}

export function alpineYard(scene:T.Scene){
  const group=new T.Group()
  scene.add(group)
  const flat=new T.MeshStandardMaterial({flatShading:true})
  function batch(geo:T.BufferGeometry,n:number){
    const mesh=new T.InstancedMesh(geo,flat,n)
    mesh.count=0
    mesh.receiveShadow=mesh.castShadow=true
    group.add(mesh)
    return mesh
  }
  const wood=batch(new T.BoxGeometry(),1500)
  const peaks=batch(new T.ConeGeometry(1,1,7),84)
  const crowns=batch(new T.DodecahedronGeometry(1),woods.length*8)
  const branches=batch(new T.CylinderGeometry(.57,1,1,7),woods.length*9)
  const obj=new T.Object3D(),color=new T.Color()
  function stamp(mesh:T.InstancedMesh,c:string){
    obj.updateMatrix()
    mesh.setMatrixAt(mesh.count,obj.matrix)
    mesh.setColorAt(mesh.count++,color.set(c))
  }
  function plank(c:string,x:number,y:number,z:number,w:number,h:number,d:number,angle=0){
    obj.position.set(x,y,z);obj.rotation.set(0,0,angle);obj.scale.set(w,h,d);stamp(wood,c)
  }
  const pine='#23474b',cream='#ffedc6',oak='#8b4329',bark='#623522'
  for(let i=0;i<42;i++){
    const a=i*2.4,h=26+i%22
    for(const k of [1,.29]){
      obj.position.set(109*Math.cos(a),h*(1-k/2)-6,109*Math.sin(a))
      obj.rotation.set(0,a,0)
      obj.scale.set(28*k,h*k,24*k)
      stamp(peaks,k===1?'#607e94':'#fffdf7')
    }
  }
  function gable(x:number,y:number,z:number,w:number,h:number){
    const length=Math.hypot(w*.5,h),angle=Math.atan2(h,w*.5)
    const rows=Math.ceil(h/.22)
    for(let j=0;j<rows;j++)plank(j%2?'#a95132':oak,x,y+h*(j+.5)/rows,z,w*(1-j/rows),h/rows+.003,.45)
    for(const side of [-1,1]){
      plank(pine,x+side*w*.25,y+h*.5,z,length+.46,.31,1.48,-side*angle)
      plank(cream,x+side*w*.25,y+h*.5,z+.75,length+.4,.105,.06,-side*angle)
      plank(bark,x+side*w*.128,y+h*.41,z+.27,Math.hypot(w*.252,h*.85),.155,.11,-side*Math.atan2(.85*h,.252*w))
    }
    plank(bark,x,y,z+.32,w,.19,.23)
  }
  // Shallow gables leave the rooftop landing pad and access route open.
  for(const x of [-8.25,0,8]){
    gable(x,8.12,-14.87,x===-8.25?8.8:8, x===0?2.99:2.13)
    for(let j=0;j<6;j++)plank(j%2?oak:'#a45230',x,6.04+j*.378,-14.967,x===-8.25?8.51:8,.375,.055)
    plank(pine,x,5.26,-14.94,7.92,1.22,.14)
    plank(cream,x,4.63,-14.88,7.97,.09,.42)
  }
  plank(pine,0,7,-14.88,13.82,1.55,.13)
  for(const x of [-12.44,-3.63,3.56,12]){
    plank(bark,x,2.34,-15.02,.54,4.68,.48)
    plank('#645153',x,.56,-14.96,.69,1.12,.53)
    plank(cream,x,1.12,-14.92,.72,.12,.63)
    plank(pine,x,3.38,-14.64,.44,.67,.39)
    plank('#ffcc67',x,3.36,-14.58,.35,.42,.44)
  }
  gable(16,15.44,-15.86,7.92,2.6)
  for(const h of houses){
    const front=h.z+h.d/2
    if(h.w<20)gable(h.x,h.h+.22,front,h.w+.58,Math.min(3.3,h.w*.23))
    for(const side of [-1,1]){
      const x=h.x+side*(h.w*.5-.18)
      plank(bark,x,h.h*.5,front+.18,.34,h.h,.4)
      plank(cream,x,1,front+.2,.43,.18,.5)
      plank(pine,x,h.h-.16,h.z,.85,.35,h.d+.9)
    }
    plank(pine,h.x,h.h-.1,front+.13,h.w+.8,.31,.75)
  }
  const palette=['#58914a','#94b43e','#e3aa34','#477c52','#ce6527']
  const up=new T.Vector3(0,1,0),start=new T.Vector3(),end=new T.Vector3(),delta=new T.Vector3()
  function rebuild(sizes:number[],stands:Point[]){
    branches.count=crowns.count=0
    woods.forEach((p,i)=>{
      const s=sizes[i]*(1+.16*Math.sin(i*3))
      if(!s||cleared(p,stands))return
      for(let j=0;j<=8;j++){
        const a=j*2.4+i,rad=j>=7?0:1.29+.3*Math.sin(j)
        start.set(p.x,s*(j===8?0:1.65+j*.19),p.z)
        end.set(p.x+s*rad*Math.cos(a),s*(j===8?3.98:3.65+j*.225),p.z+s*rad*Math.sin(a))
        delta.subVectors(end,start)
        obj.position.lerpVectors(start,end,.5)
        const r=(j===8?.31:.14)*s
        obj.scale.set(r,delta.length(),r)
        obj.quaternion.setFromUnitVectors(up,delta.normalize())
        stamp(branches,bark)
        if(j===8)continue
        obj.position.copy(end);obj.rotation.set(.13*j,a,.06*j);obj.scale.set(1.56*s,1.39*s,1.4*s)
        stamp(crowns,palette[(i+Math.floor(j/3))%palette.length])
      }
    })
    for(const m of [branches,crowns]){
      m.instanceMatrix.needsUpdate=true
      if(m.instanceColor)m.instanceColor.needsUpdate=true
      m.computeBoundingSphere()
    }
  }
  return {group,rebuild}
}
