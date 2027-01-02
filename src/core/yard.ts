import {country,alpineYard} from './country'
import {ink} from './ink'
import {stationTrim,evergreen} from './illustration'
import {timber,cleared,type Forest} from '../data/forest'
import {district} from './district'
import * as T from 'three'
import {yard} from '../data/config'
import {woods,type Point} from '../data/district'

export function buildYard(scene:T.Scene){
  const blocks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),2400)
  const trees=new T.InstancedMesh(new T.ConeGeometry(1,1,8),new T.MeshStandardMaterial({flatShading:true}),woods.length*3+50)
  const cones=trees.geometry
  const needles=evergreen()
  const trim=stationTrim()
  scene.add(trim)
  for(const batch of [blocks,trees]){
    batch.count=0
    batch.receiveShadow=batch.castShadow=true
    scene.add(batch)
  }
  const obj=new T.Object3D()
  function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,b:T.InstancedMesh=blocks){
    obj.position.set(x,y,z)
    obj.scale.set(w,h,d)
    obj.updateMatrix()
    b.setMatrixAt(b.count,obj.matrix)
    b.setColorAt(b.count++,new T.Color(c))
  }
  function sign(text:string,x:number,y:number,z:number,w:number,h:number){
    const canvas=document.createElement('canvas')
    canvas.width=1024
    canvas.height=256
    const ctx=canvas.getContext('2d')!
    ctx.fillStyle='#fff5db'
    ctx.textAlign='center'
    ctx.font='900 246px Arial'
    ctx.fillText(text,512,215,1000)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
    mesh.position.set(x,y,text.startsWith("F I R E")?-14.74:z)
    scene.add(mesh)
  }
  const steel='#273952',red='#de3426',gold='#ffbc32',cream='#ebd6af'
  const {halfWidth:X,halfDepth:Z}=yard
  const forest: {batch:T.InstancedMesh,index:number,matrix:T.Matrix4,p:Point}[]=[]
  const locations=new Map(woods.map(p=>[p.x+'|'+p.z,p]))
  function scenery(x:number,y:number,z:number,w:number,h:number,d:number,c:string,batch:T.InstancedMesh=blocks){
    box(x,y,z,w,h,d,c,batch)
    const p=locations.get(x+'|'+z)
    if(p)forest.push({p,batch,index:batch.count-1,matrix:obj.matrix.clone()})
  }
  district(scenery,(x,y,z,w,h,d,c)=>scenery(x,y,z,w,h,d,c,trees),sign)
  box(0,-.1,0,X*2,.2,Z*2,'#858998')
  for(const s of [-1,1]){
    box(s*18,.01,0,.16,.01,30,gold)
  }

  for(let j=-18;j<=18;j+=2)box(j,.01,3,1.2,.01,.14,cream)
  // Apparatus bays

  sign('F I R E   •   R E S C U E',0,7,-14.92,12,1.32)
  for(const x of [-11,-5])box(x,.012,-11,.11,.02,9,cream)
  box(16,7,-20,6.8,14,8,'#b55840')
  for(let j=0;j<4;j++){
    const y=3.5*j
    box(16,y+3.4,-20,7.4,.26,8.8,steel)
    for(const x of [14.6,17.4]){
      box(x,y+1.8,-15.92,1.65,2,.2,steel)
      box(x,y+1.8,-15.8,1.4,1.8,.06,'#254861')
      box(x,y+.78,-15.76,1.95,.16,.5,cream)
    }
  }
  box(16,14.6,-20,7,1.3,8,red)
  box(16,15.35,-20,7.7,.25,9,steel)
  box(17,17,-20,.15,6,.15,steel)
  for(const y of [17,18,19])box(17,y,-20,1.6,.08,.08,steel)
  let key=''
  let alpine:ReturnType<typeof alpineYard>|undefined
  return (stands:Point[],state:Forest={})=>{
    if(country.value&&!alpine)alpine=alpineYard(scene)
    if(alpine)alpine.group.visible=country.value
    trees.visible=!country.value
    trim.visible=ink.value
    trees.geometry=ink.value?needles:cones
    const size=woods.map((_,i)=>state[i]?.age?Math.max(0,1-Math.ceil(state[i].age*timber.stages/timber.grow)/timber.stages):1)
    const next=stands.map(t=>t.x+','+t.z).join('/')+'|'+size.join(',')
    const version=country.value+'|'+next
    if(version===key)return false
    key=version
    if(country.value)alpine!.rebuild(size,stands)
    const below=new T.Matrix4().makeTranslation(0,-20,0)
    for(const {batch,index,matrix,p} of forest){
      const scale=country.value?0:size[woods.indexOf(p)]
      batch.setMatrixAt(index,cleared(p,stands)||!scale?below:scale===1?matrix:
        new T.Matrix4().makeScale(scale,scale,scale).setPosition(p.x,matrix.elements[13]*scale,p.z))
    }
    blocks.instanceMatrix.needsUpdate=trees.instanceMatrix.needsUpdate=true
    return true
  }
}
