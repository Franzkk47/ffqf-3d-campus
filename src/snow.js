import {petals} from './petals'
import * as T from 'three'
import {track} from './sports'

// A continuous snow surface just above the painted lines. Roll its edge down
// to the kerb instead of leaving a vertical white wall around the oval.
function fieldBlanket(){
  const {x,z,L,radius}=track
  const positions=[],indices=[],steps=56,count=2*(steps+1)
  for(const [r,y] of [[radius-.52,.298],[radius-.19,.278],[radius+.04,.217],[radius+.17,.092]]){
    const base=positions.length/3
    for(const side of [1,-1])for(let j=0;j<=steps;j++){
      const a=j*Math.PI/steps
      positions.push(x+side*r*Math.cos(a),y,z+side*(L+r*Math.sin(a)))
    }
    for(let j=0;j<count;j++){
      const i=base+j,k=base+(j+1)%count
      if(!base)indices.push(count*4,k,i)
      else indices.push(i-count,k-count,i,k-count,k,i)
    }
  }
  positions.push(x,.298,z)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const sheet=new T.Mesh(geo,new T.MeshLambertMaterial())
  sheet.receiveShadow=true
  return sheet
}

// One vertical depth pass for the entire winter. Both flakes and dusting
// consult the same skyline, so a gallery under a roof stays dry.
const skyline=`
  uniform sampler2D snowDepth;
  float roofHeight(vec2 p){
    vec2 uv=(p-vec2(-52.,43.))*vec2(1.,-1.)/420.+.5;
    return 59.-80.*texture2D(snowDepth,uv).x;
  }`
const dust=`
  uniform bool winter;
  float drift(vec2 p){
    vec2 f=fract(p), i=floor(p);
    f=f*f*(3.-2.*f);
    vec4 a=fract((i.x+vec4(0,1,0,1))*.1031);
    vec4 b=fract((i.y+vec4(0,0,1,1))*.0973);
    vec4 q=a*(b+33.33)+b*(a+19.19);
    vec4 h=fract((a+q)*(b+q)*2.);
    return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);
  }
  // Broad wind-scoured ripples, small clumps and fine grains. All three
  // scales stay fixed to the snow as the viewer moves. Filter subpixel detail.
  vec3 powder(vec2 p,float pixel,float radius){
    vec2 wind=mat2(.93,-.37,.37,.93)*p;
    wind+=vec2(3.7,2.9)*drift(p*.13);
    float bank=.57*drift(wind*vec2(.092,.23))+.43*drift(p*.47);
    float ripple=drift(wind*vec2(.56,2.3)+bank*1.4);
    float detail=1.-smoothstep(.08,.52,pixel);
    float grain=drift(p*32.)-.5;
    float glints=smoothstep(.36,.5,grain);
    vec3 color=mix(vec3(.68,.79,.958),vec3(1.,.983,.963),
      .13+.72*bank+.15*ripple*detail);
    color+=.11*(ripple-.5)*detail+(.13*grain+.2*glints)*(1.-smoothstep(.012,.062,pixel));
    if(radius>=0.){
      // Slightly cooler, compacted snow traces the running lanes.
      float trackBand=smoothstep(36.15,36.85,radius+.32*(bank-.5));
      float lane=fract((radius-36.5)/1.22+.5)-.5;
      float ridge=exp(-lane*lane*39.)*(1.-smoothstep(.14,.85,pixel));
      float lip=exp(-pow(abs(radius-36.5)*1.65,2.));
      color-=vec3(.148,.096,.03)*(trackBand*(.77+.24*bank+.39*ridge)+.73*lip);
    }
    return color;
  }
  float coverage(vec3 p,vec3 n){
    if(n.y<.42||p.y<-.1)return 0.;
    // On the ground let snow sift through the sparse tree crowns.
    // A low twig should not punch a square hole into the snow below it.
    float top=roofHeight(p.xz);
    bool avenue=p.y<.24&&abs(p.z)<5.4&&abs(p.x)<81.;
    if(p.y<top-.19 && !(avenue&&top<8.))return 0.;
    // Leave the reflecting pool, including its ripples, open.
    if(p.y<.31&&abs(p.x+11.)<6.69&&abs(p.z-65.65)<11.71)return 0.;
    float field=.59*drift(p.xz*.46)+.28*drift(p.xz*1.55)+.13*drift(p.xz*6.2);
    float amount=.42+.43*smoothstep(.25,.7,field);
    if(p.y<.26){
      float grass=1.-smoothstep(.018,.046,p.y);
      float edge=0.;
      if(p.x> -81.5 && p.x<2.5)edge=smoothstep(1.55,3.28,abs(p.z)+.82*(field-.5));
      if(p.x>35. && p.x<83.)edge=smoothstep(.84,2.,abs(p.z-1.)+.54*(field-.5));
      float settle=max(edge,grass);
      amount=.065+.69*smoothstep(.55,.77,field+.28*settle)+.16*settle;
    }
    return amount*smoothstep(.42,.88,n.y);
  }`

