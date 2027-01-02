import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {water} from '../fire/water'
import {player} from '../data/config'

const pi=Math.PI
const V=T.Vector3
const names=['High country','Engine 07','Night shift']
export function preview(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,index:number){
  document.querySelector('main')!.hidden=true
  const canvas=renderer.domElement
  const dock=document.createElement('div')
  dock.id='comparison'
  dock.innerHTML=`<style>
    #comparison{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);padding:6px;background:#081426ed;border-radius:14px;text-align:center;max-width:98vw;white-space:nowrap;font:13px Arial}
    #comparison button,#comparison a{display:inline-block;text-decoration:none;margin:1px;background:none;color:white;border:0;font:bold clamp(10px,1.35vw,14px) Arial;padding:9px 1vw;cursor:pointer;border-radius:9px}
    #comparison button[aria-pressed=true]{background:#92f8dc;color:#10283d}
    #comparison small{display:block;color:#c5d3e2;margin:5px;font-size:clamp(9px,1.1vw,12px)}
  </style>`+names.map((n,i)=>'<button>'+(i+1)+' · '+n+'</button>').join('')+
    '<a href="./">Exit</a><small>Drag to look　 WASD move　 F spray　 R reset　 H hide</small>'
  document.body.append(dock)
  const buttons=dock.querySelectorAll('button')
  const cache=new Map<number,ReturnType<typeof build>>()
  let world:ReturnType<typeof build>,spray=false,clock=0
  function select(i:number){
    if(!cache.has(i))cache.set(i,build(i))
    world=cache.get(i)!
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    renderer.shadowMap.needsUpdate=true
    history.replaceState(null,'','?compare='+(i+1))
  }
  const keys=new Set<string>()
  function reset(){
    camera.position.set(0,player.spawn[1],10)
    camera.rotation.set(.086,0,0,'YXZ')
    clock=0;spray=false;keys.clear()
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i))
  window.addEventListener('keydown',e=>{
    keys.add(e.code)
    if(e.repeat)return
    if(/^Digit[123]$/.test(e.code))select(Number(e.code.slice(-1))-1)
    if(e.code==='KeyR')reset()
    if(e.code==='KeyF')spray=!spray
    if(e.code==='KeyH')dock.hidden=!dock.hidden
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',()=>keys.clear())
  canvas.style.touchAction='none'
  canvas.onpointermove=e=>{
    if(e.buttons!==1)return
    camera.rotation.y-=e.movementX*.004
    camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.004,-1.2,1.2)
  }
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
    renderer.setSize(innerWidth,innerHeight)
    camera.aspect=innerWidth/innerHeight
    camera.updateProjectionMatrix()
  }
  window.addEventListener('resize',resize)
  resize();reset();select(index)
  let last=0
  const move=new V()
  renderer.setAnimationLoop(time=>{
    const dt=Math.max(0,Math.min(player.maxDelta,(time-last)/1000))
    clock+=dt;last=time
    const key=(k:string)=>Number(keys.has('Key'+k))
    move.set(key('D')-key('A'),0,key('S')-key('W')).normalize().applyAxisAngle(new V(0,1,0),camera.rotation.y)
    camera.position.addScaledVector(move,dt*player.walk)
    camera.position.z=T.MathUtils.clamp(camera.position.z,-1,15)
    camera.position.x=T.MathUtils.clamp(camera.position.x,-9,5)
    world.frame(camera,clock,spray)
    renderer.render(world.scene,camera)
  })
}

