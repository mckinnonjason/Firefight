import {isHome,homeParts} from './homes'
import {roofs} from './config'
import {houses} from './district'

export const motion={
  accelerationTime:.1, stopTime:.08, airControl:.36, airBrake:.12,
  coyote:.1, buffer:.12, maxStepTime:1/240, carryScale:.8,
  radius:.4, height:1.85, stepHeight:.3, edge:.5, epsilon:.00001,
  truckRadius:2.2, truckHeight:2.8, climbAlignment:.85,
  runFov:3, fovResponse:12, landingDip:.065, dipDuration:.19, minImpact:3,
}

export const buildings=[...roofs,...houses.map(h=>({
  left:h.x-h.w/2,right:h.x+h.w/2,back:h.z-h.d/2,front:h.z+h.d/2,top:h.h+.24
}))]
function box(left:number,right:number,back:number,front:number,top:number,bottom=0,climb=false){
  return {left,right,back,front,top,bottom,climb}
}
const solid=(b:typeof buildings[number])=>({...b,bottom:0,climb:true})
const station=roofs[0],house=buildings[roofs.length]
export const closedDoor=box(42.3,45.7,7.9,8.24,3.6)
export const wallBoxes=[
  ...buildings.filter(b=>b!==station&&b!==house&&!isHome({x:(b.left+b.right)/2,z:(b.front+b.back)/2})).map(solid),
  ...homeParts,
  // Station wings, back wall, overhead slab, workbench and camera desk.
  {...solid(station),right:-3.3},
  {...solid(station),left:3.3},
  {...solid(station),front:-25.77},
  {...solid(station),bottom:4.65},
  box(-2.1,2.1,-22.7,-21.35,3.1),
  box(2.5,3.5,-19.55,-17.45,2.2),
  // House 12 shell, header, furnishings, raised floor and rug.
  box(37,37.2,-2,8,house.top,0,true),
  box(50.8,51,-2,8,house.top,0,true),
  box(37,51,-2,-1.8,house.top,0,true),
  box(37,42.35,7.84,8.16,house.top,0,true),
  box(45.65,51,7.84,8.16,house.top,0,true),
  box(42.35,45.65,7.84,8.16,house.top,3.5,true),
  {...solid(house),bottom:4.75},
  box(38.24,39.73,0,4,1.52),
  box(48.15,49.85,0,4,1.4),
  box(37,51,-2,8,.04),
  box(42,46,.5,5.5,.08)
]
export const sealedBoxes=[...wallBoxes,closedDoor]
