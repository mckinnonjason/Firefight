import {patches} from '../data/blaze'
import type {StreamHit} from '../fire/city'
import {Box3,Scene,Vector3,Ray} from 'three'
import {timber as t,cleared,fresh,type Forest} from '../data/forest'
import {distance,woods,type Point} from '../data/district'
import {flames} from '../fire/drill'

const trunks=woods.map(({x,z})=>({left:x-t.radius,right:x+t.radius,back:z-t.radius,front:z+t.radius,bottom:0,top:t.height,climb:false}))
export function standing(f:Forest,i:number,stands:Point[]){
  return !f[i]?.age&&!cleared(woods[i],stands)
}
export function chop(f:Forest,i:number){
  const a=f[i]??=fresh()
  if(a.age)return
  if(++a.cuts>=t.hits)f[i]={...fresh(),age:t.regrow+t.grow}
}
const adjacent=woods.map(p=>patches.flatMap((q,j)=>q.y<1&&Math.abs(p.x-q.x)<t.spread&&distance(p,q)<t.spread?[j]:[]))
export function grow(f:Forest,dt:number,player:Point,stands:Point[],hot:Point[],water:Point[],radius:number,hits:StreamHit[]=[],city:number[]=[]){
  const sparks=Object.keys(f).map(Number).filter(i=>f[i].heat>=t.ember&&standing(f,i,stands)).map(i=>woods[i])
  const sources=hot.concat(sparks)
  woods.forEach((p,i)=>{
    if(cleared(p,stands))return
    let tree=f[i]
    if(tree?.age){
      tree.age=Math.max(0,tree.age-dt)
      if(!tree.age){
        if(distance(p,player)<t.reach*2)tree.age=dt
        else delete f[i]
      }
      return
    }
    if(!tree?.heat&&!tree?.wet&&!adjacent[i].some(j=>city[j]>0)&&!sources.some(q=>distance(p,q)<t.spread))return
    tree=f[i]??=fresh()
    let flow=water.some(q=>distance(p,q)<=radius)?1:0
    for(const h of hits)if(distance(p,h.point)<=h.radius&&(h.aerial||h.point.y<=t.height))flow+=h.power
    if(flow){
      tree.soak+=flow*dt
      if(tree.soak>=t.resistance){
        tree.heat=tree.soak=0
        tree.wet=t.wet
      }
    }else if(tree.wet)tree.wet=Math.max(0,tree.wet-dt)
    else if((tree.heat+=dt)>=t.burn)f[i]={...fresh(),age:t.regrow+t.grow}
  })
}

export function forestScene(scene:Scene){
  const fire=flames(scene,woods.length*3)
  fire.mesh.count=0
  const boxes=trunks.map(b=>new Box3(new Vector3(b.left,0,b.back),new Vector3(b.right,b.top,b.front)))
  const point=new Vector3()
  const hazards=woods.map(p=>({position:new Vector3(p.x,0,p.z),heat:1}))
  function nearby(f:Forest,stands:Point[],pos:Point){
    return trunks.filter((_,i)=>distance(pos,woods[i])<t.height&&standing(f,i,stands))
  }
  function aim(f:Forest,stands:Point[],ray:Ray,limit:number){
    let index=-1
    boxes.forEach((b,i)=>{
      if(!ray.intersectBox(b,point)||!standing(f,i,stands))return
      const d=point.distanceTo(ray.origin)
      if(d<limit){limit=d;index=i}
    })
    return {index,limit}
  }
  function draw(f:Forest,stands:Point[],time:number){
    const burning:typeof hazards=[]
    const {uniforms,mesh,matrix}=fire
    uniforms.clock.value=time
    mesh.count=0
    woods.forEach((p,i)=>{
      if(!f[i]?.heat||!standing(f,i,stands))return
      burning.push(hazards[i])
      for(let j=0;j<3;j++){
        const a=j*Math.PI*2/3
        matrix.makeScale(4,(t.flameHeight+Math.sin(time+i+j))*Math.sqrt(1-f[i].soak/t.resistance),1)
          .setPosition(p.x+Math.cos(a)*t.flameOffset,0,p.z+Math.sin(a)*t.flameOffset)
        mesh.setMatrixAt(mesh.count++,matrix)
      }
    })
    mesh.instanceMatrix.needsUpdate=true
    return burning
  }
  function blocked(f:Forest,stands:Point[],x:number,z:number,r:number){
    return woods.some((p,i)=>Math.hypot(p.x-x,p.z-z)<r+t.radius&&standing(f,i,stands))
  }
  const obstacles=(f:Forest,stands:Point[])=>boxes.filter((_,i)=>standing(f,i,stands))
  return {draw,nearby,aim,blocked,obstacles}
}
