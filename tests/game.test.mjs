import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {Vector3,Scene,PerspectiveCamera} from 'three'

const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
after(()=>server.close())
const load=path=>server.ssrLoadModule('/src/'+path+'.ts')
const {fireGrid}=await load('fire/spread')
const {progress}=await load('meta/progress')
const {movement}=await load('player/movement')
const {engine}=await load('core/truck')
const {helicopter}=await load('core/aircraft')
const {calls,tiers,buildable,garage,helipad}=await load('data/district')

test('High Country hides cut trees and restores the same crowns after regrowth',async()=>{
  const {alpineYard}=await load('core/country')
  const {woods}=await load('data/district')
  const yard=alpineYard(new Scene()),size=woods.map(()=>1)
  const crowns=yard.group.children.find(o=>o.geometry.type==='DodecahedronGeometry')
  yard.rebuild(size,[])
  const before=crowns.count
  assert.ok(before>0)
  size[0]=0
  yard.rebuild(size,[])
  assert.ok(crowns.count<before)
  size[0]=1
  yard.rebuild(size,[])
  assert.equal(crowns.count,before)
  assert.ok(yard.group.children.every(m=>m.count<=m.instanceMatrix.count))
})

test('wind heats the east side first and the drill stays inside its tray',()=>{
  const grid=fireGrid()
  grid.advance(4,null,0,0)
  assert.ok(grid.cells[3].heat>0)
  assert.equal(grid.cells[1].heat,0)
  grid.advance(30,null,0,0)
  assert.equal(grid.cells.filter(c=>c.heat>0).length,5)
})
test('wetting the next tray prevents spread, and the starter can put out the center',()=>{
  const g=fireGrid()
  g.advance(4,g.cells[3].position,1,.8)
  assert.equal(g.cells[3].heat,0)
  g.advance(2.5,g.cells[2].position,tiers[0].power,tiers[0].radius)
  assert.equal(g.cells[2].heat,0)
  assert.equal(g.saved(),1)
})
test('fixed ticks agree across display frame rates',()=>{
  function simulate(fps){
    const g=fireGrid()
    g.reset(2)
    for(let i=0;i<10*fps;i++)g.advance(1/fps,null,1,1)
    return g.cells.map(c=>[c.heat,c.fuel])
  }
  assert.deepEqual(simulate(30),simulate(120))
})
test('wildland burns in two dimensions, air drops cool only the impact zone',()=>{
  const g=fireGrid()
  g.reset(2)
  g.advance(12,null,1,1)
  assert.ok(g.cells.filter(c=>c.heat>0).length>5)
  g.aerial(calls[2],1)
  assert.equal(g.cells[7].heat,0)
  assert.ok(g.cells[6].heat>0)
  g.aerial(calls[2],5.5)
  assert.ok(g.cells.every(c=>c.heat===0))
  assert.ok(g.saved()>0 && g.saved()<1)
})
test('untouched fires burn out without a reward',()=>{
  for(let n=1;n<calls.length;n++){
    const g=fireGrid()
    g.reset(n)
    g.advance(240,null,1,1)
    assert.ok(g.cells.every(c=>c.heat===0))
    assert.equal(g.saved(),0)
  }
})
test('map excludes roads, buildings and incidents from tower placement',()=>{
  assert.equal(buildable({x:-41,z:32}),true)
  for(const site of [...calls,{x:29,z:42},{x:0,z:-20},{x:44,z:3}]){
    assert.equal(buildable(site),false)
  }
})
test('station bay slides along the side wall and stops at the bench without climbing',()=>{
  globalThis.document={querySelector:()=>({textContent:''})}
  const pos=new Vector3(-2.7,1.75,-16),walk=movement(pos)
  for(let i=0;i<18;i++)walk(new Vector3(-.12,0,-.16),false,.05,false)
  assert.ok(pos.z< -18&&pos.x>=-3.2)
  assert.equal(pos.y,1.75)
  for(let i=0;i<15;i++)walk(new Vector3(.2,0,0),false,.05,false)
  for(let i=0;i<25;i++)walk(new Vector3(0,0,-.2),false,.05,false)
  assert.ok(pos.z< -20&&pos.z>=-21)
  assert.equal(pos.y,1.75)
})
test('House 12 blocks entry until opened, then allows passage both ways at a run',()=>{
  globalThis.document={querySelector:()=>({textContent:''})}
  const pos=new Vector3(44,1.75,11),walk=movement(pos)
  function move(z,closed){
    for(let i=0;i<14;i++)walk(new Vector3(0,0,z),false,.05,false,undefined,closed)
  }
  move(-.425,true)
  assert.ok(pos.z>8.2&&pos.y===1.75)
  move(-.425,false)
  assert.ok(pos.z<5)
  move(.425,false)
  move(.425,false)
  assert.ok(pos.z>9&&pos.y===1.75)
})
test('workshop is enterable, the outer wall is climbable, and roofs can be left',()=>{
  globalThis.document={querySelector:()=>({textContent:''})}
  const pos=new Vector3(0,1.75,-11),walk=movement(pos)
  const step=(z,n)=>{for(let i=0;i<n;i++)walk(new Vector3(0,0,z),false,.05,false)}
  step(-.2,80)
  assert.ok(pos.z< -20&&pos.z>=-21)
  assert.equal(pos.y,1.75)
  pos.set(-12.5,1.75,-11)
  step(-.2,70)
  assert.ok(pos.y>9)
  step(.2,75)
  assert.equal(pos.y,1.75)
})
test('sandbox upgrades, career purchases and pickups stay separate after a save',()=>{
  const mode={value:'career'},data=new Map()
  globalThis.document={querySelector:()=>mode}
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  const a=progress()
  a.buy('tier')
  assert.equal(a.state().tier,0)
  a.state().money=450
  a.state().items[1]=true
  a.buy('tier')
  a.buy('truck')
  assert.equal(a.state().money,0)
  mode.value='sandbox'
  a.buy('air')
  assert.equal(a.state().air,2)
  mode.value='career'
  const b=progress()
  assert.equal(b.state().tier,1)
  assert.equal(b.state().truck,1)
  assert.equal(b.state().air,0)
  assert.deepEqual(b.state().items,[false,true,false])
  data.set('firehouse.career.v1','bad json')
  assert.equal(progress().state().money,0)
})
test('truck drives, turns, exits, and returns',()=>{
  const truck=engine(new Scene()),camera=new PerspectiveCamera()
  for(let i=0;i<20;i++)truck.drive(.05,camera,1,0,1)
  assert.ok(truck.pos.z>garage.z+10)
  truck.drive(.05,camera,1,1,1)
  assert.ok(truck.pos.x>garage.x)
  assert.equal(truck.exit().y,1.75)
  truck.park()
  assert.equal(truck.pos.z,garage.z)
})
test('aircraft releases a single splash per cooldown',()=>{
  const air=helicopter(new Scene()),camera=new PerspectiveCamera()
  let impacts=0
  for(let i=0;i<40;i++){
    air.fly(camera,.05,1,0,0,1,true)
    if(air.update(.05,1,true))impacts++
  }
  assert.equal(impacts,1)
  assert.ok(air.pos.y>10)
  air.park()
  assert.equal(air.pos.y,helipad.y)
})
test('Cedar Row has a two-way door and an optional resident escort',async()=>{
  const {rescue}=await load('core/rescue')
  const scene=new Scene(),mission=rescue(scene)
  const pos=new Vector3(44,1.75,13)
  const walk=movement(pos)
  mission.reset(1)
  assert.ok(!mission.reachable(pos))
  for(let i=0;i<55;i++)walk(new Vector3(0,0,-.2),false,.05,false)
  assert.ok(mission.reachable(pos))
  assert.equal(pos.y,1.75+.08) // Standing on the raised rug.
  mission.lift(pos)
  assert.ok(mission.carrying())
  for(let i=0;i<50;i++)walk(new Vector3(0,0,.2),false,.05,false)
  for(let i=0;i<50;i++)walk(new Vector3(.2,0,0),false,.05,false)
  assert.ok(mission.update(pos,0,true))
  assert.ok(mission.safe())
  assert.ok(!mission.update(pos,1,true))
  mission.reset(2)
  assert.equal(mission.waypoint(),undefined)
})
test('throws stop at walls, allow another pickup and award a rescue once on landing',async()=>{
  const {rescue}=await load('core/rescue')
  const {houseWalls}=await load('core/entry')
  const mission=rescue(new Scene(),houseWalls())
  const pos=new Vector3(44,1.75,2)
  mission.reset(1)
  mission.lift(pos)
  mission.toss(pos,0,0)
  assert.ok(mission.airborne()&&!mission.reachable(pos))
  mission.update(pos,1,true,1)
  assert.ok(mission.waypoint().z>-2&&mission.waypoint().z<-1)
  assert.ok(!mission.reachable(pos.set(44,1.75,-3)))
  mission.lift(pos.set(44,1.75,0))
  assert.ok(mission.carrying())
  mission.toss(pos.set(46,1.75,12),-Math.PI/2,0)
  assert.ok(!mission.update(pos,1.6,true,.6))
  assert.ok(mission.update(pos,2,true,.4))
  assert.ok(mission.safe())
  assert.ok(!mission.update(pos,3,true,1))
})
test('throw distance follows aim and stays consistent across frame rates',async()=>{
  const {rescue}=await load('core/rescue')
  const mission=rescue(new Scene())
  const pos=new Vector3(44,1.75,2)
  function range(pitch,fps){
    mission.reset(1)
    mission.lift(pos)
    mission.toss(pos,Math.PI,pitch)
    for(let i=0;i<2*fps;i++)mission.update(pos,i/fps,true,1/fps)
    return mission.waypoint().z-pos.z
  }
  assert.ok(range(-.6,60)<range(0,60))
  assert.ok(range(.6,60)>range(0,60))
  assert.ok(Math.abs(range(0,30)-range(0,144))<.1)
})
test('custom dispatches move the heat grid to the selected pin',()=>{
  const g=fireGrid()
  g.reset(2,{x:-23,z:44})
  assert.equal(g.cells[7].position.x,-23)
  assert.equal(g.cells[7].position.z,44)
  assert.equal(g.cells[7].heat,1)
})
test('backup round-trip preserves progression and rejects invalid data',async()=>{
  const {readBackup,newCareer}=await load('meta/backup')
  const data={...newCareer(),tier:3,money:765,air:1,truck:2,completedCalls:5,items:[true,true,false],towers:[{x:-41,z:32}]}
  const parse=v=>readBackup(JSON.stringify({...data,...v}))
  assert.deepEqual(parse({}),data)
  for(const invalid of [{version:42},{tier:10},{air:3},{truck:3},{money:-1},{items:[true,1,false]},{towers:[{x:44,z:3}]}]){
    assert.throws(()=>parse(invalid))
  }
})
test('v1 local saves and backups migrate without losing inventory or cash',async()=>{
  const {careerKey,readBackup}=await load('meta/backup')
  const legacy={version:1,money:640,tier:6,truck:2,air:1,items:[true,true,false],completedCalls:12,towers:[{x:-41,z:32}]}
  const data=new Map([[careerKey,JSON.stringify(legacy)]])
  globalThis.document={querySelector:()=>({value:'career'})}
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  const s=progress().state()
  assert.equal(s.version,2)
  for(const [key,value] of Object.entries(legacy))if(key!=='version')assert.deepEqual(s[key],value)
  assert.ok(s.world.cities.every(c=>!c.crew&&!c.police&&c.heat>0))
  assert.ok(s.world.local.every(a=>!a.clear&&!a.lead))
  assert.deepEqual(readBackup(JSON.stringify(legacy)),s)
  assert.equal(JSON.parse(data.get(careerKey)).version,2)
  assert.throws(()=>readBackup(JSON.stringify({...s,levels:{...s.levels,run:21}})))
})
test('Buy Max charges rounded prices, respects limits, and matches repeated single purchases',async()=>{
  const {newCareer,readBackup}=await load('meta/backup')
  const {purchase,quote,price,tool,factor}=await load('meta/economy')
  const {keys,upgrades}=await load('data/career')
  for(const k of keys){
    const a=newCareer(),b=newCareer()
    a.money=b.money=250000
    assert.equal(price(k,3),Math.round(upgrades[k].cost*1.18**3))
    const preview=quote(a,k,true,false)
    assert.deepEqual(preview,purchase(a,k,true))
    while(purchase(b,k).count){}
    assert.deepEqual(a,b)
    assert.ok(a.money>=0&&a.levels[k]<=upgrades[k].max)
    assert.deepEqual(readBackup(JSON.stringify(a)),a)
  }
  const s=newCareer()
  s.money=90
  assert.deepEqual(purchase(s,'power',true),{count:2,cost:87})
  assert.equal(factor(s,'power'),1.4)
  purchase(s,'range',true,true)
  assert.equal(tool(s).range,65)
  for(let i=1;i<tiers.length;i++)for(const stat of ['range','radius','power'])
    assert.ok(tool(s,i)[stat]>=tool(s,i-1)[stat])
})
test('district growth increases ignition and earnings, and goal awards pay once',async()=>{
  const {newCareer,readBackup}=await load('meta/backup')
  const {level,payout,rescuePay,awardGoals}=await load('meta/economy')
  const s=newCareer(),grid=fireGrid()
  grid.reset(2,calls[2],level(s))
  const count=()=>grid.cells.filter(c=>c.heat>0).length
  const first=count()
  s.completedCalls=5
  grid.reset(2,calls[2],level(s))
  assert.equal(count(),first+1)
  assert.equal(payout(s,100,1),115)
  s.levels.contract=1
  s.levels.rescue=1
  assert.equal(payout(s,100,1),138)
  assert.equal(rescuePay(s),345)
  assert.equal(payout(s,100,0),0)
  s.completedCalls=10
  s.rescues=3
  assert.equal(awardGoals(s).amount,950)
  assert.equal(awardGoals(readBackup(JSON.stringify(s))).amount,0)
})
test('early Career city calls take 45–90 seconds in a steady sweep with the first three tools',()=>{
  // Model 14 seconds of travel and 0.6 seconds to change targets. No support crew.
  for(const tier of tiers.slice(0,3))for(let i=1;i<calls.length;i++){
    const g=fireGrid()
    g.reset(i,calls[i],1)
    let seconds=14
    g.advance(seconds,null,0,0)
    while(seconds<90){
      const patch=g.cells.find(c=>c.heat>0)
      if(!patch)break
      g.advance(.6,null,0,0)
      seconds+=.6
      while(patch.heat>0&&seconds<90){
        g.advance(.1,patch.position,tier.power,tier.radius)
        seconds+=.1
      }
    }
    assert.ok(Math.round(seconds)>=45&&Math.round(seconds)<=90&&g.saved()>0&&!g.cells.some(c=>c.heat>0),
      tier.name+' at '+calls[i].name+' took '+seconds)
  }
})
test('pre-campaign v2 levels survive and malformed campaign data is rejected',async()=>{
  const {newCareer,readBackup}=await load('meta/backup')
  const old=newCareer()
  delete old.world
  old.levels={power:7,range:4,width:6,run:1,contract:3,rescue:2,crew:5}
  const s=readBackup(JSON.stringify(old))
  assert.equal(s.levels.crew,5)
  assert.equal(s.levels.rotor,0)
  s.world.cities[0].crew=-1
  assert.throws(()=>readBackup(JSON.stringify(s)))
})
test('regional crews earn once per containment, unguarded sites reignite and police prevent further attacks',async()=>{
  const {newCareer,readBackup}=await load('meta/backup')
  const {hire,advanceWorld,attackTime,caseTime,income,flow}=await load('meta/world')
  const s=newCareer()
  assert.ok(!hire(s,0,'crew'))
  s.money=2000
  assert.ok(hire(s,0,'crew'))
  const c=s.world.cities[0]
  const seconds=c.heat/flow(s,0)
  const first=advanceWorld(s,seconds+1)
  assert.equal(first.cash,360)
  assert.equal(c.heat,0)
  assert.equal(advanceWorld(s,1).cash,0)
  advanceWorld(s,attackTime(s))
  assert.ok(c.heat>0)
  assert.ok(hire(s,0,'police'))
  advanceWorld(s,seconds+1)
  advanceWorld(s,caseTime(s,0))
  assert.ok(c.secure&&income(s)>0)
  const copy=readBackup(JSON.stringify(s))
  advanceWorld(copy,attackTime(copy)*2)
  assert.equal(copy.world.cities[0].heat,0)
  assert.ok(copy.money>s.money)
})
test('campaign fires persist independently and the finale permanently disables arson',async()=>{
  const {newCareer,readBackup}=await load('meta/backup')
  const {fronts}=await load('fire/fronts')
  const {fireDrill}=await load('fire/drill')
  const {finale,launch,ready}=await load('meta/world')
  const s=newCareer(),scene=new Scene()
  const front=fronts(scene,fireDrill(scene),s)
  assert.ok(front.sites.every(a=>a.fire.cells.some(c=>c.heat>0)))
  assert.equal(front.nearest(front.sites[3].site),3)
  assert.ok(!front.engaged(3,{x:1000,z:1000},[]))
  assert.ok(front.engaged(3,{x:1000,z:1000},[front.sites[3].site]))
  const f=front.sites[3].fire
  f.update(.4,.4,f.cells[7].position,1,1)
  front.finish(1,1)
  front.checkpoint()
  const copy=readBackup(JSON.stringify(s))
  const other=new Scene(),restored=fronts(other,fireDrill(other),copy)
  assert.deepEqual(restored.sites[3].fire.snapshot(),f.snapshot())
  assert.equal(restored.sites[1].data.clear,true)
  assert.ok(restored.timers(1000,false).includes(1))
  assert.ok(!launch(s))
  for(const a of front.sites.slice(1))front.finish(a.i,1)
  assert.ok(!launch(s))
  for(const c of s.world.cities)c.secure=true
  assert.ok(launch(s))
  assert.ok(!finale(s))
  assert.ok(front.launchOperation())
  assert.ok(!front.launchOperation())
  assert.ok(!ready(s))
  assert.deepEqual(front.timers(1000),[])
  for(const a of front.sites.slice(1))front.finish(a.i,1)
  assert.ok(ready(s))
  assert.ok(finale(s))
  const paid=s.money
  assert.ok(!finale(s))
  assert.equal(s.money,paid)
  assert.deepEqual(front.timers(10000,false),[])
  assert.ok(readBackup(JSON.stringify(s)).world.victory)
})
test('Cedar posts need a lead, tank boosts spray, police intercept and require recovery',async()=>{
  const {newCareer}=await load('meta/backup')
  const {buildPost}=await load('meta/world')
  const {fronts}=await load('fire/fronts')
  const {fireDrill}=await load('fire/drill')
  const s=newCareer(),scene=new Scene(),front=fronts(scene,fireDrill(scene),s)
  s.money=5000
  assert.ok(!buildPost(s,2,'crew'))
  front.finish(2,1)
  assert.ok(buildPost(s,2,'police'))
  assert.ok(buildPost(s,2,'crew'))
  const old=s.money
  assert.deepEqual(front.timers(76),[])
  assert.ok(s.money>old)
  assert.equal(s.world.local[2].arrests,1)
  assert.deepEqual(front.timers(76),[2])
  const site=front.sites[2],before={...site.support(0)}
  assert.ok(buildPost(s,2,'tank'))
  const after=site.support(1)
  assert.ok(after.power>before.power&&after.radius>before.radius)
  for(let tick=0;tick<1600;tick++){
    const count=site.fire.update(.1,tick/10,null,0,0,undefined,undefined,undefined,1,1,1,1,site.support(tick/10))
    if(!count)break
  }
  assert.ok(site.fire.saved()>0&&!site.fire.cells.some(c=>c.heat>0))
})
test('all five side quests support a separate evacuation and never double-pay',async()=>{
  const {civilians}=await load('data/world')
  const {rescue}=await load('core/rescue')
  for(const c of civilians){
    const mission=rescue(new Scene(),[],c)
    mission.reset(c.index)
    mission.lift(new Vector3(c.resident.x,1.75+c.y,c.resident.z))
    const rally=new Vector3(c.rally.x,1.75,c.rally.z)
    assert.ok(mission.update(rally,0,true))
    assert.ok(!mission.update(rally,1,true))
  }
})
test('walk through the door, climb the stairs, pick up a resident and throw through each rescue window',async()=>{
  const {homeParts,homes}=await load('data/homes')
  const {civilians}=await load('data/world')
  const {Box3}=await import('three')
  const {rescue}=await load('core/rescue')
  const walls=homeParts.map(b=>new Box3(new Vector3(b.left,b.bottom,b.back),new Vector3(b.right,b.top,b.front)))
  for(const [i,h] of homes.entries()){
    const c=civilians[i+1],p=new Vector3(h.x,1.75,h.z+7),walk=movement(p)
    function go(dx,dz,n){
      for(let k=0;k<n;k++)walk(new Vector3(dx*.05,0,dz*.05),false,.01,false)
      for(let k=0;k<10;k++)walk(new Vector3(),false,.01,false)
    }
    go(0,-1,71)
    go(-1,0,81)
    go(0,-1,144)
    assert.ok(Math.abs(p.y-5.35)<.02,'stair height '+p.toArray())
    go(1,0,121)
    go(0,1,95)
    const m=rescue(new Scene(),walls,c)
    m.reset(c.index)
    m.lift(p)
    assert.ok(m.carrying(),p.toArray().join(','))
    m.toss(p,Math.PI,0)
    assert.ok(m.update(p,2,true,2),'window throw '+JSON.stringify(m.waypoint()))
  }
})
test('city department upgrades require local staff and do not affect other regions',async()=>{
  const {newCareer}=await load('meta/backup')
  const {hire,flow,stationBuy}=await load('meta/world')
  const s=newCareer()
  s.money=5000
  assert.ok(!stationBuy(s,0,'crew','training'))
  hire(s,0,'crew')
  hire(s,1,'crew')
  const baseline=flow(s,1)
  assert.ok(!stationBuy(s,0,'crew','bounty'))
  assert.ok(stationBuy(s,0,'crew','training'))
  assert.ok(flow(s,0)>baseline)
  assert.equal(flow(s,1),baseline)
})
test('fire locations vary across blocks and avoid solid buildings',async()=>{
  const {openBlock,ignitionPoint}=await load('data/ignition')
  const blocks=new Set()
  let seed=42
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<200;i++){
    const p=ignitionPoint(2,[],random)
    assert.ok(openBlock(p))
    blocks.add(Math.floor(p.x/20)+','+Math.floor(p.z/20))
  }
  assert.ok(blocks.size>25)
})
test('movement ramps up, brakes and widens the view consistently across frame rates',()=>{
  for(const fps of [20,30,60,144]){
    const pos=new Vector3(0,1.75,0),walk=movement(pos)
    let view
    for(let i=0;i<fps;i++)view=walk(new Vector3(8.5/fps,0,0),false,1/fps,false)
    assert.ok(Math.abs(pos.x-8.5*.95)<.001)
    assert.ok(view.fov>2.9&&view.fov<=3)
    for(let i=0;i<fps;i++)view=walk(new Vector3(),false,1/fps,false)
    assert.ok(Math.abs(pos.x-8.5*.99)<.001)
    assert.ok(view.fov<.001)
  }
})
test('jump shortly after leaving the roof, but not after the grace period',()=>{
  for(const [delay,expected] of [[.06,true],[.14,false]]){
    const pos=new Vector3(-8,10.05,-14.61),walk=movement(pos)
    while(pos.z<=-14.6)walk(new Vector3(0,0,.05),false,.01,false)
    for(let i=0;i<Math.round(delay*100);i++)walk(new Vector3(),false,.01,false)
    const y=pos.y
    walk(new Vector3(),true,.01,false)
    assert.equal(pos.y>y,expected)
  }
})
test('a tap just before landing buffers a jump, an early tap expires, and the view settles',()=>{
  for(const [tap,expected] of [[54,true],[40,false]]){
    const pos=new Vector3(0,1.75,0),walk=movement(pos)
    let dip=0,view
    for(let i=0;i<75;i++){
      view=walk(new Vector3(),i===0||i===tap,.01,false)
      dip=Math.max(dip,view.dip)
    }
    assert.equal(pos.y>1.75,expected)
    assert.ok(dip>0&&dip<.1)
    for(let i=0;i<100;i++)view=walk(new Vector3(),false,.01,false)
    assert.equal(view.dip,0)
    assert.equal(pos.y,1.75)
  }
})
test('air steering accelerates more gradually than ground movement',()=>{
  const pos=new Vector3(0,1.75,0),walk=movement(pos)
  walk(new Vector3(),true,.05,false)
  for(let i=0;i<2;i++)walk(new Vector3(.25,0,0),false,.05,false)
  assert.ok(pos.x>0&&pos.x<.25)
})
test('held jump takes off again after landing',()=>{
  const pos=new Vector3(0,1.75,0),walk=movement(pos)
  let count=0,rising=false
  for(let i=0;i<125;i++){
    const before=pos.y
    walk(new Vector3(),true,1/60,false)
    // A landing and the next takeoff can now share a display frame.
    if(!rising&&pos.y>before)count++
    rising=pos.y>before
  }
  assert.ok(count>=3)
})
test('flight strafes without rotating view, reverses and follows camera heading',()=>{
  const air=helicopter(new Scene()),camera=new PerspectiveCamera()
  air.enter(camera)
  camera.rotation.y=0
  air.pos.y=24
  const start=air.pos.clone()
  for(let i=0;i<15;i++)air.fly(camera,.05,1,0,-1,0,false)
  assert.ok(air.pos.x>start.x+8)
  assert.equal(camera.rotation.y,0)
  assert.equal(air.pos.z,start.z)
  for(let i=0;i<15;i++)air.fly(camera,.05,1,-1,0,0,false)
  assert.ok(air.pos.z>start.z+8)
  camera.rotation.y=Math.PI/2
  const x=air.pos.x
  for(let i=0;i<15;i++)air.fly(camera,.05,1,1,0,0,false)
  assert.ok(air.pos.x<x-8)
})
test('fire hurts on foot, heals away from heat and resets on death',async()=>{
  const {health}=await load('player/health')
  const hp=health(),pos=new Vector3(-9,1.75,-2),grid=fireGrid()
  assert.equal(hp(1,pos,grid.cells,true).hp,100)
  assert.equal(hp(1,pos,grid.cells).hp,69)
  pos.x=3
  assert.ok(hp(6,pos,grid.cells).hp>69)
  pos.x=-9
  assert.ok(hp(4,pos,grid.cells).dead)
  assert.equal(hp(.5,pos,grid.cells).hp,100)
})
test('Cedar Row entry requires three strikes and indoor flames survive aerial drops',async()=>{
  const {entry}=await load('core/entry')
  const door=entry(new Scene()),g=fireGrid()
  g.reset(1);door.reset(1)
  const pos=new Vector3(44,1.75,10),walk=movement(pos)
  const step=()=>walk(new Vector3(0,0,-.2),false,.05,false,undefined,door.closed())
  for(let i=0;i<12;i++)step()
  assert.ok(pos.z>8)
  assert.deepEqual([door.strike(),door.strike(),door.strike()],[2,1,0])
  for(let i=0;i<12;i++)step()
  assert.ok(pos.z<8)
  g.aerial(calls[1],24)
  assert.ok(g.cells.some(c=>c.inside&&c.heat>0))
  for(const c of g.cells)if(c.inside)g.advance(1,c.position,2,2)
  assert.ok(!g.cells.some(c=>c.heat>0))
})
test('truck line connects at hydrants, crew cools nearby fire and moving stows it',async()=>{
  const {supply}=await load('core/supply')
  const pos=new Vector3(6,1.75,6),truck=new Vector3(9,0,6)
  const line=supply(new Scene(),truck),grid=fireGrid()
  line.action(pos,true)
  assert.ok(line.pulling())
  pos.set(34,1.75,9)
  line.action(pos,false)
  assert.ok(line.connected())
  grid.reset(1)
  const {houseWalls,entry}=await load('core/entry')
  const walls=[...houseWalls(),entry(new Scene()).solid]
  const target=line.update(1,pos,grid.cells,walls)
  assert.ok(target)
  grid.advance(2,null,0,0,undefined,undefined,target)
  assert.equal(grid.cells[7].heat,0)
  assert.ok(grid.cells.some(c=>c.inside&&c.heat>0))
  assert.equal(line.update(2,pos,grid.cells.filter(c=>c.inside),walls),undefined)
  truck.x+=4
  line.update(2,pos,grid.cells,[])
  assert.ok(!line.connected())
})
test('an arsonist approaches a different site for the next incident and flees',async()=>{
  const {cityPeople}=await load('core/people')
  const scene=new Scene(),people=cityPeople(scene)
  people.choose(1)
  const next=people.update(.01,10,.01)
  assert.ok(next>1&&next<calls.length)
  const pos=scene.children[next-1].position
  const range=()=>Math.hypot(pos.x-calls[next].x,pos.z-calls[next].z)
  assert.ok(range()<.05)
  people.start(next)
  people.update(3,13,0)
  assert.ok(range()>2)
})

