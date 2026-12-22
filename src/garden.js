import * as T from 'three'

// Separate random stream keeps every pre-existing building / window seed intact.
export function garden(scene,dark) {
  let state=72
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const crowns=[],branches=[],sprays=[],petals=[],florets=[],leaves=[]
  const v=(...a)=>new T.Vector3(...a),up=v(0,1,0)
  const mat=(x,y,z,w,h,d,a=0)=>new T.Matrix4().compose(v(x,y,z),new T.Quaternion().setFromAxisAngle(up,a),v(w,h,d))
  function twig(a,b,width){
    const delta=b.clone().sub(a)
    branches.push(new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(up,delta.clone().normalize()),v(width,delta.length(),width)))
  }
  const palettes=[
    ['#ffaece','#ffdae5','#fff5ec'],['#e58aaa','#ffc0d4','#ffe8e8'],
    ['#429969','#84c559','#cfe97e'],['#217c70','#3cac75','#92d86d'],
    ['#b24e38','#f48433','#ffbf48'],['#c27f26','#fdb535','#ffe667'],
    ['#276154','#448362','#82b778'],['#36636c','#52847c','#90aa84'],
    ['#a53831','#dc5131','#ff9241'],['#348f70','#54b476','#a7df83']
  ].map(trio=>trio.map(c=>new T.Color(c)))
  function tree(x,z,h,species='cherry',base=0){
    const cherry=species==='cherry',gui=species==='gui'
    const width=h*(cherry?.4:gui?.31:.267),a0=rand()*6.28
    const variety=rand(),tone=rand()
    const set=cherry?[variety<.4?1:0,3,variety<.56?4:8,-1]:gui?[6,6,6,7]:
      [variety<.6?2:9,variety<.4?9:3,variety<.4?4:5,-1]
    const stem=v(x,base,z),fork=v(x+.1,base+h*.37,z-.08)
    twig(stem,fork,h*.032)
    const count=cherry?8:6
    for(let i=0;i<count;i++){
      const a=a0+i*2.4,r=width*(.42+rand()*.39),dx=Math.cos(a),dz=Math.sin(a)
      const p=v(x+dx*r*.56,base+h*(.48+rand()*.13),z+dz*r*.56)
      const q=v(x+dx*r,base+h*(.63+rand()*.18),z+dz*r)
      twig(fork,p,h*.019);twig(p,q,h*.0105)
      const b=q.clone().add(v(dx*width*.33,h*(.058+rand()*.1),dz*width*.33))
      twig(q,b,h*.006)
      twig(q,q.clone().add(v(-dz*.35,h*.185,dx*.35)),h*.005)
      twig(p,p.clone().lerp(b,.68).add(v(dz*.42,.04,-dx*.42)),h*.006)
      const puff=(cx,cy,cz,size,shade)=>{
        const height=size*(cherry?.67:1.05)
        crowns.push({m:mat(cx,cy,cz,size,height,size*.94,a),set,shade,tone})
        if(cherry&&size>.77)for(let j=0;j<29;j++){
          // A few irregular flower sprays along the outer twigs.
          const t=rand()*6.28,y=rand()*1.85-.92,k=Math.sqrt(1-y*y)
          const u=cx+size*k*Math.cos(t),v=cy+height*y,w=cz+size*k*Math.sin(t)*.94
          const s=.05+rand()*.115
          sprays.push(mat(u,v,w,s*.86,s*.8,s*.93,t))
        }
        if(gui)for(let n=0;n<25;n++){
          const t=rand()*6.28,y=rand()*1.52-.72,k=Math.sqrt(1-y*y)
          const fx=cx+size*k*Math.cos(t)*.98,fy=cy+height*y,fz=cz+size*k*Math.sin(t)*.93
          for(let j=0;j<4;j++){
            const s=.016+rand()*.02
            florets.push(mat(fx+rand()*.13-.065,fy+rand()*.13-.065,fz+rand()*.13-.065,s,s*.87,s,t))
          }
        }
      }
      puff(q.x,q.y,q.z,width*(.45+.15*rand()),i%3===0?0:1)
      puff(b.x,b.y-.03,b.z,width*(.24+.12*rand()),i%2+1)
      if(cherry){
        for(let k=0;k<3;k++){
          const t=a+rand()*2.6-1.3
          puff(q.x+Math.cos(t)*width*.52,q.y+(.16-rand()*.32)*h,q.z+Math.sin(t)*width*.52,width*(.13+rand()*.18),rand()>.44?1:2)
        }
      }
    }
    crowns.push({m:mat(x,base+h*.8,z,width*.68,h*.203,width*.63,a0),set,shade:2,tone})
    if(cherry||!gui)for(let i=0;i<(cherry?65:15);i++){
      const a=rand()*6.28,r=width*(.24+rand()*1.5),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r
      const y=Math.abs(Z)<3.4?.104:.098
      if(cherry)petals.push(mat(X,y,Z,.035+rand()*.046,.012,.033,a))
      leaves.push(mat(X,y,Z,.083+rand()*.085,.016,.056,a))
    }
  }
  const fine=[]
  function focus(cam,span){
    // Petals are smaller than a pixel in wide aerial views. They cast no
    // shadows, so hiding these small batches cannot invalidate the sun map.
    for(const {mesh,season,range} of fine){
      const bounds=mesh.boundingSphere
      mesh.visible=season===current&&(cam.isPerspectiveCamera?
        bounds.center.distanceTo(cam.position)<bounds.radius+range*60/cam.fov:span<range*2)
    }
  }
  let current=0
  function finish(){
    function batch(geo,mat,items){
      const mesh=new T.InstancedMesh(geo,mat,items.length)
      items.forEach((m,i)=>mesh.setMatrixAt(i,m))
      mesh.receiveShadow=true
      scene.add(mesh)
      return mesh
    }
    if(!branches.every(m=>m.elements.every(Number.isFinite)))throw Error('树枝坐标无效')
    const twigShape=new T.CylinderGeometry(.48,1,1,5),wood=new T.MeshLambertMaterial({color:0x89524a})
    for(const items of group(branches,80))batch(twigShape,wood,items).castShadow=true
    const foliage=new T.MeshLambertMaterial()
    foliage.onBeforeCompile=s=>{
      s.uniforms.dusk=dark
      s.vertexShader='varying vec3 grove;\n'+s.vertexShader.replace('#include <project_vertex>', 'grove=(instanceMatrix*vec4(position,1.)).xyz;\n#include <project_vertex>')
      s.fragmentShader='uniform float dusk; varying vec3 grove;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 co=grove*vec3(8.,13.,8.);
        co+=sin(co.yzx*1.2+co.zxy*.75)*.57;
        float fade=1.-smoothstep(.12,1.3,length(fwidth(co)));
        float ink=fract(dot(floor(co),vec3(.397,.681,.563)));
        outgoingLight*=1.+fade*((ink-.5)*.135+.14*step(.91,ink));
        outgoingLight+=diffuseColor.rgb*.23*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*max(0.,1.-dusk);
        #include <opaque_fragment>`)
    }
    const shape=new T.IcosahedronGeometry(1,1)
    const pos=shape.attributes.position
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
      const k=1+.095*Math.sin(9*x+3*y)*Math.cos(8*z-2*x)+.067*Math.sin(13*y+6*z)
      pos.setXYZ(i,x*k,y*k,z*k)
    }
    function group(items,cell){
      const cells=new Map()
      for(const item of items){
        const e=(item.m||item).elements
        const id=Math.floor(e[12]/cell)*1024+Math.floor(e[14]/cell)
        if(!cells.has(id))cells.set(id,[])
        cells.get(id).push(item)
      }
      return cells.values()
    }
    const canopies=[]
    for(const items of group(crowns,80)){
      const mesh=batch(shape,foliage,items.map(c=>c.m))
      mesh.castShadow=true
      canopies.push({mesh,items})
    }
    // A single cupped, five-lobed silhouette shared by every cherry blossom.
    // The existing random rotation turns the tilted flower towards different sides.
    const flower=new T.BufferGeometry(),ring=[0,-.28,0],indices=[],tints=[1,.38,.33]
    for(let i=0;i<20;i++){
      const a=i*2*Math.PI/20,r=[.53,.88,1,.88][i%4]
      ring.push(r*Math.cos(a),i%4===0?.01:.18,r*Math.sin(a))
      tints.push(1,1,1)
      indices.push(0,i+1,(i+1)%20+1)
    }
    flower.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    flower.setAttribute('position',new T.Float32BufferAttribute(ring,3))
    flower.setIndex(indices);flower.computeVertexNormals();flower.rotateX(.85)
    const tiny=new T.OctahedronGeometry(1)
    function detail(items,color,season,range){
      const mat=color?new T.MeshLambertMaterial({color,emissive:color,emissiveIntensity:.105}):new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0xffc8d3,emissiveIntensity:.24})
      const pink=[0xffccdc,0xffeff2,0xffb2c5,0xffe0d9].map(c=>new T.Color(c))
      for(const groupItems of group(items,32)){
        const mesh=batch(color?tiny:flower,mat,groupItems)
        if(!color)for(let i=0;i<groupItems.length;i++)mesh.setColorAt(i,pink[i%4])
        mesh.computeBoundingSphere()
        fine.push({mesh,season,range})
      }
    }
    detail(petals,0xffc0d6,0,28)
    detail(florets,0xffba26,2,24)
    detail(leaves,0xe88224,2,38)
    detail(sprays,null,0,45)
    const color=new T.Color()
    return season=>{
      current=season
      for(const {mesh,items} of canopies){
        let n=0
        for(const c of items){
          const palette=c.set[season]
          if(palette<0)continue
          mesh.setMatrixAt(n,c.m)
          mesh.setColorAt(n++,color.copy(palettes[palette][c.shade]).multiplyScalar(.86+c.tone*.2))
        }
        mesh.count=n;mesh.visible=n>0
        if(n){
          mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true
          mesh.boundingSphere=null
        }
      }
      for(const item of fine)item.mesh.visible=item.season===season
    }
  }
  return {tree,finish,focus}
}

