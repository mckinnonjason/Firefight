import {station} from './station'
import {homes,houseTop} from './homes'
export const extent=66
export const roads={x:[-29,29],z:[-32,20],width:9}
export const calls=[
  {x:-9,z:-2,name:'Station drill',pay:100},
  {x:43,z:12,name:'Cedar Row',pay:450},
  {x:-44,z:39,name:'Pine Grove',pay:550},
  {x:3,z:45,name:'Freight Depot',pay:650},
  {x:44,z:-42,name:'North Ridge',pay:700},
  {x:-45,z:-15,name:'Mill Street',pay:800}
]
export const houses=[
  {x:44,z:3,w:14,d:10,h:5,color:'#e79650'},
  {x:46,z:-16,w:16,d:11,h:6,color:'#7da0bb'},
  ...homes.map(h=>({...h,w:12,d:10,h:houseTop})),
  {x:-47,z:2,w:14,d:11,h:5,color:'#94afa4'},
  {x:2,z:55,w:31,d:12,h:9,color:'#4a7694'},
  {x:44,z:44,w:15,d:13,h:7,color:'#c26b4a'},
  {x:-9,z:-50,w:19,d:12,h:7,color:'#9c726a'}
]
export const pickups=[
  {x:-43,z:11,name:'Lamp',help:'F · Toggle light'},
  {x:51,z:-44,name:'Scope',help:'F · Toggle zoom'},
  {x:17,z:46,name:'Monitor',help:'F · Deploy or retrieve'}
]
export const bench={x:0,z:-22,reach:2.9,approach:{x:0,z:-11}}
export const desk={x:2.6,z:-18.5}
export const garage={x:station.bay,z:-20.5}
export const tiers=[
  {name:'Spit',price:0,range:5,power:.42,radius:1.1},
  {name:'Squirt',price:100,range:8,power:.55,radius:1.2},
  {name:'Jumbo',price:200,range:12,power:.7,radius:1.3},
  {name:'Pail',price:300,range:14,power:.85,radius:2.4},
  {name:'Pump pack',price:400,range:18,power:1,radius:2.4},
  {name:'Garden',price:550,range:24,power:1.12,radius:2.4},
  {name:'Hose',price:700,range:30,power:1.3,radius:2.4},
  {name:'Foam',price:950,range:32,power:1.5,radius:2.6},
  {name:'Pressure',price:1250,range:45,power:2,radius:2.6},
  {name:'Deluge',price:1600,range:50,power:2.6,radius:3.5}
]
export const truckLevels=[
  {name:'Utility',price:0,speed:13},
  {name:'Brush',price:350,speed:19},
  {name:'Pumper',price:950,speed:25}
]
export const woods=Array.from({length:180},(_,i)=>{
  const a=i*2.4,r=69+i%9
  if(i<105)return {x:Math.cos(a)*r,z:Math.sin(a)*r}
  return {x:-60+((i*37)%24),z:29+((i*53)%33)}
}).concat([-38,37].flatMap(x=>[-57,-49,-40,-27,-22,-13,-6,8,15,27,33,43,51,59].map(z=>({x,z}))),
  [-56,-48,-40,-20,-13,-6,0,8,16,23,38,47,54].map(x=>({x,z:-60})),
  [-53,-40,-21,-12,17,23,36,50,57].map(x=>({x,z:61})))
  .filter(t=>!houses.some(h=>Math.abs(h.x-t.x)<h.w/2+1&&Math.abs(h.z-t.z)<h.d/2+1))
  .filter(t=>Math.hypot(t.x+44,t.z-39)>7&&!homes.some(h=>Math.abs(t.x-h.x)<8&&Math.abs(t.z-h.z)<8))
export type Point={x:number,z:number}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)

export const helipad={x:-4.6,z:-20.5,y:station.roof}
export const aircraft=[
  {name:'Ground crew',price:0,speed:0,radius:0},
  {name:'Scout',price:1200,speed:20,radius:2.4},
  {name:'Tanker',price:2400,speed:30,radius:5.5}
]
export const towerPrice=300
export const towerLimit=3
export const buildable=(p:Point)=>Math.abs(p.x)<62&&Math.abs(p.z)<62&&
  !roads.x.some(x=>Math.abs(p.x-x)<7)&&!roads.z.some(z=>Math.abs(p.z-z)<7)&&
  !(Math.abs(p.x)<21&&p.z<16&&p.z> -28)&&
  distance(p,helipad)>10&&!calls.some(c=>distance(p,c)<6)&&
  !houses.some(h=>Math.abs(p.x-h.x)<h.w/2+3&&Math.abs(p.z-h.z)<h.d/2+3)

export const fuelBeds=[
  {rows:1,spread:5,seconds:Infinity,color:0x474850},
  {rows:2,spread:4.3,seconds:130,color:0xb47540},
  {rows:3,spread:3,seconds:100,color:0x937037},
  {rows:3,spread:4.2,seconds:180,color:0x915935},
  {rows:2,spread:3.7,seconds:120,color:0xb4894e},
  {rows:3,spread:3.8,seconds:155,color:0x92563f}
]

export const rescueSite={
  index:1,
  resident:{x:44,z:2},
  rally:{x:54,z:12},
  bonus:300,grace:45
}

export const hazards={damage:31,radius:1.04,heal:7,recovery:5,immunity:3,doorHits:3}
export const indoorFires=[[42.7,5.8],[45.55,4.15],[41.25,2.4],[46.7,1.6],[44.4,5.2]]
export const hydrants=[-34.4,34.4].flatMap(x=>[-52,-11,9,36,55].map(z=>({x,z})))
export const hose={reach:38,attack:26,attach:2.6}
