export const station={roof:8.3,bay:-8,front:-15,back:-26,garageHalf:4,landing:4.15,steps:17,run:5.25,approach:-17.65,garageView:4}
export const precinct={x:46,z:-9,reach:3.5}
export const stationParts=(()=>{
  const parts:{left:number,right:number,back:number,front:number,bottom:number,top:number,climb:boolean,color:string}[]=[]
  const wall=(left:number,right:number,back:number,front:number,bottom:number,top:number,color='#d5dce0',climb=false)=>
    parts.push({left,right,back,front,bottom,top,color,climb})
  const steel='#273952',red='#de3426',s=station
  wall(-13,-12,-26,-15,0,s.roof,steel,true)
  wall(-4,-3.3,-26,-15.5,0,6)
  wall(3.3,3.8,-26,-15.5,0,6)
  wall(11.9,12.15,-26,-15.5,0,s.roof,steel,true)
  wall(-13,12,-26,-25.77,0,s.roof,steel,true)
  wall(-13,12,-16,-15,4.65,8,red,true)
  wall(-13,7.8,-26,-15,7.84,s.roof,steel,true)
  wall(7.8,12,-17.65,-15,7.84,s.roof,steel)
  wall(7.8,12,-26,-23,7.84,s.roof,steel)
  wall(3.8,11.9,-25.77,s.approach-s.run,0,s.landing,steel)
  const step=s.run/s.steps
  for(let i=0;i<s.steps;i++){
    const z=s.approach-step*i,b=s.approach-s.run+step*i
    const color=i%2?'#e3a83f':'#f8d984'
    wall(3.8,7.8,z-step,z,0,(i+1)*s.landing/s.steps,color)
    wall(7.8,11.9,b,b+step,0,s.landing+(i+1)*s.landing/s.steps,color)
  }
  return parts
})()
