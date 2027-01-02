import {fun} from '../data/fun'
import {openSlot,slotKey,slotMenu} from './slots'
import {tiers,truckLevels,aircraft,buildable,towerLimit,type Point} from '../data/district'
import {careerKey,newCareer as start,type Career} from './backup'

export function progress(){
  const mode=document.querySelector<HTMLSelectElement>('#mode')!
  const career=start()
  const sandbox:Career={...start(),run:null,blaze:[],forest:{},tier:6,air:1}
  const towers=(list:unknown):Point[]=>Array.isArray(list)?list.filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&buildable(p)).slice(0,towerLimit).map(p=>({x:p.x,z:p.z})):[]
  let persistent=true,key=careerKey,slot:ReturnType<typeof openSlot>|undefined
  let recovered=false
  try{
    key=slotKey()
    slot=openSlot(key)
    recovered=slot.recovered
    Object.assign(career,slot.data)
    if(localStorage.getItem(key)||recovered)slot.write(career)
    const last=localStorage.getItem('firehouse.mode')
    if(last==='sandbox'||last==='career')mode.value=last
    sandbox.towers=towers(JSON.parse(localStorage.getItem(key===careerKey?'firehouse.towers':key+'.towers')||'[]'))
  }catch{persistent=false}
  const menu=typeof window!=='undefined'?slotMenu(key,career,recovered,persistent):undefined
  let replacing=false
  function commit(data:Career){
    if(!slot)throw Error('Save unavailable')
    const json=slot.write(data)
    if(data!==career)replacing=true
    void menu?.mirror(json)
  }
  const free=()=>mode.value!=='career'
  const state=()=>free()?sandbox:career
  function save(){
    if(replacing)return
    try{
      if(free())localStorage.setItem(key===careerKey?'firehouse.towers':key+'.towers',JSON.stringify(sandbox.towers))
      else commit(career)
      persistent=true
    }catch(err){persistent=false;menu?.warn(err instanceof Error?err.message:"Save failed. Export your career.")}
  }
  mode.onchange=()=>{
    try{localStorage.setItem('firehouse.mode',mode.value)}catch{}
  }
  function buy(kind:'truck'|'tier'|'air'){
    const data=state(),catalog=kind==='air'?aircraft:kind==='truck'?truckLevels:tiers
    const next=free()?(data[kind]+1)%catalog.length||Number(kind==='air'):data[kind]+1
    const item=catalog[next]
    if(!item)return 'Fully upgraded'
    const price=kind==='tier'&&data.run?fun.prices[next]:item.price
    if(data.run&&kind==='tier'&&data.blaze.filter(n=>!n).length<fun.gates[next])return 'Clear more blocks first'
    if(!free()&&data.money<price)return 'Need $'+(price-data.money)+' more'
    if(!free())data.money-=price
    console.info('[Firefight] Purchase',item.name,price,Math.round(data.run?.seconds??0))
    data[kind]=next
    save()
    return item.name+' equipped'
  }
  return {free,state,buy,save,commit,career,persistent:()=>persistent}
}
