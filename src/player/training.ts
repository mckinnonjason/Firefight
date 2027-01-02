import {recovery} from '../core/recovery'
import {helpers} from '../core/helpers'
import {shelf} from '../core/shelf'
import {streetHud} from '../ui/street'
import {fun,finds} from '../data/fun'
import {tiers} from '../data/district'
import {trajectory} from '../fire/trajectory'
import {cityFire,type StreamHit} from '../fire/city'
import {blaze,stream} from '../data/blaze'
import {stationParts,precinct} from '../data/station'
import {timber} from '../data/forest'
import {chop,grow,forestScene} from '../core/forest'
import {ignitionPoint} from '../data/ignition'
import {plazaScene} from '../core/plaza'
import {cities,plaza} from '../data/world'
import {isHome,homeParts} from '../data/homes'
import * as T from 'three'
import {drill as d,graphics,player,roofs} from '../data/config'
import {cityPeople} from '../core/people'
import {entry,houseWalls} from '../core/entry'
import {supply} from '../core/supply'
import {health} from './health'
import {calls,bench,desk,distance,pickups,truckLevels,aircraft,helipad,rescueSite} from '../data/district'
import {rescue} from '../core/rescue'
import {helicopter} from '../core/aircraft'
import {towers} from '../core/towers'
import {engine} from '../core/truck'
import {fireDrill} from '../fire/drill'
import {fronts} from '../fire/fronts'
import type {Stream} from '../core/posts'
import {advanceWorld,finale,ready} from '../meta/world'
import {world as w,fleet,civilians} from '../data/world'
import {water} from '../fire/water'
import {progress} from '../meta/progress'
import {backupMenu} from '../meta/backup'
import {toolbar} from '../ui/hud'
import {districtMap} from '../ui/map'
import {workshop} from '../ui/workshop'
import {audio} from '../ui/audio'
import {careerHud} from '../ui/career'
import {economy as e,introductions} from '../data/career'
import {awardGoals,factor,level,payout,rescuePay,tool} from '../meta/economy'
import {buildings} from './movement'
import {equipment} from './equipment'
import {fieldKit} from './field'
import type {controller} from './controller'

