import {tiers,truckLevels,aircraft} from '../data/district'
import {player} from '../data/config'
import {tabs,keys,upgrades,type Upgrade} from '../data/career'
import {price,purchase,quote,tool,factor,rescuePay} from '../meta/economy'
import type {progress} from '../meta/progress'
import type {controller} from '../player/controller'

type Input=ReturnType<typeof controller>['input']
const fmt=(n:number)=>String(Number(n.toFixed(2)))
export function workshop(account:ReturnType<typeof progress>,input:Input,ping:()=>void,park:()=>void,land:()=>void){
  const panel=document.querySelector<HTMLElement>('#panel')!
  const content=panel.querySelector('article')!
  let tab=0,feedback='',opened=false
  const list=()=>keys.filter(k=>upgrades[k].tab===tabs[tab])
  function action(id:number,max=false){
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
    tab=(i+tabs.length)%tabs.length
    feedback=''
    draw()
    content.scrollTop=0
  }
  panel.onclick=event=>{
    const button=(event.target as Element).closest('button')
    if(!button)return
    const d=button.dataset
    if(d.tab!==undefined)change(Number(d.tab))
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
      const value=(item:typeof items[number])=>item.name+' · '+fmt(item.speed*3.6)+' km/h'
      return `<div class="card"><small>LEVEL ${n} / ${items.length-1}</small><h3>${isAir?'Aircraft':'Truck'}</h3>
        <p>${isAir?'Drop water from above.':'Reach calls faster. The Pumper adds a roof hose.'}</p>
        <strong>${value(items[n])}${next?' → '+value(next):' · MAX'}</strong>${next?buy(isAir?4:2,next.price):''}</div>`
    }
    content.innerHTML=`<header><h2>WORKBENCH</h2><b>${free?'SANDBOX':'$'+s.money}</b><button data-close>E · Leave</button></header>
      <div class="tabs">${tabs.map((t,i)=>`<button data-tab="${i}" aria-pressed="${tab===i}">${t}</button>`).join('')}</div>
      <output aria-live="polite">${feedback||'← → Tabs  ·  Number keys buy one'}</output>
      ${tab===0?ladder:''}
      <div class="cards">${list().map(card).join('')}${tab===3?vehicle(false)+vehicle(true)+'<button class="recall" data-buy="3">3 · Recall vehicles</button>':''}</div>`
  }
  return ()=>{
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
