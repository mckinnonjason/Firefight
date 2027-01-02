import {fun} from '../data/fun'
import {sound as cfg} from '../data/effects'

export function audio(){
  const slider=document.querySelector<HTMLInputElement>('#volume')!
  const display=document.querySelector<HTMLOutputElement>('#volumeValue')!
  const key='firehouse.volume'
  slider.value=String(cfg.volume)
  try{slider.value=localStorage.getItem(key)??slider.value}catch{}
  let ctx:AudioContext|undefined,master:GainNode,buffer:AudioBuffer
  let water:GainNode,steam:GainNode,fire:GainNode
  function volume(){
    display.value=slider.value+'%'
    if(ctx)master.gain.setTargetAtTime(cfg.master*slider.valueAsNumber/100,ctx.currentTime,cfg.fade)
  }
  slider.oninput=volume
  slider.onchange=()=>{try{localStorage.setItem(key,slider.value)}catch{}}
  volume()
  function noise(hz:number,loop=true,length=cfg.pop.length){
    const c=ctx!,source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain()
    source.buffer=buffer
    source.loop=loop
    filter.type='bandpass'
    filter.frequency.value=hz
    gain.gain.value=0
    source.connect(filter).connect(gain).connect(master)
    source.start()
    if(!loop)source.stop(c.currentTime+length)
    return gain
  }
  const play=document.querySelector('main button')!
  play.addEventListener('click',()=>{
    if(!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext()
      master=ctx.createGain()
      master.connect(ctx.destination)
      volume()
      buffer=ctx.createBuffer(1,ctx.sampleRate*cfg.noiseSeconds,ctx.sampleRate)
      const samples=buffer.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
      water=noise(cfg.spray.hz)
      steam=noise(cfg.steam.hz)
      fire=noise(cfg.fire.hz)
    }
    void ctx.resume()
  })
  function cue(kind:'cash'|'out'|'buy',pitch=1){
    if(!ctx||!slider.valueAsNumber)return
    const c=ctx,t=c.currentTime,s=cfg[kind],osc=c.createOscillator(),gain=c.createGain()
    osc.frequency.setValueAtTime(s.start*pitch,t)
    osc.frequency.exponentialRampToValueAtTime(s.end*pitch,t+s.length)
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(s.gain,t+cfg.fade)
    gain.gain.linearRampToValueAtTime(0,t+s.length)
    osc.connect(gain).connect(master)
    osc.start(t)
    osc.stop(t+s.length)
  }
  function mix(dt=0,spraying=false,vapor=0,distance=Infinity){
    if(!ctx)return
    const t=ctx.currentTime,near=Math.max(0,1-distance/cfg.falloff)
    water.gain.setTargetAtTime(spraying?cfg.spray.gain:0,t,cfg.fade)
    steam.gain.setTargetAtTime(vapor*cfg.steam.gain,t,cfg.fade)
    fire.gain.setTargetAtTime(near*cfg.fire.gain,t,cfg.fade)
    if(near&&Math.random()<dt*cfg.crackleRate){
      const gain=noise(cfg.pop.hz,false).gain
      gain.setValueAtTime(near*cfg.pop.gain,t)
      gain.linearRampToValueAtTime(0,t+cfg.pop.length)
    }
  }
  new MutationObserver(()=>{if(document.querySelector<HTMLElement>('#hud')!.hidden)mix()})
    .observe(document.querySelector('#hud')!,{attributes:true,attributeFilter:['hidden']})
  function rumble(kind:'launch'|'impact'){
    if(!ctx||!slider.valueAsNumber)return
    const s=cfg[kind],t=ctx.currentTime
    const level=noise(s.hz,false,s.length).gain
    level.setValueAtTime(0,t)
    level.linearRampToValueAtTime(s.gain,t+cfg.fade)
    level.exponentialRampToValueAtTime(.001,t+s.length)
  }
  let last=-Infinity,streak=0
  function patch(time:number,block:boolean){
    streak=time-last<=fun.streak?Math.min(8,streak+1):0
    last=time
    cue('out',1+streak*.13)
    if(block)cue('cash',1.4)
  }
  return {mix,cue,rumble,patch}
}