export function training(scene:T.Scene,camera:T.PerspectiveCamera,input:ReturnType<typeof controller>['input']){
  const forest=forestScene(scene),districtFire=cityFire(scene),trace=trajectory()
  const fire=fireDrill(scene),spray=water(scene),gear=equipment(),kit=fieldKit(scene)
  const team=helpers(scene),display=shelf(scene),recover=recovery(scene)
  const account=progress(),streetHudUI=streetHud()
  const blocked=(x:number,z:number,r:number)=>forest.blocked(account.state().forest,account.state().towers,x,z,r)
  const truck=engine(scene,blocked),sound=audio(),hud=careerHud()
  backupMenu(account.career,account.commit)
  const air=helicopter(scene,blocked),watch=towers(scene,account,blocked)
  const shop=workshop(account,input,()=>sound.cue('buy'),truck.park,air.park)
  const door=entry(scene),people=cityPeople(scene),vitals=health(),line=supply(scene,truck.pos)
  input.truck=truck.pos
  const map=districtMap(),bar=toolbar()
  const ray=new T.Ray(),point=new T.Vector3(),end=new T.Vector3()
  const walls=buildings.filter(b=>!isHome({x:(b.left+b.right)/2,z:(b.back+b.front)/2})).map(r=>new T.Box3(new T.Vector3(r.left,0,r.back),new T.Vector3(r.right,r.top,r.front)))
  walls.splice(roofs.length,1,...houseWalls())
  walls.shift()
  for(const b of [...homeParts,...stationParts])walls.push(new T.Box3(new T.Vector3(b.left,b.bottom,b.back),new T.Vector3(b.right,b.top,b.front)))
  let street:ReturnType<typeof plazaScene>|undefined
  const missions=civilians.map(c=>rescue(scene,walls,c))
  let mission=missions[0]
  let city:ReturnType<typeof fronts>|undefined
  let lastSave=0
  function checkpoint(){
    if(!city)return
    city.checkpoint()
    account.save()
    lastSave=time
  }
  window.addEventListener('pagehide',checkpoint)
  window.addEventListener('blur',checkpoint)
  input.onPause=checkpoint
  document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()})
  function resident(index:number){
    const b=account.state().world.local[index]
    missions[index-1].reset(b.evacuated?0:index)
    if(index!==rescueSite.index)return
    if(walls.at(-1)===door.solid)walls.pop()
    door.reset(!b.evacuated&&!b.clear?rescueSite.index:0)
    input.doorClosed=door.closed()
    if(input.doorClosed)walls.push(door.solid)
  }
  const floor=new T.Plane(new T.Vector3(0,1,0),0)
  const feed=new T.PerspectiveCamera(54,1,.1,220)
  let channel=1,pumping=false
  const boxes=[[-6,5],[-5,5],[-6,4],[1,-6]].map(([x,z])=>{
    const group=new T.Group()
    for(const [w,h,l,c] of [[.84,.84,.84,0xcd7739],[.14,.86,.86,0x36445a],[.86,.86,.14,0x36445a]]){
      const part=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshStandardMaterial({color:c}))
      group.add(part)
    }
    scene.add(group)
    return {group,home:new T.Vector3(x,.43,z),bounds:new T.Box3()}
  })
  let held:typeof boxes[number]|undefined
  function resetBoxes(){
    held=undefined
    for(const b of boxes){
      b.group.position.copy(b.home)
      b.group.visible=true
      b.bounds.setFromObject(b.group)
    }
  }
  resetBoxes()
  const el=(id:string)=>document.getElementById(id)!
  function write(id:string,value:string){
    if(el(id).textContent!==value)el(id).textContent=value
  }
  let swing=0,time=0,call=0,delay=0,noticeUntil=0,burning=1
  let site=calls[0]
  let bonusPaid=false
  let started=0,district=level(account.state()),pending=0
  let payment=0,bonus=0,rewards=0,saved=0
  let won:string[]=[]
  function notify(value:string){
    write('notice',value)
    noticeUntil=time+e.noticeTime
  }
  function dispatch(n:number,location=calls[n]){
    call=n
    site=location===calls[n]?{...location,...ignitionPoint(n)}:location
    district=level(account.state())
    started=time
    payment=bonus=rewards=saved=0
    won=[]
    mission.reset(n)
    people.start(location===calls[n]?n:0)
    door.reset(n)
    if(walls.at(-1)===door.solid)walls.pop()
    input.doorClosed=door.closed()
    if(input.doorClosed)walls.push(door.solid)
    input.carrying=bonusPaid=false
    fire.reset(call,site,account.free()?0:district)
    burning=1
    delay=0

  }
  function update(dt:number){
    const state=account.state(),free=account.free(),pos=camera.position
    display(state)
    const opening=!!state.run&&!state.tier
    const cleared=state.run?state.blaze.reduce((sum,n)=>sum+Number(!n),0):Infinity
    recover(state,state.blaze.length-cleared,time)
    input.worldOpen=cleared>=fun.unlock.world
    input.towerOpen=cleared>=fun.unlock.towers
    input.lesson=opening
    input.quick=!!state.run&&!free
    el('hud').classList.toggle('tutorial',opening)
    districtFire.load(state.blaze,!!state.run,!opening)
    const location=input.driving?truck.pos:input.flying?air.pos:pos
    el('hud').classList.toggle('visiting',input.visit>=0)
    if(input.visit>=0){
      sound.mix()
      const at=Math.hypot(Math.abs(input.townX)-plaza.desk,input.townZ)<=plaza.radius
      const office=input.townX<0?'crew':'police'
      if(input.interact&&at){input.shop=true;input.office=office}
      input.interact=false
      const title=cities[input.visit]?.name??'Cedar'
      write('hint',title+' · '+(at?'E · '+(office==='crew'?'Fire station':'Police station'):'WASD · Walk to a counter')+'  /  J · Return')
      shop()
      input.choice=0
      return
    }
    const boost=(k:Parameters<typeof factor>[1])=>factor(state,k)
    line.tune(boost('line'),boost('hydrant'))
    if(!free&&!city&&dt>0){
      if(opening){pos.set(calls[0].x,player.spawn[1],fun.spawnZ);camera.rotation.set(player.aimPitch,0,0,'YXZ')}
      city=fronts(scene,fire,state)
      if(opening)for(const c of fire.cells)if(!c.heat)c.enabled=false
      for(const c of civilians)resident(c.index)
      if(state.world.operation)notify('Last Signal · Operation active')
    }
    if(city&&!input.shop&&city.launchOperation()){
      checkpoint()
      notify('Last Signal · Contain the five fires')
    }
    const transmit=!!city&&ready(state)
    const closest=city?.nearest(location)??-1
    if(city){
      call=Math.max(0,closest)
      site=city.sites[call].site
      district=state.world.local[call].district
      if(!input.carrying&&!mission.airborne()){
        let nearest=Infinity
        for(const m of missions){
          const p=m.waypoint()
          if(p&&distance(location,p)<nearest){nearest=distance(location,p);mission=m}
        }
      }
    }
    if(input.map&&free&&input.ignite){
      const pin=map.pin()
      if(pin&&Math.abs(pin.x)<61&&Math.abs(pin.z)<61&&distance(pin,helipad)>10&&
        distance(pin,truck.pos)>6&&distance(pin,location)>5&&
        !walls.some(w=>w.distanceToPoint(new T.Vector3(pin.x,0,pin.z))<4.5)){
        dispatch(2,{...pin,name:'Custom fire',pay:0})
        map.clear()
        input.map=false
      }else write('mapAction','Choose an open spot away from buildings, vehicles and the district edge')
    }else if(!input.map)write('mapAction',free?'I · Start a Sandbox fire at your pin':'')
    input.ignite=false
    const knowTruck=state.run?cleared>=fun.unlock.truck:free||state.completedCalls>=introductions[0].calls||state.truck>0||input.driving
    const knowTowers=state.run?input.towerOpen:free||state.completedCalls>=introductions[1].calls||state.towers.length>0
    const knowAir=state.run?cleared>=fun.unlock.air:free||state.completedCalls>=introductions[2].calls||state.air>0
    const active=city?.sites.filter(a=>!a.data.clear)
    const otherRescues=missions.flatMap(m=>m!==mission&&m.waypoint()?[m.waypoint()!]:[])
    const objective=streetHudUI.update(state,location,camera.rotation.y,dt,!input.map&&!input.shop&&!input.feed)
    map.update(location,camera.rotation.y,truck.pos,objective??(transmit?desk:city&&closest<0?undefined:delay?calls[pending]:site),state.items,input.map,state.towers,state.air?air.pos:undefined,kit.monitor.visible?kit.monitor.position:undefined,mission.waypoint(),line.pulling(),knowTruck,knowAir,active?.map(a=>a.site),otherRescues,state.forest,districtFire.active(),!!state.run&&!input.worldOpen)
    hud.update(state,free,input.goals&&!input.map&&!input.shop,time)
    if(state.run?.won&&input.goals&&!input.map&&!input.shop){
      input.summary=true
      sound.mix()
      return
    }
    if(input.map){sound.mix();return}
    const near=(p:{x:number,z:number},r:number)=>pos.y<3&&distance(p,pos)<r
    const pickup=pickups.findIndex((p,i)=>!state.items[i]&&near(p,2.35))
    const atPolice=input.worldOpen&&!free&&near(precinct,precinct.reach)
    const atBench=near(bench,2.9)
    const atDesk=near(desk,1.85)
    const atTruck=knowTruck&&truck.near(pos)
    const atAir=knowAir&&air.near(pos)&&state.air>0
    if(input.hose&&!input.flying&&!input.driving&&!held&&!input.carrying)notify(line.action(pos,atTruck))
    input.hose=false
    if(input.carrying&&input.use){
      mission.toss(pos,camera.rotation.y,camera.rotation.x)
      input.carrying=input.use=input.held=false
    }
    if(input.interact){
      if(input.flying){
        if(!air.landed())notify('Land on open ground with Shift first')
        else{
          input.flying=false
          pos.copy(air.pos)
          pos.x+=3.25
          pos.y=air.pos.y+player.spawn[1]
          camera.rotation.x=-.07
        }
      }else if(input.driving){
        input.driving=false
        pos.copy(truck.exit())
        camera.rotation.x=-.07
      }else if(held){input.slot=2;input.use=true}
      else if(mission.reachable(pos)){
        mission.lift(pos)
        input.carrying=true
        input.slot=2
        notify('Carry or throw to the green + outside')
      }
      else if(atDesk&&transmit&&finale(state)){
        checkpoint()

        sound.cue('cash')
        notify('Broadcast stopped · The Ember Ring is down · +$'+w.finalReward)
      }
      else if(atPolice){input.office='police';input.shop=true}
      else if(atBench)input.shop=true
      else if(atDesk)input.feed=true
      else if(pickup>=0){
        state.items[pickup]=true
        input.slot=pickup+3
        account.save()
        notify('Equipped  ·  '+pickups[pickup].name)
      }else if(atAir){
        input.flying=true
        air.enter(camera)
      }
      else if(atTruck){
        if(line.connected()||line.pulling())notify('Supply line stowed')
        line.release()
        input.driving=true
      }
      else {input.slot=2;input.use=true}
      input.interact=false
    }
    shop()
    input.runScale=factor(state,'run')
    if(input.feed && input.choice){
      if(input.choice<=3+state.towers.length)channel=input.choice
      else notify('Build a tower with B to unlock this feed')
    }
    if(channel>3+state.towers.length)channel=1
    input.choice=0
    truck.upgrade(state.truck)
    if(!state.run)write('balance',free?'Sandbox':'$'+state.money.toLocaleString('en-US'))
    if(input.shop){sound.mix();return}
    time+=dt
    if(state.run&&!state.run.won)state.run.seconds+=dt
    if(time>noticeUntil)write('notice','')
    let speed=0,flight=''
    if(input.flying){
      if(input.reset)air.park()
      flight=air.fly(camera,dt,state.air,input.throttle,input.steer,input.vertical,input.drop,boost('rotor'),boost('lift'),boost('refill'))
    }else if(input.driving){
      if(input.reset)truck.park()
      speed=truck.drive(dt,camera,input.throttle,input.steer,state.truck,boost('engine'),boost('torque'),boost('steering'))
    }else if(input.reset&&!opening){
      resetBoxes()
      if(city){
        const reset=city.sites.reduce((best,a)=>distance(pos,a.site)<distance(pos,city!.sites[best].site)?a.i:best,0)
        const repeat=state.world.victory&&state.world.local[reset].clear
        city.restart(reset)
        if(repeat&&reset&&!input.carrying&&!mission.airborne()&&state.world.local[reset].evacuated){
          state.world.local[reset].evacuated=false
          resident(reset)
        }else if(reset===rescueSite.index&&!input.carrying&&!mission.airborne())resident(reset)
        checkpoint()
      }else dispatch(0)
    }
    if(input.driving&&input.drop){
      if(state.truck===2)pumping=!pumping
      else notify('Upgrade to Pumper at the workbench')
    }
    if(!input.driving)pumping=false
    const splash=air.update(dt,state.air,input.flying,boost('bucket'))
    input.drop=false
    const previousTowers=state.towers.length
    const blueprint=watch.update(pos,camera.rotation,input.build,input.place,input.remove,truck.pos)
    if(previousTowers<state.towers.length)sound.cue('buy')
    input.place=input.remove=false
    if(input.next&&free)dispatch((call+1)%calls.length)
    input.next=input.reset=false
    for(const m of missions)if(m!==mission)m.update(pos,time,false,dt)
    if(mission.update(pos,time,!input.driving&&!input.flying,dt)){
      if(input.carrying)input.slot=0
      input.carrying=false
      if(delay)delay=Math.min(delay,e.delay)
      notify('Resident safe')
      if(city&&!state.world.local[mission.site.index].evacuated){
        state.world.local[mission.site.index].evacuated=true
        state.rescues++
        const cash=rescuePay(state)
        state.money+=cash
        const reward=awardGoals(state)

        notify(mission.site.name+' safe · Rescue +$'+cash)
        sound.cue('cash')
        console.info('[Firefight]',{event:'resident',earned:cash+reward.amount})
        checkpoint()
      }
    }
    if(city){
      const report=advanceWorld(state,dt)
      if(report.cash){sound.cue('cash')}
      const arrest=report.events.find(item=>item.includes('arrested'))
      if(arrest)notify(arrest)
      const ignited=city.timers(dt,input.carrying||mission.airborne()?mission.site.index:0,(i,cash)=>{
        notify(calls[i].name+' · Patrol stopped an arsonist')

        sound.cue('cash')
        checkpoint()
      })
      for(const index of ignited){
        people.start(index)
        state.world.local[index].evacuated=false
        resident(index)
        notify('Arson reported · '+calls[index].name)
      }
      if(ignited.length||report.cash||time-lastSave>w.checkpoint)checkpoint()
    }
    const nextCall=people.update(dt,time,delay,city&&state.world.local.map(a=>a.timer),!!city&&state.world.victory,city&&state.world.local.map(a=>a.rest>a.timer&&a.clear),city?.sites.map(a=>a.site))
    if(delay&&!input.carrying&&!mission.airborne()){
      delay=Math.max(0,delay-dt)
      if(!delay)dispatch(nextCall)
    }
    const tier=tool(state)
    ray.origin.copy(pos)
    camera.getWorldDirection(ray.direction)
    let distanceToHit=Math.max(tier.range,d.reach)
    if(ray.intersectPlane(floor,point))distanceToHit=Math.min(distanceToHit,pos.distanceTo(point))
    for(const wall of walls){
      if(ray.intersectBox(wall,point))distanceToHit=Math.min(distanceToHit,pos.distanceTo(point))
    }
    input.trunks=forest.nearby(state.forest,state.towers,pos)
    const tree=forest.aim(state.forest,state.towers,ray,distanceToHit)
    distanceToHit=tree.limit
    const facingDoor=door.closed()&&!!ray.intersectBox(door.solid,point)&&point.distanceTo(pos)<=d.reach&&point.distanceTo(pos)<=distanceToHit+.01
    let target:typeof held
    for(const b of boxes){
      if(!b.group.visible||!ray.intersectBox(b.bounds,point))continue
      const dist=point.distanceTo(pos)
      if(dist<distanceToHit){distanceToHit=dist;target=b}
    }
    const nearTree=!target&&tree.index>=0&&tree.limit<=d.reach
    if(distanceToHit>d.reach)target=undefined
    if(input.use&&input.slot===2&&!held&&!input.carrying&&mission.reachable(pos)){
      mission.lift(pos)
      input.carrying=true
    }
    if(held||input.carrying)input.slot=2
    const slot=input.slot,away=input.driving||input.feed||input.flying||input.build
    const empty=slot>2&&!state.items[slot-3]
    const using=!away&&!empty&&(input.latched||input.held||input.use)
    if(slot===1 && using && swing<=0){
      swing=d.swingTime/boost('axe')
      if(facingDoor){
        const left=door.strike()
        if(!left){
          walls.pop()
          input.doorClosed=false
          notify('Entry clear  /  Watch for flames inside')
        }
      }else if(target)target.group.visible=false
      else if(nearTree){
        chop(state.forest,tree.index)
        input.trunks=forest.nearby(state.forest,state.towers,pos)
        checkpoint()
      }
    }
    swing=Math.max(0,swing-dt)
    if(input.use && slot===2 && !away&&!input.carrying){
      if(held){
        const drop=ray.direction.clone().setY(0).normalize().multiplyScalar(1.65).add(pos)
        drop.y=.43
        if(Math.abs(drop.x)<65 && Math.abs(drop.z)<65 && pos.y<3 &&
          !walls.some(w=>w.distanceToPoint(drop)<.65)&&distance(drop,truck.pos)>3 &&
          !boxes.some(b=>b.group.visible && b.group.position.distanceTo(drop)<1) &&
          !calls.some(c=>Math.abs(drop.z-c.z)<1.3 && Math.abs(drop.x-c.x)<4.3)){
          held.group.position.copy(drop)
          held.group.visible=true
          held.bounds.setFromObject(held.group)
          held=undefined
        }else notify('Face clear ground to drop')
      }else if(target){
        held=target
        held.group.visible=false
      }
    }
    const zoom=kit.update(pos,ray.direction,time,state.items,away||empty?-1:slot,input.use)
    if(slot===5 && input.use&&!empty&&!away)notify(kit.place(pos))
    const fov=zoom?22:graphics.fov+(away?0:input.runFov)
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
    const spraying=using && slot===0
    const muzzle=gear.pose(empty?2:slot,time,spraying,Math.sin(Math.PI*swing*boost('axe')/d.swingTime),!!held,camera.aspect,state.tier,input.carrying)
    muzzle.applyQuaternion(camera.quaternion).add(pos)
    if(city)for(const a of city.sites)if(a.i)a.group.visible=!opening&&!a.data.clear
    const incidents=city?city.sites.filter(a=>!a.data.clear&&(!opening||!a.i)).map(a=>a.fire):[fire]
    const cells=incidents.flatMap(f=>f.cells)
    const targets=[...cells,...districtFire.active()]
    const path=spraying?trace(ray,muzzle,tier.range,
      [...walls,...forest.obstacles(state.forest,state.towers),...boxes.filter(b=>b.group.visible).map(b=>b.bounds)],targets):undefined
    if(path)end.copy(path.points[path.points.length-1])
    const hit=!!path?.hit
    spray(muzzle,end,time,spraying,hit,state.tier,path?.points)
    const ground=targets.filter(c=>c.heat>0&&c.position.y<1)
    const jet=kit.spray(time,ground,walls)
    if(splash)for(const f of incidents)f.aerial(splash,aircraft[state.air].radius*boost('bucket'))
    const roofJet=truck.suppress(time,pumping,ground,walls,fleet.truckRange*boost('turret'))
    const crew=line.update(time,pos,ground,walls)
    const impact=hit?end:null
    const simulate=(f:typeof fire,step:number,post?:Stream)=>f.update(step,time,impact,tier.power,tier.radius,jet,roofJet,crew,boost('crew')*boost('mains'),boost('monitor'),boost('pump'),boost('wet'),post)
    if(city){
      burning=0
      for(const a of city.sites){
        if(opening&&a.i)continue
        const post=a.support(time)
        if(a.data.clear)continue
        const step=post||city.engaged(a.i,location,[impact,jet,roofJet,crew,splash])?dt:0
        a.data.elapsed+=step
        const count=simulate(a.fire,step,post)
        if(a.i===call)burning=count
        if(count)continue
        const fraction=a.fire.saved()
        if(state.world.operation&&a.i&&!fraction){
          city.restart(a.i)
          notify(a.site.name+' · Fire spreading again')
          continue
        }
        city.finish(a.i,fraction)
        const cash=Math.max(opening&&!a.i?tiers[1].price:0,payout(state,a.site.pay,fraction,a.data.district))
        state.money+=cash
        if(fraction){state.completedCalls++;sound.cue('out')}
        const reward=awardGoals(state)
        const total=cash+reward.amount
        if(total){sound.cue('cash')}
        console.info('[Firefight]',{event:'call',site:a.site.name,seconds:Math.round(a.data.elapsed),earned:total})
        if(a.i===call)input.latched=false
        checkpoint()
      }
    }else burning=simulate(fire,dt)
    const hits:StreamHit[]=[]
    if(spraying&&state.run&&!state.run.won)state.run.usage[state.tier]+=dt
    if(impact)hits.push({point:impact,radius:tier.radius,power:tier.power})
    if(roofJet)hits.push({point:roofJet,radius:stream.truckRadius,power:fleet.roofPower*boost('pump')})
    if(jet)hits.push({point:jet,radius:stream.monitorRadius,power:fleet.monitorPower*boost('monitor')})
    if(crew)hits.push({point:crew,radius:stream.crewRadius,power:e.baseCrew*boost('crew')*boost('mains')})
    if(splash&&dt>0)hits.push({point:splash,radius:aircraft[state.air].radius*boost('bucket'),power:Math.max(blaze.heat,timber.resistance)/dt,aerial:true})
    if(impact&&state.run&&state.levels.power>=fun.burst)hits.push({point:impact,radius:tier.radius+fun.burstRadius,power:tier.power*fun.burstPower})
    if(city&&state.run&&!opening)team(state,dt,time,hits)
    if(city&&districtFire.cool(state,dt,hits)){
      const events=districtFire.events.splice(0)
      if(state.run){
        const best=events.find(e=>e.area)||events.find(e=>e.block)||events[0]
        streetHudUI.reward(best.position,events.reduce((n,e)=>n+e.cash,0),camera,best.area||best.block)
        const unlock=fun.unlock
        const crossed=(n:number)=>cleared<n&&cleared+events.length>=n
        if(crossed(unlock.truck))notify('Truck ready · E in the garage')
        else if(crossed(unlock.crew))notify('U · Hire a firefighter')
        else if(crossed(unlock.towers))notify('B · Build watchtowers')
        else if(crossed(unlock.world))notify('J · Visit other cities and hire police')
        else if(crossed(unlock.air))notify('U · Aircraft and advanced upgrades')
        const prize=events.find(e=>finds.includes(e.index))
        if(prize)notify('Found the '+fun.finds[finds.indexOf(prize.index)]+' · G to view')
        sound.patch(time,!!best.block)
        if(!districtFire.active().length&&!state.run.won){state.run.won=true;input.goals=true}
      }
      checkpoint()
    }
    districtFire.draw(time)
    if(!opening)grow(state.forest,dt,location,state.towers,cells.filter(c=>c.enabled&&c.heat>0&&!c.inside).map(c=>c.position),[],0,hits,state.blaze)
    const wild=forest.draw(opening?{}:state.forest,state.towers,time)
    sound.mix(dt,spraying||!!roofJet,Math.max(hits.length&&districtFire.wet.size&&Array.from(districtFire.wet.values()).some(v=>time-v<.18)?1:0,...incidents.map(f=>f.vapor())),Math.min(burning?distance(location,site):Infinity,...wild.map(t=>distance(location,t.position))))
    const life=vitals(dt,pos,[...targets,...wild],input.driving||input.flying,boost('armor'),boost('recover'))
    el('healthValue').toggleAttribute('data-full',life.hp===100)
    write('healthValue',life.hp+' HP')
    el('health').style.setProperty('--life',life.hp+'%')
    el('hud').classList.toggle('scorched',life.contact)
    if(life.dead){
      pos.set(...player.spawn)
      camera.rotation.set(player.aimPitch,player.yaw,0,'YXZ')
      if(input.carrying)mission.reset(mission.site.index)
      if(held){held.group.visible=true;held=undefined}
      if(line.pulling())line.release()
      input.held=input.latched=input.carrying=input.feed=input.build=false
      input.slot=0
      input.respawn=true
      notify('Downed by fire  /  Respawned at station')
    }
    const finished=!city&&!burning&&!delay
    if(finished){
      pending=people.choose(call)
      delay=mission.waypoint()?rescueSite.grace:e.delay
      saved=fire.saved()
      payment=free?0:payout(state,site.pay,saved,district)
      if(saved)state.completedCalls++
      state.money+=payment
      if(saved)sound.cue('out')
      input.latched=false
    }
    const rescued=delay>0&&mission.safe()&&!bonusPaid
    if(rescued){
      bonusPaid=true
      state.rescues++
      bonus=free?0:rescuePay(state)
      state.money+=bonus
    }
    if(finished||rescued){
      const goals=free?{amount:0,won:[]}:awardGoals(state)
      rewards+=goals.amount
      won.push(...goals.won.map(g=>g.label))
      account.save()
      const earned=(finished?payment:0)+(rescued?bonus:0)+goals.amount
      if(earned){sound.cue('cash')}
      console.info('[Firefight]',{event:finished?'call':'late rescue',site:site.name,district,seconds:Math.round(time-started),earned,total:payment+bonus+rewards})
    }
    const contained=state.world.local.slice(1).filter(a=>a.clear).length
    const clear=state.run?Math.floor(cleared*10000/state.blaze.length)/100:city?Math.floor(10000*(contained+state.blaze.length-districtFire.active().length)/(calls.length-1+state.blaze.length))/100:burning?0:100
    write('goal','Cedar · '+clear+'% clear')
    write('supply',away||!knowTruck?'':line.hint(pos,atTruck))
    const prompt=held?'F or E  ·  Drop on clear ground':facingDoor?'2 · Axe   /   F · Chop door   /   '+door.remaining()+' hits left':nearTree?'2 · Axe   /   F · Chop tree   /   '+(timber.hits-(state.forest[tree.index]?.cuts||0))+' hits left':atPolice?'E · Police workbench':atBench?'E  ·  Open workbench':atDesk?'E  ·  Camera desk':
      pickup>=0?'E  ·  Collect '+pickups[pickup].name:atTruck&&knowTruck?'E  ·  Drive truck':target?'E  ·  Pick up crate   /   Axe to break':
      empty?'Empty  ·  Find the purple '+(slot+1)+' on your map':
      [input.latched?'F · Stop spray  /  '+Math.round(distance(pos,end))+' m':burning&&distance(pos,site)<tier.range+e.nearby?
        (distance(pos,site)>tier.range?'Move closer · ':'F · Spray · ')+tier.range+' m':
        '', '', '',...pickups.map(p=>p.help)][slot]
    write('hint',input.build?blueprint:input.flying?flight:input.driving?speed+' km/h  ·  WASD drive  /  E exit  /  R return'+(state.truck===2?'  /  F pump '+(pumping?'ON':'OFF'):''):
      input.feed?'CAM 0'+channel+'  ·  1 Yard  /  2 Incident  /  3 Forest'+(knowTowers?'  /  4–6 Towers':'')+'  /  E exit':
      input.carrying?'Carrying '+mission.site.name.toLowerCase()+'  /  F · Throw toward green +':
      atDesk&&transmit&&!held?'E · Send evidence and stop the broadcast':
      mission.reachable(pos)&&!held?'E  ·  Carry '+mission.site.name.toLowerCase():atAir&&knowAir&&!held?'E  ·  Fly helicopter':prompt)
    if(away)write('motion','')
    document.querySelector('nav')!.hidden=away||opening
    document.querySelector('i')!.hidden=away
    bar(slot,tier.name,state.items)
    input.use=false
    if(input.feed){
      feed.aspect=camera.aspect
      feed.updateProjectionMatrix()
      if(channel===1){feed.position.set(11,9,-14);feed.lookAt(-4,0,3)}
      if(channel===2){feed.position.set(site.x,11,site.z+10);feed.lookAt(site.x,1,site.z)}
      if(channel===3){feed.position.set(-36,17,25);feed.lookAt(-44,1,40)}
      if(channel>=4)watch.view(feed,state.towers[channel-4])
    }
  }
  function render(renderer:T.WebGLRenderer){
    if(input.visit>=0){
      street??=plazaScene()
      street(renderer,input.visit,input.townX,input.townZ,camera.aspect)
      return
    }
    const eye=camera.position.y
    if(!input.driving&&!input.flying)camera.position.y-=input.landingDip
    renderer.render(scene,input.feed?feed:camera)
    camera.position.y=eye
    if(!input.driving&&!input.flying&&!input.feed&&!input.map&&!input.shop&&!input.build)gear.render(renderer)
  }
  function filmEffects(t:number){
    const state=account.state()
    districtFire.draw(t)
    forest.draw(state.run&&!state.tier?{}:state.forest,state.towers,t)
    if(city){
      for(const a of city.sites)if(!a.data.clear)a.fire.update(0,t,null)
    }else fire.update(0,t,null)
  }
  return {update,render,account,sound,filmEffects,forest:()=>account.state().forest,stands:()=>account.state().towers}
}
