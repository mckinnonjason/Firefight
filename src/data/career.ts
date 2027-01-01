export const tabs=['Hose','Firefighter','City','Vehicles'] as const
export const upgrades={
  power:{tab:'Hose',name:'Water power',help:'Cool burning fuel faster.',step:.08,max:Infinity,cost:40},
  range:{tab:'Hose',name:'Range',help:'Reach farther with any tool.',step:1.5,max:20,cost:50},
  width:{tab:'Hose',name:'Spray width',help:'Cover more ground with each hit.',step:.05,max:20,cost:60},
  run:{tab:'Firefighter',name:'Run speed',help:'Sprint faster, including during rescues.',step:.03,max:10,cost:75},
  contract:{tab:'City',name:'City contract',help:'Earn more for saving fuel.',step:.1,max:Infinity,cost:100},
  rescue:{tab:'City',name:'Rescue bonus',help:'Earn more per civilian saved.',step:.15,max:Infinity,cost:100},
  crew:{tab:'City',name:'Hydrant crew power',help:'Increase your partner’s hose power.',step:.1,max:Infinity,cost:150}
} as const
export type Upgrade=keyof typeof upgrades
export const keys=Object.keys(upgrades) as Upgrade[]
export const economy={
  growth:1.18,freeBatch:10,callsPerLevel:5,levelPay:.15,baseShare:.5,
  delay:4,resultSeconds:5,baseCrew:.86,levelHeat:.06,maxHeatBonus:.6,
  initialFires:3,cityResistance:1.69,cityWetTime:26,fireResponse:17,shrink:.85,
  nearby:7,noticeTime:3.5
}
export const introductions=[
  {calls:1,label:'Truck',tip:'T on map · E to drive the truck'},
  {calls:3,label:'Watchtowers',tip:'B · Build a watchtower on open ground'},
  {calls:5,label:'Aircraft',tip:'Vehicles tab · Buy a helicopter at the bench'}
]
export const goals=[
  {stat:'completedCalls',target:10,reward:500,label:'Save 10 calls'},
  {stat:'rescues',target:3,reward:450,label:'Rescue 3 residents'},
  {stat:'completedCalls',target:25,reward:1000,label:'Save 25 calls'},
  {stat:'rescues',target:8,reward:1200,label:'Rescue 8 residents'},
  {stat:'completedCalls',target:50,reward:2500,label:'Save 50 calls'}
] as const
