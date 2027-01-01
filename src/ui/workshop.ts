import {tiers,truckLevels,aircraft} from '../data/district'
import {player} from '../data/config'
import {tabs,keys,upgrades,type Upgrade} from '../data/career'
import {price,purchase,quote,tool,factor,rescuePay} from '../meta/economy'
import type {progress} from '../meta/progress'
import type {controller} from '../player/controller'
import {worldBoard} from './world'
import {hire,launch,buildPost} from '../meta/world'
import {fleet} from '../data/world'
import {hose} from '../data/district'

type Input=ReturnType<typeof controller>['input']
const fmt=(n:number)=>String(Number(n.toFixed(2)))
export function workshop(account:ReturnType<typeof progress>,input:Input,ping:()=>void,park:()=>void,land:()=>void){
  const panel=document.querySelector<HTMLElement>('#panel')!
  const content=panel.querySelector('article')!
  let tab=0,feedback='',opened=false,local=false
  const list=()=>keys.filter(k=>upgrades[k].tab===tabs[tab])
  function action(id:number,max=false){
    if(input.command||tabs[tab]==='World')return
    const s=account.state(),free=account.free()
    if(id===3){
      park();land();feedback='Vehicles returned to base'
    }else if(id>=5){
      const key=list()[id-5]
      if(!key)return
      const q=purchase(s,key,max,free)
      if(!q.count)return
      feedback=upgrades[key].name+'  +'+q.count
      account.save()
      ping()
    }else{
      const kind=id===1?'tier':id===2?'truck':'air'
      const old=s[kind]
      feedback=account.buy(kind)
      if(s[kind]!==old)ping()
    }
    draw()
  }
  function change(i:number){
    const size=tabs.length-Number(account.free())
    tab=input.command?tabs.indexOf('World'):(i+size)%size
    feedback=''
    draw()
    content.scrollTop=0
  }
  panel.onclick=event=>{
    const button=(event.target as Element).closest('button')
    if(!button)return
    const d=button.dataset
    if(d.board){
      local=d.board==='local'
      feedback=''
      draw()
    }else if(d.unit||d.finale!==undefined||d.post){
      const ok=d.post?buildPost(account.state(),Number(d.city),d.post==='tank'?'tank':d.post==='crew'?'crew':'police'):
        d.unit?hire(account.state(),Number(d.city),d.unit==='crew'?'crew':'police'):launch(account.state())
      if(ok){
        account.save()
        ping()
        feedback=d.unit||d.post?'Deployment confirmed · Close to resume':'Last Signal · Close to launch'
        draw()
      }
    }else if(d.tab!==undefined)change(Number(d.tab))
    else if(d.buy)action(Number(d.buy),d.max!==undefined)
    else input.closeShop()
  }
  function draw(){
    const s=account.state(),free=account.free()
    const tier=tool(s)
    function buy(id:number,cost:number,max?:ReturnType<typeof quote>){
      const need=free?0:cost-s.money
      const label=need>0?'$'+cost+' · Need $'+need+' more':free?'Free':('$'+cost)
      return `<footer><button data-buy="${id}" ${need>0?'disabled':''}><kbd>${id}</kbd> ${max?'Buy 1':'Equip'} · ${label}</button>
        ${max?`<button class="bulk" data-buy="${id}" data-max ${max.count?'':'disabled'}>Buy Max${max.count?' ×'+max.count+(free?'':' · $'+max.cost):''}</button>`:''}</footer>`
    }
    function card(k:Upgrade,i:number){
      const u=upgrades[k],n=s.levels[k],full=n>=u.max
      function stat(next:number){
        const v=factor(s,k)+u.step*next
        if(k==='range')return fmt(tier.range+next*u.step)+' m'
        if(k==='run')return fmt(player.jog*v)+' m/s'
        if(k==='rescue')return '$'+Math.round(rescuePay(s)*v/factor(s,k))
        if(k==='width')return fmt(tier.radius*2*v/factor(s,k))+' m'
        if(k==='power')return fmt(tier.power*v/factor(s,k))+' /s'
        if(k==='line')return fmt(hose.reach*v)+' m'
        if(k==='hydrant')return fmt(hose.attack*v)+' m'
        if(k==='turret')return fmt(fleet.truckRange*v)+' m'
        if(k==='engine')return fmt(truckLevels[s.truck].speed*3.6*v)+' km/h'
        if(k==='refill')return fmt(fleet.refill/v)+' s'
        if(k==='lift')return fmt(fleet.climb*v)+' m/s'
        if(k==='rotor'&&s.air)return fmt(aircraft[s.air].speed*3.6*v)+' km/h'
        if(k==='bucket'&&s.air)return fmt(aircraft[s.air].radius*v)+' m'
        return fmt(v*100)+'%'
      }
      return `<div class="card"><small>LEVEL ${n}${isFinite(u.max)?' / '+u.max:''}</small>
        <h3>${u.name}</h3><p>${u.help}</p><strong>${stat(0)}${full?' · MAX':' → '+stat(1)}</strong>
        ${full?'':buy(i+5,price(k,n),quote(s,k,true,free))}</div>`
    }
    const nextIndex=free?(s.tier+1)%tiers.length:s.tier+1
    const next=tiers[nextIndex]&&tool(s,nextIndex)
    const ladder=`<div class="ladder"><small>TOOL ${s.tier+1} / ${tiers.length}</small>
      <h3>${tier.name} ${next?'→ '+next.name:'· Fully equipped'}</h3>
      ${next?`<p>Range ${tier.range} → ${next.range} m &nbsp; · &nbsp; Power ${fmt(tier.power)} → ${fmt(next.power)} &nbsp; · &nbsp; Width ${fmt(tier.radius*2)} → ${fmt(next.radius*2)} m</p>${buy(1,next.price)}`:''}
      <ol>${tiers.map((t,i)=>`<li class="${i===nextIndex?'next':i<=s.tier?'owned':''}">${t.name}</li>`).join('')}</ol></div>`
    function vehicle(isAir:boolean){
      const n=isAir?s.air:s.truck,items=isAir?aircraft:truckLevels
      const next=items[n+1]||(free?items[Number(isAir)]:undefined)
      const value=(item:typeof items[number])=>item.name+' · '+fmt(item.speed*3.6*factor(s,isAir?'rotor':'engine'))+' km/h'
      return `<div class="card"><small>LEVEL ${n} / ${items.length-1}</small><h3>${isAir?'Aircraft':'Truck'}</h3>
        <p>${isAir?'Drop water from above.':'Reach calls faster. The Pumper adds a roof hose.'}</p>
        <strong>${value(items[n])}${next?' → '+value(next):' · MAX'}</strong>${next?buy(isAir?4:2,next.price):''}</div>`
    }
    const world=tabs[tab]==='World'
    const note=world?'Time paused · Deploy with city buttons':tabs[tab]==='Air'&&!s.air?'Buy a helicopter in Vehicles to use these upgrades':tabs[tab]==='Truck'&&s.truck<2?'Roof upgrades require the Pumper':'← → Tabs  ·  Number keys buy one'
    content.innerHTML=`<header><h2>${input.command?'WORLD DISPATCH':'WORKBENCH'}</h2><b>${free?'SANDBOX':'$'+s.money}</b><button data-close>${input.command?'J':'E'} · Leave</button></header>
      ${input.command?'':`<div class="tabs">${tabs.map((t,i)=>free&&t==='World'?'':`<button data-tab="${i}" aria-pressed="${tab===i}">${t}</button>`).join('')}</div>`}
      <output aria-live="polite">${feedback||note}</output>
      ${world?worldBoard(s,local):''}
      ${tab===0?ladder:''}
      <div class="cards">${list().map(card).join('')}${tab===3?vehicle(false)+vehicle(true)+'<button class="recall" data-buy="3">3 · Recall vehicles</button>':''}</div>`
  }
  return ()=>{
    if(input.command&&account.free()){input.closeShop();return}
    panel.hidden=!input.shop
    if(!input.shop){opened=false;return}
    if(!opened||document.pointerLockElement){
      opened=true
      if(document.pointerLockElement)document.exitPointerLock()
      change(0)
    }
    if(input.tabStep){change(tab+input.tabStep);input.tabStep=0}
    if(input.choice)action(input.choice)
  }
}
