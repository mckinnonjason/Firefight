import * as T from 'three'
import {hydrants,hose,distance} from '../data/district'
import {water} from '../fire/water'
import {pedestrian} from './people'

export function supply(scene:T.Scene,truck:T.Vector3){
  const helper=pedestrian(scene,true)
  helper.body.visible=false
  const line=new T.InstancedMesh(new T.CylinderGeometry(.084,.084,1,8),new T.MeshStandardMaterial({color:0xffbd27}),24)
  line.frustumCulled=false
  line.visible=false
  scene.add(line)
  const jet=water(scene),start=new T.Vector3(),end=new T.Vector3(),hit=new T.Vector3()
  const anchor=new T.Vector3(),port=new T.Vector3(),up=new T.Vector3(0,1,0)
  const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),obj=new T.Object3D()
  let pulling=false,connected=false
  let reach=hose.reach,attack=hose.attack
  function tune(lineScale:number,nozzle:number){
    reach=hose.reach*lineScale
    attack=hose.attack*nozzle
  }
  function release(){
    connected=pulling=false
    helper.body.visible=line.visible=false
    jet(start,end,0,false,false)
  }
  const closest=(pos:T.Vector3)=>hydrants.reduce((p,h)=>distance(pos,h)<distance(pos,p)?h:p)
  function action(pos:T.Vector3,nearTruck:boolean){
    const hydrant=closest(pos)
    if(connected){
      if(!nearTruck&&distance(pos,anchor)>hose.attach)return 'Return to the truck or hydrant to disconnect'
      release()
      return 'Supply disconnected'
    }
    if(!pulling){
      if(!nearTruck)return 'H  ·  Take a line at the truck first'
      pulling=true
      port.copy(truck)
      return 'Walk to a blue hydrant on the map  ·  H connect'
    }
    if(distance(pos,hydrant)<=hose.attach&&distance(hydrant,truck)<=reach&&pos.y<3){
      connected=true
      pulling=false
      anchor.set(hydrant.x,.7,hydrant.z)
      return 'Hydrant connected  /  Firefighter on duty'
    }
    if(nearTruck){release();return 'Supply hose returned'}
    return 'Move closer to a hydrant within '+Math.round(reach)+' m of the truck'
  }
  function update(time:number,pos:T.Vector3,cells:{heat:number,position:T.Vector3}[],walls:T.Box3[]){
    if(!pulling&&!connected)return
    if(distance(truck,port)>.2||(pulling&&distance(truck,pos)>reach)){
      release()
      return
    }
    start.copy(port).y=.68
    if(pulling)anchor.copy(pos).y-=.65
    a.copy(start)
    for(let i=0;i<24;i++){
      const t=(i+1)/24
      b.lerpVectors(start,anchor,t)
      b.y=.12+(.56*Math.pow(1-t,18))+(anchor.y-.12)*Math.pow(t,18)
      v.subVectors(b,a)
      obj.position.lerpVectors(a,b,.5)
      obj.scale.y=v.length()+.035
      obj.quaternion.setFromUnitVectors(up,v.normalize())
      obj.updateMatrix()
      line.setMatrixAt(i,obj.matrix)
      a.copy(b)
    }
    line.instanceMatrix.needsUpdate=line.visible=true
    if(!connected)return
    helper.body.visible=true
    helper.body.position.set(anchor.x+Math.sign(anchor.x)*1.1,0,anchor.z)
    start.copy(helper.body.position).y=1.04
    let best=attack
    for(const c of cells){
      const range=distance(c.position,start)
      if(c.heat<=0||range>=best)continue
      const direction=c.position.clone().setY(1).sub(start).normalize()
      const ray=new T.Ray(start,direction)
      if(walls.some(w=>ray.intersectBox(w,hit)&&hit.distanceTo(start)<range))continue
      best=range
      end.copy(c.position).y=1
    }
    const firing=best<attack
    if(firing)helper.body.rotation.y=Math.atan2(end.x-start.x,end.z-start.z)
    jet(start,end,time,firing,true)
    if(firing)return end
  }
  function hint(pos:T.Vector3,nearTruck:boolean){
    if(connected)return nearTruck||distance(pos,anchor)<hose.attach?'H · Disconnect crew':'Crew on duty'
    if(pulling)return 'H · Connect hydrant  /  '+Math.round(distance(pos,closest(pos)))+' m away  /  '+Math.ceil(reach-distance(pos,truck))+' m line left'
    return nearTruck?'H · Pull supply hose':''
  }
  return {action,release,update,hint,tune,pulling:()=>pulling,connected:()=>connected}
}