test('trunks block walking until chopped and wait for the player to leave before regrowing',async()=>{
  const {forestScene,chop,grow}=await load('core/forest')
  const {timber}=await load('data/forest')
  const {woods}=await load('data/district')
  const i=woods.findIndex(t=>t.x===-38&&t.z===-40)
  const p=woods[i],pos=new Vector3(p.x,1.75,p.z+2)
  const forest=forestScene(new Scene()),f={}
  globalThis.document={querySelector:()=>({textContent:''})}
  const step=movement(pos)
  function walk(){
    for(let frame=0;frame<24;frame++)step(new Vector3(0,0,-.1),false,.02,false,undefined,false,forest.nearby(f,[],pos))
  }
  walk()
  assert.ok(pos.z>p.z&&pos.y===1.75)
  for(let hit=1;hit<timber.hits;hit++)chop(f,i)
  assert.ok(forest.blocked(f,[],p.x,p.z,0))
  chop(f,i)
  walk()
  assert.ok(pos.z<p.z)
  grow(f,timber.regrow+timber.grow,p,[],[],[],1)
  assert.ok(!forest.blocked(f,[],p.x,p.z,0))
  grow(f,timber.regrow+timber.grow,{x:0,z:0},[],[],[],1)
  assert.ok(forest.blocked(f,[],p.x,p.z,0))
})
test('wildfire ignites, water protects, burnouts and regrowth survive backups',async()=>{
  const {grow}=await load('core/forest')
  const {timber}=await load('data/forest')
  const {woods}=await load('data/district')
  const {newCareer,readBackup}=await load('meta/backup')
  const s=newCareer()
  assert.ok(Object.keys(s.forest).length>5)
  assert.equal(s.intro,false)
  assert.ok(s.world.local.every(a=>!a.clear)&&s.world.cities.every(c=>c.heat>0))
  const p=woods[0],step=(dt,water=[])=>grow(s.forest,dt,{x:0,z:0},[],[p],water,2)
  s.forest={}
  step(1)
  assert.ok(s.forest[0].heat)
  step(1,[p]);assert.ok(s.forest[0].heat>0)
  step(1.5,[p]);step(1)
  assert.equal(s.forest[0].heat,0)
  step(timber.wet);step(timber.burn)
  assert.ok(s.forest[0].age>0)
  assert.deepEqual(readBackup(JSON.stringify(s)),s)
  s.forest[0].age=-2
  assert.throws(()=>readBackup(JSON.stringify(s)))
})
test('named games isolate players, prevent stale writes and recover a damaged latest save',async()=>{
  const {createSlot,openSlot,slotKey}=await load('meta/slots')
  const data=new Map()
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  const first=createSlot('A')
  assert.throws(()=>createSlot('A'))
  const a=openSlot(first),old=openSlot(first)
  a.data.money=650
  a.write(a.data)
  assert.throws(()=>old.write(old.data))
  const second=createSlot('B')
  assert.equal(slotKey(),second)
  assert.equal(openSlot(second).data.money,0)
  a.data.money=730
  a.write(a.data)
  data.set(first,'{')
  const repaired=openSlot(first)
  assert.ok(repaired.recovered)
  assert.equal(repaired.data.money,650)
  repaired.write(repaired.data)
  assert.equal(openSlot(first).data.money,650)
  assert.equal(openSlot(second).data.money,0)
})
test('right bay switchback stairs lead onto the helipad without jumping',()=>{
  globalThis.document={querySelector:()=>({textContent:''})}
  const pos=new Vector3(5.7,1.75,-12),walk=movement(pos)
  function go(x,z,frames){
    for(let n=0;n<frames;n++)walk(new Vector3(x,0,z),false,.04,false)
    for(let n=0;n<4;n++)walk(new Vector3(),false,.04,false)
  }
  go(0,-.2,61)
  assert.ok(pos.z< -23.4&&pos.y>5.7,JSON.stringify(pos))
  go(.2,0,20)
  assert.ok(pos.x>9,JSON.stringify(pos))
  go(0,.2,35)
  assert.ok(pos.y>=helipad.y+1.74,JSON.stringify(pos))
  go(-.2,0,70)
  assert.ok(pos.distanceTo(new Vector3(helipad.x,helipad.y+1.75,helipad.z))<4.7,JSON.stringify(pos))
})
test('a level stream falls at its rated distance, extends with upgrades and stops at obstacles',async()=>{
  const {Ray,Box3}=await import('three')
  const {trajectory}=await load('fire/trajectory')
  const trace=trajectory(),eye=new Ray(new Vector3(0,1.75,0),new Vector3(0,0,-1))
  for(const n of [5,12,30,45,90]){
    const {points,hit}=trace(eye,new Vector3(.15,1.4,-.4),n,[],[])
    assert.ok(hit)
    assert.ok(Math.abs(points.at(-1).z+n)<.05)
    assert.ok(Math.abs(points.at(-1).y)<.01)
    assert.ok(points[20].y>points[29].y)
  }
  const dying={position:new Vector3(0,0,-11),heat:.01}
  const last=trace(eye,eye.origin,30,[],[dying]).points.at(-1)
  assert.ok(Math.abs(last.z+11)<1)
  const wall=new Box3(new Vector3(-2,0,-24),new Vector3(2,4,-23))
  assert.equal(trace(eye,eye.origin,30,[wall],[]).points.at(-1).z,-23)
})
test('citywide fires include rooftops, pay once per block and persist across saves',async()=>{
  const {cityFire}=await load('fire/city')
  const {newCareer,readBackup}=await load('meta/backup')
  const {blaze}=await load('data/blaze')
  const s=newCareer(),fire=cityFire(new Scene())
  fire.load(s.blaze)
  const n=fire.active().length
  assert.ok(n>1200)
  const p=fire.active().find(c=>c.position.y>4).position
  const hits=[{point:p,radius:1,power:1}]
  assert.equal(fire.cool(s,.5,hits),0)
  assert.equal(fire.cool(s,2,hits),1)
  assert.equal(fire.cool(s,2,hits),0)
  assert.equal(s.money,blaze.reward)
  fire.load(readBackup(JSON.stringify(s)).blaze)
  assert.equal(fire.active().length,n-1)
})
test('Cedar police workbench trains local patrols independently of other cities',async()=>{
  const {newCareer}=await load('meta/backup')
  const {stationBuy,attackTime}=await load('meta/world')
  const s=newCareer(),i=s.world.cities.length
  const remote=attackTime(s,0),local=attackTime(s)
  s.money=1000
  assert.ok(!stationBuy(s,i,'police','watch'))
  s.world.local[1].police=1
  assert.ok(stationBuy(s,i,'police','watch'))
  assert.ok(attackTime(s)>local)
  assert.equal(attackTime(s,0),remote)
})

