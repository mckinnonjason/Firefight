import {blocks,terrain,fun} from '../data/fun'
import {tiers,truckLevels,aircraft} from '../data/district'
import {newCareer} from './backup'
import {factor,tool,price,purchase} from './economy'
import {blaze} from '../data/blaze'

// Deterministic active route. Travel and aiming time are assumptions, not telemetry.
export function simulate(){
  const s=newCareer(),events:{seconds:number,item:string,patches:number}[]=[]
  let t=fun.opening+blaze.heat/tool(s).power,n=0
  function buy(item:string,cost:number){
    if(cost>s.money)return false
    s.money-=cost
    events.push({seconds:Math.round(t),item,patches:n})
    return true
  }
  s.money=fun.prices[1]
  buy(tiers[1].name,s.money)
  s.tier=1
  const tracks=['contract','power','range','width','run','crew'] as const
  for(const block of blocks){
    const manual=Math.ceil(block.ids.length*fun.auto)
    for(const [index,id] of block.ids.entries()){
      const item=tool(s),tile=terrain[id]
      if(index<manual)t+=fun.aimSeconds+blaze.heat*tile.toughness/item.power
      n++
      s.money+=Math.round(blaze.reward*tile.pay*factor(s,'contract'))
      if(index+1===block.ids.length)s.money+=fun.bonus
      const next=s.tier+1
      if(n>=fun.gates[next]&&buy(tiers[next].name,fun.prices[next]))s.tier++
      if(n>=fun.unlock.crew&&!s.run!.helpers&&buy('Volunteer',fun.crewPrice))s.run!.helpers++
      if(n>=fun.unlock.truck&&s.truck<2&&buy(truckLevels[s.truck+1].name,truckLevels[s.truck+1].price))s.truck++
      if(n>=fun.unlock.air&&s.air<2&&buy(aircraft[s.air+1].name,aircraft[s.air+1].price))s.air++
      if(t-events.at(-1)!.seconds>=fun.shoppingInterval){
        const [key]=tracks.filter(k=>k!=='crew'||s.run!.helpers).sort((a,b)=>price(a,s.levels[a])-price(b,s.levels[b]))
        if(key&&purchase(s,key).count)buy(key,0)
      }
    }
  }
  const finish=Math.round(t)
  const gap=Math.max(...[...events,{seconds:finish}].map((e,i)=>e.seconds-(events[i-1]?.seconds??0)))
  return {events,finish,gap,tier:s.tier,limit:fun.maxGap}
}
