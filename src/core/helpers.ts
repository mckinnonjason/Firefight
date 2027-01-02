import {Scene,Vector3} from 'three'
import {blaze,patches} from '../data/blaze'
import {fun,terrain,rank} from '../data/fun'
import {distance} from '../data/district'
import {pedestrian} from './people'
import {water} from '../fire/water'
import type {StreamHit} from '../fire/city'
import {factor} from '../meta/economy'
import type {Career} from '../meta/backup'

const lanes=patches.map((p,i)=>({...p,i})).filter(p=>p.y<1)
const at=new Map(lanes.map(p=>[p.x+','+p.z,p]))
const neighbors=new Map(lanes.map(p=>[p.i,[[1,0],[-1,0],[0,1],[0,-1]].flatMap(([x,z])=>{
  const q=at.get((p.x+x*blaze.spacing)+','+(p.z+z*blaze.spacing))
  return q?[q]:[]
})]))
type Lane=typeof lanes[number]
function route(from:Vector3,heat:number[],taken:Set<number>){
  const first=lanes.reduce((a,b)=>distance(a,from)<distance(b,from)?a:b)
  const queue=[first],parent=new Map<number,Lane|undefined>([[first.i,undefined]])
  for(const p of queue){
    if(heat[p.i]&&!terrain[p.i].hot&&!terrain[p.i].gold&&!taken.has(p.i)){
      const path=[p]
      let q=parent.get(p.i)
      while(q){path.unshift(q);q=parent.get(q.i)}
      return path
    }
    for(const q of neighbors.get(p.i)!)if(!parent.has(q.i)){
      parent.set(q.i,p)
      queue.push(q)
    }
  }
  return []
}
export function helpers(scene:Scene){
  function recruit(index:number){
    const person=pedestrian(scene,true)
    person.body.position.set(-6-index,0,-10)
    return {...person,jet:water(scene),path:[] as Lane[],start:new Vector3(),end:new Vector3(),retry:0}
  }
  const team:ReturnType<typeof recruit>[]=[]
  return (s:Career,dt:number,time:number,hits:StreamHit[])=>{
    if(!s.run?.helpers)return
    while(team.length<s.run.helpers)team.push(recruit(team.length))
    const taken=new Set<number>()
    for(const a of team){
      const pos=a.body.position
      let aim=a.path.at(-1)
      if((!aim||!s.blaze[aim.i]||taken.has(aim.i))&&time>=a.retry){
        a.path=route(pos,s.blaze,taken)
        aim=a.path.at(-1)
        a.retry=aim?time:time+2
      }
      let firing=false
      if(aim){
        taken.add(aim.i)
        while(a.path.length>1&&distance(pos,a.path[0])<.25)a.path.shift()
        const p=a.path[0]
        firing=a.path.length<=2&&distance(pos,aim)<fun.crewReach
        const face=firing?aim:p
        a.body.rotation.y=Math.atan2(face.x-pos.x,face.z-pos.z)
        if(!firing){
          const d=Math.min(1,dt*fun.crewSpeed/Math.max(.01,distance(p,pos)))
          pos.x+=(p.x-pos.x)*d;pos.z+=(p.z-pos.z)*d
        }else{
          a.start.copy(pos).y=1.03
          a.end.set(aim.x,.85,aim.z)
          hits.push({point:a.end,power:fun.crewFlow*factor(s,'crew')*rank(s.levels.crew).power,radius:blaze.reach})
        }
      }
      a.step(firing||!aim?0:time)
      a.jet(a.start,a.end,time,firing,firing)
    }
  }
}
