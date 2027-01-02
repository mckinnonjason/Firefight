import {fun} from '../data/fun'
import {economy as e,goals,upgrades,type Upgrade} from '../data/career'
import {tiers,rescueSite} from '../data/district'
import type {Career} from './backup'

export const level=(s:Career)=>1+Math.floor(s.completedCalls/e.callsPerLevel)
export const increment=(s:Career,k:Upgrade)=>s.run?({power:fun.powerStep,width:fun.widthStep,run:fun.runStep,contract:fun.payStep} as Partial<Record<Upgrade,number>>)[k]??upgrades[k].step:upgrades[k].step
export const factor=(s:Career,k:Upgrade)=>1+s.levels[k]*increment(s,k)
export function tool(s:Career,t=s.tier){
  const base=s.run?{...tiers[t],price:fun.prices[t],power:fun.powers[t],radius:fun.widths[t]}:tiers[t]
  return {...base,range:base.range+upgrades.range.step*s.levels.range,
    power:base.power*factor(s,'power'),radius:base.radius*factor(s,'width')}
}
export const price=(k:Upgrade,n:number)=>Math.round(upgrades[k].cost*e.growth**n)
export function quote(s:Career,k:Upgrade,max:boolean,free:boolean){
  const start=s.levels[k],limit=upgrades[k].max
  const requested=max?(free&&!isFinite(limit)?e.freeBatch:limit-start):1
  let count=0,cost=0
  while(count<requested&&start+count<limit){
    const next=free?0:price(k,start+count)
    if(cost+next>s.money)break
    cost+=next
    count++
  }
  return {cost,count}
}
export function purchase(s:Career,k:Upgrade,max=false,free=false){
  const q=quote(s,k,max,free)
  s.money-=q.cost
  s.levels[k]+=q.count
  return q
}
export function payout(s:Career,base:number,saved:number,district=level(s)){
  if(!saved)return 0
  return Math.round(base*(e.baseShare+(1-e.baseShare)*saved)*factor(s,'contract')*(1+(district-1)*e.levelPay))
}
export const rescuePay=(s:Career)=>Math.round(rescueSite.bonus*factor(s,'rescue'))
export function awardGoals(s:Career){
  const won=goals.filter(g=>s[g.stat]>=g.target&&!s.claimed.includes(g.label))
  const amount=won.reduce((sum,g)=>sum+g.reward,0)
  s.claimed.push(...won.map(g=>g.label))
  s.money+=amount
  return {won,amount}
}
