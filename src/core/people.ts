import * as T from 'three'
import {outfit} from './outfit'
import {calls} from '../data/district'

export function pedestrian(scene:T.Scene,crew=false,jacket=0x592e60){
  const body=new T.Group()
  scene.add(body)
  const coat=crew?0xea9c22:jacket
  function piece(x:number,y:number,z:number,w:number,h:number,d:number,color:number){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
    m.position.set(x,y,z)
    body.add(m)
    return m
  }
  piece(0,1.06,0,.53,.7,.34,coat)
  piece(0,1.6,0,.39,.4,.38,0xba7852)
  piece(0,1.74,-.05,.47,.28,.45,crew?0xffc429:0x232537)
  piece(0,1.68,.11,.55,.08,.48,crew?0xffc429:0x232537)
  piece(0,crew?1.16:.88,0,.55,.1,.35,crew?0xe5ff52:0xcb5336)
  const legs=[-1,1].map(s=>{
    const arm=piece(s*.33,1.06,crew?.27:0,.16,.68,.2,coat)
    if(crew)arm.rotation.x=-1.2
    return piece(.15*s,.38,0,.23,.76,.29,0x1e2b3e)
  })
  if(crew)piece(0,1.02,.57,.24,.24,.75,0x324355)
  const walk=outfit(body,crew,coat)
  return {body,step:(t:number)=>{
    walk(t)
    legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*Math.sin(t*10)*.48)
  }}
}

// Each suspect patrols one call site. The selected one approaches the fuel,
// triggers the incident, then runs away.
export function cityPeople(scene:T.Scene){
  const agents=calls.slice(1).map((site,i)=>({
    ...pedestrian(scene,false,[0x592e60,0x394862,0x773236,0x286458,0x473c35][i]),site,index:i+1,phase:Math.random()*6.28
  }))
  let pending=0,last=0,escape=0
  function choose(previous:number){
    const candidates=agents.filter(a=>a.index!==previous)
    pending=candidates[Math.floor(Math.random()*candidates.length)].index
    return pending
  }
  function start(index:number){
    pending=0
    last=index
    escape=index?3:0
  }
  function update(dt:number,time:number,delay:number,timers?:number[],victory=false,detained?:boolean[],origins?:{x:number,z:number}[]){
    escape=Math.max(0,escape-dt)
    for(const a of agents){
      a.body.visible=!victory&&!detained?.[a.index]
      const pos=a.body.position,phase=time*.49+a.phase
      const remaining=timers?.[a.index]??(a.index===pending?delay:0)
      const dist=remaining>0?Math.min(1,remaining/4):a.index===last&&escape?1-escape/3:1
      const site=origins?.[a.index]??a.site
      const tx=site.x+Math.sin(phase)*5*dist
      const tz=site.z+(a.site.name==='Freight Depot'?-1:1)*(4+Math.cos(phase)*1.2)*dist
      a.body.rotation.y=Math.atan2(tx-pos.x,tz-pos.z)
      pos.set(tx,0,tz)
      a.step(time+a.phase)
    }
    return pending
  }
  return {choose,start,update}
}
