import * as T from 'three'
import {pickups,distance} from '../data/district'
import {water} from '../fire/water'

export function fieldKit(scene:T.Scene){
  function model(color:number){
    const group=new T.Group()
    const mat=new T.MeshStandardMaterial({color})
    function piece(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material=mat){
      const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m)
      mesh.position.set(x,y,z)
      group.add(mesh)
    }
    piece(0,0,0,.86,.57,.58)
    piece(0,.34,0,.32,.12,.16)
    piece(0,0,0,.22,.59,.6,new T.MeshBasicMaterial({color:0xffefae}))
    scene.add(group)
    return group
  }
  const kits=pickups.map((p,i)=>{
    const group=model(0x7c52c5)
    const canvas=document.createElement('canvas')
    canvas.width=256;canvas.height=80
    const ctx=canvas.getContext('2d')!
    ctx.fillStyle='#251640'
    ctx.fillRect(0,0,256,80)
    ctx.fillStyle='#f6dfff'
    ctx.font='bold 36px Arial'
    ctx.textAlign='center'
    ctx.fillText((i+4)+'  '+p.name.toUpperCase(),128,53)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const label=new T.Sprite(new T.SpriteMaterial({map}))
    label.scale.set(2,.625,1)
    label.position.y=.92
    group.add(label)
    group.position.set(p.x,.5,p.z)
    return group
  })
  const lamp=new T.SpotLight(0xfff4c9,0,36,.46,.55,1.1)
  scene.add(lamp,lamp.target)
  const monitor=model(0xed4724)
  const barrel=new T.Mesh(new T.CylinderGeometry(.13,.16,1.1,10),new T.MeshStandardMaterial({color:0x333c52}))
  barrel.rotation.x=Math.PI/2
  barrel.position.set(0,.5,.3)
  monitor.add(barrel)
  monitor.visible=false
  const jet=water(scene),start=new T.Vector3(),aim=new T.Vector3()
  let shining=false,zoom=false
  function update(pos:T.Vector3,dir:T.Vector3,time:number,items:boolean[],slot:number,use:boolean){
    for(const [i,g] of kits.entries()){
      g.visible=!items[i]
      g.position.y=.52+.085*Math.sin(time*2+i)
      g.rotation.y=time*.65
    }
    if(slot!==3)shining=false
    else if(use)shining=!shining
    if(slot!==4)zoom=false
    else if(use)zoom=!zoom
    lamp.intensity=shining?220:0
    lamp.position.copy(pos)
    lamp.target.position.copy(pos).add(dir)
    return zoom
  }
  function place(pos:T.Vector3){
    if(monitor.visible){
      monitor.visible=false
      return 'Monitor packed'
    }
    if(pos.y>2.2)return 'Place on level ground'
    monitor.position.copy(pos)
    monitor.position.y=.32
    monitor.visible=true
    return 'Monitor deployed  ·  16 m range'
  }
  function spray(time:number,cells:{position:T.Vector3,heat:number}[],walls:T.Box3[]){
    start.copy(monitor.position)
    start.y+=.5
    let found=false
    if(monitor.visible)for(const c of cells){
      if(c.heat<=0||distance(c.position,start)>16)continue
      aim.copy(c.position)
      aim.y=1.1
      const ray=new T.Ray(start,aim.clone().sub(start).normalize())
      const hit=new T.Vector3()
      if(walls.some(w=>ray.intersectBox(w,hit)&&hit.distanceTo(start)<start.distanceTo(aim)))continue
      monitor.rotation.y=Math.atan2(aim.x-start.x,aim.z-start.z)
      found=true
      break
    }
    jet(start,aim,time,found,true)
    return found?aim:undefined
  }
  return {update,place,spray,monitor}
}
