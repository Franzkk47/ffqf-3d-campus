// West athletics precinct. World coordinates in metres, south is +Z.
export const track={x:-170.5,z:27.5,L:42.195,radius:46.26}
export function sports({box, cyl, ball, tree, beam, poly, tri, colors: C}) {
  const pi = Math.PI, chalk = '#fff7dc', steel = '#45677a'
  const mint = '#78bf98', coral = '#ed795f', teal = '#388980'
  const signs = [-1,1]
  const slab = (x,z,w,d,y,color) => box(x,y/2,z,w,y,d,color)
  function line(x,z,X,Z,y,width=.145,color=chalk) {
    box((x+X)/2,y,(z+Z)/2,Math.hypot(X-x,Z-z)+.018,.025,width,color,Math.atan2(z-Z,X-x))
  }
  function arc(x,z,r,y,a=0,b=2*pi,n=32,w=.145,color=chalk) {
    let X=x+r*Math.cos(a), Z=z+r*Math.sin(a)
    for (let i=1;i<=n;i++) {
      const t=a+(b-a)*i/n, u=x+r*Math.cos(t), v=z+r*Math.sin(t)
      line(X,Z,u,v,y,w,color)
      X=u; Z=v
    }
  }
  function rect(x,z,w,d,y,t=.145) {
    for(const s of signs) {
      line(x-w/2,z+s*d/2,x+w/2,z+s*d/2,y,t)
      line(x+s*w/2,z-d/2,x+s*w/2,z+d/2,y,t)
    }
  }

  // 84.39 m straights and 36.50 m kerb radius. Use the same arc
  // segmentation on the ground and the edge lines to avoid slivers.
  const {x,z,L}=track
  function oval(r,y,color) {
    const points=[]
    for(const s of signs) for(let i=0;i<=56;i++){
      const a=pi*i/56
      points.push([x+s*r*Math.cos(a),z+s*(L+r*Math.sin(a))])
    }
    poly(points,y,color)
  }
  oval(47,.09,C.pave)
  oval(track.radius,.125,'#de6659')
  oval(41.38,.14,'#e9715f')
  oval(36.5,.155,coral)
  for(let i=0;i<=8;i++){
    const r=36.5+i*1.22
    for(const s of signs) {
      line(x+s*r,z-L,x+s*r,z+L,.192,i%8?.105:.21)
      arc(x,z+s*L,r,.192,0,s*pi,56,i%8?.105:.21)
    }
  }
  for(const s of signs) {
    line(x+s*36.5,z-s*L,x+s*46.26,z-s*L,.202,.22)
    for(let i=0;i<8;i++) {
      const u=x+s*(37.11+1.22*i)
      line(u-.55,z+s*(L-2*i),u+.55,z+s*(L-2*i),.206,.18)
    }
  }
  // Southern infield javelin run-up, two grass wedges and two sand pits north.
  for(const s of signs) {
    poly([[x+s*3,80],[x+s*20,80],[x+s*5,97]],.18,mint)
    slab(x+s*21,-37,3,7,.18,C.light)
    slab(x+s*21,-37,2.4,6.4,.21,'#ecc28a')
    line(x+s*19.25,-38,x+s*19.25,-22,.19)
    line(x+s*22.75,-35,x+s*22.75,-22,.19)
  }
  slab(x,z,67,94,.20,'#509e80')
  for(let i=0;i<12;i++) slab(x,z-41.25+7.5*i,62,7.5,.222,i%2?'#62b489':'#6fbe8f')
  const mark=.255
  rect(x,z,62,90,mark,.21)
  line(x-31,z,x+31,z,mark,.21)
  arc(x,z,9.15,mark,0,2*pi,48,.19)
  cyl(x,mark,z,.39,.39,.035,chalk)
  for(const s of signs){
    const end=z+45*s
    for(const [w,d] of [[40.32,16.5],[18.32,5.5]]) {
      for(const t of signs) line(x+t*w/2,end,x+t*w/2,end-s*d,mark,.19)
      line(x-w/2,end-s*d,x+w/2,end-s*d,mark,.19)
    }
    const a=Math.asin(5.5/9.15)
    arc(x,end-s*11,9.15,mark,-s*a,-s*(pi-a),20,.19)
    cyl(x,mark,end-s*11,.3,.3,.035,chalk)
    for(const t of signs){
      arc(x+t*31,end,1,mark,t===1?pi:0,(t===1?pi:0)+t*s*pi/2,6)
      const post=x+t*3.66
      cyl(post,1.46,end,.09,.09,2.48,chalk)
      beam([post,2.68,end],[post,.28,end+s*2],.12,.12,chalk)
      box(post,.31,end+s,.12,.12,2,chalk)
      cyl(x+t*31,1.05,end,.055,.055,1.64,chalk)
      box(x+t*31+.29,1.72,end,.6,.36,.09,C.accent)
    }
    box(x,2.68,end,7.5,.17,.17,chalk)
    box(x,.31,end+s*2,7.42,.12,.12,chalk)
    for(let i=-6;i<=6;i++) beam([x+i*.53,2.65,end],[x+i*.53,.32,end+s*2],.043,.043,chalk)
    for(let i=1;i<6;i++) box(x,2.68-i*.4,end+s*i/3,7.32,.045,.045,chalk)
  }

  // A central platform, stepped wings and a sequence of shallow vaults.
  const canopy='#ffebcc',rib='#657d91'
  slab(-224.12,z,.49,82,4.32,'#dda77b')
  box(-224.12,4.36,z,.64,.19,82.17,steel)
  for(const s of signs)for(let row=0;row<6;row++){
    const u=-218.35-row*.98,h=.36+row*.36
    slab(u,z+s*26,.99,29.96,h,'#daaa83')
    box(u,h+.062,z+s*26,1,.122,29.96,C.pave)
    for(const m of [18,33])box(u,h+.155,z+s*m,.61,.082,12.6,row%2?'#f2d09b':'#fff1ce')
  }
  slab(-221.12,z,5.93,22,1.5,'#db966c')
  box(-221.12,1.57,z,6.12,.16,22.02,C.light)
  for(const s of signs)for(let i=0;i<8;i++){
    const u=-217.18-i*.35
    slab(u,z+s*10.09,.36,1.84,.18*(i+1),'#ffe7bf')
  }
  for(let j=0;j<22;j++)ball(-218.8,1.9,z-8.8+j*.84,.57,.44,.54,j%3?'#458e74':'#79ac61')
  const count=12, span=82/count
  for(let k=0;k<=count;k++){
    const q=z-41+k*span
    box(-223.67,4.12,q,.19,3.17,.18,steel)
    beam([-223.67,4.16,q],[-219.53,5.51,q],.145,.145,steel)
    box(-221.14,5.49,q,6.73,.19,.2,steel)
    if(k===count)break
    const rise=t=>5.58+3.38*t*(1-t)
    for(let j=0;j<10;j++){
      const y=rise(j/10),Y=rise((j+1)/10),v=q+(j+.5)*span/10
      const rot=-Math.atan2(Y-y,span/10),len=Math.hypot(Y-y,span/10)
      box(-221.14,(y+Y)/2,v,6.82,.139,len+.024,canopy,0,rot)
      for(const x of [-224.4,-221.9,-217.76])
        box(x,(y+Y)/2-.049,v,.147,.22,len+.04,rib,0,rot)
    }
  }
  for(const u of [-218.7,-122.5]) for(const v of [-19,74]){
    cyl(u,7.5,v,.118,.23,15,C.metal)
    box(u,14.7,v,.32,1.23,3.75,C.metal)
    for(let i=-2;i<=2;i++) box(u+(u<x?.19:-.19),14.7,v+i*.71,.2,.88,.57,chalk)
  }

  function basketball(u,v,width=12.9){
    const y=.25
    slab(u,v,width+1.06,30,.18,'#83c5a5')
    rect(u,v,width,26,y)
    line(u-width/2,v,u+width/2,v,y)
    cyl(u,.206,v,1.66,1.66,.029,coral,24)
    arc(u,v,1.67,y,0,2*pi,24)
    for(const s of signs){
      const end=v+13*s,foul=end-5.3*s,hoop=end-1.55*s
      const lower=Math.asin(1.55/5.94)
      arc(u,hoop,5.94,y,s*lower,-s*(pi+lower),24)
      slab(u,end-2.65*s,4.4,5.3,.206,'#ea7258')
      cyl(u,.208,foul,1.68,1.68,.024,'#ea7258',20)
      rect(u,end-2.65*s,4.4,5.3,y)
      arc(u,foul,1.68,y,0,2*pi,20)
      box(u,.6,end+s,.66,.85,1.25,teal)
      beam([u,.76,end+s],[u,3.26,end+s*.49],.22,.22,teal)
      box(u,3.27,end-s*.3,.19,.21,1.85,teal)
      box(u,3.59,end-s*1.2,1.83,1.08,.12,chalk)
      box(u,3.44,end-s*1.27,.72,.48,.05,coral)
      box(u,3.44,end-s*1.31,.58,.34,.05,chalk)
      arc(u,hoop,.275,3.2,0,2*pi,10,.092,'#d45138')
    }
  }
  function fence(u,v,w,d) {
    // Leave a gap midway along the short sides.
    for(const s of signs){
      for(let i=0;i<=w/4;i++) box(u-w/2+4*i,1.8,v+s*d/2,.13,3.6,.13,teal)
      for(let i=-3;i<=3;i++)if(i)box(u+s*w/2,1.8,v+i*d/8,.13,3.6,.13,teal)
      for(const h of [.46,1.42,2.48,3.56]){
        box(u,h,v+s*d/2,w,.083,.083,teal)
        for(const t of signs) box(u+s*w/2,h,v+t*(d/4+1),.083,.083,d/2-2,teal)
      }
    }
  }
  slab(-75,138,58,32,.125,teal)
  for(let i=0;i<4;i++) basketball(-96+14*i,138)
  fence(-75,138,56,31)
  // North is -Z. Keep the flag base, including its lowest step, beyond lane 8.
  // Five full-width courts fit the available strip. The count remains provisional.
  const northEdge=z-L-46.26, poleZ=northEdge-5.55
  const courts=5, courtWidth=84/courts, rowZ=northEdge-26.3
  slab(x,rowZ,86,36,.125,teal)
  slab(x,rowZ,83.8,34.8,.158,'#83c5a5')
  for(let i=0;i<courts;i++)basketball(x+(i-(courts-1)/2)*courtWidth,rowZ,15)
  fence(x,rowZ,84,35)
  // Extend the apron up to the curved edge, below the running surface.
  slab(x,northEdge-3.01,17.6,8.54,.119,'#de6659')
  slab(x,poleZ+.35,9.6,2.62,.295,'#e8bd98')
  slab(x,poleZ+.18,8.96,2.22,.45,C.pave)
  slab(x,poleZ,8.48,1.76,.605,'#ffebc9')
  flagpoles()

  // The southern courts are two staggered pairs. Their exact markings are
  // provisional: longer tennis courts to the west, shorter volleyball to the east.
  function netCourt(u,v,tennis){
    const w=tennis?10.97:9,d=tennis?23.77:18
    const h=tennis?1.14:2.55
    slab(u,v,15.96,d+5.9,.17,tennis?'#64b1a5':'#82be98')
    slab(u,v,w,d,.203,tennis?'#599eb2':'#64ada6')
    rect(u,v,w,d,.244,.122)
    for(const s of signs){
      if(tennis){
        line(u-4.115,v+s*6.4,u+4.115,v+s*6.4,.25,.11)
        line(u+s*4.115,v-d/2,u+s*4.115,v+d/2,.25,.11)
      }else line(u-w/2,v+3*s,u+w/2,v+3*s,.25,.11)
      cyl(u+s*(w/2+.69),h/2+.16,v,.08,.09,h+.19,steel)
    }
    if(tennis)line(u,v-6.4,u,v+6.4,.246,.117)
    else line(u-w/2,v,u+w/2,v,.245,.11)
    for(let j=0;j<5;j++)
      box(u,h-.84+j*.21,v,w+1.38,j===4?.081:.038,.044,j===4?chalk:steel)
    for(let j=-12;j<=12;j++)box(u+j*(w+1.38)/25,h-.42,v,.036,.82,.037,steel)
  }
  for(const [u,v,d,tennis] of [[-194,179,31,true],[-162,176,25,false]]){
    slab(u,v,32,d,.14,teal)
    for(const s of signs)netCourt(u+s*8,v,tennis)
    fence(u,v,32,d)
  }
  // Detached outbuilding by the eastern court. The blue roof is visible on 01.
  const shedX=-135,shedZ=170
  slab(shedX,shedZ,12.8,9.7,.19,C.pave)
  slab(shedX,shedZ,10.37,7.4,3.39,C.wall)
  box(shedX,3.44,shedZ,11.34,.26,8.29,C.metal)
  for(const s of signs) {
    box(shedX,3.88,shedZ+s*2.1,11.48,.19,4.31,'#647fa0',0,s*.152)
    for(let i=-4;i<=4;i++)box(shedX+1.2*i,3.998,shedZ+s*2.1,.053,.068,4.28,'#7998b5',0,s*.152)
    const x=shedX+s*5.19
    tri([x,3.51,shedZ-3.7],[x,3.51,shedZ+3.7],[x,4.17,shedZ],C.wall)
  }
  box(shedX,4.26,shedZ,11.59,.16,.21,C.metal)
  box(shedX-5.2,1.5,shedZ,.17,2.66,3.29,C.metal)
  for(const s of signs){
    box(shedX-5.31,1.5,shedZ+s*.77,.081,2.51,1.46,'#688794')
    box(shedX-5.37,1.46,shedZ+s*.16,.11,.38,.07,C.light)
    for(let j=-1;j<=1;j++)
      box(shedX+j*2.59,2.28,shedZ+3.74*s,2.14,1.02,.16,C.glass)
  }
  slab(-142.8,166,4.14,12,.124,C.pave)
  slab(-136.77,163.64,13.8,3.36,.126,C.pave)
  function flagpoles(){
    for(let j=0;j<3;j++){
      const x=-170.5+[0,-3.56,3.56][j],h=13.7-(j?1.35:0)
      cyl(x,h/2,poleZ,.084,.14,h,'#fff2c9')
      if(!j){
        tri([x,h,poleZ],[x+3.12,h-.51,poleZ-.56],[x,h-2.08,poleZ],'#ef5143')
        tri([x+3.12,h-.51,poleZ-.56],[x+3.12,h-2.59,poleZ-.56],[x,h-2.08,poleZ],'#ef5143')
        for(const [u,v,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
          const phase=r===3?-Math.PI/2:Math.atan2(5-v,5-u)
          function dot(t,side){
            let q=u,b=v
            if(t!==null){
              const a=phase+t*Math.PI/5
              q+=Math.cos(a)*r*(t%2?.382:1)
              b+=Math.sin(a)*r*(t%2?.382:1)
            }
            return [x+.104*q,h-.104*b-.017*q,poleZ-.56*q/30+side*.008]
          }
          for(const s of signs)for(let k=0;k<10;k++)tri(dot(null,s),dot(k,s),dot(k+1,s),'#ffe479')
        }
      }
    }
  }
  for(let i=0;i<7;i++) tree(-126,-89+5*i,4+(i%3)*.66,i%3)
  for(const u of [-210,-204,-198,-142,-136,-130]) tree(u,109,4.5,1)

  // The gym combines a tall, almost solid west hall with an east wing
  // whose stacked galleries face the outdoor basketball courts.
  slab(-171,135,82,37,.215,C.pave)
  slab(-171,135,78,32,.52,'#bc9079')
  box(-172.5,7.85,135,75,31*.48,31.8,C.wall)
  box(-133.5,7.8,135,3.2,14.85,31.8,'#cb956d')
  for(const s of signs){
    const front=135+15.95*s
    for(let row=0;row<4;row++){
      const h=3.05+3.18*row
      // Repeated pairs on common axes, with a full pair omitted for each door.
      for(const center of [-199,-183,-167,-151,-138.1]){
        if(!row && (center===-183 || center===-151))continue
        for(const offset of signs){
          const u=center+offset*2.71
          box(u,h,front,4.51,1.12,.17,steel)
          box(u,h,front+s*.1,4.19,.88,.115,row%2?C.glass:'#618599')
          box(u,h,front+s*.19,.104,.92,.095,C.metal)
          box(u,h-.58,front+s*.13,4.77,.14,.38,C.light)
        }
      }
      box(-171,h+.93,front,78.09,.21,.23,'#ce926f')
    }
    for(const u of [-183,-151]){
      box(u,1.93,front+s*.23,5.36,3.05,.49,C.glass)
      for(let i=-2;i<=2;i++) box(u+1.28*i,1.94,front+s*.51,.12,3.05,.1,C.light)
      box(u,3.7,front+s*1.26,6.68,.24,2.85,C.metal)
      box(u,3.86,front+s*1.26,6.79,.095,2.89,C.roof)
      slab(u,front+s*1.21,6.2,2.46,.41,C.light)
    }
  }
  for(let row=0;row<4;row++) {
    for(let i=0;i<4;i++){
      const v=124.15+7.18*i
      box(-210.04,3.1+row*3.15,v,.19,1.12,3.92,C.glass)
      box(-210.15,2.5+row*3.15,v,.39,.14,4.12,C.light)
    }
  }
  for(let i=0;i<=5;i++)
    box(-131.21,7.8,119.5+6.2*i,2.05,14.87,.73,C.wall)
  for(let row=0;row<3;row++){
    const h=.52+row*4.78
    box(-131.14,h,135,2.6,.42,32.15,C.light)
    for(let i=0;i<5;i++) {
      const v=122.6+6.2*i
      box(-131.84,h+2.16,v,.22,3.91,5.45,C.glass)
      box(-131.65,h+2.16,v,.13,3.91,.127,C.light)
      if(row){
        box(-129.96,h+.61,v,.19,.91,5.63,C.wall)
        box(-129.96,h+1.15,v,.22,.14,5.66,C.metal)
      }
    }
  }
  for(let i=0;i<3;i++) slab(-129.7+i*.55,135,.56,10-i*.52,.66-i*.15,C.pave)
  box(-170.35,15.24,135,80.9,.58,32.38,C.light)
  box(-170.35,15.68,135,81.36,.44,32.72,C.metal)
  box(-170.35,15.95,135,81.6,.23,32.9,C.roof)
  for(const s of signs){
    box(-170.35,16.24,135+s*16.3,81.5,.41,.23,'#8a9fb2')
    box(-170.35+40.63*s,16.24,135,.23,.41,32.5,'#8a9fb2')
  }

  // Folded north-light hoods above the west court, inferred from 01 and 06.
  function hood(u,v){
    const A=[u-3,16.23,v-2.65], B=[u+3,16.23,v-2.65]
    const D=[u-3,16.23,v+2.65], E=[u+3,16.23,v+2.65]
    const F=[u-1.86,19.58,v-1.68], G=[u+1.86,19.58,v-1.68]
    box(u,16.16,v,6.36,.24,5.61,C.metal)
    tri(A,B,F,'#a5d9d9')
    tri(F,B,G,'#a5d9d9')
    tri(D,A,F,'#4c617d')
    tri(B,E,G,'#4c617d')
    tri(F,G,D,'#758aa5')
    tri(D,G,E,'#758aa5')
    for(const [a,b] of [[A,F],[B,G],[F,G],[D,F],[E,G]]) beam(a,b,.15,.15,C.metal)
    beam([u,A[1],A[2]],[u,F[1],F[2]],.11,.11,C.light)
  }
  for(let i=0;i<4;i++) for(let j=0;j<4;j++) hood(-204+8*i,124.6+6.95*j)
  for(let i=0;i<8;i++) {
    const v=122.75+i*3.5
    box(-169,16.55,v,3.46,1.1,2.24,'#acc0c6')
    box(-169,17.14,v,3.55,.16,2.32,'#d9e4dd')
    cyl(-169,17.25,v,.77,.77,.12,C.metal,12)
  }
  box(-165.6,16.38,135,1.07,.71,27,'#acbeca')
  box(-150,16.18,135,27,.25,20,C.metal)
  box(-150,16.36,135,26.4,.16,19.4,'#7b8fa2')
  for(let j=0;j<10;j++) box(-161.25+2.5*j,16.51,135,.1,.14,19.4,'#94a8b8')
  for(const v of [122.8,147.2]) box(-150,16.45,v,11,.85,2.52,C.metal)
}
