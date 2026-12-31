import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function equipment(){
  const scene=new T.Scene()
  const eye=new T.PerspectiveCamera(63,1,.01,5)
  const rig=new T.Group()
  const light=new T.DirectionalLight(0xffe4b6,2.5)
  light.position.set(-2,4,1)
  scene.add(rig,light,new T.HemisphereLight(0xe2faff,0x8394bb,1.6))
  const tools=[new T.Group(),new T.Group(),new T.Group()]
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
  hose.position.set(.25,-.225,-.52)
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
  const parcel=box(hands,0xca7539,0,-.24,-.54,.36,.3,.32)
  const strap=box(hands,0x344660,0,-.24,-.54,.058,.305,.325)
  const muzzle=new T.Vector3()
  function pose(slot:number,time:number,spray:boolean,swing:number,carrying:boolean,aspect:number){
    eye.aspect=aspect
    eye.updateProjectionMatrix()
    tools.forEach((g,i)=>g.visible=i===slot)
    rig.position.y=.004*Math.sin(time*3)
    rig.position.x=Math.min(0,(aspect-1.35)*.16)
    hose.position.z=-.52+(spray?.025+.004*Math.sin(time*52):0)
    axe.rotation.x=-swing*1.3
    grip.rotation.x=.47-axe.rotation.x
    axe.position.x=.32-.17*swing
    parcel.visible=strap.visible=carrying
    left.position.y=right.position.y=carrying?-.16:-.195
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
