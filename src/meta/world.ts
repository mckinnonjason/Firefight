import {cities,world as w,posts} from '../data/world'
import {calls,extent,type Point} from '../data/district'
import type {Career} from './backup'
import {factor,price} from './economy'
import {upgrades,type Upgrade} from '../data/career'
export type Department='crew'|'police'
export const stationKeys=['training','grants','rebuild','mains','watch','intercept','bounty'] as const
export type StationKey=typeof stationKeys[number]
const blankLevels=()=>Object.fromEntries(stationKeys.map(k=>[k,0])) as Record<StationKey,number>
export const localFactor=(s:Career,i:number,k:StationKey)=>factor(s,k)+s.world.cities[i].levels[k]*upgrades[k].step
export function stationBuy(s:Career,i:number,unit:Department,k:Upgrade){
  if(i===cities.length&&unit==='police'&&upgrades[k].tab==='Police'){
    if(!s.world.local.some(a=>a.police>0))return false
    const key=k as StationKey,n=s.world.cedarPolice[key],cost=price(key,n)
    if(n>=upgrades[key].max||cost>s.money)return false
    s.world.cedarPolice[key]++
    s.money-=cost
    return true
  }
  const city=s.world.cities[i]
  if(!city?.[unit]||!stationKeys.includes(k as StationKey)||upgrades[k].tab!==(unit==='crew'?'Crews':'Police'))return false
  const key=k as StationKey,n=city.levels[key],cost=price(k,n)
  if(n>=upgrades[k].max||cost>s.money)return false
  city.levels[key]++
  s.money-=cost
  return true
}
function readLevels(data:Record<StationKey,number>|undefined){
  const result=blankLevels()
  if(data)for(const k of stationKeys){
    const n=data[k]
    if(!Number.isSafeInteger(n)||n<0||n>upgrades[k].max)throw Error('Invalid department level')
    result[k]=n
  }
  return result
}

export type Snapshot={cooled:boolean,patches:number[][]}
export const newWorld=()=>({
  cedarPolice:blankLevels(),victory:false,operation:false,launchPending:false,dividend:0,
  local:calls.map(()=>({origin:null as Point|null,clear:false,lead:false,evacuated:false,timer:0,district:0,elapsed:0,grid:null as Snapshot|null,
    crew:0,police:0,tank:0,rest:0,arrests:0})),
  cities:cities.map(c=>({levels:blankLevels(),heat:c.fire,crew:0,police:0,clock:0,secure:false}))
})
export type World=ReturnType<typeof newWorld>
export type Unit='crew'|'police'
export type Post=Unit|'tank'
export function postCost(s:Career,i:number,k:Post){
  return Math.round(posts[k]*posts.growth**s.world.local[i][k])
}
export function buildPost(s:Career,i:number,k:Post){
  const a=s.world.local[i]
  if(!i||!a?.lead||a[k]>=posts.max||(k==='tank'&&!a.crew))return false
  const cost=postCost(s,i,k)
  if(s.money<cost)return false
  s.money-=cost
  a[k]++
  return true
}
export const policeFactor=(s:Career,k:StationKey)=>factor(s,k)+s.world.cedarPolice[k]*upgrades[k].step
export function intercept(s:Career,i:number){
  const a=s.world.local[i]
  if(!a.police||a.rest>0||!a.clear||a.timer>0||s.world.victory)return 0
  a.rest=posts.recovery/(policeFactor(s,'intercept')*(1+(a.police-1)*posts.patrolBonus))
  a.timer=attackTime(s)
  a.arrests++
  const cash=Math.round(posts.grant*policeFactor(s,'bounty')*a.police)
  s.money+=cash
  return cash
}
export function hireCost(s:Career,i:number,unit:Unit){
  const n=s.world.cities[i][unit]
  return Math.round(cities[i].cost*(unit==='police'?w.patrolCost:1)*w.hireGrowth**n)
}
export function hire(s:Career,i:number,unit:Unit){
  const c=s.world.cities[i]
  if(!c||c[unit]>=w.maxStaff)return false
  const cost=hireCost(s,i,unit)
  if(s.money<cost)return false
  s.money-=cost
  c[unit]++
  return true
}
export const flow=(s:Career,i:number)=>s.world.cities[i].crew*w.crewFlow*localFactor(s,i,'training')*localFactor(s,i,'mains')
export const attackTime=(s:Career,i?:number)=>w.attackTime*(i===undefined?policeFactor(s,'watch'):localFactor(s,i,'watch'))
export const caseTime=(s:Career,i:number)=>w.caseTime/(s.world.cities[i].police*localFactor(s,i,'intercept'))
export const income=(s:Career)=>Math.round(s.world.cities.reduce((total,c,i)=>
  c.secure?total+cities[i].grant*w.income*(c.crew+c.police)*localFactor(s,i,'rebuild'):total,0))
