import {player,qualityLevels} from '../data/config'

export function preferences(){
  const quality=document.querySelector<HTMLSelectElement>('#quality')!
  const slider=document.querySelector<HTMLInputElement>('#sensitivity')!
  const gain=document.querySelector<HTMLOutputElement>('#gain')!
  const effects=document.querySelector<HTMLInputElement>('#motionEffects')!
  const base=player.sensitivity
  try{
    const data=JSON.parse(localStorage.getItem('firehouse.preferences')||'{}')
    if(Number.isInteger(data.quality)&&qualityLevels[data.quality])quality.selectedIndex=data.quality
    if(Number.isFinite(data.gain))slider.value=String(data.gain)
    if(typeof data.motionEffects==='boolean')effects.checked=data.motionEffects
  }catch{}
  function adjust(){
    player.sensitivity=base*slider.valueAsNumber/100
    gain.value=slider.value+'%'
  }
  function save(){
    try{localStorage.setItem('firehouse.preferences',JSON.stringify({quality:quality.selectedIndex,gain:slider.valueAsNumber,motionEffects:effects.checked}))}catch{}
  }
  adjust()
  slider.oninput=adjust
  slider.onchange=save
  effects.onchange=save
  quality.addEventListener('change',save)
  return {quality,level:()=>qualityLevels[quality.selectedIndex]}
}