test('the street has twelve fires and every tile belongs to exactly one local block',async()=>{
  const {blocks,fun,terrain}=await load('data/fun')
  const {patches}=await load('data/blaze')
  assert.equal(blocks[0].ids.length,12)
  assert.ok(blocks.every(b=>b.ids.length>=10&&b.ids.length<=30))
  const ids=blocks.flatMap(b=>b.ids)
  assert.equal(ids.length,patches.length)
  assert.equal(new Set(ids).size,patches.length)
  assert.ok(blocks[0].ids.every(i=>terrain[i].pay===1&&patches[i].y<1))
  assert.ok(fun.gates.at(-1)/patches.length>=.85)
})
test('street auto-finish grants one bonus and funds Jumbo, with no repeated payout',async()=>{
  const {blocks,fun}=await load('data/fun')
  const {cityFire}=await load('fire/city')
  const {newCareer,readBackup}=await load('meta/backup')
  const {patches,blaze}=await load('data/blaze')
  const s=newCareer(),fire=cityFire(new Scene())
  fire.load(s.blaze,true,false)
  assert.equal(fire.active().length,0)
  fire.load(s.blaze,true,true)
  const hits=blocks[0].ids.map(i=>({point:new Vector3().copy(patches[i]),radius:1,power:2}))
  assert.equal(fire.cool(s,1,hits.slice(0,10)),10)
  assert.equal(fire.cool(s,1,hits.slice(10,11)),2)
  assert.equal(s.money,12*blaze.reward+fun.bonus)
  assert.ok(s.money>=fun.prices[2])
  assert.equal(fire.events.filter(e=>e.block).length,1)
  const again=readBackup(JSON.stringify(s))
  fire.load(again.blaze,true)
  assert.equal(fire.cool(again,1,hits),0)
  assert.equal(again.money,s.money)
})
test('new and classic careers retain their own tools and progression after a round trip',async()=>{
  const {newCareer,readBackup}=await load('meta/backup')
  const {tool}=await load('meta/economy')
  const s=newCareer()
  s.run.hard=true;s.run.helpers=3;s.run.seconds=75;s.run.usage[2]=23
  assert.deepEqual(readBackup(JSON.stringify(s)),s)
  assert.ok(tool(s,1).power>tool(s,0).power*1.5)
  s.run.helpers=99
  assert.throws(()=>readBackup(JSON.stringify(s)))
  delete s.run
  const old=readBackup(JSON.stringify(s))
  assert.equal(old.run,null)
  assert.deepEqual(tool(old,8),tiers[8])
})
test('six visible helpers move, acquire separate targets and leave valuable fires for players',async()=>{
  const {helpers}=await load('core/helpers')
  const {newCareer}=await load('meta/backup')
  const {terrain}=await load('data/fun')
  const {patches}=await load('data/blaze')
  const s=newCareer(),team=helpers(new Scene())
  s.run.helpers=6
  let shots=[]
  for(let i=1;i<=80;i++){shots=[];team(s,.05,i*.05,shots)}
  assert.equal(shots.length,6)
  assert.equal(new Set(shots.map(h=>h.point.x+','+h.point.z)).size,6)
  for(const h of shots){
    const i=patches.findIndex(p=>p.x===h.point.x&&p.z===h.point.z)
    assert.ok(!terrain[i].gold&&!terrain[i].hot)
  }
})
test('active pacing model reaches the final tool with no five-minute purchase drought',async()=>{
  const {simulate}=await load('meta/pace')
  const r=simulate()
  assert.equal(r.tier,9)
  assert.ok(r.gap<=r.limit)
})
test('city flames leave no ground geometry after the last plume fades',async()=>{
  const {cityFire}=await load('fire/city')
  const {newCareer}=await load('meta/backup')
  const s=newCareer(),scene=new Scene(),fire=cityFire(scene)
  s.blaze.fill(0,1)
  fire.load(s.blaze)
  fire.draw(1)
  assert.equal(scene.children.filter(m=>m.count).length,1)
  const point=fire.active()[0].position
  fire.cool(s,1,[{point,radius:1,power:100}])
  fire.draw(3)
  assert.ok(scene.children.every(m=>m.count===0))
})
test('water starts at the side nozzle, converges and never doubles back',async()=>{
  const {Ray}=await import('three')
  const {trajectory}=await load('fire/trajectory')
  const nozzle=new Vector3(.32,1.55,-.8)
  const {points}=trajectory()(new Ray(new Vector3(0,1.75,0),new Vector3(0,0,-1)),nozzle,12,[],[])
  assert.ok(points[0].equals(nozzle))
  assert.ok(points[5].x>.1)
  assert.equal(points.at(-1).x,0)
  assert.ok(points.slice(1).every((p,i)=>p.z<points[i].z))
})
test('a narrow stream can hit the seam between neighboring city fires',async()=>{
  const {Ray}=await import('three')
  const {trajectory}=await load('fire/trajectory')
  const {cityFire}=await load('fire/city')
  const {newCareer}=await load('meta/backup')
  const {blaze}=await load('data/blaze')
  const s=newCareer(),fire=cityFire(new Scene())
  fire.load(s.blaze)
  const pair=fire.active().slice(0,2)
  const mid=pair[0].position.clone().lerp(pair[1].position,.5)
  const start=mid.clone().add(new Vector3(4,1,0))
  const path=trajectory()(new Ray(start,new Vector3(-1,0,0)),start,8,[],pair)
  const point=path.points.at(-1)
  assert.ok(point.distanceTo(mid)<2)
  assert.equal(fire.cool(s,1,[{point,radius:blaze.spacing/2,power:100}]),2)
})