export function advanceWorld(s:Career,dt:number){
  const b=s.world,events:string[]=[]
  let cash=0
  b.cities.forEach((c,i)=>{
    const city=cities[i]
    if(c.secure)return
    if(c.heat>0){
      c.heat=Math.max(0,c.heat-dt*flow(s,i))
      if(!c.heat){
        cash+=Math.round(city.grant*localFactor(s,i,'grants'))
        c.clock=0
        events.push(city.name+' contained')
      }
    }else{
      c.clock+=dt
      if(c.police&&c.clock>=caseTime(s,i)){
        c.secure=true
        c.clock=0
        cash+=Math.round(city.grant*w.arrestGrant*localFactor(s,i,'bounty'))
        events.push(city.name+' · Cell arrested · New evidence')
      }else if(!c.police&&c.clock>=attackTime(s,i)){
        c.clock=0
        c.heat=city.fire
        events.push(city.name+' · Arson reported')
      }
    }
  })
  b.dividend+=dt
  if(b.dividend>=w.incomePeriod){
    cash+=income(s)*Math.floor(b.dividend/w.incomePeriod)
    b.dividend%=w.incomePeriod
  }
  s.money+=cash
  return {cash,events}
}
export const clues=(s:Career)=>s.world.local.slice(1).filter(a=>a.lead).length+s.world.cities.filter(c=>c.secure).length
export const required=cities.length+calls.length-1
export function launch(s:Career){
  if(s.world.victory||s.world.operation||clues(s)!==required)return false
  s.world.operation=s.world.launchPending=true
  return true
}
export function ready(s:Career){
  return s.world.operation&&!s.world.launchPending&&s.world.local.slice(1).every(a=>a.clear)
}
export function finale(s:Career){
  if(s.world.victory||!ready(s)||clues(s)!==required)return false
  s.world.operation=false
  s.world.victory=true
  s.money+=w.finalReward
  return true
}

export function readWorld(raw:World):World{
  const b=newWorld()
  function number(n:number,max=Number.MAX_SAFE_INTEGER,integer=false){
    if(!Number.isFinite(n)||n<0||n>max||(integer&&!Number.isSafeInteger(n)))throw Error('Invalid campaign value')
    return n
  }
  function flag(v:boolean){
    if(typeof v!=='boolean')throw Error('Invalid campaign flag')
    return v
  }
  if(!Array.isArray(raw.cities)||raw.cities.length!==cities.length||!Array.isArray(raw.local)||raw.local.length!==calls.length)throw Error('Invalid world')
  b.cedarPolice=readLevels(raw.cedarPolice)
  b.dividend=number(raw.dividend,w.incomePeriod)
  b.victory=flag(raw.victory)
  b.operation=flag(raw.operation)
  b.launchPending=flag(raw.launchPending)
  b.cities=raw.cities.map((c,i)=>({
    levels:readLevels(c.levels),crew:number(c.crew,w.maxStaff,true),police:number(c.police,w.maxStaff,true),secure:flag(c.secure),
    heat:number(c.heat,cities[i].fire),clock:number(c.clock)
  }))
  b.local=raw.local.map(a=>{
    let grid:Snapshot|null=null
    if(a.grid){
      if(!Array.isArray(a.grid.patches)||a.grid.patches.length!==w.patches)throw Error('Invalid fire grid')
      grid={cooled:flag(a.grid.cooled),patches:a.grid.patches.map(p=>{
        if(!Array.isArray(p)||p.length!==4)throw Error('Invalid fire patch')
        return [number(p[0],1),number(p[1]),number(p[2]),number(p[3],1)]
      })}
    }
    const origin=a.origin??null
    if(origin&&(!Number.isFinite(origin.x)||!Number.isFinite(origin.z)||Math.max(Math.abs(origin.x),Math.abs(origin.z))>extent))throw Error('Invalid fire origin')
    return {origin:origin?{x:origin.x,z:origin.z}:null,clear:flag(a.clear),lead:flag(a.lead),evacuated:flag(a.evacuated),timer:number(a.timer),elapsed:number(a.elapsed),district:number(a.district,Number.MAX_SAFE_INTEGER,true),grid,
      crew:number(a.crew,posts.max,true),police:number(a.police,posts.max,true),tank:number(a.tank,posts.max,true),rest:number(a.rest),arrests:number(a.arrests,Number.MAX_SAFE_INTEGER,true)}
  })
  return b
}
