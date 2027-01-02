import {patches} from './blaze'
import {calls,distance} from './district'

export const fun={
  aimSeconds:4.5,shoppingInterval:110,maxGap:300,hardHeat:1.6,opening:7.8,spawnZ:2.25,startSize:12,auto:.9,bonus:60,streak:1.5,wet:3,assist:20,
  blockWidth:17.5,minBlock:10,maxBlock:30,far:45,outer:65,hotEvery:17,goldEvery:73,
  crewPrice:600,crewGrowth:1.65,crewLimit:6,ranks:[{name:"Volunteer",level:0,power:1},{name:"Firefighter",level:3,power:1.4},{name:"Engine crew",level:6,power:2}],crewSpeed:3.7,crewReach:8,crewFlow:.35,
  powerStep:.2,widthStep:.2,runStep:.12,payStep:.2,burst:5,burstRadius:3.2,burstPower:.32,
  unlock:{truck:12,crew:48,towers:85,world:150,air:360},
  prices:[0,100,200,380,720,1370,2600,4940,9390,17840],
  gates:[0,0,0,12,35,85,180,390,720,1170],
  powers:[.42,.83,1.3,1.45,2.2,3.3,4.95,6.1,8.8,13.2],
  widths:[1.1,1.65,2.25,3.85,4.15,4.45,4.8,5.6,6.3,7.2],
  finds:['Station cat','Garden gnome','Melted trophy','Golden hydrant'],
  names:['Station Lane','Cedar Row','Pine Grove','Freight Depot','North Ridge','Mill Street']
}
const byDistance=patches.map((_,i)=>i).sort((a,b)=>distance(patches[a],calls[0])-distance(patches[b],calls[0]))
const street=byDistance.slice(0,fun.startSize)
const groups=new Map<string,number[]>()
for(const i of byDistance.slice(fun.startSize)){
  const p=patches[i],key=Math.floor(p.x/fun.blockWidth)+','+Math.floor(p.z/fun.blockWidth)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key)!.push(i)
}
const lots=[...groups.values()]
for(const group of lots)if(group.length<fun.minBlock){
  while(group.length){
    const i=group.pop()!
    const candidates=lots.filter(g=>g.length>=fun.minBlock&&g.length<fun.maxBlock)
    candidates.sort((a,b)=>distance(patches[i],patches[a[0]])-distance(patches[i],patches[b[0]]))
    candidates[0].push(i)
  }
}
export const blocks=[street,...lots.filter(g=>g.length)].map((ids,index)=>{
  const p=patches[ids[0]]
  const area=index?calls.slice(1).reduce((k,c,i)=>distance(c,p)<distance(calls[k],p)?i+1:k,1):0
  return {ids,index,area,name:fun.names[area]+(index?' '+index:'')}
})
export const blockOf:number[]=[]
blocks.forEach(b=>b.ids.forEach(i=>blockOf[i]=b.index))
export const finds=fun.finds.map((_,i)=>blocks[Math.floor((i+1)*blocks.length/(fun.finds.length+1))].ids[0])
export const terrain=patches.map((p,i)=>{
  const d=distance(p,calls[0]),first=!blockOf[i]
  const gold=!first&&i%fun.goldEvery===0,hot=!first&&!gold&&i%fun.hotEvery===0
  return {gold,hot,pay:(first?1:d>fun.outer?4:d>fun.far?2:1)*(gold?10:hot?4:1),
    toughness:gold?.5:hot?2:first?1:d>fun.outer?1.8:d>fun.far?1.35:1}
})
export const rank=(n:number)=>fun.ranks.filter(r=>n>=r.level).at(-1)!
export const freshRun=()=>({hard:false,seconds:0,helpers:0,usage:fun.prices.map(()=>0),won:false})
export type Run=ReturnType<typeof freshRun>
export function restoreRun(r:Run|null|undefined){
  if(r==null)return null
  if(!Number.isSafeInteger(r.helpers)||r.helpers<0||r.helpers>fun.crewLimit||
    typeof r.won!=='boolean'||!Array.isArray(r.usage)||r.usage.length!==fun.prices.length||
    [r.seconds,...r.usage].some(n=>!Number.isFinite(n)||n<0))throw Error('Invalid run')
  return {hard:r.hard===true,seconds:r.seconds,helpers:r.helpers,usage:r.usage,won:r.won}
}
