import * as T from 'three'
import {drill as d} from '../data/config'
import {fireGrid} from './spread'
import {calls,fuelBeds} from '../data/district'
import {economy} from '../data/career'
import type {Stream} from '../core/posts'

// Camera-facing flame sheets with a bright core and wind-blown tips.
function flames(scene:T.Object3D){
  const uniforms={clock:{value:0}}
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 v;
      varying float seed;
      void main(){
        v=uv;
        seed=float(gl_InstanceID)*4.7;
        vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        center.xy+=vec2(position.x*instanceMatrix[0][0],(position.y+.5)*instanceMatrix[1][1]);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      uniform float clock;
      varying vec2 v;
      varying float seed;
      void main(){
        float y=v.y,t=clock*5.+seed;
        float x=v.x-.5+.115*y*sin(8.*y-t)+.046*sin(14.*y-t*1.6);
        float r=length(vec2(x*2.6,(y-.26)*1.42))+.32*y;
        r+=.055*sin(19.*x+t+5.*y);
        float a=(1.-smoothstep(.71,1.03,r))*smoothstep(0.,.13,y);
        vec3 color=mix(vec3(1.,.22,.015),vec3(1.,.71,.035),1.-smoothstep(.36,.77,r));
        color=mix(color,vec3(1.,1.,.72),1.-smoothstep(.13,.5,r+y*.32));
        gl_FragColor=vec4(color,a);
      }`
  })
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),material,160)
  mesh.frustumCulled=false
  scene.add(mesh)
  const matrix=new T.Matrix4()
  return {mesh,uniforms,matrix}
}

export function fireDrill(scene:T.Object3D,extra=false){
  const {mesh,uniforms,matrix}=flames(scene)
  const light=new T.PointLight(0xff6015,0,10)
  if(!extra)scene.add(light)
  const smoke=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({
    color:0x48576b,transparent:true,opacity:.20,depthWrite:false
  }),25)
  smoke.frustumCulled=false
  scene.add(smoke)
  const sparks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({
    color:0xffc93c,blending:T.AdditiveBlending,transparent:true,depthWrite:false
  }),70)
  const steam=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({
    color:0xe3faff,transparent:true,opacity:.17,depthWrite:false
  }),20)
  sparks.frustumCulled=steam.frustumCulled=false
  scene.add(sparks,steam)
  let vapor=0
  const vent=new T.Vector3()
  const grid=fireGrid(),cells=grid.cells
  const fuel=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),45)
  fuel.frustumCulled=false
  scene.add(fuel)
  if(!extra)for(let i=0;i<5;i++){
    const x=d.x+(i-2)*d.spacing
    const base=new T.Mesh(new T.BoxGeometry(1.48,.38,1.6),new T.MeshStandardMaterial({color:0x283346}))
    base.position.set(x,.21,d.z)
    base.receiveShadow=true
    scene.add(base)
    const rim=new T.Mesh(new T.BoxGeometry(1.49,.08,1.61),new T.MeshStandardMaterial({color:0xffab21}))
    rim.position.copy(base.position)
    scene.add(rim)
  }
  let site=calls[0],bed=fuelBeds[0]
  function reset(index=0,location=calls[index],district=0){
    vapor=0
    grid.reset(index,location,district)
    site=location
    bed=fuelBeds[index]
    fuel.visible=index>0
    fuel.count=bed.rows*15
    for(const [i,c] of cells.entries()){
      for(let j=0;j<3;j++){
        matrix.makeScale(j===1?1.11:1.4,.24,.39)
        matrix.setPosition(c.position.x,j===1?.25:.13,c.position.z+(j-1)*.43)
        fuel.setMatrixAt(i*3+j,matrix)
      }
    }
    fuel.instanceMatrix.needsUpdate=true
  }
  reset()
  function target(ray:T.Ray,max:number){
    let distance=max
    const point=new T.Vector3()
    for(const c of cells){
      if(!c.enabled)continue
      const center=c.position.clone()
      center.y+=.15+1.1*c.size
      ray.closestPointToPoint(center,point)
      if(Math.hypot(point.x-center.x,point.z-center.z)<.84 &&
        point.y>=0 && point.y<.44+(c.heat>0?d.flameHeight:0))
        distance=Math.min(distance,point.distanceTo(ray.origin))
    }
    return distance
  }
  const color=new T.Color()
  function update(dt:number,time:number,impact:T.Vector3|null,power=1,radius=d.radius,jet?:T.Vector3,roof?:T.Vector3,crew?:T.Vector3,crewScale=1,monitor=1,pump=1,wet=1,post?:Stream){
    grid.advance(dt,impact,power,radius,jet,roof,crew,crewScale,monitor,pump,wet,post)
    if(fuel.visible){
      for(const [i,c] of cells.entries()){
        color.setHex(bed.color).multiplyScalar((.08+.92*c.fuel)*(c.wet>0?.5:1))
        for(let j=0;j<3;j++)fuel.setColorAt(i*3+j,color)
      }
      if(fuel.instanceColor)fuel.instanceColor.needsUpdate=true
    }
    uniforms.clock.value=time
    let count=0,total=0,x=0,burning=0,embers=0
    vapor=Math.max(0,vapor-dt)
    for(const [i,c] of cells.entries()){
      if(c.heat>0)burning++
      c.size=T.MathUtils.damp(c.size,c.heat,economy.fireResponse,dt)
      if(c.size<.005)continue
      total+=c.size
      x+=c.position.x*c.size
      if(c.wet&&c.size>.1){
        vapor=1
        vent.copy(c.position)
      }
      for(let j=0;j<4;j++){
        const t=(time*(.65+j*.09)+i*.23+j*.38)%1
        const r=(1-t)*.047*c.size
        matrix.makeScale(r,r*2.3,r)
        matrix.setPosition(c.position.x+t*t*1.6+.6*Math.sin(time*2+i+j),.5+4.1*t,c.position.z+.6*Math.cos(i+j*5))
        sparks.setMatrixAt(embers++,matrix)
      }
      for(let j=0;j<10;j++){
        const phase=i*11+j*2.4
        const scale=c.size**economy.shrink
        const h=(d.flameHeight-j*.21+.38*Math.sin(phase+time*6))*scale
        matrix.makeScale((j===0?1.9:1.12)*scale,h,1)
        matrix.setPosition(c.position.x+Math.cos(phase)*j*.078,c.inside?.035:.33,c.position.z+Math.sin(phase)*.48)
        mesh.setMatrixAt(count++,matrix)
      }
    }
    mesh.count=count
    mesh.instanceMatrix.needsUpdate=true
    sparks.count=embers
    sparks.instanceMatrix.needsUpdate=true
    steam.visible=vapor>0
    if(steam.visible){
      for(let i=0;i<20;i++){
        const t=(time*.82+i/20)%1
        const r=(.18+t*.42)*vapor
        matrix.makeScale(r,r*.85,r)
        matrix.setPosition(vent.x+.6*Math.sin(i*2.4)+t,.45+t*2.9,vent.z+.52*Math.cos(i*2.4))
        steam.setMatrixAt(i,matrix)
      }
      steam.instanceMatrix.needsUpdate=true
    }
    light.position.set(total?x/total:site.x,1.55,site.z+1)
    light.intensity=Math.min(total,2)*(25+4*Math.sin(time*13))
    smoke.visible=total>.03
    for(let i=0;i<25 && smoke.visible;i++){
      const t=(time*.17+i/25)%1
      const r=(.33+2.25*t)*Math.min(1,total)*(1-Math.pow(t,5))
      matrix.makeScale(r,r*1.2,r)
      matrix.setPosition(light.position.x+Math.sin(i*25)*.85+t*t*5,2+t*13,site.z+Math.cos(i*4)*.64)
      smoke.setMatrixAt(i,matrix)
    }
    smoke.instanceMatrix.needsUpdate=true
    return burning
  }
  function extinguish(){
    for(const c of cells)c.heat=c.size=0
    vapor=0
    update(0,0,null)
  }
  return {target,update,reset,cells,extinguish,aerial:grid.aerial,saved:grid.saved,vapor:()=>vapor,snapshot:grid.snapshot,restore:grid.restore}
}
