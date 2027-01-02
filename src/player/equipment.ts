import * as T from 'three'
import {country} from '../core/country'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function equipment(){
  const scene=new T.Scene()
  const eye=new T.PerspectiveCamera(63,1,.01,5)
  const rig=new T.Group()
  const light=new T.DirectionalLight(0xffe4b6,2.5)
  light.position.set(-2,4,1)
  scene.add(rig,light,new T.HemisphereLight(0xe2faff,0x8394bb,1.6))
  const tools=Array.from({length:6},()=>new T.Group())
  rig.add(...tools)
  const [hose,axe,hands]=tools
  const dark=0x192638,rubber=0x32465b,red=0xe54122,metal=0xb6c4cc,lime=0xdafe54,gold=0xf69326
  const materials=new Map<number,T.MeshStandardMaterial>()
  function part(group:T.Group,geo:T.BufferGeometry,color:number,x:number,y:number,z:number){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,metalness:color===metal?.6:.05,roughness:.48}))
    const mesh=new T.Mesh(geo,materials.get(color))
    mesh.position.set(x,y,z)
    group.add(mesh)
    return mesh
  }
  function box(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
    return part(g,new RoundedBoxGeometry(w,h,d,2,.015),c,x,y,z)
  }
  function tube(g:T.Group,c:number,z:number,r:number,length:number){
    const m=part(g,new T.CylinderGeometry(r,r,length,16),c,0,0,z)
    m.rotation.x=Math.PI/2
    return m
  }
  function glove(g:T.Group,x:number,y:number,z:number,angle:number){
    const hand=new T.Group()
    g.add(hand)
    hand.position.set(x,y,z)
    hand.rotation.y=angle
    hand.rotation.x=.47
    tube(hand,0xc5611e,.24,.088,.35)
    tube(hand,lime,.16,.091,.065)
    tube(hand,metal,.16,.092,.026)
    tube(hand,dark,.075,.085,.08)
    box(hand,rubber,0,0,-.012,.14,.118,.155)
    for(let i=0;i<4;i++)box(hand,dark,(i-1.5)*.034,.025,-.085,.033,.086,.097)
    box(hand,0x455769,0,.057,-.012,.103,.026,.06)
    box(hand,dark,x>0?-.068:.068,-.015,-.062,.064,.084,.11)
    return hand
  }
  hose.position.set(.38,-.24,-.52)
  hose.rotation.set(.21,.26,0)
  tube(hose,gold,.23,.069,.48)
  tube(hose,dark,.075,.089,.24)
  tube(hose,red,-.09,.085,.19)
  tube(hose,metal,-.19,.09,.055)
  tube(hose,dark,-.27,.101,.125)
  tube(hose,gold,-.305,.104,.025)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    box(hose,rubber,.099*Math.sin(a),.099*Math.cos(a),-.25,.025,.025,.065).rotation.z=-a
  }
  for(const s of [-1,1]){
    box(hose,red,s*.115,.061,-.043,.031,.21,.04).rotation.x=-.36
    box(hose,metal,s*.097,0,-.02,.042,.05,.05)
  }
  box(hose,dark,0,.159,-.08,.26,.045,.046)
  glove(hose,.091,-.063,.06,.18)
  glove(hose,-.11,-.07,-.16,-.94)
  const tip=new T.Object3D()
  tip.position.z=-.336
  hose.add(tip)
  axe.position.set(.32,-.26,-.63)
  axe.rotation.z=-.24
  box(axe,gold,0,.1,0,.05,.82,.053)
  box(axe,dark,0,-.09,0,.059,.4,.064)
  box(axe,red,0,.44,0,.31,.112,.085)
  box(axe,red,-.131,.427,0,.11,.164,.084).rotation.z=.15
  box(axe,metal,-.193,.415,0,.035,.191,.067).rotation.z=.15
  box(axe,dark,0,.44,0,.074,.126,.095)
  const grip=glove(axe,.024,.02,.04,.1)
  const left=glove(hands,-.225,-.195,-.41,-.39)
  const right=glove(hands,.225,-.195,-.41,.39)
  const passenger=new T.Group()
  hands.add(passenger)
  passenger.position.set(0,-.26,-.56)
  passenger.rotation.z=.16
  box(passenger,0x234775,.22,0,0,.27,.18,.24)
  box(passenger,0x12b0ab,-.042,0,0,.31,.2,.25)
  box(passenger,0xffc948,-.17,0,0,.032,.21,.26)
  box(passenger,0xb46c42,-.265,.043,0,.18,.175,.18)
  box(passenger,0x302337,-.34,.035,0,.064,.185,.19)
  box(passenger,0x12b0ab,-.082,.09,.073,.215,.068,.08)
  box(passenger,0xb46c42,.044,.094,.073,.074,.056,.063)
  for(const s of [-1,1])box(passenger,dark,-.268,.13,s*.033,.021,.012,.016)
  const [lamp,scope,stand]=tools.slice(3)
  for(const device of [lamp,scope,stand]){
    device.position.set(.23,-.19,-.55)
    device.rotation.set(.15,.2,0)
    glove(device,.052,-.075,.08,.24)
  }
  tube(lamp,dark,.01,.065,.36)
  tube(lamp,gold,-.16,.1,.12)
  tube(lamp,rubber,-.21,.105,.045)
  box(scope,metal,-.11,0,0,.28,.05,.1)
  for(const x of [-.22,0]){
    const lens=new T.Group()
    scope.add(lens)
    lens.position.x=x
    tube(lens,dark,0,.094,.26)
    tube(lens,rubber,.13,.081,.06)
    tube(lens,0x4477ac,.163,.061,.008)
  }
  box(stand,red,0,0,0,.27,.15,.23)
  tube(stand,dark,-.19,.071,.19)
  const squirt=new T.Group()
  rig.add(squirt)
  squirt.position.set(.33,-.193,-.56)
  squirt.rotation.set(.16,.2,0)
  box(squirt,0x19b8ce,0,0,0,.102,.124,.29)
  box(squirt,gold,0,-.08,.05,.08,.19,.08)
  tube(squirt,red,-.17,.044,.076)
  const reservoir=tube(squirt,lime,.012,.055,.23)
  reservoir.position.y=.102
  glove(squirt,.032,-.097,.078,.2)
  const pail=new T.Group()
  rig.add(pail)
  pail.position.set(.12,-.29,-.62)
  part(pail,new T.CylinderGeometry(.21,.17,.32,20),red,0,0,0)
  part(pail,new T.CylinderGeometry(.203,.203,.018,20),0x61d3ff,0,.16,0)
  glove(pail,.19,0,.05,.28)
  const trim=tube(hose,metal,-.13,.088,.044)
  const brass=new T.Group()
  hose.add(brass)
  for(let j=0;j<6;j++)tube(brass,j%2?gold:dark,-.018+j*.034,.094,.032)
  tube(brass,gold,-.245,.109,.092)
  tube(brass,dark,-.299,.11,.02)
  const muzzle=new T.Vector3()
  function pose(slot:number,time:number,spray:boolean,swing:number,aspect:number,tier=6,rescue=false){
    eye.aspect=aspect
    eye.updateProjectionMatrix()
    tools.forEach((g,i)=>g.visible=i===slot)
    hose.visible=slot===0&&tier>=4
    brass.visible=country.value
    hose.scale.setScalar(.82+(tier-4)*.073)
    trim.material=materials.get([gold,dark,metal,lime,red,gold][tier-4]??metal)!
    squirt.visible=slot===0&&(tier===1||tier===2)
    squirt.scale.setScalar(tier===2?1.28:.87)
    pail.visible=slot===0&&tier===3
    pail.rotation.x=spray?-.73:0
    rig.position.y=.004*Math.sin(time*3)
    rig.position.x=Math.min(0,(aspect-1.35)*.16)
    hose.position.z=-.52+(spray?.025+.004*Math.sin(time*52):0)
    axe.rotation.x=-swing*1.3
    grip.rotation.x=.47-axe.rotation.x
    axe.position.x=.32-.17*swing
    passenger.visible=rescue
    left.position.y=right.position.y=rescue?-.235:-.195
    if(tier===0)return muzzle.set(0,-.08,-.19)
    if(tier===3)return muzzle.set(.11,-.15,-.72)
    if(tier<3)return squirt.localToWorld(muzzle.set(0,0,-.208))
    return tip.getWorldPosition(muzzle)
  }
  function render(renderer:T.WebGLRenderer){
    renderer.autoClear=false
    renderer.clearDepth()
    renderer.render(scene,eye)
    renderer.autoClear=true
  }
  return {pose,render}
}
