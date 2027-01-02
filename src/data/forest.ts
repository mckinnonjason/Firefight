import {woods,distance,type Point} from './district'
export const timber={radius:.32,height:7,hits:3,clearance:4.6,spread:4.4,ember:7,burn:32,
  regrow:90,grow:24,wet:16,resistance:2.35,quench:1.4,reach:.72,seedEvery:3,stages:12,airClearance:4.6,flameOffset:1.4,flameHeight:9}
export type Tree={soak:number,cuts:number,heat:number,age:number,wet:number}
export type Forest=Record<number,Tree>
export const fresh=():Tree=>({soak:0,cuts:0,heat:0,age:0,wet:0})
export const cleared=(p:Point,stands:Point[])=>stands.some(t=>distance(t,p)<timber.clearance)
export function initialForest(){
  const f:Forest={}
  woods.forEach((p,i)=>{
    if(Math.max(Math.abs(p.x),Math.abs(p.z))<=64&&i%timber.seedEvery===0)f[i]={...fresh(),heat:1}
  })
  return f
}
export function readForest(value:unknown){
  const result:Forest={}
  if(value===undefined)return result
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid forest')
  for(const [key,t] of Object.entries(value)){
    const i=Number(key)
    if(!Number.isInteger(i)||!woods[i]||String(i)!==key||!t||!Number.isInteger(t.cuts)||t.cuts<0||t.cuts>=timber.hits||
      (t.soak??0)>timber.resistance||![t.soak??0,t.heat,t.age,t.wet].every(x=>Number.isFinite(x)&&x>=0)||t.heat>timber.burn||
      t.age>timber.regrow+timber.grow||t.wet>timber.wet)throw Error('Invalid tree')
    result[i]={soak:t.soak??0,cuts:t.cuts,heat:t.heat,age:t.age,wet:t.wet}
  }
  return result
}
