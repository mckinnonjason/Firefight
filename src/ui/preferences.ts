import {player,qualityLevels} from '../data/config'

export function preferences(){
  const style=document.querySelector<HTMLSelectElement>('#style')!
  const quality=document.querySelector<HTMLSelectElement>('#quality')!
  const slider=document.querySelector<HTMLInputElement>('#sensitivity')!
  const gain=document.querySelector<HTMLOutputElement>('#gain')!
  const effects=document.querySelector<HTMLInputElement>('#motionEffects')!
  const base=player.sensitivity
  try{
    const data=JSON.parse(localStorage.getItem('firehouse.preferences')||'{}')
    if(data.style==='ink'||data.style==='country')style.value=data.style
    if(Number.isInteger(data.quality)&&qualityLevels[data.quality])quality.selectedIndex=data.quality
    if(Number.isFinite(data.gain))slider.value=String(data.gain)
    if(typeof data.motionEffects==='boolean')effects.checked=data.motionEffects
  }catch{}
  const preview=new URLSearchParams(location.search).get('style')
  if(preview==='ink'||preview==='classic'||preview==='country')style.value=preview
  function adjust(){
    player.sensitivity=base*slider.valueAsNumber/100
    gain.value=slider.value+'%'
  }
  function save(){
    try{localStorage.setItem('firehouse.preferences',JSON.stringify({style:style.value,quality:quality.selectedIndex,gain:slider.valueAsNumber,motionEffects:effects.checked}))}catch{}
  }
  adjust()
  slider.oninput=adjust
  slider.onchange=save
  effects.onchange=save
  quality.addEventListener('change',save)
  style.addEventListener('change',()=>{
    save()
    const url=new URL(location.href)
    if(url.searchParams.has('style')){
      url.searchParams.delete('style')
      history.replaceState(history.state,'',url)
    }
  })
  window.addEventListener('keydown',event=>{
    if(event.code!=='KeyV'||event.repeat||event.ctrlKey||event.altKey||event.metaKey||!document.querySelector('main')!.hidden)return
    style.selectedIndex=(style.selectedIndex+1)%style.options.length
    style.dispatchEvent(new Event('change'))
  })
  return {style,quality,level:()=>qualityLevels[quality.selectedIndex]}
}
