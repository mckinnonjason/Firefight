import {blockOf,blocks,fun,terrain} from '../data/fun'
import {Scene,Vector3,InstancedMesh,PlaneGeometry,MeshBasicMaterial,Color,IcosahedronGeometry,Matrix4} from 'three'
import {blaze as b,patches} from '../data/blaze'
import {calls,distance} from '../data/district'
import {flames} from './drill'
import type {Career} from '../meta/backup'
import {factor} from '../meta/economy'

export type StreamHit={point:Vector3,radius:number,power:number,aerial?:boolean}
export function cityFire(scene:Scene){
  const {mesh,matrix,uniforms}=flames(scene,patches.length*2)
  const ground=new InstancedMesh(new PlaneGeometry(1,1),new MeshBasicMaterial({transparent:true,opacity:.56,depthWrite:false}),patches.length)
  const steam=new InstancedMesh(new IcosahedronGeometry(1,0),new MeshBasicMaterial({transparent:true,opacity:.4,color:0xe5faff,depthWrite:false}),256)
  mesh.count=ground.count=steam.count=0
  ground.frustumCulled=steam.frustumCulled=false
  ground.renderOrder=-1
  scene.add(ground,steam)
  const color=new Color(),scale=new Matrix4()
  let now=0,run=false,visible=true
  const wet=new Map<number,number>(),done=new Set<number>()
  const events:{index:number,position:Vector3,cash:number,block:string,area:string}[]=[]
  const tiles=patches.map(({x,y,z},i)=>{
    const position=new Vector3(x,y,z)
    const district=calls.slice(1).reduce((best,c,j)=>distance(c,position)<distance(calls[best],position)?j+1:best,1)
    return {position,i,district,heat:1}
  })
  let source:number[]=[]
  let active:typeof tiles=[]
  function load(state:number[],fresh=false,reveal=true){
    run=fresh
    visible=reveal
    if(state===source)return
    source=state
    done.clear()
    wet.clear()
    for(const block of blocks)if(block.ids.every(i=>!state[i]))done.add(block.index)
    active=tiles.filter(c=>state[c.i]>0)
    for(const c of active)c.heat=state[c.i]/b.precision
  }
  function draw(time:number){
    now=uniforms.clock.value=time
    mesh.count=ground.count=steam.count=0
    if(!visible||!source.length)return
    for(const c of tiles){
      const {x,y,z}=c.position,age=time-(wet.get(c.i)??-Infinity)
      if(age<.63&&steam.count<248)for(let n=0;n<6;n++){
        const t=(Math.max(0,age)+n*.09)% .65
        const size=.12+t*.55
        matrix.makeScale(size,size,size).setPosition(x+Math.sin(n*7)*t*1.6,y+t*3,z+Math.cos(n*7)*t)
        steam.setMatrixAt(steam.count++,matrix)
      }
      const flame=source[c.i]>0,special=run&&terrain[c.i].gold
      const glow=flame?1+.09*Math.sin(time*7+c.i):1
      const side=b.spacing*.97
      matrix.makeRotationX(-Math.PI/2).multiply(scale.makeScale(side,side,1)).setPosition(x,y+.013,z)
      color.setHex(flame?special?0xffdd46:0xc44817:age<fun.wet?0x152433:done.has(blockOf[c.i])?0x59ca99:0x629ba6)
      ground.setMatrixAt(ground.count,matrix)
      ground.setColorAt(ground.count++,color.multiplyScalar(glow))
      if(!flame)continue
      const size=Math.sqrt(c.heat)
      for(const side of [-1,1]){
        matrix.makeScale(b.width*size,(b.height+Math.sin(c.i+side))*size,1).setPosition(x+side*.48,y,z+side*.42)
        matrix.elements[4]=age<.2?.85:0
        matrix.elements[3]=special?1:run&&terrain[c.i].hot?2:0
        mesh.setMatrixAt(mesh.count++,matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate=steam.instanceMatrix.needsUpdate=ground.instanceMatrix.needsUpdate=true
    if(ground.instanceColor)ground.instanceColor.needsUpdate=true
  }
  function cool(s:Career,dt:number,hits:StreamHit[]){
    if(!visible||!dt||!active.length)return 0
    // Each staffed neighborhood works the nearest remaining block independently.
    const crews=s.world.local.map((a,i)=>{
      if(!i||!a.crew)return
      let nearest=Infinity,target
      for(const tile of active)if(tile.district===i&&(!run||!terrain[tile.i].hot&&!terrain[tile.i].gold)){
        const d=distance(tile.position,calls[i])
        if(d<nearest){nearest=d;target=tile}
      }
      if(target)return {point:target.position,radius:b.reach,power:b.crewFlow*a.crew*(1+a.tank*b.towerFlow)*factor(s,'training')}
    })
    for(const crew of crews)if(crew)hits.push(crew)
    if(!hits.length)return 0
    let cleared=0
    const check=new Set<number>()
    function finish(tile:typeof tiles[number]){
      source[tile.i]=tile.heat=0
      wet.set(tile.i,now)
      cleared++
      const cash=Math.round(b.reward*factor(s,'contract')*(run?terrain[tile.i].pay:1))
      s.money+=cash
      check.add(blockOf[tile.i])
      events.push({index:tile.i,position:tile.position,cash,block:'',area:''})
    }
    for(const tile of active){
      let flow=0
      for(const hit of hits){
        if(run&&hit.point===tile.position&&(terrain[tile.i].hot||terrain[tile.i].gold))continue
        const p=tile.position
        if(Math.abs(p.x-hit.point.x)>hit.radius||Math.abs(p.z-hit.point.z)>hit.radius)continue
        if(!hit.aerial&&(hit.point.y<p.y-.5||hit.point.y>p.y+b.vertical))continue
        if(distance(p,hit.point)<=hit.radius)flow+=hit.power
      }
      if(!flow)continue
      wet.set(tile.i,now)
      tile.heat=Math.max(0,tile.heat-flow*dt/(b.heat*(run?terrain[tile.i].toughness*(s.run?.hard?fun.hardHeat:1):1)))
      source[tile.i]=Math.ceil(tile.heat*b.precision)
      if(!tile.heat)finish(tile)
    }
    if(cleared){
      if(run)for(const id of check){
        const block=blocks[id],left=block.ids.filter(i=>source[i])
        if(left.length>Math.floor(block.ids.length*(1-fun.auto)+.0001))continue
        for(const i of left)finish(tiles[i])
        done.add(id)
        const event=events[events.length-1]
        event.block=block.name
        if(blocks.every(other=>other.area!==block.area||done.has(other.index)))event.area=fun.names[block.area]
        event.cash+=fun.bonus
        s.money+=fun.bonus
        console.info('[Firefight] Block',block.name,Math.round(s.run?.seconds??0))
      }
      active=active.filter(c=>c.heat>0)
    }
    return cleared
  }
  return {load,draw,cool,events,wet,active:()=>visible?active:[]}
}
