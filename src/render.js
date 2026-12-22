import {snowfall} from './snow'
import * as T from 'three'
import {airspace} from './flight'
import {garden,walk} from './garden'
import {makeKit} from './kit'
import {terrain} from './terrain'
import {buildings} from './buildings'
import {axis} from './axis'
import {sports} from './sports'

export function campus(canvas,compact=false) {
  const gl=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
  const scene=new T.Scene(), aerial=new T.OrthographicCamera(-1,1,1,-1,1,1160)
  const eye=new T.PerspectiveCamera(48,1,.25,920)
  const twilight={value:0},space=airspace(),grove=garden(scene,twilight),kit=makeKit(scene,twilight,grove,space)
  terrain(scene,kit,twilight); buildings(kit); axis(kit); sports(kit); kit.bake()
  walk(grove)
  const bloom=grove.finish()
  const lights=[]
  for(const x of [3.1,35.1])for(const z of [-55,-32,-11,10,31,52,68])lights.push([x,.095,z,6.34])
  for(const x of [-107.6,107.6])for(let j=-6;j<6;j++)lights.push([x,.115,16.85*j,6.3])
  for(const x of [7,32])for(const z of [104,119,131,137])lights.push([x,.21,z,8])
  for(const x of [12.5,25.5])for(const z of [44,-4,7,-12])lights.push([x,2.455,z,9.1])
  const lit=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{level:twilight},
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv; uniform float level;
      void main(){float f=max(0.,1.-2.*length(vUv-.5));
        gl_FragColor=vec4(.93,.48,.105,level*f*f*.64);
        #include <colorspace_fragment>
      }`
  }),lights.length)
  lights.forEach(([x,y,z,w],i)=>lit.setMatrixAt(i,new T.Matrix4().makeRotationX(-Math.PI/2).scale(new T.Vector3(w,w,1)).setPosition(x,y,z)))
  scene.add(lit)
  const hemi=new T.HemisphereLight(), sun=new T.DirectionalLight(),bounce=new T.DirectionalLight()
  sun.target.position.set(-55,0,24)
  bounce.position.set(300,200,-250)
  gl.shadowMap.enabled=true; gl.shadowMap.type=T.PCFSoftShadowMap
  gl.shadowMap.autoUpdate=false
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-261,right:261,top:233,bottom:-233,near:10,far:1300})
  sun.shadow.camera.updateProjectionMatrix()
  const shadowSize=Math.min(gl.capabilities.maxTextureSize,compact?2048:4096)
  sun.shadow.mapSize.set(shadowSize,shadowSize)
  sun.shadow.bias=-.000049*(4096/shadowSize)
  sun.shadow.normalBias=compact?.204:.121
  scene.add(hemi,sun,sun.target,bounce)
  // Static sun map is refreshed only when the lighting changes.
  const times=[
    ['#fff1d9',2.86,'#d1e4ff','#eac6cb',1.65,'#bde6ff',.37,[-312,479,270],0,'#a4d9df','#fff6db','#aedad9'],
    ['#ffad73',2.04,'#efcbe8','#bb95bd',1.03,'#979fe2',.36,[-531,97,110],.78,'#958abf','#ffc6ab','#b78eae'],
    ['#9cbfff',1.14,'#98b9ff','#8783ca',1.12,'#b193ed',.31,[317,420,-230],1.38,'#162953','#637ca3','#244e70']
  ]
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth,samples:compact?2:4,colorSpace:T.SRGBColorSpace})
  const snow=snowfall(gl,scene,depth)
  const post=new T.Scene(), flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const U={season:{value:0},bearing:{value:new T.Vector3()},look:{value:0},angle:{value:new T.Vector3()},map:{value:target.texture},depth:{value:depth},size:{value:new T.Vector2()},altitude:{value:1},
    night:twilight,sky:{value:new T.Color()},mist:{value:new T.Color()},water:{value:new T.Color()},
    radius:{value:1},pivot:{value:new T.Vector2()},zoom:{value:1},shadow:{value:new T.Vector2()},intensity:{value:1}}
  const mat=new T.ShaderMaterial({
    defines:{AO_TAPS:compact?6:10},uniforms:U,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    uniform sampler2D map,depth;
    uniform vec2 size,pivot,shadow;
    uniform vec3 sky,mist,water,angle,bearing;
    uniform float look,season;
    uniform float altitude,radius,zoom,night,intensity;
    varying vec2 vUv;
    float rnd(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    vec3 clouds(vec3 skyColor,vec2 uv) {
      vec2 screen=(uv-.5)*vec2(size.x/size.y,1.)*2.*bearing.z;
      float delta=cos(bearing.y)-sin(bearing.y)*screen.y;
      float phi=bearing.x+atan(screen.x,delta);
      float elev=asin(clamp((sin(bearing.y)+cos(bearing.y)*screen.y)/length(vec3(screen,1.)),-1.,1.));
      vec2 local=vec2(phi,elev);
      vec3 color=skyColor;
      if(night>.6 && night<1.){
        // Layered rose streaks at a fixed altitude, anchored to the horizon.
        float h=elev+.029*sin(phi*5.)+.014*sin(phi*13.+elev*8.);
        float tint=sin(27.*h+2.*sin(phi*3.))+sin(48.*h+2.5*sin(phi*5.))*.39;
        tint+=.27*sin(85.*h+4.*sin(phi*8.+5.*h))+.14*sin(144.*h+2.*cos(phi*19.));
        vec3 base=mix(vec3(.97,.53,.32),vec3(.46,.28,.52),smoothstep(-.05,.37,elev));
        base=mix(base,vec3(.088,.123,.32),smoothstep(.26,.88,elev));
        return mix(base,vec3(1.,.32,.32),smoothstep(-.4,1.28,tint)*.68*exp(-13.*pow(abs(h-.38),2.)));
      }
      // Angular cloud banks use a fixed horizon, even while looking straight up.
      float alt=max(elev,0.);
      if(night>1.)return mix(mist,sky,smoothstep(-.1,.42,alt));
      vec3 blue=mix(vec3(.12,.47,.87),vec3(.042,.25,.67),smoothstep(.28,1.17,alt));
      if(season>2.5)blue=mix(blue,vec3(.52,.65,.82),.44);
      color=mix(mix(vec3(.86,.95,.97),mist,.23),blue,smoothstep(-.08,.52,alt));
      for(int i=0;i<2;i++){
        float t=float(i);
        vec2 p=local*vec2(1.,1.1+.63*t);
        p.x+=.57*t;
        float sector=floor((p.x+3.14159)*.95493);
        float g=.5+.5*sin(4.7*sector+1.+t);
        p.x=mod(p.x+3.14159,1.04719755)-.523599;
        p.y-=.07+.13*g+.22*t;
        p.y*=season>.5&&season<1.5 ? .78 : 1.25;
        p.x*=1.08-.26*g;
        vec2 wobble=vec2(sin(p.y*54.+g*73.)+sin(p.y*127.+p.x*89.)*.42,
          sin(p.x*54.+p.y*23.)+sin(p.x*141.-p.y*59.)*.45);
        p+=wobble*.006;
        float top=.088+.14*g;
        float d=min(length(p-vec2(-.06,top))-.136,length(p-vec2(.08,top*.7))-.112);
        d=min(d,length(p-vec2(-.17,.072))-.113);
        d=min(d,length(p-vec2(.189,.064))-.083);
        d=min(d,length((p-vec2(-.02,.041))*vec2(.4,1.8))-.134);
        float mask=(1.-smoothstep(-.005,.005,d))*smoothstep(-.024,.033,p.y);
        float sunlit=smoothstep(.027,.196,p.y-p.x*.27+.022*wobble.y);
        float rim=(1.-smoothstep(.0,.029,abs(d)))*smoothstep(.01,.17,p.y);
        vec3 cloudCol=mix(vec3(.55,.746,.91),vec3(1.,.996,.938),clamp(sunlit+rim*.7,0.,1.));
        color=mix(color,cloudCol,mask*(.98-.21*t));
      }
      if(season>2.5)color=mix(color,vec3(.56,.68,.82),.44);
      return color;
    }
    // Opposite samples cancel planar slopes. Radius is measured in world units,
    // then limited in screen space so that the close-ups keep fine detail.
    float distanceToCamera(vec2 uv){
      float d=texture2D(depth,uv).x;
      return look>.5 ? 230./(920.-d*919.75) : d*1159.;
    }
    float ao(float z,vec2 uv,float noise){
      float occ=0.;
      float scale=min(2.72,radius*23.);
      vec2 d=vec2(cos(noise*6.283),sin(noise*6.283));
      for(int i=0;i<AO_TAPS;i++){
        float u=(float(i)+.75)/float(AO_TAPS);
        float r=(.123+.877*u*u)*scale;
        vec2 dd=d*max(1.35,r/radius)/size;
        vec2 v=z-vec2(distanceToCamera(uv+dd),distanceToCamera(uv-dd));
        vec2 a=(v-.039)*inversesqrt(v*v+vec2(r*r));
        vec2 fall=1.-smoothstep(vec2(2.9*scale),vec2(8.7*scale),abs(v));
        occ+=max(0.,dot(a,fall));
        d=mat2(-.737,.676,-.676,-.737)*d;
      }
      return 1.-min(.47,occ*.47/float(AO_TAPS));
    }
    void main(){
      vec2 uv=vUv;
      float z=texture2D(depth,uv).x,noise=rnd(gl_FragCoord.xy);
      vec4 col=texture2D(map,uv);
      vec2 p=vec2(uv.x*1.16,uv.y);
      vec3 bg=mix(water,sky,smoothstep(.0,1.,uv.y));
      bg=mix(bg,mist,.78*exp(-1.69*dot(p-vec2(.34,.57),p-vec2(.34,.57))));
      vec2 shade=(uv-shadow)/max(.001,zoom)*vec2(size.x/size.y,1.);
      // Project a very soft, rounded rectangular shadow below the island.
      vec2 q=shade*390.;
      q.y/=max(.22,angle.z);
      vec2 plane=vec2(q.x*angle.y-q.y*angle.x, -q.x*angle.x-q.y*angle.y);
      vec2 edge=abs(plane)-vec2(162.,144.);
      float sd=length(max(edge,0.))+min(max(edge.x,edge.y),0.)-30.;
      bg*=1.-intensity*.34*(1.-smoothstep(-29.,49.,sd));
      if(look>.5 && col.a<1.) {
        bg=mix(mist,sky,smoothstep(.12,.98,uv.y));
        vec3 zenith=mix(vec3(.155,.555,.86),vec3(.037,.055,.23),smoothstep(.1,1.,night));
        bg=mix(bg,zenith,smoothstep(.21,1.2,uv.y)*.61);
        if(night>.1&&night<1.)bg=mix(bg,vec3(.95,.38,.34),uv.y*.57);
        bg=clouds(bg,uv);
      }
      if(night>1. && season<2.5){
        vec2 st=uv*vec2(size.x/size.y,1.)*41.;
        float r=rnd(floor(st));
        vec2 star=fract(st)-vec2(.3+.4*rnd(floor(st)+2.),.25+.5*rnd(floor(st)+7.));
        bg+=smoothstep(.86,1.,r)*(1.-smoothstep(.01,.068,length(star)))*.68;
      }
      vec3 object=col.rgb;
      if(z<.999999){
        float factor=ao(distanceToCamera(uv),uv,noise);
        object*=vec3(factor*factor*.37+factor*.63,factor,.91*factor+.09);
        float haze=look>.5 ? smoothstep(22.,185.,distanceToCamera(uv))*.5 : smoothstep(.34,1.,uv.y)*.09;
        object=mix(object,sky,haze*.68);
      }
      vec3 result=object+bg*(1.-col.a);
      gl_FragColor=vec4(result,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(noise-.5)*.012;
    }`
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
  const daylight=[
    ['#fff0d9','#acdedd','#fff2e6',405],
    ['#fff5df','#91d5e8','#fff7d8',535],
    ['#ffdeb1','#8fcadf','#ffe1b9',295],
    ['#f9ebde','#b8cfe1','#e4ebf4',223]
  ]
  let current=-1
  function light(i,season=0){
    if(season!==current){
      bloom(season);kit.season(season);current=season;U.season.value=season
      snow.season(season===3)
    }
    const [sc,si,hc,gc,hi,bc,bi,dir,t,sky,mist,water]=times[i]
    sun.color.set(sc);sun.intensity=si;sun.position.fromArray(dir).add(sun.target.position)
    hemi.color.set(hc);hemi.groundColor.set(gc);hemi.intensity=hi
    bounce.color.set(bc);bounce.intensity=bi
    twilight.value=t;lit.visible=t>0
    U.sky.value.set(sky);U.mist.value.set(mist);U.water.value.set(water)
    if(i===0){
      const [tint,air,horizon,height]=daylight[season]
      sun.color.set(tint);sun.position.y=height
      if(season===3){
        sun.intensity=1.86;hemi.intensity=2.1
        hemi.color.set('#d4e6ff');hemi.groundColor.set('#ced6e6')
      }
      U.sky.value.set(air);U.mist.value.set(horizon)
    }
    if(i===1&&season===3){
      // Snow reflects the last sky light even in the long shadow of the gym.
      hemi.color.set('#dbdeff');hemi.intensity=1.59
      bounce.color.set('#b6d5ff');bounce.intensity=.44
    }
    gl.shadowMap.needsUpdate=true
  }
  let W=1,H=1
  function resize(w,h,ratio) {
    W=Math.round(w*ratio);H=Math.round(h*ratio)
    gl.setSize(W,H,false)
    target.setSize(W,H)
    U.size.value.set(W,H)
  }
  const center=new T.Vector3()
  function draw({x,y,z,az,el,span},at,breeze=null){
    const cam=at?eye:aerial
    U.look.value=at?1:0
    U.angle.value.set(Math.sin(az), Math.cos(az), Math.sin(el))
    const height=span,width=span*W/H
    Object.assign(cam,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
    const r=570
    cam.position.set(x+r*Math.cos(el)*Math.sin(az),y+r*Math.sin(el),z+r*Math.cos(el)*Math.cos(az))
    cam.lookAt(x,y,z)
    if(at){
      const [u,v,f]=at.pos
      cam.position.set(u,v,f)
      cam.aspect=W/H
      cam.fov=at.fov
      U.bearing.value.set(at.yaw,at.pitch,Math.tan(at.fov*Math.PI/360))
      cam.lookAt(u+Math.cos(at.pitch)*Math.sin(at.yaw),v+Math.sin(at.pitch),f-Math.cos(at.pitch)*Math.cos(at.yaw))
    }
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
    grove.focus(cam,span)
    center.set(-52,-42,43).project(cam)
    U.shadow.value.set(.5+.5*center.x,.5+.5*center.y)
    U.zoom.value=390/span;U.radius.value=span/H
    U.intensity.value=at?0:Math.min(1,span/220)
    if(at)U.radius.value=33/H
    gl.setClearColor(0,0)
    gl.setRenderTarget(target)
    gl.render(scene,cam)
    const particles=current===3||breeze!==null
    gl.setRenderTarget(particles?snow.backdrop(cam,x,z,at?0:span,W,H,twilight.value):null)
    gl.render(post,flat)
    if(particles)snow.fall(breeze??0)
    else snow.release()
  }
  // Cache one north-up image for the map. Never render it per frame.
  function chart(out){
    const w=W,h=H
    resize(out.width,out.height,1)
    draw({x:-52,y:0,z:43,az:0,el:Math.PI/2-.00001,span:420},null)
    out.getContext('2d').drawImage(canvas,0,0)
    resize(w,h,1)
  }
  return {draw,light,resize,chart,space,fall:snow.fall}
}
