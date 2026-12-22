import * as T from 'three'

// A brief gust along the two rows of cherry trees. Positions are in campus
// coordinates, so a turn or a passing trunk correctly hides the petals.
export function petals(uniforms,seeds){
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([
    0,-1,0, -.62,-.16,.16, -.57,.59,.3, -.24,1,.23, 0,.84,.18, .35,1,.24, .64,.4,.28, .55,-.4,.14
  ],3))
  geometry.setIndex([0,1,4, 1,2,4, 2,3,4, 0,4,7, 4,6,7, 4,5,6])
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(seeds.slice(0,3*138),3))
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec3 seed;
      uniform float breeze;
      varying float alpha,tone;
      mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        float t=breeze+seed.y*3.8;
        float phase=seed.x*44.+seed.y*13.;
        float side=seed.z>.5?1.:-1.;
        float y=5.4-t*(.52+.24*seed.x)+.16*sin(3.1*t+phase);
        vec3 p=vec3(-77.5+seed.x*27.+.25*t+.52*sin(1.7*t+phase),y,
          side*(2.4+fract(seed.z*2.)*1.7-t*(.25+.5*seed.y))+.57*sin(t*1.9+phase));
        vec3 petal=position*(.026+.031*fract(phase));
        petal.yz=turn(2.1*t+phase)*petal.yz;
        petal.xy=turn(sin(t*2.2+phase)+phase)*petal.xy;
        petal.xz=turn(t*1.2+phase)*petal.xz;
        tone=fract(phase*.31)*.7+.3*abs(sin(t*2.1+phase));
        alpha=smoothstep(.12,.53,y)*(1.-smoothstep(6.4,8.,breeze))*smoothstep(.7,1.7,distance(cameraPosition,p));
        gl_Position=projectionMatrix*viewMatrix*vec4(p+petal,1.);
      }`,
    fragmentShader:`
      uniform sampler2D depthMap;
      uniform vec2 size;
      uniform float night;
      varying float alpha,tone;
      void main(){
        if(alpha<=.0||gl_FragCoord.z>texture2D(depthMap,gl_FragCoord.xy/size).x)discard;
        vec3 color=mix(vec3(.96,.27,.44),vec3(1.,.91,.86),tone);
        gl_FragColor=vec4(color*(1.-.34*night),alpha);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  return mesh
}
