import {Scene,Vector3} from 'three'
import {blaze as b,patches} from '../data/blaze'
import {calls,distance} from '../data/district'
import {flames} from './drill'
import type {Career} from '../meta/backup'
import {factor} from '../meta/economy'

export type StreamHit={point:Vector3,radius:number,power:number,aerial?:boolean}
export function cityFire(scene:Scene){
  const {mesh,matrix,uniforms}=flames(scene,patches.length*2)
  mesh.count=0
  const tiles=patches.map(({x,y,z},i)=>{
    const position=new Vector3(x,y,z)
    const district=calls.slice(1).reduce((best,c,j)=>distance(c,position)<distance(calls[best],position)?j+1:best,1)
    return {position,i,district,heat:1}
  })
  let source:number[]=[]
  let active:typeof tiles=[]
  function load(state:number[]){
    if(state===source)return
    source=state
    active=tiles.filter(c=>state[c.i]>0)
    for(const c of active)c.heat=state[c.i]/b.precision
  }
  function draw(time:number){
    uniforms.clock.value=time
    mesh.count=0
    for(const c of active){
      const {x,y,z}=c.position
      const scale=Math.sqrt(c.heat)
      for(const side of [-1,1]){
        matrix.makeScale(b.width*scale,(b.height+Math.sin(c.i+side))*scale,1).setPosition(x+side*.48,y,z+side*.42)
        mesh.setMatrixAt(mesh.count++,matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate=true
  }
  function cool(s:Career,dt:number,hits:StreamHit[]){
    if(!dt||!active.length)return 0
    // Each staffed neighborhood works the nearest remaining block independently.
    const crews=s.world.local.map((a,i)=>{
      if(!i||!a.crew)return
      let nearest=Infinity,target
      for(const tile of active)if(tile.district===i){
        const d=distance(tile.position,calls[i])
        if(d<nearest){nearest=d;target=tile}
      }
      if(target)return {point:target.position,radius:b.reach,power:b.crewFlow*a.crew*(1+a.tank*b.towerFlow)*factor(s,'training')}
    })
    for(const crew of crews)if(crew)hits.push(crew)
    if(!hits.length)return 0
    let cleared=0
    for(const tile of active){
      let flow=0
      for(const hit of hits){
        const p=tile.position
        if(Math.abs(p.x-hit.point.x)>hit.radius||Math.abs(p.z-hit.point.z)>hit.radius)continue
        if(!hit.aerial&&(hit.point.y<p.y-.5||hit.point.y>p.y+b.vertical))continue
        if(distance(p,hit.point)<=hit.radius)flow+=hit.power
      }
      if(!flow)continue
      tile.heat=Math.max(0,tile.heat-flow*dt/b.heat)
      source[tile.i]=Math.ceil(tile.heat*b.precision)
      if(!tile.heat)cleared++
    }
    if(cleared){
      active=active.filter(c=>c.heat>0)
      s.money+=cleared*Math.round(b.reward*factor(s,'contract'))
    }
    return cleared
  }
  return {load,draw,cool,active:()=>active}
}
