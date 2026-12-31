import {tiers,truckLevels,aircraft} from '../data/district'
import type {progress} from '../meta/progress'

export function workshop(account:ReturnType<typeof progress>){
  const panel=document.querySelector<HTMLElement>('#panel')!
  const content=panel.querySelector('article')!
  let feedback=''
  return (open:boolean,choice:number,park:()=>void,land:()=>void)=>{
    panel.hidden=!open
    if(!open){feedback='';return}
    const state=account.state(),free=account.free()
    if(choice===1||choice===2)feedback=account.buy(choice===1?'tier':'truck')
    if(choice===3){park();land();feedback='Vehicles returned to base'}
    if(choice===4)feedback=account.buy('air')
    const tier=tiers[state.tier],truck=truckLevels[state.truck]
    const next=(list:{name:string,price:number}[],n:number)=>{
      const item=list[free?(n+1)%list.length:n+1]
      return item?item.name+(free?'':'  ·  $'+item.price):'Max level'
    }
    const markup=`<small>STATION 01 &nbsp; / &nbsp; ${free?'SANDBOX':'CAREER · $'+state.money}</small>
    <h2>WORKBENCH</h2>
    <div><kbd>1</kbd> ${next(tiers,state.tier)}<small>Current · ${tier.name} &nbsp; / &nbsp; ${tier.range} m range</small></div>
    <div><kbd>2</kbd> ${next(truckLevels,state.truck)}<small>Current · ${truck.name} &nbsp; / &nbsp; ${Math.round(truck.speed*3.6)} km/h</small></div>
    <div><kbd>3</kbd> Recall vehicles</div>
    <div><kbd>4</kbd> ${next(aircraft,state.air)}<small>Helipad · ${aircraft[state.air].name}</small></div>
    <h3>${feedback||(free?'Cycle through free equipment':'Press a number to purchase')}</h3>
    <kbd>E</kbd> Leave workbench`
    if(content.dataset.view!==markup){
      content.innerHTML=markup
      content.dataset.view=markup
    }
  }
}
