import {PerspectiveCamera,Vector3} from 'three'
import {player as p} from '../data/config'
import {movement} from './movement'
import {lookInput} from './look'

export function controller(camera:PerspectiveCamera,canvas:HTMLCanvasElement){
  const menu=document.querySelector('main')!
  const button=document.querySelector('button')!
  const hud=document.querySelector<HTMLElement>('#hud')!
  const message=document.querySelector('p')!
  const keys=new Set<string>()
  let jump=false,auto=false,firstEntry=true
  const input={slot:0,latched:false,held:false,use:false,reset:false,free:false}
  const trackpad=document.querySelector<HTMLInputElement>('#trackpad')!
  const active=()=>input.free||document.pointerLockElement===canvas
  let drag: {x:number,y:number,moved:boolean}|undefined
  const error=()=>message.textContent='Allow mouse control in your browser, then click again.'
  button.onclick=async()=>{
    if(trackpad.checked){
      input.free=true
      syncMenu()
      return
    }
    try{await canvas.requestPointerLock()}catch{error()}
  }
  document.addEventListener('pointerlockerror',error)
  document.addEventListener('pointerlockchange',syncMenu)
  function syncMenu(){
    drag=undefined
    menu.hidden=active()
    hud.hidden=!active()
    message.textContent=''
    keys.clear()
    auto=jump=input.latched=input.held=input.use=input.reset=false
    if(!active()){
      button.querySelector('span')!.textContent='RESUME'
      document.querySelector('h1')!.textContent='PAUSED'
    }else{
      if(firstEntry)camera.rotation.x=p.aimPitch
      firstEntry=false
      button.blur()
    }
  }
  function pause(){
    if(input.free){
      input.free=false
      syncMenu()
    }else if(active())document.exitPointerLock()
  }
  window.addEventListener('blur',pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  function equip(slot:number){
    input.latched=input.held=input.use=false
    input.slot=slot
  }
  window.addEventListener('keydown',e=>{
    if(!active())return
    if(e.code==='Escape')return pause()
    if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
    if(e.repeat)return
    if(e.code==='Space')jump=true
    if(e.code==='KeyQ')auto=!auto
    if(e.code==='KeyW'||e.code==='KeyS')auto=false
    if(e.code==='KeyR'){input.reset=true;input.latched=false}
    if(e.code==='KeyF' && input.slot===0)input.latched=!input.latched
    if(e.code==='KeyE'){equip(2);input.use=true}
    if(/^Digit[123]$/.test(e.code))equip(Number(e.code.slice(-1))-1)
    keys.add(e.code)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('mousedown',e=>{
    if(active() && e.button===0){
      if(input.free){
        drag={x:e.clientX,y:e.clientY,moved:false}
        return
      }
      input.latched=false
      input.held=input.use=true
    }
  })
  window.addEventListener('mousemove',e=>{
    if(!drag)return
    if(!(e.buttons&1)){drag=undefined;return}
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true
  })
  window.addEventListener('mouseup',e=>{
    if(e.button!==0)return
    input.held=false
    if(input.free && drag && !drag.moved){
      if(input.slot===0)input.latched=!input.latched
      else input.use=true
    }
    drag=undefined
  })
  camera.position.set(...p.spawn)
  camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
  const look=lookInput(camera,active,()=>input.free)
  const walk=movement(camera.position)
  const direction=new Vector3(),up=new Vector3(0,1,0)
  const down=(code:string)=>Number(keys.has(code))
  function update(dt:number){
    if(!active())return false
    const turn=p.keyboardLookSpeed*dt
    look((down('ArrowRight')-down('ArrowLeft'))*turn,(down('ArrowDown')-down('ArrowUp'))*turn)
    direction.set(down('KeyD')-down('KeyA'),0,down('KeyS')-Number(auto||keys.has('KeyW')))
    direction.normalize().applyAxisAngle(up,camera.rotation.y)
    const speed=down('ShiftLeft')||down('ShiftRight')?p.jog:p.walk
    walk(direction.multiplyScalar(speed*dt),jump,dt,auto)
    jump=false
    return true
  }
  return {input,update}
}
