import {station} from '../data/station'
import * as T from 'three'
import {garage,truckLevels,distance,houses,extent} from '../data/district'
import {roofs} from '../data/config'
import {water} from '../fire/water'
import {fleet} from '../data/world'

export function engine(scene:T.Scene,blocked=(x:number,z:number,r:number)=>false){
  const body=new T.Group()
  scene.add(body)
  const parts=new Map<number,T.MeshStandardMaterial>()
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number){
    if(!parts.has(color))parts.set(color,new T.MeshStandardMaterial({color}))
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),parts.get(color))
    m.position.set(x,y,z)
    body.add(m)
    return m
  }
  const red=0xdf3127,white=0xfff4dc,metal=0x8899a9,dark=0x182a3b,glass=0x236483
  box(0,.66,0,2.4,.4,5.4,dark)
  box(0,1.09,0,2.5,.85,5.1,red)
  box(0,1.94,1.57,2.28,1.05,1.86,glass)
  box(0,2.52,1.56,2.5,.2,2.06,white)
  box(0,2.7,1.96,1.9,.16,.42,red)
  box(0,.63,2.64,2.6,.3,.3,metal)
  box(0,1.13,2.58,1.22,.61,.12,dark)
  box(0,1.87,-1,2.32,.8,2.96,red)
  const rack=box(0,2.37,-1,2.04,.2,2.83,metal)
  const tank=box(0,2.59,-1,1.7,.46,2.62,white)
  const nozzle=box(0,2.96,-.47,.44,.33,1.78,red)
  const jet=water(scene)
  const base=box(0,2.91,-1,.7,.42,.7,dark)
  box(0,.65,-2.72,2.6,.24,.28,metal)
  box(0,1.82,-2.5,1.4,.72,.09,metal)
  for(const s of [-1,1]){
    box(s*.95,1.31,-2.58,.32,.26,.09,0xff9927)
    box(s*.95,1.05,-2.58,.32,.18,.09,white)
    box(s*.49,2.7,1.97,.86,.19,.44,s===1?0x308def:0xff451d)
    box(s*1.04,1.94,-2.49,.1,.91,.13,white)
  }
  for(let i=0;i<4;i++)box(0,1.52+i*.17,-2.56,1.4,.035,.03,dark)
  const tires=new T.CylinderGeometry(.54,.54,.39,16)
  const hubs=new T.CylinderGeometry(.31,.31,.42,16)
  for(const s of [-1,1]){
    box(s*.92,1.19,2.59,.48,.28,.13,white)
    box(s*1.18,1.95,2.43,.12,1,.14,red)
    box(s*1.17,1.84,-1,.09,.7,2.57,metal)
    box(s*1.26,1.36,0,.06,.15,5.09,white)
    box(s*1.23,1.15,-2.54,.14,.4,.13,0xff8a28)
    for(const z of [-1.68,1.68])for(const geo of [tires,hubs]){
      const wheel=new T.Mesh(geo,parts.get(geo===tires?dark:metal))
      wheel.rotation.z=Math.PI/2
      wheel.position.set(s*1.16,.55,z)
      body.add(wheel)
    }
  }
  const shadow=new T.Mesh(new T.PlaneGeometry(2.9,5.9),new T.MeshBasicMaterial({color:0x071831,transparent:true,opacity:.42}))
  shadow.rotation.x=-Math.PI/2
  shadow.position.y=.04
  body.add(shadow)
  const pos=body.position
  let speed=0
  function park(){
    speed=0
    pos.set(garage.x,0,garage.z)
    body.rotation.y=0
  }
  park()
  const clear=(x:number,z:number,r:number)=>!blocked(x,z,r)&&Math.abs(x)<extent-r && Math.abs(z)<extent-r &&
    !houses.some(h=>Math.abs(x-h.x)<h.w/2+r && Math.abs(z-h.z)<h.d/2+r) &&
    !roofs.some((h,i)=>!(i===0&&Math.abs(x-garage.x)+r<station.garageHalf&&z-r>station.back)&&x>h.left-r&&x<h.right+r&&z<h.front+r&&z>h.back-r)
  function exit(){
    speed=0
    for(const a of [Math.PI/2,-Math.PI/2,0,Math.PI]){
      const x=pos.x+Math.sin(body.rotation.y+a)*3.6,z=pos.z+Math.cos(body.rotation.y+a)*3.6
      if(clear(x,z,.6))return new T.Vector3(x,1.75,z)
    }
    return new T.Vector3(0,1.75,7)
  }
  function upgrade(level:number){
    rack.visible=level>=1
    tank.visible=nozzle.visible=base.visible=level>=2
  }
  const start=new T.Vector3(),end=new T.Vector3(),hit=new T.Vector3()
  function suppress(time:number,on:boolean,cells:{heat:number,position:T.Vector3}[],walls:T.Box3[],rangeLimit=fleet.truckRange){
    start.set(0,3.15,-1).applyQuaternion(body.quaternion).add(pos)
    let best=rangeLimit
    if(on&&nozzle.visible)for(const c of cells){
      const range=distance(start,c.position)
      if(c.heat<=0||range>=best)continue
      const ray=new T.Ray(start,c.position.clone().sub(start).normalize())
      if(walls.some(w=>ray.intersectBox(w,hit)&&hit.distanceTo(start)<range))continue
      best=range
      end.copy(c.position).y=1
    }
    jet(start,end,time,best<rangeLimit,true,8)
    if(best<rangeLimit){
      nozzle.rotation.y=Math.atan2(end.x-start.x,end.z-start.z)-body.rotation.y
      return end
    }
  }
  function drive(dt:number,camera:T.PerspectiveCamera,throttle:number,steer:number,level:number,engine=1,torque=1,steering=1){
    const max=truckLevels[level].speed*engine
    speed=T.MathUtils.damp(speed,throttle*max*(throttle<0?.48:1),throttle?fleet.acceleration*torque:5,dt)
    body.rotation.y+=steer*dt*fleet.turn*steering*(speed<-.1?-1:1)
    const dx=Math.sin(body.rotation.y),dz=Math.cos(body.rotation.y)
    const x=pos.x+dx*speed*dt,z=pos.z+dz*speed*dt
    if(clear(x,z,2.86))pos.set(x,0,z)
    else speed=0
    let follow=8
    if(dz>0&&Math.abs(pos.x-garage.x)<station.garageHalf)follow=Math.min(follow,(pos.z-station.back-1)/dz)
    while(follow>2&&!clear(pos.x-dx*follow,pos.z-dz*follow,.4))follow-=.5
    const bayCamera=pos.z-dz*follow<station.front&&Math.abs(pos.x-garage.x)<station.garageHalf
    camera.position.set(pos.x-dx*follow,bayCamera?station.garageView:5.9,pos.z-dz*follow)
    camera.lookAt(pos.x+dx*4,1,pos.z+dz*4)
    return Math.round(Math.abs(speed)*3.6)
  }
  return {pos,drive,park,exit,upgrade,suppress,near:(p:T.Vector3)=>distance(pos,p)<4.4&&p.y<4}
}
