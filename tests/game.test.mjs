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
const {calls,tiers,buildable}=await load('data/district')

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
test('workshop is enterable, the next bay is climbable, and roofs can be left',()=>{
  globalThis.document={querySelector:()=>({textContent:''})}
  const pos=new Vector3(0,1.75,-11),walk=movement(pos)
  const step=(z,n)=>{for(let i=0;i<n;i++)walk(new Vector3(0,0,z),false,.05,false)}
  step(-.2,80)
  assert.ok(pos.z< -20&&pos.z>=-21)
  assert.equal(pos.y,1.75)
  pos.set(-8,1.75,-11)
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
  assert.ok(truck.pos.z>16)
  truck.drive(.05,camera,1,1,1)
  assert.ok(truck.pos.x>9)
  assert.equal(truck.exit().y,1.75)
  truck.park()
  assert.equal(truck.pos.z,6)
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
  assert.equal(air.pos.y,0)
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
