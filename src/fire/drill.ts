import * as T from 'three'
import {drill as d} from '../data/config'

// Camera-facing flame sheets with a bright core and wind-blown tips.
function flames(scene:T.Scene){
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
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),material,64)
  mesh.frustumCulled=false
  scene.add(mesh)
  const matrix=new T.Matrix4()
  return {mesh,uniforms,matrix}
}

export function fireDrill(scene:T.Scene){
  const {mesh,uniforms,matrix}=flames(scene)
  const light=new T.PointLight(0xff6015,0,10)
  scene.add(light)
  const cells=Array.from({length:5},(_,i)=>{
    const position=new T.Vector3(d.x+(i-2)*d.spacing,.21,d.z)
    const base=new T.Mesh(new T.BoxGeometry(1.48,.38,1.6),new T.MeshStandardMaterial({color:0x283346}))
    base.position.copy(position)
    base.receiveShadow=true
    scene.add(base)
    const rim=new T.Mesh(new T.BoxGeometry(1.49,.08,1.61),new T.MeshStandardMaterial({color:0xffab21}))
    rim.position.copy(position)
    scene.add(rim)
    return {position,heat:0,preheat:0,wet:0,size:0}
  })
  let elapsed=0
  function reset(){
    elapsed=0
    cells.forEach((c,i)=>{c.size=c.heat=i===2?1:0;c.preheat=c.wet=0})
  }
  reset()
  function target(ray:T.Ray,max:number){
    let distance=max
    const point=new T.Vector3()
    for(const c of cells){
      const center=c.position.clone()
      center.y+=.15+1.1*c.size
      ray.closestPointToPoint(center,point)
      if(Math.hypot(point.x-center.x,point.z-center.z)<.84 &&
        point.y>=0 && point.y<.44+(c.heat>0?d.flameHeight:0))
        distance=Math.min(distance,point.distanceTo(ray.origin))
    }
    return distance
  }
  function update(dt:number,time:number,impact:T.Vector3|null){
    elapsed+=dt
    while(elapsed>=d.step){
      elapsed-=d.step
      const hot=cells.map(c=>c.heat>.78)
      cells.forEach((c,i)=>{
        const hit=impact && Math.hypot(impact.x-c.position.x,impact.z-c.position.z)<d.radius && impact.y<4
        c.wet=Math.max(0,c.wet-d.step)
        if(hit){
          c.heat=Math.max(0,c.heat-d.step*d.cooling)
          c.preheat=0
          c.wet=d.wetTime
        }else if(!c.wet && c.heat>0){
          c.heat=Math.min(1,c.heat+d.step/d.spreadTime)
        }else if(!c.wet && (hot[i-1]||hot[i+1])){
          c.preheat+=d.step
          if(c.preheat>=d.spreadTime)c.heat=.4
        }else c.preheat=0
      })
    }
    uniforms.clock.value=time
    let count=0,total=0,x=0,burning=0
    for(const [i,c] of cells.entries()){
      if(c.heat>0)burning++
      c.size=T.MathUtils.damp(c.size,c.heat,10,dt)
      if(c.size<.005)continue
      total+=c.size
      x+=c.position.x*c.size
      for(let j=0;j<10;j++){
        const phase=i*11+j*2.4
        const scale=Math.sqrt(c.size)
        const h=(d.flameHeight-j*.21+.38*Math.sin(phase+time*6))*scale
        matrix.makeScale((j===0?1.9:1.12)*scale,h,1)
        matrix.setPosition(c.position.x+Math.cos(phase)*j*.078,.33,c.position.z+Math.sin(phase)*.48)
        mesh.setMatrixAt(count++,matrix)
      }
    }
    mesh.count=count
    mesh.instanceMatrix.needsUpdate=true
    light.position.set(total?x/total:d.x,1.55,d.z+1)
    light.intensity=Math.min(total,2)*(25+4*Math.sin(time*13))
    return burning
  }
  return {target,update,reset}
}
