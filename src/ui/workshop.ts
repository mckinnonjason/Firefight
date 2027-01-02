import {fun} from '../data/fun'
import {quickShop,helperCost,quickKeys} from './quick'
import {increment} from '../meta/economy'
import './workshop.css'
import {illustration} from './equipment'
import {tiers,truckLevels,aircraft} from '../data/district'
import {player} from '../data/config'
import {economy,tabs,keys,upgrades,type Upgrade} from '../data/career'
import {price,purchase,quote,tool,factor,rescuePay} from '../meta/economy'
import type {progress} from '../meta/progress'
import type {controller} from '../player/controller'
import {worldBoard} from './world'
import {hire,launch,buildPost,stationBuy} from '../meta/world'
import {fleet} from '../data/world'
import {hose} from '../data/district'

type Input=ReturnType<typeof controller>['input']
const fmt=(n:number)=>String(Number(n.toFixed(2)))
export function workshop(account:ReturnType<typeof progress>,input:Input,ping:()=>void,park:()=>void,land:()=>void){
  const panel=document.querySelector<HTMLElement>('#panel')!
  const content=panel.querySelector('article')!
  let advanced=false,preview=0,selected=0,tab=0,feedback='',opened=false,local=false
  const list=()=>keys.filter(k=>upgrades[k].tab===tabs[tab])
  const cleared=()=>account.state().blaze.reduce((n,v)=>n+Number(!v),0)
  function action(id:number,max=false){
    if(input.command||input.office)return
    const s=account.state(),free=account.free()
    if(s.run){
      if(!s.tier&&(!s.world.local[0].clear||id!==1))return
      if(id===2&&cleared()<fun.unlock.truck||id===4&&cleared()<fun.unlock.air)return
      if(!advanced&&id>=5)return
    }
    if(id===3){
      park();land();feedback='Vehicles returned to base'
    }else if(id>=5){
      const key=list()[id-5]
      if(!key)return
      preview=0
      selected=id-5
      const q=purchase(s,key,max,free)
      if(!q.count){draw();return}
      feedback=upgrades[key].name+'  +'+q.count
      account.save()
      ping()
    }else{
      const kind=id===1?'tier':id===2?'truck':'air'
      const old=s[kind]
      feedback=account.buy(kind)
      if(s[kind]!==old){
        ping()
        if(kind==='tier'){
          input.slot=0
          if(!old&&s.run){input.closeShop();opened=false;return}
        }
      }
    }
    draw()
  }
  function change(i:number){
    const size=tabs.length
    preview=selected=0
    tab=(i+size)%size
    feedback=''
    draw()
    content.scrollTop=0
  }
  panel.onclick=event=>{
    const button=(event.target as Element).closest('button')
    if(!button)return
    const d=button.dataset
    const officeCity=input.visit<0?account.state().world.cities.length:input.visit
    const s=account.state()
    if(d.workbench!==undefined&&input.office==='crew'&&input.visit>=0){
      input.office=''
      change(0)
      return
    }
    if(d.advanced!==undefined){advanced=!advanced;change(0);return}
    if(s.run&&(d.hire!==undefined||d.quick!==undefined)){
      if(d.hire!==undefined){
        const cost=helperCost(s.run.helpers)
        if(cleared()<fun.unlock.crew||s.run.helpers>=fun.crewLimit||s.money<cost)return
        s.money-=cost;s.run.helpers++
      }else if(!purchase(s,quickKeys[Number(d.quick)]).count)return
      console.info('[Firefight] Purchase',d.quick??'helper',s.run.seconds)
      account.save();ping();draw()
      content.querySelector(d.hire!==undefined?'[data-hire]':'[data-quick="'+d.quick+'"]')?.animate([{transform:'scale(1.09)'},{transform:'scale(1)'}],200)
      return
    }
    if(d.part!==undefined){
      selected=Number(d.part)
      preview=Number(d.level)
      feedback=''
      draw()
    }else if(d.page){
      const n=account.state().levels[list()[selected]]
      preview=Math.max(n+1,(preview||n+1)+Number(d.page))
      draw()
    }else if(d.partner!==undefined&&input.office==='crew'&&input.visit===account.state().world.cities.length){
      if(purchase(account.state(),'crew').count){account.save();ping();draw()}
    }else if(d.visit!==undefined&&input.command){
      input.visit=Number(d.visit)
      input.townX=0
      input.townZ=8
      input.closeShop()
      opened=false
    }else if(d.skill&&input.office){
      if(stationBuy(account.state(),officeCity,input.office,d.skill as Upgrade)){
        account.save();ping();draw()
      }
    }else if(d.board){
      local=d.board==='local'
      feedback=''
      draw()
    }else if(d.unit||d.finale!==undefined||d.post){
      if(d.post&&(!input.office||officeCity!==account.state().world.cities.length||(d.post==='police')!==(input.office==='police')))return
      if(d.unit&&(d.unit!==input.office||Number(d.city)!==input.visit))return
      const ok=d.post?buildPost(account.state(),Number(d.city),d.post==='tank'?'tank':d.post==='crew'?'crew':'police'):
        d.unit?hire(account.state(),Number(d.city),d.unit==='crew'?'crew':'police'):launch(account.state())
      if(ok){
        account.save()
        ping()
        feedback=d.unit||d.post?'Station updated':'Last Signal · Close to launch'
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
        ${max?`<button class="bulk" data-buy="${id}" data-max ${max.count?'':'disabled'}>Buy Max${max.count?' ×'+max.count+(free?'':' · $'+max.cost.toLocaleString('en-US')):''}</button>`:''}</footer>`
    }
    function detail(k:Upgrade,i:number){
      const u=upgrades[k],n=s.levels[k],full=n>=u.max
      function stat(next:number){
        const v=factor(s,k)+increment(s,k)*next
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
      const target=full?u.max:preview||n+1
      const lookAhead=target>n+1
      const batch=economy.rankSize
      const start=Math.floor((target-1)/batch)*batch
      const end=Math.min(start+batch,u.max)
      const bulk=quote(s,k,true,free)
      const level=(x:number)=>'Level '+x+(isFinite(u.max)?' / '+u.max:' · Unlimited')
      return `<section class="detail"><small>${tabs[tab]} &nbsp; / &nbsp; ${level(n)}</small>
        <h3>${u.name} ${target}</h3><p>${u.help}</p>
        <strong>${stat(target-n-1)} → ${stat(target-n)}</strong>
        <section class="ticks">${Array.from({length:end-start},(_,j)=>`<i class="${j+start<n?'done':j+start+1===target?'future':''}"></i>`).join('')}</section>
        <p>Level ${end} · ${stat(end-n)}</p>
        ${full?'<b>Fully upgraded</b>':lookAhead?`<p>Unlock level ${target-1} first. ${free?'':'Then $'+price(k,target-1).toLocaleString('en-US')}</p><button data-part="${i}" data-level="0">Back to level ${n+1}</button>`:buy(i+5,price(k,n),bulk)}
        ${!lookAhead&&bulk.count>1?`<p>Buy Max → Level ${n+bulk.count} · ${stat(bulk.count)}</p>`:''}
        ${!full?`<section class="browse"><button data-page="-1" ${lookAhead?'':'disabled'}>‹ Earlier</button><button data-page="1" ${target>=u.max||!Number.isSafeInteger(price(k,target))?'disabled':''}>Later ›</button></section>`:''}</section>`
    }
    function branch(k:Upgrade,i:number){
      const n=s.levels[k],u=upgrades[k],focus=i===selected
      const target=focus&&preview?preview:Math.min(n+1,u.max)
      const first=Math.max(1,Math.min(target-(target>n+1?1:0),u.max-2))
      const cells=Array.from({length:3},(_,j)=>{
        const rank=first+j,owned=rank<=n,locked=rank>n+1
        const label=owned?'Owned':locked?'Locked':free?'Free':'$'+price(k,n).toLocaleString('en-US')
        return `<button class="node ${owned?'bought':locked?'locked':''}" data-part="${i}" data-level="${rank}" aria-pressed="${focus&&rank===target}" ${owned&&rank<u.max?'disabled':''}>
          ${u.name} ${rank}<span>${label}</span></button>`
      })
      return `<section class="branch">${cells.join('')}</section>`
    }
    const nextIndex=free?(s.tier+1)%tiers.length:s.tier+1
    const next=tiers[nextIndex]&&tool(s,nextIndex)
    const ladder=`<section class="milestone">
      ${next?`<b>Next tool · ${next.name}</b><p>Range ${tier.range} → ${next.range} m &nbsp; · &nbsp; Power ${fmt(tier.power)} → ${fmt(next.power)} &nbsp; · &nbsp; Width ${fmt(tier.radius*2)} → ${fmt(next.radius*2)} m</p>${buy(1,next.price)}`:'Fully equipped'}
      <details><summary>Tool ladder · ${s.tier+1} / ${tiers.length}</summary>
      <ol>${tiers.map((t,i)=>`<li class="${i===nextIndex?'next':i<=s.tier?'owned':''}">${t.name}</li>`).join('')}</ol></details></section>`
    function vehicle(isAir:boolean){
      const n=isAir?s.air:s.truck,items=isAir?aircraft:truckLevels
      const next=items[n+1]||(free?items[Number(isAir)]:undefined)
      const value=(item:typeof items[number])=>item.name+' · '+fmt(item.speed*3.6*factor(s,isAir?'rotor':'engine'))+' km/h'
      return `<div class="card"><small>LEVEL ${n} / ${items.length-1}</small><h3>${isAir?'Aircraft':'Truck'}</h3>
        <p>${isAir?'Drop water from above.':'Reach calls faster. The Pumper adds a roof hose.'}</p>
        <strong>${value(items[n])}${next?' → '+value(next):' · MAX'}</strong>${next?buy(isAir?4:2,next.price):''}</div>`
    }
    const world=input.command||!!input.office
    const note=world?'Simulation paused':tabs[tab]==='Air'&&!s.air?'Buy a helicopter in Vehicles to use these upgrades':tabs[tab]==='Truck'&&s.truck<2?'Roof upgrades require the Pumper':'Select a level to preview it   ·   ← → Switch tabs'
    content.classList.toggle('bench',!world)
    if(!world&&s.run&&!advanced){
      content.innerHTML=`<header><h2>Shop</h2><b>$${s.money.toLocaleString('en-US')}</b><button data-close>E · Close</button></header>${quickShop(s,cleared())}`
      return
    }
    const group=tabs[tab]
    const parts=list()
    const title=group==='Hose'?tier.name:group==='Truck'?truckLevels[s.truck].name:group==='Air'?(s.air?aircraft[s.air].name:'Aircraft'):group==='City'?'Contracts':group==='Water'?'Hydrant':group
    const bench=()=>group==='Vehicles'?`<div class="cards">${vehicle(false)+vehicle(true)}<button class="recall" data-buy="3">3 · Recall vehicles</button></div>`:
      `<section class="split"><section class="kit">
        <section class="tree">
          <figure>${illustration(group,s.tier)}<figcaption>${title}</figcaption></figure>
          <section class="paths">${parts.map(branch).join('')}</section>
        </section>
        ${tab===0?ladder:''}</section>${detail(parts[selected],selected)}</section>`
    content.innerHTML=`<header><h2>${input.command?'WORLD DISPATCH':input.office==='police'?'POLICE WORKBENCH':input.office?'STATION':'Workbench'}</h2><b>${free?'SANDBOX':'$'+s.money.toLocaleString('en-US')}</b><button data-close>${input.command?'J':'E'} · Close</button></header>
      ${world?'':`<div class="tabs">${tabs.map((t,i)=>`<button data-tab="${i}" aria-pressed="${tab===i}">${t==='Air'?'Aircraft':t==='City'?'Pay':t}</button>`).join('')}</div>`}
      ${input.office==='crew'&&input.visit>=0?'<button data-workbench>Open equipment workbench →</button>':''}
      ${world?worldBoard(s,local,input.visit,input.office):bench()}
      ${advanced&&!world?'<button data-advanced>Quick shop</button>':''}<output aria-live="polite">${feedback||note}</output>`
  }
  return ()=>{
    if(input.command&&account.free()){input.closeShop();return}
    panel.hidden=!input.shop
    if(!input.shop){opened=false;return}
    if(!opened||document.pointerLockElement){
      advanced=false
      opened=true
      if(document.pointerLockElement)document.exitPointerLock()
      change(0)
    }
    if(input.tabStep){if(!input.office&&!input.command)change(tab+input.tabStep);input.tabStep=0}
    if(input.choice)action(input.choice)
  }
}
