import {stationParts,precinct} from '../data/station'
import {homeParts,homes,isHome,houseTop} from '../data/homes'
import {houses,woods,roads,hydrants} from '../data/district'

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
  for(const side of [-1,1]){
    for(const start of [-65,-26,26]){
      const length=start===-26?40:39
      box(side*34.65,.035,start+length/2,2.25,.095,length,'#c1c2ba')
      for(let z=start;z<start+length;z+=3)box(side*34.65,.085,z,2.24,.012,.032,'#888f91')
    }
    for(const z of [-32,20]){
      const intersection=29*side
      for(const s of [-1,1]){
        for(let u=-3;u<=3;u++){
          box(intersection+u,.036,z+s*5.3,.51,.018,1.4,white)
          box(intersection+s*5.3,.036,z+u,1.4,.018,.51,white)
        }
      }
      box(intersection+side*6.4,1.22,z+6.2,.12,2.44,.12,navy)
      box(intersection+side*6.4,2.45,z+6.2,3.8,.72,.12,'#056157')
      sign(z===20?'CEDAR AVE':'RIDGE RD',intersection+side*6.4,2.45,z+6.28,3.25,.52)
    }
    for(const {z} of hydrants.filter(p=>p.x*side>0)){
      const x=side*34.4
      box(x,.53,z,.39,.9,.38,red)
      box(x,.18,z,.56,.2,.56,navy)
      box(x,.7,z,.71,.24,.26,red)
      box(x,.95,z,.5,.15,.5,'#efab33')
      box(x,1.09,z,.24,.15,.24,red)
    }
  }
  for(const b of homeParts)box((b.left+b.right)/2,(b.bottom+b.top)/2,(b.back+b.front)/2,b.right-b.left,b.top-b.bottom,b.front-b.back,b.color)
  for(const h of homes){
    const {x,z}=h
    sign(''+h.number,x-2,5.6,z+5.05,2.8,1.25)
    sign('EXIT',x,2.85,z-4.72,2,.55)
    sign('UP',x-4,1.8,z+5.05,1.55,.66)
    for(const y of [3.35,houseTop]){
      box(x,y,z+5.08,12.45,.2,.28,white)
      box(x,y,z-5.08,12.45,.2,.28,white)
    }
    for(const dx of [.1,3.9])box(x+dx,5.5,z+5,.16,3.5,.22,white)
    for(const dx of [-4,4]){
      box(x+dx,1.85,z+5.04,2.25,1.65,.09,navy)
      box(x+dx,1.85,z+5.12,2,1.4,.09,glass)
      box(x+dx,1.85,z+5.2,.1,1.5,.1,white)
    }
    box(x+2,.03,z+1,4,.05,3,glass)
  }
  for(const {x,z,w,d,h,color} of houses){
    if(isHome({x,z}))continue
    const front=z+d/2
    box(x,h,z,w+.65,.48,d+.6,navy)
    if(x===44&&z===3){
      // Cedar Row has an open doorway and a furnished interior.
      box(x,h/2,z-d/2,w,h,.32,color)
      box(x,.01,z,w,.06,d,'#bb8e66')
      box(x,.06,z,4,.04,5,'#3b7593')
      box(x,h-.36,z,3,.08,.6,'#fffbd4')
      box(x,4.3,front,4,1.4,.34,color)
      box(x,3.66,front+.2,4,.24,.88,red)
      sign('12',x,4.35,front+.2,2.8,.72)
      for(const s of [-1,1]){
        box(x+s*w/2,h/2,z,.3,h,d,color)
        box(x+s*4.4,h/2,front,5.25,h,.34,color)
        box(x+s*1.75,1.75,front,.2,3.5,.5,navy)
        box(x+s*4.5,.35,front,5.2,.7,.46,navy)
      }
      box(39,.39,2,1.45,.72,4,'#465977')
      box(38.48,.95,2,.48,1.13,4,'#465977')
      for(const p of [1,2,3])box(39,.8,p,1.15,.18,.96,'#819aa9')
      box(49,.65,2,1.6,1.3,4,'#956648')
      box(49,1.34,2,1.7,.12,4.1,white)
      box(44,2.4,-1.78,3,1.8,.18,navy)
      box(44,2.4,-1.66,2.65,1.46,.1,glass)
    }else{
      box(x,h/2,z,w,h,d,color)
      box(x,.35,z,w+.2,.7,d+.2,navy)
      box(x,1.45,front,2.1,2.9,.28,navy)
      box(x,1.33,front+.16,1.7,2.66,.1,red)
      box(x,2,front+.23,1.3,.84,.08,glass)
    }
    for(let y=2.3;y<h-1;y+=3)for(let dx=3.6;dx<w/2-1;dx+=3.8)for(const s of [-1,1]){
      box(x+dx*s,y,front+.13,2.4,2,.2,white)
      box(x+dx*s,y,front+.25,2.12,1.75,.08,glass)
      box(x+dx*s,y,front+.32,.1,1.8,.04,white)
      box(x+dx*s,y,z-d/2,2.4,2,.2,navy)
      box(x+dx*s,y,z-d/2-.12,2.16,1.8,.08,glass)
      box(x+dx*s,y-1,z-d/2-.1,2.55,.14,.42,white)
    }
    for(const s of [-1,1]){
      box(x+s*w/2,h*.53,z,.1,1.8,d*.72,glass)
      box(x+s*w/2,h*.53-1,z,.4,.2,d*.76,white)
    }
    box(x+w*.25,h+.55,z,2.8,1,2.4,'#91a5aa')
    for(let i=-2;i<3;i++)box(x+w*.25+i*.46,h+.61,z+1.21,.28,.47,.06,navy)
    for(const s of [-1,1]){
      box(x+s*(w*.5-.22),h/2,front+.17,.38,h,.26,white)
      box(x+s*(w*.5-.22),h/2,z-d*.5-.12,.38,h,.24,white)
      box(x+s*(w*.5-1.6),.39,front+.91,2.2,.78,1.04,'#267462')
      box(x+s*(w*.5-1.6),.81,front+.91,2.11,.14,.92,'#599c53')
    }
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
  for(const b of stationParts)box((b.left+b.right)/2,(b.bottom+b.top)/2,(b.back+b.front)/2,b.right-b.left,b.top-b.bottom,b.front-b.back,b.color)
  for(const x of [-8,8]){
    box(x,-.1,-20.5,8,.2,11,'#838995')
    box(x,5.23,-14.94,7,1.16,.18,navy)
    sign(x<0?'ENGINE 01':'ROOF STAIRS',x,5.24,-14.8,6,.8)
    box(x,4.44,-16,4,.1,.38,'#ffeec6')
  }
  sign('ROOF  >',5.8,5.65,-25.6,3.6,.7)
  box(precinct.x,4,-10.15,10,1.4,.48,'#16325e')
  sign('CEDAR POLICE',precinct.x,4,-9.86,8,.86)
  box(precinct.x,.56,precinct.z,4,1.1,1,'#245499')
  box(precinct.x,1.14,precinct.z,4.25,.14,1.2,navy)
  box(precinct.x,1.68,precinct.z,1.7,.92,.14,'#102438')
  box(precinct.x,1.68,precinct.z+.08,1.52,.74,.05,'#64fff5')
  box(0,3,-25.9,7,6,.25,navy)
  box(0,-.11,-21,7,.22,10,'#8094a2')
  box(0,5.7,-21,7,.5,10,navy)
  box(0,5.3,-21,3,.12,1,'#fffac9')
  box(0,5.22,-15.7,7,1.14,.6,navy)
  sign('WORKSHOP',0,5.24,-14.85,5.35,.82)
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
