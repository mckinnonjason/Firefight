import './street.css'
import {Vector3,type PerspectiveCamera} from 'three'
import {blocks,fun,blockOf,finds} from '../data/fun'
import {patches} from '../data/blaze'
import {bench,calls,distance,tiers,type Point} from '../data/district'
import type {Career} from '../meta/backup'

export function streetHud(){
  const el=(id:string)=>document.getElementById(id)!
  const hud=el('hud'),box=document.createElement('div')
  box.id='street'
  box.innerHTML='<strong></strong><progress></progress><small></small>'
  hud.append(box)
  const arrow=document.createElement('div')
  arrow.id='bearing'
  arrow.textContent='➤'
  hud.append(arrow)
  const next=document.createElement('div')
  next.id='saving'
  el('balance').after(next)
  const bar=box.querySelector('progress')!,objective=box.querySelector('strong')!,label=box.querySelector('small')!
  let value=-1,previous=-1,idle=0
  function update(s:Career,pos:Point & {y:number},yaw:number,dt:number,show:boolean){
    const run=s.run
    hud.classList.toggle('newRun',!!run)
    box.hidden=next.hidden=arrow.hidden=true
    if(!run)return
    const count=s.blaze.reduce((n,v)=>n+Number(!v),0)
    const intro=!s.world.local[0].clear&&!s.tier
    let target:Point|undefined=intro?calls[0]:undefined
    const buying=!intro&&!s.tier
    const atBench=pos.y<3&&distance(pos,bench)<=bench.reach
    if(buying)target=pos.z>bench.approach.z&&Math.abs(pos.x)>bench.reach?bench.approach:bench
    const street=blocks[0].ids.some(i=>s.blaze[i])
    let best=Infinity,block=blocks[0]
    if(s.tier)for(const i of street?block.ids:s.blaze.keys()){
      if(!s.blaze[i])continue
      const d=distance(pos,patches[i])
      if(d<best){target=patches[i];best=d;block=blocks[blockOf[i]]}
    }
    if(!show)return target
    box.hidden=false
    if(count!==previous){previous=count;idle=0}else idle+=dt
    const total=block.ids.length,n=block.ids.filter(i=>!s.blaze[i]).length
    const complete=count===patches.length
    objective.textContent=intro?'Put out the station fire':!s.tier?'Buy the Squirt':complete?'Streets restored!':(street?'Clear your street':block.name)+' · '+n+'/'+total
    bar.hidden=!s.tier
    bar.max=total;bar.value=n
    label.textContent=intro?(distance(pos,calls[0])>5?'Walk closer':'Left click to spit') :atBench&&buying?'E  ·  Open workbench':buying?'Walk into the WORKSHOP bay':count>=fun.unlock.world?'J  ·  Cities':''
    label.hidden=!label.textContent
    if(target&&(buying?!atBench:street||idle>=fun.assist||count>=patches.length*.9)){
      arrow.hidden=false
      const angle=Math.atan2(target.x-pos.x,pos.z-target.z)+yaw
      arrow.style.transform='translateX(-50%) rotate('+(angle-Math.PI/2)+'rad)'
      arrow.title=Math.round(distance(target,pos))+' m'
    }
    const cost=fun.prices[s.tier+1]
    next.hidden=!cost||intro
    if(cost){
      const gate=fun.gates[s.tier+1]
      next.textContent=tiers[s.tier+1].name+' · '+(gate>count?(gate-count)+' more fires':'$'+cost.toLocaleString())
      next.style.setProperty('--saved',Math.min(100,100*s.money/cost)+'%')
    }
    if(value<0)value=s.money
    value+=Math.sign(s.money-value)*Math.min(Math.abs(s.money-value),Math.ceil(Math.abs(s.money-value)*dt*12))
    el('balance').textContent='$'+value.toLocaleString('en-US')
    return target
  }
  function reward(point:Vector3,cash:number,camera:PerspectiveCamera,celebrate:string){
    const p=point.clone().setY(point.y+1.4).project(camera)
    const x=p.z>1?innerWidth/2:Math.max(70,Math.min(innerWidth-70,(p.x+1)*innerWidth/2))
    const y=p.z>1?innerHeight/2:Math.max(100,Math.min(innerHeight-60,(1-p.y)*innerHeight/2))
    const dest=el('balance').getBoundingClientRect()
    const tag=document.createElement('div')
    tag.className='payFly'
    tag.textContent='+$'+cash
    tag.style.left=x+'px';tag.style.top=y+'px'
    hud.append(tag)
    tag.animate([{transform:'translate(-50%,0)'},{transform:'translate(-50%,-40px)',offset:.46},{transform:'translate('+(dest.left-x)+'px,'+(dest.top-y)+'px) scale(.6)',opacity:0}],{duration:850,easing:'ease-out'}).onfinish=()=>tag.remove()
    el('balance').animate([{color:'#fff'},{color:'#65ffc2'}],450)
    if(celebrate){
      box.animate([{boxShadow:'0 0 45px #65ffc2'},{boxShadow:'none'}],800)
      const banner=document.createElement('div')
      banner.className='celebrate';banner.textContent=celebrate+' cleared!'
      hud.append(banner)
      banner.animate([{opacity:1},{opacity:1,offset:.66},{opacity:0}],3000).onfinish=()=>banner.remove()
    }
  }
  return {update,reward}
}
export function record(s:Career){
  const r=s.run!
  const n=s.blaze.filter(v=>!v).length
  const badges=[n>0,n>=12,n>=100,n>=500,n===patches.length,s.tier>=1,s.tier>=3,s.tier>=7,r.helpers>0,s.rescues>0,s.truck>=2,s.air>0]
  const names=['First splash','Street smart','Century','Half a thousand','All clear','Spit happens','Bucket list','Foam party','Extra hands','Good neighbor','Pump it up','Air mail']
  const summary=r.won?'<h2>Streets restored!</h2>'+n+' fires · '+Math.floor(r.seconds/60)+' min '+Math.floor(r.seconds%60)+' s<div>Favorite tool · '+tiers[r.usage.indexOf(Math.max(...r.usage))].name+'</div><div>Try a Hard career under + New game</div><div>Enter · Continue</div>':''
  return summary+'<strong>Lost & found</strong>'+finds.map((i,j)=>'<div>'+(!s.blaze[i]?fun.finds[j]:'? · '+blocks[blockOf[i]].name)+'</div>').join('')+
    '<strong>Badges · '+badges.filter(Boolean).length+'/'+badges.length+'</strong><div>'+names.filter((_,i)=>badges[i]).join(' · ')+'</div>'
}
