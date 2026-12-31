import * as T from 'three'
import {yard} from '../data/config'

export function buildYard(scene:T.Scene){
  const blocks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1200)
  const trees=new T.InstancedMesh(new T.ConeGeometry(1,1,8),new T.MeshStandardMaterial({flatShading:true}),500)
  for(const batch of [blocks,trees]){
    batch.count=0
    batch.receiveShadow=batch.castShadow=true
    scene.add(batch)
  }
  const obj=new T.Object3D()
  function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,b:T.InstancedMesh=blocks){
    obj.position.set(x,y,z)
    obj.scale.set(w,h,d)
    obj.updateMatrix()
    b.setMatrixAt(b.count,obj.matrix)
    b.setColorAt(b.count++,new T.Color(c))
  }
  function sign(text:string,x:number,y:number,z:number,w:number,h:number){
    const canvas=document.createElement('canvas')
    canvas.width=1024
    canvas.height=256
    const ctx=canvas.getContext('2d')!
    ctx.fillStyle='#fff5db'
    ctx.textAlign='center'
    ctx.font='900 246px Arial'
    ctx.fillText(text,512,215,1000)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
    mesh.position.set(x,y,z)
    scene.add(mesh)
  }
  const steel='#273952',red='#de3426',gold='#ffbc32',cream='#ebd6af'
  const {halfWidth:X,halfDepth:Z}=yard
  box(0,-.15,0,100,.25,100,'#597f66')
  for(let x=-X;x<X;x+=4)for(let z=-Z;z<Z;z+=4)
    box(x+2,-.1,z+2,3.98,.2,3.98,(x+z)%12?'#858998':'#888d9c')
  for(const s of [-1,1]){
    for(const horizontal of [true,false]){
      if(horizontal && s===-1)continue
      const length=horizontal?X:Z
      const bar=(u:number,y:number,w:number,h:number,d:number,c:string)=>
        horizontal?box(u,y,s*Z,w,h,d,c):box(s*X,y,u,d,h,w,c)
      bar(0,.4,length*2,.8,.32,'#68768a')
      for(const y of [.85,1.35,1.9])bar(0,y,length*2,.09,.12,steel)
      for(let u=-length;u<=length;u+=4)bar(u,1,.16,2,.16,steel)
    }
    box(s*18,.01,0,.16,.01,30,gold)
  }
  box(-16.2,1,-16,7.6,2,.3,steel)
  for(let j=-18;j<=18;j+=2)box(j,.01,3,1.2,.01,.14,cream)
  // Apparatus bays
  box(0,4,-21,25,8,10,cream)
  box(0,7,-20.8,25.4,2,11,red)
  box(0,8.1,-21,26,.4,12,steel)
  box(0,6,-21,26,.24,12,steel)
  sign('F I R E   •   R E S C U E',0,7,-15.27,12,1.32)
  for(const x of [-8,0,8]){
    box(x,2.85,-15.78,6.9,5.7,.52,steel)
    for(let j=0;j<10;j++)box(x,.28+j*.54,-15.46,6.32,.51,.14,red)
    for(let j=-2;j<=2;j++){
      box(x+j*1.2,3.5,-15.35,1.12,.95,.1,steel)
      box(x+j*1.2,3.5,-15.29,.99,.78,.03,'#4484a2')
    }
    sign('0'+(2+x/8),x,1.65,-15.34,5.5,1.85)
    for(const s of [-1,1]){
      box(x+s*3.68,4.7,-15.45,.32,.74,.22,steel)
      box(x+s*3.68,4.7,-15.32,.22,.55,.1,'#ffedac')
      box(x+s*3.55,.64,-15.4,.23,1.28,.23,gold)
      box(x+s*3.55,.94,-15.4,.24,.22,.24,steel)
      box(x+s*3,.008,-9,.13,.012,12,gold)
    }
    box(x,.008,-3,6,.012,.14,gold)
  }
  box(16,7,-20,6.8,14,8,'#b55840')
  for(let j=0;j<4;j++){
    const y=3.5*j
    box(16,y+3.4,-20,7.4,.26,8.8,steel)
    for(const x of [14.6,17.4]){
      box(x,y+1.8,-15.92,1.65,2,.2,steel)
      box(x,y+1.8,-15.8,1.4,1.8,.06,'#254861')
      box(x,y+.78,-15.76,1.95,.16,.5,cream)
    }
  }
  box(16,14.6,-20,7,1.3,8,red)
  box(16,15.35,-20,7.7,.25,9,steel)
  box(17,17,-20,.15,6,.15,steel)
  for(const y of [17,18,19])box(17,y,-20,1.6,.08,.08,steel)
  for(let i=0;i<100;i++){
    const a=i*2.4,r=28+i%15,h=7+4*Math.sin(i*7)
    const x=Math.cos(a)*r,z=Math.sin(a)*r
    if(z< -15 && z> -31 && x> -16 && x<23)continue
    box(x,1,z,.5,2,.5,'#684446')
    for(let j=0;j<3;j++){
      const radius=h*(.34-j*.06)
      box(x,h*(.38+j*.22),z,radius,h*.66,radius,['#195366','#197171','#399677'][j],trees)
    }
    if(i%3===0)box(x*2,-3,z*2,24,32+i%29,23,'#5979a1',trees)
  }
}
