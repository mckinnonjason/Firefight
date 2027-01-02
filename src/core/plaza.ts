import * as T from 'three'
import {cities,plaza} from '../data/world'

// The two local departments share a pedestrian street. A separate camera
// keeps the exact Cedar position and aim intact when returning home.
export function plazaScene(){
  const town=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.05,100)
  town.background=new T.Color('#a9d9f4')
  town.fog=new T.Fog('#c4e2ef',22,49)
  town.add(new T.HemisphereLight(0xfff9e2,0xa7bfd4,2))
  const sun=new T.DirectionalLight(0xffebc1,2)
  sun.position.set(-6,10,7)
  town.add(sun)
  const cube=new T.BoxGeometry(),mats=new Map<string,T.MeshStandardMaterial>()
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string){
    if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}))
    const m=new T.Mesh(cube,mats.get(color))
    m.position.set(x,y,z);m.scale.set(w,h,d);town.add(m)
    return m
  }
  function sign(x:number,y:number,z:number,width:number,label:string){
    const c=document.createElement('canvas')
    c.width=1024;c.height=150
    const ctx=c.getContext('2d')!
    const tex=new T.CanvasTexture(c)
    tex.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(width,width*c.height/c.width),new T.MeshBasicMaterial({map:tex,transparent:true}))
    mesh.position.set(x,y,z)
    town.add(mesh)
    const write=(value:string)=>{
      ctx.clearRect(0,0,c.width,c.height)
      ctx.font='900 115px Arial';ctx.fillStyle='white';ctx.textAlign='center'
      ctx.fillText(value,512,115,975)
      tex.needsUpdate=true
    }
    write(label)
    return write
  }
  const dark='#192c44',white='#eff1df'
  box(0,-.1,0,90,.2,85,'#6d9170')
  box(0,.01,5,65,.02,7,'#444c59')
  box(0,.045,-2,44,.08,8,'#aaa99e')
  for(let x=-22;x<=22;x+=3)box(x,.035,5,1.5,.01,.12,'#ffc353')
  for(const side of [-1,1]){
    const x=plaza.desk*side,color=side<0?'#bd3928':'#2665ab'
    box(x,3,-8,10,6,7,color)
    box(x,6.1,-8,10.5,.4,7.6,dark)
    box(x,4.9,-4.43,10,.95,.22,dark)
    sign(x,4.9,-4.29,7.2,side<0?'FIRE STATION':'POLICE STATION')
    box(x,4.15,-3.7,6,.18,2,white)
    box(x,1.9,-4.43,3.4,3.8,.22,dark)
    for(const a of [-1,1]){
      box(x+3.5*a,2.3,-4.38,2,2,.22,white)
      box(x+3.5*a,2.3,-4.24,1.8,1.8,.1,'#487295')
      box(x+a*.74,2.25,-4.25,1.34,2.6,.1,'#739eb7')
      box(x+a*2.6,2,-3,.22,4,.22,white)
    }
    box(x,.56,-2.1,3.5,1,.85,color)
    box(x,1.14,-2.1,3.7,.18,1,dark)
    box(x,1.54,-2,.9,.58,.14,dark)
    box(x,1.54,-1.92,.77,.44,.06,'#74ede6')
    sign(x,3.79,-2.62,4.1,side<0?'CREW DESK':'POLICE WORKBENCH')
    box(x,.1,-.1,3,.035,2,color)
  }
  const skyline=Array.from({length:20},(_,i)=>box(-38+4*i,0,-23-i%3*4,3.7,10,4,'#567794'))
  box(0,7.7,-8,13,1.9,.3,dark)
  const label=sign(0,7.7,-7.8,11,'')
  let last=-1
  return (renderer:T.WebGLRenderer,index:number,x:number,z:number,aspect:number)=>{
    if(last!==index){
      last=index
      label(cities[index]?.name.toUpperCase()||'CEDAR')
      skyline.forEach((m,i)=>{
        m.scale.y=12+Math.sin(i*3+index)*7+index
        m.material.color.set(plaza.colors[index])
      })
    }
    camera.position.set(x,2.3,z)
    camera.rotation.x=.09
    camera.aspect=aspect
    camera.updateProjectionMatrix()
    renderer.render(town,camera)
  }
}
