import * as T from 'three'
import {drill as d,graphics,player,roofs} from '../data/config'
import {cityPeople} from '../core/people'
import {entry,houseWalls} from '../core/entry'
import {supply} from '../core/supply'
import {health} from './health'
import {calls,bench,desk,distance,pickups,tiers,truckLevels,aircraft,helipad,rescueSite} from '../data/district'
import {rescue} from '../core/rescue'
import {helicopter} from '../core/aircraft'
import {towers} from '../core/towers'
import {engine} from '../core/truck'
import {fireDrill} from '../fire/drill'
import {water} from '../fire/water'
import {progress} from '../meta/progress'
import {backupMenu} from '../meta/backup'
import {toolbar} from '../ui/hud'
import {districtMap} from '../ui/map'
import {workshop} from '../ui/workshop'
import {buildings} from './movement'
import {equipment} from './equipment'
import {fieldKit} from './field'
import type {controller} from './controller'

export function training(scene:T.Scene,camera:T.PerspectiveCamera,input:ReturnType<typeof controller>['input']){
  const fire=fireDrill(scene),spray=water(scene),gear=equipment(),kit=fieldKit(scene)
  const account=progress(),shop=workshop(account),truck=engine(scene)
  backupMenu(account.career)
  const air=helicopter(scene),watch=towers(scene,account)
  const door=entry(scene),people=cityPeople(scene),vitals=health(),line=supply(scene,truck.pos)
  input.truck=truck.pos
  const map=districtMap(),bar=toolbar()
  const ray=new T.Ray(),point=new T.Vector3(),end=new T.Vector3()
  const walls=buildings.map(r=>new T.Box3(new T.Vector3(r.left,0,r.back),new T.Vector3(r.right,r.top,r.front)))
  walls.splice(roofs.length,1,...houseWalls())
  const mission=rescue(scene,walls)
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
  function notify(value:string){
    write('notice',value)
    noticeUntil=time+3.5
  }
  function dispatch(n:number,location=calls[n]){
    call=n
    site=location
    mission.reset(n)
    people.start(location===calls[n]?n:0)
    door.reset(n)
    if(walls.at(-1)===door.solid)walls.pop()
    input.doorClosed=door.closed()
    if(input.doorClosed)walls.push(door.solid)
    input.carrying=bonusPaid=false
    fire.reset(call,site)
    burning=1
    delay=0
    notify((n>0&&location===calls[n]?'ARSON REPORTED   /   ':'DISPATCH   /   ')+site.name)
  }
  function update(dt:number){
    const state=account.state(),free=account.free(),pos=camera.position
    const location=input.driving?truck.pos:input.flying?air.pos:pos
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
    map.update(location,camera.rotation.y,truck.pos,delay?undefined:site,state.items,input.map,state.towers,state.air?air.pos:undefined,kit.monitor.visible?kit.monitor.position:undefined,mission.waypoint(),line.pulling())
    if(input.map)return
    const near=(p:{x:number,z:number},r:number)=>pos.y<3&&distance(p,pos)<r
    const pickup=pickups.findIndex((p,i)=>!state.items[i]&&near(p,2.35))
    const atBench=near(bench,2.9)
    const atDesk=near(desk,1.85)
    const atTruck=truck.near(pos)
    const atAir=air.near(pos)&&state.air>0
    if(input.hose&&!input.flying&&!input.driving&&!held&&!input.carrying)notify(line.action(pos,atTruck))
    input.hose=false
    if(input.carrying&&input.use){
      mission.toss(pos,camera.rotation.y,camera.rotation.x)
      input.carrying=input.use=input.held=false
    }
    if(input.interact){
      if(input.flying){
        if(air.pos.y>.05)notify('Land on open ground with Shift first')
        else{
          input.flying=false
          pos.copy(air.pos)
          pos.x+=3.25
          pos.y=1.75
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
    shop(input.shop,input.choice,truck.park,air.park)
    if(input.feed && input.choice){
      if(input.choice<=3+state.towers.length)channel=input.choice
      else notify('Build a tower with B to unlock this feed')
    }
    if(channel>3+state.towers.length)channel=1
    input.choice=0
    truck.upgrade(state.truck)
    write('balance',free?'SANDBOX':'$'+state.money+'  ·  CAREER')
    write('info',!free&&!account.persistent()?'Save unavailable':state.completedCalls+' calls  /  '+truckLevels[state.truck].name)
    if(input.shop)return
    time+=dt
    if(time>noticeUntil)write('notice','')
    let speed=0,flight=''
    if(input.flying){
      if(input.reset)air.park()
      flight=air.fly(camera,dt,state.air,input.throttle,input.steer,input.vertical,input.drop)
    }else if(input.driving){
      if(input.reset)truck.park()
      speed=truck.drive(dt,camera,input.throttle,input.steer,state.truck)
    }else if(input.reset){
      resetBoxes()
      dispatch(free?0:call)
    }
    if(input.driving&&input.drop){
      if(state.truck===2)pumping=!pumping
      else notify('Upgrade to Pumper at the workbench')
    }
    if(!input.driving)pumping=false
    const splash=air.update(dt,state.air,input.flying)
    input.drop=false
    const blueprint=watch.update(pos,camera.rotation,input.build,input.place,input.remove,truck.pos)
    input.place=input.remove=false
    if(input.next&&free)dispatch((call+1)%calls.length)
    input.next=input.reset=false
    if(mission.update(pos,time,!input.driving&&!input.flying,dt)){
      if(input.carrying)input.slot=0
      input.carrying=false
      if(delay)delay=Math.min(delay,8)
      notify('Resident safe')
    }
    const nextCall=people.update(dt,time,delay)
    if(delay&&!input.carrying&&!mission.airborne()){
      delay=Math.max(0,delay-dt)
      if(!delay)dispatch(nextCall)
    }
    const tier=tiers[state.tier]
    ray.origin.copy(pos)
    camera.getWorldDirection(ray.direction)
    let distanceToHit=Math.max(tier.range,d.reach)
    if(ray.intersectPlane(floor,point))distanceToHit=Math.min(distanceToHit,pos.distanceTo(point))
    for(const wall of walls){
      if(ray.intersectBox(wall,point))distanceToHit=Math.min(distanceToHit,pos.distanceTo(point))
    }
    const facingDoor=door.closed()&&!!ray.intersectBox(door.solid,point)&&point.distanceTo(pos)<=d.reach&&point.distanceTo(pos)<=distanceToHit+.01
    let target:typeof held
    for(const b of boxes){
      if(!b.group.visible||!ray.intersectBox(b.bounds,point))continue
      const dist=point.distanceTo(pos)
      if(dist<distanceToHit){distanceToHit=dist;target=b}
    }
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
      swing=d.swingTime
      if(facingDoor){
        const left=door.strike()
        if(!left){
          walls.pop()
          input.doorClosed=false
          notify('Entry clear  /  Watch for flames inside')
        }
      }else if(target)target.group.visible=false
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
    const muzzle=gear.pose(empty?2:slot,time,spraying,Math.sin(Math.PI*swing/d.swingTime),!!held,camera.aspect,state.tier,input.carrying)
    muzzle.applyQuaternion(camera.quaternion).add(pos)
    if(spraying)distanceToHit=fire.target(ray,distanceToHit)
    ray.at(distanceToHit,end)
    const hit=spraying&&distanceToHit<tier.range
    spray(muzzle,end,time,spraying,hit,state.tier)
    const jet=kit.spray(time,fire.cells,walls)
    if(splash)fire.aerial(splash,aircraft[state.air].radius)
    const roofJet=truck.suppress(time,pumping,fire.cells,walls)
    const crew=line.update(time,pos,fire.cells,walls)
    burning=fire.update(dt,time,hit?end:null,tier.power,tier.radius,jet,roofJet,crew)
    const life=vitals(dt,pos,fire.cells,input.driving||input.flying)
    write('healthValue',life.hp+' HP')
    el('health').style.setProperty('--life',life.hp+'%')
    el('hud').classList.toggle('scorched',life.contact)
    if(life.dead){
      pos.set(...player.spawn)
      camera.rotation.set(player.aimPitch,player.yaw,0,'YXZ')
      if(input.carrying)mission.reset(call)
      if(held){held.group.visible=true;held=undefined}
      if(line.pulling())line.release()
      input.held=input.latched=input.carrying=input.feed=input.build=false
      input.slot=0
      input.respawn=true
      notify('Downed by fire  /  Respawned at station')
    }
    let payment=0
    if(!burning&&!delay){
      people.choose(call)
      delay=mission.waypoint()?rescueSite.grace:8
      const saved=fire.saved()
      const pay=saved?Math.round(site.pay*(.5+.5*saved)):0
      if(saved)state.completedCalls++
      if(!free){state.money+=pay;payment=pay}
      account.save()
      notify(!saved?'BURNED OUT  /  NO PAY':free?'FIRE OUT':'CITY PAYMENT   +$'+pay)
      input.latched=false
    }
    if(delay&&mission.safe()&&!bonusPaid){
      bonusPaid=true
      if(!free)state.money+=rescueSite.bonus
      account.save()
      notify(free?'RESCUE COMPLETE':(payment?'CITY +$'+payment+'  /  ':'')+'RESCUE BONUS   +$'+rescueSite.bonus)
    }
    const objective=delay?'CLEAR   /   Next call in '+Math.ceil(delay)+'s':site.name.toUpperCase()+'  ·  '+Math.round(distance(location,site))+' m\n'+burning+' ACTIVE  /  '+(free?'N · Next':'Up to $'+site.pay)
    const rescueTarget=mission.waypoint()
    const inside=fire.cells.some(c=>c.inside&&c.heat>0)
    const rescueInfo=rescueTarget?'\n+ '+(input.carrying||mission.airborne()?'Safe zone':'Resident')+' · '+Math.round(distance(location,rescueTarget))+' m':''
    write('goal',objective+rescueInfo+(inside?'\nHouse 12  /  '+(door.closed()?'Axe required':'Interior fire'):''))
    write('supply',away?'':line.hint(pos,atTruck))
    const prompt=held?'F or E  ·  Drop on clear ground':facingDoor?'2 · Axe   /   F · Chop door   /   '+door.remaining()+' hits left':atBench?'E  ·  Open workbench':atDesk?'E  ·  Camera desk':
      pickup>=0?'E  ·  Collect '+pickups[pickup].name:atTruck?'E  ·  Drive truck':target?'E  ·  Pick up crate   /   Axe to break':
      empty?'Empty  ·  Find the purple '+(slot+1)+' on your map':
      [input.latched?'F  ·  Stop spray':(input.free?'Tap or toggle F':'Hold click or toggle F')+'  /  '+tier.range+' m','F  ·  Swing axe','F  ·  Pick up a crate',...pickups.map(p=>p.help)][slot]
    write('hint',input.build?blueprint:input.flying?flight:input.driving?speed+' km/h  ·  WASD drive  /  E exit  /  R return'+(state.truck===2?'  /  F pump '+(pumping?'ON':'OFF'):''):
      input.feed?'CAM 0'+channel+'  ·  1 Yard  /  2 Incident  /  3 Forest  /  4–6 Towers  /  E exit':
      input.carrying?'Carrying resident  /  F · Throw toward green +':
      mission.reachable(pos)&&!held?'E  ·  Carry resident':atAir&&!held?'E  ·  Fly helicopter':prompt)
    if(away)write('motion','')
    document.querySelector('nav')!.hidden=away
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
    const eye=camera.position.y
    if(!input.driving&&!input.flying)camera.position.y-=input.landingDip
    renderer.render(scene,input.feed?feed:camera)
    camera.position.y=eye
    if(!input.driving&&!input.flying&&!input.feed&&!input.map&&!input.shop&&!input.build)gear.render(renderer)
  }
  return {update,render,stands:()=>account.state().towers}
}
