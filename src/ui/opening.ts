import {fun} from '../data/fun'
import './opening.css'
import {PerspectiveCamera,Scene,WebGLRenderer,Vector3} from 'three'
import {story} from '../data/opening'
import type {training} from '../player/training'
import type {controller} from '../player/controller'

const clamp=(x:number)=>Math.max(0,Math.min(1,x))
const ease=(x:number)=>x*x*(3-2*x)
const continents=[
  'M-299 -126L-212 -218 -83 -223 -41 -159 -96 -103 -141 -65 -124 -11 -167 -30 -220 -103Z',
  'M-127 -26L-39 9 -76 82 -125 174 -131 114 -162 38Z',
  'M-20 -58L43 -101 125 -83 181 -16 133 11 106 107 54 127 33 38 -14 24 -48 -21Z',
  'M11 -99L57 -171 160 -222 281 -193 347 -69 239 12 212 -43 180 -58 91 -130Z',
  'M-69 -239L-6 -272 36 -229 -34 -163Z','M203 99L254 62 294 107 245 162 187 138Z'
].map(p=>new Path2D(p))

export function opening(game:ReturnType<typeof training>,input:ReturnType<typeof controller>['input']){
  const {account,sound}=game
  const overlay=document.querySelector<HTMLElement>('#opening')!
  const canvas=overlay.querySelector('canvas')!
  const caption=overlay.querySelector('#storyCaption')!
  const replay=document.querySelector<HTMLInputElement>('#replay')!
  const c=canvas.getContext('2d')!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const fly=new PerspectiveCamera(55,1,.1,300)
  const start=new Vector3(45,94,67),target=new Vector3()
  let elapsed=0,last=-1,skip=false
  const stop=(event:Event)=>{
    if(!input.cinematic||overlay.hidden||document.querySelector('main')?.hidden===false)return
    if(event instanceof KeyboardEvent&&event.code!=='Space'&&event.code!=='Enter')return
    event.preventDefault()
    event.stopImmediatePropagation()
    skip=true
  }
  window.addEventListener('keydown',stop,true)
  window.addEventListener('mousedown',stop,true)
  function disc(x:number,y:number,r:number,col:string){
    c.fillStyle=col
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
  }
  function glow(x:number,y:number,r:number,col:string){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col);g.addColorStop(1,'transparent')
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function sky(t:number){
    const g=c.createLinearGradient(0,0,0,810)
    g.addColorStop(0,'#030a1a');g.addColorStop(1,t<story.orbit?'#34597e':'#122340')
    c.fillStyle=g;c.fillRect(0,0,1440,810)
    for(let i=0;i<420;i++)disc(i*317%1440,i*i*37%810,i%3*.55,'#acd6ee')
  }
  function meteor(x:number,y:number,dx:number,dy:number,r:number){
    const g=c.createLinearGradient(x-dx,y-dy,x,y)
    g.addColorStop(0,'#ff440000');g.addColorStop(.8,'#ff531c');g.addColorStop(1,'#fffbb7')
    c.strokeStyle=g;c.lineWidth=r;c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x,y);c.stroke()
    glow(x,y,r*6,'#ff6026');disc(x,y,r,'#ff8d33');disc(x,y,r*.7,'#fff9bc')
  }
  function skyline(t:number){
    glow(917,189,190,'#5682ad');disc(917,189,68,'#f3e8ce')
    for(let layer=0;layer<3;layer++)for(let j=0;j<28;j++){
      const x=j*63-113+t*(layer+1)*3,y=370+layer*90+Math.sin(j*33+layer*16)*92
      c.fillStyle=['#264162','#172941','#0a162a'][layer]
      c.fillRect(x,y,65,500)
      for(let k=0;k<24;k++)if((k*j+layer)%5===2){
        c.fillStyle='#fac77b';c.fillRect(x+9+k%4*13,y+18+Math.floor(k/4)*22,6,10)
      }
    }
    c.fillStyle='#050c18';c.fillRect(0,613,1440,200)
    // Three hooded figures watch the synchronized launch from a rooftop.
    for(const x of [554,710,866]){
      const y=x===710?400:438
      disc(x,y,51,'#070f1b')
      c.fillStyle='#070f1b'
      c.beginPath();c.moveTo(x-45,y);c.lineTo(x-79,y+85);c.lineTo(x-96,643);c.lineTo(x+91,643);c.lineTo(x+75,y+82);c.lineTo(x+42,y);c.fill()
      c.strokeStyle='#ff652b';c.lineWidth=6
      c.beginPath();c.arc(x,y+109,25,-1.2,4);c.stroke()
      disc(x,y+109,7,'#ffa840')
    }
    if(t>=story.launch)for(let i=0;i<9;i++){
      const f=clamp((t-story.launch-i*.19)/2.2)
      if(f>0)meteor(260+i*115+(i-4)*26*f,490-710*f*f,(i-4)*12*f,-270*f,10+6*f)
    }
  }
  function orbit(t:number){
    c.save()
    c.translate(720,375)
    const zoom=.96+t*.018
    c.scale(zoom,zoom)
    glow(0,0,401,'#319df8')
    disc(0,0,289,'#81dbff');disc(0,0,284,'#105183')
    c.clip();c.save()
    c.translate(-20+t*5,0)
    c.fillStyle='#31988b'
    continents.forEach(p=>c.fill(p))
    c.restore()
    const shade=c.createRadialGradient(-160,-160,0,0,0,285)
    shade.addColorStop(0,'#68e2e840');shade.addColorStop(.76,'#010b2a77');shade.addColorStop(1,'#010b2ad9')
    c.fillStyle=shade;c.fillRect(-290,-290,580,580)
    for(let i=0;i<47;i++){
      const a=i*2.4,r=44+(i*67)%222,f=(t-i%9*.31)/1.6
      if(f<0)continue
      const x=Math.cos(a)*r,y=Math.sin(a)*r
      if(f<1)meteor(x+(1-f)*455,y-(1-f)*585,-122,157,9)
      else{
        const size=clamp((f-1)*3)
        glow(x,y,68*size+.01,'#ff5519')
        disc(x,y,(7+2*Math.sin(i+t*4))*size,'#ffb440')
      }
    }
    c.restore()
  }
  function frame(dt:number,renderer:WebGLRenderer,scene:Scene,camera:PerspectiveCamera){
    if(!input.cinematic){
      if(!replay.checked&&(account.free()||account.career.intro))return false
      input.cinematic=true
      replay.checked=false
      elapsed=0;last=-1;skip=false
    }
    overlay.hidden=false
    elapsed+=dt*story.duration/fun.opening
    if(skip||elapsed>=story.duration){
      overlay.hidden=true
      input.cinematic=false
      if(!account.free()&&!account.career.intro){account.career.intro=true;account.save()}
      return false
    }
    const chapter=story.captions.filter(([time])=>elapsed>=time).length-1
    if(last!==chapter){
      last=chapter
      const [at,title,text]=story.captions[chapter]
      if(at===story.launch)sound.rumble('launch')
      if(at===story.orbit||at===story.captions[3][0])sound.rumble('impact')
      caption.innerHTML='<small>'+title+'</small>'+text
    }
    const t=reduced?story.captions[chapter][0]+1:elapsed
    sound.mix(dt,false,0,t<story.descent?Infinity:story.duration-t)
    canvas.hidden=t>=story.descent
    if(!canvas.hidden){
      sky(t)
      if(t<story.orbit)skyline(t)
      else orbit(t-story.orbit)
    }else{
      const a=ease(clamp((t-story.descent)/(story.duration-story.descent)))
      fly.aspect=camera.aspect
      fly.fov=55+(camera.fov-55)*a
      fly.updateProjectionMatrix()
      fly.position.lerpVectors(start,camera.position,a)
      camera.getWorldDirection(target).multiplyScalar(18).add(camera.position)
      fly.lookAt(target)
      game.filmEffects(t)
      renderer.render(scene,fly)
    }
    return true
  }
  return frame
}
