import type {wallBoxes} from '../data/movement'
import {plaza} from '../data/world'
import {PerspectiveCamera,Vector3} from 'three'
import {player as p} from '../data/config'
import {motion} from '../data/movement'
import {movement} from './movement'
import {lookInput} from './look'

export function controller(camera:PerspectiveCamera,canvas:HTMLCanvasElement){
  const menu=document.querySelector('main')!
  const button=document.querySelector('button')!
  const hud=document.querySelector<HTMLElement>('#hud')!
  const message=document.querySelector('p')!
  const keys=new Set<string>()
  let jump=false,auto=false,firstEntry=true
  const input={
    next:false,map:false,shop:false,feed:false,driving:false,interact:false,
    lesson:false,worldOpen:true,towerOpen:true,quick:false,cinematic:false,onPause:()=>{},trunks:[] as typeof wallBoxes,choice:0,throttle:0,steer:0,truck:{x:9,z:6},slot:0,latched:false,held:false,
    use:false,reset:false,free:false,build:false,place:false,remove:false,
    flying:false,vertical:0,drop:false,ignite:false,carrying:false,
    doorClosed:false,hose:false,respawn:false,runFov:0,landingDip:0,runScale:1,
    summary:false,goals:false,tabStep:0,closeShop,command:false,visit:-1,townX:0,townZ:8,office:'' as ''|'crew'|'police'
  }
  const trackpad=document.querySelector<HTMLInputElement>('#trackpad')!
  const effects=document.querySelector<HTMLInputElement>('#motionEffects')!
  try{trackpad.checked=localStorage.getItem('firehouse.trackpad')==='true'}catch{}
  trackpad.onchange=()=>{
    try{localStorage.setItem('firehouse.trackpad',String(trackpad.checked))}catch{}
  }
  const active=()=>input.shop||input.free||document.pointerLockElement===canvas
  function closeShop(){
    input.shop=input.command=false
    input.office=''
    document.querySelector<HTMLElement>('#panel')!.hidden=true
    if(!input.free&&document.pointerLockElement!==canvas){
      canvas.requestPointerLock()?.catch(()=>syncMenu())
    }
  }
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
  document.addEventListener('pointerlockchange',()=>{if(!input.shop)syncMenu()})
  function syncMenu(){
    drag=undefined
    input.map=input.shop=input.feed=input.interact=false
    input.summary=input.goals=input.command=false
    input.office=''
    input.build=input.place=input.remove=input.drop=input.next=input.ignite=input.hose=false
    input.choice=0
    document.querySelector<HTMLElement>('#panel')!.hidden=true
    menu.hidden=active()
    hud.hidden=!active()
    message.textContent=''
    keys.clear()
    auto=jump=input.latched=input.held=input.use=input.reset=false
    if(!active()){
      if(!firstEntry)input.onPause()
      document.querySelector<HTMLElement>('#returnMenu')!.hidden=false
      button.querySelector('span')!.textContent='RESUME'
      document.querySelector('h1')!.textContent='PAUSED'
    }else{
      document.querySelector<HTMLDetailsElement>('#backup')!.open=false
      document.querySelector<HTMLDetailsElement>('#preferences')!.open=false
      if(firstEntry)camera.rotation.x=p.aimPitch
      firstEntry=false
      document.querySelector<HTMLSelectElement>("#mode")!.hidden=true
      button.blur()
    }
  }
  function pause(){
    if(input.shop){input.shop=input.free=false;syncMenu();return}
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
    if(input.cinematic)return
    if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
    if(e.repeat)return
    if(input.summary){
      if(e.code==='KeyG')input.summary=input.goals=false
      return
    }
    if(input.visit>=0&&!input.shop){
      if(e.code==='KeyJ'){input.visit=-1;keys.clear();input.interact=false}
      else if(e.code==='KeyE'){input.interact=true;keys.clear()}
      else keys.add(e.code)
      return
    }
    if(e.code==='KeyM' && !input.shop && !input.feed){
      input.map=!input.map
      keys.clear()
      input.held=input.latched=input.use=auto=jump=false
      drag=undefined
      return
    }
    if(input.map){
      if(e.code==='KeyI')input.ignite=true
      return
    }
    if(input.shop||input.feed){
      if(e.code==='KeyE'||e.code==='KeyU'||input.command&&e.code==='KeyJ'){if(input.shop)closeShop();else input.feed=false}
      else if(input.shop&&e.code.startsWith('Arrow'))input.tabStep=e.code==='ArrowRight'?1:-1
      else if(/^Digit[1-9]$/.test(e.code))input.choice=Number(e.code.slice(-1))
      return
    }
    if(input.lesson&&!['KeyU','KeyF','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyE'].includes(e.code))return
    if(e.code==='KeyG'){input.goals=!input.goals;return}
    if(e.code==='KeyU'&&input.quick&&!input.build&&!input.driving&&!input.flying&&!input.carrying){
      input.shop=true
      keys.clear()
      input.held=input.latched=input.use=auto=jump=false
      return
    }
    if(e.code==='KeyJ'&&input.worldOpen&&!input.build&&!input.flying&&!input.driving&&!input.carrying){
      keys.clear()
      input.held=input.latched=input.use=jump=auto=false
      input.command=input.shop=true
      return
    }
    if(input.carrying){
      if(e.code==='KeyF')input.use=true
      keys.add(e.code)
      return
    }
    if(e.code==='KeyB'&&input.towerOpen&&!input.driving&&!input.flying){
      input.build=!input.build
      input.latched=input.held=input.use=false
    }
    if(input.build){
      if(e.code==='Enter')input.place=true
      if(e.code==='KeyX')input.remove=true
      keys.add(e.code)
      return
    }
    if(e.code==='KeyE'){
      input.interact=true
      input.held=input.latched=input.use=auto=jump=false
      input.throttle=input.steer=input.vertical=0
      keys.clear()
      return
    }
    if(input.driving||input.flying){
      keys.add(e.code)
      if(e.code==='KeyR')input.reset=true
      if(e.code==='KeyF')input.drop=true
      return
    }
    if(e.code==='Space')jump=true
    if(e.code==='KeyQ')auto=!auto
    if(e.code==='KeyW'||e.code==='KeyS')auto=false
    if(e.code==='KeyN')input.next=true
    if(e.code==='KeyR'){input.reset=true;input.latched=false}
    if(e.code==='KeyH')input.hose=true
    if(e.code==='KeyF'){
      if(input.slot===0)input.latched=!input.latched
      else input.use=true
    }

    if(/^Digit[1-6]$/.test(e.code))equip(Number(e.code.slice(-1))-1)
    keys.add(e.code)
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('mousedown',e=>{
    if(input.visit>=0||input.cinematic)return
    if(input.free&&!input.map&&!input.shop&&!input.feed&&e.target instanceof Element){
      if(e.target.closest('#map')){
        input.map=true
        keys.clear()
        input.held=input.latched=input.use=auto=jump=false
        return
      }
      const tile=e.target.closest('nav div')
      if(tile&&!input.driving&&!input.flying){
        equip(Array.from(document.querySelectorAll('nav div')).indexOf(tile))
        return
      }
    }
    if(active() && !input.summary && !input.driving && !input.flying && !input.build && !input.map && !input.shop && !input.feed && e.button===0){
      if(input.free){
        drag={x:e.clientX,y:e.clientY,moved:false}
        return
      }
      if(input.lesson&&input.slot===0){input.latched=!input.latched;return}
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
  const look=lookInput(camera,()=>!input.summary&&!input.cinematic&&input.visit<0&&active()&&!input.map&&!input.shop&&!input.feed&&!input.driving,()=>input.free)
  let walk=movement(camera.position),inVehicle=false
  const direction=new Vector3(),up=new Vector3(0,1,0)
  const down=(code:string)=>Number(keys.has(code))
  function update(dt:number){
    if(!active())return false
    if(input.summary){
      keys.clear()
      auto=jump=input.latched=input.held=input.use=false
      return false
    }
    if(input.cinematic)return true
    input.runFov=input.landingDip=0
    if(inVehicle&&!input.driving&&!input.flying)walk=movement(camera.position)
    inVehicle=input.driving||input.flying
    if(input.respawn){
      keys.clear()
      input.respawn=auto=jump=false
      walk=movement(camera.position)
    }
    if(input.visit>=0){
      if(!input.shop){
        input.townX=Math.max(-plaza.half,Math.min(plaza.half,input.townX+plaza.walk*dt*(down('KeyD')+down('ArrowRight')-down('KeyA')-down('ArrowLeft'))))
        input.townZ=Math.max(0,Math.min(10,input.townZ+plaza.walk*dt*(down('KeyS')+down('ArrowDown')-down('KeyW')-down('ArrowUp'))))
      }
      return true
    }
    if(!input.shop&&!input.feed&&!input.map&&!input.driving){
      const turn=p.keyboardLookSpeed*dt
      look((down('ArrowRight')-down('ArrowLeft'))*turn,(down('ArrowDown')-down('ArrowUp'))*turn)
    }
    if(input.shop||input.feed||input.map||input.driving||input.flying){
      input.vertical=down('Space')-Math.max(down('ShiftLeft'),down('ShiftRight'))
      input.throttle=down('KeyW')-down('KeyS')
      input.steer=down('KeyA')-down('KeyD')
      return true
    }
    if(input.slot===1&&keys.has('KeyF'))input.use=true
    direction.set(down('KeyD')-down('KeyA'),0,down('KeyS')-Number(auto||keys.has('KeyW')))
    direction.normalize().applyAxisAngle(up,camera.rotation.y)
    const speed=(down('ShiftLeft')||down('ShiftRight')?p.jog*input.runScale:p.walk)*(input.carrying ? motion.carryScale : 1)
    const view=walk(direction.multiplyScalar(speed*dt),jump||keys.has('Space'),dt,auto,input.truck,input.doorClosed,input.trunks)
    if(effects.checked){
      input.runFov=view.fov
      input.landingDip=view.dip
    }
    jump=false
    return true
  }
  return {input,update}
}
