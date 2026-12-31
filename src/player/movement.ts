import {MathUtils,Vector3} from 'three'
import {climbSpeed,player as p,roofs,yard} from '../data/config'

export function movement(pos:Vector3){
  const eye=p.spawn[1]
  let velocity=0, grounded=true
  const bound=MathUtils.clamp
  const status=document.querySelector<HTMLElement>('#motion')!
  return (delta:Vector3,jump:boolean,dt:number,auto:boolean)=>{
    const feet=pos.y-eye
    let x=bound(pos.x+delta.x,-yard.halfWidth+yard.margin,yard.halfWidth-yard.margin)
    let z=bound(pos.z+delta.z,-yard.halfDepth+yard.margin,yard.halfDepth-yard.margin)
    if(z< -yard.halfDepth+yard.margin)x=Math.max(x,roofs[0].left+.2)
    let ground=0,wall=0
    for(const roof of roofs){
      if(x<roof.left || x>roof.right || z>roof.front+yard.margin)continue
      if(feet>=roof.top-.001){
        if(z<roof.front+yard.margin)ground=Math.max(ground,roof.top)
        if(z<=roof.front)z=Math.max(z,roof.back+yard.margin)
      }else if(z<roof.front+yard.margin){
        wall=roof.top
        if(pos.z>=roof.front+yard.margin-.001)z=roof.front+yard.margin
        else x=pos.x
      }
    }
    // A wall only supports the player while pushing into it.
    if(wall){
      velocity=0
      const next=Math.min(wall,feet+climbSpeed*dt)
      pos.y=eye+next
      grounded=next===wall
      if(grounded){
        const roof=roofs.find(r=>r.top===wall)!
        x=bound(pos.x+delta.x,roof.left+.2,roof.right-.2)
        z=bound(z,roof.back+.5,roof.front-.4)
      }
    }else{
      if(jump && grounded)velocity=p.jumpSpeed
      pos.y=Math.max(eye+ground,pos.y+velocity*dt-p.gravity*dt*dt/2)
      grounded=pos.y===eye+ground
      velocity=grounded?0:velocity-p.gravity*dt
    }
    pos.x=x
    pos.z=z
    const label=wall?'CLIMBING':auto?'AUTO-WALK  ·  Q TO STOP':''
    if(status.textContent!==label)status.textContent=label
  }
}
