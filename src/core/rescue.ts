import * as T from 'three'
import {distance,rescueSite as s} from '../data/district'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function rescue(scene:T.Scene){
  const person=new T.Group(),arm=new T.Group(),aid=new T.Group()
  scene.add(person,aid)
  person.add(arm)
  const skin=0xb46c42,shirt=0x12b0ab,trousers=0x234775,hair=0x302337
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
  let status:'off'|'waiting'|'carrying'|'safe'='off'
  function reset(call:number){
    status=call===s.index?'waiting':'off'
  }
  function update(pos:T.Vector3,time:number,onFoot:boolean){
    aid.visible=status==='carrying'||status==='safe'
    if(onFoot&&status==='carrying'&&distance(pos,s.rally)<2&&pos.y<3){
      status='safe'
      return true
    }
    person.visible=status==='waiting'||status==='safe'
    const place=status==='safe'?s.rally:s.resident
    person.position.set(place.x,0,place.z)
    person.rotation.y=Math.atan2(pos.x-place.x,pos.z-place.z)
    arm.rotation.z=.72+.45*Math.sin(time*5)
    beacon.visible=status==='waiting'
    beacon.position.y=2.29+.1*Math.cos(time*3)
    beacon.rotation.y=time*2
    return false
  }
  const reachable=(pos:T.Vector3)=>status==='waiting'&&pos.y<3&&distance(pos,s.resident)<2.4
  function lift(pos:T.Vector3){
    if(reachable(pos))status='carrying'
  }
  const waypoint=()=>status==='waiting'?s.resident:status==='carrying'?s.rally:undefined
  return {reset,lift,reachable,update,waypoint,carrying:()=>status==='carrying',safe:()=>status==='safe'}
}
