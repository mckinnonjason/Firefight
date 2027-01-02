import {stream} from '../data/blaze'
import * as T from 'three'

export function water(scene:T.Scene){
  const jet=new T.InstancedMesh(new T.CylinderGeometry(stream.core,stream.tip,1,12),new T.MeshBasicMaterial({color:0xb6f5ff,transparent:true,opacity:.83,depthWrite:false}),stream.segments)
  jet.frustumCulled=false
  const drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xe1fbff,transparent:true,opacity:.76,depthWrite:false}),170)
  drops.frustumCulled=false
  jet.renderOrder=3
  drops.renderOrder=4
  jet.visible=drops.visible=false
  scene.add(jet,drops)
  const obj=new T.Object3D(),up=new T.Vector3(0,1,0),direction=new T.Vector3()
  return (start:T.Vector3,end:T.Vector3,time:number,on:boolean,impact:boolean,tier=6,path=[start,end])=>{
    jet.visible=drops.visible=on
    if(!on)return
    jet.visible=tier!==0
    jet.material.color.setHex(tier===7?0xffffff:0xb6f5ff)
    const width=tier===3?2.5:tier<3?.37:tier>=8?1.65:1
    jet.count=path.length-1
    let length=0
    for(let i=0;i<jet.count;i++){
      const a=path[i],b=path[i+1]
      direction.subVectors(b,a)
      const size=Math.max(.001,direction.length())
      length+=size
      obj.position.lerpVectors(a,b,.5)
      obj.scale.set(width,size+.014,width)
      obj.quaternion.setFromUnitVectors(up,direction.normalize())
      obj.updateMatrix()
      jet.setMatrixAt(i,obj.matrix)
    }
    jet.instanceMatrix.needsUpdate=true
    drops.count=tier===0?12:impact?170:110
    for(let i=0;i<drops.count;i++){
      const a=i*13.73
      if(i<110){
        const t=(time*stream.velocity/length+i*.618)%1
        const spread=.025+t*.12
        const part=t*jet.count,j=Math.floor(part)
        obj.position.lerpVectors(path[j],path[j+1],part-j)
        obj.position.x+=Math.sin(a)*spread
        obj.position.y+=Math.cos(a)*spread
        obj.position.z+=Math.cos(a*2)*spread
        obj.quaternion.setFromUnitVectors(up,direction.subVectors(path[j+1],path[j]).normalize())
        obj.scale.set(.018,.04+t*.07,.018)
      }else{
        const t=(time*2.2+i*.618)%1
        obj.position.copy(end)
        obj.position.x+=t*Math.sin(a)
        obj.position.z+=t*Math.cos(a)
        obj.position.y+=t*(2.3+Math.sin(a*3)-3*t)
        obj.scale.setScalar((1-t)*.093)
      }
      obj.updateMatrix()
      drops.setMatrixAt(i,obj.matrix)
    }
    drops.instanceMatrix.needsUpdate=true
  }
}
