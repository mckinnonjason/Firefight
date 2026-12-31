import {tiers,truckLevels,aircraft,buildable,towerLimit,type Point} from '../data/district'

export function progress(){
  const mode=document.querySelector<HTMLSelectElement>('#mode')!
  const key='firehouse.career.v1'
  const start=()=>({version:1,money:0,tier:0,truck:0,air:0,towers:[] as Point[],items:[false,false,false],completedCalls:0})
  const career=start()
  const sandbox={...start(),tier:6,air:1}
  const towers=(list:unknown):Point[]=>Array.isArray(list)?list.filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&buildable(p)).slice(0,towerLimit).map(p=>({x:p.x,z:p.z})):[]
  let persistent=true
  try{
    const data=JSON.parse(localStorage.getItem(key)||'null')
    if(data?.version===1){
      for(const k of ['money','tier','truck','air','completedCalls'] as const)
        if(Number.isSafeInteger(data[k]) && data[k]>=0)career[k]=data[k]
      if(!tiers[career.tier])career.tier=0
      if(!truckLevels[career.truck])career.truck=0
      if(!aircraft[career.air])career.air=0
      career.towers=towers(data.towers)
      career.items=career.items.map((_,i)=>data.items?.[i]===true)
    }
    if(localStorage.getItem('firehouse.mode')==='career')mode.value='career'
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
  return {free,state,buy,save,persistent:()=>persistent}
}
