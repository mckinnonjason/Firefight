import {MathUtils,Vector3} from 'three'
import {climbSpeed,player as p,roofs} from '../data/config'
import {extent,houses} from '../data/district'

export const buildings=[...roofs,...houses.map(h=>({
  left:h.x-h.w/2,right:h.x+h.w/2,back:h.z-h.d/2,front:h.z+h.d/2,top:h.h+.24
}))]
export function movement(pos:Vector3){
  const eye=p.spawn[1]
  let velocity=0,grounded=true
  const status=document.querySelector<HTMLElement>('#motion')!
  return (delta:Vector3,jump:boolean,dt:number,auto:boolean,truck?:{x:number,z:number},doorClosed=false)=>{
    const feet=pos.y-eye
    let ground=0,wall=0
    for(const axis of ['x','z'] as const){
      const last=pos[axis]
      pos[axis]=MathUtils.clamp(last+delta[axis],-extent+.5,extent-.5)
      const {x,z}=pos
      if(truck && feet<2.8 && Math.hypot(x-truck.x,z-truck.z)<2.2)pos[axis]=last
      for(const b of buildings){
        const pad=.68
        if(x<=b.left-pad||x>=b.right+pad||z<=b.back-pad||z>=b.front+pad)continue
        if(feet>=b.top-.001)continue
        if(b===buildings[roofs.length] && feet<2.1){
          if(doorClosed&&Math.abs(x-44)<1.9&&z>7.45&&z<8.65){
            pos[axis]=last
            continue
          }
          const inside=(axis==='x'?pos.z<8.68:last<8.68) &&
            (axis==='x'?last>37.5&&last<50.5:x>37.5&&x<50.5) && (axis==='z'?last:z)>-1.5
          if(inside){
            if(z< -1.42||x<37.55||x>50.45||(z>7.4&&Math.abs(x-44)>1.4)||
              ((x<40||x>47.9)&&z>-.3&&z<4.35))pos[axis]=last
            continue
          }
          if(z>=7.4&&Math.abs(x-44)<1.4)continue
        }
        if(b===roofs[0] && pos.z> -25.2 && pos.z< -15 && z< -15 && feet<2.1 &&
          Math.abs(axis==='x'?last:pos.x)<2.94 && (Math.abs(x)>=2.94||z<= -25.2)){
          pos[axis]=last
          continue
        }
        if(b===roofs[0] && Math.abs(x)<2.94 && z> -25.2 && feet<2.1){
          if((z< -20.8&&Math.abs(x)<2.42)||(x>2.12&&z< -17&&z> -20))pos[axis]=last
          continue
        }
        pos[axis]=last
        if(delta[axis])wall=Math.max(wall,b.top)
      }
    }
    for(const b of buildings){
      if(feet>=b.top-.001 && pos.x>b.left-.68 && pos.x<b.right+.68 && pos.z>b.back-.68 && pos.z<b.front+.68)
        ground=Math.max(ground,b.top)
    }
    if(wall){
      velocity=0
      pos.y=eye+Math.min(wall,feet+climbSpeed*dt)
      grounded=pos.y===eye+wall
      if(grounded)pos.add(delta)
    }else{
      if(jump && grounded)velocity=p.jumpSpeed
      pos.y=Math.max(eye+ground,pos.y+velocity*dt-p.gravity*dt*dt/2)
      grounded=pos.y===eye+ground
      velocity=grounded?0:velocity-p.gravity*dt
    }
    const label=wall?'CLIMBING':auto?'AUTO-WALK  ·  Q TO STOP':''
    if(status.textContent!==label)status.textContent=label
  }
}