function build(style:number){
  const alpine=style===0,hero=style===1,night=style===2
  const choose=<T,>(a:T,b:T,c:T)=>[a,b,c][style]
  const scene=new T.Scene()
  const root=new T.Group()
  scene.add(root)
  const dark=choose('#303440','#161733','#10203d'),white=choose('#ffedc6','#fff1c9','#c3e1ff')
  const red=choose('#b73422','#ed3034','#403977'),gold=choose('#ed9c39','#ffc138','#20f8ff')
  const glass=choose('#23566a','#0d355b','#0d124a')
  const mats=new Map<string,T.Material>()
  function mat(c:string){
    if(!mats.has(c)){
      const flat=c.startsWith('!')
      const color=flat?c.slice(1):c
      mats.set(c,flat?new T.MeshBasicMaterial({color}):hero?new T.MeshToonMaterial({color}):
        new T.MeshStandardMaterial({color,roughness:night?.35:.85,metalness:night?.23:0,flatShading:alpine}))
    }
    return mats.get(c)!
  }
  const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,16,12),rock=new T.DodecahedronGeometry(1)
  const rounds=new Map<string,T.BufferGeometry>()
  function group(parent:T.Object3D,x:number,y:number,z:number){
    const a=new T.Group();parent.add(a);a.position.set(x,y,z);return a
  }
  function mesh(p:T.Object3D,g:T.BufferGeometry,c:string,x:number,y:number,z:number,w=1,h=1,d=1){
    const a=new T.Mesh(g,mat(c));p.add(a);a.position.set(x,y,z);a.scale.set(w,h,d)
    a.castShadow=!c.startsWith('!');a.receiveShadow=true
    return a
  }
  function box(p:T.Object3D,c:string,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
    if(!r)return mesh(p,cube,c,x,y,z,w,h,d)
    const key=[w,h,d,r].join()
    if(!rounds.has(key))rounds.set(key,new RoundedBoxGeometry(w,h,d,2,r))
    return mesh(p,rounds.get(key)!,c,x,y,z)
  }
  function ball(p:T.Object3D,c:string,x:number,y:number,z:number,w:number,h=w,d=w){
    return mesh(p,alpine?rock:orb,c,x,y,z,w,h,d)
  }
  function tube(p:T.Object3D,c:string,a:number[],b:number[],r:number,end=r,n=alpine?7:16){
    const start=new V(...a),delta=new V(...b).sub(start),mid=start.clone().addScaledVector(delta,.5)
    const m=mesh(p,new T.CylinderGeometry(end,r,delta.length(),n),c,mid.x,mid.y,mid.z)
    m.quaternion.setFromUnitVectors(new V(0,1,0),delta.normalize())
    return m
  }
  function text(p:T.Object3D,str:string,x:number,y:number,z:number,w:number,h:number,color:string){
    const paper=document.createElement('canvas');paper.width=1024;paper.height=192
    const ctx=paper.getContext('2d')!;ctx.fillStyle=color;ctx.font='1000 165px Arial';ctx.textAlign='center'
    ctx.fillText(str,512,154,990)
    const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace
    const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
    p.add(label);label.position.set(x,y,z)
  }
  const sky=new T.Mesh(new T.SphereGeometry(146,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{nightMode:{value:night},high:{value:new T.Color(choose('#1989e6','#491a84','#040932'))},low:{value:new T.Color(choose('#ffefbb','#ff9848','#e342ab'))}},
    vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform vec3 high,low;uniform bool nightMode;
      void main(){vec3 d=normalize(v);float h=smoothstep(.015,.64,d.y);
      vec3 c=mix(low,high,h);
      float dist=length(d-normalize(vec3(.32,.45,-1.)));
      if(nightMode)c=mix(vec3(.28,.035,.37),vec3(.004,.008,.056),smoothstep(.02,.45,d.y));else c+=vec3(1.,.56,.2)*.09/(.08+dist);
      if(dist<.074)c=nightMode?vec3(.5,.95,1.):vec3(1.,.94,.68);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`
  }))
  scene.add(sky)
  scene.fog=new T.FogExp2(choose('#ffdfb8','#e27889','#613aa8'),choose(.019,.018,.024))
  scene.add(new T.HemisphereLight(choose('#fff2ec','#fff1ee','#91aaff'),choose('#ddc6bf','#bda6cc','#b069fe'),choose(1.66,1.58,1.45)))
  const sun=new T.DirectionalLight(choose('#ffefca','#ffdb99','#89f8ff'),choose(2.45,2.1,1.75))
  sun.position.set(13,17,8);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:66})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.00025
  scene.add(sun)
  const asphalt=choose('#646779','#474467','#16183c')
  box(root,asphalt,0,-.15,0,110,.3,100)
  for(const x of [-.24,4.7]){
    box(root,night?'!#24b6cf':white,x,.008,0,.055,.012,75)
  }
  for(let i=-9;i<6;i++)box(root,night?'!#f96aff':gold,2.25,.015,i*4,.12,.015,1.9)
  for(const x of [-8.6,12.7]){
    box(root,choose('#aea395','#88819b','#303360'),x,-.035,0,15,.15,80)
    for(let i=-16;i<14;i++)box(root,white,x>0?5.23:-1.13,.062,i*2,.18,.155,1.96)
  }
  for(let i=0;i<7;i++)box(root,white,-.1+i*.72,.02,-2.4,.39,.018,1.65)
  for(let i=0;i<26;i++){
    const x=-55+i*4.6,z=-39-7*Math.sin(i*32),h=9+10*(.5+.5*Math.sin(i*13.9))
    if(night){
      box(root,i%2?'#111a49':'#321c62',x,h*.7,z,4,h*1.4,5,.35)
      for(let j=0;j<h;j++)box(root,j%5?'!#4789ea':'!#ff6cd8',x,j*1.35,z+2.52,3.45,.16,.05)
      tube(root,'!#4cbfff',[x,h,z],[x,h*1.8,z],.054)
    }else{
      const peak=mesh(root,new T.ConeGeometry(11,h,6),choose('#627e94','#584578',''),x,h*.5,z)
      peak.rotation.y=i
      if(alpine)mesh(root,new T.ConeGeometry(3.35,h*.3,6),'#fffcf5',x,h*.85,z).rotation.y=i
    }
  }

  function tree(x:number,z:number,k:number,s=1){
    const p=group(root,x,0,z);p.scale.setScalar(s)
    const wood=choose('#6e4231','#34213b','#282053')
    tube(p,wood,[0,0,0],[.14,3.9,0],.24,.09)
    if(hero){
      for(let j=0;j<5;j++){
        const r=1.75-j*.26
        const cone=new T.ConeGeometry(r,2.7,18,2)
        const pos=cone.attributes.position
        for(let n=0;n<pos.count;n++){
          const a=Math.atan2(pos.getZ(n),pos.getX(n))
          pos.setY(n,pos.getY(n)+.44*pos.getX(n)+.28*Math.sin(9*a)*(pos.getY(n)<0?1:0))
        }
        cone.computeVertexNormals()
        mesh(p,cone,['#102448','#103659','#10556b','#197783','#2a9794'][j],.07*j,3.3+j*.9,0)
      }
    }else{
      for(let j=0;j<8;j++){
        const a=j*2.4+k,rad=j===7?0:1.24+.38*Math.sin(j)
        const dx=rad*Math.cos(a),dz=rad*Math.sin(a),dy=3.6+j*.22
        tube(p,wood,[.07,1.65+j*.19,0],[dx,dy,dz],.122,.062)
        const c=night?['#bf338d','#ff77ae','#ff9eac','#8f41c4']:['#649145','#95b747','#d9bb3f','#44825a']
        ball(p,c[(j+k)%4],dx,dy,dz,1.45,night?.81:1.36,1.26).rotation.y=a
        if(night)for(let n=0;n<3;n++)ball(p,'!#ff85ce',dx+Math.sin(a*n),dy-.65,dz+.74*Math.cos(a*n),.058)
      }
    }
  }
  for(let i=0;i<8;i++)tree(-14-i*1.6,-6-i*1.9,i,.93+i%3*.31)
  tree(5.92,1.38,1,1.03);tree(-9.8,2,2,1.08)
  for(let i=0;i<8;i++)for(const s of [-1,1])tree(s*5.5+2,-13-4*i,i,.65+.21*Math.cos(i*3))
  for(let i=0;i<5;i++){
    const p=group(root,10.4,0,-4-i*7)
    p.rotation.y=-1.33
    const paint=choose(['#abc2ac','#dd8c54','#a64e3c'][i%3],['#f8a066','#87b4bb','#df7060'][i%3],i%2?'#404395':'#343065')
    const h=night?8+(i%3)*3:5.4+i%2
    box(p,paint,0,h/2,0,6,h,6,night?.58:0)
    if(alpine)for(const s of [-1,1])box(p,dark,s*1.65,h+.66,0,3.95,.22,6.65).rotation.z=-s*.47
    else box(p,night?'!#39e0ff':white,0,h,0,6.3,.19,6.3,.08)
    if(!night){
      for(const y of [.19,2.94])box(p,white,0,y,0,6.18,.18,6.21)
      for(const x of [-2.96,2.96])box(p,white,x,h/2,3.02,.15,h,.18)
      for(const x of [-1.7,0,1.7]){
        box(p,dark,-3.02,1.69,x,.144,1.81,1.22)
        box(p,glass,-3.12,1.69,x,.12,1.63,1.04)
        box(p,white,-3.18,1.69,x,.1,.08,1.05)
        box(p,white,-3.18,1.69,x,.1,1.68,.08)
      }
    }
    for(let j=0;j<h-1;j+=2.9)for(const x of [-1.8,0,1.8]){
      box(p,dark,x,j+1.48,3.03,1.38,1.91,.17)
      box(p,night?'!#e17eff':glass,x,j+1.48,3.14,1.21,1.68,.08)
      box(p,white,x,j+2.52,3.27,1.66,.12,.64)
      box(p,white,x,j+1.48,3.2,.068,1.76,.06)
    }
  }
  // Three distinct station profiles share the same apron, dispatch wing and truck bay.
  const hall=group(root,-5.65,0,-4)
  const wall=choose('#ab5331','#dc3731','#adbfdc')
  box(hall,dark,0,2.2,-5.7,10,4.4,.24)
  for(const x of [-4.74,0,4.74]){
    box(hall,wall,x,2,-2.82,.68,4,5.8,night?.26:0)
    box(hall,white,x,.46,.12,.84,.92,.46,.05)
    box(hall,dark,x,3.17,.2,.38,.68,.47,.08)
    box(hall,night?'!#5bffff':'!#ffdf8d',x,3.18,.29,.26,.42,.38)
  }
  box(hall,wall,0,4.4,-2.78,10.2,1.32,5.85,.09)
  box(hall,dark,2.4,1.85,-.28,4.25,3.71,.24)
  for(let i=0;i<12;i++)box(hall,i===8?glass:choose('#78513b','#a3252c','#334572'),2.4,.18+i*.3,-.13,4.04,.265,.11)
  if(alpine){
    for(let i=0;i<8;i++)box(hall,'#803b26',0,5+i*.31,0,9.7-i*1.25,.29,.16)
    for(const s of [-1,1]){
      box(hall,'#254349',s*2.73,6.02,-2.62,6.41,.34,7.33).rotation.z=-s*.46
      box(hall,white,s*2.73,6,1.08,6.49,.2,.17).rotation.z=-s*.46
      tube(hall,dark,[s*2.4,4.88,.2],[0,7.23,.2],.12)
    }
    box(hall,'#6e473a',-3.9,6.25,-3,1.06,3.39,1.15)
    box(hall,dark,-3.9,7.97,-3,1.32,.24,1.41)
    ball(hall,gold,0,5.91,.34,.71,.71,.15)
    text(hall,'07',0,5.92,.51,2.35,.89,'#422f36')
    box(hall,dark,0,4.36,.25,9,.94,.21)
  }else if(hero){
    box(hall,white,0,5.02,-2.68,10.85,.29,6.48)
    box(hall,red,0,5.56,-2.8,7.8,1.1,5.62)
    for(let j=0;j<3;j++)box(hall,white,0,5.27+j*.24,.12,8.3-j*.47,.092,.27)
    box(hall,dark,0,5.95,.24,1.9,2.45,.4,.2)
    text(hall,'07',0,6,.47,4,1.3,'#ffdb72')
    for(const x of [-4.7,4.7])for(let j=-1;j<=1;j++)box(hall,gold,x+.17*j,3.03,.16,.096,4.45,.13)
    box(hall,red,-4.3,4,-3.9,2.74,8,3.25)
    for(let i=0;i<4;i++)box(hall,i%2?white:dark,-4.3,7.51+i*.24,-3.9,3.05,.23,3.6)
    tube(hall,dark,[-4.3,8,-3.9],[-4.3,10,-3.9],.057)
  }else{
    for(const [h,w,c] of [[4.09,11.3,'#1eeeff'],[4.54,11.5,'#272656'],[5.16,11.7,'#9acbf4'],[5.61,11.3,'#fe41ac']] as const)
      box(hall,c.startsWith('#1e')||h===5.61?'!'+c:c,0,h,-2.4,w,h===4.54||h===5.16?.72:.13,7.34,.34)
    tube(hall,glass,[-1,5,-3],[-1,8,-3],2.9,2.52,40)
    for(let i=0;i<4;i++)tube(hall,i===3?'!#6afaff':white,[-1,6+i*.65,-3],[-1,6.08+i*.65,-3],2.98-i*.09,2.98-i*.09,40)
    text(hall,'07',-1,7.01,.02,4,1.18,'#65ffff')
  }
  text(hall,night?'RESCUE   /   07':'CEDAR   •   FIRE',0,night?4.55:4.34,night?1.32:.39,7.73,.83,night?'#a5ffff':'#ffedc8')
  const van=group(hall,-2.36,0,.32)
  box(van,dark,0,.56,-1,2.52,.55,4.9,.13)
  box(van,night?'#1ba3c9':red,0,1.57,-1,2.58,2.1,4.92,night?.59:.15)
  box(van,glass,0,2.1,1.41,2.32,.87,.19,.09)
  box(van,white,0,2.11,1.54,.071,.89,.06)
  box(van,dark,0,1.09,1.48,1.22,.74,.14)
  for(let i=0;i<5;i++)box(van,white,0,.8+i*.134,1.56,1.12,.047,.05)
  for(const s of [-1,1]){
    box(van,'!#fffcac',s*.94,1.16,1.48,.48,.26,.1,.045)
    box(van,s>0?'!#ff3434':'!#47edff',s*.63,2.73,.87,.72,.22,.29,.08)
    tube(van,dark,[s*.94,.52,.54],[s*1.34,.52,.54],.49)
  }

  const actors:T.Group[]=[]
  function crew(x:number,z:number,scale:number,turn:number){
    const p=group(root,x,0,z);actors.push(p);p.rotation.y=turn;p.scale.setScalar(scale)
    const coat=choose('#eda028','#eb4033','#ecefff'),stripe=choose('#fff6ad','#ffcb2e','!#41f6ff')
    const skin=choose('#bf724d','#ae6246','#202339')
    const shoulder=hero?.31:.246
    for(const s of [-1,1]){
      const dx=s*.145,dz=.092*s
      tube(p,dark,[dx,.16,dz],[s*.115,.86,0],.121,.146)
      tube(p,stripe,[dx,.28,dz*.8],[dx,.35,dz*.72],.126)
      box(p,dark,dx,.135,dz+.061,.27,.24,.46,.095)
      if(night)ball(p,coat,dx,.51,dz*.5+.128,.124,.17,.11)
      const elbow=[s*(shoulder+.115),1.01,.056],hand=[s*(shoulder+.035),.89,.29]
      tube(p,coat,[s*shoulder,1.3,0],elbow,.143,.114)
      ball(p,night?dark:coat,...elbow as [number,number,number],.116)
      tube(p,coat,elbow,hand,.117,.094)
      tube(p,stripe,elbow,[s*(shoulder+.085),.965,.15],.122)
      ball(p,dark,...hand as [number,number,number],.109,.128,.116)
      ball(p,coat,s*shoulder,1.29,0,.148,.156,.157)
    }
    tube(p,coat,[0,.76,0],[0,1.36,0],.297,shoulder+.041)
    for(const [y,c] of [[.816,stripe],[.93,dark],[1.194,stripe]] as const)
      tube(p,c,[0,y,0],[0,y+.062,0],.31+(y-.76)*(shoulder-.25),.31+(y-.76)*(shoulder-.25))
    box(p,dark,0,1.08,shoulder+.054,.039,.59,.04)
    box(p,gold,.15,1.31,shoulder+.036,.105,.124,.05,.02)
    tube(p,dark,[0,1.32,0],[0,1.5,0],.226)
    for(const s of [-1,1])tube(p,night?white:gold,[s*.13,.86,-.34],[s*.13,1.51,-.34],.108)
    if(hero){
      for(const s of [-1,1])box(p,stripe,.197*s,1.235,.29,.047,.365,.063).rotation.z=-s*.19
      box(p,dark,-.214,1.25,.32,.114,.183,.068)
      tube(p,dark,[-.24,1.3,.32],[-.24,1.5,.32],.012)
    }
    if(alpine){
      for(const s of [-1,1])box(p,'#713b28',.23*s,.84,.217,.164,.18,.077)
      tube(p,'#973024',[0,1.36,0],[0,1.48,0],.28)
    }
    const head=group(p,0,1.68,0)
    head.scale.setScalar(choose(1.25,1.05,1.09))
    ball(head,skin,0,0,.03,.224,.254,.228)
    if(!night){
      for(const s of [-1,1]){
        ball(head,dark,s*.085,.008,.237,.026,.038,.018)
        box(head,dark,s*.09,.066,.232,.091,.022,.025).rotation.z=s*.15
      }
      ball(head,skin,0,-.04,.254,.042,.043,.034)
      ball(head,'#513135',0,-.11,.234,.054,.013,.016)
      ball(head,red,0,.13,0,.284,.213,.29)
      tube(head,hero?dark:red,[0,.075,-.03],[0,.112,-.03],.346,.332)
      box(head,gold,0,.224,.264,.135,.156,.044,.021)
      box(head,dark,0,.223,.29,.066,.085,.01)
      for(const s of [-1,1])ball(head,red,s*.22,-.01,-.073,.061,.132,.16)
    }else{
      ball(head,coat,0,.02,0,.284,.305,.27)
      ball(head,glass,0,0,.117,.282,.202,.216)
      box(head,stripe,0,.034,.327,.336,.043,.032,.016)
      for(const s of [-1,1])tube(head,stripe,[s*.263,0,0],[s*.299,0,0],.112)
    }
  }
  crew(-2.03,5.94,1.12,.72)
  crew(4.12,-2.72,1.04,-.83)
  for(const x of [-7.88,5.76]){
    const z=x<0?1.8:-3.13
    tube(root,dark,[x,0,z],[x,4.2,z],.087,.056)
    if(night){
      box(root,'!#fa4cce',x,3.3,z,.135,1.86,.29)
      box(root,'!#27f4ff',x+.23,3.7,z,.115,1.05,.17)
    }else{
      tube(root,dark,[x,4.2,z],[x+.45,4.2,z],.059)
      ball(root,'!#ffe399',x+.45,3.94,z,.156,.242,.156)
      tube(root,dark,[x+.45,4.08,z],[x+.45,4.28,z],.292,.049)
    }
  }
  const hydrant=group(root,4.21,0,5.44)
  tube(hydrant,red,[0,0,0],[0,.82,0],.164)
  tube(hydrant,dark,[0,.06,0],[0,.17,0],.237)
  tube(hydrant,red,[-.25,.5,0],[.25,.5,0],.117)
  tube(hydrant,gold,[0,.69,0],[0,.79,0],.221)
  ball(hydrant,red,0,.78,0,.188,.144,.188)
  // Ink the edges of hard surfaces and use expanded back faces for curved silhouettes.
  if(hero){
    const lines=new T.LineBasicMaterial({color:'#11122d'})
    const border=new T.MeshBasicMaterial({side:T.BackSide,color:'#11122d'})
    const edges=new T.EdgesGeometry(cube)
    const parts:T.Mesh[]=[]
    root.traverse(o=>{if(o instanceof T.Mesh&&o.castShadow)parts.push(o)})
    for(const a of parts){
      if(a.geometry===cube)a.add(new T.LineSegments(edges,lines))
      else{
        const shell=new T.Mesh(a.geometry,border)
        shell.scale.setScalar(1.041);a.add(shell)
      }
    }
  }
  const fire=group(scene,.49,.045,2.33)
  const light=new T.PointLight(0xff5814,52,7)
  light.position.set(.49,1.26,2.4);scene.add(light)
  if(night){
    for(const x of [-7,-2,6]){
      const lamp=new T.PointLight(x===-7?0xff369e:0x33eaff,38,9)
      lamp.position.set(x,3,-1);scene.add(lamp)
    }
  }
  const tongues:T.Mesh[]=[]
  for(let j=0;j<20;j++){
    const a=j*2.4,f=j/20
    const g=new T.CylinderGeometry(.004,choose(.48,.46,.38),1,alpine?6:10,8)
    const pos=g.attributes.position
    for(let i=0;i<pos.count;i++){
      const y=pos.getY(i)+.5
      const curve=night?.22*Math.sin(y*9+j)*y:.11*Math.sin(7*y+j)*y
      pos.setX(i,pos.getX(i)+y*y*(hero?.53:.24)+curve)
      if(alpine)pos.setZ(i,pos.getZ(i)*(1+.36*Math.sin(pi*y)))
    }
    const m=mesh(fire,g,(night?['!#fe1765','!#ff4333','!#ff9248','!#fffbbb']:['!#ff3e09','!#ff7017','!#ffb019','!#fff59c'])[j%4],Math.cos(a)*(.28+.82*f),0,Math.sin(a)*f*.73)
    tongues.push(m)
  }
  const smoke=Array.from({length:30},()=>{
    const m=new T.Mesh(orb,new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{opacity:{value:0},tint:{value:new T.Color(choose('#53434a','#382040','#8272a5'))}},
      vertexShader:`varying float rim;void main(){
        rim=normalize(normalMatrix*normal).z;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`varying float rim;uniform float opacity;uniform vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,opacity*smoothstep(0.,.96,rim));
        #include <colorspace_fragment>
      }`
    }))
    fire.add(m)
    return m
  })
  const sparks=Array.from({length:29},()=>ball(fire,'!#ffcf55',0,0,0,.035))
  const mount=group(scene,0,0,0)
  const nozzle=group(mount,.079,-.168,-.198)
  const nozzleColor=choose('#db4224','#d93028','#d7eeff')
  tube(nozzle,nozzleColor,[.44,-.36,-.22],[.298,-.185,-.88],.116,.084)
  for(let i=0;i<6;i++){
    const z=.53+i*.061
    tube(nozzle,[dark,gold,dark,night?'!#22eeff':white,dark,gold][i],[.31+.21*(.82-z),-.196-.26*(.82-z),-z],[.298+.21*(.82-z),-.18-.26*(.82-z),-z-.055],i===1?.127:.104)
  }
  for(let i=0;i<4;i++)ball(nozzle,dark,.29,-.296+i*.012,-.422-i*.038,.08,.082,.033)
  if(night){
    box(nozzle,'#e2ffff',.35,-.2,-.57,.32,.17,.41,.053)
    box(nozzle,dark,.35,-.102,-.554,.235,.04,.284,.02)
    for(let i=0;i<4;i++)box(nozzle,'!#42efff',.35,-.08,-.645+i*.054,.14,.01,.022)
  }
  if(!night)for(const sign of [-1,1]){
    const x=.346+.123*sign
    tube(nozzle,dark,[x,-.244,-.62],[x,-.098,-.6],.022)
  }
  if(!night)tube(nozzle,dark,[.223,-.098,-.6],[.469,-.098,-.6],.034)
  tube(nozzle,choose('#c68d39','#de3630','#485d87'),[.108,-.49,-.27],[.266,-.326,-.43],.121,.086)
  ball(nozzle,dark,.263,-.328,-.427,.109,.093,.12)
  if(alpine){
    for(let j=0;j<6;j++)tube(nozzle,'#cb8e42',[.354+j*.008,-.246-j*.01,-.492+j*.038],[.361+j*.008,-.254-j*.01,-.463+j*.038],.111)
  }
  mount.traverse(m=>{m.castShadow=false;m.receiveShadow=false})
  const jet=water(scene),start=new V(),end=new V()
  const arc=Array.from({length:21},()=>new V())
  function frame(cam:T.PerspectiveCamera,t:number,on:boolean){
    mount.position.copy(cam.position);mount.quaternion.copy(cam.quaternion)
    start.set(.377,-.353,-1.078).applyQuaternion(cam.quaternion).add(cam.position)
    end.copy(fire.position).y=1.07
    arc.forEach((p,i)=>{p.lerpVectors(start,end,i/20);p.y+=.64*Math.sin(i*pi/20)})
    jet(start,end,t,on,true,6,arc)
    actors.forEach((p,i)=>p.rotation.z=.018*Math.sin(t*2.3+i))
    tongues.forEach((m,j)=>{
      const h=(choose(2.21,2.65,2.42)-j*.075)*(.91+.18*Math.sin(t*5+j*2))
      m.position.y=h*.5;m.scale.y=h
      m.rotation.z=Math.sin(t*4+j)*.115+choose(.13,-.11,0)
    })
    smoke.forEach((m,i)=>{
      const f=(t*.21+i/30)%1,a=i*2.4
      m.position.set(f*f*2.21+Math.cos(a)*(.33+f*.56),1.33+f*5.3,-.47+Math.sin(a)*.37)
      m.scale.setScalar(.34+f*.87);
      m.material.uniforms.opacity.value=.32*Math.sin(pi*Math.pow(f,.78))
    })
    sparks.forEach((m,i)=>{
      const f=(i/29+t*.5)%1
      m.position.set(Math.sin(i*17)*1.35+f*f,.58+3.1*f,Math.cos(i*11))
      m.scale.set(.031,.091,.028).multiplyScalar(1-f)
    })
    light.intensity=51+7*Math.sin(t*16)
  }
  return {scene,frame}
}
