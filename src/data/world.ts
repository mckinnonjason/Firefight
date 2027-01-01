import {homes,floorHeight} from './homes'
import {rescueSite} from './district'
export const civilians=[
  {...rescueSite,y:0,name:'Resident',shirt:0x12b0ab},
  ...homes.map((h,i)=>({index:i+2,name:h.name,shirt:h.shirt,y:floorHeight,
    resident:{x:h.x+2,z:h.z+1},rally:{x:h.x+2,z:h.z+12}}))
]
export const cities=[
  {name:'Port Azure',hazard:'Dockside warehouses',fire:100,cost:200,grant:360,lead:'A shipping ledger connects five emergency supply diversions.'},
  {name:'Juniper',hazard:'Forest front',fire:210,cost:550,grant:740,lead:'A ranger identifies the same courier at several fire sites.'},
  {name:'High Pass',hazard:'Mountain settlements',fire:440,cost:1350,grant:1650,lead:'The courier’s radio logs point to a group called the Ember Ring.'},
  {name:'Iron Vale',hazard:'Factory district',fire:850,cost:3200,grant:3700,lead:'A recovered roster lists a cell in every affected city.'},
  {name:'Meridian',hazard:'Capital grid',fire:1600,cost:7200,grant:8200,lead:'Police locate the broadcast center for the final ignition order.'}
]
export const originLeads=[
  'The House 12 witness remembers an unmarked delivery van.',
  'A burned map at the grove shows five simultaneous targets.',
  'Freight records reveal the missing water shipments.',
  'Radio traffic confirms the attackers shared a countdown.',
  'A payment record names the Ember Ring’s district coordinator.'
]
export const world={
  crewFlow:1.2,patrolCost:.8,hireGrowth:1.55,maxStaff:12,attackTime:75,caseTime:48,
  arrestGrant:.6,incomePeriod:20,income:.055,finalReward:25000,
  engage:19,checkpoint:5,patches:15,warning:8
}
export const posts={
  crew:350,police:290,tank:240,growth:1.6,max:10,bonus:.28,pressure:.48,
  width:1.25,tankFlow:.12,tankWidth:.09,recovery:140,patrolBonus:.18,grant:90,
  offset:6,lateral:4,patrolOffset:4,patrolApproach:4,tankOffset:2,waterLevel:.12,
  sites:[1,1,1,-1,1,1]
}
export const fleet={truckRange:24,acceleration:2.5,turn:1.8,climb:9,refill:2.5,roofPower:1.25,monitorPower:.48}
export const plaza={half:12,walk:6,desk:6,radius:2.5,street:3,colors:['#3d7b96','#568763','#7589a2','#986753','#595989','#389a91']}
