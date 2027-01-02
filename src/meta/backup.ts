import {freshRun,restoreRun,type Run} from '../data/fun'
import {newBlaze,readBlaze} from '../data/blaze'
import {initialForest,readForest} from '../data/forest'
import {aircraft,buildable,tiers,towerLimit,truckLevels,distance,type Point} from '../data/district'

import {goals,keys,upgrades,type Upgrade} from '../data/career'
import {newWorld,readWorld} from './world'
// Keep the original storage slot so existing installations upgrade in place.
export const careerKey='firehouse.career.v1'
export const newCareer=()=>({version:2,run:freshRun() as Run|null,blaze:newBlaze(),intro:false,forest:initialForest(),money:0,tier:0,truck:0,air:0,towers:[] as Point[],items:[false,false,false],completedCalls:0,
  world:newWorld(),levels:Object.fromEntries(keys.map(k=>[k,0])) as Record<Upgrade,number>,rescues:0,claimed:[] as string[]})
export type Career=ReturnType<typeof newCareer>

export function readBackup(json:string):Career{
  const raw=JSON.parse(json)
  const save=newCareer()
  if(raw?.version!==1&&raw?.version!==2)throw Error('Unknown save version')
  save.run=restoreRun(raw.run)
  save.blaze=readBlaze(raw.blaze)
  save.forest=readForest(raw.forest)
  save.intro=raw.intro!==false
  if(raw.version===2){
    if(raw.world!==undefined)save.world=readWorld(raw.world)
    for(const k of keys){
      const n=raw.levels?.[k]===undefined&&!raw.world?0:raw.levels?.[k]
      if(!Number.isSafeInteger(n)||n<0||n>upgrades[k].max)throw Error('Invalid upgrade')
      save.levels[k]=n
    }
    if(!Number.isSafeInteger(raw.rescues)||raw.rescues<0)throw Error('Invalid rescues')
    save.rescues=raw.rescues
    if(!Array.isArray(raw.claimed)||raw.claimed.some((v:unknown)=>!goals.some(g=>g.label===v)))throw Error('Invalid goals')
    save.claimed=[...new Set<string>(raw.claimed)]
  }
  for(const k of ['money','tier','truck','air','completedCalls'] as const){
    if(!Number.isSafeInteger(raw[k])||raw[k]<0)throw Error('Invalid '+k)
    save[k]=raw[k]
  }
  if(!tiers[save.tier]||!truckLevels[save.truck]||!aircraft[save.air])throw Error('Unknown equipment')
  if(!Array.isArray(raw.items)||raw.items.length!==3||raw.items.some((v:unknown)=>typeof v!=='boolean'))throw Error('Invalid items')
  save.items=raw.items.slice()
  if(!Array.isArray(raw.towers)||raw.towers.length>towerLimit)throw Error('Invalid towers')
  for(const point of raw.towers){
    if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z)||!buildable(point)||
      save.towers.some(t=>distance(point,t)<6))throw Error('Invalid tower location')
    save.towers.push({x:point.x,z:point.z})
  }
  return save
}

export function backupMenu(career:Career,commit:(data:Career)=>void){
  const file=document.querySelector<HTMLInputElement>('#saveFile')!
  const message=document.querySelector<HTMLElement>('#saveResult')!
  const restore=document.querySelector<HTMLInputElement>('#restore')!
  let staged:Career|undefined
  document.querySelector<HTMLInputElement>('#export')!.onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(career,null,2)],{type:'application/json'}))
    link.download='firehouse-career.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  file.onchange=async()=>{
    staged=undefined
    restore.hidden=true
    const source=file.files?.[0]
    if(!source)return
    try{
      if(source.size>64000)throw Error('Save too large')
      staged=readBackup(await source.text())
      message.textContent='Replace Career with $'+staged.money+', '+tiers[staged.tier].name+' and '+staged.completedCalls+' completed calls?'
      restore.hidden=false
    }catch{message.textContent='Invalid Firehouse file. Your save is unchanged.'}
    file.value=''
  }
  restore.onclick=()=>{
    if(!staged)return
    try{
      localStorage.setItem('firehouse.mode','career')
      commit(staged)
      location.reload()
    }catch{message.textContent='Storage is unavailable. Check browser permissions.'}
  }
}
