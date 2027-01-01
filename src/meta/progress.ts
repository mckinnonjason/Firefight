import {tiers,truckLevels,aircraft,buildable,towerLimit,type Point} from '../data/district'
import {careerKey as key,newCareer as start,readBackup} from './backup'

export function progress(){
  const mode=document.querySelector<HTMLSelectElement>('#mode')!
  const career=start()
  const sandbox={...start(),tier:6,air:1}
  const towers=(list:unknown):Point[]=>Array.isArray(list)?list.filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&buildable(p)).slice(0,towerLimit).map(p=>({x:p.x,z:p.z})):[]
  let persistent=true
  try{
    const stored=localStorage.getItem(key)
    if(stored){
      Object.assign(career,readBackup(stored))
      localStorage.setItem(key,JSON.stringify(career))
    }
    const last=localStorage.getItem('firehouse.mode')
    if(last==='sandbox'||last==='career')mode.value=last
    sandbox.towers=towers(JSON.parse(localStorage.getItem('firehouse.towers')||'[]'))
  }catch{persistent=false}
  const free=()=>mode.value!=='career'
  const state=()=>free()?sandbox:career
  function save(){
    try{
      if(free())localStorage.setItem('firehouse.towers',JSON.stringify(sandbox.towers))
      else localStorage.setItem(key,JSON.stringify(career))
      persistent=true
    }catch{persistent=false}
  }
  mode.onchange=()=>{
    try{localStorage.setItem('firehouse.mode',mode.value)}catch{}
  }
  function buy(kind:'truck'|'tier'|'air'){
    const data=state(),catalog=kind==='air'?aircraft:kind==='truck'?truckLevels:tiers
    const next=free()?(data[kind]+1)%catalog.length||Number(kind==='air'):data[kind]+1
    const item=catalog[next]
    if(!item)return 'Fully upgraded'
    if(!free() && data.money<item.price)return 'Need $'+(item.price-data.money)+' more'
    if(!free())data.money-=item.price
    data[kind]=next
    save()
    return item.name+' equipped'
  }
  return {free,state,buy,save,career,persistent:()=>persistent}
}
