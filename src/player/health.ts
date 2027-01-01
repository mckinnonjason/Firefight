import {hazards,distance} from '../data/district'
import type {Vector3} from 'three'
export function health(){
  let hp=100,quiet=0,grace=0
  function tick(dt:number,pos:Vector3,cells:{position:Vector3,heat:number}[],sheltered=false,armor=1,recover=1){
    grace=Math.max(0,grace-dt)
    const contact=!sheltered&&grace===0&&pos.y<3&&cells.some(c=>c.heat>.04&&distance(pos,c.position)<hazards.radius)
    quiet=contact?0:quiet+dt
    if(contact)hp=Math.max(0,hp-dt*hazards.damage/armor)
    else if(quiet>=hazards.recovery)hp=Math.min(100,hp+dt*hazards.heal*recover)
    const dead=hp<=0
    if(dead){hp=100;grace=hazards.immunity}
    return {hp:Math.ceil(hp),contact:contact&&!dead,dead}
  }
  return tick
}
