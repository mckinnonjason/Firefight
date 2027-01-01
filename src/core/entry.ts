import * as T from 'three'
import {hazards,rescueSite} from '../data/district'

export function entry(scene:T.Scene){
  const door=new T.Group()
  scene.add(door)
  const panel=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{
    const part=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}))
    part.position.set(x,y,z)
    door.add(part)
    return part
  }
  for(let i=0;i<7;i++)panel((i-3)*.47,1.75,0,.463,3.5,.15,i%2?0xb06337:0xc07639)
  panel(1.2,1.53,.15,.2,.25,.18,0xffd44f)
  const braces=Array.from({length:hazards.doorHits},(_,i)=>panel(0,.62+i*1.14,.12,3.22,.26,.1,0x67351e))
  door.position.set(44,0,8.05)
  door.visible=false
  const solid=new T.Box3(new T.Vector3(42.3,0,7.9),new T.Vector3(45.7,3.6,8.24))
  let hits=0
  function reset(call:number){
    door.visible=call===rescueSite.index
    hits=0
    for(const b of braces)b.visible=true
  }
  function strike(){
    if(!door.visible)return 0
    braces[hits++].visible=false
    door.visible=hits<hazards.doorHits
    return hazards.doorHits-hits
  }
  return {reset,strike,solid,closed:()=>door.visible,remaining:()=>hazards.doorHits-hits}
}

// Preserve the gap between the two front wall sections for hose rays.
export function houseWalls(){
  const box=(x:number,z:number,x2:number,z2:number)=>new T.Box3(new T.Vector3(x,0,z),new T.Vector3(x2,5.2,z2))
  return [box(37,-2,37.2,8),box(50.8,-2,51,8),box(37,-2,51,-1.8),
    box(37,7.84,42.35,8.16),box(45.65,7.84,51,8.16),
    new T.Box3(new T.Vector3(37,4.75,-2),new T.Vector3(51,5.25,8))]
}
