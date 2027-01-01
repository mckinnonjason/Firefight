import {goals,introductions,economy as e} from '../data/career'
import {flourish} from '../data/effects'
import {tiers} from '../data/district'
import type {Career} from '../meta/backup'
import {level} from '../meta/economy'
import {clues,required} from '../meta/world'

export function careerHud(){
  const el=(id:string)=>document.getElementById(id)!
  const results=el('results'),cash=el('cash'),list=el('goals')
  let previous='',until=0
  function update(s:Career,free:boolean,show:boolean,time:number){
    results.hidden=time>=until
    list.hidden=free||!show
    const key=[s.completedCalls,s.money,s.tier,s.rescues,free,s.claimed.length,s.world.victory,clues(s)].join('/')
    if(key===previous)return
    previous=key
    const next=tiers[s.tier+1],toLevel=e.callsPerLevel-s.completedCalls%e.callsPerLevel
    const tip=introductions.find(i=>i.calls>s.completedCalls)
    el('horizon').textContent=free?'':next?next.name+' · '+(s.money>=next.price?'Ready at bench':'$'+(next.price-s.money)+' to go'):
      tip?tip.label+' in '+(tip.calls-s.completedCalls)+' calls':'District '+(level(s)+1)+' in '+toLevel+' calls'
    el('controls').textContent=free?'B · Build   /   Esc · Guide':'G · Goals  /  J · World '+(s.world.victory?'✓':clues(s)+'/'+required)
    list.innerHTML=`<strong>DISTRICT ${level(s)} · ${toLevel} to next level</strong>`+
      goals.map(g=>`<div class="${s.claimed.includes(g.label)?'done':''}">${g.label} · ${s.claimed.includes(g.label)?'✓ +$'+g.reward:Math.min(s[g.stat],g.target)+' / '+g.target+' · $'+g.reward}</div>`).join('')
  }
  function show(s:Career,time:number,saved:number,rescue:string,pay:number,bonus:number,rewards:number,won:string[],free:boolean){
    const next=tiers[s.tier+1]
    const lines=[saved?'FIRE OUT':'BURNED OUT',Math.round(saved*100)+'% fuel saved  ·  '+rescue]
    if(!free){
      lines.push('City $'+pay+(bonus?'  ·  Rescue $'+bonus:'')+(rewards?'  ·  Goals $'+rewards:''))
      if(won.length)lines.push('✓ '+won.join(' · '))
      const intro=introductions.find(i=>i.calls===s.completedCalls)
      if(intro&&saved)lines.push(intro.tip)
      lines.push(next?next.name+'  ·  $'+s.money+' / $'+next.price:'All tools equipped')
    }
    results.textContent=lines.join('\n')
    if(next&&!free){
      const bar=document.createElement('progress')
      bar.max=next.price
      bar.value=s.money
      results.append(bar)
    }
    until=time+e.resultSeconds
    results.hidden=false
    results.animate([{transform:'translateX(-50%) scale('+flourish.scale+')',opacity:0},{transform:'translateX(-50%) scale(1)',opacity:1}],flourish.panelMs)
  }
  function earn(amount:number){
    cash.textContent='+$'+amount
    cash.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-'+flourish.rise+'px)'}],flourish.cashMs)
  }
  return {update,show,earn}
}
