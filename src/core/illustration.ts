import * as T from 'three'

// Uneven tiers share the same transforms as the original trees and distant peaks.
export function evergreen(){
  const geo=new T.ConeGeometry(1,1,10,6)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    const row=Math.round((.5-y)*6)
    const a=Math.atan2(z,x)
    const k=(row%2?.86:1.03)+.12*Math.sin(7*a+row*2.)
    p.setXYZ(i,x*k,y+.06*Math.cos(5*a+row)*(.5-y)+.055*x,z*k)
  }
  geo.computeVertexNormals()
  return geo
}

// Architectural details use a single batch. All trim stays against the existing walls.
export function stationTrim(){
  const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),512)
  batch.count=0
  const transform=new T.Matrix4(),color=new T.Color()
  const line=(x:number,y:number,z:number,w:number,h:number,d:number,c:string)=>{
    transform.makeScale(w,h,d).setPosition(x,y,z)
    batch.setMatrixAt(batch.count,transform)
    batch.setColorAt(batch.count++,color.set(c))
  }
  const dark='#192040',stone='#ffc578',metal='#475076',cream='#fff5c4'
  line(-.5,8.22,-14.92,25.4,.28,.54,dark)
  line(-.5,8.05,-14.86,25.2,.105,.49,stone)
  line(-.5,6.1,-14.91,25.2,.14,.41,dark)
  line(-.5,4.65,-14.86,25.2,.14,.42,stone)
  for(const x of [-12.46,-3.7,3.53,12.02]){
    line(x,2.32,-14.98,.5,4.64,.36,'#ac393a')
    line(x,.43,-14.93,.65,.86,.48,metal)
    line(x,.88,-14.93,.72,.09,.51,stone)
    line(x,3.75,-14.62,.31,.65,.49,dark)
    line(x,3.72,-14.6,.26,.4,.56,cream)
    line(x,3.72,-14.3,.035,.45,.04,dark)
    for(let i=0;i<12;i++)line(x,1.1+i*.28,-14.79,.48,.032,.035,'#75263c')
  }
  for(const x of [-8,0,8]){
    for(const y of [4.78,5.76])line(x,y,-14.81,6.88,.065,.09,metal)
    for(const side of [-1,1]){
      line(x+side*3.27,5.24,-14.77,.08,.08,.09,stone)
    }
  }
  for(let i=0;i<6;i++){
    const x=-11.9+Math.floor(i/3)*20.2+i%3*1.35
    for(let row=0;row<4;row++)line(x+(row%2)*.48,6.32+row*.48,-14.988,1.19,.36,.04,row%2?'#b53631':'#ca3a35')
  }
  for(let i=0;i<4;i++)for(const x of [14.6,17.4]){
    const y=1.8+i*3.5
    line(x,y,-15.76,1.34,1.76,.05,i%2?'#fd9c54':metal)
    line(x,y,-15.7,.08,1.82,.08,dark)
    line(x,y+.24,-15.7,1.39,.085,.09,dark)
    line(x,y+.99,-15.68,1.93,.11,.48,stone)
  }
  return batch
}
