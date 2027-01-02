import {MathUtils,Vector3} from 'three'
import {climbSpeed,player as p} from '../data/config'
import {extent} from '../data/district'
import {motion as m,wallBoxes,sealedBoxes} from '../data/movement'
export {buildings} from '../data/movement'

const eye=p.spawn[1],limit=extent-m.edge
function overlaps(b:typeof wallBoxes[number],x:number,z:number){
  return x>b.left-m.radius&&x<b.right+m.radius&&z>b.back-m.radius&&z<b.front+m.radius
}

export function movement(pos:Vector3){
  const velocity=new Vector3(),target=new Vector3(),change=new Vector3(),travel=new Vector3()
  const status=document.querySelector<HTMLElement>('#motion')!
  let vertical=0,grace=0,buffer=0,brakeSpeed=p.walk
  let fov=0,dipTime=m.dipDuration
  const feedback={fov:0,dip:0}
  return (delta:Vector3,jump:boolean,dt:number,auto:boolean,truck?:{x:number,z:number},doorClosed=false,trees:typeof wallBoxes=[])=>{
    if(dt<=0)return feedback
    const boxes=(doorClosed?sealedBoxes:wallBoxes).concat(trees)
    target.copy(delta).divideScalar(dt)
    const speed=target.length()
    if(speed)brakeSpeed=speed
    if(jump)buffer=m.buffer
    const steps=Math.ceil(dt/m.maxStepTime),h=dt/steps
    let climbing=false
    for(let i=0;i<steps;i++){
      let feet=pos.y-eye,ground=0,ceiling=Infinity
      for(const b of boxes)if(overlaps(b,pos.x,pos.z)){
        if(b.top<=feet+m.epsilon)ground=Math.max(ground,b.top)
        if(b.bottom>=feet+m.height)ceiling=Math.min(ceiling,b.bottom)
      }
      const grounded=feet<=ground+m.epsilon&&vertical<=0
      grace=grounded?m.coyote:Math.max(0,grace-h)
      if(buffer>0&&grace>0){
        vertical=p.jumpSpeed
        grace=buffer=0
      }
      buffer=Math.max(0,buffer-h)
      const rate=speed?speed/m.accelerationTime:brakeSpeed/m.stopTime
      const control=grounded?1:speed?m.airControl:m.airBrake
      change.subVectors(target,velocity)
      const maxChange=rate*control*h
      if(!speed)change.clampLength(0,maxChange)
      else for(const axis of ['x','z'] as const){
        const accelerating=target[axis]*change[axis]>0&&target[axis]*velocity[axis]>=0
        const amount=accelerating?maxChange*Math.abs(target[axis])/speed:maxChange
        change[axis]=MathUtils.clamp(change[axis],-amount,amount)
      }
      travel.copy(velocity).addScaledVector(change,.5).multiplyScalar(h)
      velocity.add(change)

      // Resolve the two axes independently so blocked movement retains its tangent.
      let climbTop=0
      for(const axis of ['x','z'] as const){
        if(!travel[axis])continue
        const last=pos[axis]
        pos[axis]=MathUtils.clamp(last+travel[axis],-limit,limit)
        let step=feet,blocked=false,contact=pos[axis]
        if(truck&&feet<m.truckHeight&&Math.hypot(pos.x-truck.x,pos.z-truck.z)<m.truckRadius){
          blocked=true
          contact=last
        }
        for(const b of boxes){
          if(!overlaps(b,pos.x,pos.z)||feet>=b.top-m.epsilon||feet+m.height<=b.bottom)continue
          if(grounded&&vertical<=0&&b.top-feet<=m.stepHeight){
            step=Math.max(step,b.top)
            continue
          }
          blocked=true
          const low=(axis==='x'?b.left:b.back)-m.radius
          const high=(axis==='x'?b.right:b.front)+m.radius
          if(last<=low)contact=Math.min(contact,low)
          else if(last>=high)contact=Math.max(contact,high)
          else contact=last
          if(b.climb&&ceiling===Infinity&&target[axis]*travel[axis]>0&&Math.abs(target[axis])>=speed*m.climbAlignment)
            climbTop=Math.max(climbTop,b.top)
        }
        if(blocked){
          pos[axis]=contact
          velocity[axis]=0
        }else feet=step
      }
      ground=0
      ceiling=Infinity
      for(const b of boxes)if(overlaps(b,pos.x,pos.z)){
        if(b.top<=feet+m.epsilon)ground=Math.max(ground,b.top)
        if(b.bottom>=feet+m.height)ceiling=Math.min(ceiling,b.bottom)
      }
      dipTime+=h
      climbing=climbTop>feet
      if(climbing){
        feet=Math.min(climbTop,feet+climbSpeed*h)
        vertical=0
      }else{
        feet+=vertical*h-p.gravity*h*h/2
        vertical-=p.gravity*h
        if(feet+m.height>ceiling){feet=ceiling-m.height;vertical=0}
        if(feet<=ground){
          if(vertical<=-m.minImpact)dipTime=0
          feet=ground
          vertical=0
        }
      }
      pos.y=feet+eye
      const run=MathUtils.clamp((velocity.length()-p.walk)/(p.jog-p.walk),0,1)
      fov=MathUtils.damp(fov,m.runFov*run,m.fovResponse,h)
    }
    const label=climbing?'CLIMBING':auto?'AUTO-WALK  ·  Q TO STOP':''
    if(status.textContent!==label)status.textContent=label
    feedback.fov=fov
    feedback.dip=dipTime<m.dipDuration?m.landingDip*Math.sin(Math.PI*dipTime/m.dipDuration):0
    return feedback
  }
}
