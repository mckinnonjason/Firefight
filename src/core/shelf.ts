import {Scene,Group,Mesh,BoxGeometry,MeshStandardMaterial} from 'three'
import {finds} from '../data/fun'
import type {Career} from '../meta/backup'

export function shelf(scene:Scene){
  const root=new Group()
  root.position.set(0,3.95,-22.46)
  scene.add(root)
  function box(g:Group,x:number,y:number,w:number,h:number,d:number,color:number){
    const m=new Mesh(new BoxGeometry(w,h,d),new MeshStandardMaterial({color}))
    m.position.set(x,y,0)
    g.add(m)
  }
  box(root,0,0,4,.08,.62,0x513a37)
  const prizes=finds.map((_,i)=>{
    const g=new Group()
    g.position.x=(i-1.5)*.95
    root.add(g)
    box(root,g.position.x,.06,.65,.055,.48,0x9ed2d1)
    const gold=0xffba27
    if(i===0){
      box(g,0,.3,.35,.43,.25,0xe58633)
      for(const side of [-1,1]){
        box(g,side*.12,.55,.09,.13,.12,0xe58633)
        box(g,side*.08,.4,.045,.045,.27,0x151425)
      }
      box(g,.24,.22,.12,.26,.12,0xe58633)
    }else if(i===1){
      box(g,0,.23,.32,.3,.27,0x2598df)
      box(g,0,.41,.33,.21,.28,0xf8e3c4)
      for(let j=0;j<4;j++)box(g,0,.56+j*.06,.36-j*.08,.07,.22,0xe93f38)
    }else if(i===2){
      box(g,0,.16,.43,.14,.33,0x25243a)
      box(g,0,.32,.09,.22,.12,gold)
      box(g,.06,.51,.4,.24,.28,gold)
      box(g,.24,.39,.09,.24,.12,gold)
    }else{
      box(g,0,.38,.26,.57,.27,gold)
      box(g,0,.42,.54,.14,.19,gold)
      box(g,0,.6,.35,.07,.34,gold)
    }
    return g
  })
  return (s:Career)=>{
    root.visible=!!s.run
    prizes.forEach((p,i)=>p.visible=s.blaze[finds[i]]===0)
  }
}
