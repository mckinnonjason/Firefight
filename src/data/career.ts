export const tabs=['Hose','Firefighter','City','Vehicles','Truck','Air','Water','Crews','Police','World'] as const
export const upgrades={
  power:{tab:'Hose',name:'Water power',help:'Cool burning fuel faster.',step:.08,max:Infinity,cost:40},
  range:{tab:'Hose',name:'Range',help:'Reach farther with any tool.',step:1.5,max:20,cost:50},
  width:{tab:'Hose',name:'Spray width',help:'Cover more ground with each hit.',step:.05,max:20,cost:60},
  run:{tab:'Firefighter',name:'Run speed',help:'Sprint faster, including during rescues.',step:.03,max:10,cost:75},
  contract:{tab:'City',name:'City contract',help:'Earn more for saving fuel.',step:.1,max:Infinity,cost:100},
  rescue:{tab:'City',name:'Rescue bonus',help:'Earn more per civilian saved.',step:.15,max:Infinity,cost:100},
  crew:{tab:'Water',name:'Hydrant crew power',help:'Increase your partner’s hose power.',step:.1,max:Infinity,cost:150},
  wet:{tab:'Hose',name:'Foam retention',help:'Keep cooled patches wet longer.',step:.08,max:30,cost:85},
  monitor:{tab:'Hose',name:'Monitor pressure',help:'Increase the portable monitor’s flow.',step:.12,max:Infinity,cost:125},
  armor:{tab:'Firefighter',name:'Heat shielding',help:'Survive longer in direct flames.',step:.08,max:30,cost:95},
  recover:{tab:'Firefighter',name:'First aid',help:'Regain health faster away from fire.',step:.1,max:25,cost:80},
  axe:{tab:'Firefighter',name:'Axe balance',help:'Swing faster when breaching doors.',step:.1,max:15,cost:100},
  engine:{tab:'Truck',name:'Engine',help:'Raise road speed on every truck.',step:.04,max:20,cost:120},
  torque:{tab:'Truck',name:'Drivetrain',help:'Accelerate faster from a stop.',step:.08,max:20,cost:95},
  steering:{tab:'Truck',name:'Steering',help:'Turn tighter on narrow streets.',step:.04,max:12,cost:110},
  turret:{tab:'Truck',name:'Roof nozzle',help:'Extend Pumper roof hose range.',step:.06,max:20,cost:175},
  pump:{tab:'Truck',name:'Pressure pump',help:'Boost Pumper roof hose flow.',step:.12,max:Infinity,cost:200},
  rotor:{tab:'Air',name:'Rotor blades',help:'Fly faster in any direction.',step:.04,max:20,cost:200},
  lift:{tab:'Air',name:'Lift',help:'Climb and descend faster.',step:.06,max:20,cost:150},
  bucket:{tab:'Air',name:'Drop coverage',help:'Increase the radius of each water drop.',step:.06,max:25,cost:250},
  refill:{tab:'Air',name:'Refill pump',help:'Recharge your drop faster.',step:.08,max:18,cost:240},
  line:{tab:'Water',name:'Supply line',help:'Connect a hydrant farther from the truck.',step:.05,max:30,cost:70},
  hydrant:{tab:'Water',name:'Hydrant nozzle',help:'Let your partner reach distant flames.',step:.06,max:20,cost:100},
  mains:{tab:'Water',name:'City mains',help:'Boost hydrant output and regional crews.',step:.05,max:35,cost:250},
  training:{tab:'Crews',name:'Crew training',help:'All deployed cities cool fires faster.',step:.1,max:Infinity,cost:180},
  grants:{tab:'Crews',name:'Regional grants',help:'Raise remote containment payouts.',step:.08,max:Infinity,cost:220},
  rebuild:{tab:'Crews',name:'Reconstruction',help:'Increase income from protected cities.',step:.1,max:Infinity,cost:320},
  watch:{tab:'Police',name:'Early warning',help:'Delay repeat attacks across the region.',step:.08,max:15,cost:120},
  intercept:{tab:'Police',name:'Intercept training',help:'Resolve regional cases faster after containment.',step:.12,max:30,cost:190},
  bounty:{tab:'Police',name:'Case grants',help:'Increase arrest rewards.',step:.15,max:Infinity,cost:260}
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
