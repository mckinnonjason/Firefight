import {houses,woods,roads} from '../data/district'

type Box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>void
type Sign=(text:string,x:number,y:number,z:number,w:number,h:number)=>void
export function district(box:Box,cone:Box,sign:Sign){
  const navy='#23334e',white='#f7e6bd',red='#bd3826',glass='#427a9a'
  box(0,-.14,0,280,.25,280,'#61965d')
  for(const x of roads.x){
    box(x,-.04,0,roads.width,.09,132,'#525e73')
    for(let z=-63;z<66;z+=5)box(x,.016,z,.17,.012,2.5,'#ffcd5d')
    for(const s of [-1,1])box(x+4.1*s,.013,0,.11,.01,132,white)
  }
  for(const z of roads.z){
    box(0,-.03,z,132,.08,roads.width,'#525e73')
    for(let x=-63;x<66;x+=5)if(Math.abs(Math.abs(x)-29)>5)box(x,.024,z,2.5,.01,.17,'#ffcd5d')
    for(const s of [-1,1])box(0,.022,z+4.1*s,132,.01,.11,white)
  }
  for(const {x,z,w,d,h,color} of houses){
    const front=z+d/2
    box(x,h/2,z,w,h,d,color)
    box(x,h,z,w+.65,.48,d+.6,navy)
    box(x,.35,z,w+.2,.7,d+.2,navy)
    box(x,1.45,front,2.1,2.9,.28,navy)
    box(x,1.33,front+.16,1.7,2.66,.1,red)
    box(x,2,front+.23,1.3,.84,.08,glass)
    for(let y=2.3;y<h-1;y+=3)for(let dx=3.6;dx<w/2-1;dx+=3.8)for(const s of [-1,1]){
      box(x+dx*s,y,front,2.4,2,.2,white)
      box(x+dx*s,y,front+.12,2.12,1.75,.08,glass)
      box(x+dx*s,y,front+.19,.1,1.8,.04,white)
      box(x+dx*s,y,z-d/2,2.4,2,.2,glass)
    }
    for(const s of [-1,1]){
      box(x+s*w/2,h*.53,z,.1,1.8,d*.72,glass)
      box(x+s*w/2,h*.53-1,z,.4,.2,d*.76,white)
    }
    box(x+w*.25,h+.55,z,2.8,1,2.4,'#91a5aa')
  }
  for(const [i,{x,z}] of woods.entries()){
    const h=8+Math.sin(i*3)*2
    box(x,1,z,.55,2,.55,'#6f4941')
    for(let j=0;j<3;j++){
      const r=h*(.32-j*.06)
      cone(x,h*(.38+j*.22),z,r,h*.66,r,['#125668','#177674','#43a078'][j])
    }
  }
  for(let i=0;i<42;i++)cone(107*Math.cos(i*2.4),-2,107*Math.sin(i*2.4),29,38+i%24,26,'#607aa0')
  for(const x of [-24,24])for(const z of [-47,-22,0,28,47]){
    box(x,3.6,z,.16,7.2,.16,navy)
    box(x+Math.sign(x)*.8,7.2,z,1.9,.25,.55,navy)
    box(x+Math.sign(x)*1.4,7.03,z,.8,.12,.4,white)
  }
  for(const s of [-1,1])box(s*8,4,-21,9,8,10,white)
  box(0,3,-25.9,7,6,.25,navy)
  box(0,-.11,-21,7,.22,10,'#8094a2')
  box(0,5.7,-21,7,.5,10,navy)
  box(0,5.3,-21,3,.12,1,'#fffac9')
  box(0,5.22,-15.7,7,1.14,.6,navy)
  sign('WORKSHOP',0,5.24,-15.37,5.35,.82)
  for(const s of [-1,1]){
    box(3.42*s,2.35,-15.74,.24,4.7,.52,navy)
    box(3.42*s,2.35,-15.45,.09,4.55,.06,'#64fff5')
    box(1.66*s,.59,-22,.28,1.18,1,red)
    box(2.15*s,.02,-18,.12,.02,4,'#efb23b')
  }
  box(0,1.17,-22,4.2,.22,1.3,'#d6994a')
  box(0,2.14,-22.57,4.15,1.8,.2,navy)
  for(let i=-4;i<=4;i++){
    box(i*.39,2.1,-22.4,.09,.87,.1,'#bcdbdd')
    box(i*.39,1.8,-22.36,.15,.45,.1,i%2?red:'#feb740')
    box(i*.39,2.54,-22.36,.23,.17,.1,'#afc3c7')
  }
  sign('UPGRADES',0,3.61,-22.43,4,.68)
  box(2.97,.59,-18.5,.94,1.16,2.1,navy)
  box(3,1.7,-18.5,.15,.88,1.6,navy)
  box(2.907,1.7,-18.5,.05,.73,1.45,'#39e5e4')
}
