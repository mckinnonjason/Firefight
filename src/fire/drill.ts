import {country} from '../core/country'
import {ink} from '../core/ink'
import * as T from 'three'
import {drill as d} from '../data/config'
import {fireGrid} from './spread'
import {calls} from '../data/district'
import {economy} from '../data/career'
import type {Stream} from '../core/posts'

// Camera-facing flame sheets with a bright core and wind-blown tips.
export function flames(scene:T.Object3D,capacity=160){
  const uniforms={ink,country,clock:{value:0}}
  const material=new T.ShaderMaterial({
    uniforms,depthWrite:true,
    vertexShader:`
      varying vec2 v;
      varying float seed; varying float kind;
      void main(){
        v=uv;kind=instanceMatrix[0][3];
        seed=mod(dot(instanceMatrix[3].xz,vec2(5.13,3.91)),37.);
        vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        center.xy+=vec2(position.x*instanceMatrix[0][0]+uv.y*instanceMatrix[1][0],(position.y+.5)*instanceMatrix[1][1]);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      uniform float clock;
      uniform bool ink,country;
      varying vec2 v;
      varying float seed; varying float kind;
      void main(){
        float y=v.y,t=clock*3.7+seed;
        float wind=sin(y*7.-t)*.11+sin(y*12.-t*1.4)*.042;
        float x=v.x-.5+y*(wind-.1);
        float ripple=.5+.5*sin(25.*x+3.*sin(t-y*8.)+seed);
        float lick=.12*ripple+.065*sin(38.*x-y*11.+t);
        float r=abs(x)*2.15+pow(max(0.,y-.21),1.28)*1.45+lick*(.22+y);
        float a=(1.-smoothstep(.87,1.,r))*smoothstep(0.,.065,y)*(1.-smoothstep(.85,1.,y));
        vec3 color=mix(vec3(1.,.235,.045),vec3(1.,.65,.03),1.-smoothstep(.60,.74,r+y*.18));
        color=mix(color,vec3(1.,.94,.48),1.-smoothstep(.25,.39,r+y*.44));
        if(country){
          float u=v.x-.48+.12*y*sin(5.*y-t);
          float edge=abs(u)*2.2+y*.94+.135*sin(22.*u+seed+t*.8);
          a=step(edge,.99)*step(.01,y);
          color=edge>.74?vec3(1.,.25,.036):edge>.49?vec3(1.,.47,.084):edge>.27?vec3(1.,.71,.095):vec3(1.,.97,.62);
        }
        if(ink){
          float wave=sin(8.*y-t*1.45+seed);
          float u=v.x-.38-y*(.35+.18*wave);
          float cut=abs(u)*2.18+y*.99+.13*sin(31.*u-y*7.+t)+.056*sin(51.*u+t*1.9);
          a=step(cut,.96)*step(.012,y);
          color=cut>.72?vec3(1.,.055,.018):cut>.47?vec3(1.,.32,.015):vec3(1.,.81,.06);
          if(cut<.29)color=vec3(1.,1.,.48);
          vec2 ember=vec2((v.x-.19-.11*sin(t+seed))*2.,fract(y-t*.23)-.5);
          if(y>.5&&length(ember)<.036){a=1.;color=vec3(1.,.75,.035);}
        }
        if(kind>.5)color=kind<1.5?mix(vec3(1.,.64,.01),vec3(1.,1.,.8),color.g):mix(vec3(.8,.03,.13),vec3(1.,.68,.28),color.g);
        if(a<.5)discard;
        gl_FragColor=vec4(color,1.);
      }`
  })
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),material,capacity)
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
  let site=calls[0]
  function reset(index=0,location=calls[index],district=0){
    vapor=0
    grid.reset(index,location,district)
    site=location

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

  function update(dt:number,time:number,impact:T.Vector3|null,power=1,radius=d.radius,jet?:T.Vector3,roof?:T.Vector3,crew?:T.Vector3,crewScale=1,monitor=1,pump=1,wet=1,post?:Stream){
    grid.advance(dt,impact,power,radius,jet,roof,crew,crewScale,monitor,pump,wet,post)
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
        matrix.setPosition(c.position.x+Math.cos(phase)*j*.078,c.position.y-.05,c.position.z+Math.sin(phase)*.48)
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
