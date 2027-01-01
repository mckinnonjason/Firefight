import {Vector3} from 'three'
import {drill as d} from '../data/config'
import {economy as e} from '../data/career'
import {fleet,world} from '../data/world'
import type {Snapshot} from '../meta/world'
import type {Stream} from '../core/posts'
import {calls,fuelBeds,distance,indoorFires,rescueSite,type Point} from '../data/district'

export function fireGrid(){
  const cells=Array.from({length:world.patches},(_,i)=>({
    position:new Vector3(),heat:0,preheat:0,wet:0,size:0,fuel:1,enabled:false,inside:false,
    adjacent:[i-5,i+5,...(i%5?[i-1]:[]),...(i%5!==4?[i+1]:[])].filter(n=>n>=0&&n<15)
  }))
  let index=0,elapsed=0,cooled=false,resistance=1,wetTime=d.wetTime
  function reset(n=0,site:Point=calls[n],district=0){
    index=n
    const city=n>0&&district>0
    wetTime=city?e.cityWetTime:d.wetTime
    resistance=city?e.cityResistance*(1+Math.min(e.maxHeatBonus,(district-1)*e.levelHeat)):1
    const bed=fuelBeds[n]
    elapsed=0
    cooled=false
    cells.forEach((c,i)=>{
      c.position.set(site.x+(i%5-2)*d.spacing,.08,site.z+(Math.floor(i/5)-(bed.rows-1)/2)*d.spacing)
      c.size=c.heat=i===2+5*Math.floor(bed.rows/2)?1:0
      c.enabled=i<bed.rows*5
      c.inside=n===rescueSite.index&&i>=10
      if(c.inside){
        const [x,z]=indoorFires[i-10]
        c.position.set(x,.1,z)
        c.enabled=true
        c.size=c.heat=i===14?0:.8
      }
      c.fuel=1
      c.preheat=c.wet=0
    })
    if(city){
      const center=cells.find(c=>c.heat>0)!
      const patches=cells.filter(c=>c.enabled&&!c.inside)
        .sort((a,b)=>distance(a.position,center.position)-distance(b.position,center.position))
      for(const c of patches.slice(0,e.initialFires+district-1))c.heat=c.size=1
    }
  }
  function aerial(point:Point,radius:number){
    for(const c of cells)if(c.enabled&&!c.inside&&distance(point,c.position)<=radius){
      if(c.heat>0)cooled=true
      c.heat=c.preheat=0
      c.wet=wetTime
    }
  }
  function advance(dt:number,impact:Vector3|null,power:number,radius:number,jet?:Point,roof?:Point,crew?:Point,crewScale=1,monitor=1,pump=1,wet=1,post?:Stream){
    const bed=fuelBeds[index]
    elapsed+=dt
    while(elapsed+1e-9>=d.step){
      elapsed-=d.step
      const hot=cells.map(c=>c.heat>.7)
      for(const c of cells){
        if(!c.enabled||c.fuel<=0)continue
        const hit=impact&&impact.y<4&&distance(impact,c.position)<radius&&
          (index!==rescueSite.index||c.inside===(impact.z<8))
        const flow=(hit?power:0)
          +(jet&&distance(jet,c.position)<1?fleet.monitorPower*monitor:0)
          +(roof&&distance(roof,c.position)<1.7?fleet.roofPower*pump:0)
          +(crew&&distance(crew,c.position)<1.5?e.baseCrew*crewScale:0)
          +(post&&!c.inside&&distance(post.position,c.position)<post.radius?post.power:0)
        c.fuel=Math.max(0,c.fuel-c.heat*d.step/bed.seconds)
        c.wet=Math.max(0,c.wet-d.step)
        if(!c.fuel)c.heat=0
        else if(flow){
          if(c.heat>0)cooled=true
          c.heat=Math.max(0,c.heat-d.step*flow/resistance)
          c.preheat=0
          c.wet=wetTime*wet
        }else if(!c.wet&&c.heat>0){
          c.heat=Math.min(1,c.heat+d.step/bed.spread)
        }else if(!c.wet){
          // Eastward breeze. Multiple burning edges heat a patch faster.
          let exposure=0
          for(const n of c.adjacent)if(hot[n]&&cells[n].inside===c.inside)exposure+=cells[n].position.x<c.position.x?1.3:1
          c.preheat=Math.max(0,c.preheat+d.step*(exposure||-.65))
          if(c.preheat>=bed.spread)c.heat=.4
        }
      }
    }
  }
  function saved(){
    if(!cooled)return 0
    return cells.reduce((sum,c)=>sum+(c.enabled?c.fuel:0),0)/cells.filter(c=>c.enabled).length
  }
  reset()
  function snapshot():Snapshot{
    return {cooled,patches:cells.map(c=>[c.heat,c.preheat,c.wet,c.fuel])}
  }
  function restore(data:Snapshot){
    cooled=data.cooled
    cells.forEach((c,i)=>{
      if(!c.enabled)return
      ;[c.heat,c.preheat,c.wet,c.fuel]=data.patches[i]
      c.size=c.heat
    })
  }
  return {cells,reset,advance,aerial,saved,snapshot,restore}
}
