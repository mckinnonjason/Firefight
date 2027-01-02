import {fun,rank} from '../data/fun'
import {blaze} from '../data/blaze'
import {upgrades,type Upgrade} from '../data/career'
import {truckLevels,aircraft} from '../data/district'
import type {Career} from '../meta/backup'
import {tool,price,factor,increment} from '../meta/economy'
import {illustration} from './equipment'

export const quickKeys:Upgrade[]=['power','range','width','run','contract','crew']
export const helperCost=(n:number)=>Math.round(fun.crewPrice*fun.crewGrowth**n)
export function quickShop(s:Career,n:number){
  const r=s.run!,current=tool(s),i=s.tier+1
  const button=(id:string,cost:number,gate=0,label='Buy')=>`<button ${id} ${n<gate||s.money<cost?'disabled':''}>${n<gate?gate-n+' fires left':cost>s.money?'Need $'+(cost-s.money).toLocaleString():label+' · $'+cost.toLocaleString()}</button>`
  const secs=(power:number)=>(blaze.heat*(r.hard?fun.hardHeat:1)/power).toFixed(2)+' s'
  const card=(name:string,stat:string,cta:string)=>`<section><h3>${name}</h3><p>${stat}</p>${cta}</section>`
  const next=i<fun.prices.length?tool(s,i):null
  const hero=`<section class="featured">${illustration('Hose',next?i:s.tier)}<section><small>${current.name.toUpperCase()} → ${next?.name.toUpperCase()||'MAX'}</small>
    <h3>${next?'Get the '+next.name:'Deluge equipped'}</h3>
    <p>${next?'One fire · '+secs(current.power)+' → '+secs(next.power)+' &nbsp; / &nbsp; '+current.range+' → '+next.range+' m':'Full pressure.'}</p></section>
    ${next?button('data-buy="1"',next.price,fun.gates[i],'Equip'):''}</section>`
  if(!s.tier)return s.world.local[0].clear?hero:'<h3>Put out the station fire first.</h3>'
  const parts=quickKeys.flatMap((k,index)=>{
    if(k==='crew'&&!r.helpers)return []
    const u=upgrades[k],level=s.levels[k],v=factor(s,k),step=increment(s,k)
    const stat=(j:number)=>k==='crew'?Math.round(100*(v+j*step)*rank(level+j).power)+'%':k==='power'?secs(current.power*(v+j*step)/v):k==='range'?current.range+j*step+' m':k==='width'?(current.radius*2*(v+j*step)/v).toFixed(1)+' m':Math.round((v+j*step)*100)+'%'
    const name=['Power','Range','Width','Run speed','Fire pay',rank(level).name][index]
    return [card(name+' · '+level+(k==='power'&&level>=fun.burst?' + burst':''),(k==='power'?'One fire · ':'')+stat(0)+' → '+stat(1),level<u.max?button('data-quick="'+index+'"',price(k,level)):'Max')]
  })
  if(n>=fun.unlock.crew)parts.push(card('Hire firefighter',r.helpers+' on duty',r.helpers<fun.crewLimit?button('data-hire',helperCost(r.helpers)):'Fully staffed'))
  const truck=truckLevels[s.truck+1]
  if(n>=fun.unlock.truck&&truck)parts.push(card('Truck',truck.name,button('data-buy="2"',truck.price)))
  const air=aircraft[s.air+1]
  if(n>=fun.unlock.air&&air)parts.push(card('Aircraft',air.name,button('data-buy="4"',air.price)))
  return hero+'<section class="quick">'+parts.join('')+'</section>'+(n>=fun.unlock.air?'<button data-advanced>All upgrade paths →</button>':'')
}
