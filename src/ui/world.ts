import {cities,civilians,originLeads,world as w,posts} from '../data/world'
import {calls} from '../data/district'
import {caseTime,attackTime,flow,hireCost,clues,income,required,postCost,ready,type Unit,type Post} from '../meta/world'
import type {Career} from '../meta/backup'
import {price} from '../meta/economy'
import {policeFactor,localFactor,stationKeys,type Department} from '../meta/world'
import {upgrades} from '../data/career'

export function worldBoard(s:Career,local=false,visit=-1,office:Department|''=''){
  const b=s.world,count=clues(s)
  const staff=(i:number,unit:Unit)=>{
    const cost=hireCost(s,i,unit),n=b.cities[i][unit],full=n>=w.maxStaff
    return `<button data-unit="${unit}" data-city="${i}" ${full||cost>s.money?'disabled':''}>
      ${unit==='crew'?'Crew':'Police'} ${n} · ${full?'MAX':'+1 $'+cost}</button>`
  }
  function policeDesk(i:number){
    const cedar=i===cities.length
    const levels=cedar?b.cedarPolice:b.cities[i].levels
    const staff=cedar?b.local.reduce((n,c)=>n+c.police,0):b.cities[i].police
    const cards=(['watch','intercept','bounty'] as const).map(k=>{
      const u=upgrades[k],n=levels[k],cost=price(k,n)
      const value=cedar?policeFactor(s,k):localFactor(s,i,k)
      const stat=(v:number)=>k==='watch'?Math.round(w.attackTime*v)+' s':k==='bounty'?Math.round(v*100)+'%':Math.round((cedar?posts.recovery:w.caseTime/Math.max(1,staff))/v)+' s'
      const max=n>=u.max
      return `<section><small>LEVEL ${n}</small><h3>${k==='intercept'&&cedar?'Patrol recovery':u.name}</h3>
        <p>${k==='watch'?'Time before another attack':k==='bounty'?'Arrest reward':cedar?'Rest after an arrest · One patrol':'Time to arrest a cell'}</p>
        <strong>${stat(value)}${max?'':' → '+stat(value+u.step)}</strong>
        <button data-skill="${k}" ${!staff||cost>s.money||max?'disabled':''}>${max?'Max level':!staff?'Hire a patrol first':'Train · $'+cost}</button></section>`
    })
    return `<div class="policeDesk">${cards.join('')}</div>`
  }
  if(office&&visit>=0&&visit<cities.length){
    const city=b.cities[visit],staffed=city[office]>0
    const dept=office==='crew'?'Fire station':'Police station'
    return `<div class="world office"><h3>${cities[visit].name} · ${dept}</h3>
    <p>${staffed?'On duty · '+city[office]:'Open this station by hiring your first '+(office==='crew'?'crew.':'patrol.')}</p>
    <footer>${staff(visit,office)}</footer>
    ${office==='police'?policeDesk(visit):staffed?stationKeys.filter(k=>upgrades[k].tab==='Crews').map(k=>{
      const u=upgrades[k],n=city.levels[k],cost=price(k,n)
      return `<div class="card"><h3>${u.name} · Lv ${n}</h3><p>${u.help}</p>
        <button data-skill="${k}" ${cost>s.money||n>=u.max?'disabled':''}>${n>=u.max?'Max level':'+'+Math.round(u.step*100)+'% · $'+cost}</button></div>`
    }).join(''):''}</div>`
  }
  const secured=b.cities.filter(c=>c.secure).length
  const leads=b.local.slice(1).filter(a=>a.lead).length
  function localButton(i:number,k:Post){
    const price=postCost(s,i,k),a=b.local[i],full=a[k]>=posts.max
    return `<button data-post="${k}" data-city="${i}" ${full||price>s.money||k==='tank'&&!a.crew?'disabled':''}>${k==='crew'?'Crew':k==='tank'?'Tank':'Police'} ${a[k]} · ${full?'MAX':'$'+price}</button>`
  }
  const blocks=civilians.map(c=>{
    const a=b.local[c.index]
    const status=a.clear?b.victory||b.operation?'Safe':'Threat in '+Math.ceil(a.timer)+'s':'On fire'
    const cop=a.police?(a.rest?' · Police ready in '+Math.ceil(a.rest)+'s':' · Police ready'):''
    return `<div class="region block ${a.clear?'safe':''}">
      <div><h3>${calls[c.index].name}</h3><small>${c.name} · ${a.evacuated?'safe':'needs help'}</small>
      <strong>${status}${cop}</strong></div>
      <footer>${a.lead?(office==='crew'?localButton(c.index,'crew')+localButton(c.index,'tank'):office==='police'?localButton(c.index,'police'):'Crew '+a.crew+' · Police '+a.police):'Save this neighborhood to open a post.'}</footer></div>`
  }).join('')
  if(office){
    const cost=price('crew',s.levels.crew)
    const partner=office==='crew'?`<button data-partner ${s.money<cost?'disabled':''}>Hydrant crew · Lv ${s.levels.crew} · +10% pressure · $${cost}</button>`:''
    return `<div class="world office"><h3>Cedar · ${office==='crew'?'Fire station':'Police station'}</h3>${partner}${office==='police'?policeDesk(cities.length):''}${blocks}</div>`
  }
  const rows=b.cities.map((c,i)=>{
    const town=cities[i],rate=flow(s,i)
    const time=c.heat?c.heat/rate:(c.police?caseTime(s,i):attackTime(s,i))-c.clock
    const left=Number.isFinite(time)?Math.max(0,Math.ceil(time))+'s':''
    const grant=Math.round(town.grant*localFactor(s,i,'grants'))
    const status=c.secure?'Cell arrested':c.heat?
      (rate?'Containment in '+left:'No crew')+' · Earn $'+grant:
      (c.police?'Arrest in ':'Reignition in ')+left
    const percent=Math.ceil(c.heat/town.fire*100)
    return `<div class="region ${c.secure?'safe':''}">
      <div><h3>${town.name}</h3><small>${town.hazard}</small></div>
      <div><strong>${status}</strong><meter min="0" max="100" value="${percent}" aria-label="${town.name} fire"></meter>
      <small>${c.secure?'Rebuilding':percent+'% burning'}</small></div>
      <footer><button data-visit="${i}">Visit ${town.name} →</button></footer></div>`
  }).join('')
  const evidence=[...originLeads.map((text,i)=>[calls[i+1].name,b.local[i+1].lead?text:'Save this district to recover evidence.']),
    ...cities.map((c,i)=>[c.name,b.cities[i].secure?c.lead:'Contain the fire and deploy police.'])]
  return `<div class="world">
    <div class="case"><small>GLOBAL RESPONSE  /  THE EMBER RING</small>
    <h3>${b.victory?'Broadcast stopped · +$'+w.finalReward+' awarded':b.operation?'Last Signal · Final operation':'Stop the final ignition order'}</h3>
    <p>${b.victory?'The network is down. Use R nearby to repeat a mission.':b.operation?
      ready(s)?'Return to the station camera desk and press E to stop the broadcast.':'Put out the five coordinated fires. Police will hold cleared sites. Then transmit your evidence from the station camera desk.':
      count===required?'Launch Last Signal to face five simultaneous fires with your teams. All case progress is saved.':'An arson network struck every city. Save Cedar’s five sites, then help police arrest the five regional cells.'}</p>
    <strong>${leads}/${originLeads.length} local leads &nbsp; · &nbsp; ${secured}/${cities.length} arrests &nbsp; · &nbsp; $${income(s)} every ${w.incomePeriod}s</strong>
    <button data-finale ${b.victory||b.operation||count<required?'disabled':''}>${b.victory?'Case closed':b.operation?'Operation active':'Launch Last Signal · '+count+'/'+required}</button></div>
    <div class="switch"><button data-board="world" aria-pressed="${!local}">Regional cities</button>
    <button data-board="local" aria-pressed="${local}">Cedar posts · ${leads}/${originLeads.length}</button></div>
    ${local?`<button data-visit="${cities.length}">Visit Cedar stations →</button><p>Crews fight outdoor fires. Water tanks boost pressure and coverage. Each patrol stops a new attack, then rests. More police shorten recovery. Close the panel to resume.</p>${blocks}`:
    `<p>Visit a city and walk to its fire or police counter to set up a station. J returns to Cedar.</p>${rows}`}
    <details><summary>Evidence file · ${count} of ${required}</summary>
    ${evidence.map(([name,text])=>`<p><strong>${name}</strong> · ${text}</p>`).join('')}</details>
    <details><summary>Rescue calls · ${b.local.filter(a=>a.evacuated).length} safe</summary>
    ${civilians.map(c=>`<p>${calls[c.index].name} · ${c.name} · ${b.local[c.index].evacuated?'Safe':'Needs evacuation'}</p>`).join('')}</details>
  </div>`
}
