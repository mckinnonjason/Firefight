import {calls,distance,extent,helipad,garage,type Point} from './district'
import {buildings} from './movement'
import {player} from './config'

export const ignition={margin:5,spacing:14,safe:6,tries:200,cell:1}
export function openBlock(p:Point){
  const {x,z}=p
  if(Math.max(Math.abs(x),Math.abs(z))>extent-ignition.margin)return false
  if(buildings.some(b=>x>b.left-4&&x<b.right+4&&z>b.back-2.5&&z<b.front+2.5))return false
  return [garage,helipad,{x:player.spawn[0],z:player.spawn[2]}].every(q=>distance(p,q)>ignition.safe)
}
// Separate incident identity (pay, posts, clues) from its changing coordinates.
export function ignitionPoint(i:number,others:Point[]=[],random=Math.random,opening=false):Point{
  if(!i)return {x:calls[0].x,z:calls[0].z}
  const coordinate=()=>Math.round((random()*2-1)*(extent-ignition.margin)/ignition.cell)*ignition.cell
  for(let n=0;n<ignition.tries;n++){
    // The House 12 call also includes the interior. Keep its street fire nearby.
    const point=i===1?{x:37+Math.floor(random()*15),z:11+Math.floor(random()*5)}:{x:coordinate(),z:coordinate()}
    if(opening&&i>=2&&((point.x>0)!==(i===3||i===4)||(point.z>0)!==(i===2||i===3)))continue
    if(openBlock(point)&&others.every(p=>distance(p,point)>ignition.spacing))return point
  }
  return {x:calls[i].x,z:calls[i].z}
}
