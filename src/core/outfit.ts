import * as T from 'three'
import {country} from './country'

const stone=new T.DodecahedronGeometry(1)
const cone=new T.CylinderGeometry(.88,1,1,9)
const cloth=new T.MeshStandardMaterial({flatShading:true,vertexColors:false})
const materials=new Map<number,T.MeshStandardMaterial>()
export function outfit(body:T.Group,crew:boolean,shirt:number,wave=false){
  const classic=new T.Group(),model=new T.Group()
  classic.add(...body.children.slice())
  body.add(classic,model)
  classic.userData.country=false
  classic.visible=!country.value
  model.userData.country=true
  model.visible=country.value
  const coat=crew?0xeda028:shirt,helmet=0xbf3425,dark=0x252638,skin=0xc17b55
  function part(parent:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number,round=false){
    if(!materials.has(c)){
      const m=cloth.clone()
      m.color.setHex(c)
      materials.set(c,m)
    }
    const a=new T.Mesh(round?stone:cone,materials.get(c))
    a.scale.set(w,h,d);a.position.set(x,y,z)
    parent.add(a)
    return a
  }
  const legs=[-1,1].map(s=>{
    const leg=new T.Group();model.add(leg);leg.position.set(s*.135,.79,0)
    part(leg,dark,0,-.38,0,.128,.76,.14)
    part(leg,dark,0,-.665,.07,.148,.13,.225,true)
    if(crew)part(leg,0xffea9c,0,-.45,0,.14,.07,.154)
    return leg
  })
  part(model,coat,0,1.065,0,.327,.695,.256)
  part(model,dark,0,.87,0,.337,.088,.269)
  part(model,crew?helmet:dark,0,1.425,0,.269,.12,.218)
  part(model,skin,0,1.635,.02,.285,.284,.27,true)
  part(model,skin,0,1.57,.288,.045,.044,.037,true)
  part(model,dark,0,1.517,.251,.06,.015,.015,true)
  for(const s of [-1,1]){
    part(model,dark,s*.091,1.645,.277,.028,.039,.028,true)
    part(model,coat,s*.298,1.27,0,.147,.167,.159,true)
  }
  part(model,crew?helmet:dark,0,1.796,-.028,.33,.217,.324,true)
  if(crew){
    part(model,helmet,0,1.738,-.035,.396,.063,.407)
    part(model,0xffc349,0,1.855,.284,.072,.076,.034,true)
    part(model,0xffeb9a,0,1.18,0,.321,.09,.247)
    part(model,dark,0,1.103,.24,.027,.6,.024)
    part(model,dark,0,1.035,.584,.125,.737,.125).rotation.x=Math.PI/2
    part(model,0xe99929,0,1.035,.9,.135,.09,.135).rotation.x=Math.PI/2
    for(const s of [-1,1])part(model,0xdba245,s*.125,1.2,-.296,.115,.72,.12)
  }
  const arms=[-1,1].map(s=>{
    const arm=new T.Group();model.add(arm);arm.position.set(s*.328,1.289,0)
    part(arm,coat,0,-.243,0,.111,.524,.115)
    part(arm,crew?dark:skin,0,-.561,.019,.118,.139,.128,true)
    if(crew)part(arm,0xffea9c,0,-.378,0,.12,.076,.125)
    return arm
  })
  return (time:number)=>{
    for(let i=0;i<2;i++){
      const swing=(i?1:-1)*Math.sin(time*10)*.48
      legs[i].rotation.x=wave?0:swing
      arms[i].rotation.x=crew?-1.12:wave?0:-swing
      arms[i].rotation.z=wave&&!i?-2.39+.38*Math.sin(time*5):crew?(i?-.44:.44):0
    }
  }
}
