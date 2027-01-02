import * as T from 'three'

// Shared across the sky and every flame batch, including newly spawned fires.
export const ink={value:false}

export const sunset=`
  varying vec3 ray;
  uniform bool ink,country;
  float hash(float n){return fract(sin(n*78.233)*43758.5453);}
  float noise(float x){
    float i=floor(x);
    return mix(hash(i),hash(i+1.),fract(x));
  }
  void main(){
    vec3 d=normalize(ray);
    float h=d.y;
    if(country){
      vec3 sky=mix(vec3(1.,.914,.72),vec3(.125,.55,.905),smoothstep(.025,.75,h));
      float sun=length(d-normalize(vec3(.31,.4,-1.)));
      sky+=vec3(.22,.08,.02)*.12/(sun+.07);
      if(sun<.064)sky=vec3(1.,.99,.82);
      gl_FragColor=vec4(sky,1.);
      return;
    }
    if(!ink){
      gl_FragColor=vec4(mix(vec3(.97,.62,.48),vec3(.048,.135,.31),smoothstep(-.08,.65,h)),1.);
      return;
    }
    float x=3.*d.x+1.7*d.z;
    float y=h+.016*noise(x*6.)+.012*noise(x*14.);
    vec3 sky=mix(vec3(1.,.64,.32),vec3(.95,.21,.22),smoothstep(.03,.34,y));
    sky=mix(sky,vec3(.14,.045,.28),smoothstep(.24,.63,y));
    sky=mix(sky,vec3(.022,.013,.1),smoothstep(.52,.94,y));
    float cloud=noise(x*4.+floor(y*42.)*.08)+.35*noise(y*82.)+.12*noise(y*310.+x*2.);
    if(cloud>1.04)sky=mix(sky,vec3(.23,.035,.2),.42);
    if(cloud>1.29)sky=mix(sky,vec3(.055,.02,.15),.55);
    if(length(d-normalize(vec3(-.37,.33,-1.)))<.082)sky=vec3(1.,.92,.5);
    for(int i=0;i<2;i++){
      float a=x*.63+float(i)*12.;
      float ridge=.095+.14*noise(a*4.)+.055*noise(a*13.)+.014*noise(a*60.)-.067*float(i);
      if(h<ridge)sky=i==0?vec3(.29,.07,.23):vec3(.092,.046,.16);
    }
    gl_FragColor=vec4(sky,1.);
  }`

// One full-screen pass. The HUD is HTML, so the ink never obscures text.
export function comic(renderer:T.WebGLRenderer){
  const target=new T.WebGLRenderTarget(1,1)
  const pass=new T.Scene(),eye=new T.Camera(),size=new T.Vector2()
  const pixel=new T.Vector2()
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{frame:{value:target.texture},pixel:{value:pixel}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D frame;
      uniform vec2 pixel;
      float edge(vec3 a,vec3 b){
        vec3 delta=abs(a-b);
        return max(delta.r,max(delta.g,delta.b));
      }
      void main(){
        vec3 c=texture2D(frame,v).rgb;
        vec2 p=pixel*max(1.,.00155/pixel.y);
        vec3 l=texture2D(frame,v-vec2(p.x,0.)).rgb;
        vec3 r=texture2D(frame,v+vec2(p.x,0.)).rgb;
        vec3 b=texture2D(frame,v-vec2(0.,p.y)).rgb;
        vec3 t=texture2D(frame,v+vec2(0.,p.y)).rgb;
        vec3 navy=vec3(.048,.052,.15);
        float outline=smoothstep(.105,.34,max(edge(l,r),edge(t,b)));
        float lum=dot(c,vec3(.24,.66,.10));
        float band=floor(7.*sqrt(lum)+.45)/7.;
        vec3 col=mix(sqrt(c),sqrt(c)*band/max(.1,sqrt(lum)),.47);
        col=mix(vec3(dot(col,vec3(.25,.6,.15))),col,1.22);
        col=mix(navy,col,smoothstep(.0,.17,lum)*.73+.27);
        col+=vec3(.036,.002,.075)*(1.-lum);
        float warm=smoothstep(.76,.97,c.r)*(1.-smoothstep(.08,.23,c.b));
        float spray=step(.76,c.b)*step(c.r,.19);
        col=mix(col,vec3(1.,c.g,.055+c.b*.65),warm*.8);
        if(spray>.5)col=vec3(.26,.93,1.);
        float protect=max(max(warm,spray),smoothstep(.24,.58,lum));
        col=mix(col,navy,outline*(1.-protect)*.89);
        gl_FragColor=vec4(col,1.);
      }`
  })
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
  plane.frustumCulled=false
  pass.add(plane)
  return (draw:()=>void)=>{
    if(!ink.value){draw();return}
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    pixel.set(1/size.x,1/size.y)
    renderer.setRenderTarget(target)
    try{draw()}finally{renderer.setRenderTarget(null)}
    renderer.render(pass,eye)
  }
}
