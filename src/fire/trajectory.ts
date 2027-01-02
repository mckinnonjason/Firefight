import {Box3,Ray,Vector3} from 'three'
import {stream as cfg} from '../data/blaze'
import {player} from '../data/config'

type Target={position:Vector3,heat:number,flameRadius?:number}
export function trajectory(){
  const points=Array.from({length:cfg.segments+1},()=>new Vector3())
  const ray=new Ray(),temp=new Vector3(),offset=new Vector3()
  return (eye:Ray,muzzle:Vector3,range:number,walls:Box3[],cells:Target[])=>{
    const tail=range*(1-cfg.fallStart)
    const rise=eye.direction.y*tail/player.spawn[1]
    const base=(eye.origin.y+eye.direction.y*range*cfg.fallStart)/player.spawn[1]
    const landing=range*cfg.fallStart+tail*(rise+Math.sqrt(Math.max(0,rise*rise+4*base)))/2
    const max=Math.max(range,Math.min(range*cfg.overshoot,landing+.01))
    const nearby=cells.filter(c=>c.heat>0&&c.position.distanceToSquared(eye.origin)<(max+cfg.flameHeight)**2)
    offset.subVectors(muzzle,eye.origin)
    points[0].copy(muzzle)
    const forward=offset.dot(eye.direction)
    offset.addScaledVector(eye.direction,-forward)
    for(let i=1;i<=cfg.segments;i++){
      const d=i*max/cfg.segments
      const v=points[i],prev=points[i-1]
      // Keep the nozzle offset through the near arc. The rendered and collision paths coincide.
      const blend=Math.max(0,1-d/Math.min(range,cfg.convergence))
      eye.at(d,v).addScaledVector(offset,blend)
      if(forward>0)v.addScaledVector(eye.direction,forward*(1-d/max))
      v.y+=cfg.crest*Math.sin(Math.PI*d/max)
      const fall=Math.max(0,(d/range-cfg.fallStart)/(1-cfg.fallStart))
      v.y-=Math.max(player.spawn[1]*fall*fall,(eye.origin.y+max*eye.direction.y+.00001)*Math.pow(Math.max(0,(d-range*cfg.fallStart)/(max-range*cfg.fallStart)),2))
      ray.origin.copy(prev)
      ray.direction.subVectors(v,prev)
      const length=ray.direction.length()
      ray.direction.normalize()
      let hit=Infinity
      if(v.y<=0&&ray.direction.y<0)hit=-prev.y/ray.direction.y
      for(const box of walls){
        if(ray.intersectBox(box,temp))hit=Math.min(hit,temp.distanceTo(prev))
      }
      for(const c of nearby){
        const p=c.position,radius=c.flameRadius??cfg.flameRadius
        if(Math.abs(p.x-prev.x)>length+radius||Math.abs(p.z-prev.z)>length+radius)continue
        const along=Math.min(length,Math.max(0,(p.x-prev.x)*ray.direction.x+(p.z-prev.z)*ray.direction.z))
        ray.at(along,temp)
        if(temp.y>=p.y-.1&&temp.y<p.y+cfg.flameHeight&&
          (temp.x-p.x)**2+(temp.z-p.z)**2<=radius**2)hit=Math.min(hit,along)
      }
      if(hit<=length){
        ray.at(hit,v)
        return {points:points.slice(0,i+1),hit:true}
      }
    }
    return {points,hit:false}
  }
}
