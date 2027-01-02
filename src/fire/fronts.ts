import {ignitionPoint} from '../data/ignition'
import * as T from 'three'
import {calls,distance,type Point} from '../data/district'
import {world as w} from '../data/world'
import {fireDrill} from './drill'
import {stationPost} from '../core/posts'
import {level} from '../meta/economy'
import {attackTime,intercept} from '../meta/world'
import type {Career} from '../meta/backup'

// Each incident owns its fuel, heat, cooldowns and rendering. Only engaged
// grids consume fuel so a distant neighborhood cannot burn out unattended.
export function fronts(scene:T.Scene,drill:ReturnType<typeof fireDrill>,state:Career){
  const local=state.world.local
  function place(i:number,opening=false){
    const others=local.flatMap((a,n)=>n!==i&&a.origin?[a.origin]:[])
    return ignitionPoint(i,others,Math.random,opening)
  }
  const sites=calls.map((base,i)=>{
    const group=new T.Group()
    scene.add(group)
    const fire=i?fireDrill(group,true):drill
    const data=local[i]
    data.origin??=data.grid?{x:base.x,z:base.z}:place(i,!state.intro)
    const site={...base,...data.origin}
    if(!data.district)data.district=level(state)
    fire.reset(i,site,data.district)
    if(data.grid)fire.restore(data.grid)
    if(data.clear)fire.extinguish()
    group.visible=!data.clear
    let post:ReturnType<typeof stationPost>|undefined
    function support(time:number){
      if(!post&&(data.crew||data.tank||data.police))post=stationPost(scene,i,state,site)
      return post?.(time,fire.cells)
    }
    return {site,i,fire,data,group,support}
  })
  function restart(i:number){
    const {fire,site,data,group}=sites[i]
    data.clear=false
    data.timer=data.elapsed=0
    data.district=level(state)
    data.grid=null
    group.visible=true
    fire.reset(i,site,data.district)
  }
  function checkpoint(){
    for(const a of sites)a.data.grid=a.data.clear?null:a.fire.snapshot()
  }
  function nearest(pos:Point){
    let closest=Infinity,index=-1
    for(const a of sites){
      if(a.data.clear)continue
      const d=distance(pos,a.site)
      if(d<closest){closest=d;index=a.i}
    }
    return index
  }
  function timers(dt:number,heldIndex=0,onArrest?:(index:number,cash:number)=>void){
    if(state.world.victory||state.world.operation)return []
    const ignited:number[]=[]
    for(const a of sites){
      a.data.rest=Math.max(0,a.data.rest-dt)
      if(!a.i||!a.data.clear||a.i===heldIndex)continue
      a.data.timer=Math.max(0,a.data.timer-dt)
      if(!a.data.timer){
        const cash=intercept(state,a.i)
        if(cash){onArrest?.(a.i,cash);continue}
        restart(a.i)
        ignited.push(a.i)
      }
    }
    return ignited
  }
  function finish(i:number,saved:number){
    const {data,group,fire}=sites[i]
    fire.extinguish()
    if(i){
      data.origin=place(i)
      Object.assign(sites[i].site,data.origin)
    }
    data.clear=true
    data.grid=null
    group.visible=false
    data.timer=i&&!state.world.operation&&!state.world.victory?attackTime(state):0
    const clue=i>0&&saved>0&&!data.lead
    if(clue)data.lead=true
    return clue
  }
  function engaged(i:number,pos:Point,points:(Point|null|undefined)[]){
    const p=sites[i].site
    return !i||distance(pos,p)<w.engage||points.some(hit=>hit&&distance(p,hit)<w.engage)
  }
  function launchOperation(){
    if(!state.world.launchPending)return false
    for(const a of sites.slice(1))restart(a.i)
    state.world.launchPending=false
    return true
  }
  return {sites,restart,nearest,checkpoint,timers,finish,engaged,launchOperation}
}
