import {BoxGeometry,InstancedMesh,Matrix4,MeshBasicMaterial,Scene} from 'three'
import {blocks} from '../data/fun'
import {houses,distance,calls} from '../data/district'
import {pedestrian} from './people'
import type {Career} from '../meta/backup'

// One draw call for lit windows. Derive everything from saved tiles.
export function recovery(scene:Scene){
  const lights=new InstancedMesh(new BoxGeometry(1.8,1.1,.08),new MeshBasicMaterial({color:0xffdd88}),houses.length*2)
  lights.frustumCulled=false
  lights.count=0
  scene.add(lights)
  const matrix=new Matrix4()
  const homes=houses.map(h=>{
    const area=calls.slice(1).reduce((best,p,j)=>distance(h,p)<distance(h,calls[best])?j+1:best,1)
    return {h,area}
  })
  const neighbors=new Map<number,ReturnType<typeof pedestrian>>()
  let last=-1
  return (s:Career,remaining:number,time:number)=>{
    if(!s.run)return
    if(last!==remaining){
      last=remaining
      lights.count=0
      for(const {h,area} of homes){
        if(blocks.some(b=>b.area===area&&b.ids.some(i=>s.blaze[i])))continue
        for(const sign of [-1,1]){
          matrix.makeTranslation(h.x+sign*3.6,2.3,h.z+h.d/2+.4)
          lights.setMatrixAt(lights.count++,matrix)
        }
        if(!neighbors.has(area))neighbors.set(area,pedestrian(scene,false,0x378d83))
      }
      lights.instanceMatrix.needsUpdate=true
    }
    for(const [area,person] of neighbors){
      const h=homes.find(v=>v.area===area)!.h
      const phase=time*.52+area
      person.body.position.set(h.x+Math.sin(phase)*3,0,h.z+h.d/2+2)
      person.body.rotation.y=Math.sign(Math.cos(phase))*Math.PI/2
      person.step(time)
    }
  }
}