export function snowfall(gl,scene,depth){
  const sheet=fieldBlanket()
  sheet.visible=false;scene.add(sheet)
  const winter={value:false},snowDepth={value:null}
  const seen=new Set()
  scene.traverse(({material:m})=>{
    if(!m?.isMeshLambertMaterial||seen.has(m))return
    seen.add(m)
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+'-dust'
    m.onBeforeCompile=(shader,renderer)=>{
      compile.call(m,shader,renderer)
      Object.assign(shader.uniforms,{winter,snowDepth})
      shader.fragmentShader=skyline+dust+'\n'+shader.fragmentShader.replace('#include <lights_lambert_fragment>',`
        if(winter){
          mat3 toWorld=transpose(mat3(viewMatrix));
          vec3 p=cameraPosition-toWorld*vViewPosition;
          vec3 upNormal=toWorld*normal;
          float pixel=length(fwidth(p.xz));
          vec2 local=abs(p.xz-vec2(${track.x},${track.z}));
          float radius=length(vec2(local.x,max(0.,local.y-${track.L})));
          bool field=p.y>.0 && p.y<.33 && radius<${track.radius+.22};
          bool court=p.y<.3 && p.y>.11 && (p.x< -121. ||
            (abs(p.x+75.)<29.1 && abs(p.z-138.)<16.1));
          bool roof=p.y>3.3 && p.y>roofHeight(p.xz)-1.05;
          if(field||court||(roof && upNormal.y>.48)){
            float cover=field||court?1.:smoothstep(.48,.76,upNormal.y);
            diffuseColor.rgb=mix(diffuseColor.rgb,powder(p.xz,pixel,field?radius:-1.),cover);
          }else{
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.914,1.),coverage(p,upNormal));
          }
        }
        #include <lights_lambert_fragment>`)
    }
  })
  function capture(){
    const top=new T.OrthographicCamera(-210,210,210,-210,1,81)
    top.position.set(-52,60,43);top.up.set(0,0,-1);top.lookAt(-52,0,43)
    const size=1536
    snowDepth.value=new T.DepthTexture(size,size,T.UnsignedIntType)
    const map=new T.WebGLRenderTarget(size,size,{depthTexture:snowDepth.value})
    const material=new T.MeshDepthMaterial({colorWrite:false,side:T.DoubleSide})
    const previous=gl.getRenderTarget()
    scene.overrideMaterial=material
    gl.setRenderTarget(map);gl.render(scene,top);gl.setRenderTarget(previous)
    scene.overrideMaterial=null
    material.dispose()
  }

  // Seed once; falling, wind and wrapping are evaluated in world coordinates.
  const geo=new T.BufferGeometry(),seeds=new Float32Array(5600*3)
  let seed=267
  for(let i=0;i<seeds.length;i++)seeds[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  geo.setAttribute('position',new T.BufferAttribute(seeds,3))
  const uniforms={breeze:{value:0},snowDepth,depthMap:{value:depth},clock:{value:0},size:{value:new T.Vector2()},
    anchor:{value:new T.Vector3()},span:{value:0},night:{value:0}}
  const flakes=new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,uniforms,
    vertexShader:skyline+`
      uniform float clock,span;
      uniform vec2 size;
      uniform vec3 anchor;
      varying float opacity;
      void main(){
        float r=fract(dot(position,vec3(33.3,76.1,28.6)));
        float phase=r*6.283+position.x*31.;
        float side=span>0.?max(50.,span*1.32)*max(1.,size.x/size.y):44.;
        vec3 extent=vec3(side,span>0.?57.:40.,side);
        vec3 wind=vec3(.31*clock+.36*sin(clock*1.13+phase),
          -(.82+r*.84)*clock,.18*clock+.25*cos(clock*.83+phase));
        vec3 delta=mod(position*extent+wind-anchor+.5*extent,extent)-.5*extent;
        vec3 p=anchor+delta;
        vec4 mv=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float dist=span>0.?0.:length(delta);
        float reach=span>0.?1.:smoothstep(.6,2.,dist)*(1.-smoothstep(15.,22.,dist));
        opacity=reach*(span>0.?.21+.37*r:.6+.39*r)*smoothstep(.0,.45,p.y-roofHeight(p.xz));
        float px=span>0.?1.35+1.15*r:clamp((.024+.048*r)*820.*projectionMatrix[1][1]/max(1.,-mv.z),1.8,9.);
        gl_PointSize=px*clamp(size.y/820.,.83,1.65);
      }`,
    fragmentShader:`
      uniform sampler2D depthMap;
      uniform vec2 size;
      uniform float night;
      varying float opacity;
      void main(){
        if(opacity<=.0||gl_FragCoord.z>texture2D(depthMap,gl_FragCoord.xy/size).x)discard;
        float a=1.-smoothstep(.1,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(mix(vec3(.98,1.,1.),vec3(.63,.8,1.),night*.44),a*opacity);
        #include <colorspace_fragment>
      }`
  }))
  flakes.frustumCulled=false

  // Cache the composited view while still. Idle snowfall only draws a quad
  // and one point batch, without repeating the campus or ambient occlusion.
  const overlay=new T.Scene()
  const copy=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthTest:false,depthWrite:false,uniforms:{still:{value:null}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 vUv;uniform sampler2D still;
      void main(){gl_FragColor=texture2D(still,vUv);
        #include <colorspace_fragment>
      }`
  }))
  const drift=petals(uniforms,seeds)
  copy.frustumCulled=false;overlay.add(copy,flakes,drift)
  let camera,cache
  function release(){
    if(!cache)return
    cache.dispose();cache=null;camera=null
    copy.material.uniforms.still.value=null
  }
  function season(active){
    winter.value=sheet.visible=active
    if(active&&!snowDepth.value)capture()
    if(!active)release()
  }
  function backdrop(cam,x,z,span,w,h,night){
    flakes.visible=winter.value;drift.visible=!winter.value
    camera=cam
    if(span)uniforms.anchor.value.set(x,21,z)
    else uniforms.anchor.value.copy(cam.position)
    uniforms.span.value=span;uniforms.night.value=night
    uniforms.size.value.set(w,h)
    if(!cache)cache=new T.WebGLRenderTarget(w,h,{depthBuffer:false,colorSpace:T.SRGBColorSpace})
    cache.setSize(w,h)
    copy.material.uniforms.still.value=cache.texture
    return cache
  }
  function fall(seconds=0){
    uniforms.breeze.value=seconds
    if(!camera)return
    uniforms.clock.value=performance.now()*.001
    gl.setRenderTarget(null);gl.render(overlay,camera)
  }
  return {season,backdrop,fall,release}
}
