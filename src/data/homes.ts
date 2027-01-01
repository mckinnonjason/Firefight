// Shared geometry for rendering, walking, water rays and civilian throws.
export const homes=[
  {x:-48,z:51,number:24,color:'#c36c46',name:'Hiker',shirt:0x9c62b8},
  {x:11,z:33,number:36,color:'#458790',name:'Loader',shirt:0xde7d22},
  {x:44,z:-52,number:48,color:'#cc664b',name:'Ranger',shirt:0x40804e},
  {x:-45,z:-23,number:60,color:'#638bb6',name:'Mechanic',shirt:0x3469bd}
]
export const floorHeight=3.6
export const houseTop=7.8
export const isHome=(h:{x:number,z:number})=>homes.some(c=>c.x===h.x&&c.z===h.z)
export const homeParts=homes.flatMap(h=>{
  const pieces:{left:number,right:number,back:number,front:number,bottom:number,top:number,climb:boolean,color:string}[]=[]
  const part=(x1:number,x2:number,z1:number,z2:number,bottom:number,top:number,color=h.color,climb=false)=>
    pieces.push({left:h.x+x1,right:h.x+x2,back:h.z+z1,front:h.z+z2,bottom,top,color,climb})
  const trim='#f9dfa5',wood='#b97547',dark='#263e54'
  // Open front and rear doors with a wide, low rescue window facing the street.
  part(-6,-5.8,-5,5,0,houseTop,h.color,true)
  part(5.8,6,-5,5,0,houseTop,h.color,true)
  part(-6,-1.5,-5,-4.8,0,houseTop,h.color,true)
  part(1.5,6,-5,-4.8,0,houseTop,h.color,true)
  part(-1.5,1.5,-5,-4.8,3,houseTop,h.color,true)
  part(-6,-1.5,4.8,5,0,3.6,h.color,true)
  part(1.5,6,4.8,5,0,3.6,h.color,true)
  part(-1.5,1.5,4.8,5,3,3.6,trim)
  part(-6,.1,4.8,5,3.6,houseTop,h.color,true)
  part(3.9,6,4.8,5,3.6,houseTop,h.color,true)
  part(.1,3.9,4.8,5,7.2,houseTop,trim)
  part(.1,3.9,4.7,5.25,3.6,3.8,trim)
  part(-6,6,-5,5,houseTop,houseTop+.24,dark,true)
  part(-2.7,6,-5,5,3.35,3.6,wood)
  part(-6,-2.7,-5,-2.6,3.35,3.6,wood)
  for(let n=0;n<15;n++)part(-5.8,-2.7,2.65-(n+1)*.35,2.65-n*.35,0,(n+1)*.24,n%2?wood:trim)
  return pieces
})
