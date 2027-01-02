import {timber} from '../data/forest'
import * as T from 'three'
import {buildable,calls,distance,towerPrice,towerLimit,type Point} from '../data/district'
import type {progress} from '../meta/progress'

export function towers(scene:T.Scene,account:ReturnType<typeof progress>,blocked=(x:number,z:number,r:number)=>false){
  const group=new T.Group()
  const concrete=0x3d5263,red=0xd0492b,cream=0xf6cb70
  const pieces:{matrix:T.Matrix4,color:T.Color}[]=[]
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,angle=0){
    const o=new T.Object3D()
    o.position.set(x,y,z)
    o.rotation.z=angle
    o.scale.set(w,h,d)
    o.updateMatrix()
    pieces.push({matrix:o.matrix,color:new T.Color(color)})
  }
  for(const s of [-1,1]){
    for(const t of [-1,1])box(s*1.55,5,t*1.55,.27,10,.27,concrete)
    for(let i=0;i<3;i++)box(0,1.62+i*3.2,s*1.55,.22,4.4,.22,cream,i%2?-.78:.78)
    box(s*1.95,10.8,0,.1,.12,4,red)
    box(0,10.8,s*1.95,4,.12,.1,red)
  }
  box(0,10,0,4.3,.3,4.3,red)
  box(0,11.2,0,2.5,2.2,2.5,concrete)
  box(0,11.5,0,2.55,1.2,2.55,0x52a7ba)
  box(0,12.5,0,3,.32,3,cream)
  box(0,13.25,0,.15,1.5,.15,concrete)
  box(0,14,0,.36,.36,.36,red)
  const geometry=new T.BoxGeometry()
  const material=new T.MeshStandardMaterial()
  const stands=Array.from({length:towerLimit},()=>{
    const tower=new T.InstancedMesh(geometry,material,pieces.length)
    pieces.forEach((p,i)=>{tower.setMatrixAt(i,p.matrix);tower.setColorAt(i,p.color)})
    group.add(tower)
    return tower
  })
  scene.add(group)
  const preview=new T.Mesh(new T.BoxGeometry(4,10,4),new T.MeshBasicMaterial({transparent:true,opacity:.34,depthWrite:false}))
  preview.visible=false
  scene.add(preview)
  function update(pos:T.Vector3,dir:T.Euler,active:boolean,confirm:boolean,remove:boolean,truck:Point){
    const data=account.state()
    const list=data.towers
    const candidate={x:Math.round(pos.x-7*Math.sin(dir.y)),z:Math.round(pos.z-7*Math.cos(dir.y))}
    const closest=list.findIndex(t=>distance(pos,t)<5)
    const cost=account.free()?0:towerPrice
    const trees=active&&blocked(candidate.x,candidate.z,timber.clearance-timber.radius)
    const valid=!trees&&buildable(candidate)&&distance(candidate,truck)>5&&list.every(p=>distance(candidate,p)>6)
    preview.visible=active
    preview.position.set(candidate.x,5,candidate.z)
    preview.material.color.setHex(valid?0x64ffcd:0xff5337)
    const reason=list.length>=towerLimit?'Tower limit reached':trees?'Chop nearby trees first':!valid?'Find open ground':data.money<cost?'Need $'+cost:''
    if(active&&remove&&closest>=0){
      list.splice(closest,1)
      data.money+=cost
      account.save()
    }else if(active&&confirm&&!reason){
      list.push(candidate)
      data.money-=cost
      account.save()
    }
    stands.forEach((s,i)=>{
      s.visible=!!list[i]
      if(s.visible)s.position.set(list[i].x,0,list[i].z)
    })
    return (reason||'Enter · Build watchtower '+(cost?'$'+cost:'free'))+(closest>=0?'  /  X remove nearby':'')+'  /  B cancel'
  }
  function view(camera:T.PerspectiveCamera,point:Point){
    const site=calls.reduce((a,b)=>distance(point,a)<distance(point,b)?a:b)
    const offset=new T.Vector3(site.x-point.x,0,site.z-point.z).normalize().multiplyScalar(2.5)
    camera.position.set(point.x,15,point.z).add(offset)
    camera.lookAt(site.x,1,site.z)
  }
  return {update,view}
}
