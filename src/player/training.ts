import * as T from 'three'
import {drill as d,roofs} from '../data/config'
import {fireDrill} from '../fire/drill'
import {water} from '../fire/water'
import {equipment} from './equipment'
import type {controller} from './controller'

export function training(scene:T.Scene,camera:T.PerspectiveCamera,input:ReturnType<typeof controller>['input']){
  const fire=fireDrill(scene),spray=water(scene),gear=equipment()
  const ray=new T.Ray(),point=new T.Vector3(),end=new T.Vector3()
  const walls=roofs.map(r=>new T.Box3(new T.Vector3(r.left,0,r.back),new T.Vector3(r.right,r.top,r.front)))
  const floor=new T.Plane(new T.Vector3(0,1,0),0)
  const boxes=[[-6,5],[-5,5],[-6,4],[1,-6]].map(([x,z])=>{
    const group=new T.Group()
    for(const [w,h,l,c] of [[.84,.84,.84,0xcd7739],[.14,.86,.86,0x36445a],[.86,.86,.14,0x36445a]]){
      const part=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshStandardMaterial({color:c}))
      group.add(part)
    }
    scene.add(group)
    return {group,home:new T.Vector3(x,.43,z),bounds:new T.Box3()}
  })
  let held:typeof boxes[number]|undefined
  function reset(){
    held=undefined
    for(const b of boxes){
      b.group.position.copy(b.home)
      b.group.visible=true
      b.bounds.setFromObject(b.group)
    }
    fire.reset()
  }
  reset()
  const hint=document.querySelector('#hint')!,goal=document.querySelector('#goal')!
  const slots=document.querySelectorAll('nav div')
  let swing=0,time=0
  function update(dt:number){
    time+=dt
    if(input.reset)reset()
    ray.origin.copy(camera.position)
    camera.getWorldDirection(ray.direction)
    let distance=d.range
    if(ray.intersectPlane(floor,point))distance=Math.min(distance,ray.origin.distanceTo(point))
    for(const wall of walls){
      if(ray.intersectBox(wall,point))distance=Math.min(distance,ray.origin.distanceTo(point))
    }
    let target:typeof held
    for(const b of boxes){
      if(!b.group.visible||!ray.intersectBox(b.bounds,point))continue
      const dist=point.distanceTo(ray.origin)
      if(dist<distance){distance=dist;target=b}
    }
    if(distance>d.reach)target=undefined
    const slot=input.slot
    if(held && slot!==2)input.slot=2
    const using=input.latched||input.held||input.use
    if(slot===1 && using && swing<=0 && !held){
      swing=d.swingTime
      if(target)target.group.visible=false
    }
    swing=Math.max(0,swing-dt)
    if(input.use && slot===2){
      if(held){
        const drop=ray.direction.clone().setY(0).normalize().multiplyScalar(1.65).add(ray.origin)
        drop.y=.43
        if(Math.abs(drop.x)<19.5 && Math.abs(drop.z)<14.8 && ray.origin.y<3 &&
          !boxes.some(b=>b.group.visible && b.group.position.distanceTo(drop)<1) &&
          !(Math.abs(drop.z-d.z)<1.3 && Math.abs(drop.x-d.x)<4.3)){
          held.group.position.copy(drop)
          held.group.visible=true
          held.bounds.setFromObject(held.group)
          held=undefined
        }
      }else if(target){
        held=target
        held.group.visible=false
      }
    }
    const spraying=using && slot===0 && !held
    const muzzle=gear.pose(input.slot,time,spraying,Math.sin(Math.PI*swing/d.swingTime),!!held,camera.aspect)
    muzzle.applyQuaternion(camera.quaternion).add(camera.position)
    if(spraying)distance=fire.target(ray,distance)
    ray.at(distance,end)
    spray(muzzle,end,time,spraying,distance<d.range)
    const burning=fire.update(dt,time,spraying && distance<d.range?end:null)
    const objective=burning?'FIRE DRILL   /   '+burning+' ACTIVE':'FIRE OUT   /   R TO RESET'
    if(goal.textContent!==objective)goal.textContent=objective
    const prompt=held?'E  ·  Drop in clear yard space':target?'E  ·  Pick up crate   /   Axe to break':
      [input.latched?'F  ·  Stop spray':input.free?'Drag to look  /  F to spray':'Hold click or toggle F to spray','Click to swing','E  ·  Pick up a crate'][input.slot]
    if(hint.textContent!==prompt)hint.textContent=prompt
    slots.forEach((el,i)=>el.classList.toggle('selected',input.slot===i))
    input.reset=input.use=false
  }
  return {update,render:gear.render}
}
