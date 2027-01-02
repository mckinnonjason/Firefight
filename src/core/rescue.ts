import * as T from 'three'
import {outfit} from './outfit'
import {distance,extent} from '../data/district'
import {civilians} from '../data/world'
import {player} from '../data/config'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function rescue(scene:T.Scene,walls:T.Box3[]=[],s=civilians[0]){
  const person=new T.Group(),arm=new T.Group(),aid=new T.Group()
  scene.add(person,aid)
  person.add(arm)
  const skin=0xb46c42,shirt=s.shirt,trousers=0x234775,hair=0x302337
  function block(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
    const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,1,.055),new T.MeshStandardMaterial({color:c}))
    mesh.position.set(x,y,z)
    g.add(mesh)
    return mesh
  }
  block(person,shirt,0,1,0,.52,.65,.35)
  block(person,skin,0,1.53,0,.4,.46,.39)
  block(person,hair,0,1.73,-.03,.45,.19,.44)
  block(person,hair,0,1.6,-.18,.44,.3,.11)
  for(const sign of [-1,1]){
    block(person,hair,sign*.08,1.55,.198,.044,.058,.025)
    block(person,trousers,sign*.136,.46,0,.22,.66,.26)
    block(person,hair,sign*.14,.11,.05,.24,.19,.37)
  }
  block(person,shirt,.31,1.05,0,.15,.46,.23)
  block(person,skin,.31,.77,0,.14,.24,.17)
  arm.position.set(-.28,1.21,0)
  block(arm,shirt,0,.15,0,.16,.4,.19)
  block(arm,skin,0,.43,0,.145,.29,.17)
  block(person,0xffc948,0,1.27,.15,.48,.09,.1)
  const wave=outfit(person,false,shirt,true)
  const green=new T.MeshBasicMaterial({color:0x55ffbb,side:T.DoubleSide})
  const ring=new T.Mesh(new T.RingGeometry(1.7,2,40),green)
  ring.rotation.x=-Math.PI/2
  aid.add(ring)
  for(const w of [.38,2]){
    const mark=new T.Mesh(new T.BoxGeometry(w,.025,w===2?.38:2),green)
    aid.add(mark)
  }
  aid.position.set(s.rally.x,.07,s.rally.z)
  const beacon=new T.Mesh(new T.OctahedronGeometry(.25),new T.MeshBasicMaterial({color:0xffdd4a}))
  person.add(beacon)
  const feet=new T.Vector3(),velocity=new T.Vector3(),next=new T.Vector3()
  const sight=new T.Line3(),ray=new T.Ray(),hit=new T.Vector3()
  let status:'off'|'waiting'|'carrying'|'airborne'|'safe'='off'
  function reset(call:number){
    status=call===s.index?'waiting':'off'
    feet.set(s.resident.x,s.y,s.resident.z)
  }
  function toss(pos:T.Vector3,yaw:number,pitch:number){
    if(status!=='carrying')return
    status='airborne'
    feet.copy(pos).y-=1.3
    velocity.set(-10.5*Math.sin(yaw),6+4*Math.sin(pitch),-10.5*Math.cos(yaw))
    person.rotation.y=yaw+Math.PI
  }
  function advance(dt:number){
    // Short steps keep the resident from passing through the thin house walls.
    while(dt>0&&status==='airborne'){
      const step=Math.min(dt,1/120)
      dt-=step
      next.copy(feet).addScaledVector(velocity,step)
      next.y-=player.gravity*step*step/2
      velocity.y-=player.gravity*step
      let floor=0
      // Keep landings out of the inaccessible gaps behind the sofa and cabinets.
      const furniture=next.y<4.75&&next.z>-.3&&next.z<4.35&&
        ((next.x>37&&next.x<40)||(next.x>47.9&&next.x<51))
      if(furniture||Math.max(Math.abs(next.x),Math.abs(next.z))>extent-.5){
        next.x=feet.x
        next.z=feet.z
        velocity.x=velocity.z=0
      }
      for(const {min,max} of walls){
        if(next.x<min.x-.32||next.x>max.x+.32||next.z<min.z-.32||next.z>max.z+.32)continue
        if(feet.y>=max.y){
          floor=Math.max(floor,max.y)
        }else if(feet.y+1.8<=min.y+.001){
          if(next.y+1.8>min.y){next.y=min.y-1.8;velocity.y=0}
        }else{
          next.x=feet.x
          next.z=feet.z
          velocity.x=velocity.z=0
        }
      }
      feet.copy(next)
      if(feet.y<=floor){
        feet.y=floor
        status=floor===0&&distance(feet,s.rally)<=2?'safe':'waiting'
      }
    }
  }
  function update(pos:T.Vector3,time:number,onFoot:boolean,dt=0){
    const wasSafe=status==='safe'
    if(status==='airborne')advance(dt)
    if(onFoot&&status==='carrying'&&distance(pos,s.rally)<2&&pos.y<3)status='safe'
    aid.visible=status==='carrying'||status==='airborne'||status==='safe'
    person.visible=status==='waiting'||status==='safe'||status==='airborne'
    if(status==='safe')feet.set(s.rally.x,0,s.rally.z)
    person.position.copy(feet)
    if(status==='airborne')person.rotation.x=T.MathUtils.clamp(velocity.y*.08,-.65,.65)
    else person.rotation.set(0,Math.atan2(pos.x-feet.x,pos.z-feet.z),0)
    arm.rotation.z=.72+.45*Math.sin(time*5)
    wave(time)
    beacon.visible=status==='waiting'
    beacon.position.y=2.29+.1*Math.cos(time*3)
    beacon.rotation.y=time*2
    return !wasSafe&&status==='safe'
  }
  function reachable(pos:T.Vector3){
    if(status!=='waiting'||Math.abs(pos.y-1.75-feet.y)>1.3||distance(pos,feet)>=2.4)return false
    sight.end.copy(feet).y+=1
    sight.start.copy(pos)
    ray.origin.copy(pos)
    sight.delta(ray.direction).normalize()
    return !walls.some(w=>ray.intersectBox(w,hit)&&hit.distanceToSquared(pos)<sight.distanceSq())
  }
  function lift(pos:T.Vector3){
    if(reachable(pos))status='carrying'
  }
  const airborne=()=>status==='airborne'
  const waypoint=()=>status==='waiting'?feet:status==='carrying'||airborne()?s.rally:undefined
  return {site:s,reset,lift,toss,airborne,reachable,update,waypoint,carrying:()=>status==='carrying',safe:()=>status==='safe'}
}
