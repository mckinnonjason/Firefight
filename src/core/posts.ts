import * as T from 'three'
import {water} from '../fire/water'
import {pedestrian} from './people'
import {posts} from '../data/world'
import {calls,distance} from '../data/district'
import type {Career} from '../meta/backup'
import {factor} from '../meta/economy'

export type Stream={position:T.Vector3,power:number,radius:number}
export function stationPost(scene:T.Scene,i:number,s:Career,site=calls[i]){
  const data=s.world.local[i],sign=posts.sites[i]
  const helper=pedestrian(scene,true),officer=pedestrian(scene,false,0x2147a3)
  const tank=new T.Group()
  const cylinder=(radius:number,height:number,y:number,color:number)=>{
    const mesh=new T.Mesh(new T.CylinderGeometry(radius,radius,height,16),new T.MeshStandardMaterial({color}))
    mesh.position.y=y
    tank.add(mesh)
  }
  cylinder(.8,2,1,0x258ccc)
  cylinder(.85,.18,2,0xd0edff)
  cylinder(.84,.15,.25,0x203852)
  cylinder(.84,.14,1.55,0x83deff)
  scene.add(tank)
  const start=new T.Vector3(site.x-posts.lateral,1.05,site.z+sign*posts.offset)
  const stream:Stream={position:new T.Vector3(),power:0,radius:0}
  helper.body.position.copy(start).y=0
  tank.position.copy(helper.body.position).x-=posts.tankOffset
  const spray=water(scene)
  return (time:number,cells:{position:T.Vector3,heat:number,inside:boolean}[])=>{
    start.set(site.x-posts.lateral,1.05,site.z+sign*posts.offset)
    helper.body.position.copy(start).y=0
    tank.position.copy(helper.body.position).x-=posts.tankOffset
    const onDuty=data.police>0&&!s.world.victory&&data.rest===0
    officer.body.visible=onDuty
    if(onDuty){
      const path=data.clear?Math.min(1,data.timer/posts.patrolApproach):1
      officer.body.position.set(site.x+posts.patrolOffset*path,0,site.z+posts.patrolOffset*sign*path)
      officer.body.lookAt(site.x,0,site.z)
      officer.step(path<1?time:0)
    }
    helper.body.visible=data.crew>0
    tank.visible=data.tank>0
    tank.scale.y=1+data.tank*posts.waterLevel
    let range=Infinity
    // A street crew can only reach exterior fuel. Interiors are a player objective.
    if(data.crew&&!data.clear)for(const c of cells){
      if(c.inside||c.heat<=0)continue
      const d=distance(c.position,start)
      if(d<range){range=d;stream.position.copy(c.position).y=1}
    }
    const active=Number.isFinite(range)
    spray(start,stream.position,time,active,active)
    if(!active)return
    helper.body.rotation.y=Math.atan2(stream.position.x-start.x,stream.position.z-start.z)
    stream.power=posts.pressure*(1+(data.crew-1)*posts.bonus)*(1+posts.tankFlow*data.tank)*factor(s,'training')*factor(s,'mains')
    stream.radius=posts.width+posts.tankWidth*data.tank
    return stream
  }
}
