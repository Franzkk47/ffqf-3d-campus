import {cutouts,surface,lowerLevel} from './approaches'
import * as T from "three"

export function terrain(scene,{box,cyl,ball,beam,tree,poly,tri,random,colors:C},dusk){
  const sides=[-1,1]
  function sample(out,x,z,r,a,b,n=9) {
    for(let i=0;i<=n;i++){
      const angle=a+(b-a)*i/n
      out.push([x+r*Math.cos(angle),z+r*Math.sin(angle)])
    }
  }
  const pi=Math.PI
  function shape(x0,z0,x1,z1,r){
    const v=[]
    sample(v,x1-r,z1-r,r,0,pi/2)
    sample(v,x0+r,z1-r,r,pi/2,pi)
    sample(v,x0+r,z0+r,r,pi,1.5*pi)
    sample(v,x1-r,z0+r,r,1.5*pi,2*pi)
    return v
  }
  function layer(points,y0,y1,top,wall){
    poly(points,y1,top,y1>lowerLevel?cutouts:[])
    points.forEach(([x,z],i)=>{
      const [X,Z]=points[(i+1)%points.length]
      const a=[x,y0,z],b=[X,y0,Z],c=[X,y1,Z],d=[x,y1,z]
      tri(a,c,b,wall);tri(a,d,c,wall)
    })
  }
  // A cut through the waterside site. The outer edge is a display plinth.
  const pool=shape(-255,-142,151,228,24)
  layer(pool,-15.9,-14.52,'#368b92','#398e96')
  layer(pool,-14.52,-4.38,'#67c6c4','#59b2b8')
  layer(pool,-4.38,-3.94,'#77d5cf','#b7ede0')
  const land=[]
  sample(land,-217,-96,16,pi,1.5*pi)
  sample(land,102,-96,16,1.5*pi,2*pi)
  land.push([118,94],[117,102],[113,109],[108,115],[98,121],[83,126],[57,135],[42,142],[33,149],[23,155],[3,160],[-39,164],[-90,168])
  // Beyond the gym the bank bends south, around the two pairs of net courts.
  for(let i=1;i<=22;i++){
    const t=i/22, r=1-t
    land.push([-90*r*r*r-3*128*t*r*r-3*150*t*t*r-200*t*t*t,
      168*r*r*r+3*171*t*r*r+3*208*t*t*r+208*t*t*t])
  }
  sample(land,-200,176,32,pi/2,pi)
  const ring=d=>land.map(([x,z])=>[x+(x+57)*d/170,z+(z-28)*d/130])
  layer(ring(5),-3.92,-3.83,'#63c3ba','#5fbeb9')
  layer(ring(1.9),-3.82,-3.69,'#e1f3cb','#c2e4cd')
  layer(land,-3.7,-.64,'#dfbb8c','#ebb787')
  layer(land,-.64,0,C.grass,'#70ad77')
  // Water strokes and glints along the perimeter.
  for(let i=0;i<280;i++){
    const s=random()<.5?1:-1
    let x,z
    if(random()<.5) {x=-227+350*random();z=s<0?-119-random()*19:x<-100?215+random()*10:175+random()*46}
    else {x=s<0?-250+random()*13:127+random()*20;z=-111+275*random()}
    const bright=random()
    box(x,-3.88,z,.8+random()*5,.033,.12+random()*.51,bright>.5?'#b7f0d8':'#5bb9bb')
    if(bright>.88)box(x+1.04,-3.88,z+.9,.92,.027,.22,'#fff5d6')
  }
  for(let i=0;i<62;i++){
    const x=5+117*random(),z=171-.32*x+random()*17
    box(x,-3.88,z,1.2+random()*6,.047,.26,random()>.6?'#c2f6de':'#5abebc')
  }
  const paving='#efd5af',blush='#efb992',gray='#9097a0',aisle='#e1c59d'
  function ground(x,z,w,d,c=paving,y=.071){surface(box,x,z,w,d,c,y)}
  // Four sides of the service road, and the narrower inner path network.
  ground(0,0,204,204,'#c0d28c',.016)
  for(const s of sides){
    for(let f=0;f<2;f++){
      function strip(at,w,d,c,y){if(f)ground(at*s,0,w,d,c,y);else ground(0,at*s,d,w,c,y)}
      strip(105.18,8.47,218,aisle,.042)
      strip(105.18,6.06,216.2,gray,.069)
      strip(82.4,3.5,168,paving,.065)
      strip(87.71,6.7,179,blush,.059)
      for(let i=-16;i<=16;i++){
        if(f)ground(s*105.18,i*6, .18,2.67,C.light,.098)
        else if(s<0||i<0||i>7)ground(i*6,105.18*s,2.67,.18,C.light,.098)
      }
    }
  }
  ground(-39.5,0,84,6.65,paving,.084)
  ground(59,1,48,4,paving,.084)
  for(const x of [-54.1,-26.5,-.6,38.9]) ground(x,-38.6,3.12,82,'#f3ddba',.048)
  ground(38.9,40,3.2,83,'#f3ddba',.045)
  for(const [z,x,w] of [[-51.5,-39,85],[-24,-39,85],[29,-39,85],[55,-50,64],[55,58,43],[27,59,45],[-24,59,45],[-51,59,45]])ground(x,z,w,2.38,aisle,.075)
  for(const [x,z,w,d] of [[-25.2,15,2.34,27],[-50,42,2.42,24],[-.73,23,3.31,42],[-44,67,2.4,25],[-39,13.1,2.7,24]]) ground(x,z,w,d,C.pave,.077)
  function grow(x,z,h=7,k=0) {tree(x,z,h*(.8+.4*random()),k)}
  function hedge(x,z,w,d){
    box(x,.62,z,w,1.17,d,'#4e9e74')
    box(x,1.23,z,w*.98,.32,d*.98,'#83c16c')
  }
  const crown=[1,0,4,3,0,1,5,0,0,2,3,4]
  const kind=()=>crown[Math.floor(random()*crown.length)]
  for(let i=0;i<41;i++){
    const x=-219+i*7.99
    grow(x,-109+random(),6+random()*4,kind())
    if(i<32&&i>0){
      const z=-95+i*7.91
      grow(-228+random()*1.65,z,7+random()*4,kind())
      grow(-226.5,z+3.55,4+random()*2,0)
      if(z<103&&Math.abs(z)>7)grow(113+random(),z,6+random()*3.7,kind())
    }
    if(i<31){
      const z=-93+i*8.36
      if(Math.abs(z-1)>5)grow(-118+random()*.7,z,4.13+random()*2.04,i%3?1:0)
    }
  }
  ground(-113.6,33,6.94,256,gray,.075)
  ground(-111,1,21,6,C.pave,.092)
  for(let i=0;i<32;i++)ground(-113.6,-92+i*8,.21,3.3,C.light,.091)
  for(const x of [40.95,78.55,-79.22]){
    for(let j=-5;j<=5;j++){
      const z=13.14*j-.9
      if(j&&x!==40.95&&!(x<0&&(j<0||j===4))) grow(x,z,5.3,kind())
    }
  }
  for(const x of [-51.8,-24,-2.15])for(const z of [-72,-55.3,-33.2,-21.6])grow(x,x===-2.15&&z===-33.2?-43.25:z,5.36,kind())
  for(const [x,z] of [[-72,-13],[-68,-17],[-65,-12],[-66,-6],[-37,-8],[-33,-16],[-3,-15],[-6,-8],[-70,18],[-64,9],[-69,7],[-69,23],[-35,21],[-31,8],[-27,23],[-30,16],[-47,39],[-53,49],[-24,47],[-23,37],[-24,62],[-65,78],[-1,76],[43,30],[42.4,77.4],[42,-1],[75,-24],[74,55],[-43,72],[-37,34]])
    grow(x,z,5.1+random()*2.8,kind())
  for(let i=0;i<20;i++){
    const x=-76+i*8.05
    if((x<0&&x>-66)||x>37){grow(x,x>-30&&x<-19?77.55:79,x>-11&&x<1?2.74:4.8,x<0?1:kind());grow(x,-78,5.8,kind())}
  }
  // Pond west of the raised garden: low coping, broken dock and waterside benches.
  ground(-10,65.7,17.68,27.2,C.pave,.128)
  ground(-11,65.65,13.82,23.8,'#668e8b',.183)
  ground(-11,65.65,13.37,23.4,'#48b9b3',.217)
  // A cheap analytic image of the north and west facades for the pond.
  // It only appears at grazing angles and needs no second render of the campus.
  const ripple=new T.ShaderMaterial({
    uniforms:{dusk},
    vertexShader:`varying vec3 p;
      void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 p;
      uniform float dusk;
      void main(){
        vec3 ray=normalize(p-cameraPosition);
        vec3 sea=vec3(.074,.492,.45);
        ray.y=abs(ray.y);
        ray.x+=.006*sin(p.z*19.)+.004*cos(p.z*8.7);
        ray.y+=.017*sin(p.z*16.8+p.x)+.011*cos(p.z*45.5+2.1*p.x);
        float north=(50.-p.z)/min(ray.z,-.0001),west=(-23.8-p.x)/min(ray.x,-.0001);
        vec3 hit=p+ray*min(north,west);
        float fade=1.-smoothstep(10.75,11.75,hit.y);
        vec2 uv=vec2(north<west?hit.x+13.:hit.z-68.,hit.y);
        if(abs(uv.x)>9.)fade=0.;
        float win=step(abs(mod(uv.x+4.64,4.64)-2.32),1.12)*step(abs(mod(uv.y-.38,3.61)-1.8),.96);
        sea=mix(sea,mix(vec3(.198,.5,.393),vec3(.025,.236,.243),win),fade*.79);
        sea+=vec3(.07,.115,.093)*smoothstep(.48,.95,ray.y);
        float glint=sin(p.z*31.+sin(p.x*7.))+sin(p.z*49.4+p.x*2.1);
        sea+=vec3(.6,.7,.63)*smoothstep(1.82,2.,glint)*smoothstep(.12,.72,ray.y);
        sea*=mix(vec3(1.),vec3(.145,.24,.36),smoothstep(.14,1.33,dusk));
        gl_FragColor=vec4(sea,1.);
        #include <colorspace_fragment>
      }`
  })
  const pond=new T.Mesh(new T.PlaneGeometry(12.01,22.11),ripple)
  pond.rotation.x=-Math.PI/2;pond.position.set(-11,.223,65.65);scene.add(pond)
  for(const s of sides) {
    box(-11+s*6.35,.23,65.65,.68,.035,23.3,'#469ca0')
    box(-11,.23,65.65+s*11.45,12.34,.035,.55,'#368d91')
  }
  ground(-11.9,77.51,6.12,4.76,'#cd956e',.33)
  for(let i=0;i<10;i++)box(-11.9,.368,75.41+i*.461,6.06,.075,.42,'#f2c99a')
  for(let i=0;i<30;i++){
    const x=-16.52+11*random(),z=55.1+19.9*random()
    box(x,.249,z,.41+random()*.89,.025,.13,'#a4efd9')
    if(i%3===0){
      cyl(x,.268,z,.39,.39,.06,'#a5cf6e',7)
      cyl(x+.27,.3,z+.31,.23,.23,.038,'#c4d963',7)
      ball(x-.11,.35,z,.147,.156,.145,i%2?'#fff7da':'#ffac83')
    }
  }
  for(let i=0;i<3;i++){
    const z=57.2+i*7.58
    box(-2.31,.43,z,1.04,.55,4.56,'#d68b61')
    box(-2.31,.78,z,1.11,.16,4.72,C.light)
    grow(-.32,z,3.8,i?0:3)
  }
  ground(-.02,64.3,3.88,31,paving,.083)
  // South forecourt, parallel planting strips, entrance pavilions, cycling path.
  ground(20,91,37.8,23.9,paving,.122)
  ground(20.2,121.8,39,43.4,paving,.117)
  ground(-22.5,131.25,43.2,27.6,aisle,.079)
  ground(64.2,117.4,48,11.31,aisle,.1)
  for(const [x,z,w] of [[-22.2,126.53,43],[-22.2,136.84,43],[64.41,116.25,47.82]]) {
    ground(x,z,w,5.98,gray,.13)
    for(let i=0;i<w-2;i+=3.42)ground(x-w/2+1.36+i,z,.14,5,C.light,.15)
    hedge(x,z-3.82,w,1.09)
  }
  function car(x,z,c,ry=0){
    box(x,.69,z,1.97,.96,4.34,c,ry)
    box(x,1.27,z,1.74,.75,2.66,'#557182',ry)
    box(x,1.69,z,1.76,.17,2.35,c,ry)
    for(const a of sides)for(const b of sides){
      box(x+.87*a,.43,z+b*1.26,.37,.61,.7,C.metal)
      box(x+.6*a,.72,z+b*2.16,.45,.25,.16,b>0?'#ffbb66':'#fff4d1')
    }
  }
  for(const [i,x,z] of [[0,-35.73,126.4],[1,-28.89,126.4],[2,-25.48,126.4],[3,-8.4,136.84],[4,46.97,116.4],[5,57.24,116.4],[6,60.66,116.4],[7,77.76,116.4]])
    car(x,z,[C.light,C.accent,'#8cbdb6',C.metal,'#529aa1','#fcf1d3','#f8b552','#fff5d7'][i])
  for(const x of [6,23.5]){
    const front=x===6?126:124.61
    box(x,1.84,front,6.98,3.66,9,C.wall)
    box(x,2.16,front,7.12,1.84,9.12,C.glass)
    box(x,3.92,front,8.48,.39,10.25,C.light)
    box(x,4.24,front,x===6?8.5:15.63,.62,10.32,C.metal)
    for(let s=-1;s<=1;s++) box(x+s*2.38,4.46,front,2.19,.19,8.77,'#476480')
    for(const s of sides)hedge(x+s*4.39,front,1.64,10.75)
  }
  for(const x of [13.4,35.1]){
    for(let z=100;z<128;z+=3.4)cyl(x,.47,z,.17,.22,.94,gray)
  }
  // The motto wall sits north of the guardhouse. The name stone stays outside.
  const slate='#344961',stone='#c99a8b'
  ground(23.5,139.15,13.84,8.19,'#8fc87f',.167)
  box(23.5,.29,138.55,11.18,.27,1.34,slate)
  box(23.5,1.62,138.55,10.27,2.44,.91,stone)
  for(let i=-2;i<=2;i++)box(23.5+i*1.94,1.62,139.01,.017,2.42,.018,'#bf907a')
  // Inside the gate, between the pavilion (z=124.61) and offices (z=99).
  const mottoZ=112.62
  for(let i=0;i<3;i++){
    const w=17-i*.72,d=5.12-i*.62
    box(23.5,.19+i*.146,mottoZ+1.29,w,.17,d,'#b2c3c5')
    box(23.5,.27+i*.146,mottoZ+1.29,w+.02,.044,d+.08,'#ebe4cd')
  }
  box(23.5,1.92,mottoZ,15.02,2.86,.66,slate)
  box(23.5,3.41,mottoZ,15.23,.39,.87,'#dfc4ad')
  for(let j=0;j<60;j++)box(16.12+j*.25,1.89,mottoZ+.34,.213,2.63,.04,j%4?'#486477':'#4d6a7a')
  box(23.5,.615,mottoZ+1.4,14.13,.097,1.94,'#2c8c8e')
  for(let j=0;j<71;j++){
    const x=16.65+j*.194
    box(x,.76,mottoZ+.61,.12,.16+random()*.45,.22,j%2?'#4b9870':'#70b476')
    if(j%5===0)box(x,.668,mottoZ+1.31+random()*.8,.58,.013,.042,'#8fdbcf')
  }
  for(const s of sides){
    const x=23.5+s*7.15
    cyl(x,.98,mottoZ+2.41,.41,.31,.8,'#386598',12)
    for(let j=0;j<8;j++){
      ball(x+Math.cos(j)*.31,1.39,mottoZ+2.41+Math.sin(j)*.27,.22,.26,.23,j%2?'#a6c552':'#4c9871')
      ball(x+Math.cos(j)*.42,1.57,mottoZ+2.41+Math.sin(j)*.37,.092,.093,.095,j%2?'#fff1ad':'#ff8661',true)
    }
  }
  // Self-contained lettering. The small circular seal is a stylised drawing.
  function lettering(motto,x,y,z,w,h) {
    if(typeof document==="undefined")return
    const cv=document.createElement('canvas')
    cv.width=2048;cv.height=448
    const g=cv.getContext('2d'),gold='#ffdf8d'
    g.textAlign='center';g.textBaseline='middle'
    g.save();g.translate(motto?423:266,176)
    for(const [r,c] of [[115,gold],[111,'#253f62'],[86,gold],[82,'#253f62']]){
      g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()
    }
    g.fillStyle=gold;g.font='bold 21px Georgia';g.fillText('2015',0,98)
    g.strokeStyle=gold;g.lineWidth=8;g.lineCap='round'
    const line=new Path2D('M 5 -73 Q -19 -10 3 72 M -54 -32 Q -29 -53 -18 -35 L -18 -1 Q -32 18 -54 4 Z M -54 -14 L -19 -14 M -59 34 L -7 27 M 1 -36 L 24 -51 L 55 -51 M 18 -32 L 56 -32 L 56 -14 L 17 -14 Z M 16 4 L 53 4 L 53 32 L 19 41 M 16 21 L 52 17 M 34 4 L 32 51')
    g.stroke(line)
    const name='HIGH SCHOOL AFFILIATED TO FUDAN UNIVERSITY · QINGPU CAMPUS'
    g.font='bold 13px Arial'
    for(let i=0;i<name.length;i++){
      g.save();g.rotate((i/(name.length-1)-.5)*5.39);g.fillText(name[i],0,-97);g.restore()
    }
    g.restore()
    g.fillStyle=motto?gold:'#303d50'
    g.shadowColor='#312e39ab';g.shadowOffsetX=3;g.shadowOffsetY=5;g.shadowBlur=4
    const font='"Kaiti SC","STKaiti","Songti SC",serif'
    const text=motto?'博学而笃志 切问而近思':'复旦大学附属中学青浦分校'
    g.font='bold '+(motto?131:101)+'px '+font
    Array.from(text).forEach((v,i)=>g.fillText(v,(motto?665:509)+i*(motto?124:113)+(!motto&&i>=8?38:0),190))
    if(!motto){
      g.font='500 47px Arial'
      g.fillText('High School Affiliated to Fudan University, Qingpu Campus',1145,334,1330)
    }
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
    sign.position.set(x,y,z);scene.add(sign)
  }
  lettering(false,23.5,1.64,139.034,9.85,2.16)
  lettering(true,23.5,1.76,mottoZ+.381,11.92,2.61)
  // Two retractable gate sections and round stone bollards beside the porter's roof.
  for(const s of sides) {
    const x=23.5+s*10.96
    for(let i=-10;i<=10;i++)box(x+i*.2,1.12,127.29,.053,1.98,.089,slate)
    for(const y of [.45,1.93])box(x,y,127.29,4.16,.091,.12,slate)
    for(let i=-1;i<=1;i++)ball(x+1.72*i,.46,128.43,.36,.36,.36,'#c6b7aa')
  }
  // Curving southern promenade follows the bank.
  function path(points,width,y,c){
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i];cyl(x,y,z,width*.5,width*.5,.04,c,18)
      if(!i)continue
      const [u,v]=points[i-1]
      box((x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z),.037,width,c,Math.atan2(v-z,x-u))
    }
  }
  const lane=[[-216,113],[-218,123],[-218,146],[-217,151],[-214,155],[-210,157.8],[-205,158],[-125,158],[-60,158],[-7,153],[17,149],[35,142],[54,132],[83,122],[102,115],[112,106]]
  path(lane,8.4,.141,C.pave);path(lane,6.9,.171,gray)
  for(let i=0;i<10;i++)box(8+i*.92,.24,150.5-i*.16,.58,.06,6.41,'#fff4d8',.16)
  for(let i=0;i<17;i++) grow(-101+i*6.33,116,6.9,kind())
  for(let i=0;i<11;i++)grow(-41+3.87*i,144,5,kind())
  for(let i=0;i<11;i++)grow(44+i*6.21,109.9,5.89,kind())
  for(let i=0;i<18;i++)grow(-120+i*7.04,163.51-i*.37,5.4+2*random(),kind())
  for(let i=0;i<12;i++)grow(-225+random()*.75,112+i*6.63,6+random()*2.6,kind())
  for(let i=0;i<15;i++) {
    const x=-215+6.1*i
    grow(x,199.2-Math.max(0,i-6)*2.34,4.61+2.13*random(),kind())
  }
  for(const x of [-218,-214,-142,-128])grow(x,177.5,5.6,1)
  for(let i=0;i<15;i++)grow(-216.1,81.68+5.13*i,4+random()*3,kind())
  for(const [x,z] of [[-214,88],[-205,103],[-195,111],[-130,102],[-126,109],[-127,116],[-123,151],[-120,139],[42,130],[38,135],[89,116],[95,107],[110,113],[-44,149],[-33,149],[-11,148],[5,138],[-3,109],[36,110]])grow(x,z,7.2,kind())
  // Planted borders and seats along the inner walks.
  function bed(x,z,w,angle=0){
    const place=(u,v)=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)]
    box(x,.34,z,w,.65,1.43,'#d29063',angle)
    box(x,.68,z,w+.06,.13,1.49,C.pave,angle)
    box(x,.79,z,w-.22,.12,1.27,'#739a59',angle)
    for(let i=.4;i<w;i+=.71) {
      const [u,v]=place(i-w*.5,0)
      ball(u,.944,v,.61,.46+random()*.26,.545,random()>.45?'#589869':'#8db959')
      if(random()>.36)ball(u+.075,1.392,v,.181,.158,.163,random()>.5?'#ff9571':'#fff0b7',true)
    }
  }
  for(const x of [6,34.3]){
    bed(x===6?-2.1:35.6,110.8,5.83)
    bed(x,133.58,7.83)
  }
  for(const [x,z,w] of [[-40,116.6,9.2],[-17,116.6,9.2],[-9,144.46,10.3],[68,111,8],[-67,24.2,7],[-70,-6,8],[-44,-22.3,7],[59,52.6,9],[-34,55,5],[-42,7.6,4]])bed(x,z,w)
  for(const [x,z] of [[-20.7,69],[-20.7,59],[-4.7,16],[-79.7,32],[-78.1,58],[40.86,55.7],[80,44],[40.83,-20.82]])bed(x,z,5.6,pi*.5)
  for(const x of [6,23.5]){
    const front=x===6?126:124.61
    for(const i of [-1,1])for(const j of [-1,1]){
      box(x+3.37*i,1.92,front+4.46*j,.38,3.81,.36,C.light)
      box(x+1.42*i,2.08,front+4.6*j,.15,2.08,.14,C.metal)
    }
    box(x,1.19,front+4.53,7.03,.16,.36,C.light)
    box(x,2.71,front+4.61,7.08,.084,.12,C.roof)
    box(x,2.31,front+4.76,1.61,1.98,.16,C.glass)
  }
  // A planted walk parallel to the dining hall, looking north from the cross axis.
  function limeTree(x,z,h){
    cyl(x,.78,z,.12,.16,1.56,'#f8eccf',7)
    cyl(x,2.28,z,.085,.12,1.51,'#7a5142',7)
    ball(x,h*.59,z,1.51,h*.24,1.59,'#2f856c')
    for(let j=0;j<5;j++){
      const a=j*1.257+z
      ball(x+Math.sin(a)*.88,h*(.63+random()*.09),z+Math.cos(a)*.86,1.11,h*.19,1.15,j%2?'#509d74':'#3d9971')
    }
    ball(x,h*.79,z,1.46,h*.223,1.49,'#69b07b')
    for(const s of sides)beam([x,1.16,z],[x+s*.63,2.31,z+s*.31],.115,.12,'#75554c')
  }
  ground(-82.43,-17.5,3.92,36.9,'#e8c9aa',.101)
  ground(-92,-1.21,19,4.39,'#e8c9aa',.134)
  ground(91.38,-.94,20.51,4.18,'#e8c9aa',.13)
  for(const s of sides){
    const x=-82.42+s*2.92
    for(const [z,d] of [[-5.2,4.52],[-12,1.92]]){
      box(x,.32,z,1.31,.53,d,'#b67a5b')
      box(x,.603,z,1.37,.094,d+.11,'#e1bc94')
      if(d>3){
        box(x,.99,z,1.16,.72,d-.07,'#5b5061')
        for(let i=0;i<8;i++)ball(x,1.29,z-1.82+i*.52,.63,.23,.56,'#754f64')
      }
    }
    for(let j=0;j<9;j++){
      const z=-11.6-j*4.6,tx=x+s*(.47+.37*random())
      if(s<0&&j>5)continue
      limeTree(tx,z,5.46+random()*1.88)
      if(j%3!==1)ball(tx,.39,z-2.16,.89,.48,1.13,'#52906a')
    }
  }
  for(const z of [-7.93,-19.3,-31.12]){
    box(-84.65,1.94,z,.143,3.88,.143,C.metal)
    box(-84.16,3.88,z,1.11,.18,.24,C.metal)
    box(-83.96,3.76,z,.66,.102,.21,C.light,0,0,0,-1.47)
  }
  for(let j=0;j<6;j++){
    limeTree(1.66,69-j*4.47,5.2+random()*.95)
    if(j<5)limeTree(84.94,12.51+j*4.33,5.4+random())
  }
  for(const s of sides)for(const x of [92.8,97.41]){
    const z=-1.17+s*3.28
    box(x,.23,z,3.85,.31,1.15,'#cf906f')
    for(let j=-2;j<=2;j++)ball(x+.68*j,.61,z,.56,.48,.54,j%2?'#61a060':'#418564')
  }
  // Plantings sit beside the gate opening, clear of its centre line.
  for(const x of [-2.3,12.7]){
    limeTree(x,101.23,5.8)
    for(let k=-2;k<=2;k++)ball(x+.78*k,.55,101.68,.81,.69,.66,k===1?'#70495d':'#518963')
  }
  for(const x of [-85.28,-84.67]){
    box(x,.53,-2.67,.57,.9,.54,'#586872')
    box(x,.85,-2.39,.44,.14,.04,slate)
    box(x,.54,-2.39,.23,.19,.042,x<-85?'#70b588':'#7696bc')
  }
  // The planting follows the perimeter road. Keep the
  // southwest corner open at street level, with a low belt below the windows.
  for(let i=0;i<13;i++){
    const z=7.11+i*7.2
    hedge(-101.16,z,1.44,6.4)
    if(i%2===0)limeTree(-101.23,z+.52,4.9+random())
    ball(-101.23,.87,z-1.95,.79,.66,1.04,i%3?'#769b58':'#c5b953')
  }
  for(let i=0;i<13;i++){
    const x=-97.7+i*6.47
    if(i%4!==3)hedge(x,101.24,6.15,1.2)
    if(i%2===0)tree(x+.43,101.32,4.01+random(),i%3?1:3)
    ball(x-1.71,.71,101.47,1.21,.67,.73,'#8eb362')
  }
  for(const x of [-99.17,-97.84,-96.86])ball(x,.92,101.12,.94,1.12,.76,'#c2b9a5',true)
  for(const z of [-51,-23.97,2.28,27,55])hedge(41.27,z-5.05,1.13,6.69)
  // One folded paper boat, a playful scale cue on the abstract cut edge.
  const paper='#fff6d6'
  function boat(x,z,scale,angle){
    const pt=(u,y,v)=>[x+(u*Math.cos(angle)+v*Math.sin(angle))*scale,-3.91+y*scale,z+(-u*Math.sin(angle)+v*Math.cos(angle))*scale]
    for(const s of sides){
      const a=pt(-5.1,2.3,0),b=pt(-3,.06,s*1),c=pt(3,.06,s*1),d=pt(5.1,2.3,0),m=pt(0,1.53,s*1.62)
      tri(a,b,m,paper);tri(b,c,m,s===1?'#ffddab':'#dae4cc');tri(c,d,m,paper)
      tri(pt(-3.3,1.06,0),pt(0,4.3,0),m,'#fff3cd')
      tri(pt(3.3,1.06,0),pt(0,4.3,0),m,'#ffad7c')
      for(const k of [1,1.58]){
        const start=pt(-2,.025,1.93*k*s),end=pt(-8,.025,2.92*k*s)
        beam(start,end,.24,.048,'#d1ffe8')
      }
    }
  }
  boat(73,159,1.38,.3)
  // Poles along the roads. Kept simple so that the skylines read cleanly.
  for(let i=-6;i<6;i++)for(const s of sides) {
    const z=i*16.85+(i===0?7:0)
    box(109*s,2.55,z,.16,5.1,.16,C.metal)
    box(108.42*s,5.11,z,1.34,.23,.36,C.metal)
    box(108.31*s,4.94,z,1.04,.14,.24,C.light,0,0,0,1.6)
  }
}
