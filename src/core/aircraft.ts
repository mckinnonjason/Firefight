import {timber} from '../data/forest'
import * as T from 'three'
import {aircraft,extent,helipad,distance} from '../data/district'
import {buildings} from '../player/movement'
import {fleet} from '../data/world'

export function helicopter(scene:T.Scene,blocked=(x:number,z:number,r:number)=>false){
  const body=new T.Group(),rotor=new T.Group()
  body.add(rotor)
  scene.add(body)
  const red=0xe44121,dark=0x253447,glass=0x2c6683,white=0xfff2cb
  function box(parent:T.Group,x:number,y:number,z:number,w:number,h:number,d:number,color:number){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  const pad=new T.Group()
  pad.position.set(helipad.x,helipad.y,helipad.z)
  scene.add(pad)
  box(pad,0,0,0,14,.05,11,0x4c5b67)
  const ring=new T.Mesh(new T.RingGeometry(4.7,5,48),new T.MeshBasicMaterial({color:0xffdc58}))
  ring.rotation.x=-Math.PI/2
  ring.position.y=.04
  pad.add(ring)
  box(pad,0,.04,0,4,.02,.86,white)
  for(const s of [-1,1]){
    box(pad,s*2,.04,0,.8,.02,6,white)
    box(body,s,0.22,0,.14,.19,4.4,dark)
    box(body,s,.54,0,.12,.66,.2,dark)
  }
  const shell=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshStandardMaterial({color:red}))
  shell.position.y=1.72
  shell.scale.set(1.35,1.17,2.42)
  body.add(shell)
  const cockpit=new T.Mesh(shell.geometry,new T.MeshStandardMaterial({color:glass}))
  cockpit.position.set(0,1.96,1.07)
  cockpit.scale.set(1.26,1.03,1.53)
  body.add(cockpit)
  box(body,0,1.95,-3.4,.5,.52,4.8,red)
  box(body,0,2.37,-5.65,.22,1.62,.86,white)
  box(body,0,2.04,-5.25,2.5,.12,.65,red)
  box(body,0,2.91,0,1.24,.5,2.37,white)
  box(body,0,3.3,0,.24,.65,.24,dark)
  box(rotor,0,3.67,0,11,.11,.32,dark)
  box(rotor,0,3.67,0,.32,.11,11,dark)
  const tank=box(body,0,.75,0,1.76,.72,2.5,0xffbc27)
  const pos=body.position
  let cooldown=0,spool=0
  const drops=new T.InstancedMesh(new T.IcosahedronGeometry(.22,0),new T.MeshBasicMaterial({color:0xb3edff,transparent:true,opacity:.82}),90)
  drops.frustumCulled=false
  drops.visible=false
  scene.add(drops)
  const release=new T.Vector3(),matrix=new T.Matrix4()
  const reticle=new T.Mesh(new T.RingGeometry(.94,1,48),new T.MeshBasicMaterial({
    color:0x75faff,transparent:true,opacity:.94,side:T.DoubleSide,depthTest:false
  }))
  reticle.rotation.x=-Math.PI/2
  reticle.renderOrder=3
  scene.add(reticle)
  let falling=0
  const velocity=new T.Vector3(),desired=new T.Vector3()
  function park(){
    pos.set(helipad.x,helipad.y,helipad.z)
    falling=cooldown=0
    velocity.set(0,0,0)
    body.rotation.y=Math.PI/2
  }
  park()
  function update(dt:number,level:number,flying:boolean,bucket=1){
    body.visible=level>0
    tank.visible=level===2
    spool=T.MathUtils.damp(spool,flying?15:0,3,dt)
    rotor.rotation.y+=dt*spool
    cooldown=Math.max(0,cooldown-dt)
    reticle.visible=flying&&pos.y>2
    reticle.position.set(pos.x,.12,pos.z)
    reticle.scale.setScalar(aircraft[level].radius*bucket)
    reticle.material.color.setHex(cooldown?0xffac42:0x75faff)
    drops.visible=falling>0
    if(falling>0){
      falling=Math.max(0,falling-dt)
      const t=1-falling/.85
      for(let i=0;i<90;i++){
        const r=(i%10)*.1*aircraft[level].radius*bucket*t
        matrix.makeTranslation(release.x+r*Math.cos(i*2.4),release.y*(1-t*t)+Math.sin(i)*.4,release.z+r*Math.sin(i*2.4))
        drops.setMatrixAt(i,matrix)
      }
      drops.instanceMatrix.needsUpdate=true
      if(falling===0)return release.clone().setY(.2)
    }
  }

  const overPad=(x:number,z:number)=>Math.hypot(x-helipad.x,z-helipad.z)<=4.7
  const landed=()=>pos.y<=.05||overPad(pos.x,pos.z)&&pos.y<=helipad.y+.05
  function enter(camera:T.PerspectiveCamera){
    camera.rotation.set(-.54,body.rotation.y-Math.PI,0,'YXZ')
    velocity.set(0,0,0)
  }
  function fly(camera:T.PerspectiveCamera,dt:number,level:number,forward:number,left:number,vertical:number,drop:boolean,rotor=1,lift=1,refill=1){
    const yaw=camera.rotation.y
    const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
    desired.set(dx*forward+dz*left,0,dz*forward-dx*left).normalize().multiplyScalar(aircraft[level].speed*rotor)
    velocity.lerp(desired,1-Math.exp(-6*dt))
    if(landed())velocity.set(0,0,0)
    if(desired.lengthSq()>0){
      const angle=Math.atan2(desired.x,desired.z)-body.rotation.y
      body.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-5*dt))
    }
    const x=T.MathUtils.clamp(pos.x+velocity.x*dt,6-extent,extent-6)
    const z=T.MathUtils.clamp(pos.z+velocity.z*dt,6-extent,extent-6)
    const floor=(x:number,z:number)=>overPad(x,z)?helipad.y:Math.max(blocked(x,z,timber.airClearance)?timber.height:0,...buildings.map(b=>x>b.left-4&&x<b.right+4&&z>b.back-4&&z<b.front+4?b.top+2:0))
    if(pos.y>1 && pos.y>=floor(x,z))pos.set(x,pos.y,z)
    pos.y=T.MathUtils.clamp(pos.y+vertical*dt*fleet.climb*lift,floor(pos.x,pos.z),36)
    const follow=13+pos.y*.46
    camera.rotation.x=T.MathUtils.clamp(camera.rotation.x,-1.46,Math.asin(Math.min(.86,(pos.y+1)/follow)))
    camera.getWorldDirection(desired)
    camera.position.copy(pos).addScaledVector(desired,-follow)
    camera.position.y+=2
    if(drop && !cooldown && pos.y>2){
      release.copy(pos)
      falling=.85
      cooldown=fleet.refill/refill
    }
    return Math.round(pos.y)+' m  /  Space rise · Shift land · F '+(cooldown?cooldown.toFixed(1)+'s':'drop')+' · E exit when landed'
  }
  return {pos,landed,park,fly,enter,update,near:(p:T.Vector3)=>body.visible&&distance(p,pos)<4.7&&Math.abs(p.y-pos.y-1.75)<2}
}
