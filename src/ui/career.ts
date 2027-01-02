import {record} from './street'
import {fun} from '../data/fun'
import {goals,economy as e} from '../data/career'
import {tiers} from '../data/district'
import type {Career} from '../meta/backup'
import {level} from '../meta/economy'
import {clues,required} from '../meta/world'

export function careerHud(){
  const el=(id:string)=>document.getElementById(id)!
  const list=el('goals')
  let previous=''
  function update(s:Career,free:boolean,show:boolean,time:number){
    list.hidden=free||!show
    const key=[s.completedCalls,s.money,s.tier,s.rescues,free,s.claimed.length,s.world.victory,clues(s),s.run?.won,s.run?.helpers,show].join('/')
    if(key===previous)return
    previous=key
    if(s.run?.won){list.innerHTML=record(s);return}
    const next=tiers[s.tier+1],toLevel=e.callsPerLevel-s.completedCalls%e.callsPerLevel
    const preview=free?'':(next?next.name+' · $'+(s.run?fun.prices[s.tier+1]:next.price):'All tools owned')
    const world=!s.run||s.blaze.filter(n=>!n).length>=fun.unlock.world
    list.innerHTML=(s.run?record(s):'')+'<div>'+preview+'</div>'+(world?'<div>J · Cities '+clues(s)+'/'+required+'</div>':'')+`<strong>DISTRICT ${level(s)} · ${toLevel} to next level</strong>`+
      goals.map(g=>`<div class="${s.claimed.includes(g.label)?'done':''}">${g.label} · ${s.claimed.includes(g.label)?'✓ +$'+g.reward:Math.min(s[g.stat],g.target)+' / '+g.target+' · $'+g.reward}</div>`).join('')
  }
  return {update}
}
