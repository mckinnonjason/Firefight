import {houses,extent} from './district'
import {roofs} from './config'
import {precinct} from './station'

export const blaze={spacing:3.5,margin:2,heat:1.65,reward:12,width:3.85,height:3.65,reach:1.05,
  towerFlow:.12,crewFlow:.13,vertical:4.4,stationMargin:1.5,spawnLane:3,precision:1000}
export const stream={monitorRadius:1,truckRadius:1.7,crewRadius:1.5,segments:32,fallStart:.52,overshoot:1.52,crest:.76,convergence:6,splash:1.32,velocity:24,core:.055,tip:.028,
  flameRadius:.86,flameHeight:3.6}
export const patches=(()=>{
  const points:{x:number,y:number,z:number}[]=[]
  for(let x=-extent+blaze.margin;x<extent;x+=blaze.spacing)for(let z=-extent+blaze.margin;z<extent;z+=blaze.spacing){
    if(roofs.some(r=>x>r.left-blaze.stationMargin&&x<r.right+blaze.stationMargin&&z>r.back-blaze.stationMargin&&z<r.front+blaze.stationMargin))continue
    // Keep an access lane to the first drill, equipment bays and police counter.
    if(z>=-16&&z<=12&&(Math.abs(x+9)<blaze.spawnLane||Math.abs(x)<2||Math.abs(x-8)<2&&z<0))continue
    if(Math.hypot(x-precinct.x,z-precinct.z)<3)continue
    const roof=houses.find(h=>Math.abs(h.x-x)<h.w/2&&Math.abs(h.z-z)<h.d/2)
    points.push({x,z,y:roof?roof.h+.26:.08})
  }
  return points
})()
export const newBlaze=()=>patches.map(()=>blaze.precision)
export function readBlaze(raw:unknown){
  if(raw===undefined||Array.isArray(raw)&&!raw.length)return [] as number[]
  if(!Array.isArray(raw)||raw.length!==patches.length||raw.some(n=>!Number.isInteger(n)||n<0||n>blaze.precision))throw Error('Invalid city fire')
  return raw as number[]
}
