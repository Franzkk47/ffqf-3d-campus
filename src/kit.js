import * as T from 'three'

export const colors = {
  wall:'#edbc8a',light:'#ffe1ad',roof:'#65738b',metal:'#435674',glass:'#476480',
  pave:'#f7dfbe',grass:'#a9ce91',accent:'#ef7956'
}
export function makeKit(scene, dark, grove, space) {
  let seed=32319
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const C=colors, batches=new Map(), geo=new Map(), palette=new Map()
  const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),E=new T.Euler()
  const up=new T.Vector3(0,1,0), diff=new T.Vector3()
  const vert=[],shade=[], face=[]
  const seasons=[]
  const windows=new Set([C.glass,'#89b3bb','#6796a3','#587a90','#63849b','#486878','#66949b'])
  const turf=new Set([C.grass,'#c0d28c','#78bf98','#a9ce64','#d3df79','#abcF73','#79c17b','#77aa61','#ef8760','#ffae68','#c86552'])
  function seasonal(mesh,entries) {
    const bases=entries.map(([i,c])=>[i,color(c)])
    seasons.push(s=>{
      const target=mesh.instanceColor||mesh.geometry.attributes.color
      const tint=new T.Color(['#91d865','#66b872','#d3ad55','#bfb691'][s])
      for(const [i,c] of bases){
        const t=c.clone()
        if(c.r>c.g*1.3)t.copy(tint).multiplyScalar(.68+c.g*.55)
        else t.lerp(tint,[.35,.55,.57,.68][s])
        target.setXYZ(i,t.r,t.g,t.b)
      }
      target.needsUpdate=true
    })
  }
  const turfFaces=[]
  const material=new T.MeshLambertMaterial()
  // 让玻璃在日落时逐渐透出暖色。每扇窗的亮度固定，拖动相机时不会闪烁。
  material.onBeforeCompile = shader=>{
    shader.uniforms.twilight=dark
    shader.vertexShader='attribute float lamp; attribute float glass; varying float vGlass; varying float vLamp; varying float vHigh; varying vec3 vCampus;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vLamp=lamp; vGlass=glass;
      #ifdef USE_INSTANCING
        vHigh=position.y + .5; vCampus=(instanceMatrix*vec4(position,1.)).xyz;
      #else
        vHigh=0.6; vCampus=position;
      #endif
      #include <project_vertex>`)
    shader.fragmentShader='uniform float twilight; varying float vGlass; varying float vLamp; varying float vHigh; varying vec3 vCampus;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight *= .936 + .092*clamp(vHigh,0.,1.);
      // Fine, staggered masonry fades into a flat colour at model scale.
      vec3 n=normalize(cross(dFdx(vCampus),dFdy(vCampus)));
      vec2 tile=vec2(dot(vCampus.xz,abs(n.zx)),vCampus.y)*vec2(2.65,7.0);
      float fade=1.-smoothstep(.16,1.,length(fwidth(tile)));
      if (fade>0. && abs(n.y)<.05 && diffuseColor.r>diffuseColor.b*1.48) {
        tile.x+=.5*mod(floor(tile.y),2.);
        vec2 edges=abs(fract(tile)-.5);
        float grain=fract(dot(floor(tile),vec2(.3517,.4579)));
        float grout=smoothstep(.395,.51,max(edges.x,edges.y));
        outgoingLight*=1.+fade*((grain-.5)*.075-grout*.091);
      }
      // Matte tiles and a darker perimeter along the galleries. Only use
      // the gallery deck colour, so outdoor paving and roofs stay distinct.
      if(n.y>.99 && abs(diffuseColor.r-.418)<.003 && abs(diffuseColor.g-.205)<.004){
        vec2 uv=vCampus.xz/.6;
        vec2 px=max(fwidth(uv),vec2(.001));
        vec2 seam=abs(fract(uv+.5)-.5);
        float joint=1.-smoothstep(0.,1.,min(seam.x/px.x,seam.y/px.y));
        float tone=fract(dot(floor(uv),vec2(.379,.587)));
        float close=1.-smoothstep(.05,.34,length(px));
        outgoingLight*=1.+close*((tone-.5)*.057-.14*joint);
        float wall=abs(max(abs(vCampus.x),abs(vCampus.z))-93.675);
        outgoingLight*=.81+.19*smoothstep(3.34,4.04,wall);
      }
      // Shallow running-bond pavers on the campus paths. Fade out at a distance.
      if(n.y>.9 && vCampus.y>.03 && vCampus.y<.14 && diffuseColor.r>.64 && diffuseColor.g>.48 && diffuseColor.b<.55) {
        vec2 brick=vCampus.xz*vec2(3.2,6.4);
        float blend=1.-smoothstep(.16,1.,length(fwidth(brick)));
        brick.x+=.5*mod(floor(brick.y),2.);
        vec2 edge=abs(fract(brick)-.5);
        float grout=smoothstep(.408,.5,max(edge.x,edge.y));
        float variation=fract(dot(floor(brick),vec2(.3819,.2932)));
        outgoingLight*=1.+blend*(.094*(variation-.5)-.135*grout);
      }
      float shade=1.-smoothstep(.44,.94,length(outgoingLight)/max(.001,length(diffuseColor.rgb)));
      outgoingLight*=mix(vec3(1.024,1.,.96),vec3(.84,.93,1.13),shade);
      if(vGlass>.5 && abs(n.y)<.15){
        vec3 ray=normalize(cameraPosition-vCampus);
        float a=abs(dot(ray,n));
        float h=clamp(.48-.71*ray.y+.32*(vHigh-.5),.0,1.);
        vec3 reflection=mix(vec3(.042,.143,.225),vec3(.44,.79,.99),h);
        reflection=mix(reflection,vec3(.67,.36,.5)*(.42+h),smoothstep(.0,.77,twilight));
        float u=dot(vCampus.xz,abs(n.zx))*.084-vCampus.y*.134+ray.y*.28;
        float band=abs(fract(u)-.5);
        reflection+=vec3(.38,.48,.54)*(1.-smoothstep(.018,.074,band));
        // A stylised distant treeline and sky move across adjacent panes
        // together. No reflection camera or extra draw pass.
        float nearGlass=1.-smoothstep(12.,46.,distance(cameraPosition,vCampus));
        float across=dot(vCampus.xz-9.*ray.xz,abs(n.zx));
        float crown=.14*sin(across*.73)+.058*sin(across*2.1);
        float horizon=smoothstep(-.06,.07,.36-ray.y+vHigh*.29-.42-crown);
        reflection=mix(reflection,reflection*vec3(.36,.56,.55),nearGlass*.7*(1.-horizon));
        reflection+=nearGlass*vec3(.18,.17,.15)*smoothstep(.79,.83,vHigh);
        outgoingLight=mix(outgoingLight,reflection,(.22+.16*nearGlass+.39*pow(1.-a,2.))*max(0.,1.-.78*twilight));
      }
      // Negative lamp values designate the neutral white gallery lights.
      outgoingLight += (vLamp<0. ? vec3(.96,1.,.94)*(-vLamp) : vec3(1.,.56,.183)*vLamp)*twilight;
      #include <opaque_fragment>`)
  }
  function color(s) {
    if(!palette.has(s)) palette.set(s,new T.Color(s))
    return palette.get(s)
  }
  function put(k,c,m,l=0){
    // Keep small masonry/window parts local so a view down one corridor
    // need not submit all four wings. Long slabs keep their shared batch.
    const e=m.elements
    const local=k==='ball'||(k==='box'&&Math.max(Math.abs(e[0]),Math.abs(e[2]),Math.abs(e[8]),Math.abs(e[10]))<28)
    const id=local?k+':'+Math.floor(e[12]/60)+','+Math.floor(e[14]/60):k
    if(!batches.has(id)) batches.set(id,{key:k,local,matrix:[],rgb:[],light:[],windows:[],grass:[]})
    const b=batches.get(id)
    m.toArray(b.matrix,b.matrix.length)
    color(c).toArray(b.rgb,b.rgb.length)
    if(turf.has(c))b.grass.push([b.light.length,c])
    b.windows.push(windows.has(c)?1:0)
    b.light.push(l)
  }
  geo.set('box',new T.BoxGeometry())
  geo.set('ball',new T.IcosahedronGeometry(1,1))
  geo.set('rock',new T.IcosahedronGeometry(1,0))
  function box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0,lamp) {
    space.add(x,y,z,w,h,d,ry,rx,rz)
    if(lamp==null) lamp=c===C.glass && y>1 && h>0.45 ? (Math.sin(x*215+z*5-y*13)>.1?.78:.055):0
    put('box',c,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),S.set(w,h,d)),lamp)
  }
  function ball(x,y,z,w,h,d,c,simple=false){
    put(simple?'rock':'ball',c,M.compose(P.set(x,y,z),Q.setFromAxisAngle(up,random()*6.28),S.set(w,h,d)))
  }
  function cyl(x,y,z,rt,rb,h,c,n=10){
    const r=Math.max(rt,rb),key=n+'-'+(rt/r).toFixed(3)+'-'+(rb/r).toFixed(3)
    if(!geo.has(key)) geo.set(key,new T.CylinderGeometry(rt/r,rb/r,1,n))
    put(key,c,M.compose(P.set(x,y,z),Q.identity(),S.set(r,h,r)))
  }
  function beam(a,b,w,d,c,lamp=0){
    diff.fromArray(b).sub(P.fromArray(a))
    const len=diff.length()
    if(len<1e-5)return
    P.addScaledVector(diff,.5)
    put('box',c,M.compose(P,Q.setFromUnitVectors(up,diff.normalize()),S.set(w,len,d)),lamp)
  }
  function tri(a,b,c,tint) {
    const col=color(tint)
    if(turf.has(tint))for(let i=0;i<3;i++)turfFaces.push([vert.length/3+i,tint])
    for(const p of [a,b,c]) {vert.push(...p);shade.push(col.r,col.g,col.b)}
    const n=vert.length/3;face.push(n-3,n-2,n-1)
  }
  function poly(points,y,c,holes=[]) {
    const shape=points.map(([x,z])=>new T.Vector2(x,z))
    const rings=holes.map(h=>h.map(([x,z])=>new T.Vector2(x,z)))
    const triangles=T.ShapeUtils.triangulateShape(shape,rings)
    const pts=shape.concat(...rings)
    const v=i=>[pts[i].x,y,pts[i].y]
    for(const [a,b,d] of triangles)tri(v(d),v(b),v(a),c)
  }
  const foliage=[
    ['#429e82','#79c17b','#abcF73'],['#257e79','#46a584','#73b991'],
    ['#c86552','#ef8760','#ffae68'],['#77aa61','#a9ce64','#d3df79'],
    ['#347e74','#54a78b','#87c789'],['#377f80','#549597','#6cb2a0'],
    ['#de8965','#fab082','#ffd294']
  ]
  function tree(x,z,h,variant=0,y=0){
    if(variant!==4&&variant!==5 && (variant===2||variant===3||Math.sin(x*35+z*7)>.53)){
      // Keep the placement stream aligned with the original tree generator.
      for(let j=0;j<(h>=4?6:4);j++)random()
      grove.tree(x,z,h,'deciduous',y)
      return
    }
    const f=foliage[variant]||foliage[0], stem='#966659'
    const w=h*(.222+random()*.092)
    cyl(x,y+h*.27,z,h*.011,h*.022,h*.54,stem,7)
    if(variant===4||variant===5) {
      cyl(x,y+h*.522,z,w*.33,w*.83,h*.44,f[0],8)
      cyl(x,y+h*.746,z,w*.024,w*.685,h*.552,f[1],8)
      return
    }
    const spin=random()*Math.PI*2, dx=w*Math.cos(spin), dz=w*Math.sin(spin)
    ball(x,y+h*.584,z,w*.93,h*.259,w*.92,f[0])
    ball(x+dx*.16,y+h*.732,z+dz*.16,w*.91,h*.29,w*.91,f[1])
    if(h>=4) {
      ball(x-dx*.63+dz*.33,y+h*.627,z-dz*.63-dx*.33,w*.698,h*.214,w*.669,f[1])
      ball(x+dx*.45-dz*.62,y+h*.663,z+dz*.45+dx*.62,w*.67,h*.217,w*.667,f[2])
      beam([x,y+h*.18,z],[x-dx*.6,y+h*.54,z-dz*.6],h*.022,h*.022,stem)
    }
  }
  function bake(){
    for(const b of batches.values()) {
      const {key}=b
      if(!b.matrix.every(Number.isFinite)||!b.rgb.every(Number.isFinite))throw new Error('Invalid instance: '+key)
      const g=b.local?geo.get(key).clone():geo.get(key)
      const mesh=new T.InstancedMesh(g,material,b.light.length)
      mesh.instanceMatrix.array.set(b.matrix)
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.rgb),3)
      if(b.grass.length)seasonal(mesh,b.grass)
      g.setAttribute('glass',new T.InstancedBufferAttribute(new Float32Array(b.windows),1))
      g.setAttribute('lamp',new T.InstancedBufferAttribute(new Float32Array(b.light),1))
      mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vert,3))
    g.setAttribute('color',new T.Float32BufferAttribute(shade,3))
    g.setIndex(face);g.computeVertexNormals()
    const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    seasonal(m,turfFaces)
    m.receiveShadow=true;m.castShadow=true;scene.add(m)
    batches.clear();vert.length=shade.length=face.length=0
  }
  return {season:s=>seasons.forEach(f=>f(s)),box,cyl,ball,beam,tri,poly,tree,bake,random,colors:C}
}
