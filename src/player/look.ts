import {MathUtils,PerspectiveCamera} from 'three'
import {player as p} from '../data/config'

// Some browsers coalesce or omit one event stream under pointer lock.
// Consume only one set of deltas per frame, regardless of event order.
export function lookInput(camera:PerspectiveCamera,active:()=>boolean,free:()=>boolean){
  const streams=[{x:0,y:0},{x:0,y:0},{x:0,y:0}]
  function clear(){
    for(const s of streams)s.x=s.y=0
  }
  document.addEventListener('pointerlockchange',clear)
  for(const [index,name] of ['pointerrawupdate','pointermove','mousemove'].entries()){
    window.addEventListener(name,event=>{
      if(!active())return
      const e=event as MouseEvent
      if(free() && !(e.buttons&1))return
      const gain=free()?p.dragGain:1
      streams[index].x+=(e.movementX||0)*gain
      streams[index].y+=(e.movementY||0)*gain
    },true)
  }
  return (dx:number,dy:number)=>{
    const motion=streams.find(s=>s.x||s.y)
    camera.rotation.y-=dx+(motion?.x??0)*p.sensitivity
    camera.rotation.x=MathUtils.clamp(camera.rotation.x-dy-(motion?.y??0)*p.sensitivity,-p.pitchLimit,p.pitchLimit)
    clear()
  }
}
