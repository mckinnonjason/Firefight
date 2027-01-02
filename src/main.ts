import {opening} from './ui/opening'
import * as T from 'three'
import {graphics as g,player} from './data/config'
import {buildYard} from './core/yard'
import {training} from './player/training'
import {controller} from './player/controller'
import {preferences} from './ui/preferences'

function start(){
  const canvas=document.querySelector('canvas')!
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(g.fov,1,g.near,g.far)
  const move=controller(camera,canvas)
  scene.fog=new T.FogExp2('#95a8c4',.007)
  const sky=new T.Mesh(new T.SphereGeometry(205,32,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    // Ignore camera translation and always draw the sky at the far plane.
    vertexShader:'varying float h; void main(){h=normal.y;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',
    fragmentShader:'varying float h; void main(){gl_FragColor=vec4(mix(vec3(.97,.62,.48),vec3(.048,.135,.31),smoothstep(-.08,.65,h)),1.);}'
  }))
  sky.frustumCulled=false
  const sun=new T.DirectionalLight('#ffdfb0',2.4)
  sun.position.set(-32,26,18)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,far:110})
  sun.shadow.mapSize.setScalar(g.shadowSize)
  sun.shadow.normalBias=.035
  scene.add(sky,sun,new T.HemisphereLight('#d0ecff','#af95ae',1.65))
  const clearTrees=buildYard(scene)
  const game=training(scene,camera,move.input)
  const film=opening(game,move.input)
  game.update(0)
  clearTrees(game.stands(),game.forest())
  const settings=preferences()
  function resize(){
    camera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix()
    const quality=settings.level()
    renderer.shadowMap.enabled=quality.shadows
    renderer.shadowMap.needsUpdate=true
    renderer.setPixelRatio(Math.min(devicePixelRatio,quality.scale))
    renderer.setSize(innerWidth,innerHeight)
    renderer.render(scene,camera)
  }
  resize()
  settings.quality.onchange=resize
  window.addEventListener('resize',resize)
  let last=performance.now()
  renderer.setAnimationLoop(time=>{
    const dt=Math.min(player.maxDelta,(time-last)/1000)
    if(move.update(dt)){
      if(!move.input.cinematic)game.update(dt)
      if(clearTrees(game.stands(),game.forest()))renderer.shadowMap.needsUpdate=true
      if(!film(Math.min(.25,(time-last)/1000),renderer,scene,camera))game.render(renderer)
    }
    last=time
  })
}
try{start()}catch(e){
  document.querySelector('p')!.textContent='Unable to start 3D. Enable WebGL 2 and reload.'
  document.querySelector('button')!.disabled=true
  console.error(e)
}
