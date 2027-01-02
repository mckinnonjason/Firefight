import {patches,blaze} from '../data/blaze'
import {precinct} from '../data/station'
import {cleared,type Forest} from '../data/forest'
import {hydrants,extent,houses,pickups,roads,woods,bench,distance,helipad,type Point} from '../data/district'
import {roofs} from '../data/config'

export function districtMap(){
  const root=document.querySelector<HTMLElement>('#map')!
  const canvas=document.querySelector<HTMLCanvasElement>('#chart')!
  const ctx=canvas.getContext('2d')!
  const base=document.createElement('canvas')
  base.width=base.height=1056
  const bg=base.getContext('2d')!
  bg.translate(528,528)
  bg.scale(4,4)
  function rect(x:number,z:number,w:number,h:number,color:string){
    bg.fillStyle=color
    bg.fillRect(x-w/2,z-h/2,w,h)
  }
  rect(0,0,264,264,'#153746')
  for(let i=-120;i<=120;i+=10){
    rect(i,0,.13,264,'#285367')
    rect(0,i,264,.13,'#285367')
  }
  rect(0,0,132,132,'#255351')

  for(const x of roads.x){
    rect(x,0,roads.width,132,'#577183')
    rect(x,0,.25,132,'#acc2bb')
  }
  for(const z of roads.z){
    rect(0,z,132,roads.width,'#577183')
    rect(0,z,132,.25,'#acc2bb')
  }
  rect(0,0,40,32,'#455d71')
  for(const h of houses)rect(h.x,h.z,h.w,h.d,'#a5b8b9')
  for(const r of roofs)rect((r.left+r.right)/2,(r.front+r.back)/2,r.right-r.left,r.front-r.back,'#c76449')
  rect(0,-20,6,10,'#122940')
  rect(helipad.x,helipad.z,14,14,'#456073')
  let previous='',waypoint:Point|undefined
  let cursor:Point={x:0,z:0}
  const open=()=>root.classList.contains('expanded')&&!document.querySelector<HTMLElement>('#hud')!.hidden
  const clamp=(v:number)=>Math.max(-65,Math.min(65,v))
  const pin=()=>{waypoint={...cursor}}
  window.addEventListener('keydown',e=>{
    if(!open())return
    const step=e.shiftKey?5:1
    if(e.code==='ArrowUp')cursor.z=clamp(cursor.z-step)
    if(e.code==='ArrowDown')cursor.z=clamp(cursor.z+step)
    if(e.code==='ArrowLeft')cursor.x=clamp(cursor.x-step)
    if(e.code==='ArrowRight')cursor.x=clamp(cursor.x+step)
    if(e.code==='Enter')pin()
    if(e.code==='KeyC')waypoint=undefined
  })
  window.addEventListener('mousemove',e=>{
    if(!open()||!document.pointerLockElement)return
    cursor.x=clamp(cursor.x+e.movementX*.22)
    cursor.z=clamp(cursor.z+e.movementY*.22)
  })
  window.addEventListener('mousedown',e=>{
    if(!open()||e.button!==0)return
    if(!document.pointerLockElement){
      const r=canvas.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
      cursor={x:((e.clientX-r.left)/r.width-.5)*132,z:((e.clientY-r.top)/r.height-.5)*132}
    }
    pin()
  })
  function update(pos:Point,yaw:number,truck:Point,call:Point|undefined,items:boolean[],large:boolean,towers:Point[],air?:Point,monitor?:Point,rescue?:Point,pulling=false,showTruck=true,showAir=true,other:Point[]=[],civilians:Point[]=[],forest:Forest={},burning:{position:Point}[]=[],simple=false){
    if(large&&!open())cursor={x:pos.x,z:pos.z}
    if(!large&&waypoint&&distance(pos,waypoint)<2)waypoint=undefined
    const key=[pos.x.toFixed(2),pos.z.toFixed(2),yaw.toFixed(3),truck.x,truck.z,call?.x,call?.z,...items,large,monitor?.x,monitor?.z,cursor.x,cursor.z,waypoint?.x,waypoint?.z,air?.x,air?.z,towers.length].join('/')
    const view=[key,burning.length,...Object.keys(forest).map(i=>i+(forest[+i].heat?"fire":forest[+i].age?"down":"ok")),rescue?.x,rescue?.z,pulling,showTruck,showAir,...other.map(p=>p.x+','+p.z),...civilians.map(p=>p.x+','+p.z)].join('|')
    if(view===previous)return
    previous=view
    root.classList.toggle('expanded',large)
    root.querySelector('em')!.textContent=waypoint?'PIN  '+Math.round(distance(pos,waypoint))+' m   ·   M':'M · MAP'
    const size=large?1056:384
    if(canvas.width!==size)canvas.width=canvas.height=size
    const scale=large?size/(extent*2):size/70
    const cx=large?0:pos.x,cz=large?0:pos.z
    const X=(x:number)=>(x-cx)*scale+size/2
    const Z=(z:number)=>(z-cz)*scale+size/2
    ctx.clearRect(0,0,size,size)
    ctx.drawImage(base,X(-132),Z(-132),264*scale,264*scale)
    if(large||simple){
      ctx.fillStyle=simple?'#ef71395c':'#bf4d39db'
      const side=blaze.spacing*scale*.89
      if(burning.length&&large){
        const activeColor=ctx.fillStyle
        ctx.fillStyle='#4affacAA'
        for(const p of patches)ctx.fillRect(X(p.x)-side/2,Z(p.z)-side/2,side,side)
        ctx.fillStyle=activeColor
      }
      for(const {position:p} of burning)ctx.fillRect(X(p.x)-side/2,Z(p.z)-side/2,side,side)
    }
    woods.forEach((p,i)=>{
      if(forest[i]?.age||cleared(p,towers))return
      ctx.beginPath()
      ctx.arc(X(p.x),Z(p.z),1.7*scale,0,Math.PI*2)
      ctx.fillStyle=forest[i]?.heat?'#ff702e':'#357364'
      ctx.fill()
    })
    if(large){
      ctx.fillStyle='#e0fff0'
      ctx.font='bold 24px Arial'
      ctx.textAlign='center'
      for(const [text,x,z] of [['NORTH RIDGE',44,-50],['MILL ST',-45,-23],['PINE GROVE',-45,55],['FREIGHT DEPOT',2,56],['CEDAR ROW',45,3]] as const){
        ctx.strokeStyle='#142942'
        ctx.lineWidth=6
        ctx.strokeText(text,X(x),Z(z))
        ctx.fillText(text,X(x),Z(z))
      }
    }
    if(waypoint){
      ctx.beginPath()
      ctx.moveTo(X(pos.x),Z(pos.z))
      ctx.lineTo(X(waypoint.x),Z(waypoint.z))
      ctx.setLineDash([10,9])
      ctx.strokeStyle='#f4fc75'
      ctx.lineWidth=4
      ctx.stroke()
      ctx.setLineDash([])
    }
    function marker(p:Point,color:string,glyph:string,label='',edge=false){
      let x=X(p.x),y=Z(p.z)
      if(edge){
        const ratio=Math.max(1,Math.abs(x-size/2)/(size/2-22),Math.abs(y-size/2)/(size/2-22))
        x=size/2+(x-size/2)/ratio
        y=size/2+(y-size/2)/ratio
      }
      ctx.fillStyle=color
      ctx.strokeStyle='#091d32'
      ctx.lineWidth=4
      ctx.beginPath()
      ctx.arc(x,y,large?20:16,0,Math.PI*2)
      ctx.fill()
      ctx.stroke()
      ctx.textAlign='center'
      ctx.font='900 22px Arial'
      ctx.fillStyle='#07192b'
      ctx.fillText(glyph,x,y+8)
      if(large && label){
        ctx.lineWidth=7
        ctx.lineJoin='round'
        ctx.strokeText(label,x,y+47)
        ctx.fillStyle='white'
        ctx.fillText(label,x,y+47)
      }
    }
    if(!simple){
    if((large&&showTruck)||pulling)for(const h of hydrants)marker(h,'#55baff','W')
    if(large)marker(precinct,'#73caff','PD','Police')
    marker(bench,'#ffda76','B','Workbench')
    if(showAir)marker({x:helipad.x,z:helipad.z-4},'#ffda76','H')
    if(air&&distance(air,helipad)>4)marker(air,'#ffda76','H')
    towers.forEach((t,i)=>marker(t,'#8fffd2','C'+(i+4)))
    pickups.forEach((p,i)=>{if(!items[i])marker(p,'#bc9aff',String(i+4))})
    if(monitor)marker(monitor,'#95ffa1','M')
    if(showTruck)marker(distance(truck,helipad)<5?{x:truck.x-1,z:truck.z+1}:truck,'#ffefac','T')
    for(const p of other)if(p!==call)marker(p,'#ff9045','!','',!large)
    }
    if(simple)marker(bench,'#ffda76','B')
    if(call)marker(call,'#ff6837','!','',true)
    if(!simple&&large)for(const p of civilians)marker(p,'#57ffbc','+')
    if(!simple&&rescue)marker(rescue,'#57ffbc','+','',true)
    if(waypoint)marker(waypoint,'#f4fc75','P','',true)
    if(large){
      ctx.strokeStyle='#fff'
      ctx.lineWidth=3
      ctx.beginPath()
      ctx.arc(X(cursor.x),Z(cursor.z),24,0,Math.PI*2)
      ctx.stroke()
    }
    ctx.save()
    ctx.translate(X(pos.x),Z(pos.z))
    ctx.rotate(-yaw)
    ctx.fillStyle='#50f4ff'
    ctx.strokeStyle='#082238'
    ctx.lineWidth=4
    ctx.beginPath()
    ctx.moveTo(0,-21);ctx.lineTo(15,17);ctx.lineTo(0,11);ctx.lineTo(-15,17);ctx.closePath()
    ctx.fill();ctx.stroke()
    ctx.restore()
  }
  return {update,pin:()=>waypoint,clear:()=>{waypoint=undefined}}
}