// Planting areas follow the recollection. Positions and species counts are estimates.
export function walk(g){
  for(const [x,z,h] of [
    [-74.4,-3.75,6.1],[-70,-3.85,5.7],[-63.5,-3.69,6.45],[-56,-3.64,5.35],
    [-48,-3.61,5.94],[-41,-3.85,6.23],[-34,-3.71,5.46],[-26,-3.66,5.05],
    [-19,-3.72,5.7],[-11,-3.65,5.2],[-5,-3.66,6.3],
    [-71,3.85,5.1],[-59.5,3.83,6.1],[-52,3.88,6.25],[-43,3.87,5.75],
    [-29,3.79,6.15],[-21.5,3.91,5.77],[-8,3.85,5.9],
    [40,3.72,5.4],[48,3.58,5.1],[56,3.67,5.38],[64,3.59,5.66],[72,3.6,5.08],[79,3.52,5.74],
    [46,-1.54,5.2],[53,-1.7,5.15],[61,-1.68,5.3],[70,-1.7,5.52],[77,-1.62,5.69],
    [-49,52.72,5.25],[-38,53.19,5.2],[-18,52.55,5.61],[-8,52.5,5.46],[-28,-26.3,5.8],
    [-59,-26.2,5.4],[54,24.55,5.42],[68,24.3,5.73],[53,50.5,5.5],[63,50.5,5.2]
  ])g.tree(x,z,h)
  for(const [x,z] of [[-66,3.85],[-36.5,3.85],[-15,3.85],[-5.5,53.55],[43,24.22],[59,24.33],[74,50.5]])
    g.tree(x,z,4.1,'gui')
}
