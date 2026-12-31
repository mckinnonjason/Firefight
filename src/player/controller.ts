import {MathUtils,PerspectiveCamera,Vector3} from 'three'
import {player as p,yard} from '../data/config'

export function controller(camera:PerspectiveCamera, canvas:HTMLCanvasElement){
  const menu=document.querySelector('main')!
  const button=document.querySelector('button')!
  const hud=document.querySelector<HTMLElement>('#hud')!
  const message=document.querySelector('p')!
  const keys=new Set<string>()
  const active=()=>document.pointerLockElement===canvas
  const error=()=>message.textContent='Allow mouse control in your browser, then click again.'
  button.onclick=async()=>{
    try{await canvas.requestPointerLock()}catch{error()}
  }
  document.addEventListener('pointerlockerror',error)
  document.addEventListener('pointerlockchange',()=>{
    menu.hidden=active()
    hud.hidden=!active()
    message.textContent=''
    keys.clear()
    if(!active()){
      button.querySelector('span')!.textContent='RESUME'
      document.querySelector('h1')!.textContent='PAUSED'
    }
  })
  window.addEventListener('blur',()=>{if(active())document.exitPointerLock()})
  window.addEventListener('keydown',e=>{if(active())keys.add(e.code)})
  window.addEventListener('keyup',e=>keys.delete(e.code))
  camera.position.set(...p.spawn)
  camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
  document.addEventListener('mousemove',e=>{
    if(!active())return
    camera.rotation.y-=e.movementX*p.sensitivity
    camera.rotation.x=MathUtils.clamp(camera.rotation.x-e.movementY*p.sensitivity,-p.pitchLimit,p.pitchLimit)
  })
  const direction=new Vector3(),up=new Vector3(0,1,0)
  const down=(code:string)=>Number(keys.has(code))
  const bound=(v:number,max:number)=>MathUtils.clamp(v,yard.margin-max,max-yard.margin)
  return (dt:number)=>{
    if(!active())return false
    direction.set(down('KeyD')-down('KeyA'),0,down('KeyS')-down('KeyW'))
    direction.normalize().applyAxisAngle(up,camera.rotation.y)
    const speed=down('ShiftLeft')||down('ShiftRight')?p.jog:p.walk
    const pos=camera.position.addScaledVector(direction,speed*dt)
    pos.x=bound(pos.x,yard.halfWidth)
    pos.z=bound(pos.z,yard.halfDepth)
    return true
  }
}
