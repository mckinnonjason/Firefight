import {MathUtils,PerspectiveCamera,Vector3} from 'three'
import {player as p,yard} from '../data/config'

export function controller(camera:PerspectiveCamera, canvas:HTMLCanvasElement){
  const menu=document.querySelector('main')!
  const button=document.querySelector('button')!
  const hud=document.querySelector<HTMLElement>('#hud')!
  const message=document.querySelector('p')!
  const keys=new Set<string>()
  const floor=p.spawn[1]
  let verticalSpeed=0
  let jump=false
  const active=()=>document.pointerLockElement===canvas
  const error=()=>message.textContent='Allow mouse control in your browser, then click again.'
  button.onclick=async()=>{
    try{
      await canvas.requestPointerLock({unadjustedMovement:true})
    }catch(e){
      if(!(e instanceof DOMException && e.name==='NotSupportedError'))return void error()
      try{await canvas.requestPointerLock()}catch{error()}
    }
  }
  document.addEventListener('pointerlockerror',error)
  document.addEventListener('pointerlockchange',()=>{
    menu.hidden=active()
    hud.hidden=!active()
    message.textContent=''
    keys.clear()
    jump=false
    if(!active()){
      button.querySelector('span')!.textContent='RESUME'
      document.querySelector('h1')!.textContent='PAUSED'
    }
  })
  window.addEventListener('blur',()=>{if(active())document.exitPointerLock()})
  window.addEventListener('keydown',e=>{
    if(!active())return
    if(e.code==='Space'){
      e.preventDefault()
      if(!e.repeat && camera.position.y===floor)jump=true
    }
    if(e.code.startsWith('Arrow'))e.preventDefault()
    keys.add(e.code)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  camera.position.set(...p.spawn)
  camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
  function look(dx:number,dy:number){
    camera.rotation.y-=dx
    camera.rotation.x=MathUtils.clamp(camera.rotation.x-dy,-p.pitchLimit,p.pitchLimit)
  }
  // Capture relative motion independently of movement keys and HUD focus.
  function mouseLook(e:MouseEvent){
    if(!active())return
    look(e.movementX*p.sensitivity,e.movementY*p.sensitivity)
  }
  window.addEventListener('mousemove',mouseLook,true)
  const direction=new Vector3(),up=new Vector3(0,1,0)
  const down=(code:string)=>Number(keys.has(code))
  const bound=(v:number,max:number)=>MathUtils.clamp(v,yard.margin-max,max-yard.margin)
  return (dt:number)=>{
    if(!active())return false
    const turn=p.keyboardLookSpeed*dt
    look((down('ArrowRight')-down('ArrowLeft'))*turn,(down('ArrowDown')-down('ArrowUp'))*turn)
    direction.set(down('KeyD')-down('KeyA'),0,down('KeyS')-down('KeyW'))
    direction.normalize().applyAxisAngle(up,camera.rotation.y)
    const speed=down('ShiftLeft')||down('ShiftRight')?p.jog:p.walk
    const pos=camera.position.addScaledVector(direction,speed*dt)
    if(jump){
      verticalSpeed=p.jumpSpeed
      jump=false
    }
    pos.y=Math.max(floor,pos.y+verticalSpeed*dt-p.gravity*dt*dt/2)
    verticalSpeed=pos.y===floor?0:verticalSpeed-p.gravity*dt
    pos.x=bound(pos.x,yard.halfWidth)
    pos.z=bound(pos.z,yard.halfDepth)
    return true
  }
}
